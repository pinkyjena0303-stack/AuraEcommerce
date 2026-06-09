import { Component, signal, effect } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';
import { RippleDirective } from '../../directives/ripple.directive';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, CurrencyPipe, RippleDirective],
  animations: [
    trigger('itemAnim', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(-24px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ]),
      transition(':leave', [
        animate('250ms ease-in', style({ opacity: 0, transform: 'translateX(24px)', height: '0', padding: '0', overflow: 'hidden' }))
      ])
    ]),
    trigger('totalAnim', [
      transition('* => *', [
        style({ transform: 'scale(1.15)', color: '#198754' }),
        animate('400ms ease-out', style({ transform: 'scale(1)', color: '*' }))
      ])
    ])
  ],
  templateUrl: './cart.component.html'
})
export class CartComponent {
  displayTotal = signal(0);
  animTotal = signal(0);

  constructor(public cartService: CartService, private toast: ToastService) {
    effect(() => {
      const target = this.cartService.getTotal();
      this.animateTotal(this.displayTotal(), target);
    });
  }

  private animateTotal(from: number, to: number): void {
    const steps = 20;
    const diff = to - from;
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const val = Math.round(from + (diff * step / steps));
      this.displayTotal.set(val);
      this.animTotal.set(val);
      if (step >= steps) { clearInterval(interval); this.displayTotal.set(to); }
    }, 18);
  }

  increment(productId: string): void {
    const item = this.cartService.getItems().find(i => i.productId === productId);
    if (item) this.cartService.updateQuantity(productId, item.quantity + 1);
  }

  decrement(productId: string): void {
    const item = this.cartService.getItems().find(i => i.productId === productId);
    if (!item) return;
    if (item.quantity <= 1) this.removeItem(productId, item.name);
    else this.cartService.updateQuantity(productId, item.quantity - 1);
  }

  removeItem(productId: string, name: string): void {
    this.cartService.removeItem(productId);
    this.toast.show(`${name} removed`, 'info');
  }

  clearCart(): void {
    this.cartService.clearCart();
    this.toast.show('Cart cleared', 'info');
  }

  formatINR(n: number): string {
    return '₹' + n.toLocaleString('en-IN');
  }

  trackByProductId(_: number, item: any): string { return item.productId; }
}
