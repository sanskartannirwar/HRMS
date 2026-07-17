import { Routes } from '@angular/router';
import { Layout } from './shared/layout/layout';
import { Login } from './pages/login/login';
import { AttendanceModule } from './pages/attendance-module/attendance-module';
import { Dashboard } from './pages/dashboard/dashboard';
import { EmployeeManagement } from './pages/employee-management/employee-management';
import { LeaveManagement } from './pages/leave-management/leave-management';
import { AuthGuard } from './guards/Authguard';
import { roleGuard } from './guards/roleguard';
import { PageNotFound } from './pages/page-not-found/page-not-found';
import { ConfirmationDialog } from './shared/confirmation-dialog/confirmation-dialog';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'Dashboard',
        pathMatch: 'full',
      },
      {
        path: 'Dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Employee', 'HR'] },
      },
      {
        path: 'AttendanceModule',
        loadComponent: () =>
          import('./pages/attendance-module/attendance-module').then((m) => m.AttendanceModule),
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Employee'] },
      },
      {
        path: 'EmployeeManagement',
        loadComponent: () =>
          import('./pages/employee-management/employee-management').then(
            (m) => m.EmployeeManagement,
          ),
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'HR'] },
      },
      {
        path: 'LeaveManagement',
        loadComponent: () =>
          import('./pages/leave-management/leave-management').then((m) => m.LeaveManagement),
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'HR', 'Employee'] },
      },
      {
        path: 'Profile',
        loadComponent: () => import('./pages/profile-page/profile-page').then((m) => m.ProfilePage),
        canActivate: [roleGuard],
        data: { roles: ['Employee'] },
      },
    ],
  },
  {
    path: 'login',
    component: Login,
  },
  {
    path: 'page-not-found',
    component: PageNotFound,
  },
  // Wildcard Route
  { path: '**', redirectTo: 'page-not-found' },
];
