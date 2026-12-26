# Claychemy

Claychemy is a local guest checkout built with React, Redux Toolkit, Express and SQLite. Customers can browse ceramics, edit a basket, place an order and track or cancel their latest purchase. No payment is collected.

## Run locally

Use Node.js 24 and npm. The examples use PowerShell. Other shells can use `npm` in place of `npm.cmd`.

Clone the repository, then start the API in one terminal.

```powershell
git clone https://github.com/khatia-turm/chlaychemy.git
Set-Location chlaychemy/server
npm.cmd ci
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run dev
```

The server defaults to port 3001 and `server/data/shop.db`. To override these settings, copy `server/.env.example` to `server/.env` and edit `PORT` or `DATABASE_PATH`. Run server commands from `server` so the relative paths resolve correctly. If you change the port, update the proxy in `client/vite.config.ts` too.

Start the storefront in another terminal from the repository root.

```powershell
Set-Location client
npm.cmd ci
npm.cmd run dev
```

Open [the shop](http://localhost:5173). Vite proxies `/api` to Express.

## Inventory and checkout

Run `npm.cmd run db:migrate` on existing installations too. Migration 004 assigns an opening balance of 12 available units per product and marks existing orders as confirmed. Historical purchases are already considered part of the opening balance. Reseeding leaves existing quantities and orders intact.

The basket holds no reservation. Catalog counts refresh when the tab regains focus and after checkout or cancellation. The server checks stock, calculates USD amounts in integer cents and saves the order, product snapshots and stock deductions in a single SQLite write transaction. Total equals subtotal with no taxes, shipping or discounts.

If two customers want the last item, the first successful transaction gets it. The other checkout receives `409 INSUFFICIENT_STOCK` with the product ID and available count. The whole order rolls back and the customer can adjust their basket. A lost response can mean an order was saved. Retrying a purchase can create another order.

## Order status

Successful checkout opens a receipt at `/#/orders/<order-id>`. Bookmark this private link to return after a reload. Use **View last order** in the basket to reopen the most recent receipt during the current session. **Refresh status** checks for changes. Reloading clears the basket and shortcut. Saved orders remain in SQLite.

| Status | Meaning |
| --- | --- |
| `confirmed` | Checkout succeeded and inventory was deducted. |
| `cancelled` | The customer cancelled a confirmed order. All its items returned to stock once. |
| `fulfilled` | The shop completed a confirmed order. Inventory stays deducted. |

Both cancelled and fulfilled orders are final. To mark an order fulfilled, run the following from `server` with the receipt ID.

```powershell
$orderId = Read-Host "Enter the order ID"
npm.cmd run order:fulfill -- $orderId
```

## API

| Endpoint | Result |
| --- | --- |
| `GET /api/health` | Server health |
| `GET /api/products?page=1&pageSize=12` | Paginated catalog with unit prices and available `stock` |
| `POST /api/orders` | Creates a confirmed order and returns its receipt with HTTP 201 |
| `GET /api/orders/:id` | Saved receipt with current status |
| `POST /api/orders/:id/cancel` | Cancels a confirmed order or returns HTTP 409 if already closed |

Send 1–100 distinct items with integer quantities from 1 through 99 as JSON. For example, two Moss Mugs and one Clay Bud Vase total $66.00 at the seeded prices.

```json
{"items":[{"productId":1,"quantity":2},{"productId":3,"quantity":1}]}
```

This demo has no accounts. Anyone with an order UUID can view that receipt or cancel it while confirmed. Keep IDs private. Fulfillment is a local server command.

## Verification

After installing both sets of dependencies, run these checks from the repository root.

```powershell
Set-Location server
npm.cmd test
npm.cmd run build
Set-Location ../client
npm.cmd test
npm.cmd run lint
npm.cmd run build
npm.cmd run test:e2e
```

The server tests use isolated databases and include two separate API processes competing for the last unit. After building, `npm.cmd start` in `server` runs the compiled API.

The desktop and mobile Playwright tests require Google Chrome. The test command builds the client and serves it with the API on port 5174 using a seeded, in-memory database. The tests place a real order, reload the receipt and cancel it without touching the development database. Other tests simulate network errors and stock changes.
