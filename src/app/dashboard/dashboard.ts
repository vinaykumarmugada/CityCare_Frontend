import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CitycareApi } from '../services/citycare-api';

type Role = 'CITIZEN' | 'DOCTOR' | 'NURSE' | 'DISPATCHER' | 'ADMIN' | 'COMPLIANCE_OFFICER' | 'CITY_HEALTH_OFFICER';
type EmergencyType = 'ACCIDENT' | 'HEART_ATTACK' | 'FIRE' | 'STROKE' | 'FALL' | 'OTHER';
type PatientStatus = 'ADMITTED' | 'UNDER_OBSERVATION' | 'STABLE' | 'DISCHARGED';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  readonly staffRoles: Role[] = ['DOCTOR', 'NURSE', 'DISPATCHER', 'COMPLIANCE_OFFICER', 'CITY_HEALTH_OFFICER'];
  readonly emergencyTypes: EmergencyType[] = ['ACCIDENT', 'HEART_ATTACK', 'FIRE', 'STROKE', 'FALL', 'OTHER'];
  readonly patientStatuses: PatientStatus[] = ['ADMITTED', 'UNDER_OBSERVATION', 'STABLE', 'DISCHARGED'];

  userId = Number(localStorage.getItem('citycare_user_id'));
  role = (localStorage.getItem('citycare_role') || 'CITIZEN') as Role;
  name = localStorage.getItem('citycare_name') || 'User';
  selectedFile?: File;
  documents: any[] = [];
  users: any[] = [];
  citizens: any[] = [];
  allDocuments: any[] = [];
  activePatients: any[] = [];
  dischargedPatients: any[] = [];
  pendingEmergencies: any[] = [];
  dispatchedEmergencies: any[] = [];
  message = '';
  error = '';
  loading = false;

  staffForm = { name: '', email: '', password: '', phone: '', role: 'DOCTOR' as Role, facilityId: 1 };
  emergencyForm = { type: 'ACCIDENT' as EmergencyType, location: '', description: '' };

  constructor(private api: CitycareApi, private router: Router) {}

  ngOnInit() {
    if (!localStorage.getItem('citycare_token')) {
      this.router.navigate(['/login']);
      return;
    }
    this.refresh();
  }

  refresh() {
    this.error = '';
    this.message = '';
    this.loading = true;

    if (this.role === 'CITIZEN') {
      this.api.citizenDocuments(this.userId).subscribe({
        next: (docs: any[]) => { this.documents = docs; this.loading = false; },
        error: (err: any) => this.fail(err)
      });
      return;
    }

    this.api.hydrateAdminData().subscribe({
      next: (data: any) => {
        this.users = data.users;
        this.citizens = data.citizens;
        this.allDocuments = data.documents;
        this.activePatients = data.activePatients;
        this.dischargedPatients = data.dischargedPatients;
        this.pendingEmergencies = data.pendingEmergencies;
        this.dispatchedEmergencies = data.dispatchedEmergencies;
        this.loading = false;
      },
      error: err => this.fail(err)
    });
  }

  get isAdmin() {
    return this.role === 'ADMIN';
  }

  get isDispatcher() {
    return this.role === 'DISPATCHER';
  }

  get isCitizenVerified() {
    return this.documents.some(doc => doc.verificationStatus === 'VERIFIED');
  }

  nameForCitizen(citizenId: number) {
    return this.citizens.find(citizen => citizen.citizenId === citizenId)?.name || `Citizen ${citizenId}`;
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] || undefined;
  }

  uploadDocument() {
    if (!this.selectedFile) {
      this.error = 'Choose a document before uploading.';
      return;
    }
    this.api.uploadDocument(this.userId, this.selectedFile).subscribe({
      next: () => { this.message = 'Document uploaded for admin review.'; this.refresh(); },
      error: (err: any) => this.fail(err)
    });
  }

  verify(documentId: number, status: 'VERIFIED' | 'REJECTED') {
    this.api.verifyDocument(documentId, status).subscribe({
      next: () => { this.message = `Document ${status.toLowerCase()}.`; this.refresh(); },
      error: (err: any) => this.fail(err)
    });
  }

  createStaff() {
    this.api.createStaff(this.staffForm).subscribe({
      next: () => {
        this.message = 'Staff account created and saved to the staff table.';
        this.staffForm = { name: '', email: '', password: '', phone: '', role: 'DOCTOR', facilityId: 1 };
        this.refresh();
      },
      error: (err: any) => this.fail(err)
    });
  }

  reportEmergency() {
    if (!this.isCitizenVerified) {
      this.error = 'Your document must be verified before you can report an emergency.';
      return;
    }
    this.api.reportEmergency(this.emergencyForm).subscribe({
      next: () => {
        this.message = 'Emergency reported.';
        this.emergencyForm = { type: 'ACCIDENT', location: '', description: '' };
      },
      error: (err: any) => this.fail(err)
    });
  }

  discharge(patientId: number) {
    this.api.updatePatientStatus(patientId, 'DISCHARGED').subscribe({
      next: () => { this.message = 'Patient discharged.'; this.refresh(); },
      error: (err: any) => this.fail(err)
    });
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  private fail(err: any) {
    this.loading = false;
    this.error = err?.error?.message || 'Something went wrong. Please check the backend services.';
  }
}
