import { Link } from 'react-router-dom'
import { fetchTeams } from '../../api/client'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import { useAsyncData } from '../shared/useAsyncData'

export function TeamsPage() {
  const { data: teams, loading, error } = useAsyncData(fetchTeams, [])

  return (
    <section>
      <PageHeader
        title="Teams"
        description="Browse teams and open detail views to inspect ownership and participation relationships."
        actions={<Link to="/teams/new/edit" className="button-link">Create team</Link>}
      />
      {loading ? <LoadingState message="Loading teams…" /> : null}
      {error ? <StatusMessage title="Could not load teams" message={error} tone="error" /> : null}
      {!loading && !error && teams ? (
        <div className="card-grid">
          {teams.map((team) => (
            <article key={team.id} className="card">
              <div className="card-heading-row">
                <div>
                  <Link to={`/teams/${team.id}`} className="text-link strong-link">
                    <h3>{team.name}</h3>
                  </Link>
                </div>
                <span className="pill">{team.code}</span>
              </div>
              <p>{team.description || 'No description available yet.'}</p>
              <dl className="mini-stats">
                <div>
                  <dt>Type</dt>
                  <dd>{team.type}</dd>
                </div>
                <div>
                  <dt>Users</dt>
                  <dd>{team.userCount}</dd>
                </div>
                <div>
                  <dt>Projects</dt>
                  <dd>{team.projectCount}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  )
}
