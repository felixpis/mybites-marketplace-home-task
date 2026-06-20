import { call, put, select, takeLatest } from 'typed-redux-saga';
import { placeOrder } from '../../api/orderApi';
import { selectCartItemsArray, selectCartTotal } from '../cart/cartSelectors';
import { clearCart } from '../cart/cartSlice';
import type { RootState } from '../../store/store';
import {
  placeOrderFailed,
  placeOrderRequested,
  placeOrderSucceeded,
} from './orderSlice';

export function* placeOrderWorker() {
  try {
    const items = yield* select((s: RootState) => selectCartItemsArray(s));
    const total = yield* select((s: RootState) => selectCartTotal(s));
    const order = yield* call(placeOrder, { items, total });
    yield* put(placeOrderSucceeded(order));
    yield* put(clearCart());
  } catch (err) {
    yield* put(placeOrderFailed(err instanceof Error ? err.message : String(err)));
  }
}

export function* orderSaga() {
  yield* takeLatest(placeOrderRequested.type, placeOrderWorker);
}
