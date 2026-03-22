import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type BreadcrumbItem = {
  label: string;
  to?: string;
};

@Component({
  selector: 'app-breadcrumbs',
  standalone: true,
  imports: [RouterLink],
  template: `
    <nav aria-label="Breadcrumb" class="breadcrumbs">
      @for (item of items(); track $index) {
        <span class="breadcrumb-item">
          @if (item.to) {
            <a [routerLink]="item.to" class="text-link subtle-link">{{ item.label }}</a>
          } @else {
            <span>{{ item.label }}</span>
          }

          @if (!$last) {
            <span class="breadcrumb-separator">/</span>
          }
        </span>
      }
    </nav>
  `
})
export class BreadcrumbsComponent {
  readonly items = input.required<BreadcrumbItem[]>();
}
