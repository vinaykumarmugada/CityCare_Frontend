import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { ToastService } from '../shared/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="login-bg d-flex align-items-center justify-content-center min-vh-100">

    <!-- Left branding panel -->
    <div class="login-brand d-none d-lg-flex">
      <div>
        <div class="brand-logo mb-4"><i class="bi bi-hospital-fill"></i></div>
        <h1 class="brand-title">CityCare</h1>
        <p class="brand-sub">Urban Healthcare &amp;<br>Emergency Medical Response</p>
        <div class="brand-badges mt-4">
          <span class="brand-badge"><i class="bi bi-shield-check"></i>Secure</span>
          <span class="brand-badge"><i class="bi bi-lightning-fill"></i>Real-time</span>
          <span class="brand-badge"><i class="bi bi-robot"></i>24/7 Care</span>
        </div>
      </div>
    </div>

    <!-- Card -->
    <div class="login-card-wrap">
      <div class="login-card">

        <div class="d-flex d-lg-none align-items-center gap-2 mb-4">
          <span class="mobile-logo-icon"><i class="bi bi-hospital-fill"></i></span>
          <span class="mobile-logo-text">CityCare</span>
        </div>

        <!-- Tabs -->
        <ul class="nav nav-pills mb-4">
          <li class="nav-item">
            <button class="nav-link" [class.active]="tab==='login'" (click)="tab='login'; error=''">Sign In</button>
          </li>
          <li class="nav-item">
            <button class="nav-link" [class.active]="tab==='register'" (click)="tab='register'; error=''">Register</button>
          </li>
        </ul>

        <!-- LOGIN FORM -->
        @if (tab === 'login') {
          <form (ngSubmit)="onLogin()" #lf="ngForm">
            <div class="mb-3">
              <label class="form-label fw-medium">Email address</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-envelope text-muted"></i></span>
                <input type="email" class="form-control border-start-0"
                       [(ngModel)]="email" name="email"
                       placeholder="you@citycare.com" required autocomplete="username">
              </div>
            </div>
            <div class="mb-4">
              <label class="form-label fw-medium">Password</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-lock text-muted"></i></span>
                <input [type]="showPass ? 'text' : 'password'"
                       class="form-control border-start-0 border-end-0"
                       [(ngModel)]="password" name="password"
                       placeholder="••••••••" required autocomplete="current-password">
                <button type="button" class="input-group-text bg-white" (click)="showPass=!showPass">
                  <i class="bi" [class.bi-eye-slash]="showPass" [class.bi-eye]="!showPass"></i>
                </button>
              </div>
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2 login-btn" [disabled]="loading">
              @if (loading) { <span class="spinner-border spinner-border-sm me-2"></span> Signing in... }
              @else { Sign in }
            </button>
          </form>
        }

        <!-- REGISTER FORM -->
        @if (tab === 'register') {
          <form (ngSubmit)="onRegister()" #rf="ngForm">
            <div class="mb-3">
              <label class="form-label fw-medium">Full Name</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-person text-muted"></i></span>
                <input type="text" class="form-control border-start-0"
                       [(ngModel)]="reg.name" name="name"
                       placeholder="John Doe" required>
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label fw-medium">Email address</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-envelope text-muted"></i></span>
                <input type="email" class="form-control border-start-0"
                       [(ngModel)]="reg.email" name="email"
                       placeholder="you@citycare.com" required>
              </div>
            </div>
            <div class="mb-3">
              <label class="form-label fw-medium">Phone</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-telephone text-muted"></i></span>
                <input type="tel" class="form-control border-start-0"
                       [(ngModel)]="reg.phone" name="phone"
                       placeholder="9876543210" required>
              </div>
            </div>
            <div class="mb-4">
              <label class="form-label fw-medium">Password</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-lock text-muted"></i></span>
                <input [type]="showPass ? 'text' : 'password'"
                       class="form-control border-start-0 border-end-0"
                       [(ngModel)]="reg.password" name="password"
                       placeholder="••••••••" required autocomplete="new-password">
                <button type="button" class="input-group-text bg-white" (click)="showPass=!showPass">
                  <i class="bi" [class.bi-eye-slash]="showPass" [class.bi-eye]="!showPass"></i>
                </button>
              </div>
            </div>
            <div class="mb-4">
              <label class="form-label fw-medium">Confirm Password</label>
              <div class="input-group">
                <span class="input-group-text bg-white"><i class="bi bi-lock-fill text-muted"></i></span>
                <input [type]="showPass ? 'text' : 'password'"
                       class="form-control border-start-0 border-end-0"
                       [(ngModel)]="confirmPassword" name="confirmPassword"
                       placeholder="••••••••" required autocomplete="new-password">
                <button type="button" class="input-group-text bg-white" (click)="showPass=!showPass">
                  <i class="bi" [class.bi-eye-slash]="showPass" [class.bi-eye]="!showPass"></i>
                </button>
              </div>
              @if (confirmPassword && reg.password !== confirmPassword) {
                <div class="text-danger mt-1" style="font-size:12px"><i class="bi bi-exclamation-circle me-1"></i>Passwords do not match</div>
              }
            </div>
            <button type="submit" class="btn btn-primary w-100 py-2 login-btn" [disabled]="loading">
              @if (loading) { <span class="spinner-border spinner-border-sm me-2"></span> Creating account... }
              @else { Create account }
            </button>
          </form>
        }

        @if (error) {
          <div class="alert alert-danger mt-3 mb-0 py-2 fade-in-up">
            <i class="bi bi-exclamation-triangle me-1"></i> {{error}}
          </div>
        }

      </div>
    </div>
  </div>
  `,
  styles: [`
    .login-bg { background: linear-gradient(135deg, #f0fdfa 0%, #e0f2fe 100%); min-height: 100vh; }
    .login-brand {
      width: 420px; min-height: 100vh;
      background: var(--cc-primary);
      display: flex; align-items: center; justify-content: center; padding: 3rem;
      background-image: radial-gradient(circle at 20% 80%, rgba(255,255,255,.08) 0%, transparent 60%),
                        radial-gradient(circle at 80% 20%, rgba(255,255,255,.06) 0%, transparent 50%);
    }
    .brand-logo { font-size: 3rem; color: rgba(255,255,255,.9); }
    .brand-title { font-family: 'Sora',sans-serif; font-size: 2.5rem; font-weight: 700; color: #fff; margin: 0; }
    .brand-sub   { color: rgba(255,255,255,.75); font-size: 1.05rem; margin-top: .5rem; line-height: 1.6; }
    .brand-badges { display: flex; flex-wrap: wrap; gap: .5rem; }
    .brand-badge {
      background: rgba(255,255,255,.15); color: #fff;
      border-radius: 99px; padding: .3rem .85rem;
      font-size: 12px; font-weight: 500;
      display: flex; align-items: center; gap: .4rem;
    }
    .login-card-wrap { flex: 1; display: flex; align-items: center; justify-content: center; padding: 2rem; }
    .login-card {
      background: #fff; border-radius: 20px;
      padding: 2.5rem; width: 100%; max-width: 440px;
      box-shadow: 0 8px 40px rgba(0,0,0,.08);
    }
    .mobile-logo-icon { font-size: 1.8rem; color: var(--cc-primary); }
    .mobile-logo-text { font-family: 'Sora',sans-serif; font-size: 1.4rem; font-weight: 700; color: var(--cc-text); }
    .login-btn { height: 44px; font-size: 15px; letter-spacing: .02em; }
    .input-group-text { border-color: var(--cc-border); }
    .form-control.border-start-0 { border-left: none; }
    .form-control.border-end-0   { border-right: none; }
    .nav-pills .nav-link { color: var(--cc-text-muted); }
    .nav-pills .nav-link.active { background: var(--cc-primary); }
  `]
})
export class LoginComponent {
  private auth  = inject(AuthService);
  private toast = inject(ToastService);

  tab      = 'login';
  email    = '';
  password = '';
  loading  = false;
  error    = '';
  showPass = false;

  reg = { name: '', email: '', password: '', phone: '' };
  confirmPassword = '';

  onLogin() {
    if (!this.email || !this.password) { this.error = 'Please enter email and password.'; return; }
    this.loading = true; this.error = '';
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) { this.toast.success(`Welcome back, ${res.data.name}`); this.auth.redirectByRole(); }
        else { this.error = res.message || 'Login failed.'; }
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Invalid email or password.';
      }
    });
  }

  onRegister() {
    if (!this.reg.name || !this.reg.email || !this.reg.password || !this.reg.phone) {
      this.error = 'Please fill in all required fields.'; return;
    }
    if (this.reg.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.'; return;
    }
    this.loading = true; this.error = '';
    this.auth.register({ name: this.reg.name, email: this.reg.email, password: this.reg.password, phone: this.reg.phone }).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.toast.success('Account created! Please sign in.');
          this.tab = 'login';
          this.email = this.reg.email;
          this.reg = { name: '', email: '', password: '', phone: '' };
          this.confirmPassword = '';
        } else {
          this.error = res.message || 'Registration failed.';
        }
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}
