import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { TaskResponse } from '../../core/models/api';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';
import { formatDate } from '../../shared/utils/format';

@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [RouterLink, LoadingStateComponent, PageHeaderComponent, StatusMessageComponent],
  template: `
    <section>
      <app-page-header
        title="Tasks"
        description="Browse tasks across projects and open the detail view to inspect project and assignee relationships."
      />

      <div class="page-header-actions-row">
        <a routerLink="/tasks/new/edit" class="button-link">Create task</a>
      </div>

      @if (loading()) {
        <app-loading-state message="Loading tasks…" />
      }

      @if (errorMessage()) {
        <app-status-message title="Could not load tasks" [message]="errorMessage()!" tone="error" />
      }

      @if (!loading() && !errorMessage()) {
        <div class="table-card card">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assignee</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              @for (task of tasks(); track task.id) {
                <tr>
                  <td>
                    <div>
                      <a [routerLink]="['/tasks', task.id]" class="text-link strong-link">{{ task.title }}</a>
                      <div class="table-subtext">{{ task.description || 'No description yet.' }}</div>
                    </div>
                  </td>
                  <td>
                    <a [routerLink]="['/projects', task.project.id]" class="text-link subtle-link">{{ task.project.name }}</a>
                  </td>
                  <td>{{ task.status }}</td>
                  <td>{{ task.priority }}</td>
                  <td>
                    @if (task.assignee) {
                      <a [routerLink]="['/users', task.assignee.id]" class="text-link subtle-link">{{ task.assignee.name }}</a>
                    } @else {
                      <span class="muted-text">Unassigned</span>
                    }
                  </td>
                  <td>{{ formatDate(task.dueDate) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `
})
export class TasksPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);

  protected readonly tasks = signal<TaskResponse[]>([]);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly formatDate = formatDate;

  ngOnInit(): void {
    this.api.fetchTasks().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.errorMessage.set(error.message ?? 'Could not load tasks.');
        this.loading.set(false);
      }
    });
  }
}
