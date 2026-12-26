import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add Moss Mug to basket" }).click();
  await page.getByRole("button", { name: "Increase Moss Mug" }).click();
  await expect(page.locator(".total")).toContainText("$48.00");
});

test("locks the basket until the server confirms the order at current prices", async ({
  page,
}) => {
  const order = {
    status: "confirmed",
    id: "5c6280bc-8f46-4dda-91b0-63f35bcfa9e4",
    createdAt: "2026-12-25T12:00:00.000Z",
    currency: "USD",
    subtotalCents: 5000,
    totalCents: 5000,
    items: [
      {
        productId: 1,
        productName: "Speckled Moss Mug",
        unitPriceCents: 2500,
        quantity: 2,
        lineTotalCents: 5000,
      },
    ],
  };
  const pending = Promise.withResolvers<void>();
  await page.route("**/api/orders", async (route) => {
    await pending.promise;
    await route.fulfill({ status: 201, json: { order } });
  });
  await page.route("**/api/orders/" + order.id, (route) =>
    route.fulfill({ json: { order } }),
  );
  const dialog = page.getByRole("dialog");
  const submitted = page.waitForRequest("**/api/orders");
  await dialog.getByRole("button", { name: "Place order" }).click();
  const request = await submitted;
  expect(request.method()).toBe("POST");
  expect(request.postDataJSON()).toEqual({
    items: [{ productId: 1, quantity: 2 }],
  });
  await expect(
    dialog.getByRole("button", { name: /Placing order/ }),
  ).toBeDisabled();
  for (const action of ["Increase", "Decrease", "Remove"]) {
    await expect(
      dialog.getByRole("button", { name: action + " Moss Mug" }),
    ).toBeDisabled();
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  pending.resolve();
  const receipt = page.getByRole("main");
  await expect(receipt.getByRole("heading", { level: 1 })).toHaveText(
    "Order confirmed.",
  );
  await expect(receipt).toContainText(order.id);
  await expect(receipt).toContainText("Speckled Moss Mug");
  await expect(receipt).toContainText("2 × $25.00");
  await expect(receipt.locator(".total")).toContainText("$50.00");
  await receipt.getByRole("link", { name: "Keep browsing" }).click();
  await page.getByRole("button", { name: "Open basket, 0 items" }).click();
  await expect(dialog).toContainText("Your basket is empty");
  await dialog.getByRole("link", { name: "View last order" }).click();
  await expect(receipt).toContainText(order.id);
});

test("saves a real order and reloads its receipt before and after cancellation", async ({
  page,
}) => {
  const response = page.waitForResponse("**/api/orders");
  await page.getByRole("button", { name: "Place order" }).click();
  const saved = await response;
  expect(saved.status()).toBe(201);
  const { order } = await saved.json();
  await expect(page).toHaveURL(new RegExp("#/orders/" + order.id + "$"));
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Order confirmed.",
  );
  await expect(page.locator(".total")).toContainText("$48.00");
  await page.getByRole("button", { name: "Cancel order" }).click();
  await page.getByRole("button", { name: "Yes, cancel order" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Order cancelled.",
  );
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Order cancelled.",
  );
  await expect(page.getByRole("button", { name: "Cancel order" })).toHaveCount(
    0,
  );
});

test("updates stale stock, limits quantities and handles a sold-out product", async ({
  page,
}) => {
  let available = 1;
  await page.route("**/api/products?*", async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    json.products[0].stock = available;
    await route.fulfill({ response, json });
  });
  await page.route("**/api/orders", (route) =>
    route.fulfill({
      status: 409,
      json: {
        error: {
          code: "INSUFFICIENT_STOCK",
          productId: 1,
          available,
          message: available
            ? "Only one mug is left."
            : "Moss Mug is sold out.",
        },
      },
    }),
  );
  const dialog = page.getByRole("dialog");
  const submit = dialog.getByRole("button", { name: "Place order" });
  await submit.click();
  await expect(dialog.getByRole("alert")).toHaveText("Only one mug is left.");
  await expect(submit).toBeDisabled();
  await dialog.getByRole("button", { name: "Decrease Moss Mug" }).click();
  await expect(
    dialog.getByRole("button", { name: "Increase Moss Mug" }),
  ).toBeDisabled();
  await expect(submit).toBeEnabled();
  available = 0;
  await submit.click();
  await expect(dialog.getByRole("alert")).toHaveText("Moss Mug is sold out.");
  await expect(submit).toBeDisabled();
  await dialog.getByRole("button", { name: "Remove Moss Mug" }).click();
  await page.keyboard.press("Escape");
  const mug = page.getByRole("article").filter({ hasText: "Moss Mug" });
  await expect(mug).toContainText("Sold out");
  await expect(
    mug.getByRole("button", { name: "Add Moss Mug to basket" }),
  ).toHaveCount(0);
  await mug.getByRole("button", { name: "View Moss Mug" }).click();
  await expect(
    dialog.getByRole("button", { name: "Moss Mug sold out" }),
  ).toBeDisabled();
});

test("keeps the basket editable after a rejection or lost response", async ({
  page,
}) => {
  let attempts = 0;
  await page.route("**/api/orders", (route) => {
    attempts++;
    if (attempts === 1) return route.abort();
    return route.fulfill({
      status: 422,
      json: {
        error: {
          code: "PRODUCT_NOT_FOUND",
          message: "Product 1 is unavailable.",
        },
      },
    });
  });
  const submit = page.getByRole("button", { name: "Place order" });
  await submit.click();
  await expect(page.getByRole("alert")).toContainText(
    "may already have been saved",
  );
  await expect(page.locator(".total")).toContainText("$48.00");
  expect(attempts).toBe(1);
  await submit.click();
  await expect(page.getByRole("alert")).toHaveText("Product 1 is unavailable.");
  await page.getByRole("button", { name: "Remove Moss Mug" }).click();
  await expect(page.getByRole("dialog")).toContainText("Your basket is empty");
});
