# Next.js backend

Run commands from the repository root using Node.js 24. Next.js handles the storefront, admin, authentication, and file transfers. PostgreSQL stores application data and metadata. The existing host directories hold media and uploaded files.

Application code lives in `src/`, with routes in `src/app/`. Static assets, SQL migrations, and tests live in `public/`, `db/migrations/`, and `tests/` at the repository root.

## Database setup

- Set `MIGRATION_DATABASE_URL` to a schema-owning PostgreSQL role. Run `npm run db:migrate` on an empty database. For an existing Peewee database, first run `npm run db:migrate -- adopt` using PostgreSQL 17's `pg_dump`. Adoption compares the schema and records the first migration only. A mismatch requires reviewing the schema diff before proceeding. Run `npm run db:migrate` after adoption.
- The migration command reads `.env` and `.env.local`. For a Unix socket, set `MIGRATION_DATABASE_URL=postgresql:///simarket` and `PGHOST` to the socket directory. Set `PGUSER` for the migration role if it differs from your OS user. Supply `PGPASSWORD` if PostgreSQL requires password authentication on that socket.
- The migration preserves rows and sequences, seeds missing regions, and adds uniqueness constraints. If it reports duplicate cart or relationship keys, reconcile the affected records before retrying. Use a UTF-8 locale with Unicode character classification, such as `C.UTF-8`, for Russian search.
- Migration `004_better_auth` moves existing password hashes into Better Auth credential accounts. It keeps user IDs and supports legacy username logins. Resolve any email addresses that differ only in case before applying it. Users sign in again after switching from Auth.js sessions.
- Use a separate application role with `USAGE` on the application schema and its sequences and the required table DML grants. Keep schema ownership and migration history with the migration role. Set `DATABASE_TIME_ZONE` to the legacy database time zone if it differs from `Europe/Moscow`.
- To create the first admin, set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` and run `npm run db:bootstrap-admin`. Use the same `LEGACY_BCRYPT_PREHASH` setting as Flask's `BCRYPT_HANDLE_LONG_PASSWORDS`. The local legacy configuration uses prehashing, which is the default. Existing passwords need no reset.

## Run and verify

Set `DATABASE_URL` or use `PGHOST`, `PGDATABASE`, and, as needed, `PGUSER`, `PGPASSWORD`, and `PGPORT`. If using individual settings, leave `DATABASE_URL` unset. For local Next.js, use `.env` or `.env.local`. For Compose, put the runtime settings in `.env.runtime` or the file selected by `RUNTIME_ENV_FILE`.

Set `BETTER_AUTH_SECRET` to a secret of at least 32 characters and `BETTER_AUTH_URL` to the public origin, including any nonstandard port. The app also accepts existing `AUTH_SECRET` and `AUTH_URL` settings. The default origin for local development is `http://localhost:3000`.

Set `ALTCHA_HMAC_KEY` and absolute `MEDIA_FOLDER` and `FILES_FOLDER` paths. Set `MAX_UPLOAD_BYTES` to match the existing deployment and configure the proxy to accept that size plus multipart overhead. The default file limit is 25 MiB.

Set `YANDEX_MAPS_API_KEY` in the runtime environment to enable the interactive map on the Contacts page. Use a browser key for Yandex Maps JavaScript API v3 and list the storefront domain and any development hostname in its HTTP Referer restrictions. When the key is unset, the page provides a link to the office in Yandex Maps. [Yandex Maps API key setup](https://yandex.com/maps-api/docs/js-api/quickstart.html)

Restore the deployment's static assets into `public/` before building the Docker image. Use `npm ci`, `npm run typecheck`, `npm run lint`, and `npm run build`. The build can run before runtime settings are supplied. For integration and Playwright verification, use a disposable database ending in `_test` and disposable storage directories. Apply the migrations and run `npm run test:integration`. Start the app on localhost port 3100 with the same runtime settings, install the Playwright Chromium browser if needed, and run `npm run test:e2e`. `CHROMIUM_PATH` can point to an installed Chromium executable.

To run the map browser tests with the API stubbed, set `YANDEX_MAPS_API_KEY` to a placeholder in both the local test app and the Playwright process. Run `npm run test:e2e -- tests/e2e/contacts-map.spec.ts`.

## Host cutover

1. Back up PostgreSQL and both storage directories. Rehearse schema adoption and app verification with a staging copy. Check proxy logs and integrations for external callers of `/api/v0` and legacy Flask-Admin before retiring those endpoints.
2. Configure Compose runtime settings in `.env.runtime` or use `RUNTIME_ENV_FILE`. Compose mounts `./media` and `./files` by default. Set `MEDIA_HOST_FOLDER` and `FILES_HOST_FOLDER` if the existing directories are elsewhere. Grant the container user read/write access for uploads and replacements. Stop the old app and run `npm run db:migrate` before starting the new release. Route public media, published service files, and the health check to Next.js. Keep user uploads accessible through the authenticated download route.
3. Verify sign-in, checkout, export, and uploads on the deployed instance, then monitor HTTP errors, order completion, and file availability. Keep the prior Next.js and Flask release on the server for rollback. To revert to Auth.js or Flask, roll back `004_better_auth` to restore the legacy password column before restoring the old routing and images. Users sign in again after rollback.
4. Remove Flask routing and runtime after the cutover checks pass.
