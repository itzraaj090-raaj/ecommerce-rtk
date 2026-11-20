import { describe, it, expect } from 'vitest';
import cartReducer, { addToCart, selectCartTotals } from '../features/cart/cartSlice';

describe('cartSlice', () => {
  it('adds an item and calculates totals accurately', () => {
    const initialState = { items: [], discountRate: 0.1, taxRate: 0.1 };
    const product = { id: 1, title: 'Backpack', price: 100 };

    const nextState = cartReducer(initialState, addToCart(product));
    expect(nextState.items).toHaveLength(1);

    const totals = selectCartTotals({ cart: nextState });
    expect(totals.subtotal).toBe(100);
    expect(totals.discount).toBe(10);
    expect(totals.tax).toBe(9);
    expect(totals.finalPrice).toBe(99);
  });
});