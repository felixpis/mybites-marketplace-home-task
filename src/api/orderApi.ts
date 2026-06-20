import type { CartItem, Order } from '../types';
import { delay } from './delay';

interface PlaceOrderRequest {
  items: CartItem[];
  total: number;
}

let orderCounter = 1000;

export async function placeOrder(request: PlaceOrderRequest): Promise<Order> {
  await delay(1400);

  if (Math.random() < 0.2) {
    throw new Error('Payment gateway timeout. Please try again.');
  }

  const id = `ORD-${(++orderCounter).toString().padStart(6, '0')}`;

  return {
    id,
    items: request.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      snapshot: { ...item.snapshot },
    })),
    total: request.total,
    createdAt: Date.now(),
  };
}
