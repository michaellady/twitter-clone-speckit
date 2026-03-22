import { test, expect } from "@playwright/test";
import { screenshot, loginAs } from "./helpers";

test.describe("US4: Liking Tweets", () => {
  test("Scenario: Diana likes a tweet on her timeline", async ({ page }) => {
    // GIVEN Diana is logged in and sees tweets on her timeline
    await loginAs(page, "diana");
    await page.waitForLoadState("networkidle");
    await screenshot(page, "04-diana-timeline-before-like");

    // Find the first tweet with a like button (heart icon)
    const firstArticle = page.locator("article").first();
    await expect(firstArticle).toBeVisible();

    // Get the like button within the first article
    const likeButtons = firstArticle.locator("button").filter({ has: page.locator("svg") });

    // WHEN she clicks the like (heart) button - first interactive button
    // The like button is the first action button in the tweet
    const heartBtn = firstArticle.locator("button").first();

    // Click the first svg-containing button that's likely the like
    // Like buttons render hearts, retweet buttons render arrows
    const allButtons = await firstArticle.locator("button svg path[d*='21.35']").count();

    if (allButtons > 0) {
      // Found an unfilled heart - click its parent button
      await firstArticle.locator("button svg path[d*='21.35']").first().locator("..").locator("..").click();
    } else {
      // Try clicking the first button in the actions row
      const actionButtons = firstArticle.locator("div.flex.gap-6 button");
      await actionButtons.first().click();
    }

    await page.waitForTimeout(500);
    await screenshot(page, "04-diana-liked-tweet");
  });

  test("Scenario: Bob views Alice's liked tweets", async ({ page }) => {
    // GIVEN Bob is logged in
    await loginAs(page, "bob");

    // WHEN he visits Alice's likes page
    await page.goto("/alice/likes");
    await page.waitForLoadState("networkidle");

    // THEN he sees the tweets Alice has liked
    await screenshot(page, "04-alice-likes-page");
  });
});
