import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";

const stats = [
  {
    target: 4,
    suffix: "",
    label: "áreas de saúde acompanhadas num só painel",
  },
  {
    target: 100,
    suffix: "%",
    label: "das respostas da IA reforçam buscar um profissional",
  },
  {
    target: 24,
    suffix: "/7",
    label: "acesso ao seu histórico, direto do navegador",
  },
];

function Counter({ target, suffix, duration = 1.3 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start;
    let frame;
    function tick(timestamp) {
      if (start === undefined) start = timestamp;
      const progress = Math.min((timestamp - start) / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target, duration]);

  return (
    <span
      ref={ref}
      className="animate-count-glow font-display text-4xl font-bold text-blue-600 sm:text-5xl"
    >
      {value}
      {suffix}
    </span>
  );
}

function StatsStrip() {
  return (
    <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-6">
      {stats.map(({ target, suffix, label }) => (
        <div
          key={label}
          className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left"
        >
          <Counter target={target} suffix={suffix} />
          <p className="max-w-[16rem] text-sm text-slate-600">{label}</p>
        </div>
      ))}
    </div>
  );
}

export default StatsStrip;
