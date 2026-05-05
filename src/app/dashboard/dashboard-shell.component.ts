import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { NotificationService } from '../shared/services/notification.service';
import { Notification } from '../shared/models/models';

interface NavItem { label: string; icon: string; route: string; roles: string[]; queryParams?: Record<string, string>; }

@Component({
  selector: 'app-dashboard-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './dashboard-shell.component.html',
  styleUrl: './dashboard-shell.component.css'
})
export class DashboardShellComponent implements OnInit, OnDestroy {
  private auth = inject(AuthService);
  private notificationService = inject(NotificationService);
  private pollInterval: any;

  collapsed     = signal(false);
  showNotif     = signal(false);
  notifications = signal<Notification[]>([]);
  unread        = signal(0);

  user      = this.auth.getUser();
  userInitial = (this.user?.name || 'U')[0].toUpperCase();
  roleLabel = this.getRoleLabel();

  private allNav: NavItem[] = [
    // CITIZEN
    { label:'My Dashboard',   icon:'bi-house-door',       route:'/dashboard/citizen',    roles:['CITIZEN'] },
    { label:'My Profile',     icon:'bi-person-circle',    route:'/dashboard/profile',    roles:['CITIZEN'] },
    // DOCTOR / NURSE
    { label:'Clinical Dashboard', icon:'bi-house-door',   route:'/dashboard/doctor',     roles:['DOCTOR','NURSE'] },
    // DISPATCHER
    { label:'Dispatch Board', icon:'bi-truck-front',      route:'/dashboard/dispatcher', roles:['DISPATCHER'] },
    // ADMIN
    { label:'Overview',       icon:'bi-speedometer2',     route:'/dashboard/admin',      roles:['ADMIN'] },
    { label:'Facilities',     icon:'bi-building',         route:'/dashboard/admin',      roles:['ADMIN'], queryParams: { tab: 'facilities' } },
    { label:'Patients',       icon:'bi-people',           route:'/dashboard/admin',      roles:['ADMIN'], queryParams: { tab: 'patients' } },
    { label:'Ambulances',     icon:'bi-truck',            route:'/dashboard/admin',      roles:['ADMIN'], queryParams: { tab: 'ambulances' } },
    { label:'Staff',          icon:'bi-person-badge',     route:'/dashboard/admin',      roles:['ADMIN'], queryParams: { tab: 'staff' } },
    { label:'Users',          icon:'bi-people-fill',      route:'/dashboard/admin',      roles:['ADMIN'], queryParams: { tab: 'users' } },
    { label:'Documents',      icon:'bi-file-earmark-check', route:'/dashboard/admin',    roles:['ADMIN'], queryParams: { tab: 'documents' } },
    // COMPLIANCE
    { label:'Compliance',     icon:'bi-clipboard2-check', route:'/dashboard/compliance', roles:['COMPLIANCE_OFFICER','CITY_HEALTH_OFFICER'] },
  ];

  get visibleNav() {
    const role = this.auth.getRole() || '';
    return this.allNav.filter(n => n.roles.includes(role));
  }

  get pageTitle() {
    const role = this.auth.getRole() || '';
    const map: Record<string,string> = {
      CITIZEN:'My Health Dashboard', DOCTOR:'Clinical Dashboard', NURSE:'Clinical Dashboard',
      DISPATCHER:'Dispatch Control', ADMIN:'Admin Panel', COMPLIANCE_OFFICER:'Compliance Center',
      CITY_HEALTH_OFFICER:'Health Officer Dashboard'
    };
    return map[role] || 'CityCare';
  }

  getRoleLabel() {
    const map: Record<string,string> = {
      CITIZEN:'Citizen', DOCTOR:'Doctor', NURSE:'Nurse',
      DISPATCHER:'Dispatcher', ADMIN:'Administrator',
      COMPLIANCE_OFFICER:'Compliance Officer', CITY_HEALTH_OFFICER:'City Health Officer'
    };
    return map[this.auth.getRole() || ''] || '';
  }

  get themeClass() {
    const role = this.auth.getRole() || '';
    switch(role) {
      case 'ADMIN': return 'theme-admin';
      case 'DOCTOR':
      case 'NURSE': return 'theme-clinical';
      case 'DISPATCHER': return 'theme-dispatch';
      case 'COMPLIANCE_OFFICER':
      case 'CITY_HEALTH_OFFICER': return 'theme-compliance';
      case 'CITIZEN': return 'theme-citizen';
      default: return '';
    }
  }

  constructor() {}

  ngOnInit() {
    this.loadNotifications();
    this.pollInterval = setInterval(() => this.pollUnreadCount(), 30000);
  }

  ngOnDestroy() {
    if (this.pollInterval) clearInterval(this.pollInterval);
  }

  pollUnreadCount() {
    const uid = this.auth.getUserId();
    if (!uid) return;
    this.notificationService.getUnreadCount(uid).subscribe(r => {
      if (r.success) this.unread.set(r.data);
    });
  }

  loadNotifications() {
    const uid = this.auth.getUserId();
    if (!uid) return;
    this.notificationService.getNotifications(uid).subscribe(r => {
      if (r.success) this.notifications.set(r.data);
    });
    this.notificationService.getUnreadCount(uid).subscribe(r => {
      if (r.success) this.unread.set(r.data);
    });
  }

  toggleNotif() { this.showNotif.update(v => !v); }

  markRead(n: Notification) {
    if (n.status === 'READ') return;
    this.notificationService.markAsRead(n.notificationId).subscribe(() => {
      this.notifications.update(list => list.map(x => x.notificationId === n.notificationId ? {...x, status:'READ'} : x));
      this.unread.update(v => Math.max(0, v - 1));
    });
  }

  markAll() {
    this.notificationService.markAllRead(this.auth.getUserId()).subscribe(() => {
      this.notifications.update(list => list.map(n => ({...n, status:'READ' as const})));
      this.unread.set(0);
    });
  }

  getCatIcon(cat: string): string {
    const m: Record<string,string> = { EMERGENCY:'bi-exclamation-triangle-fill', PATIENT:'bi-person-heart', AUTH:'bi-person-check', FACILITY:'bi-building-fill', COMPLIANCE:'bi-clipboard2-check' };
    return m[cat] || 'bi-bell';
  }
  getCatClass(cat: string): string {
    return `notif-cat-${cat.toLowerCase()}`;
  }

  closeSidebarOnMobile() {
    if (window.innerWidth < 992) {
      this.collapsed.set(true);
    }
  }

  logout() { this.auth.logout(); }
}
