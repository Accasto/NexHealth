import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import CustomScrollbar from "./components/CustomScrollbar";
import Home from "./pages/Home";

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

        <Route element={<Layout />}>
          <Route
            path="/agenda"
            element={
              <Suspense fallback={null}>
                <AgendaMedica />
              </Suspense>
            }
          />
          <Route
            path="/emocional"
            element={
              <Suspense fallback={null}>
                <SaudeEmocional />
              </Suspense>
            }
          />
          <Route
            path="/fisica"
            element={
              <Suspense fallback={null}>
                <SaudeFisica />
              </Suspense>
            }
          />
          <Route
            path="/ia"
            element={
              <Suspense fallback={null}>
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
