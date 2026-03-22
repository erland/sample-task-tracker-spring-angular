import { Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-placeholder-page',
  standalone: true,
  imports: [RouterLink],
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
}
