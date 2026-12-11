import { useEffect, useState } from 'react';
import { Routes, Route, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { fetchProducts, setSearchQuery, setCategory, setSortBy } from './features/products/productsSlice';
import { selectFilteredProducts, selectProductById } from './features/products/productsSelectors';
import { addToCart, updateQuantity, removeFromCart, clearCart } from './features/cart/cartSlice';
import { selectCartItems, selectCartItemCount, selectCartTotals } from './features/cart/cartSelectors';
import { login, logout } from './features/auth/authSlice';
import { placeOrder } from './features/orders/ordersSlice';
import ProtectedRoute from './components/protectedRoute';

/* --- Navbar --- */
function Navbar() {
  const dispatch = useDispatch();
  const cartCount = useSelector(selectCartItemCount);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  return (
    <nav className="navbar">
      <Link to="/" className="brand">RTK Store</Link>
      <div className="nav-links">
        <Link to="/">Products</Link>
        <Link to="/cart">Cart ({cartCount})</Link>
        <Link to="/orders">Orders</Link>
        {isAuthenticated ? (
          <button onClick={() => dispatch(logout())} className="btn-outline">
            Logout ({user.username})
          </button>
        ) : (
          <Link to="/login" className="btn-primary">Login</Link>
        )}
      </div>
    </nav>
  );
}

/* --- Products Page (Search, Filter, Sort, Loading/Error/Empty States) --- */
function ProductsPage() {
  const dispatch = useDispatch();
  const products = useSelector(selectFilteredProducts);
  const { status, error, searchQuery, selectedCategory, sortBy } = useSelector((state) => state.products);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchProducts());
  }, [status, dispatch]);

  const categories = ['all', "men's clothing", "women's clothing", 'electronics', 'jewelery'];

  return (
    <div className="container">
      <div className="controls">
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => dispatch(setSearchQuery(e.target.value))}
        />
        <select value={selectedCategory} onChange={(e) => dispatch(setCategory(e.target.value))}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat.toUpperCase()}</option>
          ))}
        </select>
        <select value={sortBy} onChange={(e) => dispatch(setSortBy(e.target.value))}>
          <option value="default">Sort: Default</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      {status === 'loading' && <p className="status-msg">Loading products...</p>}
      {status === 'failed' && <p className="status-msg error">Error: {error}</p>}
      {status === 'succeeded' && products.length === 0 && (
        <p className="status-msg">No products match your search.</p>
      )}

      <div className="product-grid">
        {products.map((product) => (
          <div key={product.id} className="product-card">
            <img src={product.image} alt={product.title} />
            <h3>{product.title}</h3>
            <p className="price">${product.price.toFixed(2)}</p>
            <div className="card-actions">
              <Link to={`/product/${product.id}`} className="btn-outline">Details</Link>
              <button onClick={() => dispatch(addToCart(product))} className="btn-primary">
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --- Product Details Page --- */
function ProductDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const product = useSelector((state) => selectProductById(state, Number(id)));

  if (!product) return <p className="status-msg">Product not found.</p>;

  return (
    <div className="container detail-view">
      <img src={product.image} alt={product.title} className="detail-img" />
      <div className="detail-info">
        <span className="badge">{product.category}</span>
        <h2>{product.title}</h2>
        <p className="price">${product.price.toFixed(2)}</p>
        <p>{product.description}</p>
        <button onClick={() => dispatch(addToCart(product))} className="btn-primary">
          Add to Cart
        </button>
      </div>
    </div>
  );
}

/* --- Cart Page --- */
function CartPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);

  if (items.length === 0) {
    return (
      <div className="container status-msg">
        <p>Your cart is empty.</p>
        <Link to="/" className="btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="container cart-layout">
      <div className="cart-items">
        <h2>Shopping Cart</h2>
        {items.map((item) => (
          <div key={item.id} className="cart-item">
            <img src={item.image} alt={item.title} />
            <div className="cart-item-info">
              <h4>{item.title}</h4>
              <p>${item.price.toFixed(2)}</p>
            </div>
            <div className="qty-controls">
              <button onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}>-</button>
              <span>{item.quantity}</span>
              <button onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}>+</button>
            </div>
            <button onClick={() => dispatch(removeFromCart(item.id))} className="btn-danger">Remove</button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <h3>Order Summary</h3>
        <div className="summary-row"><span>Subtotal:</span><span>${totals.subtotal.toFixed(2)}</span></div>
        <div className="summary-row"><span>Discount (10%):</span><span>-${totals.discount.toFixed(2)}</span></div>
        <div className="summary-row"><span>Tax (8%):</span><span>${totals.tax.toFixed(2)}</span></div>
        <hr />
        <div className="summary-row total"><span>Final Price:</span><span>${totals.finalPrice.toFixed(2)}</span></div>
        <Link to="/checkout" className="btn-primary full-width">Proceed to Checkout</Link>
      </div>
    </div>
  );
}

/* --- Simulated Login Page --- */
function LoginPage() {
  const [username, setUsername] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    dispatch(login({ username }));
    navigate(from, { replace: true });
  };

  return (
    <div className="container form-card">
      <h2>Simulated Login</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter any username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary full-width">Login</button>
      </form>
    </div>
  );
}

/* --- Protected Checkout Page --- */
function CheckoutPage() {
  const [address, setAddress] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);

  const handleCheckout = (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    dispatch(placeOrder({ items, totals, shippingAddress: address }));
    dispatch(clearCart());
    navigate('/orders');
  };

  return (
    <div className="container form-card">
      <h2>Checkout</h2>
      <p>Total to Pay: <strong>${totals.finalPrice.toFixed(2)}</strong></p>
      <form onSubmit={handleCheckout}>
        <textarea
          placeholder="Enter shipping address..."
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
        />
        <button type="submit" className="btn-primary full-width">Place Order</button>
      </form>
    </div>
  );
}

/* --- Protected Orders & Confirmation Page --- */
function OrdersPage() {
  const { history, latestOrder } = useSelector((state) => state.orders);

  return (
    <div className="container">
      {latestOrder && (
        <div className="confirmation-banner">
          <h3>Order Confirmed!</h3>
          <p>Order ID: <strong>{latestOrder.id}</strong> — Total: ${latestOrder.totals.finalPrice.toFixed(2)}</p>
        </div>
      )}

      <h2>Order History</h2>
      {history.length === 0 ? (
        <p className="status-msg">No orders placed yet.</p>
      ) : (
        history.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <strong>{order.id}</strong>
              <span>{new Date(order.date).toLocaleString()}</span>
            </div>
            <p>Shipping to: {order.shippingAddress}</p>
            <p>Items: {order.items.length} | Total: <strong>${order.totals.finalPrice.toFixed(2)}</strong></p>
          </div>
        ))
      )}
    </div>
  );
}

/* --- Main App Router --- */
export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<ProductsPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
      </Routes>
    </>
  );
}