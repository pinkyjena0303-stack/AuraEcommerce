import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import {
  trigger, transition, style, animate, keyframes
} from '@angular/animations';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  animations: [
    trigger('pageEnter', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(40px) scale(0.95)' }),
        animate('500ms cubic-bezier(0.175,0.885,0.32,1.275)',
          style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
      ])
    ]),
    trigger('shake', [
      transition('false => true', [
        animate('500ms', keyframes([
          style({ transform: 'translateX(0)',   offset: 0   }),
          style({ transform: 'translateX(-12px)', offset: 0.15 }),
          style({ transform: 'translateX(12px)',  offset: 0.30 }),
          style({ transform: 'translateX(-10px)', offset: 0.45 }),
          style({ transform: 'translateX(10px)',  offset: 0.60 }),
          style({ transform: 'translateX(-6px)',  offset: 0.75 }),
          style({ transform: 'translateX(6px)',   offset: 0.88 }),
          style({ transform: 'translateX(0)',     offset: 1   })
        ]))
      ])
    ]),
    trigger('errorSlide', [
      transition(':enter', [
        style({ opacity: 0, height: '0px', transform: 'translateY(-6px)' }),
        animate('220ms ease-out', style({ opacity: 1, height: '*', transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0, height: '0px' }))
      ])
    ]),
    trigger('successCheck', [
      transition(':enter', [
        style({ opacity: 0, transform: 'scale(0)' }),
        animate('400ms cubic-bezier(0.175,0.885,0.32,1.275)',
          style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ])
  ],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  submitted = false;
  loading = false;
  success = false;
  errorMsg = '';
  shakeForm = false;
  showPassword = false;
  activeTab: 'login' | 'register' = 'login';

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toast: ToastService,
    private router: Router
  ) {}

  get lf() { return this.loginForm.controls; }
  get rf() { return this.registerForm.controls; }

  switchTab(tab: 'login' | 'register'): void {
    this.activeTab = tab;
    this.submitted = false;
    this.errorMsg = '';
    this.shakeForm = false;
  }

  togglePassword(): void { this.showPassword = !this.showPassword; }

  submit(): void {
    this.submitted = true;
    this.errorMsg = '';
    const form = this.activeTab === 'login' ? this.loginForm : this.registerForm;
    if (form.invalid) { this.triggerShake(); return; }
    this.loading = true;

    if (this.activeTab === 'login') {
      const { email, password } = this.loginForm.value;
      this.authService.login(email!, password!).subscribe({
        next: () => this.handleSuccess('Welcome back! 👋'),
        error: (err) => this.handleError(err)
      });
    } else {
      const { name, email, password } = this.registerForm.value;
      this.authService.register(name!, email!, password!).subscribe({
        next: () => this.handleSuccess('Account created! Welcome! 🎉'),
        error: (err) => this.handleError(err)
      });
    }
  }

  private handleSuccess(msg: string): void {
    this.success = true;
    this.loading = false;
    this.toast.show(msg, 'success');
    setTimeout(() => this.router.navigate(['/products']), 900);
  }

  private handleError(err: string): void {
    this.loading = false;
    this.errorMsg = err || 'Something went wrong. Please try again.';
    this.triggerShake();
  }

  private triggerShake(): void {
    this.shakeForm = true;
    setTimeout(() => { this.shakeForm = false; }, 600);
  }
}
