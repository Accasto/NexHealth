import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  CalendarHeart,
  Smile,
  Activity,
  Sparkles,
  Moon,
  Droplets,
  Dumbbell,
  Apple,
} from "lucide-react";

const tabs = [
  {
    key: "agenda",
    label: "Agenda Médica",
    icon: CalendarHeart,
    description:
      "Consultas marcadas e realizadas, sintomas registrados por data, e conteúdo de conscientização sobre câncer baseado em recomendações de saúde pública.",
    items: ["Próxima consulta", "Sintomas recentes", "Conteúdo preventivo"],
  },
  {
    key: "emocional",
    label: "Saúde Emocional",
    icon: Smile,
    description:
      "Registro diário de humor e estresse, com espaço livre pra anotar o que estiver sentindo — dados que alimentam os gráficos em tempo real.",
    items: ["Humor de hoje", "Nível de estresse", "Diário rápido"],
  },
  {
    key: "fisica",
    label: "Saúde Física",
    icon: Activity,
    description:
      "Água, sono, exercício e alimentação básica, tudo em um só lugar, com gráficos que mostram sua evolução ao longo do tempo.",
    items: [
      { icon: Droplets, label: "Água" },
      { icon: Moon, label: "Sono" },
      { icon: Dumbbell, label: "Exercício" },
      { icon: Apple, label: "Alimentação" },
    ],
    grid: true,
  },
  {
    key: "ia",
    label: "Assistente IA",
    icon: Sparkles,
    description:
      "Ajuda a organizar sintomas e dá dicas gerais de bem-estar com base no que você registrou — sempre reforçando que não substitui um profissional.",
    items: ["Registrar sintoma", "Dica personalizada", "Quando procurar ajuda"],
  },
];

function SystemTabs() {
  const [active, setActive] = useState(tabs[0].key);
  const current = tabs.find((t) => t.key === active);

  return (
    <div>
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
        {tabs.map((tab) => {
          const isActive = tab.key === active;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActive(tab.key)}
              className={`hover-heartbeat relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isActive ? "text-white" : "text-slate-500 hover:text-blue-600"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-full bg-blue-600"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <tab.icon className="relative h-4 w-4" />
              <span className="relative">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="relative mt-8 min-h-[13rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="max-w-xl text-slate-600">{current.description}</p>

            {current.grid ? (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {current.items.map(({ icon: Icon, label }, i) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05, duration: 0.3 }}
                    whileHover={{ y: -3 }}
                    className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-6 text-center"
                  >
                    <Icon className="h-5 w-5 text-blue-600" />
                    <span className="font-mono text-xs text-slate-600">
                      {label}
                    </span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <ul className="mt-6 flex flex-col gap-2">
                {current.items.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06, duration: 0.3 }}
                    whileHover={{ x: 4 }}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 font-mono text-sm text-slate-700"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                    {item}
                  </motion.li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default SystemTabs;
