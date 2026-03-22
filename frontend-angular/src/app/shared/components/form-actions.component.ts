import { Component } from '@angular/core';

@Component({
  selector: 'app-form-actions',
  standalone: true,
  template: `<div class="form-actions"><ng-content /></div>`
})
export class FormActionsComponent {}
