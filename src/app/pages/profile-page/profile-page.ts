import { Component } from '@angular/core';
import { hrmsservice } from '../../services/hrms.service';
import { CardModule } from 'primeng/card';
import { Button, ButtonModule } from "primeng/button";
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-profile-page',
  imports: [CardModule, ButtonModule, RouterLink],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css',
})
export class ProfilePage {
  email: any;
  roleName: any;
  password: any;
  empName: any;

  ngOnInit() {
    this.roleName = this.commonservice.getRole();
    this.email = this.commonservice.getCurrentUser();
    this.password = this.commonservice.getCurrentUsersPassword();
    this.empName = this.commonservice.getCurrentUsersName();
  }

  constructor(private commonservice: hrmsservice) {}
}
