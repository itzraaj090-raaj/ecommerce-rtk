import { createSlice } from '@reduxjs/toolkit';

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { history: [], latestOrder: null },
  reducers: {
    placeOrder: (state, action) => {
      const newOrder = {
        id: `ORD-${Date.now()}`,
        date: new Date().toISOString(),
        ...action.payload, // items, totals, shippingDetails
      };
      state.history.unshift(newOrder);
      state.latestOrder = newOrder;
    },
  },
});

export const { placeOrder } = ordersSlice.actions;
export default ordersSlice.reducer;