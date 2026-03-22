import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { HealthResponse, ProjectResponse, TaskResponse, TeamResponse, UserResponse } from '../../core/models/api';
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
export class OverviewPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);

  protected readonly breadcrumbs = [{ label: 'Overview' }];
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly health = signal<HealthResponse | null>(null);
  protected readonly teams = signal<TeamResponse[]>([]);
  protected readonly users = signal<UserResponse[]>([]);
  protected readonly projects = signal<ProjectResponse[]>([]);
  protected readonly tasks = signal<TaskResponse[]>([]);

  protected readonly healthTone = computed<'info' | 'success' | 'error'>(() => {
    if (this.errorMessage()) {
      return 'error';
    }

    return this.health()?.status?.toLowerCase() === 'up' ? 'success' : 'info';
  });

  protected readonly healthTitle = computed(() => {
    if (this.errorMessage()) {
      return 'Backend connection failed';
    }

    return this.health()?.status?.toLowerCase() === 'up' ? 'Backend connected' : 'Overview ready';
  });

  protected readonly healthMessage = computed(() => {
    if (this.errorMessage()) {
      return this.errorMessage()!;
    }

    const health = this.health();
    if (!health) {
      return 'The overview will populate once the Angular frontend can reach the backend API.';
    }

    return `${health.application} reported status ${health.status} on ${formatDate(health.timestamp)}.`;
  });

  protected readonly teamLinks = computed<EntityLinkItem[]>(() =>
    this.teams()
      .slice(0, 5)
      .map((team) => ({ id: team.id, name: `${team.name} (${team.code})` }))
  );

  protected readonly userLinks = computed<EntityLinkItem[]>(() =>
    this.users()
      .slice(0, 5)
      .map((user) => ({ id: user.id, name: `${user.displayName} · ${user.team.name}` }))
  );

  protected readonly projectLinks = computed<EntityLinkItem[]>(() =>
    this.projects()
      .slice(0, 5)
      .map((project) => ({ id: project.id, name: `${project.projectKey} · ${project.name}` }))
  );

  protected readonly taskLinks = computed<EntityLinkItem[]>(() =>
    this.tasks()
      .slice(0, 5)
      .map((task) => ({ id: task.id, name: `${task.title} · ${task.status}` }))
  );

  protected readonly totalAssignedTasks = computed(() => this.users().reduce((sum, user) => sum + user.assignedTaskCount, 0));
  protected readonly taskDueSoonCount = computed(() => {
    const now = Date.now();
    const inSevenDays = now + 7 * 24 * 60 * 60 * 1000;
    return this.tasks().filter((task) => {
      if (!task.dueDate) {
        return false;
      }

      const dueAt = new Date(task.dueDate).getTime();
      return dueAt >= now && dueAt <= inSevenDays;
    }).length;
  });

  ngOnInit(): void {
    forkJoin({
      health: this.api.fetchHealth(),
      teams: this.api.fetchTeams(),
      users: this.api.fetchUsers(),
      projects: this.api.fetchProjects(),
      tasks: this.api.fetchTasks()
    }).subscribe({
      next: ({ health, teams, users, projects, tasks }) => {
        this.health.set(health);
        this.teams.set(teams);
        this.users.set(users);
        this.projects.set(projects);
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.errorMessage.set(error.message ?? 'Could not load overview data from the backend API.');
        this.loading.set(false);
      }
    });
  }

  protected readonly toTeamRoute = (item: EntityLinkItem) => `/teams/${item.id}`;
  protected readonly toUserRoute = (item: EntityLinkItem) => `/users/${item.id}`;
  protected readonly toProjectRoute = (item: EntityLinkItem) => `/projects/${item.id}`;
  protected readonly toTaskRoute = (item: EntityLinkItem) => `/tasks/${item.id}`;
}
