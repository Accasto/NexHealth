import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const diretorioRelatorios = path.join(raiz, "test-results", "lighthouse");
const porta = 4178;
const origem = `http://127.0.0.1:${porta}`;
const cliLighthouse = path.join(
  raiz,
  "node_modules",
  "lighthouse",
  "cli",
  "index.js",
);
const viteCli = path.join(raiz, "node_modules", "vite", "bin", "vite.js");
const paginas = [
  ["home", "/"],
  ["login", "/login"],
  ["cadastro", "/register"],
  ["recuperar-senha", "/esqueci-senha"],
  ["redefinir-senha", "/redefinir-senha?token=relatorio"],
];

function aguardar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function aguardarServidor(servidor) {
  for (let tentativa = 0; tentativa < 50; tentativa++) {
    if (servidor.exitCode !== null) {
      throw new Error(`Vite preview encerrou com código ${servidor.exitCode}.`);
    }

    try {
      const resposta = await fetch(origem);
      if (resposta.ok) return;
    } catch {
      await aguardar(200);
      continue;
    }
    await aguardar(200);
  }

  throw new Error(`Vite preview não ficou disponível em ${origem}.`);
}

function executarLighthouse(url, destino) {
  return new Promise((resolve, reject) => {
    const processo = spawn(
      process.execPath,
      [
        cliLighthouse,
        url,
        "--quiet",
        "--output=html",
        `--output-path=${destino}`,
        "--only-categories=performance,accessibility,best-practices,seo",
        "--form-factor=mobile",
        "--screenEmulation.mobile=true",
        "--screenEmulation.width=360",
        "--screenEmulation.height=800",
        "--screenEmulation.deviceScaleFactor=1",
        "--chrome-flags=--headless --no-sandbox",
      ],
      {
        cwd: raiz,
        env: {
          ...process.env,
          CHROME_PATH: chromium.executablePath(),
        },
        stdio: "inherit",
      },
    );

    processo.once("error", reject);
    processo.once("exit", (codigo, sinal) => {
      if (codigo === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `Lighthouse falhou para ${url} (código ${codigo ?? sinal}).`,
          ),
        );
      }
    });
  });
}

await mkdir(diretorioRelatorios, { recursive: true });
const servidor = spawn(
  process.execPath,
  [viteCli, "preview", "--host", "127.0.0.1", "--port", String(porta), "--strictPort"],
  { cwd: raiz, stdio: "inherit" },
);

try {
  await aguardarServidor(servidor);
  for (const [nome, rota] of paginas) {
    const destino = path.join(diretorioRelatorios, `${nome}-mobile.html`);
    await executarLighthouse(`${origem}${rota}`, destino);
    console.log(`Relatório salvo: ${destino}`);
  }
} finally {
  servidor.kill();
}
