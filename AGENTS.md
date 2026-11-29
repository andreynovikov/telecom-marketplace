# Repository Guidelines

## Project Structure

- `src/app/` is the Next.js App Router. It includes storefront and admin routes plus HTTP handlers for auth, uploads, media, CSV export, and health checks.
- `src/components/` contains feature UI and Server Actions. Shared code and PostgreSQL access live in `src/lib/`, with server-only business logic in `src/lib/server/`. SQL migrations are in `db/migrations/`.
- Static assets live in `public/`. The `media/` and `files/` directories hold runtime uploads and stay outside the Git and Docker build contexts.

## Local Development

- From the repository root, use Node.js 24. Run `npm ci`, then `npm run dev` for development or `npm run build` for a production build.
- Set database, authentication, CAPTCHA, and storage variables as documented in `README.md`. Run database migrations explicitly with `npm run db:migrate`. Keep credentials out of Git and container build contexts.

## Style and Verification

- Use TypeScript for application code and TSX for JSX. Use PascalCase for React components and kebab-case for feature filenames. Use `@/` for imports from `src/` and `@public/` for static asset imports.
- Keep SQL and account authorization on the server. Validate Server Action and Route Handler inputs and use parameterized PostgreSQL queries.
- Run `npm run lint` and `npm run typecheck`. Use a disposable PostgreSQL database and file directories for `npm run test:integration` and `npm run test:e2e`.

## Commits and Pull Requests

Use short, imperative commit subjects and preserve GPG signing. Describe the change and verification in the PR, link any related issue, and include screenshots for visible UI changes.
