import { useRef, useState } from "react";
import { motion } from "motion/react";

function WaveFooter() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const ref = useRef(null);

  function handleMove(e) {
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x, y });
  }

  return (
    <footer
      id="contato"
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      className="relative overflow-hidden bg-linear-to-b from-blue-500 to-blue-700 pt-16"
    >
      <svg
        viewBox="0 0 1440 140"
        className="absolute inset-x-0 -top-1 h-24 w-full sm:h-32"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <motion.path
          fill="#ffffff"
          animate={{
            d: [
              "M0,60 C240,110 480,10 720,60 C960,110 1200,10 1440,60 L1440,0 L0,0 Z",
              "M0,40 C240,10 480,110 720,50 C960,10 1200,90 1440,40 L1440,0 L0,0 Z",
              "M0,60 C240,110 480,10 720,60 C960,110 1200,10 1440,60 L1440,0 L0,0 Z",
            ],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          style={{
            transform: `translate(${offset.x * 24}px, ${offset.y * 14}px)`,
          }}
        />
      </svg>

      <svg
        viewBox="0 0 1440 140"
        className="absolute inset-x-0 top-3 h-24 w-full opacity-40 sm:h-32"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <motion.path
          fill="#ffffff"
          animate={{
            d: [
              "M0,80 C360,20 1080,120 1440,80 L1440,0 L0,0 Z",
              "M0,70 C360,120 1080,20 1440,70 L1440,0 L0,0 Z",
              "M0,80 C360,20 1080,120 1440,80 L1440,0 L0,0 Z",
            ],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          style={{
            transform: `translate(${offset.x * -16}px, ${offset.y * 10}px)`,
          }}
        />
      </svg>

      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-start gap-2 px-6 pb-10 pt-20 sm:px-10 lg:px-20">
        <span className="font-display text-lg font-bold text-white">
          NexHealth
        </span>
        <p className="font-mono text-xs text-blue-100">
          projeto de TCC com um propósito pessoal por trás.
        </p>
        <p className="font-mono text-xs text-blue-100">
          contato@nexhealth.exemplo
        </p>
      </div>
    </footer>
  );
}

export default WaveFooter;
