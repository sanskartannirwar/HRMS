import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-card-component',
  imports: [CommonModule],
  templateUrl: './card-component.html',
  styleUrl: './card-component.css',
})
export class CardComponent {
  @Input() label: string = '';
  @Input() value: any = '';
  @Input() bgColor: string = 'cornflowerblue'; // डिफॉल्ट कलर
}
