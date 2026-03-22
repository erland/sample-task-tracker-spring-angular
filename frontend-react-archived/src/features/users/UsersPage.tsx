import { Link } from 'react-router-dom'
import { fetchUsers } from '../../api/client'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import { useAsyncData } from '../shared/useAsyncData'

export function UsersPage() {
  const { data: users, loading, error } = useAsyncData(fetchUsers, [])

  return (
    <section>
      <PageHeader
        title="Users"
        description="Browse users and open detail views to inspect profiles, home teams, and project participation."
        actions={<Link to="/users/new/edit" className="button-link">Create user</Link>}
      />
      {loading ? <LoadingState message="Loading users…" /> : null}
      {error ? <StatusMessage title="Could not load users" message={error} tone="error" /> : null}
      {!loading && !error && users ? (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Team</th>
                <th>Status</th>
                <th>Role</th>
                <th>Projects</th>
                <th>Assigned tasks</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div>
                      <Link to={`/users/${user.id}`} className="text-link strong-link">
                        {user.displayName}
                      </Link>
                      <div className="table-subtext">{user.email}</div>
                    </div>
                  </td>
                  <td>
                    <Link to={`/teams/${user.team.id}`} className="text-link subtle-link">
                      {user.team.name}
                    </Link>
                  </td>
                  <td>{user.status}</td>
                  <td>{user.profile.jobTitle || '—'}</td>
                  <td>{user.memberProjects.length}</td>
                  <td>{user.assignedTaskCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  )
}
