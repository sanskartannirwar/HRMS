import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Button } from 'primeng/button';
import { TableComponent } from '../../shared/table-component/table-component';
import { Dialog } from 'primeng/dialog';
import { Select } from 'primeng/select';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { Fluid } from 'primeng/fluid';
import { DatePickerModule } from 'primeng/datepicker';
import { hrmsservice } from '../../services/hrms.service';
import { DatePipe } from '@angular/common';
import { LoaderSpinner } from '../../shared/loader-spinner/loader-spinner';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { MessageModule } from 'primeng/message';
import { MessageService } from 'primeng/api';
@Component({
  selector: 'app-attendance-module',
  imports: [
    Button,
    TableComponent,
    DatePickerModule,
    Dialog,
    ReactiveFormsModule,
    Select,
    FloatLabelModule,
    InputTextModule,
    Fluid,
    LoaderSpinner,
    ConfirmDialogModule,
    MessageModule,
  ],
  providers: [DatePipe, ConfirmationService],

  templateUrl: './attendance-module.html',
  styleUrl: './attendance-module.css',
})
export class AttendanceModule {
  data: any[] = [];
  visible: any;
  roleName: any;
  empData: any;
  attendancelist: any;
  selectedEmployee: any;
  visibleEdit: any;
  isEditMode: any;
  editIndex: any;
  isLoading: boolean = true; //loading spinner
  employeeDropdownOptions: any;
  attendanceForm!: FormGroup;
  private datePipe = inject(DatePipe);
  collist: string[] = ['employeeName', 'date', 'checkInTime', 'checkOutTime', 'status'];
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

  ngOnInit() {
    setTimeout(() => {
      this.getAllAttendance();
      this.isLoading = false;
    }, 2000);

    this.getAllEmployees();
    this.loadDropdownData();
    this.roleName = this.commonservice.getRole();
    this.getAttendanceForm();
  }

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private commonservice: hrmsservice,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
  ) {}

  getAttendanceForm() {
    this.attendanceForm = this.fb.group(
      {
        employeeName: ['', [Validators.required]],
        date: ['', [Validators.required]],
        checkInTime: [''],
        checkOutTime: [''],
        status: ['', [Validators.required]],
        employeeId: [''],
      },
      {
        validators: [this.timeMatchValidator()],
      },
    );
  }

  timeMatchValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const checkIn = control.get('checkInTime')?.value;
      const checkOut = control.get('checkOutTime')?.value;

      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);

      const checkInTimeInMinutes = checkInDate.getHours() * 60 + checkInDate.getMinutes();
      const checkOutTimeInMinutes = checkOutDate.getHours() * 60 + checkOutDate.getMinutes();

      if (checkInTimeInMinutes >= checkOutTimeInMinutes) {
        return { timeInvalid: true };
      }

      return null;
    };
  }

  showDialogAdd() {
    this.attendanceForm.reset();
    this.selectedEmployee = null;
    this.isEditMode = false;
    this.editIndex = null;
    this.visible = true;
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

  showDialogEdit(item: any) {
    this.visible = true;
    this.isEditMode = true;
    this.editIndex = this.data.findIndex((rec: any) => Number(rec.id) === Number(item.id));
    const parsedDate = item.date ? new Date(item.date) : null;
    let parsedCheckIn: Date | null = null;
    let parsedCheckOut: Date | null = null;

    if (item.status !== 'Absent') {
      if (item.checkInTime) {
        const [h, m] = item.checkInTime.split(':');
        parsedCheckIn = new Date();
        parsedCheckIn.setHours(Number(h), Number(m), 0, 0);
      }
      if (item.checkOutTime) {
        const [h, m] = item.checkOutTime.split(':');
        parsedCheckOut = new Date();
        parsedCheckOut.setHours(Number(h), Number(m), 0, 0);
      }
    }

    this.attendanceForm.patchValue({
      employeeName: { id: item.employeeId, name: item.employeeName },
      date: parsedDate,
      status: item.status,
      checkInTime: parsedCheckIn,
      checkOutTime: parsedCheckOut,
      employeeId: item.employeeId,
    });
  }

  getAllAttendance() {
    const localData = localStorage.getItem('attendanceDataStorage');

    if (localData) {
      this.data = JSON.parse(localData);
    } else {
      this.http.get('assets/attendance.json').subscribe((res: any) => {
        this.data = res.attendance;

        localStorage.setItem('attendanceDataStorage', JSON.stringify(this.data));
      });
    }
    console.log(' this.data ', this.data);
  }

  getAllEmployees() {
    this.http.get('assets/data.json').subscribe((res: any) => {
      this.empData = res.employees.map((emp: any) => ({
        label: emp.fullName,
        value: emp.fullName,
      }));
    });
  }

  deleteAttendance(item: any) {
    console.log('item', item);

    const empName = item.employeeName;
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
          this.data = this.data.filter((d) => String(d.id) !== String(item.id));
          localStorage.setItem('attendanceDataStorage', JSON.stringify(this.data));
          this.messageService.add({
            severity: 'success',
            summary: 'Deleted',
            detail: 'Attendance Record Deleted Successfully',
          });
        } catch (error) {
          console.error('Delete Error:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Delete Failed',
            detail: 'Failed to Delete Attendance Record!',
          });
        }
      },
    });
  }

  submit() {
    if (this.attendanceForm.invalid) {
      this.attendanceForm.markAllAsTouched();
      return;
    }
    try {
      const formValue = this.attendanceForm.getRawValue();
      let currentAttendance = JSON.parse(localStorage.getItem('attendanceDataStorage') || '[]');
      let targetId: number;
      if (this.isEditMode && this.editIndex !== -1) {
        targetId = currentAttendance[this.editIndex]?.id;
      } else {
        const maxId = currentAttendance.reduce(
          (max: number, record: any) => (Number(record.id) > max ? Number(record.id) : max),
          0,
        );
        targetId = maxId > 0 ? maxId + 1 : 201;
      }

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

      const attendanceRecord = {
        id: targetId,
        employeeId: selectedEmployee?.id || formValue.employeeId,
        employeeName: selectedEmployee?.name || '',
        date: cleanDateString,
        checkInTime: cleanCheckIn,
        checkOutTime: cleanCheckOut,
        status: formValue.status,
      };

      if (this.isEditMode && this.editIndex !== -1) {
        currentAttendance[this.editIndex] = attendanceRecord;

        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Attendance Updated Successfully',
        });
      } else {
        currentAttendance.push(attendanceRecord);

        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Attendance Created Successfully',
        });
      }
      this.data = currentAttendance;
      localStorage.setItem('attendanceDataStorage', JSON.stringify(currentAttendance));
      this.attendanceForm.reset();
      this.visible = false;
      this.isEditMode = false;
      this.editIndex = null;
    } catch (error) {
      console.error('Attendance Save Error:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Save Failed',
        detail: 'Failed to save Attendance',
      });
    }
  }
}
