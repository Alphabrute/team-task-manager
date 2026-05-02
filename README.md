# Team Task Manager

Team Task Manager is a production-ready full-stack assessment app for coordinating project work with authentication, project-level roles, task assignment, and dashboard reporting. The app is built as a single deployable monorepo: Express exposes `/api` routes and serves the React production build in Railway production.

## Features

- Signup, login, logout, JWT auth, bcrypt password hashing
- Current user endpoint: `GET /api/auth/me`
- Project creation with automatic `ADMIN` membership
- Project member management by admin users
- Task creation, editing, deletion, assignment, priority, due date, and status tracking
- Role-based API permissions and role-aware frontend controls
- Dashboard metrics for total tasks, task status counts, admin workload by user, overdue tasks, upcoming tasks, and recent tasks
- PostgreSQL schema managed with Prisma migrations
- Seed data with demo users and sample project/task records
- Railway-ready build/start flow from one service

## Tech Stack

- Frontend: React, Vite, React Router, Axios
- Styling: Tailwind CSS, lucide-react icons
- Backend: Node.js, Express.js
- Database: PostgreSQL
- ORM: Prisma
- Authentication: JWT, bcrypt
- Deployment: Railway

## Project Structure

```text
team-task-manager/
  client/
    src/
      components/
      pages/
      context/
      api/
      utils/
      App.jsx
      main.jsx
      index.css
  server/
    src/
      controllers/
      middleware/
      routes/
      utils/
      index.js
    prisma/
      migrations/
      schema.prisma
      seed.js
  package.json
  README.md
  .env.example
  .gitignore
```

## Database Schema Overview

- `User`: account profile and hashed password
- `Project`: workspace created by a user
- `ProjectMember`: join table connecting users to projects with `ADMIN` or `MEMBER`
- `Task`: project task with assignee, creator, due date, priority, and status

Enums:

- `ProjectRole`: `ADMIN`, `MEMBER`
- `TaskPriority`: `LOW`, `MEDIUM`, `HIGH`
- `TaskStatus`: `TODO`, `IN_PROGRESS`, `DONE`

## Role-Based Permissions

| Capability | ADMIN | MEMBER |
| --- | --- | --- |
| View joined projects | Yes | Yes |
| View project details | Yes | Yes |
| Add project members | Yes | No |
| Remove project members | Yes | No |
| Create tasks | Yes | No |
| View tasks | All project tasks | Assigned tasks only |
| Edit task fields | All supported fields | Status only |
| Delete tasks | Yes | No |
| Dashboard scope | All tasks in admin projects plus assigned member tasks | Assigned tasks only |

## API Endpoints

Auth:

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

Projects:

- `POST /api/projects`
- `GET /api/projects`
- `GET /api/projects/:projectId`
- `POST /api/projects/:projectId/members`
- `DELETE /api/projects/:projectId/members/:userId`

Tasks:

- `POST /api/projects/:projectId/tasks`
- `GET /api/projects/:projectId/tasks`
- `PATCH /api/tasks/:taskId`
- `DELETE /api/tasks/:taskId`

Dashboard:

- `GET /api/dashboard`

Health:

- `GET /api/health`

All protected routes expect:

```http
Authorization: Bearer <jwt-token>
```

Error responses use:

```json
{
  "message": "Error message here"
}
```

## Environment Variables

Create `.env` in the root `team-task-manager/` folder:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/team_task_manager?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
PORT=5000
NODE_ENV=development
```

For Railway, set:

- `DATABASE_URL`: provided by the Railway PostgreSQL plugin
- `JWT_SECRET`: a long random secret
- `NODE_ENV`: `production`
- `PORT`: Railway sets this automatically, so you usually do not need to add it manually

## Local Setup

Prerequisites:

- Node.js 20+
- PostgreSQL running locally
- A database matching your `DATABASE_URL`

Commands:

```bash
cd team-task-manager
npm run install:all
cp .env.example .env
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Local URLs:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

## Production Build

```bash
npm run build
npm start
```

In production, Express serves:

- API routes under `/api`
- React build from `client/dist`

## Railway Deployment

1. Push this repository to GitHub.
2. Create a new Railway project from the GitHub repository.
3. Add a Railway PostgreSQL database.
4. Set the environment variables:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `NODE_ENV=production`
5. Use these Railway commands:

Build command:

```bash
npm run build
```

Start command:

```bash
npm run prisma:deploy --workspace server && npm start
```

Optional seed command after deployment:

```bash
npm run prisma:seed --workspace server
```

## Demo Credentials

Seeded users:

- Admin: `admin@example.com` / `password123`
- Member 1: `member1@example.com` / `password123`
- Member 2: `member2@example.com` / `password123`

## Screenshots

Add screenshots after running the app:

- Login page
- Dashboard
- Projects page
- Project detail as admin
- Project detail as member

## Demo Video Guide

1. Start with the login page and mention React/Vite frontend, Express backend, PostgreSQL, Prisma, JWT, and bcrypt.
2. Login as `admin@example.com` and show the dashboard cards, status breakdown, overdue tasks, and tasks per user.
3. Open the sample project and show the member list, admin badge, Add Member button, Create Task button, edit controls, delete controls, and assignment dropdown.
4. Create a new project to show that the creator automatically becomes project admin.
5. Add a seeded member by email, then create a task assigned to that member.
6. Logout and login as `member1@example.com`.
7. Show that member users see only assigned tasks and can update task status only.
8. Briefly open the README and explain Railway deployment: PostgreSQL plugin, environment variables, build command, and start command.

## Code Quality Notes

- Controllers, routes, middleware, and utilities are separated in the backend.
- API authorization is enforced on the server, not only hidden in the UI.
- Frontend uses `AuthContext`, protected routes, centralized Axios client, loading states, and visible success/error messages.
- Prisma migrations are committed so Railway can run `prisma migrate deploy`.
