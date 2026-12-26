import { createApp } from "./app.js";
import { config } from "./config.js";
import { openDatabase } from "./db/connection.js";

const db = openDatabase(config.databasePath);

try {
  const app = createApp(db);

  const server = app.listen(config.port, () => {
    console.log(`API running at http://localhost:${config.port}`);
  });

  server.on("error", (error) => {
    if (db.open) db.close();
    console.error("Unable to start the API:", error);
    process.exitCode = 1;
  });

  let stopping = false;
  const shutdown = () => {
    if (stopping) return;
    stopping = true;
    server.close(() => {
      if (db.open) db.close();
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
} catch (error) {
  if (db.open) db.close();
  throw error;
}
