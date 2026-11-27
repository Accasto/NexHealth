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

test("solicita uma estimativa nutricional para uma refeição", async ({ page }) => {
  const meal = {
    id: 31,
    data: "2026-11-26",
    refeicao: "Café da manhã",
    descricao: "Ovos mexidos e pão integral",
    estimativa_nutricional: null,
  };

  await page.addInitScript(() => {
    localStorage.setItem("nexhealth:accessToken", "access-token-e2e");
  });
  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ user }),
    });
  });
  await page.route("**/api/fisica", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "[]",
    });
  });
  await page.route("**/api/alimentacao", async (route) => {
    if (route.request().method() === "POST") {
      const novaRefeicao = { ...meal, ...route.request().postDataJSON() };
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify(novaRefeicao),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "[]",
    });
  });
  await page.route("**/api/alimentacao/31/estimativa", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ...meal,
        estimativa_nutricional: {
          calorias_kcal: 350,
          proteinas_g: 20,
          carboidratos_g: 30,
          gorduras_g: 15,
          fibras_g: 5,
          observacao: "Porções aproximadas.",
        },
      }),
    });
  });

  await page.goto("/fisica");
  await page.getByRole("button", { name: "Alimentação" }).click();
  await expect(page.getByText(/estimativas da IA são aproximadas/i)).toBeVisible();
  await page.getByPlaceholder(/2 ovos mexidos/).fill(meal.descricao);
  await page.getByRole("button", { name: "Registrar" }).click();
  await page.getByRole("button", { name: "Estimar nutrientes" }).click();

  await expect(page.getByText("350 kcal")).toBeVisible();
  await expect(page.getByText("Porções aproximadas.")).toBeVisible();
});

test("gera um relatório diário pela central de notificações", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("nexhealth:accessToken", "access-token-e2e");
  });
  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ user }),
    });
  });
  await page.route("**/api/fisica", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        { id: 1, data: "2026-11-26", sono_horas: 7.5, agua_litros: 2 },
      ]),
    });
  });
  await page.route("**/api/notificacoes", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "[]",
    });
  });
  await page.route("**/api/notificacoes/relatorio-diario", async (route) => {
    const { data } = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 1,
        tipo: "relatorio_diario_ia",
        data_referencia: data,
        titulo: "Relatório diário da IA",
        conteudo: "Você registrou 7,5 horas de sono e 2 litros de água.",
      }),
    });
  });

  await page.goto("/fisica");
  await page.getByRole("button", { name: "Notificações" }).click();
  await page.getByRole("button", { name: "Gerar relatório de hoje" }).click();

  await expect(
    page.getByText("Você registrou 7,5 horas de sono e 2 litros de água."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Atualizar relatório" }),
  ).toBeVisible();
});
