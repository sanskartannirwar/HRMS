import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TableComponent } from '../../shared/table-component/table-component';
import { HttpClient } from '@angular/common/http';
import { Select } from 'primeng/select';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { LoaderSpinner } from '../../shared/loader-spinner/loader-spinner';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { MessageService } from 'primeng/api';
@Component({
  selector: 'app-employee-management',
  imports: [
    Button,
    ReactiveFormsModule,
    DialogModule,
    TableComponent,
    Select,
    FloatLabelModule,
    InputTextModule,
    LoaderSpinner,
    ConfirmDialogModule,
  ],

  templateUrl: './employee-management.html',
  styleUrl: './employee-management.css',
  providers: [ConfirmationService],
})
export class EmployeeManagement {
  visible: any;
  employeelist: any;
  employeeForm!: FormGroup;
  visibleEdit: boolean = false;
  isEditMode: boolean = false;
  editIndex: number | null = null;
  employeesData: any[] = [];
  id: any;
  isLoading: boolean = true; //loading spinner
  collist: string[] = [
    'fullName',
    'email',
    'phone',
    'department',
    'designation',
    'role',
    'status',
    'employeeCode',
  ];
  data: any;
  role = [
    { label: 'Employee', value: 'Employee' },
    { label: 'HR', value: 'HR' },
    { label: 'Admin', value: 'Admin' },
  ];
  statusOptions = [
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' },
  ];
  departments = [
    { label: 'IT', value: 'IT' },
    { label: 'HR', value: 'HR' },
    { label: 'Finance', value: 'Finance' },
    { label: 'Marketing', value: 'Marketing' },
    { label: 'Administration', value: 'Administration' },
    { label: 'Operations', value: 'Operations' },
  ];
  designations = [
    { label: 'Software Engineer', value: 'Software Engineer' },
    { label: 'Frontend Developer', value: 'Frontend Developer' },
    { label: 'QA Engineer', value: 'QA Engineer' },
    { label: 'UI/UX Designer', value: 'UI/UX Designer' },
    { label: 'HR Manager', value: 'HR Manager' },
    { label: 'Accountant', value: 'Accountant' },
    { label: 'Finance Analyst', value: 'Finance Analyst' },
    { label: 'Marketing Executive', value: 'Marketing Executive' },
    { label: 'Operations Executive', value: 'Operations Executive' },
    { label: 'Admin Head', value: 'Admin Head' },
  ];
  filteredData: any;

  ngOnInit() {
    setTimeout(() => {
      this.getAllEmployees();
      this.isLoading = false;
    }, 2000);
    this.employeeForm = this.fb.group({
      fullName: ['', [Validators.required]],
      email: ['', [Validators.required]],
      phone: ['', [Validators.required]],
      department: ['', [Validators.required]],
      designation: ['', [Validators.required]],
      role: ['', [Validators.required]],
      status: ['', [Validators.required]],
    });
  }

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
  ) {}

  getAllEmployees() {
    this.http.get('assets/data.json').subscribe({
      next: (res: any) => {
        this.data = res.employees;
        localStorage.setItem('employeeDataStorage', JSON.stringify(this.data));
      },
      error: (err) => {
        console.error('Error', err);
      },
    });
  }

  showDialogAdd() {
    this.employeeForm.reset();
    this.visible = true;
    this.visibleEdit = false;
    this.isEditMode = false;
    // this.id = null;
  }

  showDialogEdit(item: any) {
    this.visible = true;
    this.visibleEdit = true;
    this.isEditMode = true;
    this.editIndex = this.data.findIndex((emp: any) => emp.id === item.id);
    this.employeeForm.patchValue(item);
  }

  generateNextEmployeeMeta() {
    const localData = localStorage.getItem('employeeDataStorage') || '[]';
    const employeeList = JSON.parse(localData);
    if (employeeList.length === 0) {
      return { nextId: 1, nextCode: 'EMP001' };
    }
    const maxId = employeeList.reduce((max: number, emp: any) => (emp.id > max ? emp.id : max), 0);
    let maxNumericCode = 0;
    employeeList.forEach((emp: any) => {
      if (emp.employeeCode?.startsWith('EMP')) {
        const numericPart = parseInt(emp.employeeCode.replace('EMP', ''), 10);
        if (!isNaN(numericPart) && numericPart > maxNumericCode) {
          maxNumericCode = numericPart;
        }
      }
    });
    return {
      nextId: maxId + 1,
      nextCode: 'EMP' + String(maxNumericCode + 1).padStart(3, '0'),
    };
  }

  deleteEmployee(item: any) {
    console.log('item', item);

    const empName = item.fullName;
    console.log('empName', empName);
    this.confirmationService.confirm({
      message: 'Are Your Sure you want to delete <b>' + empName + " 's </b> record  ",
      header: 'Delete Confirmation',
      icon: 'pi pi-info-circle',
      acceptLabel: 'Yes',
      rejectLabel: 'No',
      acceptButtonStyleClass: 'p-button-danger p-button-sm',
      rejectButtonStyleClass: 'p-button-text p-button-sm',
      accept: () => {
        try {
          this.data = this.data.filter((d: any) => String(d.id) !== String(item.id));
          localStorage.setItem('employeeDataStorage', JSON.stringify(this.data));
          this.messageService.add({
            severity: 'success',
            summary: 'Deleted',
            detail: 'Employee Record Deleted Successfully',
          });
        } catch (error) {
          console.error('Delete Error:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Delete Failed',
            detail: 'Failed to Delete Employee Record!',
          });
        }
      },
    });
  }

  submit() {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }
    try {
      const { nextId, nextCode } = this.generateNextEmployeeMeta();
      const formValue = this.employeeForm.value;
      let employees = JSON.parse(localStorage.getItem('employeeDataStorage') || '[]');
      if (this.isEditMode && this.editIndex !== null && this.editIndex !== -1) {
        employees[this.editIndex] = {
          ...employees[this.editIndex],
          ...formValue,
        };
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Employee Updated Successfully',
        });
      } else {
        const { nextId, nextCode } = this.generateNextEmployeeMeta();
        const newEmployee = {
          id: nextId,
          employeeCode: nextCode,
          ...formValue,
          leaveBalance: 0,
        };

        this.employeeForm.reset();
        this.data = employees;
        localStorage.setItem('employeeDataStorage', JSON.stringify(employees));
        this.visible = false;
        this.isEditMode = false;

        employees.push(newEmployee);
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Employee Added Successfully',
        });
      }
    } catch (error) {
      console.error('Save Error:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Save Failed',
        detail: this.isEditMode
          ? 'failed to update employee data '
          : 'failed adding Employee data !',
      });

      // this.id = null;
    }
  }
}
