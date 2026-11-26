import { test, expect } from "@playwright/test";

const user = {
  id: 1,
  name: "Usuario E2E",
  email: "e2e@nexhealth.com",
};

test("realiza login e navega pelos módulos principais", async ({ page }) => {
  await page.route("**/api/auth/login", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user,
        accessToken: "access-token-e2e",
        refreshToken: "refresh-token-e2e",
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
  await page.route("**/api/agenda", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "[]",
    });
  });
  await page.route("**/api/emocional", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "[]",
    });
  });

  await page.goto("/login");
  await page.getByPlaceholder("voce@exemplo.com").fill(user.email);
  await page.getByPlaceholder("••••••••").fill("SenhaForte1!");
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page).toHaveURL(/\/fisica$/);
  await expect(page.getByRole("heading", { name: "Saúde Física" })).toBeVisible();

  await page.getByRole("link", { name: "Agenda Médica" }).click();
  await expect(page).toHaveURL(/\/agenda$/);

  await page.getByRole("link", { name: "Saúde Emocional" }).click();
  await expect(page).toHaveURL(/\/emocional$/);
});

test("cria e remove um registro de saúde física", async ({ page }) => {
  await page.addInitScript(({ tokenKey }) => {
    localStorage.setItem(tokenKey, "access-token-e2e");
  }, { tokenKey: "nexhealth:accessToken" });

  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ user }),
    });
  });

  let registros = [];
  await page.route("**/api/fisica", async (route) => {
    const request = route.request();
    if (request.method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(registros),
      });
      return;
    }
    if (request.method() === "POST") {
      const payload = request.postDataJSON();
      const novo = { id: 1, ...payload };
      registros = [novo, ...registros];
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify(novo),
      });
      return;
    }
    await route.continue();
  });

  await page.route("**/api/fisica/1", async (route) => {
    registros = [];
    await route.fulfill({ status: 204, body: "" });
  });

  await page.goto("/fisica");
  await expect(page.getByText("Nenhum registro ainda.")).toBeVisible();

  await page.getByPlaceholder("7.5").fill("8");
  await page.getByPlaceholder("Como você se sentiu hoje?").fill("Dia normal");
  await page.getByRole("button", { name: "Registrar" }).click();

  await expect(page.getByText("8h")).toBeVisible();
  await page.getByRole("button", { name: "Remover registro" }).click();
  await expect(page.getByText("Nenhum registro ainda.")).toBeVisible();
});
