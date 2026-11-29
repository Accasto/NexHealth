import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { test, expect } from "@playwright/test";

const user = {
  id: 1,
  name: "Usuario E2E",
  email: "e2e@nexhealth.com",
};

const paginas = [
  { rota: "/", nome: "home" },
  { rota: "/login", nome: "login" },
  { rota: "/register", nome: "cadastro" },
  { rota: "/esqueci-senha", nome: "esqueci-senha" },
  { rota: "/redefinir-senha?token=token-e2e", nome: "redefinir-senha" },
  { rota: "/fisica", nome: "saude-fisica", autenticada: true },
  { rota: "/emocional", nome: "saude-emocional", autenticada: true },
  { rota: "/agenda", nome: "agenda", autenticada: true },
  { rota: "/ia", nome: "assistente", autenticada: true },
  { rota: "/conta", nome: "conta", autenticada: true },
];

async function prepararPagina(page, autenticada) {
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
    } else if (
      path.endsWith("/fisica") ||
      path.endsWith("/emocional") ||
      path.endsWith("/agenda") ||
      path.endsWith("/alimentacao") ||
      path.endsWith("/ia/mensagens") ||
      path.endsWith("/notificacoes")
    ) {
      body = [];
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}

for (const pagina of paginas) {
  test(`axe: ${pagina.nome}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await prepararPagina(page, pagina.autenticada);
    await page.goto(pagina.rota);
    await expect(page.locator("body")).toBeVisible();
    await page.waitForTimeout(500);

    const resultados = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    const caminhoRelatorio = testInfo.outputPath("axe-report.json");
    await mkdir(dirname(caminhoRelatorio), { recursive: true });
    await writeFile(
      caminhoRelatorio,
      JSON.stringify(
        {
          pagina: pagina.nome,
          navegador: testInfo.project.name,
          violacoes: resultados.violations,
          aprovados: resultados.passes.length,
          incompletos: resultados.incomplete.length,
        },
        null,
        2,
      ),
    );

    expect(resultados.violations).toEqual([]);
  });
}

test("login mantém ordem de foco previsível pelo teclado", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await prepararPagina(page, false);
  await page.goto("/login");

  const email = page.getByPlaceholder("voce@exemplo.com");
  const linkRecuperacao = page.getByRole("link", { name: "Esqueceu a senha?" });
  const senha = page.getByPlaceholder("••••••••");

  await email.focus();
  await expect(email).toBeFocused();
  await page.keyboard.press("Tab");
  const linkRecebeuFoco = await linkRecuperacao.evaluate(
    (link) => link === document.activeElement,
  );
  expect(await linkRecuperacao.evaluate((link) => link.tabIndex)).toBe(0);
  if (linkRecebeuFoco) await page.keyboard.press("Tab");
  await expect(senha).toBeFocused();
});
