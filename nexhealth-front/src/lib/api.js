import axios from "axios";
import demoAdapter from "./demoApi";

const TOKEN_KEY = "nexhealth:accessToken";
const REFRESH_TOKEN_KEY = "nexhealth:refreshToken";
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3333/api";

const DEMO = import.meta.env.VITE_DEMO === "true";

const api = axios.create({ baseURL, ...(DEMO ? { adapter: demoAdapter } : {}) });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function limparDadosLocaisDaConta() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  Object.keys(localStorage)
    .filter((chave) => chave.startsWith("nexhealth:meta_"))
    .forEach((chave) => localStorage.removeItem(chave));
}

function limparSessaoEIrPraLogin() {
  limparDadosLocaisDaConta();
  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
}

let renovacaoEmAndamento = null;

async function renovarAccessToken() {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) throw new Error("Sem refresh token salvo.");

  const { data } = await axios.post(`${baseURL}/auth/refresh`, { refreshToken });
  localStorage.setItem(TOKEN_KEY, data.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
  return data.accessToken;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const url = originalRequest?.url || "";
    const isRefreshCall = url.includes("/auth/refresh");
    const isLoginOuRegistro = url.includes("/auth/login") || url.includes("/auth/register");

    const podeTentarRenovar =
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshCall &&
      !isLoginOuRegistro &&
      localStorage.getItem(REFRESH_TOKEN_KEY);

    if (podeTentarRenovar) {
      originalRequest._retry = true;
      try {
        renovacaoEmAndamento = renovacaoEmAndamento || renovarAccessToken();
        const novoToken = await renovacaoEmAndamento;
        renovacaoEmAndamento = null;
        originalRequest.headers.Authorization = `Bearer ${novoToken}`;
        return api(originalRequest);
      } catch {
        renovacaoEmAndamento = null;
        limparSessaoEIrPraLogin();
        return Promise.reject(new Error("Sessão expirada. Faça login novamente."));
      }
    }

    if (error.response?.status === 401 && !isLoginOuRegistro) {
      limparSessaoEIrPraLogin();
    }

    const mensagem =
      error.response?.data?.error || "Não foi possível completar a requisição.";
    return Promise.reject(new Error(mensagem));
  },
);

export { TOKEN_KEY, REFRESH_TOKEN_KEY, limparDadosLocaisDaConta };
export default api;
