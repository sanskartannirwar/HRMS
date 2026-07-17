import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { FloatLabel, FloatLabelModule } from 'primeng/floatlabel';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputTextModule } from 'primeng/inputtext';
import { hrmsservice } from '../../services/hrms.service';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    CardModule,
    InputGroupModule,
    InputTextModule,
    InputGroupAddonModule,
    FloatLabelModule,
    ButtonModule,
    FloatLabel,
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginForm!: FormGroup;

  constructor(
    private messageService: MessageService,
    private fb: FormBuilder,
    private commonservice: hrmsservice,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  onSubmit() {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.valid) {
      const formValue = this.loginForm.value;
      const user = this.commonservice.login(formValue.email, formValue.password );

      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: 'Logged in Successfully',
      });

      this.router.navigate(['/Dashboard']);
    } else {
      this.messageService.add({
        severity: 'error',
        summary: 'ERROR',
        detail: 'Login ERROR - Invalid Credentials',
      });
    }
  }
}
