import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';

import { TaskDetailStore } from './task-detail.store';
import type {
  AttachmentResponse,
  CommentResponse,
  LabelResponse,
  TaskDependencyResponse,
  TaskResponse,
  UserResponse
} from '../../core/models/api';

function createTask(overrides: Partial<TaskResponse> = {}): TaskResponse {
  return {
    id: 10,
    version: 1,
    title: 'Prepare launch plan',
    description: 'Coordinate rollout tasks',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    dueDate: '2026-03-31',
    effortEstimateHours: 8,
    project: { id: 100, name: 'Project Atlas' },
    assignee: { id: 200, name: 'Alicia Example' },
    ...overrides
  };
}

function createUser(overrides: Partial<UserResponse> = {}): UserResponse {
  return {
    id: 200,
    version: 1,
    username: 'alicia',
    email: 'alicia@example.com',
    displayName: 'Alicia Example',
    status: 'ACTIVE',
    team: { id: 1, name: 'Platform' },
    profile: {
      jobTitle: 'Architect',
      location: 'Sundsvall',
      phoneNumber: null,
      bio: null,
      avatarReference: null
    },
    memberProjects: [{ id: 100, name: 'Project Atlas' }],
    assignedTaskCount: 3,
    ...overrides
  };
}

function createApiMock() {
  const task = createTask();
  const labels: LabelResponse[] = [{ id: 1, version: 1, name: 'Blocked', colorReference: '#ff0000', taskCount: 1 }];
  const comments: CommentResponse[] = [{ id: 1, version: 1, content: 'Need legal sign-off', createdAt: '2026-03-22T10:00:00Z', author: { id: 200, name: 'Alicia Example' } }];
  const attachments: AttachmentResponse[] = [{ id: 1, version: 1, fileName: 'plan.pdf', mediaType: 'application/pdf', storageReference: 'storage://plan.pdf', uploadedAt: '2026-03-22T11:00:00Z', uploadedBy: { id: 200, name: 'Alicia Example' } }];
  const dependencies: TaskDependencyResponse[] = [{ id: 1, version: 1, predecessorTask: { id: 9, name: 'Confirm budget' }, successorTask: { id: 10, name: 'Prepare launch plan' }, createdAt: '2026-03-22T09:00:00Z' }];
  const allTasks: TaskResponse[] = [
    createTask(),
    createTask({ id: 9, title: 'Confirm budget', assignee: null }),
    createTask({ id: 11, title: 'Unrelated project task', project: { id: 101, name: 'Project Borealis' } })
  ];
  const users: UserResponse[] = [createUser(), createUser({ id: 201, username: 'sam', email: 'sam@example.com', displayName: 'Sam Example', memberProjects: [{ id: 101, name: 'Project Borealis' }] })];

  return {
    fetchTask: vi.fn(() => of(task)),
    fetchTaskLabels: vi.fn(() => of(labels)),
    fetchTaskComments: vi.fn(() => of(comments)),
    fetchTaskAttachments: vi.fn(() => of(attachments)),
    fetchTaskDependencies: vi.fn(() => of(dependencies)),
    fetchLabels: vi.fn(() => of(labels.concat({ id: 2, version: 1, name: 'Backend', colorReference: '#00ff00', taskCount: 0 }))),
    fetchUsers: vi.fn(() => of(users)),
    fetchTasks: vi.fn(() => of(allTasks)),
    addTaskLabel: vi.fn(() => of({ id: 2, version: 1, name: 'Backend', colorReference: '#00ff00', taskCount: 1 })),
    createLabel: vi.fn(() => of({ id: 3, version: 1, name: 'Urgent', colorReference: '#ffaa00', taskCount: 0 })),
    removeTaskLabel: vi.fn(() => of(void 0)),
    addTaskComment: vi.fn(() => of(comments[0])),
    addTaskAttachment: vi.fn(() => of(attachments[0])),
    addTaskDependency: vi.fn(() => of(dependencies[0])),
    removeTaskDependency: vi.fn(() => of(void 0))
  };
}

describe('TaskDetailStore', () => {
  it('loads task detail data and computes derived collections', async () => {
    const api = createApiMock();
    const store = new TaskDetailStore(api as any);

    await store.load(10);

    expect(api.fetchTask).toHaveBeenCalledWith(10);
    expect(store.loading()).toBe(false);
    expect(store.error()).toBeNull();
    expect(store.task()?.title).toBe('Prepare launch plan');
    expect(store.labels()).toHaveLength(1);
    expect(store.comments()).toHaveLength(1);
    expect(store.attachments()).toHaveLength(1);
    expect(store.dependencies()).toHaveLength(1);
    expect(store.commentUsers().map((user) => user.id)).toEqual([200]);
    expect(store.dependencyCandidates().map((task) => task.id)).toEqual([9]);
    expect(store.addableLabels().map((label) => label.id)).toEqual([2]);
  });

  it('reloads after a successful mutation', async () => {
    const api = createApiMock();
    const store = new TaskDetailStore(api as any);

    await store.load(10);
    const loadSpy = vi.spyOn(store, 'load');

    await store.attachExistingLabel(2);

    expect(api.addTaskLabel).toHaveBeenCalledWith(10, 2);
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(store.labelsSubmit.success()).toBe('Label updated.');
  });

  it('surfaces load failures as user-facing errors', async () => {
    const api = createApiMock();
    api.fetchTask = vi.fn(() => throwError(() => new Error('Load failed')));
    const store = new TaskDetailStore(api as any);

    await store.load(10);

    expect(store.loading()).toBe(false);
    expect(store.error()).toBe('Load failed');
    expect(store.task()).toBeNull();
  });
});
