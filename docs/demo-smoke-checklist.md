# Demo Smoke Checklist

Use this checklist after starting the application with:

```bash
docker compose up --build
```

## Infrastructure

- [ ] PostgreSQL container starts successfully
- [ ] Backend container starts successfully
- [ ] Frontend container starts successfully

## Same-origin runtime

- [ ] Frontend loads at `http://localhost:8081`
- [ ] API is reachable through the same origin at `http://localhost:8081/api/...`
- [ ] Spring Boot health is reachable through the same origin at `http://localhost:8081/q/health`

Example:

```bash
curl http://localhost:8081/q/health
curl http://localhost:8081/api/health
```

## Baseline API data

- [ ] `GET /api/teams` returns seeded teams
- [ ] `GET /api/users` returns seeded users
- [ ] `GET /api/projects` returns seeded projects
- [ ] `GET /api/tasks` returns seeded tasks
- [ ] `GET /api/labels` returns seeded labels

Example:

```bash
curl http://localhost:8081/api/teams
curl http://localhost:8081/api/users
curl http://localhost:8081/api/projects
curl http://localhost:8081/api/tasks
curl http://localhost:8081/api/labels
```

## Frontend navigation

- [ ] Overview page loads
- [ ] Teams page loads
- [ ] Users page loads
- [ ] Projects page loads
- [ ] Tasks page loads
- [ ] Runtime page loads

Frontend URL:

```text
http://localhost:8081
```

## Frontend detail/edit flows

- [ ] Open a team detail page
- [ ] Open a user detail page
- [ ] Open a project detail page
- [ ] Open a task detail page
- [ ] Open a create form
- [ ] Open an edit form

## Rich task collaboration flows

On a task detail page:

- [ ] View labels
- [ ] Add or remove a label
- [ ] Add a comment
- [ ] Add an attachment metadata entry
- [ ] Add or remove a dependency

## Reset and reseed

If you need a clean demo environment:

```bash
docker compose down -v
docker compose up --build
```
