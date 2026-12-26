import type Database from "better-sqlite3";
import { fileURLToPath } from "node:url";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { openDatabase } from "../src/db/connection.js";
import { runMigrations } from "../src/db/migrations.js";

const migrationsDirectory = fileURLToPath(
  new URL("../migrations/", import.meta.url),
);

describe("GET /api/products", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    db = openDatabase(":memory:");
    runMigrations(db, migrationsDirectory);

    const insert = db.prepare(`
      INSERT INTO products (id, name, description, price_cents, image_url)
      VALUES (?, ?, ?, ?, ?)
    `);

    db.transaction(() => {
      for (let id = 18; id >= 1; id -= 1) {
        insert.run(
          id,
          `Ceramic ${id}`,
          `Handmade ceramic product ${id}`,
          id * 100,
          `/images/products/ceramic-${id}.png`,
        );
      }
    })();

    app = createApp(db);
  });

  afterEach(() => {
    db.close();
    vi.restoreAllMocks();
  });

  it("returns the default first page with camelCase fields and total counts", async () => {
    const response = await request(app).get("/api/products").expect(200);

    expect(response.headers["content-type"]).toMatch(/application\/json/);
    expect(response.body.currency).toBe("USD");
    expect(response.body.pagination).toEqual({
      page: 1,
      pageSize: 12,
      totalItems: 18,
      totalPages: 2,
    });
    expect(
      response.body.products.map((product: { id: number }) => product.id),
    ).toEqual(Array.from({ length: 12 }, (_, index) => index + 1));
    expect(response.body.products[0]).toEqual({
      id: 1,
      name: "Ceramic 1",
      description: "Handmade ceramic product 1",
      priceCents: 100,
      stock: 12,
      imageUrl: "/images/products/ceramic-1.png",
    });
  });

  it("returns the remaining products on the second page", async () => {
    const response = await request(app).get("/api/products?page=2").expect(200);

    expect(response.body.pagination).toEqual({
      page: 2,
      pageSize: 12,
      totalItems: 18,
      totalPages: 2,
    });
    expect(
      response.body.products.map((product: { id: number }) => product.id),
    ).toEqual([13, 14, 15, 16, 17, 18]);
  });

  it("applies a custom page size and offset", async () => {
    const response = await request(app)
      .get("/api/products?page=2&pageSize=5")
      .expect(200);

    expect(response.body.pagination).toEqual({
      page: 2,
      pageSize: 5,
      totalItems: 18,
      totalPages: 4,
    });
    expect(
      response.body.products.map((product: { id: number }) => product.id),
    ).toEqual([6, 7, 8, 9, 10]);
  });

  it("defaults the page independently and accepts the maximum page size", async () => {
    const response = await request(app)
      .get("/api/products?pageSize=50")
      .expect(200);

    expect(response.body.products).toHaveLength(18);
    expect(response.body.pagination).toEqual({
      page: 1,
      pageSize: 50,
      totalItems: 18,
      totalPages: 1,
    });
  });

  it("returns an empty array beyond the last page without changing counts", async () => {
    const response = await request(app)
      .get("/api/products?page=999")
      .expect(200);

    expect(response.body.products).toEqual([]);
    expect(response.body.pagination).toEqual({
      page: 999,
      pageSize: 12,
      totalItems: 18,
      totalPages: 2,
    });
  });

  it("returns zero total pages for an empty catalog", async () => {
    db.exec("DELETE FROM products");

    const response = await request(app).get("/api/products").expect(200);

    expect(response.body).toEqual({
      currency: "USD",
      products: [],
      pagination: { page: 1, pageSize: 12, totalItems: 0, totalPages: 0 },
    });
  });

  it("preserves a zero price, empty description, and null image", async () => {
    db.exec(
      "UPDATE products SET price_cents = 0, stock = 0, description = '', image_url = NULL WHERE id = 1",
    );

    const response = await request(app)
      .get("/api/products?pageSize=1")
      .expect(200);

    expect(response.body.products[0]).toEqual({
      id: 1,
      name: "Ceramic 1",
      description: "",
      priceCents: 0,
      stock: 0,
      imageUrl: null,
    });
  });

  it("ignores unrecognized query parameters", async () => {
    const response = await request(app)
      .get("/api/products?search=anything")
      .expect(200);

    expect(response.body.products).toHaveLength(12);
    expect(response.body.pagination.totalItems).toBe(18);
  });

  it.each([
    "page=0",
    "page=-1",
    "page=1.5",
    "page=abc",
    "page=",
    "page=01",
    "page=1e2",
    "page=%202",
    "page=1&page=2",
    "page=9007199254740992",
    "page=9007199254740991&pageSize=50",
    "pageSize=0",
    "pageSize=-1",
    "pageSize=1.5",
    "pageSize=abc",
    "pageSize=",
    "pageSize=51",
    "pageSize=12&pageSize=24",
    "page=1%3BDROP%20TABLE%20products",
  ])("rejects invalid pagination: %s", async (query) => {
    const response = await request(app)
      .get(`/api/products?${query}`)
      .expect(400);

    expect(response.body).toEqual({
      error: { code: "INVALID_PAGINATION", message: expect.any(String) },
    });
    expect(db.prepare("SELECT COUNT(*) AS count FROM products").get()).toEqual({
      count: 18,
    });
  });

  it("accepts a large safe offset and returns an empty page", async () => {
    const response = await request(app)
      .get("/api/products?page=9007199254740991&pageSize=1")
      .expect(200);

    expect(response.body.products).toEqual([]);
    expect(response.body.pagination.totalItems).toBe(18);
  });

  it("returns a generic JSON error when the database query fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    db.exec("DROP TABLE products");

    const response = await request(app).get("/api/products").expect(500);

    expect(response.body).toEqual({
      error: {
        code: "INTERNAL_ERROR",
        message: "Unable to complete the request.",
      },
    });
    expect(log).toHaveBeenCalled();
  });

  it("keeps the health endpoint available", async () => {
    const response = await request(app).get("/api/health").expect(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("returns JSON for unknown routes and unsupported POST requests", async () => {
    for (const response of [
      await request(app).get("/api/unknown").expect(404),
      await request(app).post("/api/products").expect(404),
    ]) {
      expect(response.body).toEqual({
        error: { code: "NOT_FOUND", message: "API route not found." },
      });
    }
  });

  it("returns JSON for malformed request bodies", async () => {
    const response = await request(app)
      .post("/api/products")
      .set("Content-Type", "application/json")
      .send('{"broken":')
      .expect(400);

    expect(response.body.error.code).toBe("INVALID_JSON");
  });

  it("returns JSON when a request body exceeds 32 KB", async () => {
    const response = await request(app)
      .post("/api/products")
      .send({ text: "x".repeat(33 * 1024) })
      .expect(413);

    expect(response.body.error.code).toBe("PAYLOAD_TOO_LARGE");
  });
});
