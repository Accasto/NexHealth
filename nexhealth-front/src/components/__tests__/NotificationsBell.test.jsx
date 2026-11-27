import { beforeEach, describe, expect, test, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import api from "../../lib/api";
import NotificationsBell from "../NotificationsBell";

vi.mock("../../lib/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

function dataHojeLocal() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

const relatorio = {
  id: 8,
  tipo: "relatorio_diario_ia",
  data_referencia: dataHojeLocal(),
  titulo: "Relatório diário da IA",
  conteudo: "Você registrou 7 horas de sono hoje.",
};

describe("NotificationsBell", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: [] });
  });

  test("mostra relatórios persistidos e oferece atualização do dia", async () => {
    const user = userEvent.setup();
    api.get.mockResolvedValue({ data: [relatorio] });
    render(<NotificationsBell />);

    await user.click(screen.getByRole("button", { name: "Notificações" }));

    expect(await screen.findByText(relatorio.conteudo)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Atualizar relatório" }),
    ).toBeInTheDocument();
  });

  test("gera manualmente o relatório e mostra o resultado persistido", async () => {
    const user = userEvent.setup();
    api.post.mockResolvedValue({ data: relatorio });
    render(<NotificationsBell />);

    await user.click(screen.getByRole("button", { name: "Notificações" }));
    await user.click(
      await screen.findByRole("button", { name: "Gerar relatório de hoje" }),
    );

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/notificacoes/relatorio-diario", {
        data: dataHojeLocal(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      });
    });
    expect(await screen.findByText(relatorio.conteudo)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Atualizar relatório" }),
    ).toBeInTheDocument();
  });

  test("mostra o erro retornado quando não há dados para gerar relatório", async () => {
    const user = userEvent.setup();
    api.post.mockRejectedValue(
      new Error("Ainda não há registros de hoje para gerar um relatório."),
    );
    render(<NotificationsBell />);

    await user.click(screen.getByRole("button", { name: "Notificações" }));
    await user.click(
      await screen.findByRole("button", { name: "Gerar relatório de hoje" }),
    );

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent(/não há registros de hoje/i);
  });
});
