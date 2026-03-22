import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { TeamResponse, UserProfileDto, UserRequest, UserResponse } from '../../core/models/api';
import { BreadcrumbItem, BreadcrumbsComponent } from '../../shared/components/breadcrumbs.component';
import { FormActionsComponent } from '../../shared/components/form-actions.component';
import { FormCardComponent } from '../../shared/components/form-card.component';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';

const USER_STATUSES = ['ACTIVE', 'INVITED', 'SUSPENDED'] as const;

@Component({
  selector: 'app-user-editor-page',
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
        <app-status-message title="Invalid user" message="The selected user id is not valid." tone="error" />
      } @else {
        <app-breadcrumbs [items]="breadcrumbs()" />
        <app-page-header
          [title]="isCreate() ? 'Create user' : 'Edit ' + (user()?.displayName ?? 'user')"
          description="Manage baseline user records, team ownership, and profile data."
        />

        @if (loading()) {
          <app-loading-state message="Loading editor data…" />
        }

        @if (loadError()) {
          <app-status-message title="Could not load editor data" [message]="loadError()!" tone="error" />
        }

        @if (!loading() && !loadError() && teams().length) {
          <app-form-card
            title="User details"
            description="Users must belong to a team before they can be assigned to projects and tasks."
          >
            <form class="entity-form" [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="two-column-grid form-grid">
                <label>
                  <span>Display name</span>
                  <input formControlName="displayName" required />
                </label>
                <label>
                  <span>Username</span>
                  <input formControlName="username" required />
                </label>
                <label>
                  <span>Email</span>
                  <input type="email" formControlName="email" required />
                </label>
                <label>
                  <span>Status</span>
                  <select formControlName="status">
                    @for (status of userStatuses; track status) {
                      <option [value]="status">{{ status }}</option>
                    }
                  </select>
                </label>
                <label>
                  <span>Team</span>
                  <select formControlName="teamId">
                    @for (team of teams(); track team.id) {
                      <option [value]="team.id">{{ team.name }}</option>
                    }
                  </select>
                </label>
                <label [formGroup]="profileGroup">
                  <span>Job title</span>
                  <input formControlName="jobTitle" />
                </label>
                <label [formGroup]="profileGroup">
                  <span>Location</span>
                  <input formControlName="location" />
                </label>
                <label [formGroup]="profileGroup">
                  <span>Phone number</span>
                  <input formControlName="phoneNumber" />
                </label>
                <label class="full-width-field" [formGroup]="profileGroup">
                  <span>Avatar reference</span>
                  <input formControlName="avatarReference" />
                </label>
                <label class="full-width-field" [formGroup]="profileGroup">
                  <span>Biography</span>
                  <textarea formControlName="bio" rows="5"></textarea>
                </label>
              </div>

              @if (submitError()) {
                <app-status-message title="Could not save user" [message]="submitError()!" tone="error" />
              }

              <app-form-actions>
                <button type="submit" [disabled]="submitting() || form.invalid">
                  {{ submitting() ? 'Saving…' : isCreate() ? 'Create user' : 'Save user' }}
                </button>
              </app-form-actions>
            </form>
          </app-form-card>
        } @else if (!loading() && !loadError() && !teams().length) {
          <app-status-message
            title="No teams available"
            message="Create a team first so the user can be assigned to a home team."
            tone="error"
          />
        }
      }
    </section>
  `
})
export class UserEditorPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);

  protected readonly userStatuses = USER_STATUSES;
  protected readonly teams = signal<TeamResponse[]>([]);
  protected readonly user = signal<UserResponse | null>(null);
  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly submitError = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly idParam = signal(this.route.snapshot.paramMap.get('id'));
  protected readonly isCreate = computed(() => this.idParam() === 'new');
  protected readonly userId = computed(() => Number(this.idParam()));
  protected readonly invalidId = computed(() => !this.isCreate() && Number.isNaN(this.userId()));

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Users', to: '/users' },
    { label: this.isCreate() ? 'Create user' : `Edit ${this.user()?.displayName ?? 'user'}` }
  ]);

  protected readonly form = this.formBuilder.nonNullable.group({
    displayName: ['', Validators.required],
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    status: ['ACTIVE', Validators.required],
    teamId: [0, [Validators.required, Validators.min(1)]],
    profile: this.formBuilder.nonNullable.group({
      jobTitle: [''],
      location: [''],
      phoneNumber: [''],
      bio: [''],
      avatarReference: ['']
    })
  });

  protected get profileGroup() {
    return this.form.controls.profile;
  }

  ngOnInit(): void {
    if (this.invalidId()) {
      return;
    }

    this.loading.set(true);

    if (this.isCreate()) {
      forkJoin({ teams: this.api.fetchTeams() }).subscribe({
        next: (result) => {
          this.teams.set(result.teams);
          this.user.set(null);

          const defaultTeamId = result.teams[0]?.id ?? 0;
          this.form.reset({
            displayName: '',
            username: '',
            email: '',
            status: 'ACTIVE',
            teamId: defaultTeamId,
            profile: {
              jobTitle: '',
              location: '',
              phoneNumber: '',
              bio: '',
              avatarReference: ''
            }
          });

          this.loading.set(false);
        },
        error: (error: { message?: string }) => {
          this.loadError.set(error.message ?? 'Could not load editor data.');
          this.loading.set(false);
        }
      });

      return;
    }

    forkJoin({ teams: this.api.fetchTeams(), user: this.api.fetchUser(this.userId()) }).subscribe({
      next: (result) => {
        this.teams.set(result.teams);
        const existingUser = result.user;
        this.user.set(existingUser);

        this.form.reset({
          displayName: existingUser.displayName,
          username: existingUser.username,
          email: existingUser.email,
          status: existingUser.status,
          teamId: existingUser.team.id,
          profile: {
            jobTitle: existingUser.profile.jobTitle ?? '',
            location: existingUser.profile.location ?? '',
            phoneNumber: existingUser.profile.phoneNumber ?? '',
            bio: existingUser.profile.bio ?? '',
            avatarReference: existingUser.profile.avatarReference ?? ''
          }
        });

        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.loadError.set(error.message ?? 'Could not load editor data.');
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
    const request: UserRequest = {
      displayName: value.displayName,
      username: value.username,
      email: value.email,
      status: value.status,
      teamId: Number(value.teamId),
      profile: this.normalizeProfile(value.profile)
    };

    this.submitting.set(true);
    this.submitError.set(null);

    const request$ = this.isCreate()
      ? this.api.createUser(request)
      : this.api.updateUser(this.userId(), request);

    request$.subscribe({
      next: (user) => {
        this.submitting.set(false);
        void this.router.navigate(['/users', user.id]);
      },
      error: (error: { message?: string }) => {
        this.submitError.set(error.message ?? 'Could not save user.');
        this.submitting.set(false);
      }
    });
  }

  private normalizeProfile(profile: {
    jobTitle: string;
    location: string;
    phoneNumber: string;
    bio: string;
    avatarReference: string;
  }): UserProfileDto {
    return {
      jobTitle: this.trimToNull(profile.jobTitle),
      location: this.trimToNull(profile.location),
      phoneNumber: this.trimToNull(profile.phoneNumber),
      bio: this.trimToNull(profile.bio),
      avatarReference: this.trimToNull(profile.avatarReference)
    };
  }

  private trimToNull(value: string | null | undefined): string | null {
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
  }
}
