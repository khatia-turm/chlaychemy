import type Database from "better-sqlite3";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function runMigrations(
  db: Database.Database,
  migrationsDirectory: string,
): string[] {
  const filenames = readdirSync(migrationsDirectory, {
    withFileTypes: true,
  })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".sql"))
    .map((entry) => entry.name)
    .sort();

  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const findMigration = db.prepare(`
    SELECT name
    FROM schema_migrations
    WHERE name = ?
  `);

  const recordMigration = db.prepare(`
    INSERT INTO schema_migrations (name, applied_at)
    VALUES (?, ?)
  `);

  const applyMigration = db.transaction((filename: string, sql: string) => {
    db.exec(sql);

    recordMigration.run(filename, new Date().toISOString());
  });

  const applied: string[] = [];

  for (const filename of filenames) {
    if (findMigration.get(filename)) {
      continue;
    }

    const sql = readFileSync(join(migrationsDirectory, filename), "utf8");

    applyMigration(filename, sql);
    applied.push(filename);
  }

  return applied;
}
