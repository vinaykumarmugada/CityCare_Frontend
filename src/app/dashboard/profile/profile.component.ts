import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CitizenService } from '../../shared/services/citizen.service';
import { AuthService } from '../../shared/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { CitizenProfile } from '../../shared/models/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
  private citizenService = inject(CitizenService);
  private auth  = inject(AuthService);
  private toast = inject(ToastService);

  user    = this.auth.getUser();
  initial = (this.user?.name || 'U')[0].toUpperCase();
  loading = signal(true);
  saving  = signal(false);
  isCitizen = this.user?.role === 'CITIZEN';

  form = { name: '', contactInfo: '', dateOfBirth: '', gender: '', address: '' };

  get roleDisplay() {
    const map: Record<string,string> = { CITIZEN:'Citizen', DOCTOR:'Doctor', NURSE:'Nurse', DISPATCHER:'Dispatcher', ADMIN:'Administrator', COMPLIANCE_OFFICER:'Compliance Officer', CITY_HEALTH_OFFICER:'City Health Officer' };
    return map[this.user?.role || ''] || this.user?.role || '';
  }

  ngOnInit() { this.loadProfile(); }

  loadProfile() {
    this.loading.set(true);
    this.citizenService.getCitizenProfile().subscribe({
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
    this.citizenService.updateCitizenProfile(this.form).subscribe({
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
