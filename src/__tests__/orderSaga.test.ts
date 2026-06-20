import { expectSaga } from 'redux-saga-test-plan';
import * as matchers from 'redux-saga-test-plan/matchers';
import { throwError } from 'redux-saga-test-plan/providers';
import { placeOrderWorker } from '../features/order/orderSaga';
import { placeOrder } from '../../src/api/orderApi';
import { placeOrderSucceeded, placeOrderFailed } from '../features/order/orderSlice';
import { clearCart } from '../features/cart/cartSlice';
import type { Order } from '../types';

const mockCartState = {
  cart: {
    items: {
      p1: {
        productId: 'p1',
        quantity: 2,
        snapshot: { title: 'Widget', price: 10, image: '' },
      },
    },
  },
  products: {
    ids: [] as string[],
    entities: {},
    query: { search: '', category: null, sort: 'newest' as const },
    page: 1,
    limit: 20,
    total: 0,
    status: 'idle' as const,
    error: null,
    detailStatus: 'idle' as const,
    detailError: null,
  },
  order: { status: 'placing' as const, order: null, error: null },
};

const mockOrder: Order = {
  id: 'ORD-123456',
  items: [{ productId: 'p1', quantity: 2, snapshot: { title: 'Widget', price: 10, image: '' } }],
  total: 20,
  createdAt: 1000,
};

describe('placeOrderWorker', () => {
  it('dispatches placeOrderSucceeded then clearCart on successful order', () => {
    return expectSaga(placeOrderWorker)
      .withState(mockCartState)
      .provide([[matchers.call.fn(placeOrder), mockOrder]])
      .put(placeOrderSucceeded(mockOrder))
      .put(clearCart())
      .run();
  });

  it('dispatches placeOrderFailed and does NOT clear cart on failure', async () => {
    const { effects } = await expectSaga(placeOrderWorker)
      .withState(mockCartState)
      .provide([[matchers.call.fn(placeOrder), throwError(new Error('Payment declined'))]])
      .put(placeOrderFailed('Payment declined'))
      .run();

    const putTypes = (effects.put ?? []).map(
      (e: { payload: { action: { type: string } } }) => e.payload.action.type,
    );
    expect(putTypes).not.toContain(clearCart().type);
  });
});
