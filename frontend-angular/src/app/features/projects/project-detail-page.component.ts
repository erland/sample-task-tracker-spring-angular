import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import { ProjectResponse } from '../../core/models/api';
import { BreadcrumbItem, BreadcrumbsComponent } from '../../shared/components/breadcrumbs.component';
import { EntityLinkListComponent } from '../../shared/components/entity-link-list.component';
import { LoadingStateComponent } from '../../shared/components/loading-state.component';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { StatusMessageComponent } from '../../shared/components/status-message.component';
import { formatDate } from '../../shared/utils/format';

@Component({
  selector: 'app-project-detail-page',
  standalone: true,
  imports: [
    RouterLink,
    BreadcrumbsComponent,
    EntityLinkListComponent,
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
          [title]="project()?.name ?? 'Project detail'"
          description="Inspect project ownership, detail record, members, and task relationships."
        />

        @if (project()) {
          <div class="page-header-actions-row">
            <a [routerLink]="['/projects', project()!.id, 'edit']" class="button-link">Edit project</a>
          </div>
        }

        @if (loading()) {
          <app-loading-state message="Loading project detail…" />
        }

        @if (errorMessage()) {
          <app-status-message title="Could not load project" [message]="errorMessage()!" tone="error" />
        }

        @if (!loading() && !errorMessage() && project()) {
          <div class="section-stack">
            <article class="card detail-card">
              <div class="card-heading-row">
                <div>
                  <h3>{{ project()!.name }}</h3>
                  <p class="muted-text">{{ project()!.projectKey }}</p>
                </div>
                <span class="pill">{{ project()!.status }}</span>
              </div>

              <p>{{ project()!.summary || 'No summary available yet.' }}</p>

              <dl class="definition-grid compact-definition-grid">
                <div>
                  <dt>Owning team</dt>
                  <dd>
                    <a [routerLink]="['/teams', project()!.team.id]" class="text-link">{{ project()!.team.name }}</a>
                  </dd>
                </div>
                <div>
                  <dt>Budget code</dt>
                  <dd>{{ project()!.details.budgetCode }}</dd>
                </div>
                <div>
                  <dt>Risk classification</dt>
                  <dd>{{ project()!.details.riskClassification }}</dd>
                </div>
                <div>
                  <dt>Target date</dt>
                  <dd>{{ formatDate(project()!.details.targetDate) }}</dd>
                </div>
              </dl>

              <div class="stack-block">
                <h4>Business goal</h4>
                <p>{{ project()!.details.businessGoal }}</p>
              </div>

              <div class="stack-block">
                <h4>Notes</h4>
                <p>{{ project()!.details.notes || 'No notes recorded.' }}</p>
              </div>
            </article>

            <div class="two-column-grid">
              <article class="card">
                <h3>Project members</h3>
                <app-entity-link-list
                  [items]="project()!.members"
                  [to]="userLink"
                  emptyLabel="No project members yet."
                />
              </article>

              <article class="card">
                <h3>Tasks</h3>
                @if (project()!.tasks.length) {
                  <ul class="bullet-list linked-list">
                    @for (task of project()!.tasks; track task.id) {
                      <li>
                        <a [routerLink]="['/tasks', task.id]" class="text-link">{{ task.title }}</a>
                        <span class="list-inline-meta">{{ task.status }} · {{ task.priority }}</span>
                      </li>
                    }
                  </ul>
                } @else {
                  <p class="muted-text">No tasks have been added yet.</p>
                }
              </article>
            </div>
          </div>
        }
      }
    </section>
  `
})
export class ProjectDetailPageComponent implements OnInit {
  private readonly api = inject(TaskTrackerApiService);
  private readonly route = inject(ActivatedRoute);

  protected readonly project = signal<ProjectResponse | null>(null);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly projectId = signal(Number(this.route.snapshot.paramMap.get('id')));
  protected readonly invalidId = computed(() => Number.isNaN(this.projectId()));
  protected readonly formatDate = formatDate;
  protected readonly userLink = (user: { id: number }) => `/users/${user.id}`;

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => [
    { label: 'Projects', to: '/projects' },
    { label: this.project()?.name ?? 'Project detail' }
  ]);

  ngOnInit(): void {
    if (this.invalidId()) {
      this.loading.set(false);
      return;
    }

    this.api.fetchProject(this.projectId()).subscribe({
      next: (project) => {
        this.project.set(project);
        this.loading.set(false);
      },
      error: (error: { message?: string }) => {
        this.errorMessage.set(error.message ?? 'Could not load project detail.');
        this.loading.set(false);
      }
    });
  }
}
