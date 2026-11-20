import { createSelector } from '@reduxjs/toolkit';

// Base input selectors
export const selectCartItems = (state) => state.cart.items;
export const selectDiscountRate = (state) => state.cart.discountRate;
export const selectTaxRate = (state) => state.cart.taxRate;

// Memoized total item count (for navbar badge)
export const selectCartItemCount = createSelector(
  [selectCartItems],
  (items) => items.reduce((total, item) => total + item.quantity, 0)
);

// Memoized price breakdown: subtotal, discount, tax, and final price
export const selectCartTotals = createSelector(
  [selectCartItems, selectDiscountRate, selectTaxRate],
  (items, discountRate, taxRate) => {
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const discount = subtotal * discountRate;
    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * taxRate;
    const finalPrice = taxableAmount + tax;

    return {
      subtotal: Number(subtotal.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      finalPrice: Number(finalPrice.toFixed(2)),
    };
  }
);