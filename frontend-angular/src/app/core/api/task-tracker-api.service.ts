import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

import {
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
  UserResponse
} from '../models/api';
import { API_BASE_URL } from './api-config';
import { toApiError } from './http-error';

@Injectable({ providedIn: 'root' })
export class TaskTrackerApiService {
  constructor(
    private readonly http: HttpClient,
    @Inject(API_BASE_URL) private readonly apiBaseUrl: string
  ) {}

  fetchHealth(): Observable<HealthResponse> {
    return this.get<HealthResponse>('/health');
  }

  fetchTeams(): Observable<TeamResponse[]> {
    return this.get<TeamResponse[]>('/teams');
  }

  fetchTeam(id: number): Observable<TeamResponse> {
    return this.get<TeamResponse>(`/teams/${id}`);
  }

  createTeam(request: TeamRequest): Observable<TeamResponse> {
    return this.post<TeamResponse, TeamRequest>('/teams', request);
  }

  updateTeam(id: number, request: TeamRequest): Observable<TeamResponse> {
    return this.put<TeamResponse, TeamRequest>(`/teams/${id}`, request);
  }

  fetchUsers(): Observable<UserResponse[]> {
    return this.get<UserResponse[]>('/users');
  }

  fetchUser(id: number): Observable<UserResponse> {
    return this.get<UserResponse>(`/users/${id}`);
  }

  createUser(request: UserRequest): Observable<UserResponse> {
    return this.post<UserResponse, UserRequest>('/users', request);
  }

  updateUser(id: number, request: UserRequest): Observable<UserResponse> {
    return this.put<UserResponse, UserRequest>(`/users/${id}`, request);
  }

  fetchProjects(): Observable<ProjectResponse[]> {
    return this.get<ProjectResponse[]>('/projects');
  }

  fetchProject(id: number): Observable<ProjectResponse> {
    return this.get<ProjectResponse>(`/projects/${id}`);
  }

  createProject(request: ProjectRequest): Observable<ProjectResponse> {
    return this.post<ProjectResponse, ProjectRequest>('/projects', request);
  }

  updateProject(id: number, request: ProjectRequest): Observable<ProjectResponse> {
    return this.put<ProjectResponse, ProjectRequest>(`/projects/${id}`, request);
  }

  fetchTasks(projectId?: number): Observable<TaskResponse[]> {
    const params = projectId !== undefined ? new HttpParams().set('projectId', projectId) : undefined;
    return this.get<TaskResponse[]>('/tasks', params);
  }

  fetchTask(id: number): Observable<TaskResponse> {
    return this.get<TaskResponse>(`/tasks/${id}`);
  }

  createTask(request: TaskRequest): Observable<TaskResponse> {
    return this.post<TaskResponse, TaskRequest>('/tasks', request);
  }

  updateTask(id: number, request: TaskRequest): Observable<TaskResponse> {
    return this.put<TaskResponse, TaskRequest>(`/tasks/${id}`, request);
  }

  fetchLabels(): Observable<LabelResponse[]> {
    return this.get<LabelResponse[]>('/labels');
  }

  createLabel(request: LabelRequest): Observable<LabelResponse> {
    return this.post<LabelResponse, LabelRequest>('/labels', request);
  }

  fetchTaskLabels(taskId: number): Observable<LabelResponse[]> {
    return this.get<LabelResponse[]>(`/tasks/${taskId}/labels`);
  }

  addTaskLabel(taskId: number, labelId: number): Observable<LabelResponse> {
    return this.post<LabelResponse, Record<string, never>>(`/tasks/${taskId}/labels/${labelId}`, {});
  }

  removeTaskLabel(taskId: number, labelId: number): Observable<void> {
    return this.delete(`/tasks/${taskId}/labels/${labelId}`);
  }

  fetchTaskComments(taskId: number): Observable<CommentResponse[]> {
    return this.get<CommentResponse[]>(`/tasks/${taskId}/comments`);
  }

  addTaskComment(taskId: number, request: CommentRequest): Observable<CommentResponse> {
    return this.post<CommentResponse, CommentRequest>(`/tasks/${taskId}/comments`, request);
  }

  fetchTaskAttachments(taskId: number): Observable<AttachmentResponse[]> {
    return this.get<AttachmentResponse[]>(`/tasks/${taskId}/attachments`);
  }

  addTaskAttachment(taskId: number, request: AttachmentRequest): Observable<AttachmentResponse> {
    return this.post<AttachmentResponse, AttachmentRequest>(`/tasks/${taskId}/attachments`, request);
  }

  fetchTaskDependencies(taskId: number): Observable<TaskDependencyResponse[]> {
    return this.get<TaskDependencyResponse[]>(`/tasks/${taskId}/dependencies`);
  }

  addTaskDependency(taskId: number, request: TaskDependencyRequest): Observable<TaskDependencyResponse> {
    return this.post<TaskDependencyResponse, TaskDependencyRequest>(`/tasks/${taskId}/dependencies`, request);
  }

  removeTaskDependency(taskId: number, predecessorTaskId: number): Observable<void> {
    return this.delete(`/tasks/${taskId}/dependencies/${predecessorTaskId}`);
  }

  private get<TResponse>(path: string, params?: HttpParams): Observable<TResponse> {
    return this.http
      .get<TResponse>(this.url(path), {
        headers: { Accept: 'application/json' },
        params
      })
      .pipe(catchError((error: unknown) => throwError(() => toApiError(error))));
  }

  private post<TResponse, TRequest>(path: string, body: TRequest): Observable<TResponse> {
    return this.http
      .post<TResponse>(this.url(path), body, {
        headers: { Accept: 'application/json' }
      })
      .pipe(catchError((error: unknown) => throwError(() => toApiError(error))));
  }

  private put<TResponse, TRequest>(path: string, body: TRequest): Observable<TResponse> {
    return this.http
      .put<TResponse>(this.url(path), body, {
        headers: { Accept: 'application/json' }
      })
      .pipe(catchError((error: unknown) => throwError(() => toApiError(error))));
  }

  private delete(path: string): Observable<void> {
    return this.http
      .delete<void>(this.url(path), {
        headers: { Accept: 'application/json' }
      })
      .pipe(catchError((error: unknown) => throwError(() => toApiError(error))));
  }

  private url(path: string): string {
    return `${this.apiBaseUrl}${path}`;
  }
}
