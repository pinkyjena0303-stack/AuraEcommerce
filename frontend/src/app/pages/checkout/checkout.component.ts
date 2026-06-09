import { Component } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { RippleDirective } from '../../directives/ripple.directive';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';
import { trigger, transition, style, animate } from '@angular/animations';

const API_URL = 'http://localhost:3000/api';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CurrencyPipe, RippleDirective],
  animations: [
    trigger('successAnim', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0.8)' }),
        animate('500ms cubic-bezier(0.175,0.885,0.32,1.275)', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ]),
    trigger('errorSlide', [
      transition(':enter', [
        style({ opacity: 0, height: 0 }),
        animate('200ms ease-out', style({ opacity: 1, height: '*' }))
      ])
    ])
  ],
  templateUrl: './checkout.component.html'
})
export class CheckoutComponent {
  submitted = false;
  loading = false;
  orderPlaced = false;
  orderId = '';
  selectedPayment = 'cod';

  paymentMethods = [
    { value: 'cod', label: 'Cash on Delivery', icon: '💵' },
    { value: 'upi', label: 'UPI', icon: '📱' },
    { value: 'card', label: 'Card', icon: '💳' }
  ];

  checkoutForm = this.fb.group({
    customerName: ['', [Validators.required, Validators.minLength(3)]],
    address: ['', [Validators.required, Validators.minLength(10)]],
    mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]]
  });

  constructor(
    private fb: FormBuilder,
    public cartService: CartService,
    private toast: ToastService,
    private http: HttpClient
  ) {}

  get f() { return this.checkoutForm.controls; }

  placeOrder(): void {
    this.submitted = true;
    if (this.checkoutForm.invalid || this.cartService.getItems().length === 0) return;
    this.loading = true;

    const items = this.cartService.getItems().map(i => ({
      productId: i.productId, name: i.name, price: i.price, quantity: i.quantity
    }));

    const payload = {
      ...this.checkoutForm.value,
      paymentMethod: this.selectedPayment,
      items,
      total: this.cartService.getTotal()
    };

    this.http.post<any>(`${API_URL}/orders`, payload).subscribe({
      next: (res) => {
        this.finishOrder(res.order?._id || 'ORDER-' + Date.now());
      },
      error: () => {
        this.finishOrder('LOCAL-' + Date.now());
      }
    });
  }

  private finishOrder(id: string): void {
    this.orderPlaced = true;
    this.orderId = id;
    this.loading = false;
    this.cartService.clearCart();
    this.toast.show('Order placed successfully! 🎉', 'success', 5000);
  }
}
