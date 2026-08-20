import { expect, test } from "@playwright/test";

test("types a line into the harness chat", async ({ page }) => {
  await page.goto("/");
  const input = page.locator("#lyra-demo-input");
  await expect(input).toBeVisible();
  await input.fill("hello lyra");
  await page.getByRole("button", { name: "SEND" }).click();
  await expect(page.locator(".desk-demo-line.is-user")).toContainText("hello lyra", { timeout: 15_000 });
  await expect(page.locator(".desk-demo-line.is-lyra")).toBeVisible({ timeout: 25_000 });
});

test("brain search shortcut stays on the page", async ({ page }) => {
  await page.goto("/");
  const input = page.locator("#lyra-demo-input");
  await input.fill("/search lyra");
  await page.getByRole("button", { name: "SEND" }).click();
  await expect(page.locator(".desk-demo-log")).not.toHaveText("", { timeout: 15_000 });
});

test("capture shortcut shows an approval card", async ({ page }) => {
  await page.goto("/");
  const input = page.locator("#lyra-demo-input");
  await input.fill("/capture test note from playwright");
  await page.getByRole("button", { name: "SEND" }).click();
  await expect(page.locator(".desk-approve")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".desk-approve")).toContainText("APPROVAL");
});

test("settings page lists connections without secrets", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "SETTINGS" })).toBeVisible();
  await expect(page.locator("body")).not.toContainText("sk-");
  await expect(page.locator("body")).toContainText("OS ALARM");
  await expect(page.locator("body")).toContainText("UNAVAILABLE");
});

test("remember shortcut shows an approval card", async ({ page }) => {
  await page.goto("/");
  const input = page.locator("#lyra-demo-input");
  await input.fill("/remember playwright capture note");
  await page.getByRole("button", { name: "SEND" }).click();
  await expect(page.locator(".desk-approve")).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".desk-approve")).toContainText("APPROVAL");
});

test("H hides chat and chips are not SIM", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#lyra-demo-input")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("AZIMUTH");
  await expect(page.locator("body")).not.toContainText("CORE_LOAD · SIM");
  await expect(page.locator(".hud-readiness")).not.toContainText("SIM");
  await page.locator("body").click({ position: { x: 8, y: 8 } });
  await page.keyboard.press("h");
  await expect(page.locator("#lyra-demo-input")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "H · CHAT" })).toBeVisible();
});
