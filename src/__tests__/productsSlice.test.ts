import {
  productsReducer,
  fetchProductsSucceeded,
  loadMoreSucceeded,
} from '../features/products/productsSlice';
import { selectHasMore } from '../features/products/productsSelectors';
import type { PaginatedResponse, Product } from '../types';

function makeProduct(id: string, overrides: Partial<Product> = {}): Product {
  return {
    id,
    title: `Product ${id}`,
    description: 'desc',
    price: 9.99,
    category: 'Electronics',
    image: '',
    stock: 10,
    rating: 4.0,
    reviewCount: 50,
    createdAt: 1000,
    ...overrides,
  };
}

function makeResponse(ids: string[], total: number, page: number): PaginatedResponse<Product> {
  return { items: ids.map((id) => makeProduct(id)), total, page, limit: 20 };
}

// Minimal products-slice state for selectHasMore tests
function makeRootState(overrides: {
  status?: 'idle' | 'loading' | 'loadingMore' | 'success' | 'error';
  page?: number;
  limit?: number;
  total?: number;
}) {
  return {
    products: {
      ids: [],
      entities: {},
      query: { search: '', category: null, sort: 'newest' as const },
      page: overrides.page ?? 1,
      limit: overrides.limit ?? 20,
      total: overrides.total ?? 0,
      status: overrides.status ?? 'success',
      error: null,
      detailStatus: 'idle' as const,
      detailError: null,
    },
  } as any;
}

describe('productsReducer — fetchProductsSucceeded (setAll)', () => {
  it('replaces all existing entities on a fresh query', () => {
    let state = productsReducer(undefined, fetchProductsSucceeded(makeResponse(['p1', 'p2'], 2, 1)));
    expect(state.ids).toEqual(['p1', 'p2']);

    // New query returns completely different products
    state = productsReducer(state, fetchProductsSucceeded(makeResponse(['p3', 'p4'], 2, 1)));
    expect(state.ids).toEqual(['p3', 'p4']);
    expect(state.entities['p1']).toBeUndefined();
  });

  it('sets status to success and updates total + page', () => {
    const state = productsReducer(undefined, fetchProductsSucceeded(makeResponse(['p1'], 100, 1)));
    expect(state.status).toBe('success');
    expect(state.total).toBe(100);
    expect(state.page).toBe(1);
  });
});

describe('productsReducer — loadMoreSucceeded (upsertMany)', () => {
  it('appends new products without removing existing ones', () => {
    let state = productsReducer(undefined, fetchProductsSucceeded(makeResponse(['p1', 'p2'], 40, 1)));
    state = productsReducer(state, loadMoreSucceeded(makeResponse(['p3', 'p4'], 40, 2)));

    expect(state.ids).toContain('p1');
    expect(state.ids).toContain('p2');
    expect(state.ids).toContain('p3');
    expect(state.ids).toContain('p4');
    expect(state.page).toBe(2);
  });

  it('updates existing entity in place without duplicating', () => {
    let state = productsReducer(undefined, fetchProductsSucceeded(makeResponse(['p1'], 5, 1)));
    const updated = makeProduct('p1', { title: 'Updated Title', price: 99 });
    state = productsReducer(state, loadMoreSucceeded({ items: [updated], total: 5, page: 2, limit: 20 }));

    expect(state.ids).toHaveLength(1);
    expect(state.entities['p1']?.title).toBe('Updated Title');
    expect(state.entities['p1']?.price).toBe(99);
  });
});

describe('selectHasMore', () => {
  it('returns true when there are more pages remaining', () => {
    // page=1, limit=20, total=50 → 1*20=20 < 50 → has more
    expect(selectHasMore(makeRootState({ page: 1, limit: 20, total: 50 }))).toBe(true);
  });

  it('returns false when on the last page', () => {
    // page=2, limit=20, total=40 → 2*20=40 >= 40 → no more
    expect(selectHasMore(makeRootState({ page: 2, limit: 20, total: 40 }))).toBe(false);
  });

  it('returns false when total is 0', () => {
    expect(selectHasMore(makeRootState({ page: 1, limit: 20, total: 0 }))).toBe(false);
  });

  it('returns false when status is idle (nothing loaded yet)', () => {
    expect(selectHasMore(makeRootState({ status: 'idle', page: 1, limit: 20, total: 50 }))).toBe(false);
  });

  it('returns false when status is loading (first fetch in progress)', () => {
    expect(selectHasMore(makeRootState({ status: 'loading', page: 1, limit: 20, total: 50 }))).toBe(false);
  });
});
