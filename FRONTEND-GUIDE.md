# algonyx-mini — Frontend Guide

How the frontend (`frontend/`) is built and how it handles sign-in. Everything here works the same
way in Algonyx's `apps/frontend`.

Contents:

1. [The layers: UI → Handler → Service → API](#1-the-layers-ui--handler--service--api)
2. [The fetch wrappers](#2-the-fetch-wrappers)
3. [The session token and the CSRF token](#3-the-session-token-and-the-csrf-token)
4. [The middleware: cookies and page access](#4-the-middleware-cookies-and-page-access)
5. [Checking auth in client and server components](#5-checking-auth-in-client-and-server-components)

---

## 1. The layers: UI → Handler → Service → API

Every feature lives in `modules/<feature>/`, split into layers. Each layer has one job and only
calls the layer directly below it.

```
                CHANGE (click, submit)            READ (page load)
                ──────────────────────            ────────────────
UI              components/                       components/
                   │                                 │
                   ▼                                 ▼
                handlers/      ← toast            hooks/         ← React Query
                   │                                 │
                   └──────────────┬──────────────────┘
                                  ▼
                               services/          ← check input, reshape reply
                                  │
                                  ▼
                               api/               ← one HTTP call
                                  │
                                  ▼
                         shared/api/fetch-with-cookies.ts  → backend
```

We'll follow **"Add task"** down the layers, then **"load the task list"**.

### UI — `components/`

Shows things and reacts to the user. To **change** data it calls a handler. To **read** data it
calls a hook. It never calls a service or the API directly.

```tsx
// modules/tasks/components/(header)/AddTask.tsx
const onSubmit = async (values) => {
  try {
    await handleCreateTask(values);   // ← handler
    reset();
    await refreshTasks();             // fetch the list again
  } catch (error) {
    // show the error under the input (ErrorMessage), not as a toast
  }
};
```

Components are split by role:

- **`pages/TasksPage.tsx`**: gets the data (from hooks) and chooses loading, error or content.
- **`pages/TasksPresenter.tsx`**: layout only. Gets data as props and places the sections.
- **`(header)/`, `(table)/`**: one folder per part of the screen.

### Handler — `handlers/`

The **toast boundary**, used for changes only. It calls the service and shows a success toast
with the backend's message. On error it shows an error toast and **throws the error again**, so
the component knows the change failed.

```ts
// modules/tasks/handlers/tasks.handlers.ts
export const handleDeleteTasks = async (taskIds: string[]) => {
  try {
    const result = await tasksService.deleteTasks({ taskIds });
    if (result) toast.success(result.message);   // "2 tasks deleted." — from the backend
    return result;
  } catch (error) {
    handleErrorToast(error);
    throw error;
  }
};
```

Rules:

- `toast` is imported **only** in `handlers/`.
- The toast text is always the backend's `message`. We never write our own.
- If the form already shows the error on screen, the handler does **not** toast it as well.
  `handleCreateTask` and `handleSignIn` have no `try/catch` for that reason.

There are no handlers for reads: a page load should never pop up a toast.

### Hook — `hooks/` (the read side)

Reads use React Query. The hook calls the service directly.

```ts
// modules/tasks/hooks/useTasksQuery.ts
useQuery({
  queryKey: [TASKS_QUERY_KEY, params.search, params.limit, params.offset],
  queryFn: () => tasksService.getTasks(params),
  placeholderData: keepPreviousData,
});
```

- Search, page size and page number come from the **URL** (`useTasksQueryParams`), not from
  `useState`. Changing the URL changes the `queryKey`, and React Query fetches again on its own.
- After a change, call `queryClient.invalidateQueries({ queryKey: [TASKS_QUERY_KEY] })`, and
  the list reloads.
- Two components using the same hook with the same params share **one** request.

### Service — `services/`

The frontend's business logic. Plain async functions: no React, no toast, no `fetch()`.

```ts
// modules/tasks/services/tasks-service.ts
export async function createTask(payload) {
  try {
    return await tasksApi.createTask(CreateTaskPayloadValidationSchema.parse(payload)); // check input
  } catch (error) {
    wrapZodError(error);
  }
}

export async function getTasks(params) {
  const { data } = await tasksApi.getTasks(params);
  return { tasks: data.tasks.map(row => ({ ...row, createdAt: new Date(row.createdAt) })), // reshape
           pagination: data.pagination };
}
```

### API — `api/`

One function per endpoint. It sends the request through the fetch wrapper. If the reply is not
OK, it **throws** an error that carries the backend's message and the HTTP status. It doesn't
validate, reshape or toast.

```ts
// modules/tasks/api/tasks-api.ts
export async function deleteTasks(payload) {
  const response = await api.delete(TASK_ENDPOINTS.DELETE, payload);
  if (!response.ok) throw await createApiErrorFromResponse(response);
  return response.json();
}
```

Endpoint paths live in `api/api-constants.ts`, as plain strings with no logic.

### Who may call whom

```
ALLOWED                                   NOT ALLOWED
Component → Handler → Service → API       Component → Service / API   (skips a layer)
Component → Hook    → Service → API       Handler   → API             (skips the service)
Context   → Hook                          Context   → Service / API   (contexts don't fetch)
Any layer → utils/                        Service   → Component / Hook (upward)
```

---

## 2. The fetch wrappers

`fetch()` is never called directly in a module. There are two wrappers in `shared/api/`, one for
each place code can run:

| | `fetch-with-cookies.ts` | `fetch-with-cookies-server.ts` |
| --- | --- | --- |
| Runs in | the **browser** | the **Next.js server** (`'use server'`) |
| Used by | `modules/*/api/*-api.ts` | `modules/*/api/*-server-api.ts` |
| Called from | hooks, handlers (client components) | async Server Components |
| How cookies get sent | `credentials: 'include'`, so the browser adds them | reads `cookies()` from `next/headers` and writes the `Cookie` header itself |
| Where the CSRF token comes from | `document.cookie` | the same `cookies()` store |

Both wrappers do the same three things:

1. **Add the API base URL**, so the `api/` file passes only `/tasks/v1/tasks`.
2. **Send the cookies**, so the backend knows who you are.
3. **Add `x-csrf-token`** on `POST` / `PATCH` / `PUT` / `DELETE` (not on `GET`).

The browser wrapper also turns a failed connection into a friendly error: a 503 with
`SERVICE_UNAVAILABLE_MESSAGE`. It does the same when a proxy sends an HTML error page instead of
our JSON.

**Neither wrapper throws on a 4xx or 5xx.** It returns the `Response`, and the `api/` function
decides what to do with it.

```ts
// shared/api/fetch-with-cookies.ts (shortened)
export async function fetchWithCookies(path, init = {}) {
  const method = init.method?.toUpperCase() ?? 'GET';
  const needsCsrf = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const csrfToken = needsCsrf ? getCsrfToken() : null;      // read from document.cookie

  try {
    response = await fetch(`${CLIENT_API_URL}${path}`, {
      ...init,
      headers: { ...init.headers, ...(csrfToken && { 'x-csrf-token': csrfToken }) },
      credentials: 'include',                               // send cookies
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw createServiceUnavailableError();                  // server unreachable
  }
  ...
}

// Short forms the api/ files use:
api.get(path)   api.post(path, body)   api.patch(path, body)   api.delete(path, body)
```

```ts
// shared/api/fetch-with-cookies-server.ts (shortened)
'use server';
export async function fetchWithCookiesServer(path, init = {}) {
  const cookieStore = await cookies();                      // the incoming request's cookies
  return fetch(`${SERVER_API_URL}${path}`, {
    ...init,
    headers: { Cookie: cookieStore.toString(), ...init.headers, /* + x-csrf-token if needed */ },
    cache: 'no-store',
  });
}
```

**Why two files?** A server-only file must never end up in the browser bundle. So a module whose
client code already imports `api/<x>-api.ts` puts its server reads in a separate
`api/<x>-server-api.ts` (see `modules/admin/users/api/users-server-api.ts`).

**The URLs:**

- `NEXT_PUBLIC_API_URL` is used by the browser.
- `API_URL` is used by the server and the middleware.

Both default to `http://localhost:4100/api` (`shared/constants/api.ts`).

---

## 3. The session token and the CSRF token

The **backend** creates both tokens at sign-in and sends them as cookies. The frontend **never
creates, stores or deletes** them. There's nothing in `localStorage`, Redux or React state.

| Cookie | Holds | `httpOnly` | Can page JavaScript read it? | Its job |
| --- | --- | --- | --- | --- |
| `mini_session_token` | the session id | yes | **no** | tells the API who you are |
| `mini_csrf_token` | a random value tied to the session | no | **yes** | proves the request came from our own pages |

(Algonyx calls them `session_token` and `csrf_token`. The `mini_` prefix only stops the two apps
from overwriting each other's cookies on `localhost`.)

### Their life, step by step

```
SIGN IN
  SignInForm → handleSignIn → auth-service → auth-api → POST /auth/v1/sign-in
  API reply:  Set-Cookie: mini_session_token=…; HttpOnly
              Set-Cookie: mini_csrf_token=…
  The browser stores both. Our code doesn't touch them.
  SignInForm then: invalidateQueries([SESSION_QUERY_KEY]) → router.replace(callbackUrl)

EVERY REQUEST
  The browser attaches both cookies automatically (credentials: 'include').
  On POST/PATCH/DELETE, the fetch wrapper also copies mini_csrf_token → x-csrf-token header.
  The backend checks: does the header match the session's CSRF value? If not → 403.

SESSION EXPIRES (after 8 hours)
  Any API call → 401 "Your session has expired."
  useSessionQuery turns that 401 into `null`, so the user counts as signed out.
  The next private page you open → middleware sends you to sign-in.

SIGN OUT
  AppHeader → useUserAuth().logout → handleSignOut → POST /auth/v1/sign-out
  The API deletes the session and clears both cookies.
  logout() then: queryClient.clear() → router.replace('/auth/signin')
```

### See it live

Sign in as the member, open `/tasks` and watch the **API terminal**. In development it prints one
line per request (`backend/src/middleware/token-flow-logger.middleware.ts`):

```
PATCH /api/tasks/v1/tasks/88af…  200  from browser
      session: 3d4855… → member@algonyx.test   csrf: header 553b78… matches session ✓
POST /api/tasks/v1/tasks  201  from Next.js server
      session: 3d4855… → member@algonyx.test   csrf: header 553b78… matches session ✓
```

| Do this on `/tasks` | Wrapper | Who sends the tokens |
| --- | --- | --- |
| Tick a task's **Done** box | `fetchWithCookies`, called directly (`tasks-api.ts` → `updateTask`) | the **browser**: session cookie by itself, CSRF header copied from `document.cookie` |
| Click **Add sample task (via Next.js server)** | `fetchWithCookiesServer` (`tasks-server-api.ts` → `createTaskOnServer`, called by a Server Action) | the **Next.js server**: reads the cookies with `cookies()` and sends both itself |

Both lines show the **same** session and CSRF value. The API can't tell the two routes apart and
checks them the same way. You'll also see a `GET session-info … from Next.js server` line before
each page load: that's `middleware.ts` checking the session.

### Why CSRF needs the second cookie

The browser sends our cookies to our API **even when another website starts the request**. So
the session cookie alone can't prove the request is real. Another site can make the browser send
our cookies, but it **can't read** them. That means it can't copy `mini_csrf_token` into the
header, and the API refuses the request.

### Why the session token is `httpOnly`

If an attacker gets JavaScript onto the page (XSS, a script injection attack), that script still
can't read the session token, so it can't steal the sign-in.

### Cookies across ports

The site runs on `localhost:3100` and the API on `localhost:4100`. Browsers share cookies across
ports on the same host. So cookies set by the API are also sent to the Next.js server, and that's
how `middleware.ts` can see them.

---

## 4. The middleware: cookies and page access

`frontend/middleware.ts` runs **on the server before a private page renders**. It decides whether
you may see the page at all.

```
request for /tasks or /admin/...
   │
   ├─ 1. Is there a mini_session_token cookie?
   │       no  → redirect /auth/signin?callbackUrl=/tasks&error=login-required
   │
   ├─ 2. GET {API_URL}/auth/v1/session-info, forwarding the browser's Cookie header
   │       fetch failed / not JSON / 5xx → show /service-unavailable (cookies kept, reload to retry)
   │       401                          → redirect /auth/signin?...&error=session-expired
   │
   ├─ 3. Is this path in body.data.allowedRoutes?
   │       no  → redirect /access-denied
   │
   └─ 4. yes → NextResponse.next(): render the page
```

Things to know:

- Step 1 is cheap: no network call. It catches "never signed in" right away.
- Step 2 is the real check. Only the API knows whether a session is still valid.
- **`allowedRoutes`** comes from the API. The backend maps permissions to pages
  (`/tasks` needs `tasks:read`, `/admin/users` needs `admin:view-users`), so the frontend never
  works out roles itself.
- `callbackUrl` brings you back to the page you wanted after you sign in.
  `safeCallbackUrl()` only allows paths on our own site.
- **The matcher** at the bottom lists the private page folders:

  ```ts
  export const config = { matcher: ['/tasks/:path*', '/admin/:path*'] };
  ```

  A private folder **missing from this list is served with no check at all**. Add every new
  private folder here.
- The middleware only keeps people **off pages**. The data is protected by the backend, which
  checks the session and permissions on every API call.

---

## 5. Checking auth in client and server components

### Where auth state comes from

```
QueryProvider                 (providers/query-provider.tsx)  — one React Query cache
  └─ AuthProvider             (context/auth-context.tsx)
        uses useSessionQuery() → auth-service.getSessionInfo() → GET /auth/v1/session-info
        returns null on 401 (signed out is a normal state, not an error)
        └─ every component:  const { user, isAuthenticated, isLoading, can, logout } = useUserAuth();
```

`AuthProvider` must sit **inside** `QueryProvider` (see `app/layout.tsx`), because it uses React
Query. `useUserAuth()` throws an error if it's used outside the provider.

### Client components (`'use client'`)

They use the context, through `useUserAuth()`.

**Show or hide by permission**: `can(permission)`:

```tsx
// components/AppHeader.tsx
{can(PERMISSIONS.TASKS.READ) && <Link href="/tasks">Tasks</Link>}
{can(PERMISSIONS.ADMIN.VIEW_USERS) && <Link href="/admin/users">Users</Link>}

// modules/tasks/components/(header)/AddTask.tsx
if (!can(PERMISSIONS.TASKS.CREATE)) return null;   // the viewer doesn't see the form
```

**Show or hide per record**: use the flags the server put on each row. Don't rebuild the rule
in the browser:

```tsx
// modules/tasks/components/(table)/TaskRow.tsx
{task.canDelete && <DeleteTasks taskIds={[task.id]} />}
<ToggleTask task={task} />        // disabled when !task.canUpdate
```

**Signed in or not**: `isAuthenticated` and `isLoading`. The header shows the user's name and
"Sign out", or a "Sign in" link.

### Server components (async, no `'use client'`)

They **can't** use contexts or hooks. They rely on two things:

1. **The middleware already ran.** `/admin/users` only renders if `/admin/users` is in your
   `allowedRoutes`.
2. **The API checks again.** `UsersPageServer` → `users-service` → `users-server-api` →
   `fetchWithCookiesServer`, which forwards your cookies. If your session or permission is no
   longer valid, the API answers 401/403, `createApiErrorFromResponse` throws, and Next.js shows its
   error page.

```tsx
// modules/admin/users/components/pages/UsersPageServer.tsx
export default async function UsersPageServer() {
  const users = await usersService.getUsers();   // cookies forwarded by fetchWithCookiesServer
  return <UsersPresenter users={users} />;
}
```

### Side by side

| | Client component | Server component |
| --- | --- | --- |
| Example | `TasksPage`, `AddTask`, `AppHeader` | `UsersPageServer` |
| Who is the user? | `useUserAuth()` | no context: the middleware already checked |
| Hide a button | `can(...)`, row flags | `can()` isn't available; use flags from the server reply |
| Reads data with | hook → service → `fetch-with-cookies` | service → `fetch-with-cookies-server` |
| Session expired while on the page | API 401 → error shown inline (`TasksPage`) | API 401 → throws → Next.js error page |

### The one rule to remember

| Check | Real security? |
| --- | --- |
| Backend `isAuthenticated` / `hasPermission` / `authorize` | **yes**: the only real lock |
| Frontend `middleware.ts` | no: keeps you off pages that wouldn't work |
| Frontend `can()` and row flags | no: hides buttons that would fail anyway |

Hiding a button is for a tidy screen. If someone calls the API by hand, the backend still says no.

---

### Files to open next

- `shared/api/fetch-with-cookies.ts` and `shared/api/fetch-with-cookies-server.ts`
- `middleware.ts`
- `context/auth-context.tsx` and `modules/auth/hooks/useSessionQuery.ts`
- `modules/tasks/`: `api/` → `services/` → `handlers/` and `hooks/` → `components/`
