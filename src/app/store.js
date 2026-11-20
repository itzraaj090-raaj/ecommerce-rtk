import { configureStore } from '@reduxjs/toolkit';
import productsReducer from '../features/products/productsSlice';
import cartReducer from '../features/cart/cartSlice';
import authReducer from '../features/auth/authSlice';
import ordersReducer from '../features/orders/ordersSlice';
import { loggerMiddleware } from './loggerMiddleware';

// Load persisted cart from localStorage
const loadCartState = () => {
  try {
    const serialized = localStorage.getItem('ecommerce_cart');
    return serialized ? JSON.parse(serialized) : undefined;
  } catch {
    return undefined;
  }
};

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    auth: authReducer,
    orders: ordersReducer,
  },
  preloadedState: {
    cart: loadCartState(),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(loggerMiddleware),
});

// Persist cart state on every store update
store.subscribe(() => {
  try {
    const cartState = store.getState().cart;
    localStorage.setItem('ecommerce_cart', JSON.stringify(cartState));
  } catch (err) {
    console.error('Failed to save cart:', err);
  }
});