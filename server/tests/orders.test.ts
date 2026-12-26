import type Database from "better-sqlite3";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { openDatabase } from "../src/db/connection.js";
import { runMigrations } from "../src/db/migrations.js";

const migrations = fileURLToPath(new URL("../migrations/", import.meta.url));
const mug = { productId: 1, quantity: 2 };
const vase = { productId: 3, quantity: 1 };
const cart = { items: [vase, mug] };

describe("POST /api/orders", () => {
  let db: Database.Database;
  let app: ReturnType<typeof createApp>;

  function setup(path: string) {
    db = openDatabase(path);
    runMigrations(db, migrations);
    db.exec(`
      INSERT INTO products (id, name, price_cents)
      VALUES (1, 'Moss Mug', 2400), (3, 'Clay Bud Vase', 1800)
    `);
    app = createApp(db);
  }

  beforeEach(() => setup(":memory:"));
  afterEach(() => {
    if (db.open) db.close();
    vi.restoreAllMocks();
  });

  function expectNoWrites() {
    expect(db.prepare("SELECT * FROM orders").all()).toEqual([]);
    expect(db.prepare("SELECT * FROM order_items").all()).toEqual([]);
  }

  it("returns the saved order and keeps both snapshots across a restart", async () => {
    const directory = mkdtempSync(join(tmpdir(), "claychemy-"));
    const file = join(directory, "shop.db");
    try {
      db.close();
      setup(file);
      const response = await request(app)
        .post("/api/orders")
        .send(cart)
        .expect(201);
      const { id, createdAt } = response.body.order;
      expect(id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
      expect(new Date(createdAt).toISOString()).toBe(createdAt);
      expect(response.body.order).toEqual({
        id,
        createdAt,
        currency: "USD",
        subtotalCents: 6600,
        totalCents: 6600,
        items: [
          {
            ...mug,
            productName: "Moss Mug",
            unitPriceCents: 2400,
            lineTotalCents: 4800,
          },
          {
            ...vase,
            productName: "Clay Bud Vase",
            unitPriceCents: 1800,
            lineTotalCents: 1800,
          },
        ],
      });

      db.exec(
        "UPDATE products SET name = 'New Mug', price_cents = 500 WHERE id = 1",
      );
      db.close();
      db = openDatabase(file);
      expect(db.prepare("SELECT * FROM orders").all()).toEqual([
        {
          id,
          created_at: createdAt,
          currency: "USD",
          subtotal_cents: 6600,
          total_cents: 6600,
        },
      ]);
      expect(
        db
          .prepare(
            `
        SELECT order_id, product_id, product_name, unit_price_cents, quantity, line_total_cents
        FROM order_items ORDER BY product_id
      `,
          )
          .raw()
          .all(),
      ).toEqual([
        [id, 1, "Moss Mug", 2400, 2, 4800],
        [id, 3, "Clay Bud Vase", 1800, 1, 1800],
      ]);
    } finally {
      if (db.open) db.close();
      rmSync(directory, { recursive: true, force: true });
    }
  });

  it("uses current database prices and accepts quantities up to 99", async () => {
    db.exec("UPDATE products SET price_cents = 123 WHERE id = 1");
    const response = await request(app)
      .post("/api/orders")
      .send({ items: [{ ...mug, quantity: 99 }] })
      .expect(201);
    expect(response.body.order.totalCents).toBe(12177);
  });

  it.each([
    {},
    { items: [] },
    { items: [null] },
    { items: [mug, mug] },
    {
      items: Array.from({ length: 101 }, (_, i) => ({
        productId: i + 1,
        quantity: 1,
      })),
    },
    { items: [mug], totalCents: 0 },
    { items: [{ ...mug, priceCents: 1 }] },
    { items: [{ productId: 1 }] },
    ...[0, -1, 1.5, "1", null, 100].map((quantity) => ({
      items: [{ ...mug, quantity }],
    })),
    ...[0, -1, 1.5, "1", null, Number.MAX_SAFE_INTEGER + 1].map(
      (productId) => ({
        items: [{ ...mug, productId }],
      }),
    ),
  ])("rejects invalid order %# without writing", async (body) => {
    const response = await request(app)
      .post("/api/orders")
      .send(body)
      .expect(400);
    expect(response.body.error.code).toBe("INVALID_ORDER");
    expectNoWrites();
  });

  it.each([
    ["text/plain", "{", 415, "UNSUPPORTED_MEDIA_TYPE"],
    ["application/json", "{", 400, "INVALID_JSON"],
    ["application/json", "null", 400, "INVALID_ORDER"],
    ["application/json", "x".repeat(32769), 413, "PAYLOAD_TOO_LARGE"],
  ] as const)(
    "handles request errors for %s (%#)",
    async (type, body, status, code) => {
      const response = await request(app)
        .post("/api/orders")
        .set("Content-Type", type)
        .send(body)
        .expect(status);
      expect(response.body.error.code).toBe(code);
      expectNoWrites();
    },
  );

  it("rejects the entire order for a missing product", async () => {
    db.exec("DELETE FROM products WHERE id = 1");
    const response = await request(app)
      .post("/api/orders")
      .send(cart)
      .expect(422);
    expect(response.body.error.code).toBe("PRODUCT_NOT_FOUND");
    expectNoWrites();
  });

  it.each([Number.MAX_SAFE_INTEGER, Math.floor(Number.MAX_SAFE_INTEGER / 2)])(
    "rejects an unsafe line or sum for a unit price of %s",
    async (price) => {
      db.prepare("UPDATE products SET price_cents = ? WHERE id = 1").run(price);
      const response = await request(app)
        .post("/api/orders")
        .send(cart)
        .expect(422);
      expect(response.body.error.code).toBe("ORDER_TOTAL_OUT_OF_RANGE");
      expectNoWrites();
    },
  );

  it("rolls back the order and first item if a later insert fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    db.exec(`
      CREATE TRIGGER fail_second BEFORE INSERT ON order_items
      WHEN EXISTS (SELECT 1 FROM order_items)
      BEGIN SELECT RAISE(ABORT, 'test insert failure'); END
    `);
    const response = await request(app)
      .post("/api/orders")
      .send(cart)
      .expect(500);
    expect(response.body.error).toEqual({
      code: "INTERNAL_ERROR",
      message: "Unable to complete the request.",
    });
    expectNoWrites();
  });
});
