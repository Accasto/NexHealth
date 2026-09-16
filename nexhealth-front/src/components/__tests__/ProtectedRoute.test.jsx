import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, test, expect, vi } from "vitest";
import ProtectedRoute from "../ProtectedRoute";
import GuestRoute from "../GuestRoute";

const mockAuth = vi.fn();
vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => mockAuth(),
}));

function renderRotas(rotaInicial) {
  return render(
    <MemoryRouter initialEntries={[rotaInicial]}>
      <Routes>
        <Route path="/login" element={<p>tela de login</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/fisica" element={<p>dashboard</p>} />
        </Route>
        <Route element={<GuestRoute />}>
          <Route path="/entrar" element={<p>formulario</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  test("bloqueia o dashboard quando não há usuário logado", () => {
    mockAuth.mockReturnValue({ user: null, loading: false });
    renderRotas("/fisica");

    expect(screen.queryByText("dashboard")).not.toBeInTheDocument();
    expect(screen.getByText("tela de login")).toBeInTheDocument();
  });

  test("libera o dashboard para usuário autenticado", () => {
    mockAuth.mockReturnValue({ user: { name: "Teste" }, loading: false });
    renderRotas("/fisica");

    expect(screen.getByText("dashboard")).toBeInTheDocument();
  });

  test("não decide nada enquanto a sessão está carregando", () => {
    mockAuth.mockReturnValue({ user: null, loading: true });
    renderRotas("/fisica");

    expect(screen.queryByText("dashboard")).not.toBeInTheDocument();
    expect(screen.queryByText("tela de login")).not.toBeInTheDocument();
  });
});

describe("GuestRoute", () => {
  test("mostra o formulário para visitante", () => {
    mockAuth.mockReturnValue({ user: null, loading: false });
    renderRotas("/entrar");

    expect(screen.getByText("formulario")).toBeInTheDocument();
  });

  test("tira o usuário logado da tela de login", () => {
    mockAuth.mockReturnValue({ user: { name: "Teste" }, loading: false });
    renderRotas("/entrar");

    expect(screen.queryByText("formulario")).not.toBeInTheDocument();
  });
});
