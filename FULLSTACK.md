# GATE CSE practice server

On this prepared computer, double-click **Start GATE.cmd** when the server is stopped. Keep its window open. Visit http://127.0.0.1:8015 and create an account. Ctrl+C stops the server. The API documentation is at /docs.

## From a clean checkout

Use Python 3.13 and Node.js 22. In PowerShell run

```
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
npm ci
npm run build
.venv\Scripts\python.exe start.py
```

React and TypeScript compile into dist. Rebuild after UI edits. FastAPI serves only the UI, the calculator, question images and API routes. The answer table stays on the server. Anyone with the whole project folder can read the offline answers.

SQLite uses .runtime/gate.db by default. Stop the server before copying that file for backup. Keep it private and avoid concurrent use from synced folders. Set GATE_DATA to use another data directory. A restart signs out users unless JWT_SECRET is set to a persistent random value. Each login invalidates the previous session for that account.

## PostgreSQL

With Docker Compose installed, put POSTGRES_PASSWORD and JWT_SECRET in the ignored .env file as two separate NAME=value lines. Generate a different value for each with `python -c "import secrets; print(secrets.token_hex(32))"`. Stop the local server and run `docker compose up --build`. PostgreSQL stores data in the attempts volume. The Docker version uses http://127.0.0.1:8000 and an independent database. Alternatively set DATABASE_URL to a postgresql+psycopg URL before starting Python. Tables are created on first launch.

The default configuration is for localhost. Before exposing it publicly, configure HTTPS, COOKIE_SECURE=1, persistent secrets, login rate limits, backups and appropriate rights to distribute the question images.

## Results and timing

In the original index.html use Results → Export results. In the new account use Results → Import JSON. Only completed attempts transfer. The server recalculates scores and identifies imported records. Imports skip matching paper/start timestamps. New exports contain completed responses and scores, without passwords. Imported records have no question timing.

The server enforces a 180-minute deadline. Expired tests are finalized when next accessed. Only saved answers count. Time on a question includes periods away from the page until the next action or expiry. Progress shows GA and CS averages and the last ten scores. See AUDIT.md for archived sources and disputed questions.

## Checks

Run `.venv\Scripts\python.exe -m unittest backend.test_api` after building. The tests use temporary SQLite and exercise the API and all 20 papers. The optional Chrome test in smoke.py uses the Playwright installation on the development computer and a temporary database on port 8821.

