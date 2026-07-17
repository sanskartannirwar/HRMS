import { TitleCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { hrmsservice } from '../../services/hrms.service';

@Component({
  selector: 'app-table-component',
  imports: [TableModule, InputTextModule, ButtonModule, TitleCasePipe],
  templateUrl: './table-component.html',
  styleUrl: './table-component.css',
})
export class TableComponent {
  roleName: any;
  ngOnInit() {
    this.roleName = this.commonservice.getRole();
  }
  constructor(private commonservice: hrmsservice) {}
  @Input() colArray: string[] = [];
  @Input() gridData?: any[] = [];

  @Input() paginator: boolean = true;
  @Input() rows: number = 10;

  @Output() onEdit = new EventEmitter<any>();
  @Output() onDelete = new EventEmitter<any>();

  EditRecord(data: any) {
    this.onEdit.emit(data);
  }

  DeleteRecord(data: any) {
    this.onDelete.emit(data);
  }
}
