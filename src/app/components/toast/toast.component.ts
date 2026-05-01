import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cc-toast-wrap">
      @for (t of toast.toasts(); track t.id) {
        <div class="cc-toast" [ngClass]="t.type">
          <i class="bi" [ngClass]="{
            'bi-check-circle-fill text-success': t.type==='success',
            'bi-x-circle-fill text-danger':      t.type==='error',
            'bi-info-circle-fill text-primary-cc':t.type==='info'
          }"></i>
          <span>{{t.message}}</span>
          <button class="btn-close btn-close-sm ms-auto" (click)="toast.remove(t.id)"></button>
        </div>
      }
    </div>
  `
})
export class ToastComponent { toast = inject(ToastService); }
