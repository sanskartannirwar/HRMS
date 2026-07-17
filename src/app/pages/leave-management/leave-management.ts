import { HttpClient } from '@angular/common/http';
import { Component, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { Select } from 'primeng/select';
import { Fluid } from 'primeng/fluid';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { Card } from 'primeng/card';
import { ContextMenu } from 'primeng/contextmenu';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core';
import timeGridPlugin from '@fullcalendar/timegrid';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { DatePipe } from '@angular/common';
import { hrmsservice } from '../../services/hrms.service';
import { Tab, TabList, Tabs, TabPanels, TabPanel } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { LoaderSpinner } from '../../shared/loader-spinner/loader-spinner';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { MessageService } from 'primeng/api';
@Component({
  selector: 'app-leave-management',
  imports: [
    Button,
    ReactiveFormsModule,
    Dialog,
    FloatLabelModule,
    Select,
    Fluid,
    DatePickerModule,
    InputTextModule,
    Card,
    FullCalendarModule,
    ContextMenu,
    FormsModule,
    DatePipe,
    Tabs,
    TabList,
    Tab,
    TabPanels,
    TabPanel,
    TableModule,
    LoaderSpinner,
    ConfirmDialogModule,
  ],
  templateUrl: './leave-management.html',
  styleUrl: './leave-management.css',
  providers: [ConfirmationService],
})
export class LeaveManagement {
  visible: boolean = false; // add leave
  leavesForm!: FormGroup;
  @ViewChild('calendar') calendarComponent!: FullCalendarComponent;
  @ViewChild('cm') contextMenu!: ContextMenu;
  events: any[] = [];
  currentTitle = 'June 2026';
  isEditMode: boolean = false;
  leaveObj: any;
  leaveData: any;
  employeeDropdownOptions: any;
  visibleView: boolean = false;
  selectedEvent: any;
  selectedView = 'dayGridMonth';
  activeTab: string = '0';
  roleName: any;
  data: any;
  selectedLeaveDetail: any = null;
  isLoading: boolean = true; //loading spinner
  rawLeaves: any[] = [];
  leaveTypes = [
    { label: 'Casual', value: 'Casual' },
    { label: 'Sick', value: 'Sick' },
    { label: 'Earned', value: 'Earned' },
  ];
  menuItems = [
    { label: 'Edit', icon: 'pi pi-pencil', command: () => this.editEvent(this.selectedEvent) },
    { label: 'View', icon: 'pi pi-eye', command: () => this.show(this.selectedEvent) },
    // {
    //   label: 'Delete',
    //   icon: 'pi pi-trash',
    //   command: () => this.deleteEmployeeLeave(this.selectedEvent),
    // },
  ];
  viewOptions = [
    { label: 'Monthly', value: 'dayGridMonth' },
    { label: 'Weekly', value: 'timeGridWeek' },
    { label: 'Daily', value: 'timeGridDay' },
  ];
  leaveStatus = [
    { label: 'Approved', value: 'Approved' },
    { label: 'Rejected', value: 'Rejected' },
    { label: 'Pending', value: 'Pending' },
  ];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private commonservice: hrmsservice,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
  ) {}

  ngOnInit(): void {
    setTimeout(() => {
      this.getAllleaves();
      this.isLoading = false;
    }, 2000);

    this.getAllEmployees();

    this.loadDropdownData();
    this.leavesFormControls();
    this.roleName = this.commonservice.getRole();
  }

  leavesFormControls() {
    this.leavesForm = this.fb.group({
      employeeName: [''],
      leaveType: ['', [Validators.required]],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
      reason: ['', [Validators.required]],
      status: [''],
    });
  }

  loadDropdownData() {
    this.commonservice.getEmployees().subscribe({
      next: (data) => {
        this.employeeDropdownOptions = data.map((emp: any) => ({
          label: emp.fullName,
          value: emp.id,
        }));
        console.log('Dropdown loaded successfully:', this.employeeDropdownOptions);
      },
      error: (err) => {
        console.error('Failed to load dropdown records', err);
      },
    });
  }

  getAllEmployees() {
    const employees = JSON.parse(localStorage.getItem('employeeDataStorage') || '[]');

    const leaves = JSON.parse(localStorage.getItem('leaveDataStorage') || '[]');

    employees.forEach((emp: any) => {
      let totalLeaveDays = 0;

      const employeeLeaves = leaves.filter((leave: any) => leave.employeeName === emp.fullName);

      employeeLeaves.forEach((leave: any) => {
        const start = new Date(leave.fromDate);
        const end = new Date(leave.toDate);

        const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

        totalLeaveDays += days;
      });

      emp.remainingBalance = emp.leaveBalance - totalLeaveDays;
    });

    this.leaveData = employees;

    this.data = employees.map((emp: any) => ({
      label: emp.fullName,
      value: emp.fullName,
    }));
    console.log('leaveData', this.leaveData);

    localStorage.setItem('leaveBalanceStorage', JSON.stringify(this.leaveData));
  }

  getAllleaves() {
    const cachedData = localStorage.getItem('leaveDataStorage');
    if (cachedData) {
      this.rawLeaves = JSON.parse(cachedData);
    } else {
      this.http.get('assets/leave.json').subscribe((res: any) => {
        this.rawLeaves = res.leaves;
        localStorage.setItem('leaveDataStorage', JSON.stringify(this.rawLeaves));
        this.processCalendarEvents(this.rawLeaves);
      });
      return;
    }
    this.processCalendarEvents(this.rawLeaves);
  }

  private processCalendarEvents(cleanDatabaseList: any[]) {
    const getExclusiveEndCalendarDate = (dateStr: string): string => {
      const [year, month, day] = dateStr.split('-').map(Number);
      const dateObj = new Date(year, month - 1, day);
      dateObj.setDate(dateObj.getDate() + 1);
      return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(
        dateObj.getDate(),
      ).padStart(2, '0')}`;
    };

    this.events = cleanDatabaseList.map((leave: any) => ({
      id: String(leave.id),
      title: leave.employeeName,
      start: leave.fromDate,
      end: getExclusiveEndCalendarDate(leave.toDate),
      extendedProps: {
        employeeId: leave.employeeId,
        employeeName: leave.employeeName,
        fromDate: leave.fromDate,
        toDate: leave.toDate,
        reason: leave.reason,
        leaveType: leave.leaveType,
        status: leave.status,
      },
    }));

    this.calendarOptions = { ...this.calendarOptions, events: [...this.events] };
  }

  showDropdown(event: any, clickEvent: MouseEvent) {
    this.selectedEvent = event;
  }
  // editEvent(event: any) {
  //   this.isEditMode = true;
  //   this.visible = true;
  //   const calendarEvent = event.event ? event.event : event;
  //   this.leaveObj = calendarEvent;

  //   const extProps = calendarEvent.extendedProps;

  //   const parsedFromDate = extProps?.fromDate ? new Date(extProps.fromDate) : null;
  //   const parsedToDate = extProps?.toDate ? new Date(extProps.toDate) : null;

  //   this.leavesForm.patchValue({
  //     employeeName: extProps?.employeeId,
  //     leaveType: extProps?.leaveType,
  //     reason: extProps?.reason,
  //     fromDate: parsedFromDate,
  //     toDate: parsedToDate,
  //     status: extProps?.status || 'Pending',
  //   });
  // }
  editEvent(event: any) {
    this.isEditMode = true;
    this.visible = true;

    const calendarEvent = event.event ? event.event : event;
    const eventId = String(calendarEvent.id);
    this.leaveObj = calendarEvent;
    const storedLeaves = JSON.parse(localStorage.getItem('leaveDataStorage') || '[]');
    const latestRecord = storedLeaves.find((leave: any) => String(leave.id) === eventId);

    const extProps = latestRecord ? latestRecord : calendarEvent.extendedProps;

    const fromDateStr = latestRecord ? latestRecord.fromDate : extProps?.fromDate;
    const toDateStr = latestRecord ? latestRecord.toDate : extProps?.toDate;
    const parsedFromDate = fromDateStr ? new Date(fromDateStr) : null;
    const parsedToDate = toDateStr ? new Date(toDateStr) : null;

    const empId = latestRecord ? Number(latestRecord.employeeId) : Number(extProps?.employeeId);

    console.log('Editing Record for Employee ID:', empId);

    this.leavesForm.patchValue({
      employeeName: empId,
      leaveType: extProps?.leaveType,
      reason: extProps?.reason,
      fromDate: parsedFromDate,
      toDate: parsedToDate,
      status: extProps?.status || 'Pending',
    });
  }

  // deleteEmployeeLeave(event: any) {
  //   console.log('item', event);

  //   const empName = event.employeeName;
  //   console.log('empName', empName);
  //   this.confirmationService.confirm({
  //     message: 'Are Your Sure you want to delete <b>' + empName + " 's </b> record  ",
  //     header: 'Delete Confirmation',
  //     icon: 'pi pi-info-circle',
  //     acceptLabel: 'Yes',
  //     rejectLabel: 'No',
  //     acceptButtonStyleClass: 'p-button-danger p-button-sm',
  //     rejectButtonStyleClass: 'p-button-text p-button-sm',
  //     accept: () => {
  //       this.events = this.events.filter((e) => String(e.id) !== String(event.id));
  //       this.calendarOptions = { ...this.calendarOptions, events: [...this.events] };
  //     },
  //   });
  // }

  // deleteEmployeeLeave(event: any) {
  //     console.log('Clicked Event Data:', event);

  //     // १. FullCalendar च्या रचनेनुसार मूळ इव्हेंट ऑब्जेक्ट मिळवा
  //     const calendarEvent = event.event ? event.event : event;

  //     // २. तुमच्या डेटा स्ट्रक्चरनुसार इथून ID आणि Name काढा
  //     const eventId = String(calendarEvent.id);

  //     // FullCalendar मध्ये 'title' हाच 'employeeName' म्हणून सेट झाला आहे,
  //     // किंवा आपण थेट extendedProps मधून घेऊ शकतो
  //     const empName = calendarEvent.title || calendarEvent.extendedProps?.employeeName || 'this employee';

  //     console.log('Deleting Record ID:', eventId, 'for:', empName);

  //     this.confirmationService.confirm({
  //       message: 'Are you sure you want to delete <b>' + empName + "</b>'s leave record?",
  //       header: 'Delete Confirmation',
  //       icon: 'pi pi-info-circle',
  //       acceptLabel: 'Yes',
  //       rejectLabel: 'No',
  //       acceptButtonStyleClass: 'p-button-danger p-button-sm',
  //       rejectButtonStyleClass: 'p-button-text p-button-sm',
  //       accept: () => {

  //         // ३. 'localStorage' मधून डेटा उडवा (leaveDataStorage)
  //         let storedLeaves = JSON.parse(localStorage.getItem('leaveDataStorage') || '[]');
  //         storedLeaves = storedLeaves.filter((leave: any) => String(leave.id) !== eventId);
  //         localStorage.setItem('leaveDataStorage', JSON.stringify(storedLeaves));

  //         // ४. कॅलेंडरच्या स्क्रीनवरून (UI) डेटा काढून टाका
  //         this.events = this.events.filter((e) => String(e.id) !== eventId);
  //         this.calendarOptions = { ...this.calendarOptions, events: [...this.events] };

  //         // ५. डेटा बदलल्यामुळे 'leaveBalance' पुन्हा कॅल्क्युलेट करण्यासाठी ही मेथड कॉल करा
  //         this.getAllEmployees();

  //         console.log('Deleted successfully from storage and calendar view!');
  //       },
  //     });
  //   }

  deleteEmployeeLeave(event: any) {
    this.events = this.events.filter((e) => String(e.id) !== String(event.id));
    this.calendarOptions = { ...this.calendarOptions, events: [...this.events] };
  }

  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: 'dayGridMonth',
    headerToolbar: false,
    firstDay: 1,
    showNonCurrentDates: false,
    fixedWeekCount: false,
    events: this.events,
    eventContent: (arg) => {
      return {
        html: `
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span>${arg.event.title}</span>
          <i class="pi pi-ellipsis-v  event-options-icon" style="font-size:12px;cursor:pointer;"></i>
        </div>
      `,
      };
    },
    eventDidMount: (info) => {
      const icon = info.el.querySelector('.event-options-icon');
      if (icon) {
        icon.addEventListener('click', (e) => {
          e.stopPropagation(); // prevent triggering eventClick
          this.selectedEvent = info.event;
          this.contextMenu.show(e);
        });
      }
    },
  };

  Addialog() {
    this.visible = true;
    this.isEditMode = false;
    this.leavesForm.reset();
  }
  goPrev() {
    this.calendarComponent.getApi().prev();
    this.updateTitle();
  }
  goNext() {
    this.calendarComponent.getApi().next();
    this.updateTitle();
  }
  changeView(view: string) {
    this.calendarComponent.getApi().changeView(view);
    this.updateTitle();
  }
  goToday() {
    this.calendarComponent.getApi().today();
    this.updateTitle();
  }

  updateTitle() {
    this.currentTitle = this.calendarComponent.getApi().view.title;
  }

  submit() {
    if (this.leavesForm.invalid) {
      this.leavesForm.markAllAsTouched();
      return;
    }
    try {
      const formValue = this.leavesForm.value;

      const selectedEmployeeOpt = this.employeeDropdownOptions?.find(
        (opt: any) => String(opt.value) === String(formValue.employeeName),
      );
      const actualEmployeeName = selectedEmployeeOpt
        ? selectedEmployeeOpt.label
        : formValue.employeeName;

      const formatLocalString = (dateInput: any): string => {
        if (dateInput instanceof Date) {
          const year = dateInput.getFullYear();
          const month = String(dateInput.getMonth() + 1).padStart(2, '0');
          const day = String(dateInput.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        }
        return dateInput;
      };

      const formattedFrom = formatLocalString(formValue.fromDate);
      const formattedTo = formatLocalString(formValue.toDate);
      let rawDbList = JSON.parse(localStorage.getItem('leaveDataStorage') || '[]');

      const maxId = rawDbList.reduce(
        (max: number, record: any) => (Number(record.id) > max ? Number(record.id) : max),
        0,
      );
      const nextId = maxId > 0 ? maxId + 1 : 101;

      const Record = {
        id: this.isEditMode ? Number(this.leaveObj.id) : nextId,
        employeeId: Number(formValue.employeeName),
        employeeName: actualEmployeeName || this.commonservice.getCurrentUsersName(),
        leaveType: formValue.leaveType,
        fromDate: formattedFrom,
        toDate: formattedTo,
        reason: formValue.reason,
        status: formValue.status || 'Pending',
      };

      const startDate = new Date(formattedFrom);
      const endDate = new Date(formattedTo);

      const leaveCount =
        Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

      console.log('leaveCount', leaveCount);

      if (this.isEditMode) {
        const idx = rawDbList.findIndex((e: any) => String(e.id) === String(this.leaveObj.id));
        if (idx !== -1) rawDbList[idx] = Record;
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Leave Updated Successfully',
        });
      } else {
        rawDbList.push(Record);
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Leave Added Successfully',
        });
      }

      localStorage.setItem('leaveDataStorage', JSON.stringify(rawDbList));
      this.getAllEmployees();
      this.processCalendarEvents(rawDbList);
      console.log('Record =>', Record);

      this.leavesForm.reset();
      this.visible = false;
    } catch (error) {
      console.error('Attendance Save Error:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Save Failed',
        detail: 'Failed to save Attendance',
      });
    }
  }

  show(event: any) {
    const calendarEvent = event.event ? event.event : event;
    const eventId = String(calendarEvent.id);
    const storedLeaves = JSON.parse(localStorage.getItem('leaveDataStorage') || '[]');
    this.selectedLeaveDetail = storedLeaves.find((leave: any) => String(leave.id) === eventId);
    this.visibleView = true;
  }
}
