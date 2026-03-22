# Angular frontend workspace

This workspace is the Angular conversion track for the sample task tracker frontend.

Current scope after Step 4:

- Angular workspace created alongside the existing React frontend
- standalone bootstrap, router, and application shell in place
- route skeleton matching the React frontend structure
- shared API models and central Angular service layer in place
- shared UI components and cross-cutting helpers ported:
  - page header
  - breadcrumbs
  - loading state
  - status message
  - entity link list
  - form card / form actions
  - date formatting helper
  - submit-state helper

Not included yet:

- real Teams, Users, Projects, Tasks, or Runtime feature pages
- reactive forms for editors
- task detail decomposition
- Angular Docker/dev workflow integration

## Install

```bash
cd frontend-angular
npm install
```

## Start the Angular app

```bash
npm start
```

## Build

```bash
npm run build
```
