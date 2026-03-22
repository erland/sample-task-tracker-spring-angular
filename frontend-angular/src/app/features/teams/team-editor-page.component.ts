import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { TeamRequest, TeamResponse } from '../../core/models/api';
import { BreadcrumbItem, BreadcrumbsComponent } from '../../shared/components/breadcrumbs.component';
import { FormActionsComponent } from '../../shared/components/form-actions.component';
import { FormCardComponent } from '../../shared/components/form-card.component';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

const TEAM_TYPES = ['PLATFORM', 'PRODUCT', 'ENABLING', 'OPERATIONS'] as const;

@Component({
  selector: 'app-team-editor-page',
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
        <app-status-message title="Invalid team" message="The selected team id is not valid." tone="error" />
      } @else {
        <app-breadcrumbs [items]="breadcrumbs()" />
        <app-page-header
          [title]="isCreate() ? 'Create team' : 'Edit ' + (team()?.name ?? 'team')"
          description="Add or update baseline team data before working with users and projects."
        />

        @if (!isCreate() && loading()) {
          <app-loading-state message="Loading team…" />
        }

        @if (loadError()) {
          <app-status-message title="Could not load team" [message]="loadError()!" tone="error" />
        }

        @if ((isCreate() || team()) && !loadError()) {
          <app-form-card
            title="Team details"
            description="This form edits the baseline team record used across the sample application."
          >
            <form class="entity-form" [formGroup]="form" (ngSubmit)="onSubmit()">
              <label>
                <span>Name</span>
                <input formControlName="name" required />
              </label>

              <label>
                <span>Code</span>
                <input formControlName="code" required />
              </label>

              <label>
                <span>Type</span>
                <select formControlName="type">
                  @for (type of teamTypes; track type) {
                    <option [value]="type">{{ type }}</option>
                  }
                </select>
              </label>

              <label>
                <span>Description</span>
                <textarea formControlName="description" rows="5"></textarea>
              </label>

              @if (submitError()) {
                <app-status-message title="Could not save team" [message]="submitError()!" tone="error" />
              }

              <app-form-actions>
                <button type="submit" [disabled]="submitting() || form.invalid">
                  {{ submitting() ? 'Saving…' : isCreate() ? 'Create team' : 'Save team' }}
                </button>
              </app-form-actions>
            </form>
          </app-form-card>
        }
      }
    </section>
  `
})
export class TeamEditorPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly teamTypes = TEAM_TYPES;
  protected readonly team = signal<TeamResponse | null>(null);
  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly submitError = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly idParam = signal(this.route.snapshot.paramMap.get('id'));
  protected readonly isCreate = computed(() => this.idParam() === 'new');
  protected readonly teamId = computed(() => Number(this.idParam()));
  protected readonly invalidId = computed(() => !this.isCreate() && Number.isNaN(this.teamId()));

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Teams', to: '/teams' },
    { label: this.isCreate() ? 'Create team' : `Edit ${this.team()?.name ?? 'team'}` }
  ]);

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', Validators.required],
    code: ['', Validators.required],
    description: [''],
    type: ['PRODUCT', Validators.required]
  });

  ngOnInit(): void {
    if (this.invalidId()) {
      return;
    }

    if (this.isCreate()) {
      this.form.reset({
        name: '',
        code: '',
        description: '',
        type: 'PRODUCT'
      });
      return;
    }

    this.loading.set(true);
    this.api.fetchTeam(this.teamId()).subscribe({
      next: (team) => {
        this.team.set(team);
        this.form.reset({
          name: team.name,
          code: team.code,
          description: team.description ?? '',
          type: team.type
        });
        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.loadError.set(error.message ?? 'Could not load team.');
        this.loading.set(false);
      }
    });
  }

  protected onSubmit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request: TeamRequest = {
      name: value.name,
      code: value.code,
      type: value.type,
      description: value.description.trim() ? value.description.trim() : null
    };

    this.submitting.set(true);
    this.submitError.set(null);

    const request$ = this.isCreate()
      ? this.api.createTeam(request)
      : this.api.updateTeam(this.teamId(), request);

    request$.subscribe({
      next: (team) => {
        this.submitting.set(false);
        void this.router.navigate(['/teams', team.id]);
      },
      error: (error: { message?: string }) => {
        this.submitError.set(error.message ?? 'Could not save team.');
        this.submitting.set(false);
      }
    });
  }
}
