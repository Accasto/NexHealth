import { render, screen } from "@testing-library/react";
import { describe, test, expect } from "vitest";
import CartoesRegistros from "../CartoesRegistros";
import { extrairGrupos } from "../../lib/cartoesIA";

describe("extrairGrupos", () => {
  test("pega só listagens com resultado preenchido", () => {
    const grupos = extrairGrupos([
      { ferramenta: "listar_registros_fisica", resultado: [{ id: 1, data: "2026-11-03" }] },
      { ferramenta: "listar_agenda", resultado: [] },
      { ferramenta: "criar_registro_emocional", resultado: { id: 2 } },
      { ferramenta: "listar_registros_emocional", resultado: { erro: "falhou" } },
    ]);

    expect(grupos).toHaveLength(1);
    expect(grupos[0].tipo).toBe("fisica");
  });
});

describe("CartoesRegistros", () => {
  test("não renderiza nada sem grupos", () => {
    const { container } = render(<CartoesRegistros grupos={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  test("mostra um card de saúde física com os indicadores preenchidos", () => {
    const grupos = [
      {
        tipo: "fisica",
        titulo: "Saúde física",
        itens: [{ id: 1, data: "2026-11-03", sono_horas: 7.5, agua_litros: 2, passos: null }],
      },
    ];
    render(<CartoesRegistros grupos={grupos} />);

    expect(screen.getByText("03/11/2026")).toBeInTheDocument();
    expect(screen.getByText(/7.5 h de sono/)).toBeInTheDocument();
    expect(screen.getByText(/2 L de água/)).toBeInTheDocument();
    expect(screen.queryByText(/passos/)).not.toBeInTheDocument();
  });

  test("mostra título e status do compromisso da agenda", () => {
    const grupos = [
      {
        tipo: "agenda",
        titulo: "Agenda médica",
        itens: [{ id: 3, titulo: "Consulta cardiologista", data_hora: "2026-11-10T14:30:00.000Z", status: "confirmado" }],
      },
    ];
    render(<CartoesRegistros grupos={grupos} />);

    expect(screen.getByText("Consulta cardiologista")).toBeInTheDocument();
    expect(screen.getByText("Confirmado")).toBeInTheDocument();
  });

  test("limita a seis cards e avisa quantos ficaram de fora", () => {
    const itens = Array.from({ length: 9 }, (_, i) => ({
      id: i + 1,
      data: "2026-11-03",
      refeicao: "Almoço",
      descricao: `Prato ${i + 1}`,
    }));
    render(<CartoesRegistros grupos={[{ tipo: "alimentacao", titulo: "Alimentação", itens }]} />);

    expect(screen.getAllByText("Almoço")).toHaveLength(6);
    expect(screen.getByText(/e mais 3 registros/)).toBeInTheDocument();
  });
});
