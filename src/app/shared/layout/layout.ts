import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Header } from "../header/header";
import { Sidebar } from "../sidebar/sidebar";
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FooterComponent } from "../footer-component/footer-component";
@Component({
  selector: 'app-layout',
  imports: [ButtonModule, Header, Sidebar, RouterOutlet, CommonModule, FooterComponent],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  isSidebarCollapsed = false;

  onSidebarToggle() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }
}
