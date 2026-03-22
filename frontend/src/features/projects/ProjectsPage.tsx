import { Link } from 'react-router-dom'
import { fetchProjects } from '../../api/client'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import { formatDate } from '../../lib/format'
import { useAsyncData } from '../shared/useAsyncData'

export function ProjectsPage() {
  const { data: projects, loading, error } = useAsyncData(fetchProjects, [])

  return (
    <section>
      <PageHeader
        title="Projects"
        description="Browse the seeded project portfolio and open a detail view to inspect ownership, members, and tasks."
        actions={<Link to="/projects/new/edit" className="button-link">Create project</Link>}
      />
      {loading ? <LoadingState message="Loading projects…" /> : null}
      {error ? <StatusMessage title="Could not load projects" message={error} tone="error" /> : null}
      {!loading && !error && projects ? (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Team</th>
                <th>Status</th>
                <th>Members</th>
                <th>Tasks</th>
                <th>Target date</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <td>
                    <div>
                      <Link to={`/projects/${project.id}`} className="text-link strong-link">
                        {project.name}
                      </Link>
                      <div className="table-subtext">{project.projectKey}</div>
                    </div>
                  </td>
                  <td>{project.team.name}</td>
                  <td>{project.status}</td>
                  <td>{project.members.length}</td>
                  <td>{project.tasks.length}</td>
                  <td>{formatDate(project.details.targetDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  )
}
