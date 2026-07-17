import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { hrmsservice } from '../../services/hrms.service';
import { Button } from 'primeng/button';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { FloatLabel } from 'primeng/floatlabel';
import { Select } from 'primeng/select';
import { Fluid } from 'primeng/fluid';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { CardComponent } from '../../shared/card-component/card-component';
import { TableModule } from 'primeng/table';
@Component({
  selector: 'app-dashboard',
  imports: [
    Button,
    Select,
    DatePipe,
    RouterLink,
    ReactiveFormsModule,
    Dialog,
    FloatLabel,
    DatePickerModule,
    Fluid,
    InputTextModule,
    CommonModule,
    CardComponent,
    TableModule,
  ],
  providers: [DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  email: any;
  data: any[] = [];
  employeeDropdownOptions: any[] = [];
  selectedAttendance: any = null;
  datacount: any;
  visible: any;
  editIndex: number | null = null;
  attendanceForm!: FormGroup;
  leavesForm!: FormGroup;
  visible2: any;
  visible3: any;
  visibleEdit: boolean = false;
  checkInTime: any;
  employeesLeave: any;
  checkOutTime: any;
  isEditMode: boolean = false;
  selectedEmployee: any = null;
  employeeDataStorage: any;
  attendanceCount: any;
  leaveCount: any;
  roleName: any;
  employeeForm!: FormGroup;
  attendanceDataStorage: any;
  id: any;
  todayvalue2: any;
  todayvalue3: any;
  dashboardStats: any = {
    totalEmployees: 10,
    presentToday: 7,
    absentToday: 1,
    halfDayToday: 1,
    pendingLeaves: 1,
  };
  empData: any;
  empId: any;

  attendanceSumm: any;
  todayvalue: any;
  istDateTime: Date = new Date();
  private datePipe = inject(DatePipe);
  empName: any;
  leaveBalance: any;

  roles = [
    { label: 'Employee', value: 'Employee' },
    { label: 'HR', value: 'HR' },
    { label: 'Admin', value: 'Admin' },
  ];

  attendanceStatuses = [
    { label: 'Present', value: 'Present' },
    { label: 'Half Day', value: 'Half Day' },
    { label: 'Absent', value: 'Absent' },
  ];
  leaveTypes = [
    { label: 'Casual', value: 'Casual' },
    { label: 'Sick', value: 'Sick' },
    { label: 'Earned', value: 'Earned' },
  ];
  leaveStatus = [
    { label: 'Approved', value: 'Approved' },
    { label: 'Rejected', value: 'Rejected' },
    { label: 'Pending', value: 'Pending' },
  ];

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
  constructor(
    private http: HttpClient,
    private commonservice: hrmsservice,
    private fb: FormBuilder,
    private messageService: MessageService,
  ) {}
  ngOnInit(): void {
    this.getAllEmployees();
    this.getAllAttendance();
    this.getAllPendingLeaves();

    this.getAllEmployeesForm();
    this.email = this.commonservice.getCurrentUser();
    this.roleName = this.commonservice.getRole();

    this.getPresentTodayData();
    this.attendanceFormdef();
    this.loadDropdownData();
    this.leaveformdef();
    this.getAllLeaves();

    this.getcheckDetails();
    this.getLeaveBalance();

    this.empName = this.commonservice.getCurrentUsersName();
  }

  getAllEmployeesForm() {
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

  attendanceFormdef() {
    this.attendanceForm = this.fb.group({
      employeeName: ['', [Validators.required]],
      date: ['', [Validators.required]],
      checkInTime: [''],
      checkOutTime: [''],
      status: ['', [Validators.required]],
      employeeId: [''],
    });
  }

  leaveformdef() {
    this.leavesForm = this.fb.group({
      employeeName: ['', [Validators.required]],
      leaveType: ['', [Validators.required]],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
      reason: ['', [Validators.required]],
      status: [''],
    });
  }

  loadDropdownData() {
    const localEmpData = localStorage.getItem('employeeDataStorage');

    if (localEmpData) {
      const employees = JSON.parse(localEmpData);
      this.mapDropdownOptions(employees);
    } else {
      this.http.get('assets/data.json').subscribe((res: any) => {
        this.mapDropdownOptions(res.employees);
      });
    }
  }

  private mapDropdownOptions(employeeArray: any[]) {
    this.employeeDropdownOptions = employeeArray.map((emp: any) => ({
      label: emp.fullName,
      value: { id: emp.id, name: emp.fullName },
    }));
  }

  getAllEmployees() {
    const localData = localStorage?.getItem('employeeDataStorage');

    if (localData) {
      const employees = JSON.parse(localData);
      this.data = employees;
      this.datacount = employees.length;
      console.log('Loaded fresh user data from localStorage. Count:', this.datacount);
    } else {
      this.data = [];
      this.datacount = this.dashboardStats.totalEmployees;
    }
  }

  getAllAttendance() {
    const localData = localStorage?.getItem('attendanceDataStorage');

    if (localData) {
      const employeesAttendance = JSON.parse(localData);
      this.attendanceCount = employeesAttendance.length;
      console.log('Loaded fresh attendanceCount from localStorage. Count:', this.attendanceCount);
    } else {
      this.attendanceCount = this.dashboardStats.presentToday;
    }
  }

  getAllPendingLeaves() {
    const localData = localStorage?.getItem('leaveDataStorage');

    if (localData) {
      const employeesLeave = JSON.parse(localData);
      const pendingleaves = employeesLeave.filter((item: any) => item.status === 'Pending');
      this.leaveCount = pendingleaves.length;
      console.log('Loaded fresh leaveCount from localStorage. Count:', this.leaveCount);
    } else {
      this.leaveCount = this.dashboardStats.pendingLeaves;
    }
  }

  getAllLeaves() {
    const localData = localStorage?.getItem('leaveDataStorage');
    console.log('employeesLeave1', localData);
    if (localData) {
      this.employeesLeave = JSON.parse(localData);

      console.log('employeesLeave', this.employeesLeave);
    }
  }

  getcheckDetails() {
    const empData = JSON.parse(localStorage?.getItem('employeeDataStorage') || '[]');

    const employee = empData.find((emp: any) => emp.email === this.email);
    this.empId = employee.employeeCode;
    console.log(employee.employeeCode);

    const attData = JSON.parse(localStorage?.getItem('attendanceDataStorage') || '[]');

    const checkIn = attData.find((emp: any) => emp.employeeId === employee.id);

    this.checkInTime = checkIn.checkInTime;

    this.checkOutTime = checkIn.checkOutTime;
  }

  getLeaveBalance() {
    // const empData = JSON.parse(localStorage?.getItem('employeeDataStorage') || '[]');

    const leaveBalanceData = JSON.parse(localStorage.getItem('leaveBalanceStorage') || '[]');

    console.log('leaveBalanceData', leaveBalanceData);

    const employee = leaveBalanceData.find((emp: any) => emp.email === this.email);
    this.leaveBalance = employee.remainingBalance;
    console.log(employee.remainingBalance);
  }

  getPresentTodayData() {
    const localData = localStorage?.getItem('attendanceDataStorage');

    if (localData) {
      const todaydata = JSON.parse(localData);
      const presentEmployees = todaydata.filter((item: any) => item.status === 'Present');
      const absentEmployees = todaydata.filter((item: any) => item.status === 'Absent');
      const halfDayEmployees = todaydata.filter((item: any) => item.status === 'Half Day');
      this.todayvalue = presentEmployees.length;
      this.todayvalue2 = absentEmployees.length;
      this.todayvalue3 = halfDayEmployees.length;
    } else {
      this.todayvalue = this.dashboardStats.presentToday;
      this.todayvalue2 = this.dashboardStats.absentToday;
      this.todayvalue3 = this.dashboardStats.halfDayToday;
    }
  }

  showDialogAdd() {
    this.selectedEmployee = null;
    this.isEditMode = false;
    this.visible = true;
    this.employeeForm.reset();
  }

  generateNextEmployeeMeta() {
    const employeeList = this.data || [];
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

  submit() {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }
    const { nextId, nextCode } = this.generateNextEmployeeMeta();
    const formValue = this.employeeForm.value;
    let employees = JSON.parse(localStorage.getItem('employeeDataStorage') || '[]');
    if (this.isEditMode && this.editIndex !== null && this.editIndex !== -1) {
      employees[this.editIndex] = {
        ...employees[this.editIndex],
        ...formValue,
      };
    } else {
      const { nextId, nextCode } = this.generateNextEmployeeMeta();
      const newEmployee = {
        id: nextId,
        employeeCode: nextCode,
        ...formValue,
        leaveBalance: 0,
      };
      employees.push(newEmployee);
    }
    this.employeeForm.reset();
    this.data = employees;
    localStorage.setItem('employeeDataStorage', JSON.stringify(employees));

    this.visible = false;
    this.isEditMode = false;
    this.id = null;
  }

  showDialogAdd2() {
    this.selectedAttendance = null;
    this.visible2 = true;
    this.attendanceForm.reset();
  }

  showDialogAdd3() {
    this.selectedAttendance = null;
    this.visible3 = true;
    this.leavesForm.reset();
  }

  handleSaveAttendance(processedFormValue: any) {
    let attendanceRecords = [...this.data];

    const newRecord = {
      ...processedFormValue,
      leaveBalance: 0,
    };
    attendanceRecords.push(newRecord);
    this.data = attendanceRecords;
    localStorage.setItem('attendanceDataStorage', JSON.stringify(attendanceRecords));
    this.visible = false;
  }

  submitAttendance() {
    if (this.attendanceForm.invalid) {
      this.attendanceForm.markAllAsTouched();
      return;
    }

    const formValue = this.attendanceForm.getRawValue();
    let currentAttendance = JSON.parse(localStorage.getItem('attendanceDataStorage') || '[]');

    const maxId = currentAttendance.reduce(
      (max: number, record: any) => (record.id > max ? record.id : max),
      0,
    );
    const nextAttendanceId = maxId > 0 ? maxId + 1 : 201;
    const selectedEmployee = formValue.employeeName;
    const cleanDateString = this.datePipe.transform(formValue.date, 'yyyy-MM-dd');
    const cleanCheckIn =
      formValue.status === 'Absent'
        ? ''
        : this.datePipe.transform(formValue.checkInTime, 'HH:mm') || '';
    const cleanCheckOut =
      formValue.status === 'Absent'
        ? ''
        : this.datePipe.transform(formValue.checkOutTime, 'HH:mm') || '';

    const newAttendanceRecord = {
      id: nextAttendanceId,
      employeeId: selectedEmployee.id,
      employeeName: selectedEmployee.name,
      date: cleanDateString,
      checkInTime: cleanCheckIn,
      checkOutTime: cleanCheckOut,
      status: formValue.status,
    };

    currentAttendance.push(newAttendanceRecord);
    this.attendanceForm.reset();
    this.data = currentAttendance;
    localStorage.setItem('attendanceDataStorage', JSON.stringify(currentAttendance));
    this.visible2 = false;
  }

  submitleave() {
    if (this.leavesForm.invalid) {
      this.leavesForm.markAllAsTouched();
      return;
    }
    const formValue = this.leavesForm.value;
  }
}
