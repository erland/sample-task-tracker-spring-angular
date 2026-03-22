import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs.component';
import { EntityLinkItem, EntityLinkListComponent } from '../../shared/components/entity-link-list.component';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';
import { formatDate } from '../../shared/utils/format';

@Component({
  selector: 'app-overview-page',
  standalone: true,
  imports: [
    RouterLink,
    BreadcrumbsComponent,
    EntityLinkListComponent,
    LoadingStateComponent,
    PageHeaderComponent,
    StatusMessageComponent
  ],
  templateUrl: './overview-page.component.html'
})
export class OverviewPageComponent {
  protected readonly breadcrumbs = [{ label: 'Overview' }];

  protected readonly quickLinks: EntityLinkItem[] = [
    { id: 1, name: 'Teams migration placeholder' },
    { id: 2, name: 'Users migration placeholder' },
    { id: 3, name: 'Projects migration placeholder' },
    { id: 4, name: 'Tasks migration placeholder' }
  ];

  protected readonly milestoneDate = formatDate('2026-03-22T00:00:00Z');

  protected readonly toMigrationRoute = (item: EntityLinkItem) => {
    switch (item.id) {
      case 1:
        return '/teams';
      case 2:
        return '/users';
      case 3:
        return '/projects';
      case 4:
        return '/tasks';
      default:
        return '/';
    }
  };
}
