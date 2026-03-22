import { Link, useParams } from 'react-router-dom'
import { fetchProjects, fetchTeam, fetchUsers } from '../../api/client'
import { Breadcrumbs } from '../../app/components/Breadcrumbs'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import { useAsyncData } from '../shared/useAsyncData'

export function TeamDetailPage() {
  const { id } = useParams()
  const teamId = Number(id)
  const invalidId = Number.isNaN(teamId)
  const { data, loading, error } = useAsyncData(async () => {
    const [team, users, projects] = await Promise.all([fetchTeam(teamId), fetchUsers(), fetchProjects()])
    return {
      team,
      users: users.filter((user) => user.team.id === teamId),
      projects: projects.filter((project) => project.team.id === teamId),
    }
  }, [teamId])

  if (invalidId) {
    return <StatusMessage title="Invalid team" message="The selected team id is not valid." tone="error" />
  }

  return (
    <section>
      <Breadcrumbs items={[{ label: 'Teams', to: '/teams' }, { label: data?.team.name ?? 'Team detail' }]} />
      <PageHeader
        title={data?.team.name ?? 'Team detail'}
        description="Inspect the team and navigate to the users and projects owned by it."
        actions={data ? <Link to={`/teams/${data.team.id}/edit`} className="button-link">Edit team</Link> : null}
      />
      {loading ? <LoadingState message="Loading team detail…" /> : null}
      {error ? <StatusMessage title="Could not load team" message={error} tone="error" /> : null}
      {!loading && !error && data ? (
        <div className="section-stack">
          <article className="card detail-card">
            <div className="card-heading-row">
              <h3>{data.team.name}</h3>
              <div className="inline-pill-group">
                <span className="pill">{data.team.code}</span>
                <span className="pill">{data.team.type}</span>
              </div>
            </div>
            <p>{data.team.description || 'No description available yet.'}</p>
            <dl className="definition-grid compact-definition-grid">
              <div>
                <dt>User count</dt>
                <dd>{data.team.userCount}</dd>
              </div>
              <div>
                <dt>Project count</dt>
                <dd>{data.team.projectCount}</dd>
              </div>
            </dl>
          </article>
          <div className="two-column-grid">
            <article className="card">
              <h3>Users in team</h3>
              {data.users.length ? (
                <ul className="bullet-list linked-list">
                  {data.users.map((user) => (
                    <li key={user.id}>
                      <Link to={`/users/${user.id}`} className="text-link">
                        {user.displayName}
                      </Link>
                      <span className="list-inline-meta">{user.status}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted-text">No users are assigned to this team.</p>
              )}
            </article>
            <article className="card">
              <h3>Projects owned by team</h3>
              {data.projects.length ? (
                <ul className="bullet-list linked-list">
                  {data.projects.map((project) => (
                    <li key={project.id}>
                      <Link to={`/projects/${project.id}`} className="text-link">
                        {project.name}
                      </Link>
                      <span className="list-inline-meta">{project.status}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted-text">No projects are owned by this team.</p>
              )}
            </article>
          </div>
        </div>
      ) : null}
    </section>
  )
}
