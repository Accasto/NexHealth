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
    const wrapperRaiz = container.firstChild;
    expect(wrapperRaiz.className).not.toMatch(/\boverflow-hidden\b/);
  });
});
