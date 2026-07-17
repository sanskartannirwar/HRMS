import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendanceModule } from './attendance-module';

describe('AttendanceModule', () => {
  let component: AttendanceModule;
  let fixture: ComponentFixture<AttendanceModule>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttendanceModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttendanceModule);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
