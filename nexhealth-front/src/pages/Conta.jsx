import { useState } from "react";
import { motion } from "motion/react";
import { ShieldCheck, Download, Mail, KeyRound, Trash2, Loader2 } from "lucide-react";
import api from "../lib/api";
import { useAuth } from "../hooks/useAuth";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04, delayChildren: 0 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  },
};

function Conta() {
  const { user, logout, atualizarUsuario } = useAuth();

  const [senhaEmail, setSenhaEmail] = useState("");
  const [novoEmail, setNovoEmail] = useState("");
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [senhaExclusao, setSenhaExclusao] = useState("");
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

  const [carregando, setCarregando] = useState(null);
  const [aviso, setAviso] = useState(null);

  async function trocarEmail(e) {
    e.preventDefault();
    setCarregando("email");
    setAviso(null);
    try {
      const { data } = await api.patch("/conta/email", {
        senhaAtual: senhaEmail,
        novoEmail,
      });
      atualizarUsuario({ email: data.user.email });
      setSenhaEmail("");
      setNovoEmail("");
      setAviso({ tipo: "ok", texto: "E-mail atualizado com sucesso." });
    } catch (e) {
      setAviso({ tipo: "erro", texto: e.message });
    } finally {
      setCarregando(null);
    }
  }

  async function baixarDados() {
    setCarregando("exportar");
    setAviso(null);
    try {
      const { data } = await api.get("/conta/dados");
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "meus-dados-nexhealth.json";
      link.click();
      URL.revokeObjectURL(url);
      setAviso({ tipo: "ok", texto: "Download iniciado." });
    } catch (e) {
      setAviso({ tipo: "erro", texto: e.message });
    } finally {
      setCarregando(null);
    }
  }

  async function trocarSenha(e) {
    e.preventDefault();
    setCarregando("senha");
    setAviso(null);
    try {
      await api.patch("/conta/senha", { senhaAtual, novaSenha });
      setSenhaAtual("");
      setNovaSenha("");
      setAviso({ tipo: "ok", texto: "Senha alterada com sucesso." });
    } catch (e) {
      setAviso({ tipo: "erro", texto: e.message });
    } finally {
      setCarregando(null);
    }
  }

  async function excluirConta(e) {
    e.preventDefault();
    setCarregando("excluir");
    setAviso(null);
    try {
      await api.delete("/conta", { data: { password: senhaExclusao } });
      logout();
      window.location.replace("/");
    } catch (e) {
      setAviso({ tipo: "erro", texto: e.message });
      setCarregando(null);
    }
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex max-w-3xl flex-col gap-6"
    >
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-sky-400 text-white shadow-sm shadow-blue-600/30">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Conta e privacidade
          </h2>
          <p className="text-sm text-slate-500">
            Seus dados pertencem a você. Aqui é possível consultá-los, alterar
            sua senha ou apagar tudo.
          </p>
        </div>
      </motion.div>

      {aviso && (
        <motion.div
          variants={itemVariants}
          className={`rounded-xl border px-4 py-3 text-sm ${
            aviso.tipo === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {aviso.texto}
        </motion.div>
      )}

      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm shadow-blue-900/5 backdrop-blur-md"
      >
        <h3 className="font-display text-sm font-semibold text-slate-700">
          Titular
        </h3>
        <p className="mt-2 text-sm text-slate-600">{user?.name}</p>
        <p className="font-mono text-xs text-slate-400">{user?.email}</p>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm shadow-blue-900/5 backdrop-blur-md"
      >
        <div className="flex items-center gap-2">
          <Download className="h-4 w-4 text-blue-500" />
          <h3 className="font-display text-sm font-semibold text-slate-700">
            Exportar meus dados
          </h3>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Baixe um arquivo com tudo o que o NexHealth guarda sobre você, em
          formato aberto e legível por outros sistemas.
        </p>
        <button
          type="button"
          onClick={baixarDados}
          disabled={carregando === "exportar"}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
        >
          {carregando === "exportar" && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          Baixar arquivo
        </button>
      </motion.div>

      <motion.form
        variants={itemVariants}
        onSubmit={trocarEmail}
        className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm shadow-blue-900/5 backdrop-blur-md"
      >
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-blue-500" />
          <h3 className="font-display text-sm font-semibold text-slate-700">
            Alterar e-mail
          </h3>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="conta-novo-email" className="text-xs font-medium text-slate-500">
              Novo e-mail
            </label>
            <input
              id="conta-novo-email"
              type="email"
              required
              autoComplete="off"
              name="novo-email-nexhealth"
              value={novoEmail}
              onChange={(e) => setNovoEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="conta-senha-email" className="text-xs font-medium text-slate-500">
              Confirme sua senha
            </label>
            <input
              id="conta-senha-email"
              type="password"
              required
              autoComplete="current-password"
              value={senhaEmail}
              onChange={(e) => setSenhaEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={carregando === "email"}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
        >
          {carregando === "email" && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          Salvar novo e-mail
        </button>
      </motion.form>

      <motion.form
        variants={itemVariants}
        onSubmit={trocarSenha}
        className="rounded-2xl border border-white/80 bg-white/85 p-5 shadow-sm shadow-blue-900/5 backdrop-blur-md"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-blue-500" />
          <h3 className="font-display text-sm font-semibold text-slate-700">
            Alterar senha
          </h3>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="conta-senha-atual" className="text-xs font-medium text-slate-500">
              Senha atual
            </label>
            <input
              id="conta-senha-atual"
              type="password"
              required
              autoComplete="current-password"
              value={senhaAtual}
              onChange={(e) => setSenhaAtual(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="conta-nova-senha" className="text-xs font-medium text-slate-500">
              Nova senha
            </label>
            <input
              id="conta-nova-senha"
              type="password"
              required
              autoComplete="new-password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          6 a 16 caracteres, com maiúscula, minúscula, número e símbolo.
        </p>

        <button
          type="submit"
          disabled={carregando === "senha"}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
        >
          {carregando === "senha" && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          Salvar nova senha
        </button>
      </motion.form>

      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-red-200 bg-red-50/60 p-5 shadow-sm backdrop-blur-md"
      >
        <div className="flex items-center gap-2">
          <Trash2 className="h-4 w-4 text-red-500" />
          <h3 className="font-display text-sm font-semibold text-red-700">
            Excluir minha conta
          </h3>
        </div>
        <p className="mt-2 text-sm text-red-700/90">
          Esta ação apaga definitivamente sua conta e todos os registros
          vinculados a ela. Não há como desfazer.
        </p>

        {!confirmandoExclusao ? (
          <button
            type="button"
            onClick={() => setConfirmandoExclusao(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-300 px-5 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
          >
            Quero excluir minha conta
          </button>
        ) : (
          <form onSubmit={excluirConta} className="mt-4 flex flex-col gap-3">
            <div>
              <label htmlFor="conta-senha-exclusao" className="text-xs font-medium text-red-700">
                Confirme sua senha para prosseguir
              </label>
              <input
                id="conta-senha-exclusao"
                type="password"
                required
                autoComplete="current-password"
                value={senhaExclusao}
                onChange={(e) => setSenhaExclusao(e.target.value)}
                className="mt-1 w-full max-w-xs rounded-lg border border-red-300 bg-white px-3 py-2 text-sm focus:border-red-500 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmandoExclusao(false);
                  setSenhaExclusao("");
                }}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={carregando === "excluir"}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                {carregando === "excluir" && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Excluir definitivamente
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}

export default Conta;
