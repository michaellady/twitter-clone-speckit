import { test, expect } from "@playwright/test";
import { screenshot, loginAs } from "./helpers";

test.describe("US2: Composing and Viewing Tweets", () => {
  test("Scenario: Bob composes a tweet", async ({ page }) => {
    // GIVEN Bob is logged in
    await loginAs(page, "bob");

    // WHEN he types a message and clicks Tweet
    const tweetText = `E2E test tweet from Bob ${Date.now()}`;
    await page.fill('textarea[placeholder="What\'s happening?"]', tweetText);
    await screenshot(page, "02-compose-typing");

    await page.click('button:has-text("Tweet")');

    // THEN the tweet appears on the timeline
    await page.waitForTimeout(1000);
    await expect(page.locator(`text=${tweetText}`)).toBeVisible();
    await screenshot(page, "02-compose-posted");
  });

  test("Scenario: Character limit enforced", async ({ page }) => {
    // GIVEN Bob is logged in
    await loginAs(page, "bob");

    // WHEN he types near the 280 char limit
    const longText = "a".repeat(275);
    await page.fill('textarea[placeholder="What\'s happening?"]', longText);

    // THEN the counter shows remaining characters
    const counter = page.locator("span.text-yellow-500");
    await expect(counter).toHaveText("5");
    await screenshot(page, "02-char-limit-near");
  });

  test("Scenario: Bob views Alice's profile tweets", async ({ page }) => {
    // GIVEN Bob is logged in
    await loginAs(page, "bob");

    // WHEN he visits Alice's profile
    await page.goto("/alice");
    await page.waitForLoadState("networkidle");

    // THEN he sees Alice's profile heading
    await expect(page.locator("h2", { hasText: "Alice Johnson" })).toBeVisible();
    await screenshot(page, "02-alice-profile");
  });

  test("Scenario: Alice deletes her own tweet", async ({ page }) => {
    // GIVEN Alice is logged in and posts a tweet
    await loginAs(page, "alice");
    const tweetText = `Deletable tweet ${Date.now()}`;
    await page.fill('textarea[placeholder="What\'s happening?"]', tweetText);
    await page.click('button:has-text("Tweet")');
    await page.waitForTimeout(1000);
    await expect(page.locator(`text=${tweetText}`)).toBeVisible();

    // WHEN she clicks the delete button on her tweet
    page.on("dialog", (dialog) => dialog.accept());
    const tweetEl = page.locator(`text=${tweetText}`).locator("..").locator("..");
    await tweetEl.locator('button[title="Delete tweet"]').click();
    await page.waitForTimeout(1000);

    // THEN the tweet is removed
    await expect(page.locator(`text=${tweetText}`)).not.toBeVisible();
    await screenshot(page, "02-tweet-deleted");
  });
});
