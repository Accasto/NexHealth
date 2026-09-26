import { motion } from "motion/react";
import { Pencil } from "lucide-react";
import { SonoIcon } from "./icons/VitalIcons";
import EditableMeta from "./EditableMeta";
import useMetaPersistida from "../hooks/useMetaPersistida";

const STARS = [
  { top: "14%", left: "18%", size: 3, delay: 0 },
  { top: "22%", left: "78%", size: 2, delay: 0.6 },
  { top: "38%", left: "50%", size: 2, delay: 1.2 },
  { top: "58%", left: "16%", size: 2, delay: 0.3 },
  { top: "68%", left: "82%", size: 3, delay: 0.9 },
  { top: "80%", left: "40%", size: 2, delay: 1.5 },
  { top: "30%", left: "30%", size: 1.5, delay: 1.8 },
  { top: "12%", left: "60%", size: 1.5, delay: 0.4 },
];

function SonoCard({ value, onChange, isLoading = false }) {
  const [meta, setMeta] = useMetaPersistida("nexhealth:meta_sono", 9);
  const horas = Math.max(0, Math.min(Number(value) || 0, meta));
  const progresso = meta > 0 ? (horas / meta) * 100 : 0;

  return (
    <div className="relative flex w-full flex-col gap-4 overflow-hidden rounded-2xl border border-indigo-900/40 bg-linear-to-br from-indigo-950 via-blue-950 to-indigo-900 p-4 shadow-lg shadow-indigo-950/20 sm:p-5">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STARS.map((star, i) => (
          <span
            key={i}
            className="animate-star-twinkle absolute rounded-full bg-white"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="relative flex items-center gap-2.5">
        <motion.span
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-200"
          style={{ filter: "drop-shadow(0 0 6px rgba(96,165,250,0.55))" }}
        >
          <SonoIcon className="h-6 w-6" />
        </motion.span>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold text-blue-100">Sono</span>
          <span className="text-[11px] font-medium text-blue-300/70">
            horas dormidas
          </span>
        </div>
      </div>

      <label className="group relative flex w-fit items-end gap-1.5 border-b-2 border-dashed border-blue-400/30 pb-1 transition-colors hover:border-blue-300/60 focus-within:border-blue-300">
        <input
          type="number"
          step="0.5"
          min="0"
          max="24"
          placeholder="7.5"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={isLoading}
          className="w-20 bg-transparent font-display text-3xl font-semibold text-white placeholder:text-blue-300/30 focus:outline-none disabled:opacity-50"
        />
        <span className="mb-1 text-sm font-medium text-blue-300/70">h</span>
        <Pencil className="mb-1.5 h-3 w-3 text-blue-300/60 transition-opacity group-hover:opacity-100" />
      </label>
      <span className="-mt-2.5 text-[10px] font-medium text-blue-300/50">
        Toque aqui pra registrar
      </span>

      <div className="relative">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progresso, 100)}%` }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full bg-linear-to-r from-blue-400 to-indigo-300"
            style={{ boxShadow: "0 0 8px rgba(96,165,250,0.7)" }}
          />
        </div>
        <EditableMeta
          meta={meta}
          unidade="h"
          step={0.5}
          min={1}
          max={24}
          onChange={setMeta}
          className="mt-1.5 text-[10px] font-medium text-blue-300/50 hover:text-blue-200"
        />
      </div>
    </div>
  );
}

export default SonoCard;
