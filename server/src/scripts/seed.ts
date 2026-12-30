import { config } from "../config.js";
import { openDatabase } from "../db/connection.js";
import { seedCatalog } from "../db/seed.js";

const db = openDatabase(config.databasePath);
try {
  const { inserted, imagesAssigned } = seedCatalog(db);
  console.log(
    `Seed complete. Added ${inserted} products and filled ${imagesAssigned} missing images.`,
  );
} finally {
  db.close();
}
