import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { FormActionsComponent } from '../../shared/components/form-actions.component';
import { FormCardComponent } from '../../shared/components/form-card.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';
import { TaskDetailStore } from './task-detail.store';

@Component({
  selector: 'app-task-labels-panel',
  standalone: true,
  imports: [ReactiveFormsModule, FormActionsComponent, FormCardComponent, StatusMessageComponent],
  template: `
    <app-form-card
      title="Labels"
      description="Attach existing labels or create a new one and apply it directly to the task."
    >
      @if (store.labels().length) {
        <ul class="token-list">
          @for (label of store.labels(); track label.id) {
            <li class="token-item">
              <span>{{ label.name }}</span>
              <button
                type="button"
                class="inline-button"
                (click)="removeLabel(label.id)"
                [disabled]="store.labelsSubmit.submitting()"
              >
                Remove
              </button>
            </li>
          }
        </ul>
      } @else {
        <p class="muted-text">No labels are attached yet.</p>
      }

      <form class="entity-form compact-form" [formGroup]="attachForm" (ngSubmit)="submitExistingLabel()">
        <label>
          <span>Add existing label</span>
          <select formControlName="labelId">
            <option [ngValue]="null">Select a label</option>
            @for (label of store.addableLabels(); track label.id) {
              <option [ngValue]="label.id">{{ label.name }}</option>
            }
          </select>
        </label>

        <app-form-actions>
          <button type="submit" [disabled]="store.labelsSubmit.submitting() || !store.addableLabels().length">
            Attach label
          </button>
        </app-form-actions>
      </form>

      <form class="entity-form compact-form" [formGroup]="newLabelForm" (ngSubmit)="submitNewLabel()">
        <label>
          <span>New label name</span>
          <input formControlName="name" required />
        </label>

        <label>
          <span>Color reference</span>
          <input formControlName="colorReference" />
        </label>

        @if (store.labelsSubmit.error()) {
          <app-status-message title="Could not update labels" [message]="store.labelsSubmit.error()!" tone="error" />
        }

        @if (store.labelsSubmit.success()) {
          <app-status-message title="Labels updated" [message]="store.labelsSubmit.success()!" tone="success" />
        }

        <app-form-actions>
          <button type="submit" [disabled]="store.labelsSubmit.submitting() || newLabelForm.invalid">
            Create and attach
          </button>
        </app-form-actions>
      </form>
    </app-form-card>
  `
})
export class TaskLabelsPanelComponent {
  protected readonly store = inject(TaskDetailStore);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly attachForm = this.formBuilder.group({
    labelId: this.formBuilder.control<number | null>(null)
  });

  protected readonly newLabelForm = this.formBuilder.group({
    name: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(120)]),
    colorReference: this.formBuilder.control('')
  });

  protected readonly defaultLabelId = computed(() => this.store.addableLabels()[0]?.id ?? null);

  protected async submitExistingLabel(): Promise<void> {
    const selectedLabelId = this.attachForm.controls.labelId.getRawValue() ?? this.defaultLabelId();
    if (!selectedLabelId) {
      return;
    }

    await this.store.attachExistingLabel(selectedLabelId);
    this.attachForm.reset({ labelId: null });
  }

  protected async submitNewLabel(): Promise<void> {
    if (this.newLabelForm.invalid) {
      this.newLabelForm.markAllAsTouched();
      return;
    }

    const value = this.newLabelForm.getRawValue();
    await this.store.createAndAttachLabel({
      name: value.name.trim(),
      colorReference: value.colorReference?.trim() || null
    });
    this.newLabelForm.reset({ name: '', colorReference: '' });
  }

  protected async removeLabel(labelId: number): Promise<void> {
    await this.store.removeLabel(labelId);
  }
}
