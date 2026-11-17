import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  Check,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "../components/AuthLayout";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const senhasConferem = confirmar.length === 0 || confirmar === password;

  async function handleSubmit(e) {
    e.preventDefault();
    setErro(null);

    if (password !== confirmar) {
      setErro("As senhas não conferem.");
      return;
    }

    setEnviando(true);
    try {
      await register(name, email, password);
      navigate("/fisica", { replace: true });
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AuthLayout
      title="Crie sua conta"
      subtitle="Comece a acompanhar sua saúde hoje mesmo."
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

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <div>
          <label className="text-xs font-medium text-slate-500">Nome</label>
          <div className="mt-1 flex items-center gap-2 rounded-lg border border-slate-200 px-3 transition-colors focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
            <User className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              className="w-full min-w-0 bg-transparent py-2.5 text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none"
            />
          </div>
        </div>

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

        <div>
          <label className="text-xs font-medium text-slate-500">Senha</label>
          <div className="mt-1 flex items-center gap-2 rounded-lg border border-slate-200 px-3 transition-colors focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
            <Lock className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type={mostrarSenha ? "text" : "password"}
              required
              minLength={6}
              maxLength={16}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="crie uma senha"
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
          <p className="mt-1.5 text-xs text-slate-500">
            6 a 16 caracteres, com maiúscula, minúscula, número e símbolo.
          </p>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-500">
            Confirmar senha
          </label>
          <div
            className={`mt-1 flex items-center gap-2 rounded-lg border px-3 transition-colors focus-within:ring-2 ${
              senhasConferem
                ? "border-slate-200 focus-within:border-blue-500 focus-within:ring-blue-100"
                : "border-red-300 focus-within:border-red-400 focus-within:ring-red-100"
            }`}
          >
            <Lock className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type={mostrarSenha ? "text" : "password"}
              required
              autoComplete="new-password"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              placeholder="repita a senha"
              className="w-full min-w-0 bg-transparent py-2.5 text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none"
            />
            {confirmar.length > 0 && senhasConferem && (
              <Check className="h-4 w-4 shrink-0 text-emerald-500" />
            )}
          </div>
          {!senhasConferem && (
            <p className="mt-1 text-xs text-red-500">As senhas não conferem.</p>
          )}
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
          {enviando ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Já tem conta?{" "}
        <Link
          to="/login"
          className="font-semibold text-blue-600 hover:text-blue-700"
        >
          Entrar
        </Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
