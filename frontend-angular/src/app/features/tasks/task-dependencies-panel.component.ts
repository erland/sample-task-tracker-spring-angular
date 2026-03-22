import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { FormActionsComponent } from '../../shared/components/form-actions.component';
import { FormCardComponent } from '../../shared/components/form-card.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';
import { formatDate } from '../../shared/utils/format';
import { TaskDetailStore } from './task-detail.store';

@Component({
  selector: 'app-task-dependencies-panel',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FormActionsComponent, FormCardComponent, StatusMessageComponent],
  template: `
    <app-form-card
      title="Dependencies"
      description="Create or remove predecessor relationships within the same project."
    >
      @if (store.dependencies().length) {
        <ul class="bullet-list linked-list">
          @for (dependency of store.dependencies(); track dependency.id) {
            <li class="action-list-row">
              <div>
                <a [routerLink]="['/tasks', dependency.predecessorTask.id]" class="text-link">
                  {{ dependency.predecessorTask.name }}
                </a>
                <div class="table-subtext">Added {{ formatDate(dependency.createdAt) }}</div>
              </div>
              <button
                type="button"
                class="inline-button"
                (click)="removeDependency(dependency.predecessorTask.id)"
                [disabled]="store.dependenciesSubmit.submitting()"
              >
                Remove
              </button>
            </li>
          }
        </ul>
      } @else {
        <p class="muted-text">This task has no predecessors yet.</p>
      }

      <form class="entity-form compact-form" [formGroup]="form" (ngSubmit)="submitDependency()">
        <label>
          <span>Add predecessor</span>
          <select formControlName="predecessorTaskId">
            <option [ngValue]="null">Select a task</option>
            @for (task of store.dependencyCandidates(); track task.id) {
              <option [ngValue]="task.id">{{ task.title }}</option>
            }
          </select>
        </label>

        @if (store.dependenciesSubmit.error()) {
          <app-status-message
            title="Could not update dependencies"
            [message]="store.dependenciesSubmit.error()!"
            tone="error"
          />
        }

        @if (store.dependenciesSubmit.success()) {
          <app-status-message
            title="Dependencies updated"
            [message]="store.dependenciesSubmit.success()!"
            tone="success"
          />
        }

        <app-form-actions>
          <button type="submit" [disabled]="store.dependenciesSubmit.submitting() || !store.dependencyCandidates().length">
            Add dependency
          </button>
        </app-form-actions>
      </form>
    </app-form-card>
  `
})
export class TaskDependenciesPanelComponent {
  protected readonly store = inject(TaskDetailStore);
  private readonly formBuilder = inject(FormBuilder);
  protected readonly formatDate = formatDate;

  protected readonly form = this.formBuilder.group({
    predecessorTaskId: this.formBuilder.control<number | null>(null)
  });

  protected readonly defaultDependencyId = computed(() => this.store.dependencyCandidates()[0]?.id ?? null);

  protected async submitDependency(): Promise<void> {
    const predecessorTaskId = this.form.controls.predecessorTaskId.getRawValue() ?? this.defaultDependencyId();
    if (!predecessorTaskId) {
      return;
    }

    await this.store.addDependency({ predecessorTaskId });
    this.form.reset({ predecessorTaskId: null });
  }

  protected async removeDependency(predecessorTaskId: number): Promise<void> {
    await this.store.removeDependency(predecessorTaskId);
  }
}
