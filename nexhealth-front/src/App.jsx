import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import AgendaMedica from "./pages/AgendaMedica";
import SaudeEmocional from "./pages/SaudeEmocional";
import SaudeFisica from "./pages/SaudeFisica";
import AssistenteIA from "./pages/AssistenteIA";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route element={<Layout />}>
          <Route path="/agenda" element={<AgendaMedica />} />
          <Route path="/emocional" element={<SaudeEmocional />} />
          <Route path="/fisica" element={<SaudeFisica />} />
          <Route path="/ia" element={<AssistenteIA />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
