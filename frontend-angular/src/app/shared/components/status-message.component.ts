import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-message',
  standalone: true,
  template: `
    <section class="status-message" [class.status-message-error]="toneClass() === 'error'" [class.status-message-success]="toneClass() === 'success'">
      <h3>{{ title() }}</h3>
      <p>{{ message() }}</p>
    </section>
  `
})
export class StatusMessageComponent {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly tone = input<'info' | 'error' | 'success'>('info');

  protected readonly toneClass = computed(() => this.tone());
}
