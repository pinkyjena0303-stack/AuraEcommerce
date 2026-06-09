import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Product } from '../models/product.model';

const API_URL = 'http://localhost:3000/api';

const FALLBACK_PRODUCTS: Product[] = [
  { _id: '1', id: 1, name: 'Smartphone Pro X', price: 15999, category: 'Electronics', rating: 4.5, reviews: 128,
    description: 'A powerful smartphone with 5G connectivity, 108MP camera, and 5000mAh battery.',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=300&fit=crop' },
  { _id: '2', id: 2, name: 'UltraBook Laptop', price: 59999, category: 'Computers', rating: 4.7, reviews: 84,
    description: 'Sleek and powerful laptop with Intel i7 processor, 16GB RAM, 512GB SSD.',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop' },
  { _id: '3', id: 3, name: 'Wireless Headphones', price: 2999, category: 'Accessories', rating: 4.3, reviews: 211,
    description: 'Premium wireless headphones with active noise cancellation and 30-hour battery.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop' },
  { _id: '4', id: 4, name: 'Smart Watch Elite', price: 4999, category: 'Wearables', rating: 4.4, reviews: 97,
    description: 'Advanced smartwatch with health tracking, GPS, AMOLED display.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop' },
  { _id: '5', id: 5, name: 'Bluetooth Speaker', price: 1999, category: 'Accessories', rating: 4.2, reviews: 176,
    description: 'Portable waterproof Bluetooth speaker with 360 surround sound.',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop' },
  { _id: '6', id: 6, name: 'Gaming Tablet', price: 24999, category: 'Electronics', rating: 4.6, reviews: 63,
    description: '10.5" gaming tablet with 120Hz display, Snapdragon 870, 8GB RAM.',
    image: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=400&h=300&fit=crop' }
];

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private http: HttpClient) {}

  getProducts(search?: string, category?: string, sort?: string): Observable<Product[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (category) params = params.set('category', category);
    if (sort) params = params.set('sort', sort);
    return this.http.get<Product[]>(`${API_URL}/products`, { params }).pipe(
      catchError(() => of(this.sortProducts(this.filterProducts(FALLBACK_PRODUCTS, search, category), sort)))
    );
  }

  getProductById(id: string): Observable<Product> {
    return this.http.get<Product>(`${API_URL}/products/${id}`).pipe(
      catchError(() => {
        const found = FALLBACK_PRODUCTS.find(p => p._id === id || String(p.id) === id);
        return of(found || FALLBACK_PRODUCTS[0]);
      })
    );
  }

  getFallbackProducts(): Product[] { return FALLBACK_PRODUCTS; }

  private filterProducts(products: Product[], search?: string, category?: string): Product[] {
    return products.filter(p => {
      const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchCat = !category || p.category === category;
      return matchSearch && matchCat;
    });
  }

  private sortProducts(products: Product[], sort?: string): Product[] {
    const p = [...products];
    if (sort === 'price_asc') p.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') p.sort((a, b) => b.price - a.price);
    else if (sort === 'name') p.sort((a, b) => a.name.localeCompare(b.name));
    return p;
  }
}
