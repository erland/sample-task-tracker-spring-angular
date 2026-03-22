import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { FormActionsComponent } from '../../shared/components/form-actions.component';
import { FormCardComponent } from '../../shared/components/form-card.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';
import { formatDate } from '../../shared/utils/format';
import { TaskDetailStore } from './task-detail.store';

@Component({
  selector: 'app-task-comments-panel',
  standalone: true,
  imports: [ReactiveFormsModule, FormActionsComponent, FormCardComponent, StatusMessageComponent],
  template: `
    <app-form-card
      title="Comments"
      description="Add commentary from a user that belongs to the project team."
    >
      @if (store.comments().length) {
        <ul class="timeline-list">
          @for (comment of store.comments(); track comment.id) {
            <li>
              <div class="card-heading-row">
                <strong>{{ comment.author.name }}</strong>
                <span class="table-subtext">{{ formatDate(comment.createdAt) }}</span>
              </div>
              <p>{{ comment.content }}</p>
            </li>
          }
        </ul>
      } @else {
        <p class="muted-text">No comments have been added yet.</p>
      }

      <form class="entity-form compact-form" [formGroup]="form" (ngSubmit)="submitComment()">
        <label>
          <span>Author</span>
          <select formControlName="authorId">
            <option [ngValue]="null">Select a user</option>
            @for (user of store.commentUsers(); track user.id) {
              <option [ngValue]="user.id">{{ user.displayName }}</option>
            }
          </select>
        </label>

        <label>
          <span>Comment</span>
          <textarea formControlName="content" rows="4" required></textarea>
        </label>

        @if (store.commentsSubmit.error()) {
          <app-status-message title="Could not add comment" [message]="store.commentsSubmit.error()!" tone="error" />
        }

        @if (store.commentsSubmit.success()) {
          <app-status-message title="Comment added" [message]="store.commentsSubmit.success()!" tone="success" />
        }

        <app-form-actions>
          <button type="submit" [disabled]="store.commentsSubmit.submitting() || form.invalid">Add comment</button>
        </app-form-actions>
      </form>
    </app-form-card>
  `
})
export class TaskCommentsPanelComponent {
  protected readonly store = inject(TaskDetailStore);
  private readonly formBuilder = inject(FormBuilder);
  protected readonly formatDate = formatDate;

  protected readonly form = this.formBuilder.group({
    authorId: this.formBuilder.control<number | null>(null),
    content: this.formBuilder.nonNullable.control('', [Validators.required, Validators.maxLength(4000)])
  });

  protected readonly defaultAuthorId = computed(() => this.store.commentUsers()[0]?.id ?? null);

  protected async submitComment(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const authorId = value.authorId ?? this.defaultAuthorId();
    const content = value.content.trim();
    if (!authorId || !content) {
      return;
    }

    await this.store.addComment({ authorId, content });
    this.form.reset({ authorId: null, content: '' });
  }
}
