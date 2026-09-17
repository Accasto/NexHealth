import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Lock, Eye, EyeOff, Loader2, ArrowRight, CheckCircle2 } from "lucide-react";
import api from "../lib/api";
import AuthLayout from "../components/AuthLayout";

function RedefinirSenha() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const navigate = useNavigate();

  const [novaSenha, setNovaSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await api.post("/auth/redefinir-senha", { token, novaSenha });
      setSucesso(true);
      setTimeout(() => navigate("/login", { replace: true }), 2000);
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  if (!token) {
    return (
      <AuthLayout title="Link inválido" subtitle="Esse link de recuperação está incompleto.">
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700">
          Não encontramos um token de recuperação nessa URL. Solicite um novo
          link.
        </div>
        <p className="mt-6 text-center text-sm text-slate-500">
          <Link
            to="/esqueci-senha"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Pedir novo link
          </Link>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Redefinir senha"
      subtitle="Escolhe uma nova senha pra sua conta."
    >
      <AnimatePresence>
        {erro && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 20 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className="overflow-hidden rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {erro}
          </motion.div>
        )}
      </AnimatePresence>

      {sucesso ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-6 text-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          <p className="text-sm text-emerald-800">
            Senha redefinida com sucesso! Te levando pro login...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="text-xs font-medium text-slate-500">
              Nova senha
            </label>
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-slate-200 px-3 transition-colors focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Lock className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type={mostrarSenha ? "text" : "password"}
                required
                autoComplete="new-password"
                minLength={6}
                maxLength={16}
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full min-w-0 bg-transparent py-2.5 text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((v) => !v)}
                aria-label={mostrarSenha ? "Esconder senha" : "Mostrar senha"}
                className="shrink-0 text-slate-400 hover:text-slate-600"
              >
                {mostrarSenha ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              6 a 16 caracteres, com maiúscula, minúscula, número e símbolo.
            </p>
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="hover-heartbeat group mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
          >
            {enviando ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            )}
            {enviando ? "Salvando..." : "Redefinir senha"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}

export default RedefinirSenha;
