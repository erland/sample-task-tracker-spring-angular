import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { OverviewPage } from '../features/dashboard/OverviewPage'
import { ProjectDetailPage } from '../features/projects/ProjectDetailPage'
import { ProjectEditorPage } from '../features/projects/ProjectEditorPage'
import { ProjectsPage } from '../features/projects/ProjectsPage'
import { RuntimePage } from '../features/runtime/RuntimePage'
import { TaskDetailPage } from '../features/tasks/TaskDetailPage'
import { TaskEditorPage } from '../features/tasks/TaskEditorPage'
import { TasksPage } from '../features/tasks/TasksPage'
import { TeamDetailPage } from '../features/teams/TeamDetailPage'
import { TeamEditorPage } from '../features/teams/TeamEditorPage'
import { TeamsPage } from '../features/teams/TeamsPage'
import { UserDetailPage } from '../features/users/UserDetailPage'
import { UserEditorPage } from '../features/users/UserEditorPage'
import { UsersPage } from '../features/users/UsersPage'

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/teams" element={<TeamsPage />} />
        <Route path="/teams/:id" element={<TeamDetailPage />} />
        <Route path="/teams/:id/edit" element={<TeamEditorPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/users/:id" element={<UserDetailPage />} />
        <Route path="/users/:id/edit" element={<UserEditorPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        <Route path="/projects/:id/edit" element={<ProjectEditorPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/tasks/:id" element={<TaskDetailPage />} />
        <Route path="/tasks/:id/edit" element={<TaskEditorPage />} />
        <Route path="/runtime" element={<RuntimePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
