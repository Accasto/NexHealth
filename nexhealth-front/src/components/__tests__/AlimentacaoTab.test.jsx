import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import AlimentacaoTab from "../AlimentacaoTab";
import api from "../../lib/api";

vi.mock("../../lib/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

const registro = {
  id: 21,
  data: "2026-11-26",
  refeicao: "Almoço",
  descricao: "Arroz, feijão e frango grelhado",
  estimativa_nutricional: null,
};

const estimativa = {
  calorias_kcal: 431,
  proteinas_g: 28.4,
  carboidratos_g: 52,
  gorduras_g: 12.3,
  fibras_g: 6.7,
  observacao: "Consideradas porções usuais.",
};

describe("AlimentacaoTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: [registro] });
  });

  test("mostra a ressalva e remove o texto temporário antigo", async () => {
    render(<AlimentacaoTab />);

    expect(
      await screen.findByText(/estimativas da IA são aproximadas/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Em breve o assistente de IA vai ler seus registros/i),
    ).not.toBeInTheDocument();
  });

  test("pede a estimativa ao Ollama e exibe os nutrientes retornados", async () => {
    api.post.mockResolvedValue({
      data: { ...registro, estimativa_nutricional: estimativa },
    });
    render(<AlimentacaoTab />);

    fireEvent.click(await screen.findByRole("button", { name: /Almoço/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Estimar nutrientes" }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith("/alimentacao/21/estimativa");
    });
    expect(await screen.findByText("431 kcal")).toBeInTheDocument();
    expect(screen.getByText("28,4 g")).toBeInTheDocument();
    expect(screen.getByText("Consideradas porções usuais.")).toBeInTheDocument();
  });
});
