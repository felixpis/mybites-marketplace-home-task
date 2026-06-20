import { all } from 'typed-redux-saga';
import { orderSaga } from '../features/order/orderSaga';
import { productsSaga } from '../features/products/productsSaga';

export function* rootSaga() {
  yield* all([
    productsSaga(),
    orderSaga(),
  ]);
}
