import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  addTaskAttachment,
  addTaskComment,
  addTaskDependency,
  addTaskLabel,
  createLabel,
  fetchLabels,
  fetchTask,
  fetchTaskAttachments,
  fetchTaskComments,
  fetchTaskDependencies,
  fetchTaskLabels,
  fetchTasks,
  fetchUsers,
  removeTaskDependency,
  removeTaskLabel,
} from '../../api/client'
import { Breadcrumbs } from '../../app/components/Breadcrumbs'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import { formatDate } from '../../lib/format'
import type { AttachmentRequest, CommentRequest, LabelRequest, TaskDependencyRequest } from '../../types/api'
import { FormActions, FormCard } from '../shared/FormSupport'
import { useAsyncData } from '../shared/useAsyncData'
import { useSubmitState } from '../shared/useSubmitState'

type TaskDetailData = Awaited<ReturnType<typeof loadTaskDetail>>

async function loadTaskDetail(taskId: number) {
  const [task, labels, comments, attachments, dependencies, allLabels, users, allTasks] = await Promise.all([
    fetchTask(taskId),
    fetchTaskLabels(taskId),
    fetchTaskComments(taskId),
    fetchTaskAttachments(taskId),
    fetchTaskDependencies(taskId),
    fetchLabels(),
    fetchUsers(),
    fetchTasks(),
  ])

  return { task, labels, comments, attachments, dependencies, allLabels, users, allTasks }
}

