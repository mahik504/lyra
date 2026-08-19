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
