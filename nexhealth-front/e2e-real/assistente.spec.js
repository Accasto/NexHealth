import { test, expect } from "@playwright/test";

const API_URL = "http://localhost:3334/api";
const password = "SenhaForte1!";

test("login, gravação e consulta do assistente usam API e banco reais", async ({
  page,
}) => {
  const email = `e2e-${Date.now()}@nexhealth.test`;
  const registro = await page.request.post(`${API_URL}/auth/register`, {
    data: {
      name: "Usuário E2E real",
      email,
      password,
    },
  });
  expect(registro.status()).toBe(201);
  const { accessToken } = await registro.json();

  try {
    await page.goto("/login");
    await page.getByPlaceholder("voce@exemplo.com").fill(email);
    await page.getByPlaceholder("••••••••").fill(password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/fisica$/);

    await page.goto("/ia");
    await page
      .getByPlaceholder("Pergunte algo ou peça pra registrar...")
      .fill("Registre meu humor e estresse de hoje.");
    await page.getByRole("button", { name: "Enviar mensagem" }).click();
    await expect(
      page.getByText(/Registro criado em saúde emocional/),
    ).toBeVisible({ timeout: 20_000 });

    const consulta = await page.request.get(`${API_URL}/emocional`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(consulta.status()).toBe(200);
    await expect(consulta.json()).resolves.toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          humor: 4,
          estresse: 2,
          nota: "Teste E2E do assistente.",
        }),
      ]),
    );
  } finally {
    await page.request.delete(`${API_URL}/conta`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: { password },
    });
  }
});
