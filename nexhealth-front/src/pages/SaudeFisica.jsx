import { useEffect, useState } from "react";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Droplets, Moon, Dumbbell, Trash2, Loader2 } from "lucide-react";
import api from "../lib/api";

const hoje = new Date().toISOString().slice(0, 10);

const camposIniciais = {
  data: hoje,
  sono_horas: "",
  agua_litros: "",
  passos: "",
  peso_kg: "",
  exercicio_tipo: "",
  exercicio_min: "",
  observacoes: "",
};

function paraNumeroOuNull(valor) {
  if (valor === "" || valor === undefined) return null;
  const numero = Number(valor);
  return Number.isNaN(numero) ? null : numero;
}

function SaudeFisica() {
  const [registros, setRegistros] = useState([]);
  const [form, setForm] = useState(camposIniciais);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  async function carregar() {
    try {
      const { data } = await api.get("/fisica");
      setRegistros(data);
      setErro(null);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    let cancelado = false;

    api
      .get("/fisica")
      .then(({ data }) => {
        if (!cancelado) {
          setRegistros(data);
          setErro(null);
        }
      })
      .catch((e) => {
        if (!cancelado) setErro(e.message);
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  function handleChange(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setEnviando(true);
    setErro(null);

    try {
      await api.post("/fisica", {
        data: form.data,
        sono_horas: paraNumeroOuNull(form.sono_horas),
        agua_litros: paraNumeroOuNull(form.agua_litros),
        passos: paraNumeroOuNull(form.passos),
        peso_kg: paraNumeroOuNull(form.peso_kg),
        exercicio_tipo: form.exercicio_tipo || null,
        exercicio_min: paraNumeroOuNull(form.exercicio_min),
        observacoes: form.observacoes || null,
      });
      setForm(camposIniciais);
      await carregar();
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  async function handleRemover(id) {
    try {
      await api.delete(`/fisica/${id}`);
      setRegistros((atual) => atual.filter((r) => r.id !== id));
    } catch (e) {
      setErro(e.message);
    }
  }

  const dadosGrafico = [...registros]
    .sort((a, b) => a.data.localeCompare(b.data))
    .map((r) => ({
      data: r.data.slice(5).split("-").reverse().join("/"),
      sono: r.sono_horas,
      agua: r.agua_litros,
      exercicio: r.exercicio_min,
    }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Saúde Física
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Registre água, sono e exercício pra acompanhar sua evolução.
        </p>
      </div>

      {erro && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {erro}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div>
            <label className="text-xs font-medium text-slate-500">Data</label>
            <input
              type="date"
              required
              value={form.data}
              onChange={(e) => handleChange("data", e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Moon className="h-3.5 w-3.5 text-blue-500" />
                Sono (h)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="24"
                placeholder="7.5"
                value={form.sono_horas}
                onChange={(e) => handleChange("sono_horas", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Droplets className="h-3.5 w-3.5 text-blue-500" />
                Água (L)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="20"
                placeholder="1.8"
                value={form.agua_litros}
                onChange={(e) => handleChange("agua_litros", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Dumbbell className="h-3.5 w-3.5 text-blue-500" />
                Exercício
              </label>
              <select
                value={form.exercicio_tipo}
                onChange={(e) => handleChange("exercicio_tipo", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">Nenhum</option>
                <option value="Caminhada">Caminhada</option>
                <option value="Corrida">Corrida</option>
                <option value="Musculação">Musculação</option>
                <option value="Ciclismo">Ciclismo</option>
                <option value="Yoga">Yoga</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500">
                Duração (min)
              </label>
              <input
                type="number"
                min="0"
                max="1440"
                placeholder="30"
                disabled={!form.exercicio_tipo}
                value={form.exercicio_min}
                onChange={(e) => handleChange("exercicio_min", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500">
              Observações
            </label>
            <textarea
              rows={2}
              maxLength={500}
              placeholder="Como você se sentiu hoje?"
              value={form.observacoes}
              onChange={(e) => handleChange("observacoes", e.target.value)}
              className="mt-1 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
            {enviando ? "Salvando..." : "Registrar"}
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-sm font-semibold text-slate-700">
            Evolução
          </h3>
          <div className="mt-4 h-64">
            {dadosGrafico.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Sem registros ainda
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={dadosGrafico}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="data" tick={{ fontSize: 12 }} />
                  <YAxis yAxisId="esquerda" tick={{ fontSize: 12 }} />
                  <YAxis
                    yAxisId="direita"
                    orientation="right"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar
                    yAxisId="direita"
                    dataKey="exercicio"
                    name="Exercício (min)"
                    fill="#bfdbfe"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    yAxisId="esquerda"
                    type="monotone"
                    dataKey="sono"
                    name="Sono (h)"
                    stroke="#2563eb"
                    strokeWidth={2}
                  />
                  <Line
                    yAxisId="esquerda"
                    type="monotone"
                    dataKey="agua"
                    name="Água (L)"
                    stroke="#06b6d4"
                    strokeWidth={2}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="font-display mb-4 text-sm font-semibold text-slate-700">
          Registros
        </h3>

        {carregando ? (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            Carregando...
          </div>
        ) : registros.length === 0 ? (
          <p className="text-sm text-slate-400">Nenhum registro ainda.</p>
        ) : (
          <div className="flex flex-col divide-y divide-slate-100">
            {registros.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                  <span className="font-mono text-xs text-slate-400">
                    {r.data.split("-").reverse().join("/")}
                  </span>
                  {r.sono_horas != null && (
                    <span className="flex items-center gap-1">
                      <Moon className="h-3.5 w-3.5 text-blue-500" />
                      {r.sono_horas}h
                    </span>
                  )}
                  {r.agua_litros != null && (
                    <span className="flex items-center gap-1">
                      <Droplets className="h-3.5 w-3.5 text-blue-500" />
                      {r.agua_litros}L
                    </span>
                  )}
                  {r.exercicio_tipo && (
                    <span className="flex items-center gap-1">
                      <Dumbbell className="h-3.5 w-3.5 text-blue-500" />
                      {r.exercicio_tipo}
                      {r.exercicio_min != null
                        ? ` (${r.exercicio_min}min)`
                        : ""}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleRemover(r.id)}
                  aria-label="Remover registro"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SaudeFisica;
