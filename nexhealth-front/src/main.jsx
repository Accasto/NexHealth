import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/tangerine/latin-400.css";
import "@fontsource/tangerine/latin-700.css";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/allura/latin-400.css";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

const PRECARGA_POR_ROTA = {
  "/login": () => import("./pages/Login"),
  "/register": () => import("./pages/Register"),
  "/agenda": () => import("./pages/AgendaMedica"),
  "/emocional": () => import("./pages/SaudeEmocional"),
  "/fisica": () => import("./pages/SaudeFisica"),
  "/ia": () => import("./pages/AssistenteIA"),
  "/conta": () => import("./pages/Conta"),
};

PRECARGA_POR_ROTA[window.location.pathname]?.();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);
