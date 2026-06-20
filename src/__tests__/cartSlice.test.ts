import {
  cartReducer,
  addToCart,
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  clearCart,
} from '../features/cart/cartSlice';
import {
  selectCartItemCount,
  selectCartItemsArray,
  selectCartTotal,
} from '../features/cart/cartSelectors';
import type { Product } from '../types';

// Minimal root-state shape for selector tests — avoids importing store.ts (which starts sagas)
function makeRootState(items: Record<string, { productId: string; quantity: number; snapshot: { title: string; price: number; image: string } }>) {
  return { cart: { items } } as any;
}

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'p1',
    title: 'Test Product',
    description: 'A test product',
    price: 10,
    category: 'Electronics',
    image: 'https://example.com/img.jpg',
    stock: 5,
    rating: 4.5,
    reviewCount: 100,
    createdAt: 1000,
    ...overrides,
  };
}

describe('cartReducer', () => {
  describe('addToCart', () => {
    it('adds a new item with quantity 1 and snapshot', () => {
      const state = cartReducer(undefined, addToCart(makeProduct()));
      expect(state.items['p1']).toEqual({
        productId: 'p1',
        quantity: 1,
        snapshot: { title: 'Test Product', price: 10, image: 'https://example.com/img.jpg' },
      });
    });

    it('increments quantity on re-add (no duplicate rows)', () => {
      const product = makeProduct();
      let state = cartReducer(undefined, addToCart(product));
      state = cartReducer(state, addToCart(product));
      expect(state.items['p1'].quantity).toBe(2);
      expect(Object.keys(state.items)).toHaveLength(1);
    });

    it('clamps quantity at stock when re-adding beyond limit', () => {
      const product = makeProduct({ stock: 2 });
      let state = cartReducer(undefined, addToCart(product)); // qty=1
      state = cartReducer(state, addToCart(product));         // qty=2
      state = cartReducer(state, addToCart(product));         // still qty=2, clamped
      expect(state.items['p1'].quantity).toBe(2);
    });
  });

  describe('decrementQuantity', () => {
    it('decrements quantity when above 1', () => {
      const product = makeProduct({ stock: 5 });
      let state = cartReducer(undefined, addToCart(product));
      state = cartReducer(state, addToCart(product)); // qty=2
      state = cartReducer(state, decrementQuantity('p1'));
      expect(state.items['p1'].quantity).toBe(1);
    });

    it('removes item when quantity is exactly 1 (minimum quantity enforced)', () => {
      let state = cartReducer(undefined, addToCart(makeProduct())); // qty=1
      state = cartReducer(state, decrementQuantity('p1'));
      expect(state.items['p1']).toBeUndefined();
    });
  });

  describe('incrementQuantity', () => {
    it('increments quantity', () => {
      let state = cartReducer(undefined, addToCart(makeProduct({ stock: 10 })));
      state = cartReducer(state, incrementQuantity({ productId: 'p1', stock: 10 }));
      expect(state.items['p1'].quantity).toBe(2);
    });

    it('clamps at stock limit', () => {
      let state = cartReducer(undefined, addToCart(makeProduct({ stock: 2 })));
      state = cartReducer(state, incrementQuantity({ productId: 'p1', stock: 2 }));
      state = cartReducer(state, incrementQuantity({ productId: 'p1', stock: 2 })); // already at limit
      expect(state.items['p1'].quantity).toBe(2);
    });
  });

  describe('removeFromCart', () => {
    it('removes an item entirely', () => {
      let state = cartReducer(undefined, addToCart(makeProduct()));
      state = cartReducer(state, removeFromCart('p1'));
      expect(state.items['p1']).toBeUndefined();
    });
  });

  describe('clearCart', () => {
    it('empties all items', () => {
      let state = cartReducer(undefined, addToCart(makeProduct()));
      state = cartReducer(state, addToCart(makeProduct({ id: 'p2' })));
      state = cartReducer(state, clearCart());
      expect(state.items).toEqual({});
    });
  });
});

describe('cart selectors', () => {
  it('selectCartItemCount sums quantities across all items', () => {
    const rootState = makeRootState({
      p1: { productId: 'p1', quantity: 2, snapshot: { title: 'A', price: 10, image: '' } },
      p2: { productId: 'p2', quantity: 3, snapshot: { title: 'B', price: 5, image: '' } },
    });
    expect(selectCartItemCount(rootState)).toBe(5);
  });

  it('selectCartTotal multiplies price × quantity and sums', () => {
    const rootState = makeRootState({
      p1: { productId: 'p1', quantity: 2, snapshot: { title: 'A', price: 10, image: '' } },
      p2: { productId: 'p2', quantity: 3, snapshot: { title: 'B', price: 5, image: '' } },
    });
    // 2*10 + 3*5 = 35
    expect(selectCartTotal(rootState)).toBe(35);
  });

  it('selectCartItemsArray returns items as an array', () => {
    const rootState = makeRootState({
      p1: { productId: 'p1', quantity: 1, snapshot: { title: 'A', price: 10, image: '' } },
    });
    const arr = selectCartItemsArray(rootState);
    expect(arr).toHaveLength(1);
    expect(arr[0].productId).toBe('p1');
  });

  it('returns zero count and zero total for an empty cart', () => {
    const rootState = makeRootState({});
    expect(selectCartItemCount(rootState)).toBe(0);
    expect(selectCartTotal(rootState)).toBe(0);
  });
});
