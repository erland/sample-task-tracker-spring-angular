import { Routes } from '@angular/router';

import { AppShellComponent } from './core/layout/app-shell.component';
import { OverviewPageComponent } from './features/overview/overview-page.component';
import { PlaceholderPageComponent } from './features/placeholder/placeholder-page.component';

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
      placeholderRoute('teams', 'Teams', 'Teams list page placeholder. Step 6 will migrate the Teams feature end to end.'),
      placeholderRoute('teams/:id', 'Team detail', 'Team detail page placeholder. The detail view will be implemented during the Teams migration step.'),
      placeholderRoute('teams/:id/edit', 'Team editor', 'Team editor page placeholder. Create/edit behavior will be rebuilt with Angular reactive forms.'),
      placeholderRoute('users', 'Users', 'Users list page placeholder. Step 7 will migrate the Users feature end to end.'),
      placeholderRoute('users/:id', 'User detail', 'User detail page placeholder. The detail view will be implemented during the Users migration step.'),
      placeholderRoute('users/:id/edit', 'User editor', 'User editor page placeholder. Create/edit behavior will be rebuilt with Angular reactive forms.'),
      placeholderRoute('projects', 'Projects', 'Projects list page placeholder. Step 8 will migrate the Projects feature end to end.'),
      placeholderRoute('projects/:id', 'Project detail', 'Project detail page placeholder. The detail view will be implemented during the Projects migration step.'),
      placeholderRoute('projects/:id/edit', 'Project editor', 'Project editor page placeholder. Create/edit behavior will be rebuilt with Angular reactive forms.'),
      placeholderRoute('tasks', 'Tasks', 'Tasks list page placeholder. Step 9 will migrate list/editor flows before the detailed task view.'),
      placeholderRoute('tasks/:id', 'Task detail', 'Task detail page placeholder. Step 10 will decompose this route into smaller Angular components.'),
      placeholderRoute('tasks/:id/edit', 'Task editor', 'Task editor page placeholder. Create/edit behavior will be rebuilt with Angular reactive forms.'),
      placeholderRoute('runtime', 'Runtime', 'Runtime page placeholder. This route will be migrated after the main CRUD feature flows are in place.'),
      {
        path: '**',
        redirectTo: ''
      }
    ]
  }
];
