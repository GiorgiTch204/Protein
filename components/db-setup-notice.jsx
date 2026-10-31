import { Database, Terminal } from "lucide-react";

/**
 * Shown instead of a raw Prisma stack trace whenever a data fetch fails
 * because the database isn't reachable/configured yet (no `DATABASE_URL`,
 * Postgres not running, migrations not applied, etc). Keeps local setup
 * friendly instead of dumping an error overlay on every page.
 */
export function DbSetupNotice({ title = "Database not connected" }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-secondary/30 p-8 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
        <Database className="h-5 w-5" />
      </div>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">
        ForgeFuel couldn't reach PostgreSQL. This almost always means{" "}
        <code className="rounded bg-muted px-1.5 py-0.5">.env</code> is missing a valid{" "}
        <code className="rounded bg-muted px-1.5 py-0.5">DATABASE_URL</code>, or migrations
        haven't been run yet.
      </p>
      <div className="mt-1 flex w-full flex-col gap-1.5 rounded-lg bg-muted p-4 text-left font-mono text-xs">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Terminal className="h-3.5 w-3.5" /> run these in your project root
        </span>
        <code>cp .env.example .env</code>
        <code># edit .env and set DATABASE_URL</code>
        <code>npx prisma migrate dev --name init</code>
        <code>npm run prisma:seed</code>
      </div>
      <p className="text-xs text-muted-foreground">
        Full walkthrough, including a one-line Docker Postgres and hosted DB options, is in{" "}
        <code className="rounded bg-muted px-1.5 py-0.5">README.md</code>.
      </p>
    </div>
  );
}
