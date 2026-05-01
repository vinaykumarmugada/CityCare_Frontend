import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../shared/services/api.service';
import { AuthService } from '../../shared/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { CitizenProfile } from '../../shared/models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="fade-in-up">
    <div class="page-header d-flex align-items-center gap-3">
      <div class="profile-avatar-large">{{initial}}</div>
      <div>
        <h2>My Profile</h2>
        <p>Manage your personal information</p>
      </div>
    </div>

    <div class="row g-4">
      <div class="col-lg-4">
        <div class="section-card text-center">
          <div class="profile-avatar-xl mx-auto mb-3">{{initial}}</div>
          <h4 class="mb-1" style="font-family:'Sora',sans-serif;font-weight:600">{{user?.name}}</h4>
          <p class="text-muted mb-2" style="font-size:13px">{{user?.email}}</p>
          <span class="badge badge-dispatched">{{roleDisplay}}</span>
          <hr class="my-3" style="border-color:var(--cc-border)">
          <div class="d-flex justify-content-between" style="font-size:13px">
            <span class="text-muted">Status</span>
            <span class="fw-semibold text-success"><i class="bi bi-shield-check me-1"></i>Active</span>
          </div>
        </div>
      </div>

      <div class="col-lg-8">
        <div class="section-card">
          <div class="section-card-title border-bottom pb-3 mb-4">
            <i class="bi bi-person-lines-fill me-2 text-primary-cc"></i>Personal Information
          </div>

          @if (loading()) {
            <div class="text-center py-5"><div class="spinner-border text-primary-cc"></div></div>
          } @else {
            <form (ngSubmit)="saveProfile()" #f="ngForm">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label fw-medium">Full Name</label>
                  <input class="form-control" name="name" [(ngModel)]="form.name" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-medium">Phone / Contact</label>
                  <input class="form-control" name="contactInfo" [(ngModel)]="form.contactInfo" placeholder="9876543210">
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-medium">Date of Birth <span class="text-muted" style="font-size:11px">(dd-MM-yyyy)</span></label>
                  <input class="form-control" name="dateOfBirth" [(ngModel)]="form.dateOfBirth" placeholder="15-08-1995">
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-medium">Gender</label>
                  <select class="form-select" name="gender" [(ngModel)]="form.gender">
                    <option value="">Select...</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div class="col-12">
                  <label class="form-label fw-medium">Address</label>
                  <textarea class="form-control" name="address" rows="2" [(ngModel)]="form.address" placeholder="123 Main St, City"></textarea>
                </div>
              </div>
              <div class="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                <button type="button" class="btn btn-outline-secondary px-4" (click)="loadProfile()">Reset</button>
                <button type="submit" class="btn btn-primary px-4" [disabled]="saving() || !f.valid">
                  @if (saving()) { <span class="spinner-border spinner-border-sm me-2"></span> }
                  <i class="bi bi-floppy me-2"></i>Save Changes
                </button>
              </div>
            </form>
          }
        </div>
      </div>
    </div>
  </div>
  `,
  styles: [`
    .profile-avatar-large { width:50px;height:50px;border-radius:12px;background:var(--cc-primary);color:#fff;font-size:20px;font-weight:700;display:flex;align-items:center;justify-content:center; }
    .profile-avatar-xl { width:80px;height:80px;border-radius:50%;background:var(--cc-primary-light);color:var(--cc-primary);font-size:32px;font-weight:700;display:flex;align-items:center;justify-content:center; }
  `]
})
export class ProfileComponent implements OnInit {
  private api   = inject(ApiService);
  private auth  = inject(AuthService);
  private toast = inject(ToastService);

  user    = this.auth.getUser();
  initial = (this.user?.name || 'U')[0].toUpperCase();
  loading = signal(true);
  saving  = signal(false);

  form = { name: '', contactInfo: '', dateOfBirth: '', gender: '', address: '' };

  get roleDisplay() {
    const map: Record<string,string> = { CITIZEN:'Citizen', DOCTOR:'Doctor', NURSE:'Nurse', DISPATCHER:'Dispatcher', ADMIN:'Administrator', COMPLIANCE_OFFICER:'Compliance Officer', CITY_HEALTH_OFFICER:'City Health Officer' };
    return map[this.user?.role || ''] || this.user?.role || '';
  }

  ngOnInit() { this.loadProfile(); }

  loadProfile() {
    this.loading.set(true);
    this.api.getCitizenProfile().subscribe({
      next: r => {
        this.loading.set(false);
        if (r.success && r.data) {
          const p = r.data;
          this.form = { name: p.name || this.user?.name || '', contactInfo: p.contactInfo || '', dateOfBirth: p.dateOfBirth || '', gender: p.gender || '', address: p.address || '' };
        } else {
          this.form.name = this.user?.name || '';
        }
      },
      error: () => { this.loading.set(false); this.form.name = this.user?.name || ''; }
    });
  }

  saveProfile() {
    if (!this.form.name) return;
    this.saving.set(true);
    this.api.updateCitizenProfile(this.form).subscribe({
      next: r => {
        this.saving.set(false);
        if (r.success) {
          this.toast.success('Profile updated!');
          if (this.user) {
            const updated = { ...this.user, name: this.form.name };
            localStorage.setItem('citycare_user', JSON.stringify(updated));
          }
        } else { this.toast.error(r.message || 'Update failed.'); }
      },
      error: () => { this.saving.set(false); this.toast.error('Failed to save profile.'); }
    });
  }
}
