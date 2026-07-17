import { Component, Input, SimpleChanges, OnChanges } from '@angular/core';
import { NgxSpinnerComponent, NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-loader-spinner',
  imports: [NgxSpinnerComponent],
  templateUrl: './loader-spinner.html',
  styleUrl: './loader-spinner.css',
})
export class LoaderSpinner {
  @Input() isLoading: boolean = false;

  constructor(private spinner: NgxSpinnerService) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isLoading']) {
      if (this.isLoading) {
        this.spinner.show();
      } else {
        this.spinner.hide();
      }
    }
  }
}
