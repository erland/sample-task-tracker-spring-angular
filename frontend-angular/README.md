# Angular frontend workspace

This workspace is the Angular conversion track for the sample task tracker frontend.

Current scope after Step 11:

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
- overview page now loads real backend data and renders a live Angular dashboard
- Teams feature ported end to end:
  - teams list
  - team detail
  - team create/edit with Angular reactive forms
- Users feature ported end to end:
  - users list
  - user detail
  - user create/edit with Angular reactive forms
- Projects feature ported end to end:
  - projects list
  - project detail
  - project create/edit with Angular reactive forms
- Tasks feature ported with decomposed detail experience:
  - tasks list
  - task create/edit with Angular reactive forms
  - task detail split into summary, labels, dependencies, comments, and attachments panels
- Runtime page ported and route parity completed for the Angular shell

Not included yet:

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


## Angular migration progress

Step 11 is now implemented: the Angular frontend now has a real runtime page and complete route parity with the React frontend.
