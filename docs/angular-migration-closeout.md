# Angular migration closeout

This package reflects the final migration state:

- `frontend-angular/` is the active frontend
- `docker-compose.yml` now serves Angular as the default UI
- the previous React app has been moved to `frontend-react-archived/`
- local development, test, and Docker instructions now point to Angular first

Recommended verification after unpacking:

```bash
cd frontend-angular
npm install
npm run build
npm run test:run
```

Then verify the integrated stack:

```bash
docker compose up --build
```

Open `http://localhost:8081` and confirm:

- overview/dashboard loads
- teams, users, projects, tasks, and runtime routes work
- task detail supports labels, comments, attachments, and dependencies
- backend health is reachable through `/q/health`
