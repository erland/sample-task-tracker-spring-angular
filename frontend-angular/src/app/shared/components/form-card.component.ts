import { Component, input } from '@angular/core';

@Component({
  selector: 'app-form-card',
  standalone: true,
  template: `
    <article class="card form-card">
      <div class="card-heading-row">
        <div>
          <h3>{{ title() }}</h3>
          @if (description()) {
            <p class="muted-text">{{ description() }}</p>
          }
        </div>
      </div>
      <ng-content />
    </article>
  `
})
export class FormCardComponent {
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
}
