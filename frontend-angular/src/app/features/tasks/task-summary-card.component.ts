import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TaskResponse } from '../../core/models/api';
import { formatDate } from '../../shared/utils/format';

@Component({
  selector: 'app-task-summary-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (task(); as task) {
      <article class="card detail-card">
        <div class="card-heading-row">
          <h3>{{ task.title }}</h3>
          <div class="inline-pill-group">
            <span class="pill">{{ task.status }}</span>
            <span class="pill">{{ task.priority }}</span>
          </div>
        </div>

        <p>{{ task.description || 'No description available yet.' }}</p>

        <dl class="definition-grid compact-definition-grid">
          <div>
            <dt>Project</dt>
            <dd>
              <a [routerLink]="['/projects', task.project.id]" class="text-link">{{ task.project.name }}</a>
            </dd>
          </div>
          <div>
            <dt>Assignee</dt>
            <dd>
              @if (task.assignee) {
                <a [routerLink]="['/users', task.assignee.id]" class="text-link">{{ task.assignee.name }}</a>
              } @else {
                Unassigned
              }
            </dd>
          </div>
          <div>
            <dt>Due date</dt>
            <dd>{{ formatDate(task.dueDate) }}</dd>
          </div>
          <div>
            <dt>Effort estimate</dt>
            <dd>{{ task.effortEstimateHours ? task.effortEstimateHours + ' h' : '—' }}</dd>
          </div>
        </dl>
      </article>
    }
  `
})
export class TaskSummaryCardComponent {
  readonly task = input<TaskResponse | null>(null);
  protected readonly formatDate = formatDate;
}
