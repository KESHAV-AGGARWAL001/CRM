import { test, expect } from "./fixtures/auth";

test.describe("Dashboard", () => {
  test("dashboard loads with stats cards", async ({ authenticatedPage: page }) => {
    await expect(page.locator("text=Dashboard")).toBeVisible();
    await expect(page.locator("text=Total Leads")).toBeVisible();
    await expect(page.locator("text=Active Leads")).toBeVisible();
  });

  test("sidebar has navigation links", async ({ authenticatedPage: page }) => {
    await expect(page.locator("text=Leads")).toBeVisible();
    await expect(page.locator("text=Properties")).toBeVisible();
    await expect(page.locator("text=Reports")).toBeVisible();
    await expect(page.locator("text=Settings")).toBeVisible();
  });

  test("can navigate to leads page", async ({ authenticatedPage: page }) => {
    await page.click("text=Leads >> nth=0");
    await expect(page).toHaveURL(/\/leads/);
  });
});
