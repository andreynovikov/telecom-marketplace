# Repository Guidelines

## Project Structure

- `backend/` contains the Flask app factory (`app.py`), Peewee models (`models.py`), and `/api/v0` blueprints (`api/`). Admin templates and seed data live in `templates/` and `data/`.
- `frontend/` contains the Next.js App Router. Routes live in `app/`, feature components in `components/`, and shared code in `hooks/`, `contexts/`, `lib/`, and `theme/`. Local static assets belong in `frontend/public/`. Uploaded media and files use the backend’s configured storage paths.
- Some frontend server modules, such as `components/brand/queries.ts`, read PostgreSQL directly and send writes through the Flask API. Check both paths when changing a shared schema or API contract.

## Local Development

- From `backend/`, create a virtual environment with `python3 -m venv .venv`, activate it with `source .venv/bin/activate`, and run `python -m pip install -r requirements.txt`.
- From `backend/`, run `python -m flask --app app:create_app run --debug`. Startup creates missing tables and seeds initial data, so use a local PostgreSQL database.
- From `frontend/`, use Node.js 24 and run `npm ci` to install locked dependencies. Use `npm run dev` for local development, `npm run build` for a production build, and `npm start` to serve that build.
- Keep machine-specific settings in `backend/.env` and `frontend/.env.local`. Set `FLASK_DATABASE_URL` and the frontend’s `PG*` settings to the same local database. Set `FLASK_FILES_FOLDER` and `FLASK_MEDIA_FOLDER` to local directories and point `NEXT_PUBLIC_API_ROOT` at the local Flask `/api/v0` endpoint. Keep secrets out of Git.

## Style and Verification

- Use four-space indentation and PEP 8 naming in Python. From the repository root, run `backend/.venv/bin/python -m flake8 --extend-exclude=.venv backend`.
- Use TypeScript for application code and TSX for JSX. Use PascalCase for React components, kebab-case for feature filenames, and `@/` for imports from the frontend root. Run `npm run lint` and `npm run typecheck` from `frontend/`.

## Testing

Smoke-test affected routes and API calls against the local stack. For new regression coverage, use `unittest` with `test_*.py` under `backend/tests/` and run `python -m unittest discover -s tests` from `backend/`. Use Playwright with `*.spec.js` for browser regressions and run `npx playwright test` once configured.

## Commits and Pull Requests

Use short, imperative commit subjects such as `Fix category product listing` and preserve GPG signing. Describe the change and verification in the PR, link any related issue, and include screenshots for visible UI changes.
