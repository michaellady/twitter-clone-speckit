import { test, expect } from "@playwright/test";
import { screenshot, loginAs } from "./helpers";

test.describe("US6: User Search and Discovery", () => {
  test("Scenario: Alice searches for Bob by username", async ({ page }) => {
    // GIVEN Alice is logged in
    await loginAs(page, "alice");

    // WHEN she navigates to search and types "bob"
    await page.click('a[href="/search"]');
    await page.waitForLoadState("networkidle");
    await page.fill('input[placeholder="Search users"]', "bob");
    await page.press('input[placeholder="Search users"]', "Enter");
    await page.waitForLoadState("networkidle");

    // THEN she sees Bob in the search results
    await expect(page.locator("text=Bob Smith").first()).toBeVisible();
    await screenshot(page, "05-search-bob-results");
  });

  test("Scenario: Search with no matches", async ({ page }) => {
    // GIVEN Alice is logged in
    await loginAs(page, "alice");

    // WHEN she searches for a nonexistent user
    await page.goto("/search?q=zzzznonexistent");
    await page.waitForLoadState("networkidle");

    // THEN she sees "No results found"
    await expect(page.locator("text=No results found")).toBeVisible();
    await screenshot(page, "05-search-no-results");
  });

  test("Scenario: Alice clicks a search result to view profile", async ({ page }) => {
    // GIVEN Alice searches for Diana
    await loginAs(page, "alice");
    await page.goto("/search?q=diana");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("text=Diana Prince").first()).toBeVisible();

    // WHEN she clicks on Diana's result
    await page.locator("text=Diana Prince").first().click();

    // THEN she sees Diana's full profile
    await page.waitForURL("**/diana", { timeout: 10000 });
    await expect(page.locator("h2", { hasText: "Diana Prince" })).toBeVisible();
    await screenshot(page, "05-search-click-to-profile");
  });
});
