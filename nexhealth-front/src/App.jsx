import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import CustomScrollbar from "./components/CustomScrollbar";
import PageLoader from "./components/PageLoader";
import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import Home from "./pages/Home";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const EsqueciSenha = lazy(() => import("./pages/EsqueciSenha"));
const RedefinirSenha = lazy(() => import("./pages/RedefinirSenha"));
const AgendaMedica = lazy(() => import("./pages/AgendaMedica"));
const SaudeEmocional = lazy(() => import("./pages/SaudeEmocional"));
const SaudeFisica = lazy(() => import("./pages/SaudeFisica"));
const AssistenteIA = lazy(() => import("./pages/AssistenteIA"));
const Conta = lazy(() => import("./pages/Conta"));

function App() {
  return (
    <BrowserRouter>
      <CustomScrollbar />
      <Routes>
        <Route path="/" element={<Home />} />

        <Route element={<GuestRoute />}>
          <Route
            path="/login"
            element={
              <Suspense fallback={<PageLoader />}>
                <Login />
              </Suspense>
            }
          />
          <Route
            path="/register"
            element={
              <Suspense fallback={<PageLoader />}>
                <Register />
              </Suspense>
            }
          />
          <Route
            path="/esqueci-senha"
            element={
              <Suspense fallback={<PageLoader />}>
                <EsqueciSenha />
              </Suspense>
            }
          />
          <Route
            path="/redefinir-senha"
            element={
              <Suspense fallback={<PageLoader />}>
                <RedefinirSenha />
              </Suspense>
            }
          />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route
              path="/agenda"
              element={
                <Suspense fallback={<PageLoader />}>
                  <AgendaMedica />
                </Suspense>
              }
            />
            <Route
              path="/emocional"
              element={
                <Suspense fallback={<PageLoader />}>
                  <SaudeEmocional />
                </Suspense>
              }
            />
            <Route
              path="/fisica"
              element={
                <Suspense fallback={<PageLoader />}>
                  <SaudeFisica />
                </Suspense>
              }
            />
            <Route
              path="/ia"
              element={
                <Suspense fallback={<PageLoader />}>
                  <AssistenteIA />
                </Suspense>
              }
            />
            <Route
              path="/conta"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Conta />
                </Suspense>
              }
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
