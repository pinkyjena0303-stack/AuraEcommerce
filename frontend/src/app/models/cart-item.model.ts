import { Product } from './product.model';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
  // Keep product ref for compatibility
  product?: Product;
}
