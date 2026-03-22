import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { TeamResponse } from '../../core/models/api';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

@Component({
  selector: 'app-teams-page',
  standalone: true,
  imports: [RouterLink, LoadingStateComponent, PageHeaderComponent, StatusMessageComponent],
  template: `
    <section>
      <app-page-header
        title="Teams"
        description="Browse teams and open detail views to inspect ownership and participation relationships."
      >
      </app-page-header>

      <div class="page-header-actions-row">
        <a routerLink="/teams/new/edit" class="button-link">Create team</a>
      </div>

      @if (loading()) {
        <app-loading-state message="Loading teams…" />
      }

      @if (errorMessage()) {
        <app-status-message title="Could not load teams" [message]="errorMessage()!" tone="error" />
      }

      @if (!loading() && !errorMessage()) {
        <div class="card-grid">
          @for (team of teams(); track team.id) {
            <article class="card">
              <div class="card-heading-row">
                <div>
                  <a [routerLink]="['/teams', team.id]" class="text-link strong-link">
                    <h3>{{ team.name }}</h3>
                  </a>
                </div>
                <span class="pill">{{ team.code }}</span>
              </div>
              <p>{{ team.description || 'No description available yet.' }}</p>
              <dl class="mini-stats">
                <div>
                  <dt>Type</dt>
                  <dd>{{ team.type }}</dd>
                </div>
                <div>
                  <dt>Users</dt>
                  <dd>{{ team.userCount }}</dd>
                </div>
                <div>
                  <dt>Projects</dt>
                  <dd>{{ team.projectCount }}</dd>
                </div>
              </dl>
            </article>
          }
        </div>
      }
    </section>
  `
})
export class TeamsPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);

  protected readonly teams = signal<TeamResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.api.fetchTeams().subscribe({
      next: (teams) => {
        this.teams.set(teams);
        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.errorMessage.set(error.message ?? 'Could not load teams.');
        this.loading.set(false);
      }
    });
  }
}
