import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store/store';
import { productsAdapterSelectors } from './productsSlice';

const selectProductsState = (state: RootState) => state.products;

export const selectAllProducts = createSelector(
  selectProductsState,
  (s) => productsAdapterSelectors.selectAll(s),
);

export const selectProductById = (id: string) =>
  createSelector(selectProductsState, (s) =>
    productsAdapterSelectors.selectById(s, id),
  );

export const selectProductsStatus = createSelector(
  selectProductsState,
  (s) => s.status,
);

export const selectProductsError = createSelector(
  selectProductsState,
  (s) => s.error,
);

export const selectProductsTotal = createSelector(
  selectProductsState,
  (s) => s.total,
);

export const selectProductsQuery = createSelector(
  selectProductsState,
  (s) => s.query,
);

export const selectHasMore = createSelector(selectProductsState, (s) => {
  if (s.status === 'idle' || s.status === 'loading') return false;
  return s.page * s.limit < s.total;
});

export const selectProductDetailStatus = createSelector(
  selectProductsState,
  (s) => s.detailStatus,
);

export const selectProductDetailError = createSelector(
  selectProductsState,
  (s) => s.detailError,
);
