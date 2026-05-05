import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { ToastService } from '../shared/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  private auth  = inject(AuthService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);

  tab      = 'login';
  loading  = false;
  error    = '';
  showPass = false;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', Validators.required]
  });

  onLogin() {
    if (this.loginForm.invalid) {
      this.error = 'Please enter a valid email and password.';
      return;
    }
    const { email, password } = this.loginForm.value;
    this.loading = true;
    this.error = '';
    this.auth.login({ email: email || '', password: password || '' }).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.toast.success(`Welcome back, ${res.data.name}`);
          this.auth.redirectByRole();
        } else {
          this.error = res.message || 'Login failed.';
        }
      },
      error: err => {
        this.loading = false;
        this.error = err?.error?.message || 'Invalid email or password.';
      }
    });
  }

  onRegister() {
    if (this.registerForm.invalid) {
      this.error = 'Please fill in all required fields.';
      return;
    }
    const { name, email, phone, password, confirmPassword } = this.registerForm.value;
    if (password !== confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }
    this.loading = true;
    this.error = '';
    this.auth.register({ name: name || '', email: email || '', password: password || '', phone: phone || '' }).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.toast.success('Account created! Please sign in.');
          this.tab = 'login';
          this.loginForm.patchValue({ email: email || '' });
          this.registerForm.reset({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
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
