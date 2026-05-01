import { Routes } from '@angular/router';
import { authGuard } from './shared/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login',
    loadComponent: () => import('./auth/login.component').then(m => m.LoginComponent) },
  { path: 'dashboard',
    // canActivate: [authGuard],  // TODO: re-enable before production
    loadComponent: () => import('./dashboard/dashboard-shell.component').then(m => m.DashboardShellComponent),
    children: [
      { path: 'citizen',
        loadComponent: () => import('./dashboard/citizen/citizen.component').then(m => m.CitizenComponent) },
      { path: 'doctor',
        loadComponent: () => import('./dashboard/doctor/doctor.component').then(m => m.DoctorComponent) },
      { path: 'dispatcher',
        loadComponent: () => import('./dashboard/dispatcher/dispatcher.component').then(m => m.DispatcherComponent) },
      { path: 'admin',
        loadComponent: () => import('./dashboard/admin/admin.component').then(m => m.AdminComponent) },
      { path: 'compliance',
        loadComponent: () => import('./dashboard/compliance/compliance.component').then(m => m.ComplianceComponent) },
      { path: 'profile',
        loadComponent: () => import('./dashboard/profile/profile.component').then(m => m.ProfileComponent) },
      { path: '', redirectTo: 'citizen', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '/login' }
];
