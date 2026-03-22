import { test, expect } from "@playwright/test";
import { screenshot, personas, loginAs } from "./helpers";

test.describe("US1: Registration and Authentication", () => {
  test("Scenario: New visitor registers an account", async ({ page }) => {
    // GIVEN a visitor with no account
    await page.goto("/register");
    await screenshot(page, "01-register-page");

    // WHEN they submit valid registration details
    const unique = Date.now();
    await page.fill('input[name="username"]', `newuser_${unique}`);
    await page.fill('input[name="email"]', `newuser_${unique}@example.com`);
    await page.fill('input[name="password"]', "testpass123");
    await page.click('button[type="submit"]');

    // THEN they are logged in and see the home timeline
    await page.waitForURL("**/home", { timeout: 10000 });
    await expect(page.locator("h1", { hasText: "Home" })).toBeVisible();
    await screenshot(page, "01-register-success-home");
  });

  test("Scenario: Duplicate username rejected", async ({ page }) => {
    // GIVEN alice already exists
    await page.goto("/register");

    // WHEN a visitor registers with alice's username
    await page.fill('input[name="username"]', "alice");
    await page.fill('input[name="email"]', "unique@example.com");
    await page.fill('input[name="password"]', "testpass123");
    await page.click('button[type="submit"]');

    // THEN they see an error
    await expect(page.locator("text=Username already taken")).toBeVisible();
    await screenshot(page, "01-register-duplicate-username");
  });

  test("Scenario: Alice logs in with valid credentials", async ({ page }) => {
    // GIVEN alice is a registered user
    await page.goto("/login");
    await screenshot(page, "01-login-page");

    // WHEN she enters valid credentials
    await page.fill('input[name="email"]', personas.alice.email);
    await page.fill('input[name="password"]', personas.alice.password);
    await page.click('button[type="submit"]');

    // THEN she is redirected to her home timeline
    await page.waitForURL("**/home", { timeout: 10000 });
    await expect(page.locator("h1", { hasText: "Home" })).toBeVisible();
    await screenshot(page, "01-login-success-alice");
  });

  test("Scenario: Invalid credentials rejected", async ({ page }) => {
    // GIVEN a visitor on the login page
    await page.goto("/login");

    // WHEN they enter wrong credentials
    await page.fill('input[name="email"]', "alice@example.com");
    await page.fill('input[name="password"]', "wrongpassword");
    await page.click('button[type="submit"]');

    // THEN they see an error message
    await expect(page.locator("text=Invalid email or password")).toBeVisible();
    await screenshot(page, "01-login-invalid-creds");
  });

  test("Scenario: Alice logs out", async ({ page }) => {
    // GIVEN alice is logged in
    await loginAs(page, "alice");

    // WHEN she clicks log out
    await page.click('button[title="Log out"]');

    // THEN she is returned to the login page
    await page.waitForURL("**/login", { timeout: 10000 });
    await screenshot(page, "01-logout-success");
  });
});
