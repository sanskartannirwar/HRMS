import { Observable, of, tap, map } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class hrmsservice {
  constructor(private http: HttpClient) {}

  private storageKey = 'employeeDataStorage';
  private storageKey2 = 'attendanceDataStorage';
  private storageKey3 = 'leaveDataStorage';

  users = [
    {
      id: 1,
      email: 'admin@company.com',
      password: 'admin123',
      fullName: 'Amit Kumar',
      role: 'Admin',
    },
    {
      id: 2,
      email: 'hr@company.com',
      password: 'hr123',
      fullName: 'Priya Patel',
      role: 'HR',
    },
    {
      id: 3,
      email: 'employee@company.com',
      password: 'emp123',
      fullName: 'Rahul Sharma',
      role: 'Employee',
    },
    {
      email: 'rahul.sharma@company.com',
      password: 'emp123',
      role: 'Employee',
      fullName: 'Rahul Sharma',
    },
    {
      email: 'priya.patel@company.com',
      password: 'emp123',
      role: 'Employee',
      fullName: 'Priya Patel',
    },

    {
      email: 'sneha.gupta@company.com',
      password: 'emp123',
      role: 'Employee',
      fullName: 'Sneha Gupta',
    },
    {
      email: 'vikas.malhotra@company.com',
      password: 'emp123',
      role: 'Employee',
      fullName: 'Vikas Malhotra',
    },
    {
      email: 'neha.verma@company.com',
      password: 'emp123',
      role: 'Employee',
      fullName: 'Neha Verma',
    },
    {
      email: 'arjun.singh@company.com',
      password: 'emp123',
      role: 'Employee',
      fullName: 'Arjun Singh',
    },
    {
      email: 'karan.mehta@company.com',
      password: 'emp123',
      role: 'Employee',
      fullName: 'Karan Mehta',
    },
    {
      email: 'pooja.shah@company.com',
      password: 'emp123',
      role: 'Employee',
      fullName: 'Pooja Shah',
    },
    {
      email: 'rohan.das@company.com',
      password: 'emp123',
      role: 'Employee',
      fullName: 'Rohan Das',
    },
  ];

  login(email: string, password: string) {
    const user = this.users.find((u) => u.email === email && u.password === password);
    if (user) {
      localStorage.setItem('currentUser', JSON.stringify(user));
      return user;
    }
    return null;
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('currentUser');
  }

  getRole() {
    return JSON.parse(localStorage.getItem('currentUser')!)['role'];
  }

  getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser')!)['email'];
  }

  getCurrentUsersPassword() {
    return JSON.parse(localStorage.getItem('currentUser')!)['password'];
  }

  getCurrentUsersName() {
    return JSON.parse(localStorage.getItem('currentUser')!)['fullName'];
  }

  getEmployees(): Observable<any[]> {
    const localData = localStorage.getItem(this.storageKey);
    if (localData) {
      return of(JSON.parse(localData));
    } else {
      return this.http.get<{ employees: any[] }>('assets/data.json').pipe(
        tap((res) => {
          localStorage.setItem(this.storageKey, JSON.stringify(res.employees));
        }),
        map((res) => res.employees)
      );
    }
  }

  getAttendance(): Observable<any[]> {
    const localData = localStorage.getItem(this.storageKey2);

    if (localData) {
      return of(JSON.parse(localData));
    } else {
      return this.http.get<{ attendance: any[] }>('assets/attendance.json').pipe(
        tap((res) => {
          localStorage.setItem(this.storageKey2, JSON.stringify(res.attendance));
        }),
        map((res) => res.attendance)
      );
    }
  }

  getLeaves(): Observable<any[]> {
    const localData = localStorage.getItem(this.storageKey3);

    if (localData) {
      return of(JSON.parse(localData));
    } else {
      return this.http.get<{ leaves: any[] }>('assets/leave.json').pipe(
        tap((res) => {
          localStorage.setItem(this.storageKey2, JSON.stringify(res.leaves));
        }),
        map((res) => res.leaves)
      );
    }
  }
}
