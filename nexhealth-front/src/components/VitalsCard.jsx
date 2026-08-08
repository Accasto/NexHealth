import { motion } from "motion/react";
import { Moon, Droplets, Smile, Move } from "lucide-react";

const rows = [
  { icon: Moon, label: "Sono", value: "7h 20min" },
  { icon: Droplets, label: "Água", value: "1.8L" },
  { icon: Smile, label: "Humor", value: "4/5" },
];

function VitalsCard() {
  return (
    <motion.div
      drag
      dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
      dragElastic={0.65}
      dragTransition={{ bounceStiffness: 500, bounceDamping: 18 }}
      whileDrag={{ scale: 1.05, boxShadow: "0 25px 50px rgba(15,23,42,0.25)" }}
      initial={{ rotate: 3, opacity: 0, y: 16 }}
      animate={{ rotate: 3, opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative cursor-grab touch-none rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 active:cursor-grabbing"
    >
      {/* Dica de que dá pra arrastar */}
      <span className="absolute -top-3 right-4 flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 font-mono text-[10px] text-white">
        <Move className="h-3 w-3" />
        arraste
      </span>

      <div className="flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-wide text-slate-400">
          hoje
        </span>
        <span className="flex items-center gap-1.5">
          <span className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span className="font-mono text-xs text-emerald-600">ao vivo</span>
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm text-slate-500">
              <Icon className="h-4 w-4 text-blue-500" />
              {label}
            </span>
            <span className="font-mono text-sm font-medium text-slate-900">
              {value}
            </span>
          </div>
        ))}
      </div>

      <svg viewBox="0 0 200 40" className="mt-4 h-10 w-full" aria-hidden="true">
        <polyline
          points="0,30 25,22 50,26 75,10 100,18 125,8 150,15 175,5 200,12"
          fill="none"
          stroke="#2563eb"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  );
}

export default VitalsCard;
