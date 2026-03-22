import { Routes } from '@angular/router';

import { AppShellComponent } from './core/layout/app-shell.component';
import { OverviewPageComponent } from './features/overview/overview-page.component';
import { PlaceholderPageComponent } from './features/placeholder/placeholder-page.component';
import { ProjectDetailPageComponent } from './features/projects/project-detail-page.component';
import { ProjectEditorPageComponent } from './features/projects/project-editor-page.component';
import { ProjectsPageComponent } from './features/projects/projects-page.component';
import { TaskDetailPageComponent } from './features/tasks/task-detail-page.component';
import { TaskEditorPageComponent } from './features/tasks/task-editor-page.component';
import { TasksPageComponent } from './features/tasks/tasks-page.component';
import { TeamDetailPageComponent } from './features/teams/team-detail-page.component';
import { TeamEditorPageComponent } from './features/teams/team-editor-page.component';
import { TeamsPageComponent } from './features/teams/teams-page.component';
import { UserDetailPageComponent } from './features/users/user-detail-page.component';
import { UserEditorPageComponent } from './features/users/user-editor-page.component';
import { UsersPageComponent } from './features/users/users-page.component';

function placeholderRoute(path: string, title: string, description: string) {
  return {
    path,
    component: PlaceholderPageComponent,
    title: `${title} | Team Project Tracker`,
    data: { title, description }
  };
}

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        component: OverviewPageComponent,
        title: 'Overview | Team Project Tracker'
      },
      {
        path: 'teams',
        component: TeamsPageComponent,
        title: 'Teams | Team Project Tracker'
      },
      {
        path: 'teams/:id',
        component: TeamDetailPageComponent,
        title: 'Team detail | Team Project Tracker'
      },
      {
        path: 'teams/:id/edit',
        component: TeamEditorPageComponent,
        title: 'Team editor | Team Project Tracker'
      },
      {
        path: 'users',
        component: UsersPageComponent,
        title: 'Users | Team Project Tracker'
      },
      {
        path: 'users/:id',
        component: UserDetailPageComponent,
        title: 'User detail | Team Project Tracker'
      },
      {
        path: 'users/:id/edit',
        component: UserEditorPageComponent,
        title: 'User editor | Team Project Tracker'
      },
      {
        path: 'projects',
        component: ProjectsPageComponent,
        title: 'Projects | Team Project Tracker'
      },
      {
        path: 'projects/:id',
        component: ProjectDetailPageComponent,
        title: 'Project detail | Team Project Tracker'
      },
      {
        path: 'projects/:id/edit',
        component: ProjectEditorPageComponent,
        title: 'Project editor | Team Project Tracker'
      },
      {
        path: 'tasks',
        component: TasksPageComponent,
        title: 'Tasks | Team Project Tracker'
      },
      {
        path: 'tasks/:id',
        component: TaskDetailPageComponent,
        title: 'Task detail | Team Project Tracker'
      },
      {
        path: 'tasks/:id/edit',
        component: TaskEditorPageComponent,
        title: 'Task editor | Team Project Tracker'
      },
      placeholderRoute('runtime', 'Runtime', 'Runtime page placeholder. This route will be migrated after the main CRUD feature flows are in place.'),
      {
        path: '**',
        redirectTo: ''
      }
    ]
  }
];
