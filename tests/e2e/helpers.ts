import { Page, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

const SCREENSHOT_DIR = path.join(process.cwd(), "tests", "screenshots");

export const personas = {
  alice: { email: "alice@example.com", password: "password123", username: "alice", displayName: "Alice Johnson" },
  bob: { email: "bob@example.com", password: "password123", username: "bob", displayName: "Bob Smith" },
  charlie: { email: "charlie@example.com", password: "password123", username: "charlie", displayName: "Charlie Brown" },
  diana: { email: "diana@example.com", password: "password123", username: "diana", displayName: "Diana Prince" },
} as const;

export type PersonaName = keyof typeof personas;

export async function screenshot(page: Page, name: string) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const filePath = path.join(SCREENSHOT_DIR, `${name}.png`);
  await page.screenshot({ path: filePath, fullPage: true });
  return filePath;
}

export async function loginAs(page: Page, persona: PersonaName) {
  const user = personas[persona];
  await page.goto("/login");
  await page.fill('input[name="email"]', user.email);
  await page.fill('input[name="password"]', user.password);
  await page.click('button[type="submit"]');
  await page.waitForURL("**/home", { timeout: 10000 });
  await expect(page.locator("h1", { hasText: "Home" })).toBeVisible();
}

export async function logout(page: Page) {
  const logoutBtn = page.locator('button[title="Log out"]');
  if (await logoutBtn.isVisible()) {
    await logoutBtn.click();
    await page.waitForURL("**/login", { timeout: 10000 });
  }
}
