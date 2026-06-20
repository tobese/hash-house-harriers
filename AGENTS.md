<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- BEGIN:prisma-sqlite-path -->
# Prisma + SQLite: DATABASE_URL path quirk

The Prisma engine (v6, library engine) resolves `file:` URLs to an internal path, **not** CWD or the schema file location, when running inside a Turbopack SSR bundle. Only absolute paths work reliably.

**Setup:**
- `.env` — relative path for Prisma CLI (`file:./dev.db`, resolves relative to schema file)
- `.env.local` — absolute path for Next.js runtime (`file:/absolute/path/to/prisma/dev.db`)
- `.env.local` is gitignored (matches `.env*` in `.gitignore`)

New devs must create `.env.local` with their own absolute path after `prisma db push`.
<!-- END:prisma-sqlite-path -->
