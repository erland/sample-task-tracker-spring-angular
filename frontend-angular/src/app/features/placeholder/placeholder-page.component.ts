import { Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { BreadcrumbsComponent, BreadcrumbItem } from '../../shared/components/breadcrumbs.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

@Component({
  selector: 'app-placeholder-page',
  standalone: true,
  imports: [RouterLink, BreadcrumbsComponent, PageHeaderComponent, StatusMessageComponent],
  templateUrl: './placeholder-page.component.html'
})
export class PlaceholderPageComponent {
  readonly title = input.required<string>();
  readonly description = input.required<string>();

  private readonly route = inject(ActivatedRoute);

  protected readonly routePath = computed(() => {
    const configPath = this.route.snapshot.routeConfig?.path;
    return configPath ? `/${configPath}` : '/';
  });

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Overview', to: '/' },
    { label: this.title() }
  ]);
}
