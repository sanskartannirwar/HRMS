import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { hrmsservice } from '../../services/hrms.service';
import { Menu } from 'primeng/menu';
import { ConfirmationDialog } from '../confirmation-dialog/confirmation-dialog';
import { Button } from 'primeng/button';

@Component({
  selector: 'app-header',
  imports: [Menu, ConfirmationDialog, Button],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  userItem: any;
  items: any;
  visible: boolean = false;
  selectedIdToDelete: any = null;
  message:any='';
empName:any;
  constructor(
    private router: Router,
    public commonservice: hrmsservice,
  ) {
    this.userItem = commonservice.getRole();
    this.empName=  commonservice.getCurrentUsersName();
    console.log('useritem:', this.userItem);
  }

  ngOnInit() {
    this.userItem = this.commonservice.getRole();
    this.items = [
      {
        label: 'Logout',
        icon: 'pi pi-sign-out',

        command: () => this.confirmLogout(),
      },
    ];

    if (this.userItem === 'Employee') {
      this.items.push({
        label: 'Profile',
        icon: 'pi pi-user',
        command: () => this.toProfile(),
      });
    }
  }

  confirmLogout() {
    this.visible = true;
  }

  toProfile() {
    this.router.navigate(['Profile']);
  }

  executeLogout() {
    console.log('User confirmed logout.');
    // localStorage.clear();
    this.router.navigate(['login']);
  }
}
