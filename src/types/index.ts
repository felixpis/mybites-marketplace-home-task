export type Category =
  | 'Electronics'
  | 'Clothing'
  | 'Books'
  | 'Home & Garden'
  | 'Sports'
  | 'Toys'
  | 'Beauty'
  | 'Food'
  | 'Automotive'
  | 'Other';

export type SortOption =
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'name_asc'
  | 'name_desc';

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  stock: number;
  rating: number;
  reviewCount: number;
  createdAt: number;
}

export interface ProductQuery {
  search: string;
  category: Category | null;
  sort: SortOption;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
  snapshot: {
    title: string;
    price: number;
    image: string;
  };
}

export interface OrderItem {
  productId: string;
  quantity: number;
  snapshot: {
    title: string;
    price: number;
    image: string;
  };
}

export interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  createdAt: number;
}
