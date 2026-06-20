import type { Category, Product } from '../types';

// Linear Congruential Generator — deterministic, no Date.now/Math.random
function createRng(seed: number) {
  let s = seed;
  return (): number => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 4294967296;
  };
}

const CATEGORIES: Category[] = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Garden',
  'Sports',
  'Toys',
  'Beauty',
  'Food',
  'Automotive',
  'Other',
];

const ADJECTIVES = [
  'Premium', 'Classic', 'Modern', 'Vintage', 'Professional', 'Deluxe',
  'Essential', 'Advanced', 'Superior', 'Ultimate', 'Elite', 'Original',
  'Natural', 'Organic', 'Smart', 'Ultra', 'Pro', 'Standard', 'Luxury', 'Compact',
];

const NOUNS_BY_CATEGORY: Record<Category, string[]> = {
  Electronics: ['Headphones', 'Speaker', 'Charger', 'Cable', 'Stand', 'Hub', 'Monitor', 'Keyboard', 'Mouse', 'Dock'],
  Clothing: ['T-Shirt', 'Jacket', 'Pants', 'Shorts', 'Hoodie', 'Sweater', 'Coat', 'Jeans', 'Dress', 'Vest'],
  Books: ['Novel', 'Guide', 'Handbook', 'Workbook', 'Memoir', 'Biography', 'Cookbook', 'Journal', 'Atlas', 'Almanac'],
  'Home & Garden': ['Lamp', 'Vase', 'Rug', 'Pillow', 'Planter', 'Tool Set', 'Chair', 'Shelf', 'Mirror', 'Candle'],
  Sports: ['Ball', 'Racket', 'Mat', 'Weights', 'Gloves', 'Bag', 'Helmet', 'Jersey', 'Bands', 'Bottle'],
  Toys: ['Puzzle', 'Doll', 'Car', 'Train', 'Blocks', 'Game', 'Kit', 'Figure', 'Robot', 'Craft Set'],
  Beauty: ['Cream', 'Serum', 'Mask', 'Oil', 'Balm', 'Lotion', 'Spray', 'Brush', 'Kit', 'Palette'],
  Food: ['Snack', 'Mix', 'Bar', 'Coffee', 'Tea', 'Sauce', 'Blend', 'Pack', 'Bundle', 'Assortment'],
  Automotive: ['Cover', 'Mat', 'Cleaner', 'Organizer', 'Light', 'Charger', 'Mount', 'Cushion', 'Kit', 'Mirror'],
  Other: ['Item', 'Set', 'Kit', 'Bundle', 'Pack', 'Collection', 'Assortment', 'Box', 'Lot', 'Product'],
};

const DESCRIPTIONS = [
  'High-quality product built to last. Perfect for everyday use.',
  'Designed with precision and care. Meets the highest standards.',
  'A top-rated choice among customers. Excellent value for money.',
  'Crafted from premium materials. Durable and reliable.',
  'Versatile and practical. A must-have for any household.',
  'Engineered for performance. Trusted by professionals worldwide.',
  'Sleek design meets functionality. Ideal for modern lifestyles.',
  'Outstanding quality at an affordable price. Highly recommended.',
  'Innovative design for maximum comfort and convenience.',
  'Tested and approved by experts. Satisfaction guaranteed.',
];

// Fixed reference — keeps generated data deterministic across runs
const BASE_TIMESTAMP = 1700000000000;

function generate(count: number): Product[] {
  const rng = createRng(42);
  const pick = <T>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];

  const products: Product[] = [];
  for (let i = 0; i < count; i++) {
    const category = pick(CATEGORIES);
    const adj = pick(ADJECTIVES);
    const noun = pick(NOUNS_BY_CATEGORY[category]);
    const variant = Math.floor(rng() * 900 + 100);

    products.push({
      id: `product-${i + 1}`,
      title: `${adj} ${noun} ${variant}`,
      description: pick(DESCRIPTIONS),
      price: Math.round((rng() * 499 + 1) * 100) / 100,
      category,
      image: `https://picsum.photos/seed/${i + 1}/400/400`,
      stock: Math.floor(rng() * 100),
      rating: Math.round((3 + rng() * 2) * 10) / 10,
      reviewCount: Math.floor(rng() * 500),
      createdAt: BASE_TIMESTAMP - Math.floor(rng() * 365 * 24 * 60 * 60 * 1000),
    });
  }
  return products;
}

export const productDb: readonly Product[] = generate(10_000);
