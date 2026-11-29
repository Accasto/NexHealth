import autocannon from "autocannon";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { test, expect } from "@playwright/test";

const API_URL = "http://127.0.0.1:3334/api";
const password = "SenhaForte1!";

function resumo(histograma) {
  return {
    min: histograma.min,
    media: histograma.average,
    p50: histograma.p50,
    p90: histograma.p90,
    p99: histograma.p99,
    max: histograma.max,
  };
}

test("mede carga concorrente limitada no fluxo do assistente", async (
  { page },
  testInfo,
) => {
  const email = `carga-${Date.now()}@nexhealth.test`;
  const registro = await page.request.post(`${API_URL}/auth/register`, {
    data: { name: "Teste de carga", email, password },
  });
  expect(registro.status()).toBe(201);
  const { accessToken } = await registro.json();

  try {
    const resultado = await autocannon({
      url: "http://127.0.0.1:3334/api/ia/mensagem",
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mensagem: "Quais tipos de registro de saúde posso acompanhar?",
      }),
      connections: 2,
      pipelining: 1,
      duration: 5,
      overallRate: 2,
      workers: 1,
    });

    const relatorio = {
      requests: resultado.requests,
      statusCodeStats: resultado.statusCodeStats,
      respostasNao2xx: resultado.non2xx,
      erros: resultado.errors,
      timeouts: resultado.timeouts,
      latenciaMs: resumo(resultado.latency),
      throughputBytesPorSegundo: resumo(resultado.throughput),
      duracaoSegundos: resultado.duration,
    };
    const caminho = testInfo.outputPath("load-report.json");
    await mkdir(dirname(caminho), { recursive: true });
    await writeFile(caminho, JSON.stringify(relatorio, null, 2));

    expect(resultado.errors).toBe(0);
    expect(resultado.timeouts).toBe(0);
    expect(
      resultado.non2xx,
      JSON.stringify(resultado.statusCodeStats),
    ).toBe(0);
    expect(resultado.requests.total).toBeGreaterThan(0);
  } finally {
    await page.request.delete(`${API_URL}/conta`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: { password },
    });
  }
});
