import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CartService } from './services/cart.service';
import { AuthService } from './services/auth.service';
import { ToastService } from './services/toast.service';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  animations: [
    trigger('routeAnimation', [
      transition('* <=> *', [
        style({ opacity: 0, transform: 'translateY(16px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('toastAnim', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(100%)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0, transform: 'translateX(100%)' }))
      ])
    ])
  ],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow">
      <div class="container">
        <a class="navbar-brand fw-bold" routerLink="/products">
          <span class="text-warning">⚡</span> AuraEcommerce
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto align-items-center gap-2">
            <li class="nav-item">
              <a class="nav-link" routerLink="/products">Products</a>
            </li>
            <li class="nav-item">
              <a class="nav-link position-relative" routerLink="/cart">
                🛒 Cart
                <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark"
                  *ngIf="cartService.cartCount() > 0">
                  {{ cartService.cartCount() }}
                </span>
              </a>
            </li>
            <li class="nav-item" *ngIf="!authService.isLoggedIn()">
              <a class="btn btn-outline-light btn-sm" routerLink="/login">Login</a>
            </li>
            <li class="nav-item" *ngIf="authService.isLoggedIn()">
              <span class="nav-link text-warning small">{{ authService.user()?.name }}</span>
            </li>
            <li class="nav-item" *ngIf="authService.isLoggedIn()">
              <button class="btn btn-outline-danger btn-sm" (click)="authService.logout()">Logout</button>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <main class="container my-4">
      <div [@routeAnimation]="outlet.isActivated ? outlet.activatedRoute : ''">
        <router-outlet #outlet="outlet"></router-outlet>
      </div>
    </main>

    <!-- Toast container -->
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index:9999">
      <div *ngFor="let t of toastService.toasts()" [@toastAnim]
        class="toast show align-items-center border-0 mb-2"
        [ngClass]="{'bg-success text-white': t.type==='success', 'bg-danger text-white': t.type==='error', 'bg-info text-white': t.type==='info'}">
        <div class="d-flex">
          <div class="toast-body fw-semibold">{{ t.message }}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" (click)="toastService.dismiss(t.id)"></button>
        </div>
      </div>
    </div>
  `
})
export class AppComponent {
  constructor(
    public cartService: CartService,
    public authService: AuthService,
    public toastService: ToastService
  ) {}
}
