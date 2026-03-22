import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createTask, fetchProjects, fetchTask, updateTask } from '../../api/client'
import { Breadcrumbs } from '../../app/components/Breadcrumbs'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import type { ProjectResponse, TaskRequest } from '../../types/api'
import { FormActions, FormCard } from '../shared/FormSupport'
import { useAsyncData } from '../shared/useAsyncData'
import { useSubmitState } from '../shared/useSubmitState'

const taskStatuses = ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE']
const priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

const emptyForm: TaskRequest = {
  title: '',
  description: '',
  priority: 'MEDIUM',
  status: 'TODO',
  dueDate: null,
  effortEstimateHours: null,
  projectId: 0,
  assigneeId: null,
}

function getAssigneeOptions(projects: ProjectResponse[], projectId: number) {
  return projects.find((candidate) => candidate.id === projectId)?.members ?? []
}

export function TaskEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isCreate = id === 'new'
  const taskId = Number(id)
  const invalidId = !isCreate && Number.isNaN(taskId)
  const { data, loading, error } = useAsyncData(async () => {
    const [projects, task] = await Promise.all([fetchProjects(), isCreate ? Promise.resolve(null) : fetchTask(taskId)])
    return { projects, task }
  }, [id])
  const [form, setForm] = useState<TaskRequest>(emptyForm)
  const { submitting, error: submitError, submit } = useSubmitState()

  useEffect(() => {
    if (!data) return
    if (data.task) {
      setForm({
        title: data.task.title,
        description: data.task.description ?? '',
        priority: data.task.priority,
        status: data.task.status,
        dueDate: data.task.dueDate,
        effortEstimateHours: data.task.effortEstimateHours,
        projectId: data.task.project.id,
        assigneeId: data.task.assignee?.id ?? null,
      })
    } else if (isCreate) {
      setForm((current) =>
        current.projectId !== 0
          ? current
          : { ...current, projectId: data.projects[0]?.id ?? 0, assigneeId: null },
      )
    }
  }, [data, isCreate])

  const effectiveProjectId = data && form.projectId === 0 ? (data.projects[0]?.id ?? 0) : form.projectId
  const assigneeOptions = data ? getAssigneeOptions(data.projects, effectiveProjectId) : []
  const breadcrumbs = useMemo(
    () => [{ label: 'Tasks', to: '/tasks' }, { label: isCreate ? 'Create task' : `Edit ${data?.task?.title ?? 'task'}` }],
    [isCreate, data],
  )

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const request: TaskRequest = {
      ...form,
      title: form.title.trim(),
      description: form.description?.trim() || null,
      dueDate: form.dueDate || null,
      effortEstimateHours:
        form.effortEstimateHours === null || Number.isNaN(Number(form.effortEstimateHours))
          ? null
          : Number(form.effortEstimateHours),
      projectId: effectiveProjectId,
      assigneeId: form.assigneeId || null,
    }
    const response = await submit(() => (isCreate ? createTask(request) : updateTask(taskId, request)))
    if (response) navigate(`/tasks/${response.id}`)
  }

  if (invalidId) {
    return <StatusMessage title="Invalid task" message="The selected task id is not valid." tone="error" />
  }

  return (
    <section>
      <Breadcrumbs items={breadcrumbs} />
      <PageHeader title={isCreate ? 'Create task' : `Edit ${data?.task?.title ?? 'task'}`} description="Manage baseline task fields. Assignees must be active members of the selected project." />
      {loading ? <LoadingState message="Loading task editor…" /> : null}
      {error ? <StatusMessage title="Could not load task editor" message={error} tone="error" /> : null}
      {!loading && !error && data ? (
        <FormCard title="Task details" description="Validation is stricter now: task titles must be unique within a project and assignees must already be project members.">
          <form className="entity-form" onSubmit={onSubmit}>
            <div className="two-column-grid form-grid">
              <label className="full-width-field">
                <span>Title</span>
                <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required maxLength={200} />
              </label>
              <label className="full-width-field">
                <span>Description</span>
                <textarea value={form.description ?? ''} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={4} maxLength={4000} />
              </label>
              <label>
                <span>Project</span>
                <select value={effectiveProjectId} onChange={(event) => setForm({ ...form, projectId: Number(event.target.value), assigneeId: null })}>
                  {data.projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
                </select>
              </label>
              <label>
                <span>Assignee</span>
                <select value={form.assigneeId ?? ''} onChange={(event) => setForm({ ...form, assigneeId: event.target.value ? Number(event.target.value) : null })}>
                  <option value="">Unassigned</option>
                  {assigneeOptions.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
                </select>
              </label>
              <label>
                <span>Status</span>
                <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  {taskStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </label>
              <label>
                <span>Priority</span>
                <select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
                  {priorities.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                </select>
              </label>
              <label>
                <span>Due date</span>
                <input type="date" value={form.dueDate ?? ''} onChange={(event) => setForm({ ...form, dueDate: event.target.value || null })} />
              </label>
              <label>
                <span>Effort estimate (hours)</span>
                <input type="number" min="0" value={form.effortEstimateHours ?? ''} onChange={(event) => setForm({ ...form, effortEstimateHours: event.target.value ? Number(event.target.value) : null })} />
              </label>
            </div>
            {!assigneeOptions.length ? <StatusMessage title="No assignees available" message="Add active members to the project before assigning the task." /> : null}
            {submitError ? <StatusMessage title="Could not save task" message={submitError} tone="error" /> : null}
            <FormActions>
              <button type="submit" disabled={submitting}>{submitting ? 'Saving…' : isCreate ? 'Create task' : 'Save task'}</button>
            </FormActions>
          </form>
        </FormCard>
      ) : null}
    </section>
  )
}
