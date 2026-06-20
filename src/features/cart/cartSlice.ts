import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, Product } from '../../types';

interface CartState {
  items: Record<string, CartItem>;
}

const initialState: CartState = { items: {} };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<Product>) {
      const { id, title, price, image, stock } = action.payload;
      const existing = state.items[id];
      if (existing) {
        existing.quantity = Math.min(existing.quantity + 1, stock);
      } else {
        state.items[id] = {
          productId: id,
          quantity: 1,
          snapshot: { title, price, image },
        };
      }
    },
    removeFromCart(state, action: PayloadAction<string>) {
      delete state.items[action.payload];
    },
    incrementQuantity(
      state,
      action: PayloadAction<{ productId: string; stock: number }>,
    ) {
      const { productId, stock } = action.payload;
      const item = state.items[productId];
      if (item) {
        item.quantity = Math.min(item.quantity + 1, stock);
      }
    },
    decrementQuantity(state, action: PayloadAction<string>) {
      const item = state.items[action.payload];
      if (!item) return;
      if (item.quantity <= 1) {
        delete state.items[action.payload];
      } else {
        item.quantity -= 1;
      }
    },
    clearCart(state) {
      state.items = {};
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  clearCart,
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;
