import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';
import { WishlistService } from '../../services/wishlist.service';
import { Product } from '../../models/product.model';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe, FormsModule],
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(24px)' }),
        animate('450ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ],
  template: `
    <div class="mb-3">
      <a routerLink="/products" class="btn btn-outline-secondary btn-sm">← Back to Products</a>
    </div>

    <div *ngIf="product; else notFound" [@fadeSlide]>
      <div class="card border-0 shadow-sm">
        <div class="row g-0">
          <div class="col-md-5">
            <div class="product-detail-img-wrap position-relative overflow-hidden rounded-start h-100">
              <img [src]="product.image" class="img-fluid w-100 h-100 detail-img" [alt]="product.name">
              <!-- Wishlist button on detail -->
              <button class="wishlist-btn-detail position-absolute"
                [class.wishlisted]="wishlist.isWishlisted(productId)"
                (click)="toggleWishlist()"
                [attr.aria-label]="wishlist.isWishlisted(productId) ? 'Remove from wishlist' : 'Add to wishlist'">
                {{ wishlist.isWishlisted(productId) ? '♥' : '♡' }}
              </button>
            </div>
          </div>
          <div class="col-md-7">
            <div class="card-body p-4 p-md-5">
              <span class="badge bg-secondary mb-3">{{ product.category }}</span>
              <h2 class="fw-bold mb-2">{{ product.name }}</h2>

              <!-- Rating -->
              <div class="d-flex align-items-center gap-2 mb-3" *ngIf="product.rating">
                <span class="stars-wrap">
                  <span *ngFor="let s of starsArray(product.rating)"
                    class="star"
                    [class.star-full]="s.full"
                    [class.star-half]="s.half">★</span>
                </span>
                <span class="text-muted small">{{ product.rating }} · {{ product.reviews }} reviews</span>
              </div>

              <p class="text-muted mb-4" style="line-height:1.7">{{ product.description }}</p>
              <h2 class="text-primary fw-bold mb-4">{{ product.price | currency:'INR':'symbol':'1.0-0' }}</h2>

              <!-- Quantity selector -->
              <div class="d-flex align-items-center gap-3 mb-4">
                <label class="fw-semibold small text-muted">Quantity</label>
                <div class="qty-stepper d-flex align-items-center">
                  <button class="qty-stepper-btn" (click)="changeQty(-1)" [disabled]="qty <= 1" aria-label="Decrease quantity">−</button>
                  <span class="qty-stepper-val">{{ qty }}</span>
                  <button class="qty-stepper-btn" (click)="changeQty(1)" [disabled]="qty >= 10" aria-label="Increase quantity">+</button>
                </div>
              </div>

              <div class="d-flex gap-3 flex-wrap">
                <button class="btn btn-primary btn-lg px-5 fw-semibold add-to-cart-detail"
                  (click)="addToCart()">
                  <span *ngIf="justAdded">✓ Added to Cart!</span>
                  <span *ngIf="!justAdded">🛒 Add {{ qty > 1 ? qty + '×' : '' }} to Cart</span>
                </button>
                <a routerLink="/cart" class="btn btn-outline-dark btn-lg">View Cart</a>
              </div>

              <div class="mt-4 p-3 bg-light rounded">
                <div class="row text-center g-3">
                  <div class="col-4"><div class="fw-bold">🚚</div><small class="text-muted">Free Delivery</small></div>
                  <div class="col-4"><div class="fw-bold">↩️</div><small class="text-muted">Easy Returns</small></div>
                  <div class="col-4"><div class="fw-bold">🔒</div><small class="text-muted">Secure Pay</small></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ng-template #notFound>
      <div class="alert alert-danger mt-3">
        Product not found. <a routerLink="/products">Back to products</a>
      </div>
    </ng-template>
  `
})
export class ProductDetailsComponent implements OnInit {
  product?: Product;
  productId = '';
  qty = 1;
  justAdded = false;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
    private toast: ToastService,
    public wishlist: WishlistService
  ) {}

  ngOnInit(): void {
    this.productId = this.route.snapshot.paramMap.get('id') || '';
    this.productService.getProductById(this.productId).subscribe(p => this.product = p);
  }

  changeQty(delta: number): void {
    this.qty = Math.min(10, Math.max(1, this.qty + delta));
  }

  addToCart(): void {
    if (!this.product) return;
    for (let i = 0; i < this.qty; i++) {
      this.cartService.addToCart(this.product);
    }
    this.toast.show(`${this.qty}× ${this.product.name} added to cart! 🛒`, 'success');
    this.justAdded = true;
    setTimeout(() => { this.justAdded = false; }, 1500);
  }

  toggleWishlist(): void {
    if (!this.product) return;
    const added = this.wishlist.toggle(this.productId);
    this.toast.show(added ? `${this.product.name} saved to wishlist ♥` : `${this.product.name} removed from wishlist`, 'info');
  }

  starsArray(rating: number): { full: boolean; half: boolean }[] {
    return Array.from({ length: 5 }, (_, i) => ({
      full: i < Math.floor(rating),
      half: !!(i === Math.floor(rating) && rating % 1 >= 0.5)
    }));
  }
}
