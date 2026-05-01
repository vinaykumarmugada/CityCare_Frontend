import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';
import { ApiService } from '../shared/services/api.service';
import { Notification } from '../shared/models/models';
// import { BotModule } from '../bot/bot.module';, BotModule

interface NavItem { label: string; icon: string; route: string; roles: string[]; queryParams?: Record<string, string>; }

@Component({
  selector: 'app-dashboard-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
  <div class="shell-wrap" [class.sidebar-collapsed]="collapsed()" [ngClass]="themeClass">

    <!-- ── SIDEBAR ──────────────────────────────────────────────────── -->
    <aside class="sidebar" [class.collapsed]="collapsed()">
      <div class="sidebar-header">
        <div class="sidebar-logo">
          <i class="bi bi-hospital-fill"></i>
          <span class="sidebar-logo-text">CityCare</span>
        </div>
        <button class="sidebar-toggle" (click)="collapsed.set(!collapsed())">
          <i class="bi" [class]="collapsed() ? 'bi-layout-sidebar' : 'bi-layout-sidebar-reverse'"></i>
        </button>
      </div>

      <!-- User pill -->
      <div class="sidebar-user" routerLink="/dashboard/profile" style="cursor: pointer;" title="Update Profile">
        <div class="user-avatar">{{userInitial}}</div>
        <div class="user-info">
          <div class="user-name">{{user?.name}}</div>
          <div class="user-role">{{roleLabel}}</div>
        </div>
        <i class="bi bi-chevron-right ms-auto text-muted" style="font-size: 12px;"></i>
      </div>

      <!-- Nav items -->
      <nav class="sidebar-nav">
        @for (item of visibleNav; track item.route) {
          <a class="nav-item" [routerLink]="item.route" [queryParams]="item.queryParams || {}"
             routerLinkActive="active" [title]="item.label">
            <i class="bi" [class]="item.icon"></i>
            <span class="nav-label">{{item.label}}</span>
          </a>
        }

      </nav>

      <div class="sidebar-footer">
        <button class="nav-item text-danger-soft w-100" (click)="logout()">
          <i class="bi bi-box-arrow-left"></i>
          <span class="nav-label">Sign out</span>
        </button>
      </div>
    </aside>

    <!-- ── MAIN ─────────────────────────────────────────────────────── -->
    <div class="main-wrap">

      <!-- Topbar -->
      <header class="topbar">
        <button class="topbar-menu-btn d-lg-none" (click)="collapsed.set(!collapsed())">
          <i class="bi bi-list"></i>
        </button>
        <div class="topbar-title">{{pageTitle}}</div>

        <div class="topbar-right">
          <!-- Notification bell -->
          <div class="notif-btn-wrap position-relative">
            <button class="icon-btn" (click)="toggleNotif()">
              <i class="bi bi-bell"></i>
              @if (unread() > 0) {
                <span class="notif-dot">{{unread() > 9 ? '9+' : unread()}}</span>
              }
            </button>
            @if (showNotif()) {
              <div class="notif-dropdown">
                <div class="notif-header">
                  <span>Notifications</span>
                  <button class="btn btn-link btn-sm p-0" (click)="markAll()">Mark all read</button>
                </div>
                <div class="notif-list">
                  @if (notifications().length === 0) {
                    <div class="notif-empty">No notifications</div>
                  }
                  @for (n of notifications().slice(0, 8); track n.notificationId) {
                    <div class="notif-item" [class.unread]="n.status==='UNREAD'" (click)="markRead(n)">
                      <div class="notif-icon" [ngClass]="getCatClass(n.category)">
                        <i class="bi" [class]="getCatIcon(n.category)"></i>
                      </div>
                      <div class="notif-body">
                        <div class="notif-title">{{n.title}}</div>
                        <div class="notif-msg">{{n.message}}</div>
                        <div class="notif-time">{{n.createdDate | date:'short'}}</div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>

          <div class="topbar-avatar" routerLink="/dashboard/profile" title="My Profile" style="cursor:pointer">{{userInitial}}</div>
        </div>
      </header>

      <!-- Page content -->
      <main class="page-content">
        <router-outlet/>
      </main>
    </div>

    <!-- AI Bot FAB -->
    <!--<app-bot-chat/>-->
  </div>
  `,
  styles: [`
    .shell-wrap { display: flex; height: 100vh; overflow: hidden; }

    /* ── Sidebar ── */
    .sidebar {
      width: var(--cc-sidebar-w);
      background: var(--cc-text);
      display: flex; flex-direction: column;
      flex-shrink: 0;
      transition: width .25s ease;
      overflow: hidden;
    }
    .sidebar.collapsed { width: 68px; }

    .sidebar-header {
      height: var(--cc-topbar-h);
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 1rem;
      border-bottom: 1px solid rgba(255,255,255,.08);
    }
    .sidebar-logo { display: flex; align-items: center; gap: .6rem; }
    .sidebar-logo i { font-size: 1.4rem; color: var(--cc-primary-light); }
    .sidebar-logo-text { font-family: 'Sora',sans-serif; font-size: 1.1rem; font-weight: 700; color: #fff; white-space: nowrap; }
    .sidebar-toggle { background: none; border: none; color: rgba(255,255,255,.5); font-size: 1.1rem; cursor: pointer; padding: .25rem; border-radius: 6px; transition: color .15s; }
    .sidebar-toggle:hover { color: #fff; }

    .sidebar-user { padding: .75rem 1rem; border-bottom: 1px solid rgba(255,255,255,.08); display: flex; align-items: center; gap: .75rem; cursor: pointer; transition: background .15s; text-decoration: none; }
    .sidebar-user:hover { background: rgba(255,255,255,.05); }
    .user-avatar { width: 34px; height: 34px; border-radius: 50%; background: var(--cc-primary); color: #fff; font-weight: 700; font-size: 13px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .user-name { color: #fff; font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-role { color: rgba(255,255,255,.5); font-size: 11px; white-space: nowrap; }

    .sidebar-nav { flex: 1; padding: .75rem .5rem; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; }
    .nav-item {
      display: flex; align-items: center; gap: .75rem;
      padding: .6rem .75rem; border-radius: 8px;
      color: rgba(255,255,255,.65); font-size: 13.5px; font-weight: 500;
      text-decoration: none; cursor: pointer; border: none; background: none;
      transition: all .15s; white-space: nowrap;
    }
    .nav-item i { font-size: 1.1rem; flex-shrink: 0; width: 20px; text-align: center; }
    .nav-item:hover { background: rgba(255,255,255,.08); color: #fff; }
    .nav-item.active { background: var(--cc-primary); color: #fff; }
    .nav-item.text-danger-soft { color: rgba(239,68,68,.8); }
    .nav-item.text-danger-soft:hover { background: rgba(239,68,68,.1); color: #ef4444; }

    .sidebar-footer { padding: .5rem; border-top: 1px solid rgba(255,255,255,.08); }
    .nav-label { transition: opacity .2s; }
    .sidebar.collapsed .nav-label,
    .sidebar.collapsed .sidebar-logo-text,
    .sidebar.collapsed .user-info { opacity: 0; pointer-events: none; width: 0; overflow: hidden; }
    .sidebar.collapsed .sidebar-user { justify-content: center; }

    /* ── Main ── */
    .main-wrap { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

    .topbar {
      height: var(--cc-topbar-h);
      background: var(--cc-surface);
      border-bottom: 1px solid var(--cc-border);
      display: flex; align-items: center;
      padding: 0 1.5rem; gap: 1rem;
      flex-shrink: 0;
    }
    .topbar-menu-btn { background: none; border: none; font-size: 1.3rem; cursor: pointer; color: var(--cc-text-muted); }
    .topbar-title { font-family: 'Sora',sans-serif; font-weight: 600; font-size: 16px; flex: 1; }
    .topbar-right { display: flex; align-items: center; gap: .75rem; margin-left: auto; }
    .topbar-avatar { width: 34px; height: 34px; border-radius: 50%; background: var(--cc-primary); color: #fff; font-weight: 700; font-size: 13px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: opacity .15s; }
    .topbar-avatar:hover { opacity: .85; }
    .icon-btn { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--cc-text-muted); padding: .3rem; border-radius: 8px; transition: all .15s; position: relative; }
    .icon-btn:hover { background: var(--cc-bg); color: var(--cc-text); }
    .notif-dot { position: absolute; top: 0; right: 0; background: var(--cc-danger); color: #fff; font-size: 9px; font-weight: 700; min-width: 16px; height: 16px; border-radius: 99px; display: flex; align-items: center; justify-content: center; border: 2px solid #fff; }

    /* Notification dropdown */
    .notif-dropdown {
      position: absolute; right: 0; top: calc(100% + 8px);
      width: 340px; background: #fff; border: 1px solid var(--cc-border);
      border-radius: 14px; box-shadow: var(--cc-shadow-md);
      z-index: 1000; overflow: hidden;
    }
    .notif-header { padding: .75rem 1rem; border-bottom: 1px solid var(--cc-border); display: flex; align-items: center; justify-content: space-between; font-weight: 600; font-size: 13px; }
    .notif-list { max-height: 360px; overflow-y: auto; }
    .notif-item { display: flex; gap: .75rem; padding: .75rem 1rem; cursor: pointer; transition: background .15s; border-bottom: 1px solid var(--cc-border); }
    .notif-item:hover { background: var(--cc-bg); }
    .notif-item.unread { background: #f0fdfa; }
    .notif-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
    .notif-title { font-size: 12px; font-weight: 600; }
    .notif-msg   { font-size: 11px; color: var(--cc-text-muted); margin-top: 2px; line-height: 1.4; }
    .notif-time  { font-size: 10px; color: var(--cc-text-muted); margin-top: 3px; }
    .notif-empty { padding: 2rem; text-align: center; color: var(--cc-text-muted); font-size: 13px; }
    .notif-cat-emergency { background: #fee2e2; color: #dc2626; }
    .notif-cat-patient   { background: #dbeafe; color: #1d4ed8; }
    .notif-cat-auth      { background: #d1fae5; color: #065f46; }
    .notif-cat-facility  { background: #fef3c7; color: #92400e; }
    .notif-cat-compliance{ background: #ede9fe; color: #6d28d9; }

    .page-content { flex: 1; overflow-y: auto; padding: 1.5rem; }

    /* ── Sidebar quick links ── */
    .nav-section-label { padding: .5rem .75rem .2rem; }
    .nav-section-label span { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: rgba(255,255,255,.3); }
    .nav-item-ql { font-size: 12.5px; color: rgba(255,255,255,.5); }
    .nav-item-ql i { font-size: 1rem; }
    .sidebar.collapsed .nav-section-label { display: none; }
  `]
})
export class DashboardShellComponent implements OnInit, OnDestroy {
  private auth = inject(AuthService);
  private api  = inject(ApiService);
  private pollInterval: any;

  collapsed     = signal(false);
  showNotif     = signal(false);
  notifications = signal<Notification[]>([]);
  unread        = signal(0);

  user      = this.auth.getUser();
  userInitial = (this.user?.name || 'U')[0].toUpperCase();
  roleLabel = this.getRoleLabel();

  private allNav: NavItem[] = [
    { label:'My Dashboard',   icon:'bi-house-door',       route:'/dashboard/citizen',    roles:['CITIZEN'] },
    { label:'My Documents',   icon:'bi-file-earmark-check', route:'/dashboard/citizen',  roles:['CITIZEN'] },
    { label:'Emergency History', icon:'bi-clock-history', route:'/dashboard/citizen',    roles:['CITIZEN'], queryParams: { tab: 'history' } },
    { label:'Dashboard',      icon:'bi-house-door',       route:'/dashboard/doctor',     roles:['DOCTOR','NURSE'] },
    { label:'All Patients',   icon:'bi-people',           route:'/dashboard/doctor',     roles:['DOCTOR','NURSE'] },
    { label:'My Treatments',  icon:'bi-clipboard2-pulse', route:'/dashboard/doctor',     roles:['DOCTOR','NURSE'] },
    { label:'Dispatch Board', icon:'bi-truck-front',      route:'/dashboard/dispatcher', roles:['DISPATCHER'] },
    { label:'Pending Emergencies', icon:'bi-exclamation-circle', route:'/dashboard/dispatcher', roles:['DISPATCHER'] },
    { label:'Available Ambulances', icon:'bi-truck',      route:'/dashboard/dispatcher', roles:['DISPATCHER'] },
    { label:'Admin Panel',    icon:'bi-speedometer2',     route:'/dashboard/admin',      roles:['ADMIN'] },
    { label:'Facilities',     icon:'bi-building',         route:'/dashboard/admin',      roles:['ADMIN'], queryParams: { tab: 'facilities' } },
    { label:'Staff',          icon:'bi-person-badge',     route:'/dashboard/admin',      roles:['ADMIN'], queryParams: { tab: 'staff' } },
    { label:'Documents',      icon:'bi-file-earmark-check', route:'/dashboard/admin',    roles:['ADMIN'], queryParams: { tab: 'documents' } },
    { label:'Compliance',     icon:'bi-clipboard2-check', route:'/dashboard/compliance', roles:['COMPLIANCE_OFFICER','CITY_HEALTH_OFFICER'] },
    { label:'Records',        icon:'bi-file-earmark-text', route:'/dashboard/compliance', roles:['COMPLIANCE_OFFICER','CITY_HEALTH_OFFICER'], queryParams: { tab: 'records' } },
    { label:'Audits',         icon:'bi-clipboard2-check', route:'/dashboard/compliance', roles:['COMPLIANCE_OFFICER','CITY_HEALTH_OFFICER'], queryParams: { tab: 'audits' } },
    { label:'My Profile',     icon:'bi-person-badge',     route:'/dashboard/profile',    roles:['CITIZEN','DOCTOR','NURSE','DISPATCHER','ADMIN','COMPLIANCE_OFFICER','CITY_HEALTH_OFFICER'] }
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
    this.api.getUnreadCount(uid).subscribe(r => {
      if (r.success) this.unread.set(r.data);
    });
  }

  loadNotifications() {
    const uid = this.auth.getUserId();
    if (!uid) return;
    this.api.getNotifications(uid).subscribe(r => {
      if (r.success) this.notifications.set(r.data);
    });
    this.api.getUnreadCount(uid).subscribe(r => {
      if (r.success) this.unread.set(r.data);
    });
  }

  toggleNotif() { this.showNotif.update(v => !v); }

  markRead(n: Notification) {
    if (n.status === 'READ') return;
    this.api.markAsRead(n.notificationId).subscribe(() => {
      this.notifications.update(list => list.map(x => x.notificationId === n.notificationId ? {...x, status:'READ'} : x));
      this.unread.update(v => Math.max(0, v - 1));
    });
  }

  markAll() {
    this.api.markAllRead(this.auth.getUserId()).subscribe(() => {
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

  logout() { this.auth.logout(); }
}
