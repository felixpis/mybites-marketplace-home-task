import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Order } from '../../types';

type OrderStatus = 'idle' | 'placing' | 'success' | 'error';

interface OrderState {
  status: OrderStatus;
  order: Order | null;
  error: string | null;
}

const initialState: OrderState = {
  status: 'idle',
  order: null,
  error: null,
};

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    placeOrderRequested(state) {
      state.status = 'placing';
      state.order = null;
      state.error = null;
    },
    placeOrderSucceeded(state, action: PayloadAction<Order>) {
      state.status = 'success';
      state.order = action.payload;
    },
    placeOrderFailed(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
    },
    resetOrder(state) {
      state.status = 'idle';
      state.order = null;
      state.error = null;
    },
  },
});

export const {
  placeOrderRequested,
  placeOrderSucceeded,
  placeOrderFailed,
  resetOrder,
} = orderSlice.actions;

export const orderReducer = orderSlice.reducer;
