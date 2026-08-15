import { motion } from "motion/react";
import { ExercicioIcon } from "./icons/VitalIcons";
import EditableMeta from "./EditableMeta";
import useMetaPersistida from "../hooks/useMetaPersistida";

const RAIO = 26;
const CIRCUNFERENCIA = 2 * Math.PI * RAIO;

function ExercicioCard({ tipo, duracao, onChangeTipo, onChangeDuracao }) {
  const [meta, setMeta] = useMetaPersistida("nexhealth:meta_exercicio", 60);
  const minutos = Math.max(0, Math.min(Number(duracao) || 0, meta));
  const progresso = tipo && meta > 0 ? minutos / meta : 0;

  return (
    <div className="flex w-full flex-col gap-4 rounded-2xl border border-amber-100 bg-linear-to-br from-amber-50 to-orange-50 p-4 sm:p-5">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
            <circle
              cx="32"
              cy="32"
              r={RAIO}
              fill="none"
              stroke="#fde68a"
              strokeWidth="5"
            />
            <motion.circle
              cx="32"
              cy="32"
              r={RAIO}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={CIRCUNFERENCIA}
              initial={{ strokeDashoffset: CIRCUNFERENCIA }}
              animate={{
                strokeDashoffset: CIRCUNFERENCIA * (1 - progresso),
              }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>

          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white">
            {tipo && (
              <motion.span
                animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                className="absolute inset-0 rounded-full bg-amber-400"
              />
            )}
            <ExercicioIcon className="relative h-5 w-5 shrink-0" />
          </span>
        </div>

        <div className="flex min-w-0 flex-col leading-tight">
          <span className="text-sm font-semibold text-amber-700">
            Exercício
          </span>
          <span className="text-[11px] font-medium text-amber-600/60">
            tipo e duração
          </span>
        </div>
      </div>

      <div className="flex items-center rounded-xl border border-white bg-white/70 px-3 transition-colors focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-200">
        <select
          value={tipo}
          onChange={(e) => onChangeTipo(e.target.value)}
          className="min-w-0 flex-1 bg-transparent py-2.5 text-sm font-medium text-slate-800 focus:outline-none"
        >
          <option value="">Nenhum</option>
          <option value="Caminhada">Caminhada</option>
          <option value="Corrida">Corrida</option>
          <option value="Musculação">Musculação</option>
          <option value="Ciclismo">Ciclismo</option>
          <option value="Yoga">Yoga</option>
          <option value="Outro">Outro</option>
        </select>
        <div className="h-5 w-px shrink-0 bg-amber-100" />
        <input
          type="number"
          min="0"
          max="1440"
          placeholder="30"
          disabled={!tipo}
          value={duracao}
          onChange={(e) => onChangeDuracao(e.target.value)}
          className="w-16 shrink-0 bg-transparent py-2.5 text-right text-sm font-medium text-slate-800 placeholder:text-slate-300 focus:outline-none disabled:text-slate-300"
        />
        <span className="shrink-0 text-xs font-medium text-amber-600/60">
          min
        </span>
      </div>

      <EditableMeta
        meta={meta}
        unidade="min"
        step={5}
        min={5}
        max={600}
        onChange={setMeta}
        className="text-[10px] font-medium text-amber-600/50 hover:text-amber-700"
      />
    </div>
  );
}

export default ExercicioCard;
