import { useEffect, useState } from "react";
import api, { TOKEN_KEY, REFRESH_TOKEN_KEY } from "../lib/api";
import AuthContext from "./AuthContextObject";

function guardarTokens(data) {
  localStorage.setItem(TOKEN_KEY, data.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const { data } = await api.get("/auth/me");
        if (active) setUser(data.user);
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    guardarTokens(data);
    setUser(data.user);
    return data.user;
  }

  async function register(name, email, password) {
    const { data } = await api.post("/auth/register", {
      name,
      email,
      password,
    });
    guardarTokens(data);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (refreshToken) {
      await api.post("/auth/logout", { refreshToken }).catch(() => null);
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    setUser(null);
  }

  function atualizarUsuario(dadosParciais) {
    setUser((atual) => (atual ? { ...atual, ...dadosParciais } : atual));
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, atualizarUsuario }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export { AuthProvider };
