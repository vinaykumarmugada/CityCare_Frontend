import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../shared/services/api.service';
import { AuthService } from '../../shared/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { CitizenDocument, Emergency, Notification } from '../../shared/models/models';

@Component({
  selector: 'app-citizen',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
  <div class="fade-in-up">

    <!-- Header -->
    <div class="page-header d-flex align-items-start justify-content-between flex-wrap gap-2">
      <div>
        <h2>My Health Dashboard</h2>
        <p>Welcome back, {{user?.name}}. Your health at a glance.</p>
      </div>
      <button class="btn btn-danger px-3" (click)="openEmergencyModal()" [disabled]="!isVerified()">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>Report Emergency
      </button>
    </div>

    <!-- Metric cards -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="metric-card">
          <div class="metric-icon" style="background:#fee2e2; color:#dc2626">
            <i class="bi bi-exclamation-triangle"></i>
          </div>
          <div>
            <div class="metric-label">My Emergencies</div>
            <div class="metric-value">{{emergencies().length}}</div>
            <div class="metric-sub">Total reported</div>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="metric-card">
          <div class="metric-icon" style="background:#dbeafe; color:#1d4ed8">
            <i class="bi bi-activity"></i>
          </div>
          <div>
            <div class="metric-label">Active Cases</div>
            <div class="metric-value">{{activeCount}}</div>
            <div class="metric-sub">In progress</div>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="metric-card">
          <div class="metric-icon" style="background:#d1fae5; color:#065f46">
            <i class="bi bi-bell"></i>
          </div>
          <div>
            <div class="metric-label">Notifications</div>
            <div class="metric-value">{{notifications().length}}</div>
            <div class="metric-sub">Total received</div>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="metric-card">
          <div class="metric-icon" style="background:#ede9fe; color:#6d28d9">
            <i class="bi bi-shield-check"></i>
          </div>
          <div>
            <div class="metric-label">Verification</div>
            <div class="metric-value" style="font-size:16px">{{isVerified() ? 'Verified' : 'Pending'}}</div>
            <div class="metric-sub">Required to report</div>
          </div>
        </div>
      </div>
    </div>

    <div class="row g-3">
      <!-- Document verification -->
      <div class="col-12">
        <div class="section-card">
          <div class="section-card-title d-flex align-items-center justify-content-between">
            <span><i class="bi bi-file-earmark-check me-2 text-primary-cc"></i>Document Verification</span>
            <span class="badge" [ngClass]="isVerified() ? 'badge-active' : 'badge-reported'">{{isVerified() ? 'VERIFIED' : 'NOT VERIFIED'}}</span>
          </div>
          <div class="d-flex gap-2 flex-wrap mb-3">
            <input class="form-control" style="max-width:360px" type="file" accept=".jpg,.jpeg,.png,.pdf" (change)="onDocumentSelected($event)">
            <button class="btn btn-primary" (click)="uploadDocument()" [disabled]="!selectedDocument || uploadingDocument()">
              @if (uploadingDocument()) { <span class="spinner-border spinner-border-sm me-1"></span> }
              Upload Document
            </button>
          </div>
          @if (documents().length === 0) {
            <div class="text-muted" style="font-size:13px">Upload an identity document and wait for admin approval before reporting emergencies.</div>
          } @else {
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead><tr><th>Document ID</th><th>Status</th><th>Uploaded</th></tr></thead>
                <tbody>
                  @for (d of documents(); track d.documentId) {
                    <tr>
                      <td>{{d.documentId}}</td>
                      <td><span class="badge" [ngClass]="d.verificationStatus === 'VERIFIED' ? 'badge-active' : d.verificationStatus === 'REJECTED' ? 'badge-inactive' : 'badge-reported'">{{d.verificationStatus}}</span></td>
                      <td class="text-muted">{{d.uploadedDate || 'N/A'}}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </div>

      <!-- My emergencies -->
      <div class="col-lg-7">
        <div class="section-card">
          <div class="section-card-title d-flex align-items-center justify-content-between pb-2 border-bottom mb-3">
            <div class="d-flex align-items-center gap-3">
              <span><i class="bi bi-exclamation-triangle me-2 text-danger"></i>Emergencies</span>
              <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-secondary" [class.active]="activeTab()==='active'" (click)="activeTab.set('active')">Active</button>
                <button class="btn btn-outline-secondary" [class.active]="activeTab()==='history'" (click)="activeTab.set('history')">History</button>
              </div>
            </div>
            <button class="btn btn-sm btn-outline-secondary" (click)="loadEmergencies()">
              <i class="bi bi-arrow-clockwise"></i>
            </button>
          </div>

          @if (loading()) {
            <div class="text-center py-4">
              <div class="spinner-border spinner-border-sm text-primary-cc"></div>
            </div>
          } @else if (displayedEmergencies().length === 0) {
            <div class="empty-state">
              @if (activeTab() === 'active') {
                <i class="bi bi-check-circle-fill text-success fs-2"></i>
                <p class="mt-2 mb-0 text-muted">No active emergencies. Stay safe!</p>
              } @else {
                <i class="bi bi-clock-history text-muted fs-2"></i>
                <p class="mt-2 mb-0 text-muted">No emergency history found.</p>
              }
            </div>
          } @else {
            <div class="table-responsive">
              <table class="table table-hover mb-0">
                <thead><tr>
                  <th>Type</th><th>Location</th><th>Status</th><th>Date</th>
                </tr></thead>
                <tbody>
                  @for (e of displayedEmergencies(); track e.emergencyId) {
                    <tr>
                      <td><i class="bi bi-exclamation-circle text-danger me-1"></i>{{e.type}}</td>
                      <td class="text-muted" style="max-width:160px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap">{{e.location}}</td>
                      <td><span class="badge" [ngClass]="statusClass(e.status)">{{e.status}}</span></td>
                      <td class="text-muted">{{e.createdAt | date:'MMM d'}}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </div>

      <!-- Recent notifications -->
      <div class="col-lg-5">
        <div class="section-card">
          <div class="section-card-title"><i class="bi bi-bell me-2 text-primary-cc"></i>Recent Notifications</div>
          @if (notifications().length === 0) {
            <div class="empty-state">
              <i class="bi bi-bell-slash text-muted fs-2"></i>
              <p class="mt-2 mb-0 text-muted" style="font-size:13px">No notifications yet</p>
            </div>
          } @else {
            <div class="notif-feed">
              @for (n of notifications().slice(0,5); track n.notificationId) {
                <div class="notif-feed-item" [class.unread]="n.status==='UNREAD'">
                  <div class="notif-feed-icon">
                    <i class="bi bi-{{n.category==='EMERGENCY'?'exclamation-triangle-fill text-danger':'bell text-primary-cc'}}"></i>
                  </div>
                  <div>
                    <div style="font-size:13px; font-weight:600">{{n.title}}</div>
                    <div style="font-size:12px; color:var(--cc-text-muted)">{{n.message}}</div>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>

    <!-- Emergency modal -->
    @if (showModal()) {
      <div class="modal-backdrop-custom" (click)="showModal.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-card-header">
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-exclamation-triangle-fill text-danger fs-5"></i>
              <span>Report Emergency</span>
            </div>
            <button class="icon-btn" (click)="showModal.set(false)"><i class="bi bi-x-lg"></i></button>
          </div>
          <div class="modal-card-body">
            <div class="mb-3">
              <label class="form-label fw-medium">Emergency Type</label>
              <select class="form-select" [(ngModel)]="eForm.type">
                <option value="">Select type...</option>
                <option value="HEART_ATTACK">Heart Attack</option>
                <option value="ACCIDENT">Road Accident</option>
                <option value="STROKE">Stroke</option>
                <option value="FIRE">Fire</option>
                <option value="FALL">Fall / Injury</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label fw-medium">Location</label>
              <input class="form-control" [(ngModel)]="eForm.location" placeholder="e.g. Gandhipuram Signal, Coimbatore">
            </div>
            <div class="mb-3">
              <label class="form-label fw-medium">Description</label>
              <textarea class="form-control" rows="3" [(ngModel)]="eForm.description" placeholder="Describe what is happening..."></textarea>
            </div>
            <div class="d-flex gap-2">
              <button class="btn btn-danger flex-fill" (click)="submitEmergency()" [disabled]="submitting()">
                @if (submitting()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                <i class="bi bi-exclamation-triangle-fill me-1"></i>Submit Emergency
              </button>
              <button class="btn btn-outline-secondary" (click)="showModal.set(false)">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }

  </div>
  `,
  styles: [`
    .empty-state { text-align:center; padding:2rem; color:var(--cc-text-muted); }
    .notif-feed { display:flex; flex-direction:column; gap:.5rem; }
    .notif-feed-item { display:flex; align-items:flex-start; gap:.75rem; padding:.6rem .75rem; border-radius:10px; background:var(--cc-bg); }
    .notif-feed-item.unread { background:var(--cc-primary-light); }
    .notif-feed-icon { font-size:1rem; margin-top:2px; }
    .modal-backdrop-custom { position:fixed; inset:0; background:rgba(0,0,0,.45); z-index:1055; display:flex; align-items:center; justify-content:center; padding:1rem; }
    .modal-card { background:#fff; border-radius:16px; width:100%; max-width:480px; box-shadow:var(--cc-shadow-md); overflow:hidden; }
    .modal-card-header { padding:1rem 1.25rem; border-bottom:1px solid var(--cc-border); display:flex; align-items:center; justify-content:space-between; font-weight:600; }
    .modal-card-body { padding:1.25rem; }
    .icon-btn { background:none; border:none; cursor:pointer; padding:.25rem; border-radius:6px; color:var(--cc-text-muted); }
    .quick-links { display:flex; flex-wrap:wrap; gap:.75rem; }
    .quick-link-btn { display:flex; align-items:center; gap:.5rem; padding:.5rem 1rem; border-radius:8px; background:var(--cc-primary-light); color:var(--cc-primary); font-size:13px; font-weight:500; cursor:pointer; text-decoration:none; border:1px solid transparent; transition:all .15s; }
    .quick-link-btn:hover { background:var(--cc-primary); color:#fff; }
    .quick-link-btn i { font-size:1rem; }
  `]
})
export class CitizenComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);

  user = this.auth.getUser();
  emergencies = signal<Emergency[]>([]);
  notifications = signal<any[]>([]);
  documents = signal<CitizenDocument[]>([]);
  loading = signal(false);
  showModal = signal(false);
  submitting = signal(false);
  uploadingDocument = signal(false);
  selectedDocument: File | null = null;

  eForm = { type: '', location: '', description: '' };
  activeTab = signal<'active' | 'history'>('active');

  activeEmergencies = computed(() => this.emergencies().filter(e => e.status === 'REPORTED' || e.status === 'DISPATCHED'));
  historyEmergencies = computed(() => this.emergencies().filter(e => e.status === 'ADMITTED' || e.status === 'CLOSED'));
  displayedEmergencies = computed(() => this.activeTab() === 'active' ? this.activeEmergencies() : this.historyEmergencies());

  get activeCount() { return this.activeEmergencies().length; }

  isVerified = computed(() => this.documents().some(d => d.verificationStatus === 'VERIFIED'));

  ngOnInit() {
    this.route.queryParams.subscribe(p => {
      if (p['tab'] === 'history') this.activeTab.set('history');
    });
    this.loadEmergencies(); this.loadNotifications(); this.loadDocuments();
  }

  loadEmergencies() {
    this.loading.set(true);
    this.api.getMyEmergencies().subscribe({
      next: r => { this.loading.set(false); if (r.success) this.emergencies.set(r.data); },
      error: () => this.loading.set(false)
    });
  }

  loadNotifications() {
    this.api.getNotifications(this.auth.getUserId()).subscribe(r => {
      if (r.success) this.notifications.set(r.data);
    });
  }

  openEmergencyModal() {
    if (!this.isVerified()) {
      this.toast.error('Admin must verify your document before you can report an emergency.');
      return;
    }
    this.eForm = { type: '', location: '', description: '' };
    this.showModal.set(true);
  }

  onDocumentSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;
    if (!file) return;
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    const maxSizeMB = 5;
    if (!allowedTypes.includes(file.type)) {
      this.toast.error('Invalid file type. Only JPG, PNG, and PDF are allowed.');
      input.value = '';
      this.selectedDocument = null;
      return;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      this.toast.error(`File too large. Maximum allowed size is ${maxSizeMB}MB.`);
      input.value = '';
      this.selectedDocument = null;
      return;
    }
    this.selectedDocument = file;
  }

  uploadDocument() {
    if (!this.selectedDocument) { this.toast.error('Choose a document first.'); return; }
    this.uploadingDocument.set(true);
    this.api.uploadCitizenDocument(this.auth.getUserId(), this.selectedDocument).subscribe({
      next: r => {
        this.uploadingDocument.set(false);
        if (r.success) {
          this.toast.success('Document uploaded for admin review.');
          this.selectedDocument = null;
          this.loadDocuments();
        }
      },
      error: () => { this.uploadingDocument.set(false); this.toast.error('Failed to upload document.'); }
    });
  }

  submitEmergency() {
    if (!this.isVerified()) { this.toast.error('Admin must verify your document before you can report an emergency.'); return; }
    if (!this.eForm.type || !this.eForm.location) { this.toast.error('Type and location are required.'); return; }
    this.submitting.set(true);
    this.api.reportEmergency(this.eForm).subscribe({
      next: r => {
        this.submitting.set(false);
        if (r.success) {
          this.toast.success('Emergency reported. Help is on the way!');
          this.showModal.set(false);
          this.loadEmergencies();
        }
      },
      error: () => { this.submitting.set(false); this.toast.error('Failed to report. Call 108 directly!'); }
    });
  }

  loadDocuments() {
    this.api.getCitizenDocuments(this.auth.getUserId()).subscribe(r => {
      if (r.success) this.documents.set(r.data);
    });
  }

  statusClass(s: string) {
    return { 'badge-reported': s === 'REPORTED', 'badge-dispatched': s === 'DISPATCHED', 'badge-admitted': s === 'ADMITTED', 'badge-closed': s === 'CLOSED' };
  }
}
