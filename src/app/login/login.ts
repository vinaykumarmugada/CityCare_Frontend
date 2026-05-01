import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CitycareApi } from '../services/citycare-api';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  name: string = '';
  email: string = '';
  phone: string = '';
  username: string = '';
  password: string = '';
  mode: 'login' | 'register' = 'login';
  error = '';
  loading = false;

  constructor(private router: Router, private api: CitycareApi) {}

  onSubmit(){
    this.error = '';
    this.loading = true;
    const request = this.mode === 'login'
      ? this.api.login(this.email || this.username, this.password)
      : this.api.register({ name: this.name, email: this.email || this.username, phone: this.phone, password: this.password });

    request.subscribe({
      next: (response: any) => {
        const user = response.data ?? response;
        if (user.token) {
          localStorage.setItem('citycare_token', user.token);
        }
        localStorage.setItem('citycare_user_id', String(user.userId));
        localStorage.setItem('citycare_role', user.role);
        localStorage.setItem('citycare_name', user.name);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error = err?.error?.message || 'Request failed. Please check the backend and try again.';
        this.loading = false;
      }
    });
  }
}
