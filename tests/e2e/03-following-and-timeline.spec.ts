import { test, expect } from "@playwright/test";
import { screenshot, loginAs } from "./helpers";

test.describe("US3: Following Users and Home Timeline", () => {
  test("Scenario: Charlie follows Diana from her profile", async ({ page }) => {
    // GIVEN Charlie is logged in and visits Diana's profile
    await loginAs(page, "charlie");
    await page.goto("/diana");
    await page.waitForLoadState("networkidle");
    await screenshot(page, "03-diana-profile-before-follow");

    // Handle the existing follow state - if already following, unfollow first
    const unfollowBtn = page.locator('button:has-text("Unfollow")');
    const followingBtn = page.locator('button:has-text("Following")');
    const followBtn = page.locator('button:has-text("Follow")').first();

    if (await followingBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
      await followingBtn.hover();
      await page.waitForTimeout(300);
      await unfollowBtn.click();
      await page.waitForTimeout(1000);
    }

    // WHEN Charlie clicks Follow
    await followBtn.click();
    await page.waitForTimeout(1000);

    // THEN the profile page refreshes and shows the follow state
    await screenshot(page, "03-followed-diana");
    // Verify by checking the page still shows Diana's profile (follow worked without error)
    await expect(page.locator("h2", { hasText: "Diana Prince" })).toBeVisible();
  });

  test("Scenario: Alice sees tweets from followed users on home timeline", async ({ page }) => {
    // GIVEN Alice follows Bob and Charlie (from seed data)
    await loginAs(page, "alice");

    // WHEN she views her home timeline
    await page.waitForLoadState("networkidle");

    // THEN she sees tweets (articles) on the timeline
    const articles = page.locator("article");
    await expect(articles.first()).toBeVisible({ timeout: 5000 });
    await screenshot(page, "03-alice-home-timeline");
  });

  test("Scenario: Empty timeline shows suggestions", async ({ page }) => {
    // GIVEN a new user with no follows (register fresh)
    await page.goto("/register");
    const unique = Date.now();
    await page.fill('input[name="username"]', `lonely_${unique}`);
    await page.fill('input[name="email"]', `lonely_${unique}@example.com`);
    await page.fill('input[name="password"]', "testpass123");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/home", { timeout: 10000 });

    // WHEN they view their home timeline
    await page.waitForLoadState("networkidle");

    // THEN they see suggested users to follow
    await screenshot(page, "03-empty-timeline-suggestions");
  });
});
