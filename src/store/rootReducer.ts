import { combineReducers } from '@reduxjs/toolkit';
import { cartReducer } from '../features/cart/cartSlice';
import { orderReducer } from '../features/order/orderSlice';
import { productsReducer } from '../features/products/productsSlice';

export const rootReducer = combineReducers({
  products: productsReducer,
  cart: cartReducer,
  order: orderReducer,
});
