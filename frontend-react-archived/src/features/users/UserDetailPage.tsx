import { Link, useParams } from 'react-router-dom'
import { fetchTasks, fetchUser } from '../../api/client'
import { Breadcrumbs } from '../../app/components/Breadcrumbs'
import { EntityLinkList } from '../../app/components/EntityLinkList'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import { useAsyncData } from '../shared/useAsyncData'

export function UserDetailPage() {
  const { id } = useParams()
  const userId = Number(id)
  const invalidId = Number.isNaN(userId)
  const { data, loading, error } = useAsyncData(async () => {
    const [user, tasks] = await Promise.all([fetchUser(userId), fetchTasks()])
    return {
      user,
      assignedTasks: tasks.filter((task) => task.assignee?.id === userId),
    }
  }, [userId])

  if (invalidId) {
    return <StatusMessage title="Invalid user" message="The selected user id is not valid." tone="error" />
  }

  return (
    <section>
      <Breadcrumbs items={[{ label: 'Users', to: '/users' }, { label: data?.user.displayName ?? 'User detail' }]} />
      <PageHeader
        title={data?.user.displayName ?? 'User detail'}
        description="Inspect a user profile and navigate to that user’s team, projects, and assigned tasks."
        actions={data ? <Link to={`/users/${data.user.id}/edit`} className="button-link">Edit user</Link> : null}
      />
      {loading ? <LoadingState message="Loading user detail…" /> : null}
      {error ? <StatusMessage title="Could not load user" message={error} tone="error" /> : null}
      {!loading && !error && data ? (
        <div className="section-stack">
          <article className="card detail-card">
            <div className="card-heading-row">
              <div>
                <h3>{data.user.displayName}</h3>
                <p className="muted-text">{data.user.email}</p>
              </div>
              <span className="pill">{data.user.status}</span>
            </div>
            <dl className="definition-grid compact-definition-grid">
              <div>
                <dt>Username</dt>
                <dd>{data.user.username}</dd>
              </div>
              <div>
                <dt>Team</dt>
                <dd>
                  <Link to={`/teams/${data.user.team.id}`} className="text-link">
                    {data.user.team.name}
                  </Link>
                </dd>
              </div>
              <div>
                <dt>Job title</dt>
                <dd>{data.user.profile.jobTitle || '—'}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{data.user.profile.location || '—'}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{data.user.profile.phoneNumber || '—'}</dd>
              </div>
              <div>
                <dt>Assigned tasks</dt>
                <dd>{data.user.assignedTaskCount}</dd>
              </div>
            </dl>
            <div className="stack-block">
              <h4>Bio</h4>
              <p>{data.user.profile.bio || 'No biography available.'}</p>
            </div>
          </article>
          <div className="two-column-grid">
            <article className="card">
              <h3>Project memberships</h3>
              <EntityLinkList
                items={data.user.memberProjects}
                to={(project) => `/projects/${project.id}`}
                emptyLabel="This user is not yet a member of any project."
              />
            </article>
            <article className="card">
              <h3>Assigned tasks</h3>
              {data.assignedTasks.length ? (
                <ul className="bullet-list linked-list">
                  {data.assignedTasks.map((task) => (
                    <li key={task.id}>
                      <Link to={`/tasks/${task.id}`} className="text-link">
                        {task.title}
                      </Link>
                      <span className="list-inline-meta">
                        <Link to={`/projects/${task.project.id}`} className="text-link subtle-link">
                          {task.project.name}
                        </Link>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted-text">No tasks are assigned to this user.</p>
              )}
            </article>
          </div>
        </div>
      ) : null}
    </section>
  )
}
