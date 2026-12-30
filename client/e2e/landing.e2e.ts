import { test, expect } from "@playwright/test";

test("shop a featured piece, adjust the basket and remove it", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.locator(".hotspot").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading")).toHaveText("Moss Mug");
  await dialog.getByRole("button", { name: "Add Moss Mug to basket" }).click();
  await dialog.getByRole("button", { name: "Increase Moss Mug" }).click();
  await expect(dialog.locator(".subtotal")).toContainText("$48.00");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open basket, 2 items" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Search ceramics" }).click();
  await expect(dialog.getByRole("searchbox")).toBeFocused();
  await dialog.getByRole("searchbox").fill("bud vase");
  await dialog.getByRole("button", { name: /Clay Bud Vase/ }).click();
  await dialog
    .getByRole("button", { name: "Add Clay Bud Vase to basket" })
    .click();
  await expect(dialog.locator(".subtotal")).toContainText("$66.00");
  await expect(dialog.locator(".total")).toContainText("$66.00");
  await dialog.getByRole("button", { name: "Remove Moss Mug" }).click();
  await expect(dialog.locator(".subtotal")).toContainText("$18.00");
  await dialog.getByRole("button", { name: "Remove Clay Bud Vase" }).click();
  await expect(dialog).toContainText("Your basket is empty");
  await expect(dialog.locator(".total")).toContainText("$0.00");
  await expect(dialog.getByRole("button", { name: "Place order" })).toHaveCount(
    0,
  );
});

test("browse, filter and explore the studio with motion off", async ({
  page,
}, info) => {
  await page.goto("/");
  if (info.project.name === "mobile") {
    await expect(page.getByRole("button", { name: /motion/ })).toHaveCount(0);
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("link", { name: "Shop ceramics" }).click();
    await expect(page.getByRole("button", { name: "Open menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  } else {
    await page.getByRole("button", { name: "Pause motion" }).click();
    await page.getByRole("link", { name: "Shop the collection" }).click();
  }
  await expect(page.locator(".site")).toHaveAttribute("data-paused", "true");
  await expect(page.getByRole("article")).toHaveCount(4);
  await page.getByRole("button", { name: /View all 18 pieces/ }).click();
  await expect(page.getByRole("article")).toHaveCount(18);
  await page.getByRole("button", { name: "Vases & planters" }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
  await expect(
    page.getByRole("article").filter({ hasText: "Sage Planter" }),
  ).toHaveCount(1);
  await page.getByRole("button", { name: "In the garden" }).click();
  await expect(page.locator(".stage-copy")).toContainText("after rain");
  await page.locator("summary").first().click();
  await expect(page.locator("details[open] p")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    page.viewportSize()!.width,
  );
});

test("recover when the catalog request fails", async ({ page }) => {
  await page.route(
    "**/api/products?*",
    (route) => route.fulfill({ status: 500, json: {} }),
    { times: 1 },
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("article")).toHaveCount(4);
});
