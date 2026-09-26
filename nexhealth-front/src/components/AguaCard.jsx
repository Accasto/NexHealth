import { motion } from "motion/react";
import { Pencil } from "lucide-react";
import { AguaIcon } from "./icons/VitalIcons";
import EditableMeta from "./EditableMeta";
import useMetaPersistida from "../hooks/useMetaPersistida";

function AguaCard({ value, onChange }) {
  const [meta, setMeta] = useMetaPersistida("nexhealth:meta_agua", 3);
  const litros = Math.max(0, Math.min(Number(value) || 0, meta));
  const nivel = meta > 0 ? (litros / meta) * 100 : 0;

  return (
    <div className="relative flex w-full gap-4 overflow-hidden rounded-2xl border border-cyan-100 bg-linear-to-br from-cyan-50 to-sky-50 p-4 sm:p-5">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-500 text-white">
            <AguaIcon className="h-6 w-6" />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-cyan-700">Água</span>
            <span className="text-[11px] font-medium text-cyan-600/60">
              litros bebidos
            </span>
          </div>
        </div>

        <label className="group relative flex w-fit items-end gap-1.5 border-b-2 border-dashed border-cyan-300/50 pb-1 transition-colors hover:border-cyan-400 focus-within:border-cyan-500">
          <input
            type="number"
            step="0.1"
            min="0"
            max="20"
            placeholder="1.8"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-20 bg-transparent font-display text-3xl font-semibold text-slate-800 placeholder:text-cyan-300 focus:outline-none"
          />
          <span className="mb-1 text-sm font-medium text-cyan-600/60">L</span>
          <Pencil className="mb-1.5 h-3 w-3 text-cyan-500/70 transition-opacity group-hover:opacity-100" />
        </label>
        <span className="-mt-2.5 text-[10px] font-medium text-cyan-600/50">
          Toque aqui pra registrar
        </span>

        <EditableMeta
          meta={meta}
          unidade="L"
          step={0.5}
          min={0.5}
          max={20}
          onChange={setMeta}
          className="text-[10px] font-medium text-cyan-600/50 hover:text-cyan-700"
        />
      </div>

      <div className="relative h-24 w-12 shrink-0 self-center overflow-hidden rounded-full border-2 border-cyan-200 bg-white/70">
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: `${Math.min(nivel, 100)}%` }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-x-0 bottom-0 overflow-hidden"
        >
          <div className="absolute inset-0 bg-linear-to-b from-cyan-300 to-cyan-500" />
          <svg
            className="animate-wave-drift-x absolute -top-2 left-0 h-4 w-[200%]"
            viewBox="0 0 100 12"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0,6 C8,10 17,2 25,6 C33,10 42,2 50,6 C58,10 67,2 75,6 C83,10 92,2 100,6 L100,12 L0,12 Z"
              fill="#22d3ee"
            />
          </svg>
          <span className="animate-bubble-rise absolute bottom-1 left-2 h-1 w-1 rounded-full bg-white/70 [animation-delay:0s]" />
          <span className="animate-bubble-rise absolute bottom-1 left-6 h-1.5 w-1.5 rounded-full bg-white/60 [animation-delay:.8s]" />
          <span className="animate-bubble-rise absolute bottom-1 left-4 h-1 w-1 rounded-full bg-white/50 [animation-delay:1.6s]" />
        </motion.div>
      </div>
    </div>
  );
}

export default AguaCard;
