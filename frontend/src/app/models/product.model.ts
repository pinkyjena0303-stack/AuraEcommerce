export interface Product {
  _id?: string;
  id?: number;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  rating?: number;
  reviews?: number;
}
