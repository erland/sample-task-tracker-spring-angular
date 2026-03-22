import { Link } from 'react-router-dom'
import { fetchTasks } from '../../api/client'
import { LoadingState } from '../../app/components/LoadingState'
import { PageHeader } from '../../app/components/PageHeader'
import { StatusMessage } from '../../app/components/StatusMessage'
import { formatDate } from '../../lib/format'
import { useAsyncData } from '../shared/useAsyncData'

export function TasksPage() {
  const { data: tasks, loading, error } = useAsyncData(fetchTasks, [])

  return (
    <section>
      <PageHeader
        title="Tasks"
        description="Browse tasks across projects and open the detail view to inspect project and assignee relationships."
        actions={<Link to="/tasks/new/edit" className="button-link">Create task</Link>}
      />
      {loading ? <LoadingState message="Loading tasks…" /> : null}
      {error ? <StatusMessage title="Could not load tasks" message={error} tone="error" /> : null}
      {!loading && !error && tasks ? (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assignee</th>
                <th>Due</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id}>
                  <td>
                    <div>
                      <Link to={`/tasks/${task.id}`} className="text-link strong-link">
                        {task.title}
                      </Link>
                      <div className="table-subtext">{task.description || 'No description yet.'}</div>
                    </div>
                  </td>
                  <td>
                    <Link to={`/projects/${task.project.id}`} className="text-link subtle-link">
                      {task.project.name}
                    </Link>
                  </td>
                  <td>{task.status}</td>
                  <td>{task.priority}</td>
                  <td>
                    {task.assignee ? (
                      <Link to={`/users/${task.assignee.id}`} className="text-link subtle-link">
                        {task.assignee.name}
                      </Link>
                    ) : (
                      'Unassigned'
                    )}
                  </td>
                  <td>{formatDate(task.dueDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  )
}
