import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { ProjectResponse, TaskRequest, TaskResponse } from '../../core/models/api';
import { BreadcrumbItem, BreadcrumbsComponent } from '../../shared/components/breadcrumbs.component';
import { FormActionsComponent } from '../../shared/components/form-actions.component';
import { FormCardComponent } from '../../shared/components/form-card.component';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE'] as const;
const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

@Component({
  selector: 'app-task-editor-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    BreadcrumbsComponent,
    FormActionsComponent,
    FormCardComponent,
    LoadingStateComponent,
    PageHeaderComponent,
    StatusMessageComponent
  ],
  template: `
    <section>
      @if (invalidId()) {
        <app-status-message title="Invalid task" message="The selected task id is not valid." tone="error" />
      } @else {
        <app-breadcrumbs [items]="breadcrumbs()" />
        <app-page-header
          [title]="isCreate() ? 'Create task' : 'Edit ' + (task()?.title ?? 'task')"
          description="Manage baseline task fields. Assignees must be active members of the selected project."
        />

        @if (loading()) {
          <app-loading-state message="Loading task editor…" />
        }

        @if (loadError()) {
          <app-status-message title="Could not load task editor" [message]="loadError()!" tone="error" />
        }

        @if (!loading() && !loadError() && projects().length) {
          <app-form-card
            title="Task details"
            description="Validation is stricter now: task titles must be unique within a project and assignees must already be project members."
          >
            <form class="entity-form" [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="two-column-grid form-grid">
                <label class="full-width-field">
                  <span>Title</span>
                  <input formControlName="title" required maxlength="200" />
                </label>

                <label class="full-width-field">
                  <span>Description</span>
                  <textarea formControlName="description" rows="4" maxlength="4000"></textarea>
                </label>

                <label>
                  <span>Project</span>
                  <select formControlName="projectId" (change)="onProjectChanged($event)">
                    @for (project of projects(); track project.id) {
                      <option [value]="project.id">{{ project.name }}</option>
                    }
                  </select>
                </label>

                <label>
                  <span>Assignee</span>
                  <select formControlName="assigneeId">
                    <option [ngValue]="null">Unassigned</option>
                    @for (user of assigneeOptions(); track user.id) {
                      <option [ngValue]="user.id">{{ user.name }}</option>
                    }
                  </select>
                </label>

                <label>
                  <span>Status</span>
                  <select formControlName="status">
                    @for (status of taskStatuses; track status) {
                      <option [value]="status">{{ status }}</option>
                    }
                  </select>
                </label>

                <label>
                  <span>Priority</span>
                  <select formControlName="priority">
                    @for (priority of taskPriorities; track priority) {
                      <option [value]="priority">{{ priority }}</option>
                    }
                  </select>
                </label>

                <label>
                  <span>Due date</span>
                  <input type="date" formControlName="dueDate" />
                </label>

                <label>
                  <span>Effort estimate (hours)</span>
                  <input type="number" min="0" formControlName="effortEstimateHours" />
                </label>
              </div>

              @if (!assigneeOptions().length) {
                <app-status-message
                  title="No assignees available"
                  message="Add active members to the project before assigning the task."
                />
              }

              @if (submitError()) {
                <app-status-message title="Could not save task" [message]="submitError()!" tone="error" />
              }

              <app-form-actions>
                <button type="submit" [disabled]="submitting() || form.invalid">
                  {{ submitting() ? 'Saving…' : isCreate() ? 'Create task' : 'Save task' }}
                </button>
              </app-form-actions>
            </form>
          </app-form-card>
        } @else if (!loading() && !loadError() && !projects().length) {
          <app-status-message
            title="No projects available"
            message="Create a project first so the task can be attached to a delivery stream."
            tone="error"
          />
        }
      }
    </section>
  `
})
export class TaskEditorPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly taskStatuses = TASK_STATUSES;
  protected readonly taskPriorities = TASK_PRIORITIES;
  protected readonly projects = signal<ProjectResponse[]>([]);
  protected readonly task = signal<TaskResponse | null>(null);
  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly submitError = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly idParam = signal(this.route.snapshot.paramMap.get('id'));
  protected readonly isCreate = computed(() => this.idParam() === 'new');
  protected readonly taskId = computed(() => Number(this.idParam()));
  protected readonly invalidId = computed(() => !this.isCreate() && Number.isNaN(this.taskId()));

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Tasks', to: '/tasks' },
    { label: this.isCreate() ? 'Create task' : `Edit ${this.task()?.title ?? 'task'}` }
  ]);

  protected readonly assigneeOptions = computed(() => {
    const currentProjectId = Number(this.form.controls.projectId.getRawValue());
    return this.projects().find((project) => project.id === currentProjectId)?.members ?? [];
  });

  protected readonly form = this.formBuilder.group({
    title: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(200)]),
    description: this.formBuilder.control('', [Validators.maxLength(4000)]),
    priority: this.formBuilder.nonNullable.control<string>('MEDIUM', Validators.required),
    status: this.formBuilder.nonNullable.control<string>('TODO', Validators.required),
    dueDate: this.formBuilder.control<string | null>(null),
    effortEstimateHours: this.formBuilder.control<number | null>(null, Validators.min(0)),
    projectId: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(1)]),
    assigneeId: this.formBuilder.control<number | null>(null)
  });

  ngOnInit(): void {
    if (this.invalidId()) {
      return;
    }

    this.loading.set(true);

    if (this.isCreate()) {
      forkJoin({ projects: this.api.fetchProjects() }).subscribe({
        next: (result) => {
          this.projects.set(result.projects);

          const defaultProjectId = result.projects[0]?.id ?? 0;
          this.task.set(null);
          this.form.reset({
            title: '',
            description: '',
            priority: 'MEDIUM',
            status: 'TODO',
            dueDate: null,
            effortEstimateHours: null,
            projectId: defaultProjectId,
            assigneeId: null
          });

          this.loading.set(false);
        },
        error: (error: { message?: string }) => {
          this.loadError.set(error.message ?? 'Could not load task editor.');
          this.loading.set(false);
        }
      });

      return;
    }

    forkJoin({ projects: this.api.fetchProjects(), task: this.api.fetchTask(this.taskId()) }).subscribe({
      next: (result) => {
        this.projects.set(result.projects);
        const existingTask = result.task;
        this.task.set(existingTask);

        this.form.reset({
          title: existingTask.title,
          description: existingTask.description ?? '',
          priority: existingTask.priority,
          status: existingTask.status,
          dueDate: existingTask.dueDate,
          effortEstimateHours: existingTask.effortEstimateHours,
          projectId: existingTask.project.id,
          assigneeId: existingTask.assignee?.id ?? null
        });
        this.ensureAssigneeInProject(existingTask.project.id, existingTask.assignee?.id ?? null);

        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.loadError.set(error.message ?? 'Could not load task editor.');
        this.loading.set(false);
      }
    });
  }

  protected onProjectChanged(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    this.form.patchValue({ projectId: value, assigneeId: null });
  }

  protected onSubmit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request: TaskRequest = {
      title: value.title.trim(),
      description: this.normalizeText(value.description),
      priority: value.priority,
      status: value.status,
      dueDate: value.dueDate || null,
      effortEstimateHours: this.normalizeHours(value.effortEstimateHours),
      projectId: Number(value.projectId),
      assigneeId: value.assigneeId || null
    };

    this.submitting.set(true);
    this.submitError.set(null);

    const request$ = this.isCreate()
      ? this.api.createTask(request)
      : this.api.updateTask(this.taskId(), request);

    request$.subscribe({
      next: (task) => {
        this.submitting.set(false);
        void this.router.navigate(['/tasks', task.id]);
      },
      error: (error: { message?: string }) => {
        this.submitError.set(error.message ?? 'Could not save task.');
        this.submitting.set(false);
      }
    });
  }

  private ensureAssigneeInProject(projectId: number, assigneeId: number | null): void {
    if (assigneeId === null) {
      return;
    }

    const isValid = this.projects()
      .find((project) => project.id === projectId)
      ?.members.some((member) => member.id === assigneeId);

    if (!isValid) {
      this.form.patchValue({ assigneeId: null });
    }
  }

  private normalizeText(value: string | null | undefined): string | null {
    const normalized = value?.trim();
    return normalized ? normalized : null;
  }

  private normalizeHours(value: number | string | null): number | null {
    if (value === null || value === '') {
      return null;
    }

    const numericValue = Number(value);
    return Number.isFinite(numericValue) ? numericValue : null;
  }
}
