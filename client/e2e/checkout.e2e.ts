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
  await expect(dialog.getByRole("heading", { level: 2 })).toHaveText(
    "Order confirmed.",
  );
  await expect(dialog).toContainText(order.id);
  await expect(dialog).toContainText("Speckled Moss Mug");
  await expect(dialog).toContainText("2 × $25.00");
  await expect(dialog.locator(".total")).toContainText("$50.00");
  await dialog.getByRole("button", { name: "Keep browsing" }).click();
  await page.getByRole("button", { name: "Open basket, 0 items" }).click();
  await expect(dialog).toContainText("Your basket is empty");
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
