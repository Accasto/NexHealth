import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { HeartPulse, Moon, Droplets, ArrowLeft } from "lucide-react";

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen bg-white">
      <div className="bg-grid-blue relative hidden w-1/2 flex-col justify-between overflow-hidden p-10 lg:flex">
        <div
          aria-hidden="true"
          className="animate-blob-float-slow absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-blob-float-slower absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-sky-300/20 blur-3xl"
        />

        <Link
          to="/"
          className="hover-heartbeat relative z-10 flex items-center gap-2.5 text-white/90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
            <HeartPulse className="h-4.5 w-4.5" />
          </span>
          <span className="font-display text-lg font-bold">NexHealth</span>
        </Link>

        <div className="relative z-10">
          <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-mono text-xs text-blue-50 backdrop-blur-sm">
            <span className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-white" />
            Monitoramento em tempo real
          </span>

          <h1 className="font-display animate-fade-up mt-6 max-w-sm text-3xl font-semibold leading-tight text-white [animation-delay:80ms]">
            Cuidar da saúde é rotina, não deveria ser emergência
          </h1>
          <p className="animate-fade-up mt-4 max-w-sm text-sm leading-relaxed text-blue-50 [animation-delay:160ms]">
            Agenda, sintomas, corpo e mente em um só lugar, com uma IA que
            orienta sem nunca diagnosticar.
          </p>
        </div>

        <div className="relative z-10 flex gap-3">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="animate-wave-bob-slow flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 backdrop-blur-sm"
          >
            <Moon className="h-4 w-4 text-blue-100" />
            <span className="font-mono text-xs text-white">7h20 sono</span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6 }}
            className="animate-wave-bob-fast flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 backdrop-blur-sm"
          >
            <Droplets className="h-4 w-4 text-blue-100" />
            <span className="font-mono text-xs text-white">1.8L água</span>
          </motion.div>
        </div>
      </div>

      <div className="flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-1/2 lg:px-16">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-1.5 self-start text-sm font-medium text-slate-400 transition-colors hover:text-slate-600 lg:hidden"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Link>

        <div className="mx-auto w-full max-w-sm">
          <span className="font-display text-lg font-bold lg:hidden">
            <span className="text-slate-900">Nex</span>
            <span className="text-blue-600">Health</span>
          </span>

          <h2 className="font-display mt-4 text-2xl font-bold text-slate-900 lg:mt-0">
            {title}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>

          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
