import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Emergency, EmergencyRequest, Patient, Treatment,
         Facility, Notification, Ambulance, BotResponse, Audit, AuditLog,
         ComplianceRecord, CitizenProfile, CitizenDocument, Staff } from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;
  constructor(private http: HttpClient) {}

  // ── Citizen Profile (/api/citizens/*) ─────────────────────────────────────
  getCitizenProfile(): Observable<ApiResponse<CitizenProfile>> {
    return this.http.get<ApiResponse<CitizenProfile>>(`${this.base}/api/citizens/profile`);
  }
  updateCitizenProfile(body: { name: string; dateOfBirth?: string; gender?: string; address?: string; contactInfo?: string }): Observable<ApiResponse<CitizenProfile>> {
    return this.http.put<ApiResponse<CitizenProfile>>(`${this.base}/api/citizens/profile`, body);
  }
  getAllCitizens(): Observable<ApiResponse<CitizenProfile[]>> {
    return this.http.get<ApiResponse<CitizenProfile[]>>(`${this.base}/api/citizens`);
  }
  getCitizenById(id: number): Observable<ApiResponse<CitizenProfile>> {
    return this.http.get<ApiResponse<CitizenProfile>>(`${this.base}/api/citizens/${id}`);
  }
  getCitizenDocuments(citizenId: number): Observable<ApiResponse<CitizenDocument[]>> {
    return this.http.get<ApiResponse<CitizenDocument[]>>(`${this.base}/api/citizens/${citizenId}/documents`);
  }
  uploadCitizenDocument(citizenId: number, file: File): Observable<ApiResponse<CitizenDocument>> {
    const body = new FormData();
    body.append('file', file);
    return this.http.post<ApiResponse<CitizenDocument>>(`${this.base}/api/citizens/${citizenId}/documents`, body);
  }
  verifyCitizenDocument(documentId: number, status: 'VERIFIED'|'REJECTED'): Observable<ApiResponse<CitizenDocument>> {
    return this.http.patch<ApiResponse<CitizenDocument>>(`${this.base}/api/citizens/documents/${documentId}/verify?status=${status}`, {});
  }
  viewCitizenDocument(citizenId: number, docId: number): Observable<any> {
    return this.http.get<any>(`${this.base}/api/citizens/${citizenId}/documents`);
  }

  // ── Staff (/staff/*) ───────────────────────────────────────────────────────
  getAllStaff(): Observable<ApiResponse<Staff[]>> {
    return this.http.get<ApiResponse<Staff[]>>(`${this.base}/staff`);
  }
  getStaffByFacility(facilityId: number): Observable<ApiResponse<Staff[]>> {
    return this.http.get<ApiResponse<Staff[]>>(`${this.base}/staff/facility/${facilityId}`);
  }
  getStaffByRole(role: string): Observable<ApiResponse<Staff[]>> {
    return this.http.get<ApiResponse<Staff[]>>(`${this.base}/staff/role/${role}`);
  }
  createStaffRecord(body: { name: string; email: string; password: string; role: string; phone: string; facilityId: number }): Observable<ApiResponse<Staff>> {
    return this.http.post<ApiResponse<Staff>>(`${this.base}/staff`, body);
  }
  updateStaffStatus(id: number, status: string): Observable<ApiResponse<Staff>> {
    return this.http.patch<ApiResponse<Staff>>(`${this.base}/staff/${id}/status?status=${status}`, {});
  }
  deleteStaff(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/staff/${id}`);
  }

  // ── Emergency (/emergencies/*) ─────────────────────────────────────────────
  reportEmergency(req: EmergencyRequest): Observable<ApiResponse<Emergency>> {
    return this.http.post<ApiResponse<Emergency>>(`${this.base}/emergencies/report`, req);
  }
  getMyEmergencies(): Observable<ApiResponse<Emergency[]>> {
    return this.http.get<ApiResponse<Emergency[]>>(`${this.base}/emergencies/my`);
  }
  getPendingEmergencies(): Observable<ApiResponse<Emergency[]>> {
    return this.http.get<ApiResponse<Emergency[]>>(`${this.base}/emergencies/pending`);
  }
  getDispatchedEmergencies(): Observable<ApiResponse<Emergency[]>> {
    return this.http.get<ApiResponse<Emergency[]>>(`${this.base}/emergencies/dispatched`);
  }
  getEmergencyById(id: number): Observable<ApiResponse<Emergency>> {
    return this.http.get<ApiResponse<Emergency>>(`${this.base}/emergencies/${id}`);
  }
  updateEmergencyStatus(id: number, status: string): Observable<ApiResponse<Emergency>> {
    return this.http.put<ApiResponse<Emergency>>(`${this.base}/emergencies/${id}/status?status=${status}`, {});
  }
  dispatchAmbulance(id: number, body: { ambulanceId: number }): Observable<ApiResponse<Emergency>> {
    return this.http.post<ApiResponse<Emergency>>(`${this.base}/emergencies/${id}/dispatch`, body);
  }
  releaseAmbulance(emergencyId: number): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.base}/emergencies/${emergencyId}/release-ambulance`, {});
  }
  getAvailableAmbulances(): Observable<ApiResponse<Ambulance[]>> {
    return this.http.get<ApiResponse<Ambulance[]>>(`${this.base}/emergencies/ambulances/available`);
  }
  getAllAmbulances(): Observable<ApiResponse<Ambulance[]>> {
    return this.http.get<ApiResponse<Ambulance[]>>(`${this.base}/emergencies/admin/ambulances`);
  }
  addAmbulance(body: { vehicleNumber: string; model: string }): Observable<ApiResponse<Ambulance>> {
    return this.http.post<ApiResponse<Ambulance>>(`${this.base}/emergencies/admin/ambulances`, body);
  }
  updateAmbulanceStatus(id: number, status: string): Observable<ApiResponse<Ambulance>> {
    return this.http.patch<ApiResponse<Ambulance>>(`${this.base}/emergencies/admin/ambulances/${id}/status?status=${status}`, {});
  }

  // ── Patient (/patients/*) ──────────────────────────────────────────────────
  getAllPatients(): Observable<ApiResponse<Patient[]>> {
    return this.http.get<ApiResponse<Patient[]>>(`${this.base}/patients`);
  }
  getPatientById(id: number): Observable<ApiResponse<Patient>> {
    return this.http.get<ApiResponse<Patient>>(`${this.base}/patients/${id}`);
  }
  getPatientsByStatus(status: string): Observable<ApiResponse<Patient[]>> {
    return this.http.get<ApiResponse<Patient[]>>(`${this.base}/patients/status/${status}`);
  }
  getActivePatients(): Observable<ApiResponse<Patient[]>> {
    return this.http.get<ApiResponse<Patient[]>>(`${this.base}/patients/active`);
  }
  getDischargedPatients(): Observable<ApiResponse<Patient[]>> {
    return this.http.get<ApiResponse<Patient[]>>(`${this.base}/patients/discharged`);
  }
  admitPatient(body: { citizenId: number; emergencyId: number; ward: string; notes: string }): Observable<ApiResponse<Patient>> {
    return this.http.post<ApiResponse<Patient>>(`${this.base}/patients/admit`, body);
  }
  updatePatientStatus(id: number, status: string): Observable<ApiResponse<Patient>> {
    return this.http.patch<ApiResponse<Patient>>(`${this.base}/patients/${id}/status?status=${status}`, {});
  }
  getPatientEmergency(id: number): Observable<ApiResponse<Emergency>> {
    return this.http.get<ApiResponse<Emergency>>(`${this.base}/patients/${id}/emergency`);
  }
  getTreatmentsForPatient(id: number): Observable<ApiResponse<Treatment[]>> {
    return this.http.get<ApiResponse<Treatment[]>>(`${this.base}/patients/${id}/treatments`);
  }

  // ── Treatment (/treatments/*) ──────────────────────────────────────────────
  addTreatment(body: { patientId: number; description: string; medicationName: string; dosage: string }): Observable<ApiResponse<Treatment>> {
    return this.http.post<ApiResponse<Treatment>>(`${this.base}/treatments`, body);
  }
  getAllTreatments(): Observable<ApiResponse<Treatment[]>> {
    return this.http.get<ApiResponse<Treatment[]>>(`${this.base}/treatments`);
  }
  updateTreatmentStatus(id: number, status: 'ONGOING'|'COMPLETED'|'CANCELLED'): Observable<ApiResponse<Treatment>> {
    return this.http.patch<ApiResponse<Treatment>>(`${this.base}/treatments/${id}/${status}`, {});
  }
  getTreatmentsByDoctor(doctorId: number): Observable<ApiResponse<Treatment[]>> {
    return this.http.get<ApiResponse<Treatment[]>>(`${this.base}/treatments/assigned-by/${doctorId}`);
  }

  // ── Facility (/facilities/*) ───────────────────────────────────────────────
  getAllFacilities(): Observable<ApiResponse<Facility[]>> {
    return this.http.get<ApiResponse<Facility[]>>(`${this.base}/facilities`);
  }
  getFacilityById(id: number): Observable<ApiResponse<Facility>> {
    return this.http.get<ApiResponse<Facility>>(`${this.base}/facilities/${id}`);
  }
  createFacility(body: { name: string; type: string; location: string; capacity: number; status: string }): Observable<ApiResponse<Facility>> {
    return this.http.post<ApiResponse<Facility>>(`${this.base}/facilities`, body);
  }
  updateFacility(id: number, body: any): Observable<ApiResponse<Facility>> {
    return this.http.put<ApiResponse<Facility>>(`${this.base}/facilities/${id}`, body);
  }
  updateFacilityStatus(id: number, status: string): Observable<ApiResponse<Facility>> {
    return this.http.patch<ApiResponse<Facility>>(`${this.base}/facilities/${id}/status?status=${status}`, {});
  }
  getFacilityStaff(id: number): Observable<ApiResponse<Staff[]>> {
    return this.http.get<ApiResponse<Staff[]>>(`${this.base}/facilities/${id}/staff`);
  }

  // ── Compliance (/compliance/*) ─────────────────────────────────────────────
  getComplianceRecords(): Observable<ApiResponse<ComplianceRecord[]>> {
    return this.http.get<ApiResponse<ComplianceRecord[]>>(`${this.base}/compliance/records`);
  }
  createComplianceRecord(body: { entityId: number; type: string; result: string; date: string; notes: string }): Observable<ApiResponse<ComplianceRecord>> {
    return this.http.post<ApiResponse<ComplianceRecord>>(`${this.base}/compliance/records`, body);
  }
  getAudits(): Observable<ApiResponse<Audit[]>> {
    return this.http.get<ApiResponse<Audit[]>>(`${this.base}/compliance/audits`);
  }
  createAudit(body: { scope: string; date: string; findings?: string }): Observable<ApiResponse<Audit>> {
    return this.http.post<ApiResponse<Audit>>(`${this.base}/compliance/audits`, body);
  }
  updateAuditStatus(id: number, status: string, findings?: string): Observable<ApiResponse<Audit>> {
    const f = findings ? `&findings=${encodeURIComponent(findings)}` : '';
    return this.http.patch<ApiResponse<Audit>>(`${this.base}/compliance/audits/${id}/status?status=${status}${f}`, {});
  }
  getAuditLogs(): Observable<ApiResponse<AuditLog[]>> {
    return this.http.get<ApiResponse<AuditLog[]>>(`${this.base}/compliance/logs`);
  }
  getAuditLogsByUser(userId: number): Observable<ApiResponse<AuditLog[]>> {
    return this.http.get<ApiResponse<AuditLog[]>>(`${this.base}/compliance/logs/user/${userId}`);
  }

  // ── Notifications (/notifications/*) ──────────────────────────────────────
  getNotifications(userId: number): Observable<ApiResponse<Notification[]>> {
    return this.http.get<ApiResponse<Notification[]>>(`${this.base}/notifications/user/${userId}`);
  }
  getUnreadNotifications(userId: number): Observable<ApiResponse<Notification[]>> {
    return this.http.get<ApiResponse<Notification[]>>(`${this.base}/notifications/user/${userId}/unread`);
  }
  getUnreadCount(userId: number): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.base}/notifications/user/${userId}/unread/count`);
  }
  markAsRead(id: number): Observable<ApiResponse<Notification>> {
    return this.http.put<ApiResponse<Notification>>(`${this.base}/notifications/${id}/read`, {});
  }
  markAllRead(userId: number): Observable<ApiResponse<number>> {
    return this.http.put<ApiResponse<number>>(`${this.base}/notifications/user/${userId}/read-all`, {});
  }

  // ── AI Chat (/ai/*) ────────────────────────────────────────────────────────
  sendBotMessage(message: string): Observable<ApiResponse<BotResponse>> {
    return this.http.post<ApiResponse<BotResponse>>(`${this.base}/ai/chat`, { message });
  }
}
