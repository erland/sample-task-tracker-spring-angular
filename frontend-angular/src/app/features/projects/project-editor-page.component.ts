import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { ProjectRequest, ProjectResponse, TeamResponse, UserResponse } from '../../core/models/api';
import { BreadcrumbItem, BreadcrumbsComponent } from '../../shared/components/breadcrumbs.component';
import { FormActionsComponent } from '../../shared/components/form-actions.component';
import { FormCardComponent } from '../../shared/components/form-card.component';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

const PROJECT_STATUSES = ['DISCOVERY', 'PLANNED', 'ACTIVE', 'AT_RISK', 'COMPLETED', 'ARCHIVED'] as const;
const RISK_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;

@Component({
  selector: 'app-project-editor-page',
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
        <app-status-message title="Invalid project" message="The selected project id is not valid." tone="error" />
      } @else {
        <app-breadcrumbs [items]="breadcrumbs()" />
        <app-page-header
          [title]="isCreate() ? 'Create project' : 'Edit ' + (project()?.name ?? 'project')"
          description="Manage project ownership, members, and baseline detail records."
        />

        @if (loading()) {
          <app-loading-state message="Loading project editor…" />
        }

        @if (loadError()) {
          <app-status-message title="Could not load project editor" [message]="loadError()!" tone="error" />
        }

        @if (!loading() && !loadError()) {
          <app-form-card title="Project details" description="Project members must belong to the owning team.">
            <form class="entity-form" [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="two-column-grid form-grid">
                <label>
                  <span>Name</span>
                  <input formControlName="name" required />
                </label>

                <label>
                  <span>Project key</span>
                  <input formControlName="projectKey" required />
                </label>

                <label>
                  <span>Status</span>
                  <select formControlName="status">
                    @for (status of projectStatuses; track status) {
                      <option [value]="status">{{ status }}</option>
                    }
                  </select>
                </label>

                <label>
                  <span>Owning team</span>
                  <select formControlName="teamId" (change)="onTeamChanged($event)">
                    @for (team of teams(); track team.id) {
                      <option [value]="team.id">{{ team.name }}</option>
                    }
                  </select>
                </label>

                <label class="full-width-field">
                  <span>Summary</span>
                  <textarea formControlName="summary" rows="4"></textarea>
                </label>

                <label>
                  <span>Business goal</span>
                  <input formControlName="businessGoal" required />
                </label>

                <label>
                  <span>Budget code</span>
                  <input formControlName="budgetCode" required />
                </label>

                <label>
                  <span>Risk classification</span>
                  <select formControlName="riskClassification">
                    @for (level of riskLevels; track level) {
                      <option [value]="level">{{ level }}</option>
                    }
                  </select>
                </label>

                <label>
                  <span>Target date</span>
                  <input type="date" formControlName="targetDate" />
                </label>

                <label class="full-width-field">
                  <span>Notes</span>
                  <textarea formControlName="notes" rows="4"></textarea>
                </label>
              </div>

              <div class="stack-block">
                <h4>Project members</h4>
                @if (memberOptions().length) {
                  <div class="checkbox-grid">
                    @for (member of memberOptions(); track member.id) {
                      <label class="checkbox-row">
                        <input
                          type="checkbox"
                          [checked]="selectedMemberIds().includes(member.id)"
                          (change)="toggleMember(member.id)"
                        />
                        <span>{{ member.displayName }}</span>
                      </label>
                    }
                  </div>
                } @else {
                  <p class="muted-text">No users are available in the selected team yet.</p>
                }
              </div>

              @if (submitError()) {
                <app-status-message title="Could not save project" [message]="submitError()!" tone="error" />
              }

              <app-form-actions>
                <button type="submit" [disabled]="submitting() || form.invalid || !teams().length">
                  {{ submitting() ? 'Saving…' : isCreate() ? 'Create project' : 'Save project' }}
                </button>
              </app-form-actions>
            </form>
          </app-form-card>
        }
      }
    </section>
  `
})
export class ProjectEditorPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly projectStatuses = PROJECT_STATUSES;
  protected readonly riskLevels = RISK_LEVELS;
  protected readonly teams = signal<TeamResponse[]>([]);
  protected readonly users = signal<UserResponse[]>([]);
  protected readonly project = signal<ProjectResponse | null>(null);
  protected readonly selectedMemberIds = signal<number[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly submitError = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly idParam = signal(this.route.snapshot.paramMap.get('id'));
  protected readonly isCreate = computed(() => this.idParam() === 'new');
  protected readonly projectId = computed(() => Number(this.idParam()));
  protected readonly invalidId = computed(() => !this.isCreate() && Number.isNaN(this.projectId()));
  protected readonly memberOptions = computed(() => {
    const teamId = Number(this.form.controls.teamId.value);
    return this.users().filter((user) => user.team.id === teamId);
  });

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Projects', to: '/projects' },
    { label: this.isCreate() ? 'Create project' : `Edit ${this.project()?.name ?? 'project'}` }
  ]);

  protected readonly form = this.formBuilder.nonNullable.group({
    projectKey: ['', Validators.required],
    name: ['', Validators.required],
    summary: [''],
    status: ['PLANNED', Validators.required],
    teamId: [0, Validators.required],
    businessGoal: ['', Validators.required],
    budgetCode: ['', Validators.required],
    riskClassification: ['MEDIUM', Validators.required],
    targetDate: [''],
    notes: ['']
  });

  ngOnInit(): void {
    if (this.invalidId()) {
      this.loading.set(false);
      return;
    }

    forkJoin({
      teams: this.api.fetchTeams(),
      users: this.api.fetchUsers(),
      project: this.isCreate() ? of(null) : this.api.fetchProject(this.projectId())
    }).subscribe({
      next: ({ teams, users, project }) => {
        this.teams.set(teams);
        this.users.set(users);

        if (this.isCreate()) {
          const defaultTeamId = teams[0]?.id ?? 0;
          this.form.reset({
            projectKey: '',
            name: '',
            summary: '',
            status: 'PLANNED',
            teamId: defaultTeamId,
            businessGoal: '',
            budgetCode: '',
            riskClassification: 'MEDIUM',
            targetDate: '',
            notes: ''
          });
          this.selectedMemberIds.set([]);
        } else {
          const existingProject = project as ProjectResponse;
          this.project.set(existingProject);
          this.selectedMemberIds.set(existingProject.members.map((member) => member.id));
          this.form.reset({
            projectKey: existingProject.projectKey,
            name: existingProject.name,
            summary: existingProject.summary ?? '',
            status: existingProject.status,
            teamId: existingProject.team.id,
            businessGoal: existingProject.details.businessGoal,
            budgetCode: existingProject.details.budgetCode,
            riskClassification: existingProject.details.riskClassification,
            targetDate: existingProject.details.targetDate ?? '',
            notes: existingProject.details.notes ?? ''
          });
        }

        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.loadError.set(error.message ?? 'Could not load project editor.');
        this.loading.set(false);
      }
    });
  }

  protected onTeamChanged(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    this.form.controls.teamId.setValue(value);
    const allowedMemberIds = new Set(this.users().filter((user) => user.team.id === value).map((user) => user.id));
    this.selectedMemberIds.set(this.selectedMemberIds().filter((memberId) => allowedMemberIds.has(memberId)));
  }

  protected toggleMember(memberId: number): void {
    this.selectedMemberIds.update((current) =>
      current.includes(memberId) ? current.filter((id) => id !== memberId) : [...current, memberId]
    );
  }

  protected onSubmit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const request: ProjectRequest = {
      projectKey: value.projectKey,
      name: value.name,
      summary: this.trimToNull(value.summary),
      status: value.status,
      teamId: Number(value.teamId),
      memberIds: this.selectedMemberIds(),
      details: {
        businessGoal: value.businessGoal.trim(),
        budgetCode: value.budgetCode.trim(),
        riskClassification: value.riskClassification,
        targetDate: this.trimToNull(value.targetDate),
        notes: this.trimToNull(value.notes)
      }
    };

    this.submitting.set(true);
    this.submitError.set(null);

    const request$ = this.isCreate()
      ? this.api.createProject(request)
      : this.api.updateProject(this.projectId(), request);

    request$.subscribe({
      next: (project) => {
        this.submitting.set(false);
        void this.router.navigate(['/projects', project.id]);
      },
      error: (error: { message?: string }) => {
        this.submitError.set(error.message ?? 'Could not save project.');
        this.submitting.set(false);
      }
    });
  }

  private trimToNull(value: string | null | undefined): string | null {
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
  }
}
