import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  template: `
    <div class="page-header">
      <div>
        <h2>{{ title() }}</h2>
        <p>{{ description() }}</p>
      </div>
      @if (actionsLabel()) {
        <div class="page-actions">
          @if (actionsLink()) {
            <a [href]="actionsLink()!" class="text-link">{{ actionsLabel() }}</a>
          } @else {
            <span class="muted-text">{{ actionsLabel() }}</span>
          }
        </div>
      }
    </div>
  `
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly actionsLabel = input<string | null>(null);
  readonly actionsLink = input<string | null>(null);
}
