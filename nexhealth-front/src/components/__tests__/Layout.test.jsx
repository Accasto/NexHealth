import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, test, expect, vi } from "vitest";
import Layout from "../Layout";

vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => ({ user: null, logout: vi.fn() }),
}));

describe("Layout", () => {
  test("nenhum ancestral da sidebar tem overflow-hidden (quebraria o sticky)", () => {
    const { container } = render(
      <MemoryRouter>
        <Layout />
      </MemoryRouter>,
    );

    // o wrapper raiz é o ancestral direto da sidebar: se ele (ou qualquer
    // outro ancestral) tiver overflow-hidden, a sidebar para de "grudar"
    // no topo e passa a rolar junto com a página inteira
    const wrapperRaiz = container.firstChild;
    expect(wrapperRaiz.className).not.toMatch(/\boverflow-hidden\b/);
  });
});
