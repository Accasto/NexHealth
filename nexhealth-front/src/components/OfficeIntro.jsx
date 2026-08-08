import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Stethoscope,
  Clock,
  Leaf,
  ClipboardList,
  ArrowDown,
} from "lucide-react";
import EkgLine from "./EkgLine";

const props = [
  {
    Icon: Stethoscope,
    top: "18%",
    left: "12%",
    factor: 22,
    size: 34,
    rotate: -18,
  },
  { Icon: Leaf, top: "70%", left: "10%", factor: 14, size: 30, rotate: 6 },
  {
    Icon: ClipboardList,
    top: "66%",
    left: "84%",
    factor: 26,
    size: 30,
    rotate: 10,
  },
  { Icon: Clock, top: "16%", left: "82%", factor: 18, size: 30, rotate: 0 },
];

function OfficeIntro() {
  const [hover, setHover] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const sceneRef = useRef(null);

  function handleMouseMove(e) {
    const rect = sceneRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 a 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setPos({ x, y });
  }

  return (
    <section
      ref={sceneRef}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => {
        setHover(false);
        setPos({ x: 0, y: 0 });
      }}
      onMouseMove={handleMouseMove}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950"
    >

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.16),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(56,189,248,0.28),transparent_55%)] transition-opacity duration-[1400ms] ${
          hover ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        className={`relative w-full max-w-5xl px-6 transition-transform duration-[1400ms] ease-out ${
          hover ? "scale-110" : "scale-100"
        }`}
      >

        {props.map(({ Icon, top, left, factor, size, rotate }, i) => (
          <div
            key={i}
            aria-hidden="true"
            style={{
              top,
              left,
              transform: `translate(${pos.x * factor}px, ${
                pos.y * factor
              }px) rotate(${rotate}deg)`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 text-sky-300/25 transition-[transform,color] duration-300 ${
              hover ? "text-sky-300/40" : ""
            }`}
          >
            <Icon width={size} height={size} strokeWidth={1.5} />
          </div>
        ))}

        <div className="mx-auto mb-8 h-16 w-56 overflow-hidden rounded-xl border border-sky-400/20 bg-slate-900/60 sm:w-72">
          <EkgLine className="h-full w-[200%] opacity-70" />
        </div>

        <div
          className={`text-center transition-all duration-[1200ms] ease-out ${
            hover
              ? "translate-y-0 scale-100 opacity-100 blur-none"
              : "translate-y-2 scale-[0.97] opacity-70 blur-[2px]"
          }`}
        >
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-sky-300/70">
            consultório NexHealth
          </p>
          <h1 className="font-display mt-4 text-4xl font-semibold leading-[1.15] text-white sm:text-5xl lg:text-6xl">
            Cuidar da sua saúde
            <br />
            não devia esperar um susto
          </h1>
          <p className="mx-auto mt-6 max-w-md text-slate-300">
            Passe o mouse e entre. O NexHealth nasceu de uma perda próxima, pra
            lembrar que prevenção salva vidas.
          </p>

          <Link
            to="/agenda"
            className="group mt-9 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-sky-400 to-blue-500 px-7 py-3.5 font-semibold text-slate-950 shadow-lg shadow-sky-500/20 transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            Entrar no dashboard
          </Link>
        </div>
      </div>

      <div
        className={`absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-sky-300/60 transition-opacity duration-[1200ms] ${
          hover ? "opacity-100" : "opacity-40"
        }`}
      >
        <span className="font-mono text-[11px] uppercase tracking-widest">
          role a página
        </span>
        <ArrowDown className="h-4 w-4 animate-bounce" />
      </div>
    </section>
  );
}

export default OfficeIntro;
