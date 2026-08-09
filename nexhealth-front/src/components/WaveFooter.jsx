import { useRef, useState } from "react";
import Shell from "./Shell";

function WaveFooter() {
  const ref = useRef(null);
  const [glow, setGlow] = useState({ x: 50, y: 0, active: false });

  function handleMouseMove(e) {
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setGlow({ x, y, active: true });
  }

  return (
    <footer
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setGlow((g) => ({ ...g, active: false }))}
      className="wave-hover relative overflow-hidden pt-24"
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: glow.active ? 1 : 0,
          background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.35), transparent 40%)`,
        }}
      />

      <svg
        className="absolute inset-x-0 top-0 h-24 w-full text-blue-600"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,50 C240,90 480,10 720,50 C960,90 1200,10 1440,50 L1440,0 L0,0 Z"
          fill="white"
        />
      </svg>

      <div className="relative bg-blue-600 pb-14 pt-10">
        <svg
          className="animate-wave-slow absolute -top-1 left-0 h-14 w-[200%] text-blue-500/60"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,30 C180,60 360,0 540,30 C720,60 900,0 1080,30 C1260,60 1440,0 1440,30 L1440,60 L0,60 Z M720,30 C900,60 1080,0 1260,30 C1440,60 1620,0 1800,30 C1980,60 2160,0 2160,30 L2160,60 L720,60 Z"
            fill="currentColor"
          />
        </svg>
        <svg
          className="animate-wave-fast absolute -top-1 left-0 h-10 w-[200%] text-blue-400/40"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,20 C200,50 400,0 600,20 C800,50 1000,0 1200,20 C1400,50 1440,0 1440,20 L1440,60 L0,60 Z M720,20 C920,50 1120,0 1320,20 C1520,50 1720,0 1920,20 C2120,50 2160,0 2160,20 L2160,60 L720,60 Z"
            fill="currentColor"
          />
        </svg>

        <Shell className="relative flex flex-col items-center gap-3 text-center">
          <p className="font-display text-lg font-semibold text-white">
            NexHealth
          </p>
          <p className="font-mono text-xs text-blue-100">
            projeto de TCC com um propósito pessoal por trás.
          </p>
          <p id="contato" className="font-mono text-xs text-blue-100">
            contato@nexhealth.exemplo
          </p>
        </Shell>
      </div>
    </footer>
  );
}

export default WaveFooter;
