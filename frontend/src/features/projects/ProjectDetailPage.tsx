import { Link, useParams } from 'react-router-dom'
import { fetchProject } from '../../api/client'
import { Breadcrumbs } from '../../app/components/Breadcrumbs'
import { EntityLinkList } from '../../app/components/EntityLinkList'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import { formatDate } from '../../lib/format'
import { useAsyncData } from '../shared/useAsyncData'

export function ProjectDetailPage() {
  const { id } = useParams()
  const projectId = Number(id)
  const invalidId = Number.isNaN(projectId)
  const { data: project, loading, error } = useAsyncData(
    () => fetchProject(projectId),
    [projectId],
  )

  if (invalidId) {
    return <StatusMessage title="Invalid project" message="The selected project id is not valid." tone="error" />
  }

  return (
    <section>
      <Breadcrumbs items={[{ label: 'Projects', to: '/projects' }, { label: project?.name ?? 'Project detail' }]} />
      <PageHeader
        title={project?.name ?? 'Project detail'}
        description="Inspect project ownership, detail record, members, and task relationships."
        actions={project ? <Link to={`/projects/${project.id}/edit`} className="button-link">Edit project</Link> : null}
      />
      {loading ? <LoadingState message="Loading project detail…" /> : null}
      {error ? <StatusMessage title="Could not load project" message={error} tone="error" /> : null}
      {!loading && !error && project ? (
        <div className="section-stack">
          <article className="card detail-card">
            <div className="card-heading-row">
              <div>
                <p className="eyebrow">{project.projectKey}</p>
                <h3>{project.name}</h3>
              </div>
              <span className="pill">{project.status}</span>
            </div>
            <p>{project.summary || 'No summary available yet.'}</p>
            <dl className="definition-grid compact-definition-grid">
              <div>
                <dt>Owning team</dt>
                <dd>
                  <Link to={`/teams/${project.team.id}`} className="text-link">
                    {project.team.name}
                  </Link>
                </dd>
              </div>
              <div>
                <dt>Budget code</dt>
                <dd>{project.details.budgetCode}</dd>
              </div>
              <div>
                <dt>Risk classification</dt>
                <dd>{project.details.riskClassification}</dd>
              </div>
              <div>
                <dt>Target date</dt>
                <dd>{formatDate(project.details.targetDate)}</dd>
              </div>
            </dl>
            <div className="stack-block">
              <h4>Business goal</h4>
              <p>{project.details.businessGoal}</p>
            </div>
            <div className="stack-block">
              <h4>Notes</h4>
              <p>{project.details.notes || 'No notes recorded.'}</p>
            </div>
          </article>

          <div className="two-column-grid">
            <article className="card">
              <h3>Project members</h3>
              <EntityLinkList items={project.members} to={(member) => `/users/${member.id}`} emptyLabel="No project members yet." />
            </article>
            <article className="card">
              <h3>Tasks</h3>
              {project.tasks.length ? (
                <ul className="bullet-list linked-list">
                  {project.tasks.map((task) => (
                    <li key={task.id}>
                      <Link to={`/tasks/${task.id}`} className="text-link">
                        {task.title}
                      </Link>
                      <span className="list-inline-meta">{task.status} · {task.priority}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted-text">No tasks have been added yet.</p>
              )}
            </article>
          </div>
        </div>
      ) : null}
    </section>
  )
}
