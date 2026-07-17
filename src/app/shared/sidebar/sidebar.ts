import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { hrmsservice } from '../../services/hrms.service';

interface MenuItem {
  icon: string;
  label: string;
  children?: MenuItem[];
  isOpen?: boolean;
  route: (string | number)[];
  permission: string[];
}

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  @Input() isSidebarCollapsed = false;
  @Output() sidebarToggle = new EventEmitter<void>();
  constructor(private hrmsservice: hrmsservice) {}

  menuItems: MenuItem[] = [
    {
      icon: 'fas fa-home',
      label: 'Dashboard',
      route: ['Dashboard'],
      permission: ['Admin', 'HR', 'Employee'],
    },
    {
      icon: 'fas fa-cog',
      label: 'Employee Management',
      route: ['EmployeeManagement'],
      permission: ['Admin', 'HR'],
    },
    {
      icon: 'fas fa-envelope',
      label: 'Attendance ',
      route: ['AttendanceModule'],
      permission: ['Admin', 'Employee', 'HR'],
    },
    {
      icon: 'fas fa-envelope',
      label: 'Leave Management ',
      route: ['LeaveManagement'],
      permission: ['Admin', 'HR', 'Employee'],
    },
  ];

  toggleSidebar() {
    this.sidebarToggle.emit();
  }

  toggleMenuItem(item: MenuItem) {
    if (!this.isSidebarCollapsed && item.children) {
      item.isOpen = !item.isOpen;
    }
  }

  isPermission(itemPermissions: string[]): boolean {
    const userRole = this.hrmsservice.getRole();
    return itemPermissions.includes(userRole);
  }
}
