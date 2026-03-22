import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { UserResponse } from '../../core/models/api';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [RouterLink, LoadingStateComponent, PageHeaderComponent, StatusMessageComponent],
  template: `
    <section>
      <app-page-header
        title="Users"
        description="Browse users and open detail views to inspect profiles, home teams, and project participation."
      />

      <div class="page-header-actions-row">
        <a routerLink="/users/new/edit" class="button-link">Create user</a>
      </div>

      @if (loading()) {
        <app-loading-state message="Loading users…" />
      }

      @if (errorMessage()) {
        <app-status-message title="Could not load users" [message]="errorMessage()!" tone="error" />
      }

      @if (!loading() && !errorMessage()) {
        <div class="table-card card">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Team</th>
                <th>Status</th>
                <th>Role</th>
                <th>Projects</th>
                <th>Assigned tasks</th>
              </tr>
            </thead>
            <tbody>
              @for (user of users(); track user.id) {
                <tr>
                  <td>
                    <div>
                      <a [routerLink]="['/users', user.id]" class="text-link strong-link">{{ user.displayName }}</a>
                      <div class="table-subtext">{{ user.email }}</div>
                    </div>
                  </td>
                  <td>
                    <a [routerLink]="['/teams', user.team.id]" class="text-link subtle-link">{{ user.team.name }}</a>
                  </td>
                  <td>{{ user.status }}</td>
                  <td>{{ user.profile.jobTitle || '—' }}</td>
                  <td>{{ user.memberProjects.length }}</td>
                  <td>{{ user.assignedTaskCount }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `
})
export class UsersPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);

  protected readonly users = signal<UserResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.api.fetchUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.errorMessage.set(error.message ?? 'Could not load users.');
        this.loading.set(false);
      }
    });
  }
}
