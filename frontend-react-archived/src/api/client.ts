export type { HealthResponse } from '../types/api'

import { deleteJson, getJson, postJson, putJson } from './http'
import type {
  AttachmentRequest,
  AttachmentResponse,
  CommentRequest,
  CommentResponse,
  HealthResponse,
  LabelRequest,
  LabelResponse,
  ProjectRequest,
  ProjectResponse,
  TaskDependencyRequest,
  TaskDependencyResponse,
  TaskRequest,
  TaskResponse,
  TeamRequest,
  TeamResponse,
  UserRequest,
  UserResponse,
} from '../types/api'

export function fetchHealth(): Promise<HealthResponse> {
  return getJson<HealthResponse>('/health')
}

export function fetchTeams(): Promise<TeamResponse[]> {
  return getJson<TeamResponse[]>('/teams')
}

export function fetchTeam(id: number): Promise<TeamResponse> {
  return getJson<TeamResponse>(`/teams/${id}`)
}

export function createTeam(request: TeamRequest): Promise<TeamResponse> {
  return postJson<TeamResponse, TeamRequest>('/teams', request)
}

export function updateTeam(id: number, request: TeamRequest): Promise<TeamResponse> {
  return putJson<TeamResponse, TeamRequest>(`/teams/${id}`, request)
}

export function fetchUsers(): Promise<UserResponse[]> {
  return getJson<UserResponse[]>('/users')
}

export function fetchUser(id: number): Promise<UserResponse> {
  return getJson<UserResponse>(`/users/${id}`)
}

export function createUser(request: UserRequest): Promise<UserResponse> {
  return postJson<UserResponse, UserRequest>('/users', request)
}

export function updateUser(id: number, request: UserRequest): Promise<UserResponse> {
  return putJson<UserResponse, UserRequest>(`/users/${id}`, request)
}

export function fetchProjects(): Promise<ProjectResponse[]> {
  return getJson<ProjectResponse[]>('/projects')
}

export function fetchProject(id: number): Promise<ProjectResponse> {
  return getJson<ProjectResponse>(`/projects/${id}`)
}

export function createProject(request: ProjectRequest): Promise<ProjectResponse> {
  return postJson<ProjectResponse, ProjectRequest>('/projects', request)
}

export function updateProject(id: number, request: ProjectRequest): Promise<ProjectResponse> {
  return putJson<ProjectResponse, ProjectRequest>(`/projects/${id}`, request)
}

export function fetchTasks(projectId?: number): Promise<TaskResponse[]> {
  const search = projectId ? `?projectId=${projectId}` : ''
  return getJson<TaskResponse[]>(`/tasks${search}`)
}

export function fetchTask(id: number): Promise<TaskResponse> {
  return getJson<TaskResponse>(`/tasks/${id}`)
}

export function createTask(request: TaskRequest): Promise<TaskResponse> {
  return postJson<TaskResponse, TaskRequest>('/tasks', request)
}

export function updateTask(id: number, request: TaskRequest): Promise<TaskResponse> {
  return putJson<TaskResponse, TaskRequest>(`/tasks/${id}`, request)
}

export function fetchLabels(): Promise<LabelResponse[]> {
  return getJson<LabelResponse[]>('/labels')
}

export function createLabel(request: LabelRequest): Promise<LabelResponse> {
  return postJson<LabelResponse, LabelRequest>('/labels', request)
}

export function fetchTaskLabels(taskId: number): Promise<LabelResponse[]> {
  return getJson<LabelResponse[]>(`/tasks/${taskId}/labels`)
}

export function addTaskLabel(taskId: number, labelId: number): Promise<LabelResponse> {
  return postJson<LabelResponse, Record<string, never>>(`/tasks/${taskId}/labels/${labelId}`, {})
}

export function removeTaskLabel(taskId: number, labelId: number): Promise<void> {
  return deleteJson(`/tasks/${taskId}/labels/${labelId}`)
}

export function fetchTaskComments(taskId: number): Promise<CommentResponse[]> {
  return getJson<CommentResponse[]>(`/tasks/${taskId}/comments`)
}

export function addTaskComment(taskId: number, request: CommentRequest): Promise<CommentResponse> {
  return postJson<CommentResponse, CommentRequest>(`/tasks/${taskId}/comments`, request)
}

export function fetchTaskAttachments(taskId: number): Promise<AttachmentResponse[]> {
  return getJson<AttachmentResponse[]>(`/tasks/${taskId}/attachments`)
}

export function addTaskAttachment(taskId: number, request: AttachmentRequest): Promise<AttachmentResponse> {
  return postJson<AttachmentResponse, AttachmentRequest>(`/tasks/${taskId}/attachments`, request)
}

export function fetchTaskDependencies(taskId: number): Promise<TaskDependencyResponse[]> {
  return getJson<TaskDependencyResponse[]>(`/tasks/${taskId}/dependencies`)
}

export function addTaskDependency(taskId: number, request: TaskDependencyRequest): Promise<TaskDependencyResponse> {
  return postJson<TaskDependencyResponse, TaskDependencyRequest>(`/tasks/${taskId}/dependencies`, request)
}

export function removeTaskDependency(taskId: number, predecessorTaskId: number): Promise<void> {
  return deleteJson(`/tasks/${taskId}/dependencies/${predecessorTaskId}`)
}
