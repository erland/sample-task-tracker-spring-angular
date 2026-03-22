import { computed, Injectable, signal } from '@angular/core';
import { firstValueFrom, forkJoin } from 'rxjs';

import { TaskTrackerApiService } from '../../core/api/task-tracker-api.service';
import {
  AttachmentRequest,
  AttachmentResponse,
  CommentRequest,
  CommentResponse,
  LabelRequest,
  LabelResponse,
  TaskDependencyRequest,
  TaskDependencyResponse,
  TaskResponse,
  UserResponse
} from '../../core/models/api';
import { createSubmitState } from '../../shared/form/submit-state';

@Injectable()
export class TaskDetailStore {
  private currentTaskId: number | null = null;
  private readonly loadNonce = signal(0);

  readonly task = signal<TaskResponse | null>(null);
  readonly labels = signal<LabelResponse[]>([]);
  readonly comments = signal<CommentResponse[]>([]);
  readonly attachments = signal<AttachmentResponse[]>([]);
  readonly dependencies = signal<TaskDependencyResponse[]>([]);
  readonly allLabels = signal<LabelResponse[]>([]);
  readonly users = signal<UserResponse[]>([]);
  readonly allTasks = signal<TaskResponse[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly labelsSubmit = createSubmitState();
  readonly commentsSubmit = createSubmitState();
  readonly attachmentsSubmit = createSubmitState();
  readonly dependenciesSubmit = createSubmitState();

  readonly commentUsers = computed(() => {
    const task = this.task();
    if (!task) {
      return [] as UserResponse[];
    }

    const projectTask = this.allTasks().find((candidate) => candidate.id === task.id);
    const projectId = projectTask?.project.id ?? task.project.id;
    const projectMembers = new Set(
      this.users()
        .filter((user) => user.memberProjects.some((project) => project.id === projectId) && user.status === 'ACTIVE')
        .map((user) => user.id)
    );

    return this.users().filter((user) => projectMembers.has(user.id));
  });

  readonly dependencyCandidates = computed(() => {
    const task = this.task();
    if (!task) {
      return [] as TaskResponse[];
    }

    return this.allTasks().filter(
      (candidate) => candidate.id !== task.id && candidate.project.id === task.project.id
    );
  });

  readonly addableLabels = computed(() =>
    this.allLabels().filter((label) => !this.labels().some((existing) => existing.id === label.id))
  );

  readonly hasLoadedData = computed(() => this.task() !== null && this.loadNonce() >= 0);

  constructor(private readonly api: TaskTrackerApiService) {}

  async load(taskId: number): Promise<void> {
    this.currentTaskId = taskId;
    this.loading.set(true);
    this.error.set(null);

    try {
      const result = await firstValueFrom(
        forkJoin({
          task: this.api.fetchTask(taskId),
          labels: this.api.fetchTaskLabels(taskId),
          comments: this.api.fetchTaskComments(taskId),
          attachments: this.api.fetchTaskAttachments(taskId),
          dependencies: this.api.fetchTaskDependencies(taskId),
          allLabels: this.api.fetchLabels(),
          users: this.api.fetchUsers(),
          allTasks: this.api.fetchTasks()
        })
      );

      this.task.set(result.task);
      this.labels.set(result.labels);
      this.comments.set(result.comments);
      this.attachments.set(result.attachments);
      this.dependencies.set(result.dependencies);
      this.allLabels.set(result.allLabels);
      this.users.set(result.users);
      this.allTasks.set(result.allTasks);
      this.loadNonce.update((value) => value + 1);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not load task detail.');
    } finally {
      this.loading.set(false);
    }
  }

  async reload(): Promise<void> {
    if (this.currentTaskId !== null) {
      await this.load(this.currentTaskId);
    }
  }

  async attachExistingLabel(labelId: number): Promise<void> {
    const task = this.requireTask();
    const result = await this.labelsSubmit.submit(async () => {
      await firstValueFrom(this.api.addTaskLabel(task.id, labelId));
      return true;
    }, 'Label updated.');

    if (result) {
      await this.reload();
    }
  }

  async createAndAttachLabel(request: LabelRequest): Promise<void> {
    const task = this.requireTask();
    const result = await this.labelsSubmit.submit(async () => {
      const created = await firstValueFrom(this.api.createLabel(request));
      await firstValueFrom(this.api.addTaskLabel(task.id, created.id));
      return true;
    }, 'Label created and attached.');

    if (result) {
      await this.reload();
    }
  }

  async removeLabel(labelId: number): Promise<void> {
    const task = this.requireTask();
    const result = await this.labelsSubmit.submit(async () => {
      await firstValueFrom(this.api.removeTaskLabel(task.id, labelId));
      return true;
    }, 'Label removed.');

    if (result) {
      await this.reload();
    }
  }

  async addComment(request: CommentRequest): Promise<void> {
    const task = this.requireTask();
    const result = await this.commentsSubmit.submit(async () => {
      await firstValueFrom(this.api.addTaskComment(task.id, request));
      return true;
    }, 'Comment added.');

    if (result) {
      await this.reload();
    }
  }

  async addAttachment(request: AttachmentRequest): Promise<void> {
    const task = this.requireTask();
    const result = await this.attachmentsSubmit.submit(async () => {
      await firstValueFrom(this.api.addTaskAttachment(task.id, request));
      return true;
    }, 'Attachment added.');

    if (result) {
      await this.reload();
    }
  }

  async addDependency(request: TaskDependencyRequest): Promise<void> {
    const task = this.requireTask();
    const result = await this.dependenciesSubmit.submit(async () => {
      await firstValueFrom(this.api.addTaskDependency(task.id, request));
      return true;
    }, 'Dependency added.');

    if (result) {
      await this.reload();
    }
  }

  async removeDependency(predecessorTaskId: number): Promise<void> {
    const task = this.requireTask();
    const result = await this.dependenciesSubmit.submit(async () => {
      await firstValueFrom(this.api.removeTaskDependency(task.id, predecessorTaskId));
      return true;
    }, 'Dependency removed.');

    if (result) {
      await this.reload();
    }
  }

  private requireTask(): TaskResponse {
    const task = this.task();
    if (!task) {
      throw new Error('Task detail is not loaded yet.');
    }
    return task;
  }
}
