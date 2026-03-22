import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { TaskResponse, UserResponse } from '../../core/models/api';
import { BreadcrumbItem, BreadcrumbsComponent } from '../../shared/components/breadcrumbs.component';
import { EntityLinkListComponent } from '../../shared/components/entity-link-list.component';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

@Component({
  selector: 'app-user-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    BreadcrumbsComponent,
    EntityLinkListComponent,
    LoadingStateComponent,
    PageHeaderComponent,
    StatusMessageComponent
  ],
  template: `
    <section>
      @if (invalidId()) {
        <app-status-message title="Invalid user" message="The selected user id is not valid." tone="error" />
      } @else {
        <app-breadcrumbs [items]="breadcrumbs()" />
        <app-page-header
          [title]="user()?.displayName ?? 'User detail'"
          description="Inspect a user profile and navigate to that user’s team, projects, and assigned tasks."
        />

        @if (user()) {
          <div class="page-header-actions-row">
            <a [routerLink]="['/users', user()!.id, 'edit']" class="button-link">Edit user</a>
          </div>
        }

        @if (loading()) {
          <app-loading-state message="Loading user detail…" />
        }

        @if (errorMessage()) {
          <app-status-message title="Could not load user" [message]="errorMessage()!" tone="error" />
        }

        @if (!loading() && !errorMessage() && user()) {
          <div class="section-stack">
            <article class="card detail-card">
              <div class="card-heading-row">
                <div>
                  <h3>{{ user()!.displayName }}</h3>
                  <p class="muted-text">{{ user()!.email }}</p>
                </div>
                <span class="pill">{{ user()!.status }}</span>
              </div>
              <dl class="definition-grid compact-definition-grid">
                <div>
                  <dt>Username</dt>
                  <dd>{{ user()!.username }}</dd>
                </div>
                <div>
                  <dt>Team</dt>
                  <dd>
                    <a [routerLink]="['/teams', user()!.team.id]" class="text-link">{{ user()!.team.name }}</a>
                  </dd>
                </div>
                <div>
                  <dt>Job title</dt>
                  <dd>{{ user()!.profile.jobTitle || '—' }}</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>{{ user()!.profile.location || '—' }}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{{ user()!.profile.phoneNumber || '—' }}</dd>
                </div>
                <div>
                  <dt>Assigned tasks</dt>
                  <dd>{{ user()!.assignedTaskCount }}</dd>
                </div>
              </dl>
              <div class="stack-block">
                <h4>Bio</h4>
                <p>{{ user()!.profile.bio || 'No biography available.' }}</p>
              </div>
            </article>

            <div class="two-column-grid">
              <article class="card">
                <h3>Project memberships</h3>
                <app-entity-link-list
                  [items]="user()!.memberProjects"
                  [to]="projectLink"
                  emptyLabel="This user is not yet a member of any project."
                />
              </article>

              <article class="card">
                <h3>Assigned tasks</h3>
                @if (assignedTasks().length) {
                  <ul class="bullet-list linked-list">
                    @for (task of assignedTasks(); track task.id) {
                      <li>
                        <a [routerLink]="['/tasks', task.id]" class="text-link">{{ task.title }}</a>
                        <span class="list-inline-meta">
                          <a [routerLink]="['/projects', task.project.id]" class="text-link subtle-link">{{ task.project.name }}</a>
                        </span>
                      </li>
                    }
                  </ul>
                } @else {
                  <p class="muted-text">No tasks are assigned to this user.</p>
                }
              </article>
            </div>
          </div>
        }
      }
    </section>
  `
})
export class UserDetailPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);
  private readonly route = inject(ActivatedRoute);

  protected readonly user = signal<UserResponse | null>(null);
  protected readonly assignedTasks = signal<TaskResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly userId = signal(Number(this.route.snapshot.paramMap.get('id')));
  protected readonly invalidId = computed(() => Number.isNaN(this.userId()));
  protected readonly projectLink = (project: { id: number }) => `/projects/${project.id}`;

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Users', to: '/users' },
    { label: this.user()?.displayName ?? 'User detail' }
  ]);

  ngOnInit(): void {
    if (this.invalidId()) {
      this.loading.set(false);
      return;
    }

    forkJoin({
      user: this.api.fetchUser(this.userId()),
      tasks: this.api.fetchTasks()
    }).subscribe({
      next: ({ user, tasks }) => {
        this.user.set(user);
        this.assignedTasks.set(tasks.filter((task) => task.assignee?.id === this.userId()));
        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.errorMessage.set(error.message ?? 'Could not load user detail.');
        this.loading.set(false);
      }
    });
  }
}
