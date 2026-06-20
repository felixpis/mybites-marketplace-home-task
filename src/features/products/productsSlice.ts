import {
  createEntityAdapter,
  createSlice,
  PayloadAction,
} from '@reduxjs/toolkit';
import type { Category, PaginatedResponse, Product, ProductQuery, SortOption } from '../../types';

const adapter = createEntityAdapter<Product>();

type Status = 'idle' | 'loading' | 'loadingMore' | 'success' | 'error';

type DetailStatus = 'idle' | 'loading' | 'success' | 'notFound' | 'error';

interface ProductsExtra {
  query: ProductQuery;
  page: number;
  limit: number;
  total: number;
  status: Status;
  error: string | null;
  detailStatus: DetailStatus;
  detailError: string | null;
}

export interface ProductsState extends ReturnType<typeof adapter.getInitialState>, ProductsExtra {}

const initialExtra: ProductsExtra = {
  query: { search: '', category: null, sort: 'newest' },
  page: 1,
  limit: 20,
  total: 0,
  status: 'idle',
  error: null,
  detailStatus: 'idle',
  detailError: null,
};

const initialState: ProductsState = adapter.getInitialState(initialExtra);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    // Triggers (dispatched by components or other sagas)
    fetchProductsRequested(state) {
      state.page = 1;
      state.status = 'loading';
      state.error = null;
    },
    loadMoreRequested(state) {
      state.status = 'loadingMore';
    },

    // Query mutations — saga reacts to searchChanged (debounced);
    // category/sort changes dispatch fetchProductsRequested themselves.
    searchChanged(state, action: PayloadAction<string>) {
      state.query.search = action.payload;
      state.page = 1;
    },
    categoryChanged(state, action: PayloadAction<Category | null>) {
      state.query.category = action.payload;
      state.page = 1;
    },
    sortChanged(state, action: PayloadAction<SortOption>) {
      state.query.sort = action.payload;
      state.page = 1;
    },

    // Success / failure
    fetchProductsSucceeded(state, action: PayloadAction<PaginatedResponse<Product>>) {
      adapter.setAll(state, action.payload.items);
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.status = 'success';
    },
    fetchProductsFailed(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
    },
    loadMoreSucceeded(state, action: PayloadAction<PaginatedResponse<Product>>) {
      adapter.upsertMany(state, action.payload.items);
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.status = 'success';
    },
    loadMoreFailed(state, action: PayloadAction<string>) {
      state.status = 'error';
      state.error = action.payload;
    },

    fetchProductByIdRequested(state, _action: PayloadAction<string>) {
      state.detailStatus = 'loading';
      state.detailError = null;
    },
    fetchProductByIdSucceeded(state, action: PayloadAction<Product>) {
      adapter.upsertOne(state, action.payload);
      state.detailStatus = 'success';
    },
    fetchProductByIdNotFound(state) {
      state.detailStatus = 'notFound';
    },
    fetchProductByIdFailed(state, action: PayloadAction<string>) {
      state.detailStatus = 'error';
      state.detailError = action.payload;
    },
  },
});

export const {
  fetchProductsRequested,
  fetchProductsFailed,
  fetchProductsSucceeded,
  loadMoreRequested,
  loadMoreSucceeded,
  loadMoreFailed,
  searchChanged,
  categoryChanged,
  sortChanged,
  fetchProductByIdRequested,
  fetchProductByIdSucceeded,
  fetchProductByIdNotFound,
  fetchProductByIdFailed,
} = productsSlice.actions;

export const productsReducer = productsSlice.reducer;
export const productsAdapterSelectors = adapter.getSelectors();
