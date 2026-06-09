import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';
import { WishlistService } from '../../services/wishlist.service';
import { Product } from '../../models/product.model';
import { RippleDirective } from '../../directives/ripple.directive';
import { trigger, transition, style, animate, stagger, query } from '@angular/animations';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe, FormsModule, RippleDirective],
  animations: [
    trigger('staggerCards', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(30px)' }),
          stagger(60, [
            animate('380ms cubic-bezier(0.35,0,0.25,1)', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ]),
    trigger('heroBanner', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-20px)' }),
        animate('500ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ],
  templateUrl: './products.component.html'
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  loading = true;
  searchQuery = '';
  selectedCategory = '';
  selectedSort = '';
  categories = ['All', 'Electronics', 'Computers', 'Accessories', 'Wearables'];
  sortOptions = [
    { value: '', label: 'Default' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'name', label: 'Name A–Z' }
  ];
  addedProductId: string | null = null;

  constructor(
    private productService: ProductService,
    public cartService: CartService,
    private toast: ToastService,
    public wishlist: WishlistService
  ) {}

  ngOnInit(): void { this.loadProducts(); }

  loadProducts(): void {
    this.loading = true;
    const cat = this.selectedCategory === 'All' ? '' : this.selectedCategory;
    this.productService.getProducts(this.searchQuery, cat, this.selectedSort).subscribe({
      next: (p) => { this.products = p; this.loading = false; },
      error: () => { this.products = this.productService.getFallbackProducts(); this.loading = false; }
    });
  }

  onSearch(): void { this.loadProducts(); }
  onCategoryChange(cat: string): void { this.selectedCategory = cat; this.loadProducts(); }
  onSortChange(): void { this.loadProducts(); }
  clearFilters(): void { this.searchQuery = ''; this.selectedCategory = ''; this.selectedSort = ''; this.loadProducts(); }

  addToCart(product: Product): void {
    this.cartService.addToCart(product);
    const pid = this.getProductId(product);
    this.addedProductId = pid;
    setTimeout(() => this.addedProductId = null, 1200);
    this.toast.show(`${product.name} added to cart! 🛒`, 'success');
  }

  toggleWishlist(product: Product, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const pid = this.getProductId(product);
    const added = this.wishlist.toggle(pid);
    this.toast.show(added ? `${product.name} saved to wishlist ♥` : `${product.name} removed from wishlist`, 'info');
  }

  getProductId(p: Product): string { return p._id || String(p.id); }

  starsArray(rating: number): { full: boolean; half: boolean }[] {
    return Array.from({ length: 5 }, (_, i) => ({
      full: i < Math.floor(rating),
      half: !!(i === Math.floor(rating) && rating % 1 >= 0.5)
    }));
  }
}
