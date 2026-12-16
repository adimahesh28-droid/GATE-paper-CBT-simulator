# GATEArena public launch

The private repository, local practice server and public website are separate. Use a fresh database for the website. Keep the repository private. Do not expose the local launcher, project directory, question folder or a static build through a public file server.

## Render

Connect the private repository as a Blueprint using render.yaml. It selects all 20 bundled papers. Confirm distribution permissions before publishing. Provide DATABASE_URL for persistent PostgreSQL, BREVO_API_KEY, SMTP_FROM for a verified sender, and SUPPORT_EMAIL in Render. The service uses the assigned Render hostname. Deploy subsequent changes manually and check /health. Local accounts and scores stay on the original computer.

## Self-hosting with Caddy

Use a Linux host with Docker Compose, persistent storage and a DNS name pointing directly to it. Allow inbound TCP 80 and 443 for Caddy. Keep the database and application ports private. The public configuration assumes Caddy is the only proxy and a single FastAPI process handles requests. Request limits are in memory and reset on restart. Add shared limits before scaling to more workers.

1. Check the rights to each paper and image, including third-party worked material. Use the paper IDs in [AUDIT.md](AUDIT.md). Only explicitly selected IDs will be visible. The private application image contains the complete collection, so keep the image private too.
2. Copy public.env.example to .env on the host. Keep it out of Git. Set GATE_DOMAIN to the lowercase hostname without a scheme. Set PUBLISHED_PAPERS to comma-separated approved numeric IDs. A blank list prevents launch.
3. Generate two independent random hex values using python -c "import secrets; print(secrets.token_hex(32))" twice for POSTGRES_PASSWORD and JWT_SECRET. Use a verified SMTP sender supporting STARTTLS on port 587. Enter SMTP_HOST, SMTP_USER, SMTP_PASSWORD, SMTP_FROM and a working SUPPORT_EMAIL.
4. Review Privacy & terms in frontend/access.tsx against your operator details, providers, retention policy and intended audience. Test first on a staging hostname.

~~~sh
chmod 600 .env
docker compose -f compose.public.yaml config --quiet
docker compose -f compose.public.yaml up -d --build
docker compose -f compose.public.yaml ps
docker compose -f compose.public.yaml logs --tail 30 app edge backups
~~~

Check /health over HTTPS. Test registration with an inbox you control, verification, password recovery, deletion, test submission, score review and export. Confirm /docs and unapproved papers are unavailable. Registration sends a one-use email code valid for ten minutes. Public imports accept up to 500 completed attempts for approved papers per request. Results are for practice only.

## Data and recovery

The backups container writes a custom-format PostgreSQL dump at startup and every 24 hours, retaining roughly seven days on the same host. It checks that the archive index is readable. Monitor the job, arrange encrypted off-host copies, and test restores before opening registration. File contents include personal data. To test recovery into a fresh temporary database on a staging server, choose an unused database name and replace YYYY-MM-DD below with an existing backup date.

~~~sh
docker compose -f compose.public.yaml exec backups ls -lh /backups
docker compose -f compose.public.yaml exec backups createdb restore_test
docker compose -f compose.public.yaml exec backups pg_restore --exit-on-error -d restore_test /backups/gate-YYYY-MM-DD.dump
docker compose -f compose.public.yaml exec backups psql -d restore_test -c 'select count(*) from attempts'
~~~

Keep volumes when stopping the stack. Before upgrades take an extra backup. To withdraw a paper, remove its ID and recreate the app. History for withdrawn papers stays in the database but is hidden. Account deletion removes the associated live attempts and contact information.

## Local checks

After npm ci and npm run build, run python -m unittest backend.test_api backend.test_public with the project dependencies. Public-flow tests use SQLite and mocked SMTP. The local version keeps username-only accounts, all 20 papers and local API documentation. Existing local accounts have no verified address and should stay local.
