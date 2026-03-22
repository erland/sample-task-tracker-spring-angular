import { Component, OnInit, inject, signal } from '@angular/core';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { HealthResponse } from '../../core/models/api';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

@Component({
  selector: 'app-runtime-page',
  standalone: true,
  imports: [LoadingStateComponent, PageHeaderComponent, StatusMessageComponent],
  template: `
    <section>
      <app-page-header
        title="Runtime check"
        description="A lightweight backend connectivity check for the shell and local docker setup."
      />

      @if (loading()) {
        <app-loading-state message="Checking backend runtime status…" />
      }

      @if (errorMessage()) {
        <app-status-message title="Runtime check failed" [message]="errorMessage()!" tone="error" />
      }

      @if (health()) {
        <section class="card detail-card">
          <dl class="definition-grid">
            <dt>Status</dt>
            <dd>{{ health()!.status }}</dd>
            <dt>Application</dt>
            <dd>{{ health()!.application }}</dd>
            <dt>Timestamp</dt>
            <dd>{{ health()!.timestamp }}</dd>
          </dl>
        </section>
      }
    </section>
  `
})
export class RuntimePageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);

  protected readonly health = signal<HealthResponse | null>(null);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.api.fetchHealth().subscribe({
      next: (health) => {
        this.health.set(health);
        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.errorMessage.set(error.message ?? 'Could not load runtime status.');
        this.loading.set(false);
      }
    });
  }
}
