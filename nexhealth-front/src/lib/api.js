import axios from "axios";

const TOKEN_KEY = "nexhealth:token";
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3333/api";

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const mensagem =
      error.response?.data?.error || "Não foi possível completar a requisição.";
    return Promise.reject(new Error(mensagem));
  },
);

export { TOKEN_KEY };
export default api;
