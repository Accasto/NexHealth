import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Mail, Loader2, ArrowRight, CheckCircle2 } from "lucide-react";
import api from "../lib/api";
import AuthLayout from "../components/AuthLayout";

function EsqueciSenha() {
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await api.post("/auth/esqueci-senha", { email });
      setEnviado(true);
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AuthLayout
      title="Recuperar senha"
      subtitle="Informa seu e-mail que a gente manda um link pra você redefinir a senha."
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

      {enviado ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-6 text-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          <p className="text-sm text-emerald-800">
            Se esse e-mail estiver cadastrado, você vai receber um link de
            recuperação em instantes.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div>
            <label className="text-xs font-medium text-slate-500">E-mail</label>
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-slate-200 px-3 transition-colors focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Mail className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="w-full min-w-0 bg-transparent py-2.5 text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none"
              />
            </div>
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
            {enviando ? "Enviando..." : "Enviar link de recuperação"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-slate-500">
        Lembrou a senha?{" "}
        <Link
          to="/login"
          className="font-semibold text-blue-600 hover:text-blue-700"
        >
          Voltar pro login
        </Link>
      </p>
    </AuthLayout>
  );
}

export default EsqueciSenha;
