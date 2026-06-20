import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store/store';

const selectCartState = (state: RootState) => state.cart;

export const selectCartItems = createSelector(selectCartState, (s) => s.items);

export const selectCartItemById = (productId: string) =>
  createSelector(selectCartState, (s) => s.items[productId]);

export const selectCartItemCount = createSelector(selectCartState, (s) =>
  Object.values(s.items).reduce((sum, item) => sum + item.quantity, 0),
);

export const selectCartTotal = createSelector(selectCartState, (s) =>
  Object.values(s.items).reduce(
    (sum, item) => sum + item.snapshot.price * item.quantity,
    0,
  ),
);

export const selectCartItemsArray = createSelector(selectCartState, (s) =>
  Object.values(s.items),
);
