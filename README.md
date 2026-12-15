# Smart Attendance

Runnable FastAPI foundation for QR attendance, enrolment, and GPS geofence verification.

## Included features

- Camera-based student QR scanner
- QR tokens that rotate every 25 seconds during an active session
- Teacher live attendance roster
- Admin overview dashboard
- Course attendance percentage and defaulter report
- CSV and PDF report downloads
- Low-attendance notifications generated when a teacher closes a session
- Cross-platform student app scaffold with Android/iOS App Check and secure per-install storage

## Run

```powershell
.\.venv\Scripts\uvicorn.exe app.main:app --reload
```

Open `http://127.0.0.1:8000/docs` for the API.

Start the React app in a second terminal:

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173`.

## PostgreSQL

Install Docker Desktop, then start the included PostgreSQL container:

```powershell
docker compose up -d
```

Set this in `.env`, then restart FastAPI:

```env
DATABASE_URL=postgresql+psycopg://attendance:change-this-password@localhost:5432/attendance
```

## Render with Supabase

Set `DATABASE_URL` in the Render service's environment variables to the PostgreSQL
connection string copied from **Supabase → Connect**. For Render, use Supabase's
**Session pooler** connection string if the direct database host is unreachable
(the direct endpoint may require IPv6). Keep the database password private and
URL-encode reserved characters in it. The application now refuses to start if
its configured production database is missing or unreachable; it will not silently
write to Render's temporary local filesystem.

After deployment, open `/healthz`. It should return `db_dialect: "postgresql"`.
If deployment fails with a database connection error, check the `DATABASE_URL`
host, port, username, password, and SSL options against the string provided by
Supabase. Existing records written to Render's old SQLite fallback will not
automatically appear in Supabase; they need to be imported separately if needed.

## Important setup

### Secure admin setup

The app does not create a shared demo admin account. To provision the first admin
on Render, add `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` as private
environment variables. Use a dedicated admin email and a unique password with at
least 12 characters. Deploy once to create or update that account, then remove
both bootstrap variables and deploy again. If the old seeded admin still has its
public demo password, startup disables that account.

For local development, run `python -m app.seed_admin` to create or reset an admin
interactively. The password is entered without being echoed or printed. Public
registration cannot choose the admin role.

Production also requires a configured `SECRET_KEY`; the development fallback is
only used locally.

`POST /student/check-in` requires a valid QR token, active session, valid course enrolment, location within the classroom geofence, acceptable GPS accuracy, and no previous attendance record for the session.

### Android and iPhone student check-in

The native Expo student app and required Firebase/Render setup are documented in [`mobile/README.md`](mobile/README.md). The backend can enforce Firebase App Check on student check-ins using `APP_CHECK_ENFORCED=true`, with explicit Android/iOS Firebase App IDs in `APP_CHECK_ALLOWED_APP_IDS`. Keep enforcement disabled until the Firebase project, Render service-account secret, and native app builds are configured; enabling it makes the old website student scanner unable to submit attendance. Admin and teacher website use is unaffected.

Before production: use Alembic migrations, place secrets in a secret manager, add rate limiting and audit logs.

Passwords use PBKDF2-SHA256 in this starter for cross-platform compatibility; use Argon2id with an appropriate supported backend for production.
