# algonyx-mini

A tiny app built **exactly like Algonyx**, so you can learn the structure before you open the big
codebase. It has one Express API, one Next.js frontend, sign-in, three roles and a task list.

Everything you learn here works the same way in `apps/backend` and `apps/frontend`. The file
names, folder names and rules match. The table at the end shows where each piece lives in
Algonyx.

**To run it:** [GETTING-STARTED.md](GETTING-STARTED.md).

New here? Read the one-page map first: [PROJECT-STRUCTURE.md](PROJECT-STRUCTURE.md).

**Frontend session — read in this order:**

| Topic | Where |
| --- | --- |
| Folder structure | [PROJECT-STRUCTURE.md](PROJECT-STRUCTURE.md) → "Frontend" |
| Layers and their purpose | [FRONTEND-GUIDE.md §1](FRONTEND-GUIDE.md#1-the-layers-ui--handler--service--api) |
| Fetch functions | [FRONTEND-GUIDE.md §2](FRONTEND-GUIDE.md#2-the-fetch-wrappers) and §3 (cookies, CSRF) |
| Middleware | [FRONTEND-GUIDE.md §4](FRONTEND-GUIDE.md#4-the-middleware-cookies-and-page-access) |
| Auth context | [FRONTEND-GUIDE.md §5](FRONTEND-GUIDE.md#5-checking-auth-in-client-and-server-components) |
| Error handling | [FRONTEND-GUIDE.md §6](FRONTEND-GUIDE.md#6-error-handling) |
| Data test ids | [FRONTEND-GUIDE.md §7](FRONTEND-GUIDE.md#7-data-test-ids) |
| Constants | [FRONTEND-GUIDE.md §8](FRONTEND-GUIDE.md#8-constants) |

**Skip for now:** how types and validation schemas are stored: the `contracts/` folders, each
module's `types/` folder, and the Zod schemas (`…ValidationSchema`). You'll see them in many files;
treat them as "the shape of the data" and move on.

---

## 1. Run it

The backend and the frontend are two **separate projects**. Each has its own `package.json`,
lockfile and `node_modules`, and you install and start each one in its own folder and terminal.

```bash
# Terminal 1 — API → http://localhost:8000/api
cd algonyx-mini/backend
pnpm install --ignore-workspace
pnpm dev

# Terminal 2 — website → http://localhost:3000
cd algonyx-mini/frontend
pnpm install --ignore-workspace
pnpm dev
```

**Why `--ignore-workspace`?** algonyx-mini sits inside the Algonyx repo, which has its own
`pnpm-workspace.yaml` higher up. Without the flag, pnpm walks up, finds that file and installs the
whole Algonyx monorepo instead of this app. If algonyx-mini is copied out on its own, plain
`pnpm install` works.

Settings live in each app's `.env` (`backend/.env`: port and allowed frontend address;
`frontend/.env`: the API address). They're committed with working values, so there's nothing to
set up. In the frontend, personal changes can go in `.env.local` (ignored by git). There's no database: data
lives in memory, so restarting the API resets it.

| Email                 | Role   | What they can do                                   |
| --------------------- | ------ | -------------------------------------------------- |
| `admin@algonyx.test`  | admin  | everything, on anyone's task, plus the Users page   |
| `member@algonyx.test` | member | see tasks, add tasks, edit/delete **their own**    |
| `viewer@algonyx.test` | viewer | see tasks only                                     |

Password for all three: `Password123!`

**Try this first:** sign in as each user, one after another. Watch which buttons appear and
disappear, then open `/admin/users` as the member. Every difference you see comes from the
permission system explained in section 5.

> **Ports:** the website uses 3000, like the Algonyx frontend, so stop Algonyx's dev server before
> starting this one. The cookie names (`mini_session_token`, `mini_csrf_token`) differ from
> Algonyx's (`session_token`, `csrf_token`), so signing in here won't sign you out of Algonyx.

---

## 2. The big picture

One click, from the browser to the data and back:

```
 BROWSER                                    NEXT.JS (frontend/)
 ───────                                    ───────────────────
 opens /tasks ───────────────────────────►  middleware.ts        signed in? allowed on this page?
                                              │
                                              ▼
                                            app/tasks/page.tsx   routes only, no logic
                                              │
                                              ▼
                                            modules/tasks/...    component → handler/hook → service → api
                                              │
                                              ▼
                                            shared/api/fetch-with-cookies.ts   adds cookies + CSRF header
                                              │
 ════════════════════════ HTTP ══════════════╪═════════════════════════════════════════════
                                              ▼
                                            EXPRESS (backend/)
                                            ─────────────────
                                            app.ts               global middleware (cors, json, cookies, csrf)
                                              │
                                              ▼
                                            tasks.routes.ts      route chain:
                                                                 isAuthenticated → hasPermission → validateRequest
                                                                 → resolveResources → authorize
                                              │
                                              ▼
                                            controller → service → repository → data
                                              │
                                              ▼
                                            { success, message, data }  ──► back up the same way
```

Two simple ideas hold it all together:

1. **Each layer has one job, and only talks to the layer directly below it.**
2. **Every reply has the same shape:** `{ success: true, message, data }` or `{ success: false, message }`.
   The `message` is what the user sees. The frontend never writes its own.

---

## 3. Frontend (`frontend/`)

### Folders

```
frontend/
├── app/                    ROUTES ONLY. page.tsx + layout.tsx. No logic — they just pick a module component.
├── middleware.ts           Runs before every private page: session check + page permission check.
├── modules/                ALL the real code, one folder per feature.
│   ├── auth/               sign-in form, session hook, sign-out
│   ├── tasks/              the full example — read this one first
│   └── admin/users/        a page that reads on the SERVER (no React Query)
├── shared/                 Used by many modules.
│   ├── api/                the two fetch wrappers
│   ├── utils/              error helpers (create errors, show error toasts)
│   ├── components/         ErrorMessage
│   └── constants/          API URL, cookie names, permissions, messages
├── context/                Global contexts — auth-context.tsx (who is signed in)
├── providers/              query-provider.tsx (the React Query cache)
├── components/             App-wide components (AppHeader)
└── contracts/              Request schemas + reply types of every endpoint (a copy — see section 6)
```

### Inside a module — the layers

Open `modules/tasks/`. Every module uses these folders (only the ones it needs):

```
modules/tasks/
├── api/            1. API         one function per HTTP call
├── services/       2. SERVICE     check input, reshape replies
├── handlers/       3. HANDLER     toast on success/error   (changes only)
├── hooks/          3. HOOK        React Query reads + URL params   (reads only)
├── components/     4. COMPONENT   what you see
│   ├── pages/        TasksPage (gets the data) → TasksPresenter (layout only)
│   ├── (header)/     search box, add form
│   └── (table)/      table, rows, buttons, + TasksSectionContext
├── types/          types only this module uses
├── constants/      fixed values only this module uses
└── utils/          pure helpers + testids.ts
```

| Layer         | Its one job                                                                           | Never does                         |
| ------------- | ------------------------------------------------------------------------------------- | ---------------------------------- |
| `api/`        | Send the request through the fetch wrapper. Not OK? `throw createApiErrorFromResponse` | validation, reshaping, toasts      |
| `services/`   | Check input with the Zod schema, call `api/`, reshape the reply for the UI            | React, toasts, `fetch()`           |
| `handlers/`   | For **changes**: call the service, `toast.success(message)`, on error toast + re-throw | fetch, reshape                     |
| `hooks/`      | For **reads**: `useQuery` → service. Also reads URL params                            | toasts (a page load never toasts)  |
| `components/` | Show things, react to clicks. Call a **handler** to change, a **hook** to read        | call `services/` or `api/` directly |

### The two flows — learn these by heart

```
CHANGE (click "Delete")                    READ (open the page)
Component  DeleteTasks.tsx                 Component  TasksPage.tsx
   ↓                                          ↓
Handler    tasks.handlers.ts   ← toast     Hook       useTasksQuery.ts   ← React Query cache
   ↓                                          ↓
Service    tasks-service.ts                Service    tasks-service.ts
   ↓                                          ↓
API        tasks-api.ts                    API        tasks-api.ts
```

### The rules (same as Algonyx)

- **Toast rule** — `toast` from `sonner` is imported only in `handlers/`. Its text is always the
  backend's `message`.
- **One error, one place** — if the form shows the error (sign-in, add task), the handler does
  **not** toast it. See `handleSignIn` and `handleCreateTask`.
- **Read vs change** — reads go through a hook and show errors inline. Changes go through a handler.
  There is no "read handler".
- **URL state** — search, page size and page number live in the URL (`?search=&limit=&offset=`), not
  in `useState`. `useTasksQueryParams` reads them. Changing the URL changes the query key, and React
  Query fetches again on its own.
- **Suspense** — anything that reads the URL (`useSearchParams`) must be inside `<Suspense>`.
  See `app/tasks/layout.tsx`.
- **Presenter** — a `pages/<X>Presenter.tsx` only does layout. It gets data as props.
- **One action, one file** — `DeleteTasks.tsx` is used by a row (`[id]`) and by the bulk bar
  (`[id1, id2]`). Not two components.
- **Test ids** — every `data-testid` comes from `utils/testids.ts`.

### Fetch wrappers — two of them, on purpose

| File                                       | Runs in             | Used by                                    | Gets cookies from        |
| ------------------------------------------ | ------------------- | ------------------------------------------ | ------------------------ |
| `shared/api/fetch-with-cookies.ts`         | the browser         | `modules/*/api/*-api.ts` (hooks, clicks)   | the browser (`credentials: 'include'`) |
| `shared/api/fetch-with-cookies-server.ts`  | the Next.js server  | `modules/*/api/*-server-api.ts`            | `cookies()` from `next/headers` |

Both add the API base URL and the `x-csrf-token` header on POST/PATCH/DELETE. The browser one also
turns "server unreachable" into a friendly 503 error. Neither throws on a 4xx — the `api/` function
decides that.

Compare the two read styles:

- `/tasks` — **client read**: `TasksPage` (client component) → `useTasksQuery` → service → `tasks-api.ts`.
- `/admin/users` — **server read**: `UsersPageServer` (async server component) → service → `users-server-api.ts`.

### Contexts — two kinds

- **Global:** `context/auth-context.tsx` — `useUserAuth()` gives `{ user, isAuthenticated, can, logout }`
  anywhere. It doesn't fetch by itself; it uses the `useSessionQuery` hook.
- **Section:** `modules/tasks/components/(table)/TasksSectionContext.tsx` — "which rows are
  selected", shared by the table and the bulk bar (siblings). It lives next to the section that uses it.

Both throw a clear error if you use the hook outside its provider.

### Next.js middleware (`middleware.ts`)

Runs on the server **before** a private page renders:

1. No session cookie → `/auth/signin?error=login-required`
2. Calls `GET /auth/v1/session-info` with the browser's cookies.
   API down → `/service-unavailable`. 401 → `/auth/signin?error=session-expired`.
3. Page not in `allowedRoutes` → `/access-denied`.

Every private page folder must be in `config.matcher` at the bottom. A missing one is served with no check.

---

## 4. Backend (`backend/`)

### Folders

```
backend/src/
├── server.ts               starts the server
├── app.ts                  global middleware + routes + error handler
├── routes.ts               mounts each module at /api/<domain>/v1
├── middleware/             the chain pieces (one file each)
├── policies/               "may this user do X to THIS record?" rules
├── modules/<domain>/F<id>-<feature>/
│   ├── <feature>.routes.ts      the middleware chain for each endpoint
│   ├── controllers/             one file per endpoint — req/res work only
│   ├── services/                one file per endpoint — the logic
│   └── repositories/            data access used only by this feature
├── domain/                 data access used by several modules (users, sessions)
├── contracts/              request schemas + reply types
├── constants/              permissions, roles, messages, cookie names
├── data/                   the in-memory "database"
└── utils/                  small helpers (cookies, passwords, replies)
```

### The middleware chain — always in this order

Open `modules/tasks/F0002-task-management/tasks.routes.ts`:

```ts
router.patch(
  '/tasks/:taskId',
  isAuthenticated(),                                 // 1. who are you?         no → 401
  hasPermission(PERMISSIONS.TASKS.UPDATE_OWN),       // 2. this route at all?   no → 403
  validateRequest(UpdateTaskPayloadValidationSchema),// 3. good input?          no → 422
  resolveResources(tasksExist, 'taskId'),            // 4. does it exist?       no → 404
  authorize(taskPolicy, 'update'),                   // 5. THIS record?         no → 403
  updateTaskController                               // 6. do it
);
```

Each step puts its result in `res.locals` for the next one (`userId`, `permissions`, `validated`,
`resourceData`). The controller reads from `res.locals` — it doesn't load the task again.

Leave out steps a route doesn't need (a list has no single record, so no 4 and 5), but **never
change the order**.

Before any route, `app.ts` runs the **global** middleware for every request: `cors` → `express.json`
→ `cookieParser` → `csrfProtection`. After all routes: `notFoundHandler` → `errorHandler`.

### Errors

Throw anywhere: `throw createError.forbidden(ERROR_MESSAGES.PERMISSION_DENIED, 'log-only detail')`.
Express 5 passes it to `errorHandler`, which replies `{ success: false, message }` with the right
status. The second argument goes to the server log only, never to the user. No try/catch in
controllers.

### Controller vs service vs repository

- **Controller** — reads `res.locals`, calls the service, sends the reply. No rules.
- **Service** — the logic. Gets already-checked, already-loaded data.
- **Repository / domain** — the only code that touches the data.

---

## 5. Permissions — how one rule shows up in four places

A user has **one role**. A role is a **list of permissions** (`constants/permissions.ts`). Code
always checks a **permission**, never a role name.

| Where                         | What it checks                                         | What happens                |
| ----------------------------- | ------------------------------------------------------ | --------------------------- |
| backend `hasPermission()`     | "Does this user have `tasks:create`?"                  | 403 — **real security**     |
| backend `authorize()` + policy | "Is this task theirs (or are they admin)?"            | 403 — **real security**     |
| frontend `middleware.ts`      | "Is `/admin/users` in `allowedRoutes`?"                | redirect to `/access-denied` |
| frontend `can()` + row flags  | "Show the Add form? Show Delete on this row?"          | button hidden — **tidy UI only** |

The backend is the only real lock. The frontend checks keep people from seeing buttons that would
fail anyway. Try it: as the viewer, run the `curl` below with your cookie — the API still says 403.

**Row flags:** the list reply has `canUpdate` / `canDelete` on every row. The backend fills them
using the **same** `taskPolicy` the PATCH/DELETE routes use, so the rule is written once. The
frontend just reads the flags.

**allowedRoutes:** `FRONTEND_ROUTE_PERMISSIONS` maps a page to a permission. `session-info` turns
the user's permissions into a list of pages, and the frontend middleware checks the list.

**CSRF:** the `session_token` cookie is `httpOnly` (JavaScript can't read it). The `csrf_token`
cookie is readable, and our fetch wrapper copies it into the `x-csrf-token` header. Another website
can make the browser send our cookies, but it can't read them to set that header — so
`csrfProtection` refuses its POST/PATCH/DELETE.

---

## 6. What's simpler than Algonyx

| algonyx-mini                                        | Algonyx                                                              |
| --------------------------------------------------- | -------------------------------------------------------------------- |
| `backend/src/contracts` + a **copy** in `frontend/contracts` | **one** copy in `packages/schemas-types`, imported by both apps |
| `shared/utils/error-handling.ts`, `error-handlers.tsx` | `@repo/utilities/error-handling`, `@repo/utilities/error-handlers` |
| `shared/api/fetch-with-cookies*.ts`                 | `@repo/utilities/fetch-with-cookies*`                                |
| `shared/constants/permissions.ts`                   | `PERMISSIONS` from `@repo/constants`                                 |
| `shared/components/ErrorMessage.tsx`, plain inputs  | `@repo/ui` — `ErrorMessage`, `GenericForm` + fields, table kit       |
| roles/permissions as a constant                     | roles/permissions in the database (user-management module)           |
| in-memory `data/db.ts`                              | PostgreSQL + Drizzle, migrations                                     |
| `validateRequest()` middleware                      | the controller calls `validateZodSchema`                             |
| auth context keeps the user in React Query          | auth context keeps the user in Redux                                 |
| `window.confirm`                                    | `ConfirmDeleteDialog`                                                |
| no session rotation, no rate limits, no Swagger     | all of these                                                         |

The **structure** is the same — only the tools are smaller. If you change a contract here,
remember to change both copies. That pain is exactly why Algonyx has `packages/`.

### Where to find each piece in Algonyx

| Here                                             | In Algonyx                                                     |
| ------------------------------------------------ | -------------------------------------------------------------- |
| `frontend/middleware.ts`                         | `apps/frontend/middleware.ts`                                  |
| `frontend/context/auth-context.tsx`              | `apps/frontend/context/auth-context.tsx`                       |
| `frontend/providers/query-provider.tsx`          | `apps/frontend/providers/query-provider.tsx`                   |
| `frontend/modules/tasks/`                        | `apps/frontend/modules/agencies/talents/` (the reference table module) |
| `frontend/modules/admin/users/` (server read)    | `apps/frontend/modules/clients/shortlists/`                    |
| `backend/src/middleware/*`                       | `apps/backend/src/middleware/*`                                |
| `backend/src/modules/tasks/F0002-task-management/` | `apps/backend/src/modules/admin/F4006-rate-limits-management/` |
| `backend/src/policies/`                          | `apps/backend/src/policies/`                                   |
| `backend/src/domain/`                            | `apps/backend/src/domain/`                                     |
| Layer rules (section 3)                          | `apps/frontend/instructions/module-architecture-and-layers.instructions.md` |
| Middleware order (section 4)                     | `.github/instructions/api-workflow.instructions.md`            |

---

## 7. Follow one click — "Delete" on a row

Open these files in order and read each one. That's the whole system.

1. `frontend/modules/tasks/components/(table)/TaskRow.tsx` — shows Delete only if `task.canDelete`
2. `frontend/modules/tasks/components/(table)/DeleteTasks.tsx` — asks to confirm, calls the handler
3. `frontend/modules/tasks/handlers/tasks.handlers.ts` → `handleDeleteTasks` — toast boundary
4. `frontend/modules/tasks/services/tasks-service.ts` → `deleteTasks` — Zod check
5. `frontend/modules/tasks/api/tasks-api.ts` → `deleteTasks` — HTTP call
6. `frontend/shared/api/fetch-with-cookies.ts` — adds cookies + `x-csrf-token`
7. `backend/src/app.ts` — cors, json, cookies, **csrfProtection**
8. `backend/src/modules/tasks/F0002-task-management/tasks.routes.ts` — the `router.delete` chain
9. `backend/src/middleware/*.ts` — each step of that chain
10. `backend/src/policies/task.policy.ts` — `delete` rule
11. `.../controllers/delete-tasks.controller.ts` → `.../services/delete-tasks.service.ts` → `.../repositories/tasks.persistence.ts`
12. Back in `DeleteTasks.tsx`: `clearSelection()` + `refreshTasks()` → React Query fetches the list again

Try the API by hand (after signing in, copy the two cookie values from the browser dev tools):

```bash
curl -X DELETE http://localhost:8000/api/tasks/v1/tasks \
  -H 'Content-Type: application/json' \
  -H 'Cookie: mini_session_token=<...>' \
  -H 'x-csrf-token: <mini_csrf_token value>' \
  -d '{"taskIds":["<id>"]}'
```

---

## 8. Exercises

Do them in order. Each one touches every layer, so you'll go through the whole stack each time.

1. **Read only.** Sign in as the member. Find the exact line that makes the Delete button
   disappear on Ada's tasks. Then find the line that would refuse the request if the button were
   there.
2. **New message.** Change "Task created." to "Nice — task added." Where did you change it? Why
   didn't you touch the frontend?
3. **New field.** Add `priority: 'low' | 'medium' | 'high'` to tasks: table type → both contracts →
   repository → service → API → service → form → row. Count the layers you touched.
4. **New permission.** Add `tasks:complete-any`, give it to a new role `lead`, and let a lead
   mark anyone's task as done (but not delete it). Touch only `constants/permissions.ts` and
   `policies/task.policy.ts` on the backend — the frontend should just work. Why does it?
5. **New page.** Add `/tasks/mine` that lists only your tasks. Add the backend filter, the frontend
   page, `allowedRoutes`, and check whether `middleware.ts` needs a change.
6. **Break it on purpose.** Remove `isAuthenticated()` from one route and call it. Remove the
   `<Suspense>` from `app/tasks/layout.tsx` and run `pnpm build` in `frontend/`.
   Read the errors.
