import { motion } from "motion/react";
import {
  CalendarHeart,
  Plus,
  MapPin,
  Stethoscope,
  Clock,
  PenSquare,
} from "lucide-react";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

const CONSULTAS_EXEMPLO = [
  {
    titulo: "Check-up anual",
    especialidade: "Clínico geral",
    data: "22/09",
    hora: "09:30",
    local: "Clínica Bem Estar",
    status: "Confirmada",
  },
  {
    titulo: "Retorno",
    especialidade: "Cardiologia",
    data: "05/10",
    hora: "14:00",
    local: "Hospital Santa Vida",
    status: "Aguardando confirmação",
  },
];

function BadgeWireframe() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
      <PenSquare className="h-3 w-3" />
      Wireframe — layout de referência, ainda sem dados reais
    </span>
  );
}

function AgendaMedica() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6"
    >
      <motion.div
        variants={itemVariants}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-blue-600 to-sky-400 text-white shadow-sm shadow-blue-600/30">
            <CalendarHeart className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Agenda Médica
            </h2>
            <p className="text-sm text-slate-500">
              Suas consultas e retornos, tudo num só lugar.
            </p>
          </div>
        </div>
        <BadgeWireframe />
      </motion.div>

      <motion.button
        variants={itemVariants}
        type="button"
        disabled
        className="inline-flex w-fit cursor-not-allowed items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white opacity-60"
      >
        <Plus className="h-4 w-4" />
        Novo agendamento
      </motion.button>

      <motion.div variants={itemVariants} className="flex flex-col gap-3">
        {CONSULTAS_EXEMPLO.map((c) => (
          <div
            key={c.titulo}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/85 px-4 py-4 shadow-sm shadow-blue-900/5 backdrop-blur-md"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4 text-blue-500" />
                <span className="font-display text-sm font-semibold text-slate-800">
                  {c.titulo}
                </span>
                <span className="text-xs text-slate-400">
                  · {c.especialidade}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {c.data} às {c.hora}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {c.local}
                </span>
              </div>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                c.status === "Confirmada"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {c.status}
            </span>
          </div>
        ))}
      </motion.div>

      <motion.p variants={itemVariants} className="text-center text-xs text-slate-400">
        Consultas de exemplo — o agendamento de verdade entra numa próxima etapa.
      </motion.p>
    </motion.div>
  );
}

export default AgendaMedica;
