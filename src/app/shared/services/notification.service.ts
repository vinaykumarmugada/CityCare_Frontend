import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Notification } from '../models/models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private base = environment.apiUrl;
  constructor(private http: HttpClient) {}

  getNotifications(userId: number): Observable<ApiResponse<Notification[]>> {
    return this.http.get<ApiResponse<Notification[]>>(`${this.base}/notifications/user/${userId}`);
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
}
