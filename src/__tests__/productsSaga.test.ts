import { expectSaga } from 'redux-saga-test-plan';
import * as matchers from 'redux-saga-test-plan/matchers';
import { throwError } from 'redux-saga-test-plan/providers';
import {
  fetchProductsWorker,
  loadMoreWorker,
  fetchProductByIdWorker,
} from '../features/products/productsSaga';
import { fetchProducts, getProductById } from '../../src/api/productsApi';
import {
  fetchProductsSucceeded,
  fetchProductsFailed,
  loadMoreSucceeded,
  loadMoreFailed,
  fetchProductByIdSucceeded,
  fetchProductByIdNotFound,
  fetchProductByIdFailed,
} from '../features/products/productsSlice';
import type { PaginatedResponse, Product } from '../types';
import type { PayloadAction } from '@reduxjs/toolkit';

const mockProduct: Product = {
  id: 'p1',
  title: 'Widget',
  description: 'desc',
  price: 9.99,
  category: 'Electronics',
  image: '',
  stock: 10,
  rating: 4.0,
  reviewCount: 50,
  createdAt: 1000,
};

const mockPage1: PaginatedResponse<Product> = {
  items: [mockProduct],
  total: 40,
  page: 1,
  limit: 20,
};

const baseProductsState = {
  products: {
    ids: [] as string[],
    entities: {} as Record<string, Product>,
    query: { search: '', category: null, sort: 'newest' as const },
    page: 1,
    limit: 20,
    total: 0,
    status: 'idle' as const,
    error: null,
    detailStatus: 'idle' as const,
    detailError: null,
  },
};

describe('fetchProductsWorker', () => {
  it('dispatches fetchProductsSucceeded on successful API response', () => {
    return expectSaga(fetchProductsWorker)
      .withState(baseProductsState)
      .provide([[matchers.call.fn(fetchProducts), mockPage1]])
      .put(fetchProductsSucceeded(mockPage1))
      .run();
  });

  it('dispatches fetchProductsFailed with error message on API failure', () => {
    return expectSaga(fetchProductsWorker)
      .withState(baseProductsState)
      .provide([[matchers.call.fn(fetchProducts), throwError(new Error('Network error'))]])
      .put(fetchProductsFailed('Network error'))
      .run();
  });
});

describe('loadMoreWorker', () => {
  const stateWithData = {
    products: {
      ...baseProductsState.products,
      status: 'success' as const,
      page: 1,
      limit: 20,
      total: 50,
    },
  };

  it('dispatches loadMoreSucceeded on successful API response', () => {
    const page2: PaginatedResponse<Product> = { ...mockPage1, page: 2 };
    return expectSaga(loadMoreWorker)
      .withState(stateWithData)
      .provide([[matchers.call.fn(fetchProducts), page2]])
      .put(loadMoreSucceeded(page2))
      .run();
  });

  it('dispatches loadMoreFailed on API failure', () => {
    return expectSaga(loadMoreWorker)
      .withState(stateWithData)
      .provide([[matchers.call.fn(fetchProducts), throwError(new Error('Load more failed'))]])
      .put(loadMoreFailed('Load more failed'))
      .run();
  });

  it('exits early when a primary fetch is already loading (no API call)', async () => {
    const loadingState = {
      products: { ...stateWithData.products, status: 'loading' as const },
    };
    const { effects } = await expectSaga(loadMoreWorker)
      .withState(loadingState)
      .run();
    // Guard triggered: no put effects emitted
    expect((effects.put ?? []).length).toBe(0);
  });

  it('exits early when all pages are already loaded (no API call)', async () => {
    const fullyLoadedState = {
      products: {
        ...stateWithData.products,
        page: 2,
        limit: 20,
        total: 40, // 2*20 = 40 >= total → nothing left to load
      },
    };
    const { effects } = await expectSaga(loadMoreWorker)
      .withState(fullyLoadedState)
      .run();
    expect((effects.put ?? []).length).toBe(0);
  });
});

describe('fetchProductByIdWorker', () => {
  const makeAction = (id: string): PayloadAction<string> => ({
    type: 'products/fetchProductByIdRequested',
    payload: id,
  });

  it('dispatches fetchProductByIdSucceeded when product is found', () => {
    return expectSaga(fetchProductByIdWorker, makeAction('p1'))
      .provide([[matchers.call.fn(getProductById), mockProduct]])
      .put(fetchProductByIdSucceeded(mockProduct))
      .run();
  });

  it('dispatches fetchProductByIdNotFound when API returns null', () => {
    return expectSaga(fetchProductByIdWorker, makeAction('missing'))
      .provide([[matchers.call.fn(getProductById), null]])
      .put(fetchProductByIdNotFound())
      .run();
  });

  it('dispatches fetchProductByIdFailed on API error', () => {
    return expectSaga(fetchProductByIdWorker, makeAction('p1'))
      .provide([[matchers.call.fn(getProductById), throwError(new Error('Not found'))]])
      .put(fetchProductByIdFailed('Not found'))
      .run();
  });
});
