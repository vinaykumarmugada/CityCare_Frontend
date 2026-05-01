import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { forkJoin, map, of, switchMap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CitycareApi {
  private baseUrl = 'http://localhost:7070';

  constructor(private http: HttpClient) {}

  login(email: string, password: string) {
    return this.http.post(`${this.baseUrl}/api/auth/login`, { email, password });
  }

  register(payload: { name: string; email: string; phone: string; password: string }) {
    return this.http.post(`${this.baseUrl}/api/auth/register`, payload);
  }

  users() {
    return this.unwrap(this.http.get(`${this.baseUrl}/api/admin/users`));
  }

  citizens() {
    return this.unwrap(this.http.get(`${this.baseUrl}/api/citizens`));
  }

  createStaff(payload: any) {
    return this.http.post(`${this.baseUrl}/staff`, payload);
  }

  citizenDocuments(citizenId: number | string) {
    return this.unwrap(this.http.get(`${this.baseUrl}/api/citizens/${citizenId}/documents`));
  }

  uploadDocument(citizenId: number | string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.baseUrl}/api/citizens/${citizenId}/documents`, formData);
  }

  verifyDocument(documentId: number, status: 'VERIFIED' | 'REJECTED') {
    return this.unwrap(this.http.patch(`${this.baseUrl}/api/citizens/documents/${documentId}/verify?status=${status}`, {}));
  }

  allCitizenDocuments(citizens: any[]) {
    if (!citizens.length) {
      return of([]);
    }
    return forkJoin(citizens.map(citizen =>
      this.citizenDocuments(citizen.citizenId).pipe(
        map((documents: any[]) => documents.map(document => ({ ...document, citizen })))
      )
    )).pipe(map(groups => groups.flat()));
  }

  reportEmergency(payload: any) {
    return this.http.post(`${this.baseUrl}/emergencies/report`, payload);
  }

  pendingEmergencies() {
    return this.unwrap(this.http.get(`${this.baseUrl}/emergencies/pending`));
  }

  dispatchedEmergencies() {
    return this.unwrap(this.http.get(`${this.baseUrl}/emergencies/dispatched`));
  }

  activePatients() {
    return this.unwrap(this.http.get(`${this.baseUrl}/patients/active`));
  }

  dischargedPatients() {
    return this.unwrap(this.http.get(`${this.baseUrl}/patients/discharged`));
  }

  updatePatientStatus(patientId: number, status: string) {
    return this.unwrap(this.http.patch(`${this.baseUrl}/patients/${patientId}/status?status=${status}`, {}));
  }

  hydrateAdminData() {
    return forkJoin({
      users: this.users(),
      citizens: this.citizens(),
      activePatients: this.activePatients(),
      dischargedPatients: this.dischargedPatients(),
      pendingEmergencies: this.pendingEmergencies(),
      dispatchedEmergencies: this.dispatchedEmergencies()
    }).pipe(
      switchMap((data: any) => this.allCitizenDocuments(data.citizens).pipe(
        map(documents => ({ ...data, documents }))
      ))
    );
  }

  private unwrap(request: any) {
    return request.pipe(map((response: any) => response?.data ?? response));
  }
}
