import { test, expect } from "@playwright/test";

const user = {
  id: 1,
  name: "Usuario E2E",
  email: "e2e@nexhealth.com",
};

const fisica = [
  {
    id: 1,
    data: "2026-11-28",
    sono_horas: 7.5,
    agua_litros: 2,
    peso_kg: 70,
    exercicio_min: 30,
  },
];

const emocional = [
  {
    id: 2,
    data: "2026-11-28",
    humor: 4,
    estresse: 2,
    nota: "Dia tranquilo",
  },
];

async function prepararPagina(page, autenticada = false) {
  if (autenticada) {
    await page.addInitScript(() => {
      localStorage.setItem("nexhealth:accessToken", "access-token-e2e");
    });
  }

  await page.route("**/api/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    let body = {};

    if (path.endsWith("/auth/me")) {
      body = { user };
    } else if (path.endsWith("/fisica")) {
      body = fisica;
    } else if (path.endsWith("/emocional")) {
      body = emocional;
    } else if (
      path.endsWith("/agenda") ||
      path.endsWith("/alimentacao") ||
      path.endsWith("/ia/mensagens") ||
      path.endsWith("/notificacoes")
    ) {
      body = [];
    } else if (path.endsWith("/conta/dados")) {
      body = { user };
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}

const paginas = [
  { rota: "/", titulo: "Cuidar da saúde é rotina, não deveria ser emergência" },
  { rota: "/login", titulo: "Bem-vindo de volta" },
  { rota: "/register", titulo: "Crie sua conta" },
  { rota: "/esqueci-senha", titulo: "Recuperar senha" },
  {
    rota: "/redefinir-senha?token=token-e2e",
    titulo: "Redefinir senha",
  },
  { rota: "/fisica", titulo: "Saúde Física", autenticada: true },
  { rota: "/emocional", titulo: "Saúde Emocional", autenticada: true },
  { rota: "/agenda", titulo: "Agenda Médica", autenticada: true },
  { rota: "/ia", titulo: "Assistente IA", autenticada: true },
  { rota: "/conta", titulo: "Conta e privacidade", autenticada: true },
];

test.describe("páginas em viewport de 360 px", () => {
  for (const pagina of paginas) {
    test(`renderiza ${pagina.rota}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await prepararPagina(page, pagina.autenticada);
      await page.goto(pagina.rota);

      await expect(
        page.getByRole("heading", { name: pagina.titulo, exact: true }),
      ).toBeVisible();
      await expect
        .poll(() =>
          page.evaluate(
            () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          ),
        )
        .toBe(true);
    });
  }
});

test("renderiza o gráfico de evolução física com registros", async ({ page }) => {
  await prepararPagina(page, true);
  await page.goto("/fisica");

  await expect(page.getByText("Evolução", { exact: true })).toBeVisible();
  await expect(page.locator(".recharts-line")).toHaveCount(2);
  await expect(page.getByText("7.5h méd.")).toBeVisible();
});

test("renderiza o gráfico de evolução emocional com registros", async ({ page }) => {
  await prepararPagina(page, true);
  await page.goto("/emocional");

  await expect(page.getByText("Evolução do humor", { exact: true })).toBeVisible();
  await expect(page.locator(".recharts-line")).toHaveCount(1);
  await expect(page.getByText("Bom méd.")).toBeVisible();
});
