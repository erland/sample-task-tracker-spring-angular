import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { ProjectResponse, TeamResponse, UserResponse } from '../../core/models/api';
import { BreadcrumbItem, BreadcrumbsComponent } from '../../shared/components/breadcrumbs.component';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

@Component({
  selector: 'app-team-detail-page',
  standalone: true,
  imports: [RouterLink, BreadcrumbsComponent, LoadingStateComponent, PageHeaderComponent, StatusMessageComponent],
  template: `
    <section>
      @if (invalidId()) {
        <app-status-message title="Invalid team" message="The selected team id is not valid." tone="error" />
      } @else {
        <app-breadcrumbs [items]="breadcrumbs()" />
        <app-page-header
          [title]="team()?.name ?? 'Team detail'"
          description="Inspect the team and navigate to the users and projects owned by it."
        />

        @if (team()) {
          <div class="page-header-actions-row">
            <a [routerLink]="['/teams', team()!.id, 'edit']" class="button-link">Edit team</a>
          </div>
        }

        @if (loading()) {
          <app-loading-state message="Loading team detail…" />
        }

        @if (errorMessage()) {
          <app-status-message title="Could not load team" [message]="errorMessage()!" tone="error" />
        }

        @if (!loading() && !errorMessage() && team()) {
          <div class="section-stack">
            <article class="card detail-card">
              <div class="card-heading-row">
                <h3>{{ team()!.name }}</h3>
                <div class="inline-pill-group">
                  <span class="pill">{{ team()!.code }}</span>
                  <span class="pill">{{ team()!.type }}</span>
                </div>
              </div>
              <p>{{ team()!.description || 'No description available yet.' }}</p>
              <dl class="definition-grid compact-definition-grid">
                <div>
                  <dt>User count</dt>
                  <dd>{{ team()!.userCount }}</dd>
                </div>
                <div>
                  <dt>Project count</dt>
                  <dd>{{ team()!.projectCount }}</dd>
                </div>
              </dl>
            </article>

            <div class="two-column-grid">
              <article class="card">
                <h3>Users in team</h3>
                @if (users().length) {
                  <ul class="bullet-list linked-list">
                    @for (user of users(); track user.id) {
                      <li>
                        <a [routerLink]="['/users', user.id]" class="text-link">{{ user.displayName }}</a>
                        <span class="list-inline-meta">{{ user.status }}</span>
                      </li>
                    }
                  </ul>
                } @else {
                  <p class="muted-text">No users are assigned to this team.</p>
                }
              </article>

              <article class="card">
                <h3>Projects owned by team</h3>
                @if (projects().length) {
                  <ul class="bullet-list linked-list">
                    @for (project of projects(); track project.id) {
                      <li>
                        <a [routerLink]="['/projects', project.id]" class="text-link">{{ project.name }}</a>
                        <span class="list-inline-meta">{{ project.status }}</span>
                      </li>
                    }
                  </ul>
                } @else {
                  <p class="muted-text">No projects are owned by this team.</p>
                }
              </article>
            </div>
          </div>
        }
      }
    </section>
  `
})
export class TeamDetailPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);
  private readonly route = inject(ActivatedRoute);

  protected readonly team = signal<TeamResponse | null>(null);
  protected readonly users = signal<UserResponse[]>([]);
  protected readonly projects = signal<ProjectResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly teamId = signal(Number(this.route.snapshot.paramMap.get('id')));
  protected readonly invalidId = computed(() => Number.isNaN(this.teamId()));

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Teams', to: '/teams' },
    { label: this.team()?.name ?? 'Team detail' }
  ]);

  ngOnInit(): void {
    if (this.invalidId()) {
      this.loading.set(false);
      return;
    }

    forkJoin({
      team: this.api.fetchTeam(this.teamId()),
      users: this.api.fetchUsers(),
      projects: this.api.fetchProjects()
    }).subscribe({
      next: ({ team, users, projects }) => {
        this.team.set(team);
        this.users.set(users.filter((user) => user.team.id === this.teamId()));
        this.projects.set(projects.filter((project) => project.team.id === this.teamId()));
        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.errorMessage.set(error.message ?? 'Could not load team detail.');
        this.loading.set(false);
      }
    });
  }
}
