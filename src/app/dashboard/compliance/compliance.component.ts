import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../shared/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { ComplianceRecord, Audit, AuditLog } from '../../shared/models/models';

@Component({
  selector: 'app-compliance',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
  <div class="fade-in-up">
    <div class="page-header"><h2>Compliance Center</h2><p>Manage records and audits</p></div>

    <div class="cc-tabs mb-4">
      <button class="cc-tab" [class.active]="tab()==='records'" (click)="tab.set('records')"><i class="bi bi-file-earmark-text me-1"></i>Records</button>
      <button class="cc-tab" [class.active]="tab()==='audits'"  (click)="tab.set('audits')"><i class="bi bi-clipboard2-check me-1"></i>Audits</button>
      <button class="cc-tab" [class.active]="tab()==='logs'"    (click)="tab.set('logs'); loadLogs()"><i class="bi bi-journal-text me-1"></i>Logs</button>
    </div>

    <!-- Compliance Records -->
    @if (tab()==='records') {
      <div class="section-card">
        <div class="section-card-title d-flex justify-content-between align-items-center">
          <span>Compliance Records</span>
          <button class="btn btn-sm btn-primary" (click)="showRecModal.set(true)"><i class="bi bi-plus me-1"></i>New Record</button>
        </div>
        @if (loading()) {
          <div class="text-center py-4"><div class="spinner-border spinner-border-sm text-primary-cc"></div></div>
        } @else if (records().length === 0) {
          <div class="text-center py-4 text-muted">No compliance records found.</div>
        } @else {
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead><tr><th>ID</th><th>Entity</th><th>Type</th><th>Result</th><th>Notes</th><th>Date</th></tr></thead>
              <tbody>
                @for (r of records(); track r.complianceId) {
                  <tr>
                    <td>#{{r.complianceId}}</td>
                    <td>#{{r.entityId}}</td>
                    <td>{{r.type}}</td>
                    <td><span class="badge" [ngClass]="r.result==='COMPLIANT'?'badge-compliant':r.result==='UNDER_REVIEW'?'badge-dispatched':'badge-noncompliant'">{{r.result}}</span></td>
                    <td class="text-muted" style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{r.notes}}</td>
                    <td class="text-muted">{{r.date || r.createdAt | date:'MMM d'}}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    }

    <!-- Audits -->
    @if (tab()==='audits') {
      <div class="section-card">
        <div class="section-card-title d-flex justify-content-between align-items-center">
          <span>Audits</span>
          <button class="btn btn-sm btn-primary" (click)="showAuditModal.set(true)"><i class="bi bi-plus me-1"></i>New Audit</button>
        </div>
        @if (audits().length === 0) {
          <div class="text-center py-4 text-muted">No audits found.</div>
        } @else {
          <div class="audit-list">
            @for (a of audits(); track a.auditId) {
              <div class="audit-item">
                <div class="audit-icon"><i class="bi bi-clipboard2-check-fill"></i></div>
                <div class="audit-info">
                  <div class="fw-medium" style="font-size:13px">{{a.scope || 'Audit #' + a.auditId}}</div>
                  <div class="text-muted" style="font-size:12px">Date: {{a.date | date:'MMM d, y'}}</div>
                  @if (a.findings) { <div class="audit-findings">{{a.findings}}</div> }
                </div>
                <div class="ms-auto d-flex flex-column align-items-end gap-1">
                  <span class="badge" [ngClass]="auditStatusClass(a.status)">{{a.status}}</span>
                  @if (a.status !== 'COMPLETED' && a.status !== 'CANCELLED') {
                    <button class="btn btn-xs btn-outline-success" (click)="openComplete(a)">Complete</button>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>
    }

    <!-- Audit Logs -->
    @if (tab()==='logs') {
      <div class="section-card">
        <div class="section-card-title"><i class="bi bi-journal-text me-2 text-primary-cc"></i>Audit Logs</div>
        @if (logs().length === 0) {
          <div class="text-center py-4 text-muted">No logs found.</div>
        } @else {
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead><tr><th>Log ID</th><th>User</th><th>Action</th><th>Resource</th><th>Time</th></tr></thead>
              <tbody>
                @for (l of logs(); track l.logId) {
                  <tr>
                    <td>#{{l.logId}}</td>
                    <td>User #{{l.userId}}</td>
                    <td class="fw-medium">{{l.action}}</td>
                    <td class="text-muted">{{l.resource}}</td>
                    <td class="text-muted">{{l.timestamp | date:'MMM d, HH:mm'}}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    }

    <!-- New Record Modal -->
    @if (showRecModal()) {
      <div class="modal-backdrop-custom" (click)="showRecModal.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-card-header"><span>New Compliance Record</span><button class="icon-btn" (click)="showRecModal.set(false)"><i class="bi bi-x-lg"></i></button></div>
          <div class="modal-card-body">
            <div class="mb-2"><input class="form-control" type="number" [(ngModel)]="rForm.entityId" placeholder="Entity ID"></div>
            <div class="mb-2">
              <select class="form-select" [(ngModel)]="rForm.type">
                <option value="">Entity type...</option>
                <option value="FACILITY">Facility</option>
                <option value="PATIENT">Patient</option>
                <option value="EMERGENCY">Emergency</option>
              </select>
            </div>
            <div class="mb-2">
              <select class="form-select" [(ngModel)]="rForm.result">
                <option value="">Result...</option>
                <option value="COMPLIANT">Compliant</option>
                <option value="NON_COMPLIANT">Non-Compliant</option>
                <option value="UNDER_REVIEW">Under Review</option>
              </select>
            </div>
            <div class="mb-2"><input class="form-control" type="date" [(ngModel)]="rForm.date"></div>
            <div class="mb-3"><textarea class="form-control" rows="2" [(ngModel)]="rForm.notes" placeholder="Notes..."></textarea></div>
            <div class="d-flex gap-2">
              <button class="btn btn-primary flex-fill" (click)="createRecord()" [disabled]="submitting()">
                @if(submitting()){<span class="spinner-border spinner-border-sm me-1"></span>} Create
              </button>
              <button class="btn btn-outline-secondary" (click)="showRecModal.set(false)">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- New Audit Modal -->
    @if (showAuditModal()) {
      <div class="modal-backdrop-custom" (click)="showAuditModal.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-card-header"><span>Create Audit</span><button class="icon-btn" (click)="showAuditModal.set(false)"><i class="bi bi-x-lg"></i></button></div>
          <div class="modal-card-body">
            <div class="mb-2"><input class="form-control" [(ngModel)]="auditForm.scope" placeholder="Scope (e.g. Fire safety inspection - Ward B)"></div>
            <div class="mb-2"><input class="form-control" type="date" [(ngModel)]="auditForm.date"></div>
            <div class="mb-3"><textarea class="form-control" rows="2" [(ngModel)]="auditForm.findings" placeholder="Initial findings (optional)..."></textarea></div>
            <div class="d-flex gap-2">
              <button class="btn btn-primary flex-fill" (click)="createAudit()" [disabled]="submitting()">
                @if(submitting()){<span class="spinner-border spinner-border-sm me-1"></span>} Create
              </button>
              <button class="btn btn-outline-secondary" (click)="showAuditModal.set(false)">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }

    <!-- Complete Audit Modal -->
    @if (completeTarget()) {
      <div class="modal-backdrop-custom" (click)="completeTarget.set(null)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-card-header"><span>Complete Audit #{{completeTarget()!.auditId}}</span><button class="icon-btn" (click)="completeTarget.set(null)"><i class="bi bi-x-lg"></i></button></div>
          <div class="modal-card-body">
            <div class="mb-3"><textarea class="form-control" rows="3" [(ngModel)]="findings" placeholder="Enter findings and observations..."></textarea></div>
            <div class="d-flex gap-2">
              <button class="btn btn-success flex-fill" (click)="doCompleteAudit()" [disabled]="submitting()">
                @if(submitting()){<span class="spinner-border spinner-border-sm me-1"></span>} Mark Completed
              </button>
              <button class="btn btn-outline-secondary" (click)="completeTarget.set(null)">Cancel</button>
            </div>
          </div>
        </div>
      </div>
    }
  </div>
  `,
  styles: [`
    .cc-tabs { display:flex; gap:.35rem; border-bottom:2px solid var(--cc-border); padding-bottom:.25rem; }
    .cc-tab { background:none; border:none; padding:.45rem 1rem; border-radius:8px 8px 0 0; font-size:13px; font-weight:500; color:var(--cc-text-muted); cursor:pointer; }
    .cc-tab.active { color:var(--cc-primary); background:var(--cc-primary-light); }
    .audit-list { display:flex; flex-direction:column; gap:.75rem; }
    .audit-item { display:flex; align-items:flex-start; gap:.85rem; background:var(--cc-bg); border:1px solid var(--cc-border); border-radius:10px; padding:.85rem 1rem; }
    .audit-icon { width:38px; height:38px; background:#ede9fe; color:#6d28d9; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
    .audit-findings { font-size:11px; color:var(--cc-text-muted); margin-top:3px; font-style:italic; }
    .btn-xs { font-size:11px; padding:.2rem .55rem; }
    .modal-backdrop-custom { position:fixed; inset:0; background:rgba(0,0,0,.45); z-index:1055; display:flex; align-items:center; justify-content:center; padding:1rem; }
    .modal-card { background:#fff; border-radius:16px; width:100%; max-width:460px; box-shadow:var(--cc-shadow-md); overflow:hidden; }
    .modal-card-header { padding:1rem 1.25rem; border-bottom:1px solid var(--cc-border); display:flex; align-items:center; justify-content:space-between; font-weight:600; }
    .modal-card-body { padding:1.25rem; }
    .icon-btn { background:none; border:none; cursor:pointer; padding:.25rem; color:var(--cc-text-muted); }
    .quick-links { display:flex; flex-wrap:wrap; gap:.75rem; }
    .quick-link-btn { display:flex; align-items:center; gap:.5rem; padding:.5rem 1rem; border-radius:8px; background:var(--cc-primary-light); color:var(--cc-primary); font-size:13px; font-weight:500; cursor:pointer; text-decoration:none; transition:all .15s; }
    .quick-link-btn:hover { background:var(--cc-primary); color:#fff; }
    .quick-link-btn i { font-size:1rem; }
  `]
})
export class ComplianceComponent implements OnInit {
  private api   = inject(ApiService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);

  tab            = signal<'records'|'audits'|'logs'>('records');
  records        = signal<ComplianceRecord[]>([]);
  audits         = signal<Audit[]>([]);
  logs           = signal<AuditLog[]>([]);
  loading        = signal(false);
  submitting     = signal(false);
  showRecModal   = signal(false);
  showAuditModal = signal(false);
  completeTarget = signal<Audit | null>(null);
  findings       = '';

  rForm     = { entityId: 0, type: '', result: '', date: '', notes: '' };
  auditForm = { scope: '', date: '', findings: '' };

  ngOnInit() {
    this.route.queryParams.subscribe(p => {
      if (p['tab']) this.tab.set(p['tab'] as 'records'|'audits'|'logs');
    });
    this.loadAll();
  }

  loadAll() {
    this.loading.set(true);
    this.api.getComplianceRecords().subscribe(r => { this.loading.set(false); if (r.success) this.records.set(r.data); });
    this.api.getAudits().subscribe(r => { if (r.success) this.audits.set(r.data); });
  }

  loadLogs() {
    this.api.getAuditLogs().subscribe(r => { if (r.success) this.logs.set(r.data); });
  }

  createRecord() {
    if (!this.rForm.entityId || !this.rForm.type || !this.rForm.result || !this.rForm.date) {
      this.toast.error('Fill all required fields.'); return;
    }
    this.submitting.set(true);
    this.api.createComplianceRecord(this.rForm).subscribe({
      next: r => { this.submitting.set(false); if (r.success) { this.toast.success('Record created.'); this.showRecModal.set(false); this.rForm = { entityId:0, type:'', result:'', date:'', notes:'' }; this.loadAll(); } else { this.toast.error(r.message || 'Failed.'); } },
      error: () => { this.submitting.set(false); this.toast.error('Failed to create record.'); }
    });
  }

  createAudit() {
    if (!this.auditForm.scope || !this.auditForm.date) { this.toast.error('Scope and date are required.'); return; }
    this.submitting.set(true);
    this.api.createAudit(this.auditForm).subscribe({
      next: r => { this.submitting.set(false); if (r.success) { this.toast.success('Audit created.'); this.showAuditModal.set(false); this.auditForm = { scope:'', date:'', findings:'' }; this.loadAll(); } else { this.toast.error(r.message || 'Failed.'); } },
      error: () => { this.submitting.set(false); this.toast.error('Failed to create audit.'); }
    });
  }

  openComplete(a: Audit) { this.completeTarget.set(a); this.findings = ''; }

  doCompleteAudit() {
    const a = this.completeTarget();
    if (!a) return;
    this.submitting.set(true);
    this.api.updateAuditStatus(a.auditId, 'COMPLETED', this.findings).subscribe({
      next: r => { this.submitting.set(false); if (r.success) { this.toast.success('Audit completed.'); this.completeTarget.set(null); this.loadAll(); } else { this.toast.error(r.message || 'Failed.'); } },
      error: () => { this.submitting.set(false); this.toast.error('Failed to complete audit.'); }
    });
  }

  auditStatusClass(s: string) {
    return { 'badge-active': s==='COMPLETED', 'badge-dispatched': s==='IN_PROGRESS', 'badge-reported': s==='SCHEDULED', 'badge-inactive': s==='CANCELLED' };
  }
}
