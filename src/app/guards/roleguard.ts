import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { hrmsservice } from '../services/hrms.service';

export const roleGuard = (allowedRoles: string[]) => {
  return () => {
    const authService = inject(hrmsservice);
    const router = inject(Router);

    const userRole = authService.getRole();

    if (allowedRoles.includes(userRole)) {
      return true;
    }

    return router.createUrlTree(['/forbidden']);
  };
};
