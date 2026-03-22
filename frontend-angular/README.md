# Angular frontend workspace

This workspace is the Angular conversion track for the sample task tracker frontend.

Current scope after Step 12:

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
- Angular unit test safety net added:
  - API error mapping tests
  - date formatting tests
  - submit-state helper tests
  - task detail store tests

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

## Test

```bash
npm install
npm run test:run
```

## Angular migration progress

Step 12 is now implemented: the Angular frontend now includes a focused unit-test safety net around shared helpers and the decomposed task detail store.

Build note: Angular 21.2.x expects a Vitest 4 peer when Vitest is installed. The frontend-angular workspace now pins `vitest` to `^4.1.0` to avoid the npm `ERESOLVE` conflict seen with Vitest 3.
