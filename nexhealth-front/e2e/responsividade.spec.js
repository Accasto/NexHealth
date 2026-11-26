import { test, expect } from "@playwright/test";

test("abre o menu principal em tela mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("nexhealth:accessToken", "access-token-e2e");
  });

  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: { id: 1, name: "Usuario E2E", email: "e2e@nexhealth.com" },
      }),
    });
  });

  await page.route("**/api/fisica", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "[]",
    });
  });

  await page.goto("/fisica");
  await page.getByRole("button", { name: "Abrir menu" }).click();
  await expect(page.getByRole("link", { name: "Agenda Médica" })).toBeVisible();
});
