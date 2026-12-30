import { config } from "../config.js";
import { openDatabase } from "../db/connection.js";
import { createServices } from "../services.js";

const id = process.argv[2];
if (!id) {
  console.error("Usage: npm run order:fulfill -- <order-id>");
  process.exit(1);
}

const db = openDatabase(config.databasePath);
try {
  const { orders } = createServices(db);
  const order = orders.finishOrder(id, "fulfilled");
  console.log(`Order ${order.id} is ${order.status}.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  db.close();
}
