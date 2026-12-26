import express from "express";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { createApp } from "../src/app.js";
import { openDatabase } from "../src/db/connection.js";
import { runMigrations } from "../src/db/migrations.js";
import { seedCatalog } from "../src/db/seed.js";

export default async function startBrowserShop() {
  const db = openDatabase(":memory:");
  runMigrations(db, fileURLToPath(new URL("../migrations/", import.meta.url)));
  seedCatalog(db);
  const app = express();
  app.use(
    express.static(
      fileURLToPath(new URL("../../client/dist/", import.meta.url)),
    ),
  );
  app.use(createApp(db));
  const server = app.listen(5174, "127.0.0.1");
  await once(server, "listening");
  return async () => {
    const closed = once(server, "close");
    server.close();
    server.closeAllConnections();
    await closed;
    db.close();
  };
}
