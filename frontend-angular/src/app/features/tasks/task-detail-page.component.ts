import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { BreadcrumbItem, BreadcrumbsComponent } from '../../shared/components/breadcrumbs.component';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';
import { TaskAttachmentsPanelComponent } from './task-attachments-panel.component';
import { TaskCommentsPanelComponent } from './task-comments-panel.component';
import { TaskDependenciesPanelComponent } from './task-dependencies-panel.component';
import { TaskLabelsPanelComponent } from './task-labels-panel.component';
import { TaskDetailStore } from './task-detail.store';
import { TaskSummaryCardComponent } from './task-summary-card.component';

@Component({
  selector: 'app-task-detail-page',
  standalone: true,
  providers: [TaskDetailStore],
  imports: [
    BreadcrumbsComponent,
    LoadingStateComponent,
    PageHeaderComponent,
    StatusMessageComponent,
    TaskSummaryCardComponent,
    TaskLabelsPanelComponent,
    TaskDependenciesPanelComponent,
    TaskCommentsPanelComponent,
    TaskAttachmentsPanelComponent
  ],
  template: `
    <section>
      @if (invalidId()) {
        <app-status-message title="Invalid task" message="The selected task id is not valid." tone="error" />
      } @else {
        <app-breadcrumbs [items]="breadcrumbs()" />
        <app-page-header
          [title]="store.task()?.title ?? 'Task detail'"
          description="Inspect task ownership, assignment, schedule, and the richer collaboration relationships introduced in the backend."
          [actionsLabel]="store.task() ? 'Edit task' : null"
          [actionsLink]="store.task() ? '/tasks/' + store.task()!.id + '/edit' : null"
        />

        @if (store.loading()) {
          <app-loading-state message="Loading task detail…" />
        }

        @if (store.error()) {
          <app-status-message title="Could not load task" [message]="store.error()!" tone="error" />
        }

        @if (!store.loading() && !store.error() && store.task()) {
          <div class="section-stack">
            <app-task-summary-card [task]="store.task()" />
            <div class="two-column-grid">
              <app-task-labels-panel />
              <app-task-dependencies-panel />
            </div>
            <div class="two-column-grid">
              <app-task-comments-panel />
              <app-task-attachments-panel />
            </div>
          </div>
        }
      }
    </section>
  `
})
export class TaskDetailPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  protected readonly store = inject(TaskDetailStore);

  protected readonly idParam = signal(this.route.snapshot.paramMap.get('id'));
  protected readonly taskId = computed(() => Number(this.idParam()));
  protected readonly invalidId = computed(() => Number.isNaN(this.taskId()));
  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Tasks', to: '/tasks' },
    { label: this.store.task()?.title ?? 'Task detail' }
  ]);

  async ngOnInit(): Promise<void> {
    if (this.invalidId()) {
      return;
    }

    await this.store.load(this.taskId());
  }
}
