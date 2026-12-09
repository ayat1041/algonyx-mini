# algonyx-mini — Project Structure

A one-page map of the project. It explains what each folder is for and how the pieces work
together. For the full guide, with the rules, a step-by-step walkthrough and exercises, see
[README.md](README.md).

---

## What this project is

A small task-list app with two parts:

- **backend/** — an Express API. It signs users in, checks what they are allowed to do, and stores
  tasks (in memory, no database).
- **frontend/** — a Next.js website. It shows the pages, and talks to the API.

The two parts are **separate projects** that share nothing. Each has its own `package.json`,
lockfile, `node_modules` and copy of the endpoint types (`contracts/`). You install and run each
one in its own folder; see [README.md](README.md) section 1.

```
algonyx-mini/
├── backend/               Express API        → http://localhost:8000/api   (cd backend && pnpm dev)
├── frontend/              Next.js website    → http://localhost:3000       (cd frontend && pnpm dev)
├── GETTING-STARTED.md     how to install and run both apps
├── README.md              the full learning guide
├── PROJECT-STRUCTURE.md   this file
└── FRONTEND-GUIDE.md      frontend deep dive: layers, fetch wrappers, cookies, middleware, auth checks
```

---

## The system in five steps

1. You **sign in**. The API sets two cookies: `mini_session_token` (who you are) and
   `mini_csrf_token` (proves the request came from our own pages).
2. You **open a private page**. Before it loads, `frontend/middleware.ts` asks the API who you
   are and checks whether your role may open that page.
3. The page **reads data** in one of two ways: in the browser with React Query (`/tasks`), or on
   the server (`/admin/users`).
4. You **click a button**. The request goes down the frontend layers, through a fetch wrapper,
   to the API.
5. The API runs the request through a **chain of checks** (signed in? allowed? valid? exists?
   yours?), then does the work, and replies `{ success, message, data }`. The frontend shows the
   `message` exactly as sent.

---

## Backend — `backend/src/`

```
backend/src/
├── server.ts              Starts the server.
├── app.ts                 Global middleware (cors, json, cookies, CSRF), then routes, then error handler.
├── routes.ts              Mounts every module at /api/<domain>/v1.
│
├── middleware/            One file per check. Routes chain them in this order:
│   ├── authentication.middleware.ts     1. isAuthenticated   – who are you?            (401)
│   ├── permission.middleware.ts         2. hasPermission     – may you use this route? (403)
│   ├── validation.middleware.ts         3. validateRequest   – is the input valid?     (422)
│   ├── resolve-resource.middleware.ts   4. resolveResources  – does the record exist?  (404)
│   ├── authorize.middleware.ts          5. authorize         – may you touch THIS one? (403)
│   ├── csrf.middleware.ts               global – POST/PATCH/DELETE need x-csrf-token
│   └── error.middleware.ts              createError + the one place errors become replies
│
├── modules/               One folder per feature: modules/<domain>/F<id>-<name>/
│   ├── auth/F0001-session/          sign-in, sign-out, session-info
│   ├── tasks/F0002-task-management/ list, create, update, delete tasks
│   └── admin/F0003-user-list/       list users (admins only)
│       Each feature has:
│         <name>.routes.ts   the middleware chain for each endpoint
│         controllers/       one per endpoint — read the request, call the service, send the reply
│         services/          one per endpoint — the actual logic
│         repositories/      data access only this feature uses
│
├── policies/              "Is this record yours?" rules (task.policy.ts).
├── domain/                Data access several modules share (users, sessions).
├── contracts/             Request schemas (Zod) + reply types for every endpoint.
├── constants/             Permissions + roles, messages, cookie names.
├── data/                  The in-memory "database" + demo users and tasks.
├── utils/                 Small helpers: cookies, passwords, replies, permission lookups.
├── config/env.ts          Port, frontend address, session length.
└── types/express.d.ts     What each middleware stores in res.locals.
```

**How a request flows:** `app.ts` → `<name>.routes.ts` (middleware chain) → controller →
service → repository → `data/db.ts`.

---

## Frontend — `frontend/`

```
frontend/
├── middleware.ts          Runs before private pages: signed in? page allowed? Otherwise redirect.
│
├── app/                   ROUTES ONLY — each page.tsx just shows a component from modules/.
│   ├── layout.tsx               wraps every page in QueryProvider → AuthProvider → AppHeader
│   ├── page.tsx                 home (public)
│   ├── auth/signin/             sign-in page (public)
│   ├── tasks/                   tasks page (private) + layout.tsx that mounts the section context
│   ├── admin/users/             users page (private, admin only)
│   ├── access-denied/           where you land when your role can't open a page
│   └── service-unavailable/     shown when the API is down
│
├── modules/               ALL feature code. One folder per feature, same layers in each:
│   ├── tasks/             the main example (client-side reads)
│   ├── auth/              sign-in form, session hook, sign-out
│   └── admin/users/       server-side read example
│       Each module can have:
│         api/           one function per HTTP call (+ api-constants.ts for the paths)
│         services/      checks input, reshapes replies
│         handlers/      for changes: shows the success/error toast
│         hooks/         for reads: React Query + URL params
│         components/    pages/ (page + presenter), and folders per screen area
│         types/         types only this module uses
│         constants/     fixed values only this module uses (<topic>.constants.ts)
│         utils/         helpers + testids.ts (every data-testid the module renders)
│
├── shared/                Code many modules use.
│   ├── api/                     fetch-with-cookies.ts (browser) + fetch-with-cookies-server.ts (server)
│   ├── utils/                   error helpers, the error toast, testids for app-level components
│   ├── components/              ErrorMessage
│   └── constants/               API address, cookie names, permissions, messages
│
├── context/               auth-context.tsx — useUserAuth(): user, can(permission), logout
├── providers/             query-provider.tsx — the React Query cache
├── components/            AppHeader.tsx — app-wide header
└── contracts/             Copy of backend/src/contracts (same files, same names)
```

**How a click flows:** component → handler → service → api → fetch wrapper → API.

**How a read flows:** component → hook → service → api → fetch wrapper → API.

---

## Sign-in and permissions — in short

- Each user has **one role**: `admin`, `member` or `viewer`.
- Each role is a **list of permissions**, such as `tasks:create` (`backend/src/constants/permissions.ts`).
- Code checks **permissions**, never role names.

| Check                                   | Where                                   | Purpose                 |
| --------------------------------------- | --------------------------------------- | ----------------------- |
| Signed in?                              | backend `isAuthenticated`               | security                |
| Allowed on this route?                  | backend `hasPermission`                 | security                |
| Allowed on THIS record (owner/admin)?   | backend `authorize` + `task.policy.ts`  | security                |
| Allowed on this page?                   | frontend `middleware.ts` (`allowedRoutes`) | keeps you off pages  |
| Show this button?                       | frontend `can()` and `canUpdate`/`canDelete` on each row | tidy UI only |

Only the backend checks are real security. The frontend just hides what would fail anyway.

---

## Where to start reading

1. `backend/src/modules/tasks/F0002-task-management/tasks.routes.ts` — the middleware chain
2. `backend/src/middleware/` — each check, one file at a time
3. `frontend/modules/tasks/` — open the folders in this order: `api/` → `services/` →
   `handlers/` and `hooks/` → `components/`
4. `frontend/middleware.ts` and `frontend/context/auth-context.tsx`
5. Then [README.md](README.md) section 7, "Follow one click"
