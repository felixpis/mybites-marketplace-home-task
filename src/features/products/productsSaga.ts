import { call, put, select, takeLatest, takeLeading, debounce, all } from 'typed-redux-saga';
import { fetchProducts, getProductById } from '../../api/productsApi';
import type { RootState } from '../../store/store';
import {
  fetchProductsFailed,
  fetchProductsRequested,
  fetchProductsSucceeded,
  loadMoreFailed,
  loadMoreRequested,
  loadMoreSucceeded,
  searchChanged,
  fetchProductByIdRequested,
  fetchProductByIdSucceeded,
  fetchProductByIdNotFound,
  fetchProductByIdFailed,
} from './productsSlice';
import type { PayloadAction } from '@reduxjs/toolkit';

export function* fetchProductsWorker() {
  try {
    const { query, page, limit } = yield* select((s: RootState) => s.products);
    const response = yield* call(fetchProducts, query, page, limit);
    yield* put(fetchProductsSucceeded(response));
  } catch (err) {
    yield* put(fetchProductsFailed(err instanceof Error ? err.message : String(err)));
  }
}

export function* loadMoreWorker() {
  const { status, page, limit, total } = yield* select((s: RootState) => s.products);

  // Guard: skip if a primary fetch is running or there are no more pages
  if (status === 'loading') return;
  if (page * limit >= total) return;

  try {
    const { query } = yield* select((s: RootState) => s.products);
    const response = yield* call(fetchProducts, query, page + 1, limit);
    yield* put(loadMoreSucceeded(response));
  } catch (err) {
    yield* put(loadMoreFailed(err instanceof Error ? err.message : String(err)));
  }
}

function* handleSearchDebounced() {
  yield* put(fetchProductsRequested());
}

export function* fetchProductByIdWorker(action: PayloadAction<string>) {
  try {
    const product = yield* call(getProductById, action.payload);
    if (product) {
      yield* put(fetchProductByIdSucceeded(product));
    } else {
      yield* put(fetchProductByIdNotFound());
    }
  } catch (err) {
    yield* put(fetchProductByIdFailed(err instanceof Error ? err.message : String(err)));
  }
}

export function* productsSaga() {
  yield* all([
    takeLatest(fetchProductsRequested.type, fetchProductsWorker),
    takeLeading(loadMoreRequested.type, loadMoreWorker),
    debounce(300, searchChanged.type, handleSearchDebounced),
    takeLatest(fetchProductByIdRequested.type, fetchProductByIdWorker),
  ]);
}
