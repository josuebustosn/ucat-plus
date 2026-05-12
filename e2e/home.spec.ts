import { test, expect } from "@playwright/test";

test("la home carga y tiene el título de UCAT+", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBeTruthy();
  await expect(page).toHaveTitle(/UCAT\+/);
});
