import { productDb } from './db';
import { delay } from './delay';
import type { PaginatedResponse, Product, ProductQuery } from '../types';

export async function fetchProducts(
  query: ProductQuery,
  page: number,
  limit: number,
): Promise<PaginatedResponse<Product>> {
  await delay(400);

  let results: readonly Product[] = productDb;

  if (query.search) {
    const lower = query.search.toLowerCase();
    results = results.filter(
      (p) =>
        p.title.toLowerCase().includes(lower) ||
        p.description.toLowerCase().includes(lower),
    );
  }

  if (query.category !== null) {
    results = results.filter((p) => p.category === query.category);
  }

  const sorted = [...results].sort((a, b) => {
    switch (query.sort) {
      case 'price_asc':
        return a.price - b.price;
      case 'price_desc':
        return b.price - a.price;
      case 'name_asc':
        return a.title.localeCompare(b.title);
      case 'name_desc':
        return b.title.localeCompare(a.title);
      case 'newest':
      default:
        return b.createdAt - a.createdAt;
    }
  });

  const total = sorted.length;
  const offset = (page - 1) * limit;
  const items = sorted.slice(offset, offset + limit);

  return { items, total, page, limit };
}

export async function getProductById(id: string): Promise<Product | undefined> {
  await delay(200);
  return productDb.find((p) => p.id === id);
}
