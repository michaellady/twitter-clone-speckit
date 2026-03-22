import { test, expect } from "@playwright/test";
import { screenshot, loginAs } from "./helpers";

test.describe("US7: User Profile Management", () => {
  test("Scenario: Charlie edits his display name and bio", async ({ page }) => {
    // GIVEN Charlie is logged in
    await loginAs(page, "charlie");

    // WHEN he navigates to settings
    await page.click('a[href="/settings"]');
    await page.waitForLoadState("networkidle");
    await screenshot(page, "06-settings-page");

    // AND updates his display name and bio
    await page.fill("#displayName", "Charlie B.");
    await page.fill("#bio", "Dog lover, code writer, coffee drinker.");
    await page.click('button:has-text("Save")');

    // THEN he sees a success message
    await expect(page.locator("text=Profile updated")).toBeVisible();
    await screenshot(page, "06-profile-updated");
  });

  test("Scenario: Bio character limit enforced", async ({ page }) => {
    // GIVEN Charlie is on settings
    await loginAs(page, "charlie");
    await page.goto("/settings");
    await page.waitForLoadState("networkidle");

    // WHEN he types a long bio
    await page.fill("#bio", "a".repeat(150));

    // THEN the counter shows remaining characters
    await expect(page.locator("text=10 characters remaining")).toBeVisible();
    await screenshot(page, "06-bio-char-limit");
  });
});
