import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { FormActionsComponent } from '../../shared/components/form-actions.component';
import { FormCardComponent } from '../../shared/components/form-card.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';
import { TaskDetailStore } from './task-detail.store';

@Component({
  selector: 'app-task-attachments-panel',
  standalone: true,
  imports: [ReactiveFormsModule, FormActionsComponent, FormCardComponent, StatusMessageComponent],
  template: `
    <app-form-card
      title="Attachments"
      description="Capture attachment metadata such as filename, media type, and storage reference."
    >
      @if (store.attachments().length) {
        <ul class="bullet-list linked-list">
          @for (attachment of store.attachments(); track attachment.id) {
            <li>
              <strong>{{ attachment.fileName }}</strong>
              <div class="table-subtext">{{ attachment.mediaType }} · uploaded by {{ attachment.uploadedBy.name }}</div>
              <div class="table-subtext">{{ attachment.storageReference }}</div>
            </li>
          }
        </ul>
      } @else {
        <p class="muted-text">No attachments are registered yet.</p>
      }

      <form class="entity-form compact-form" [formGroup]="form" (ngSubmit)="submitAttachment()">
        <label>
          <span>Filename</span>
          <input formControlName="fileName" required />
        </label>

        <label>
          <span>Media type</span>
          <input formControlName="mediaType" placeholder="application/pdf" required />
        </label>

        <label>
          <span>Storage reference</span>
          <input formControlName="storageReference" required />
        </label>

        <label>
          <span>Uploaded by</span>
          <select formControlName="uploadedById">
            <option [ngValue]="null">Select a user</option>
            @for (user of store.commentUsers(); track user.id) {
              <option [ngValue]="user.id">{{ user.displayName }}</option>
            }
          </select>
        </label>

        @if (store.attachmentsSubmit.error()) {
          <app-status-message title="Could not add attachment" [message]="store.attachmentsSubmit.error()!" tone="error" />
        }

        @if (store.attachmentsSubmit.success()) {
          <app-status-message title="Attachment added" [message]="store.attachmentsSubmit.success()!" tone="success" />
        }

        <app-form-actions>
          <button type="submit" [disabled]="store.attachmentsSubmit.submitting() || form.invalid">
            Add attachment
          </button>
        </app-form-actions>
      </form>
    </app-form-card>
  `
})
export class TaskAttachmentsPanelComponent {
  protected readonly store = inject(TaskDetailStore);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly form = this.formBuilder.group({
    fileName: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(255)]),
    mediaType: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(120)]),
    storageReference: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(500)]),
    uploadedById: this.formBuilder.control<number | null>(null)
  });

  protected readonly defaultUploaderId = computed(() => this.store.commentUsers()[0]?.id ?? null);

  protected async submitAttachment(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const uploadedById = value.uploadedById ?? this.defaultUploaderId();
    if (!uploadedById) {
      return;
    }

    await this.store.addAttachment({
      fileName: value.fileName.trim(),
      mediaType: value.mediaType.trim(),
      storageReference: value.storageReference.trim(),
      uploadedById
    });

    this.form.reset({ fileName: '', mediaType: '', storageReference: '', uploadedById: null });
  }
}
