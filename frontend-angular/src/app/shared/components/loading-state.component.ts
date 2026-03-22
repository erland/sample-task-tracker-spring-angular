import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-state',
  standalone: true,
  template: `<p class="muted-text">{{ message() }}</p>`
})
export class LoadingStateComponent {
  readonly message = input('Loading…');
}
