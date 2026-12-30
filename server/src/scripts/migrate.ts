import { resolve } from "node:path";
import { config } from "../config.js";
import { openDatabase } from "../db/connection.js";
import { runMigrations } from "../db/migrations.js";

const db = openDatabase(config.databasePath);

try {
  const migrationsDirectory = resolve("migrations");

  const applied = runMigrations(db, migrationsDirectory);

  if (applied.length === 0) {
    console.log("Database is already up to date.");
  } else {
    for (const filename of applied) {
      console.log(`Applied: ${filename}`);
    }
  }
} finally {
  db.close();
}
