import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CartItem } from '../models/cart-item.model';
import { Product } from '../models/product.model';

const API_URL = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class CartService {
  private items = signal<CartItem[]>([]);
  readonly cartItems = computed(() => this.items());
  readonly cartCount = computed(() => this.items().reduce((n, i) => n + i.quantity, 0));
  readonly cartTotal = computed(() => this.items().reduce((t, i) => t + i.price * i.quantity, 0));

  constructor(private http: HttpClient) {
    this.loadFromBackend();
  }

  private loadFromBackend(): void {
    this.http.get<any>(`${API_URL}/cart`).subscribe({
      next: (res) => this.items.set(res.items || []),
      error: () => {} // silently use local state
    });
  }

  getItems(): CartItem[] { return this.items(); }
  getTotal(): number { return this.cartTotal(); }
  getCartCount(): number { return this.cartCount(); }

  addToCart(product: Product): void {
    const pid = product._id || String(product.id);
    this.http.post<any>(`${API_URL}/cart`, { productId: pid, quantity: 1 }).subscribe({
      next: (res) => this.items.set(res.items || []),
      error: () => {
        // Fallback local
        const cur = this.items();
        const ex = cur.find(i => i.productId === pid);
        if (ex) {
          this.items.set(cur.map(i => i.productId === pid ? { ...i, quantity: i.quantity + 1 } : i));
        } else {
          this.items.set([...cur, {
            productId: pid, name: product.name, price: product.price,
            image: product.image, category: product.category, quantity: 1
          }]);
        }
      }
    });
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) { this.removeItem(productId); return; }
    this.http.put<any>(`${API_URL}/cart/${productId}`, { quantity }).subscribe({
      next: (res) => this.items.set(res.items || []),
      error: () => this.items.set(this.items().map(i => i.productId === productId ? { ...i, quantity } : i))
    });
  }

  removeItem(productId: string): void {
    this.http.delete<any>(`${API_URL}/cart/${productId}`).subscribe({
      next: (res) => this.items.set(res.items || []),
      error: () => this.items.set(this.items().filter(i => i.productId !== productId))
    });
  }

  clearCart(): void {
    this.http.delete<any>(`${API_URL}/cart`).subscribe({
      next: () => this.items.set([]),
      error: () => this.items.set([])
    });
  }
}
