import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';

@Component({
  selector: 'app-confirmation-dialog',
  imports: [Dialog, Button],
  templateUrl: './confirmation-dialog.html',
  styleUrl: './confirmation-dialog.css',
})
export class ConfirmationDialog {
  @Input() visible: boolean = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() onConfirm = new EventEmitter<void>();

  cancel() {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  confirm() {
    this.visible = false;
    this.visibleChange.emit(false);
    this.onConfirm.emit();
  }
}
