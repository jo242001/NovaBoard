# NovaBoard

A modern project-management dashboard in the spirit of Linear and Jira: Kanban board, task tracking, analytics, activity feed and team view. Built with React 19 and strict TypeScript, with a mock backend so it runs with **no server, no accounts and no secrets**.

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-v6-007fff?logo=mui&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-vitest-6e9f18?logo=vitest&logoColor=white)

## Features

- **Dashboard**: stat cards, status/priority charts, 14-day trend, team workload, "needs attention" list and recent activity.
- **Kanban board**: drag and drop (mouse, touch and keyboard) with screen-reader announcements and optimistic updates.
- **Task management**: create, edit and delete, with search, filters, sorting and CSV export.
- **Undo**: status moves and deletes show an "Undo" toast.
- **Command palette**: `Ctrl/⌘ + K` to jump anywhere or run a command; `C` opens a new task.
- **Auth and roles**: login, register, forgot password. Admins can delete tasks and reset demo data; members cannot (enforced in both UI and service layer).
- **Polish**: light/dark theme, collapsible sidebar, notifications menu, responsive layout, reduced-motion support, skip link.
- **Resilience**: skeleton loaders on every page, toast notifications, and error boundaries at app, page and widget level with retry.

## Tech stack

| Area          | Choice                                                                     |
| ------------- | -------------------------------------------------------------------------- |
| UI            | React 19, MUI v6, Inter Variable, custom Linear-style theme                |
| Language      | TypeScript 6 (strict, `noUncheckedIndexedAccess`)                          |
| Client state  | Redux Toolkit (auth, UI, filters) with listener middleware for persistence |
| Server state  | TanStack Query v5 (caching, optimistic updates, rollback)                  |
| Routing       | React Router v7, lazy-loaded routes                                        |
| Charts        | Chart.js (lazy-loaded)                                                     |
| Drag and drop | `@dnd-kit/core`                                                            |
| Toasts        | Sonner                                                                     |
| Tooling       | Vite 8, Vitest, ESLint, Prettier                                           |

## Architecture

```mermaid
flowchart LR
  UI[Pages and components] --> Hooks[Query and mutation hooks]
  UI --> Store[Redux store: auth, ui, filters]
  Hooks --> Cache[TanStack Query cache]
  Hooks --> Services[Service layer]
  Services --> Client[mockRequest: latency, failures, clone]
  Client --> DB[(In-browser DB in localStorage)]
```

**Update flow (drag a card to a new column):**

```mermaid
sequenceDiagram
  participant U as User
  participant B as KanbanBoard
  participant Q as Query cache
  participant S as taskService
  U->>B: Drop card on column
  B->>Q: Optimistically set new status
  B->>S: update(task)
  alt success
    S-->>Q: Invalidate and refetch
    Q-->>U: Toast with Undo
  else failure
    S-->>Q: Roll back snapshot
    Q-->>U: Error toast
  end
```

### Design decisions

- **Service layer boundary**: UI never touches the database; it calls services that return promises, so swapping in a real REST API means changing only `src/services`.
- **Shared pure logic**: `applyTaskChanges` is used by both the service and the optimistic update so they cannot disagree.
- **Permissions twice**: checked in the UI (hide actions) and in services (reject calls).
- **Mock backend realism**: jittered latency, optional random 503s, `structuredClone` of results, and localStorage persistence.

## Project structure

```
src/
  components/   common, feedback (error boundaries), skeletons, layout, tasks, kanban, dashboard, team
  config/       typed environment access
  constants/    routes, task metadata, permissions
  hooks/        redux, auth, permissions, queries/ (TanStack Query hooks)
  layouts/      AppLayout, AuthLayout
  pages/        route-level screens
  providers/    Redux, Query, Theme, Toaster
  routes/       router and route guards
  services/     API facade, mock client, seed data, query client
  store/        slices and listener middleware
  theme/        design tokens and MUI theme
  types/        shared domain types
  utils/        pure helpers (task, stats, csv, jwt, validation)
```

## Getting started

Requires Node.js 20.19+.

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

### Demo accounts

| Role   | Email                 | Password   |
| ------ | --------------------- | ---------- |
| Admin  | `admin@novaboard.com` | `admin123` |
| Member | `jane@novaboard.com`  | `user123`  |

These are fake accounts that exist only in the bundled mock data.

### Scripts

| Command                           | Purpose                                |
| --------------------------------- | -------------------------------------- |
| `npm run dev`                     | Start the dev server                   |
| `npm run build`                   | Typecheck and build for production     |
| `npm run preview`                 | Serve the production build             |
| `npm run typecheck`               | TypeScript project check               |
| `npm run lint`                    | ESLint                                 |
| `npm test`                        | Run unit tests once                    |
| `npm run test:watch`              | Tests in watch mode                    |
| `npm run format` / `format:check` | Prettier                               |
| `npm run check`                   | Typecheck, lint, test and format check |

### Environment variables

Copy `.env.example` to `.env` to change the mock backend behaviour.

| Variable                 | Default | Description                                                              |
| ------------------------ | ------- | ------------------------------------------------------------------------ |
| `VITE_MOCK_LATENCY_MS`   | `450`   | Simulated network latency (set higher to see skeletons)                  |
| `VITE_MOCK_FAILURE_RATE` | `0`     | Fraction (0 to 1) of requests that fail with a 503 (to see error states) |

## Testing

Vitest covers the pure utilities (tasks, stats, CSV, JWT, validation, activity grouping) and the service layer (permissions, CRUD, undo, auth).

```bash
npm test
```

## Deployment

It is a static single-page app; `vercel.json` already contains the SPA rewrite and cache/security headers.

**Vercel:** import the repository, keep the Vite defaults (build `npm run build`, output `dist`), and deploy.

**Any static host:** run `npm run build` and serve `dist/` with a fallback to `index.html` for unknown routes.

CI (`.github/workflows/ci.yml`) runs typecheck, lint, tests, format check and build on every push and pull request.

## Limitations

- Data lives in the browser's `localStorage`; there is no real backend.
- The login token is an unsigned mock JWT and is **not** secure. A real backend must issue and verify signed tokens.