function CollaborationPanels({ data, onRefresh }: { data: TaskDetailData; onRefresh: () => Promise<void> }) {
  const [selectedLabelId, setSelectedLabelId] = useState<number>(0)
  const [newLabel, setNewLabel] = useState<LabelRequest>({ name: '', colorReference: '' })
  const [comment, setComment] = useState<CommentRequest>({ content: '', authorId: 0 })
  const [attachment, setAttachment] = useState<AttachmentRequest>({ fileName: '', mediaType: '', storageReference: '', uploadedById: 0 })
  const [dependency, setDependency] = useState<TaskDependencyRequest>({ predecessorTaskId: 0 })
  const labelsSubmit = useSubmitState()
  const commentSubmit = useSubmitState()
  const attachmentSubmit = useSubmitState()
  const dependencySubmit = useSubmitState()

  const commentUsers = useMemo(() => {
    const projectTask = data.allTasks.find((candidate) => candidate.id === data.task.id)
    const projectId = projectTask?.project.id ?? data.task.project.id
    const projectMembers = new Set(
      data.users
        .filter((user) => user.memberProjects.some((project) => project.id === projectId) && user.status === 'ACTIVE')
        .map((user) => user.id),
    )
    return data.users.filter((user) => projectMembers.has(user.id))
  }, [data.users, data.allTasks, data.task.id, data.task.project.id])
  const dependencyCandidates = data.allTasks.filter((candidate) => candidate.id !== data.task.id && candidate.project.id === data.task.project.id)
  const addableLabels = data.allLabels.filter((label) => !data.labels.some((existing) => existing.id === label.id))

  async function submitExistingLabel(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const labelId = selectedLabelId || addableLabels[0]?.id
    if (!labelId) return
    const result = await labelsSubmit.submit(async () => {
      await addTaskLabel(data.task.id, labelId)
      return true
    }, 'Label updated.')
    if (result) {
      setSelectedLabelId(0)
      await onRefresh()
    }
  }

  async function submitNewLabel(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = await labelsSubmit.submit(async () => {
      const created = await createLabel({
        name: newLabel.name.trim(),
        colorReference: newLabel.colorReference?.trim() || null,
      })
      await addTaskLabel(data.task.id, created.id)
      return true
    }, 'Label created and attached.')
    if (result) {
      setNewLabel({ name: '', colorReference: '' })
      await onRefresh()
    }
  }

  async function handleRemoveLabel(labelId: number) {
    const result = await labelsSubmit.submit(async () => {
      await removeTaskLabel(data.task.id, labelId)
      return true
    }, 'Label removed.')
    if (result) await onRefresh()
  }

  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const authorId = comment.authorId || commentUsers[0]?.id
    if (!authorId) return
    const result = await commentSubmit.submit(async () => {
      await addTaskComment(data.task.id, { content: comment.content.trim(), authorId })
      return true
    }, 'Comment added.')
    if (result) {
      setComment({ content: '', authorId: 0 })
      await onRefresh()
    }
  }

  async function submitAttachment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const uploadedById = attachment.uploadedById || commentUsers[0]?.id
    if (!uploadedById) return
    const result = await attachmentSubmit.submit(async () => {
      await addTaskAttachment(data.task.id, {
        fileName: attachment.fileName.trim(),
        mediaType: attachment.mediaType.trim(),
        storageReference: attachment.storageReference.trim(),
        uploadedById,
      })
      return true
    }, 'Attachment added.')
    if (result) {
      setAttachment({ fileName: '', mediaType: '', storageReference: '', uploadedById: 0 })
      await onRefresh()
    }
  }

  async function submitDependency(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const predecessorTaskId = dependency.predecessorTaskId || dependencyCandidates[0]?.id
    if (!predecessorTaskId) return
    const result = await dependencySubmit.submit(async () => {
      await addTaskDependency(data.task.id, { predecessorTaskId })
      return true
    }, 'Dependency added.')
    if (result) {
      setDependency({ predecessorTaskId: 0 })
      await onRefresh()
    }
  }

  async function handleRemoveDependency(predecessorTaskId: number) {
    const result = await dependencySubmit.submit(async () => {
      await removeTaskDependency(data.task.id, predecessorTaskId)
      return true
    }, 'Dependency removed.')
    if (result) await onRefresh()
  }

  return (
    <div className="section-stack">
      <div className="two-column-grid">
        <FormCard title="Labels" description="Attach existing labels or create a new one and apply it directly to the task.">
          {data.labels.length ? (
            <ul className="token-list">
              {data.labels.map((label) => (
                <li key={label.id} className="token-item">
                  <span>{label.name}</span>
                  <button type="button" className="inline-button" onClick={() => handleRemoveLabel(label.id)}>Remove</button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-text">No labels are attached yet.</p>
          )}
          <form className="entity-form compact-form" onSubmit={submitExistingLabel}>
            <label>
              <span>Add existing label</span>
              <select value={selectedLabelId} onChange={(event) => setSelectedLabelId(Number(event.target.value))}>
                <option value="">Select a label</option>
                {addableLabels.map((label) => <option key={label.id} value={label.id}>{label.name}</option>)}
              </select>
            </label>
            <FormActions>
              <button type="submit" disabled={labelsSubmit.submitting || !addableLabels.length}>Attach label</button>
            </FormActions>
          </form>
          <form className="entity-form compact-form" onSubmit={submitNewLabel}>
            <label>
              <span>New label name</span>
              <input value={newLabel.name} onChange={(event) => setNewLabel({ ...newLabel, name: event.target.value })} required />
            </label>
            <label>
              <span>Color reference</span>
              <input value={newLabel.colorReference ?? ''} onChange={(event) => setNewLabel({ ...newLabel, colorReference: event.target.value })} />
            </label>
            {labelsSubmit.error ? <StatusMessage title="Could not update labels" message={labelsSubmit.error} tone="error" /> : null}
            {labelsSubmit.success ? <StatusMessage title="Labels updated" message={labelsSubmit.success} tone="success" /> : null}
            <FormActions>
              <button type="submit" disabled={labelsSubmit.submitting}>Create and attach</button>
            </FormActions>
          </form>
        </FormCard>

        <FormCard title="Dependencies" description="Create or remove predecessor relationships within the same project.">
          {data.dependencies.length ? (
            <ul className="bullet-list linked-list">
              {data.dependencies.map((item) => (
                <li key={item.id} className="action-list-row">
                  <div>
                    <Link to={`/tasks/${item.predecessorTask.id}`} className="text-link">{item.predecessorTask.name}</Link>
                    <div className="table-subtext">Added {formatDate(item.createdAt)}</div>
                  </div>
                  <button type="button" className="inline-button" onClick={() => handleRemoveDependency(item.predecessorTask.id)}>Remove</button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-text">This task has no predecessors yet.</p>
          )}
          <form className="entity-form compact-form" onSubmit={submitDependency}>
            <label>
              <span>Add predecessor</span>
              <select value={dependency.predecessorTaskId} onChange={(event) => setDependency({ predecessorTaskId: Number(event.target.value) })}>
                <option value="">Select a task</option>
                {dependencyCandidates.map((task) => <option key={task.id} value={task.id}>{task.title}</option>)}
              </select>
            </label>
            {dependencySubmit.error ? <StatusMessage title="Could not update dependencies" message={dependencySubmit.error} tone="error" /> : null}
            {dependencySubmit.success ? <StatusMessage title="Dependencies updated" message={dependencySubmit.success} tone="success" /> : null}
            <FormActions>
              <button type="submit" disabled={dependencySubmit.submitting || !dependencyCandidates.length}>Add dependency</button>
            </FormActions>
          </form>
        </FormCard>
      </div>

      <div className="two-column-grid">
        <FormCard title="Comments" description="Add commentary from a user that belongs to the project team.">
          {data.comments.length ? (
            <ul className="timeline-list">
              {data.comments.map((item) => (
                <li key={item.id}>
                  <div className="card-heading-row">
                    <strong>{item.author.name}</strong>
                    <span className="table-subtext">{formatDate(item.createdAt)}</span>
                  </div>
                  <p>{item.content}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-text">No comments have been added yet.</p>
          )}
          <form className="entity-form compact-form" onSubmit={submitComment}>
            <label>
              <span>Author</span>
              <select value={comment.authorId} onChange={(event) => setComment({ ...comment, authorId: Number(event.target.value) })}>
                <option value="">Select a user</option>
                {commentUsers.map((user) => <option key={user.id} value={user.id}>{user.displayName}</option>)}
              </select>
            </label>
            <label>
              <span>Comment</span>
              <textarea value={comment.content} onChange={(event) => setComment({ ...comment, content: event.target.value })} rows={4} required />
            </label>
            {commentSubmit.error ? <StatusMessage title="Could not add comment" message={commentSubmit.error} tone="error" /> : null}
            {commentSubmit.success ? <StatusMessage title="Comment added" message={commentSubmit.success} tone="success" /> : null}
            <FormActions>
              <button type="submit" disabled={commentSubmit.submitting}>Add comment</button>
            </FormActions>
          </form>
        </FormCard>

        <FormCard title="Attachments" description="Capture attachment metadata such as filename, media type, and storage reference.">
          {data.attachments.length ? (
            <ul className="bullet-list linked-list">
              {data.attachments.map((item) => (
                <li key={item.id}>
                  <strong>{item.fileName}</strong>
                  <div className="table-subtext">{item.mediaType} · uploaded by {item.uploadedBy.name}</div>
                  <div className="table-subtext">{item.storageReference}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-text">No attachments are registered yet.</p>
          )}
          <form className="entity-form compact-form" onSubmit={submitAttachment}>
            <label>
              <span>Filename</span>
              <input value={attachment.fileName} onChange={(event) => setAttachment({ ...attachment, fileName: event.target.value })} required />
            </label>
            <label>
              <span>Media type</span>
              <input value={attachment.mediaType} onChange={(event) => setAttachment({ ...attachment, mediaType: event.target.value })} placeholder="application/pdf" required />
            </label>
            <label>
              <span>Storage reference</span>
              <input value={attachment.storageReference} onChange={(event) => setAttachment({ ...attachment, storageReference: event.target.value })} required />
            </label>
            <label>
              <span>Uploaded by</span>
              <select value={attachment.uploadedById} onChange={(event) => setAttachment({ ...attachment, uploadedById: Number(event.target.value) })}>
                <option value="">Select a user</option>
                {commentUsers.map((user) => <option key={user.id} value={user.id}>{user.displayName}</option>)}
              </select>
            </label>
            {attachmentSubmit.error ? <StatusMessage title="Could not add attachment" message={attachmentSubmit.error} tone="error" /> : null}
            {attachmentSubmit.success ? <StatusMessage title="Attachment added" message={attachmentSubmit.success} tone="success" /> : null}
            <FormActions>
              <button type="submit" disabled={attachmentSubmit.submitting}>Add attachment</button>
            </FormActions>
          </form>
        </FormCard>
      </div>
    </div>
  )
}

export function TaskDetailPage() {
  const { id } = useParams()
  const taskId = Number(id)
  const invalidId = Number.isNaN(taskId)
  const { data, loading, error, reload } = useAsyncData(() => loadTaskDetail(taskId), [taskId])

  if (invalidId) {
    return <StatusMessage title="Invalid task" message="The selected task id is not valid." tone="error" />
  }

  return (
    <section>
      <Breadcrumbs items={[{ label: 'Tasks', to: '/tasks' }, { label: data?.task.title ?? 'Task detail' }]} />
      <PageHeader
        title={data?.task.title ?? 'Task detail'}
        description="Inspect task ownership, assignment, schedule, and the richer collaboration relationships introduced in the backend."
        actions={data ? <Link to={`/tasks/${data.task.id}/edit`} className="button-link">Edit task</Link> : null}
      />
      {loading ? <LoadingState message="Loading task detail…" /> : null}
      {error ? <StatusMessage title="Could not load task" message={error} tone="error" /> : null}
      {!loading && !error && data ? (
        <div className="section-stack">
          <article className="card detail-card">
            <div className="card-heading-row">
              <h3>{data.task.title}</h3>
              <div className="inline-pill-group">
                <span className="pill">{data.task.status}</span>
                <span className="pill">{data.task.priority}</span>
              </div>
            </div>
            <p>{data.task.description || 'No description available yet.'}</p>
            <dl className="definition-grid compact-definition-grid">
              <div>
                <dt>Project</dt>
                <dd>
                  <Link to={`/projects/${data.task.project.id}`} className="text-link">
                    {data.task.project.name}
                  </Link>
                </dd>
              </div>
              <div>
                <dt>Assignee</dt>
                <dd>
                  {data.task.assignee ? (
                    <Link to={`/users/${data.task.assignee.id}`} className="text-link">
                      {data.task.assignee.name}
                    </Link>
                  ) : (
                    'Unassigned'
                  )}
                </dd>
              </div>
              <div>
                <dt>Due date</dt>
                <dd>{formatDate(data.task.dueDate)}</dd>
              </div>
              <div>
                <dt>Effort estimate</dt>
                <dd>{data.task.effortEstimateHours ? `${data.task.effortEstimateHours} h` : '—'}</dd>
              </div>
            </dl>
          </article>
          <CollaborationPanels data={data} onRefresh={reload} />
        </div>
      ) : null}
    </section>
  )
}
