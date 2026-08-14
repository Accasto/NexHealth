import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import CustomScrollbar from "./components/CustomScrollbar";
import PageLoader from "./components/PageLoader";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

const AgendaMedica = lazy(() => import("./pages/AgendaMedica"));
const SaudeEmocional = lazy(() => import("./pages/SaudeEmocional"));
const SaudeFisica = lazy(() => import("./pages/SaudeFisica"));
const AssistenteIA = lazy(() => import("./pages/AssistenteIA"));

function App() {
  return (
    <BrowserRouter>
      <CustomScrollbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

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
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
