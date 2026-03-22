import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { ProjectResponse } from '../../core/models/api';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';
import { formatDate } from '../../shared/utils/format';

@Component({
  selector: 'app-projects-page',
  standalone: true,
  imports: [RouterLink, LoadingStateComponent, PageHeaderComponent, StatusMessageComponent],
  template: `
    <section>
      <app-page-header
        title="Projects"
        description="Browse the seeded project portfolio and open detail views to inspect ownership, members, and tasks."
      />

      <div class="page-header-actions-row">
        <a routerLink="/projects/new/edit" class="button-link">Create project</a>
      </div>

      @if (loading()) {
        <app-loading-state message="Loading projects…" />
      }

      @if (errorMessage()) {
        <app-status-message title="Could not load projects" [message]="errorMessage()!" tone="error" />
      }

      @if (!loading() && !errorMessage()) {
        <div class="table-card card">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Team</th>
                <th>Status</th>
                <th>Members</th>
                <th>Tasks</th>
                <th>Target date</th>
              </tr>
            </thead>
            <tbody>
              @for (project of projects(); track project.id) {
                <tr>
                  <td>
                    <div>
                      <a [routerLink]="['/projects', project.id]" class="text-link strong-link">{{ project.name }}</a>
                      <div class="table-subtext">{{ project.projectKey }}</div>
                    </div>
                  </td>
                  <td>
                    <a [routerLink]="['/teams', project.team.id]" class="text-link subtle-link">{{ project.team.name }}</a>
                  </td>
                  <td>{{ project.status }}</td>
                  <td>{{ project.members.length }}</td>
                  <td>{{ project.tasks.length }}</td>
                  <td>{{ formatDate(project.details.targetDate) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `
})
export class ProjectsPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);

  protected readonly projects = signal<ProjectResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly formatDate = formatDate;

  ngOnInit(): void {
    this.api.fetchProjects().subscribe({
      next: (projects) => {
        this.projects.set(projects);
        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.errorMessage.set(error.message ?? 'Could not load projects.');
        this.loading.set(false);
      }
    });
  }
}
