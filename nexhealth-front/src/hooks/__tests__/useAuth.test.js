import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, test, expect, beforeEach, vi } from "vitest";
import useAuth from "../useAuth";
import { AuthContext } from "../../context/AuthContext";

// Mock da AuthContext
const mockAuthContext = {
  user: null,
  token: null,
  login: vi.fn(),
  logout: vi.fn(),
  isAuthenticated: false,
};

const AuthWrapper = ({ children }) => (
  <AuthContext.Provider value={mockAuthContext}>
    {children}
  </AuthContext.Provider>
);

describe("useAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  test("retorna contexto de autenticação", () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthWrapper,
    });

    expect(result.current).toBeDefined();
    expect(result.current).toHaveProperty("user");
    expect(result.current).toHaveProperty("token");
    expect(result.current).toHaveProperty("login");
    expect(result.current).toHaveProperty("logout");
  });

  test("user é null quando não autenticado", () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthWrapper,
    });

    expect(result.current.user).toBeNull();
  });

  test("isAuthenticated é false quando não autenticado", () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthWrapper,
    });

    expect(result.current.isAuthenticated).toBe(false);
  });

  test("lança erro quando usado fora de AuthProvider", () => {
    // Suprimir erro de console
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => {
      renderHook(() => useAuth());
    }).toThrow();

    consoleError.mockRestore();
  });
});
