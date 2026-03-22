import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type EntityLinkItem = {
  id: number;
  name: string;
};

@Component({
  selector: 'app-entity-link-list',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (!items().length) {
      <p class="muted-text">{{ emptyLabel() }}</p>
    } @else {
      <ul class="bullet-list linked-list">
        @for (item of items(); track item.id) {
          <li>
            <a [routerLink]="to()(item)" class="text-link">{{ item.name }}</a>
          </li>
        }
      </ul>
    }
  `
})
export class EntityLinkListComponent {
  readonly items = input.required<EntityLinkItem[]>();
  readonly to = input<(item: EntityLinkItem) => string>((item) => `/${item.id}`);
  readonly emptyLabel = input('—');
}
