# Getting started

How to run algonyx-mini on your computer. It takes about 2 minutes.

## 1. What you need

| Tool | Version | Check with |
| --- | --- | --- |
| Node.js | **20.6 or newer** (22 recommended) | `node -v` |
| pnpm | **9 or newer** | `pnpm -v` |

No pnpm? Run `npm install -g pnpm`.

## 2. Get the code

```bash
git clone https://github.com/ayat1041/algonyx-mini.git
cd algonyx-mini
```

## 3. Start the backend (terminal 1)

```bash
cd backend
pnpm install
pnpm dev
```

You should see:

```
algonyx-mini API on http://localhost:8000/api
```

Leave this terminal open.

## 4. Start the frontend (terminal 2)

Open a **second** terminal in the `algonyx-mini` folder:

```bash
cd frontend
pnpm install
pnpm dev
```

You should see:

```
✓ Ready in …
- Local: http://localhost:3000
```

Leave this terminal open too. **Both must run at the same time.**

## 5. Open the app

Go to **http://localhost:3000** and sign in with any of these (password `Password123!` for all):

| Email | Role | Can |
| --- | --- | --- |
| `admin@algonyx.test` | admin | everything, plus the Users page |
| `member@algonyx.test` | member | add tasks, edit/delete their own |
| `viewer@algonyx.test` | viewer | read only |

No database or `.env` setup is needed. The settings are already in `backend/.env` and
`frontend/.env`.

## Good to know

- **Data resets when the backend restarts.** It's kept in memory. Saving a backend file restarts it,
  and that also signs everyone out.
- **The warning "Ignored build scripts: esbuild / sharp"** during `pnpm install` is harmless.
  Ignore it.
- **To stop** either app: press `Ctrl + C` in its terminal.

## Something's wrong?

| You see | Fix |
| --- | --- |
| `bad option: --env-file=.env` | Node is too old. Install Node 22. |
| `pnpm install` fails or complains about the lockfile | pnpm is too old. Run `npm install -g pnpm@latest`. |
| `EADDRINUSE` or "Port 3000 is in use" / "port 8000" | Another app uses that port. Stop it, or change the port in **both** `.env` files (`PORT` and `FRONTEND_ORIGIN` in the backend; the two API URLs in the frontend). |
| "Service unavailable" page, or sign-in fails | The backend isn't running. Start it (step 3). |
| `pnpm install` installs lots of unrelated packages | You cloned it inside another pnpm project. Use `pnpm install --ignore-workspace`, or clone it somewhere else. |

## Next

Read [README.md](README.md). Its top has the reading order for the frontend session.
