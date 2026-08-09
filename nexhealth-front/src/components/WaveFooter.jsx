import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import Shell from "./Shell";

function WaveFooter() {
  const ref = useRef(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(0);
  const glowOpacity = useMotionValue(0);

  const mouseX = useSpring(rawX, { stiffness: 110, damping: 18, mass: 0.5 });
  const mouseY = useSpring(rawY, { stiffness: 110, damping: 18, mass: 0.5 });

  const skewSlow = useTransform(mouseX, [-1, 1], [-7, 7]);
  const skewFast = useTransform(mouseX, [-1, 1], [9, -9]);
  const liftSlow = useTransform(mouseY, [-1, 1], [-8, 10]);
  const liftFast = useTransform(mouseY, [-1, 1], [8, -10]);

  function handleMouseMove(e) {
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawX.set(px * 2 - 1);
    rawY.set(py * 2 - 1);
    glowX.set(px * 100);
    glowY.set(py * 100);
    glowOpacity.set(1);
  }

  function handleMouseLeave() {
    rawX.set(0);
    rawY.set(0);
    glowOpacity.set(0);
  }

  return (
    <footer
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden pt-24"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: glowOpacity,
          background: useTransform(
            [glowX, glowY],
            ([gx, gy]) =>
              `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.35), transparent 40%)`,
          ),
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
        <motion.div
          aria-hidden="true"
          className="absolute -top-1 left-0 h-14 w-[200%] origin-bottom"
          style={{ skewX: skewSlow, y: liftSlow }}
        >
          <svg
            className="animate-wave-slow h-full w-full text-blue-500/60"
            viewBox="0 0 1440 60"
            preserveAspectRatio="none"
          >
            <path
              d="M0,30 C180,60 360,0 540,30 C720,60 900,0 1080,30 C1260,60 1440,0 1440,30 L1440,60 L0,60 Z M720,30 C900,60 1080,0 1260,30 C1440,60 1620,0 1800,30 C1980,60 2160,0 2160,30 L2160,60 L720,60 Z"
              fill="currentColor"
            />
          </svg>
        </motion.div>
        <motion.div
          aria-hidden="true"
          className="absolute -top-1 left-0 h-10 w-[200%] origin-bottom"
          style={{ skewX: skewFast, y: liftFast }}
        >
          <svg
            className="animate-wave-fast h-full w-full text-blue-400/40"
            viewBox="0 0 1440 60"
            preserveAspectRatio="none"
          >
            <path
              d="M0,20 C200,50 400,0 600,20 C800,50 1000,0 1200,20 C1400,50 1440,0 1440,20 L1440,60 L0,60 Z M720,20 C920,50 1120,0 1320,20 C1520,50 1720,0 1920,20 C2120,50 2160,0 2160,20 L2160,60 L720,60 Z"
              fill="currentColor"
            />
          </svg>
        </motion.div>

        <Shell className="relative flex flex-col items-center gap-3 text-center">
          <p className="font-display text-lg font-semibold text-white">
            NexHealth
          </p>
          <p className="font-mono text-xs text-blue-100">
            um projeto de TCC com uma história pessoal por trás dele.
          </p>
          <a
            id="contato"
            href="mailto:contato@nexhealth.exemplo"
            className="font-mono text-xs text-blue-100 underline decoration-blue-300/40 underline-offset-4 transition-colors hover:text-white"
          >
            contato@nexhealth.exemplo
          </a>
        </Shell>
      </div>
    </footer>
  );
}

export default WaveFooter;
