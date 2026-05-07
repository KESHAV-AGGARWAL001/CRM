import { test, expect } from "./fixtures/auth";

test.describe("Leads", () => {
  test("leads page loads with add button", async ({ authenticatedPage: page }) => {
    await page.goto("/leads");
    await expect(page.locator("text=Leads")).toBeVisible();
    await expect(page.locator("text=Add Lead")).toBeVisible();
  });

  test("add lead form has required fields", async ({ authenticatedPage: page }) => {
    await page.goto("/leads/new");
    await expect(page.locator('input[id="name"]')).toBeVisible();
    await expect(page.locator('input[id="phone"]')).toBeVisible();
    await expect(page.locator('input[id="email"]')).toBeVisible();
  });

  test("lead form validates required fields", async ({ authenticatedPage: page }) => {
    await page.goto("/leads/new");
    await page.click('button[type="submit"]');
    await expect(page.locator("text=Required").first()).toBeVisible();
  });
});
