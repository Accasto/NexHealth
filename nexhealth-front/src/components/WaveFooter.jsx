import { useId } from "react";
import Shell from "./Shell";

function WaveFooter() {
  const uid = useId();
  const backId = `${uid}-wave-back`;
  const midId = `${uid}-wave-mid`;
  const frontId = `${uid}-wave-front`;
  const backShadowId = `${uid}-wave-back-shadow`;
  const midShadowId = `${uid}-wave-mid-shadow`;
  const frontShadowId = `${uid}-wave-front-shadow`;
  const clipId = `${uid}-wave-clip`;

  return (
    <footer className="relative overflow-hidden pt-24">
      <div className="animate-wave-bob-slower absolute left-0 top-0 h-24 w-[200%] overflow-hidden">
        <svg
          className="animate-wave-slower h-full w-full text-blue-600"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,50 C240,90 480,10 720,50 C960,90 1200,10 1440,50 L1440,0 L0,0 Z"
            fill="white"
          />
        </svg>
      </div>

      <svg width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M0,0.16 C0.083,0.32 0.167,0.02 0.25,0.16 C0.333,0.32 0.417,0.02 0.5,0.16 C0.583,0.32 0.667,0.02 0.75,0.16 C0.833,0.32 0.917,0.02 1,0.16 L1,1 L0,1 Z" />
          </clipPath>
        </defs>
      </svg>

      <div
        className="relative bg-blue-600 pb-14 pt-20"
        style={{ clipPath: `url(#${clipId})` }}
      >
        <div className="animate-wave-bob-slower absolute -top-1 left-0 h-28 w-[200%] origin-bottom overflow-hidden opacity-70 blur-[1px]">
          <svg
            className="animate-wave-slower h-full w-full"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={backId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.35" />
                <stop offset="35%" stopColor="#3b82f6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.25" />
              </linearGradient>
              <filter
                id={backShadowId}
                x="-20%"
                y="-20%"
                width="140%"
                height="160%"
              >
                <feDropShadow
                  dx="0"
                  dy="6"
                  stdDeviation="4"
                  floodColor="#0f172a"
                  floodOpacity="0.25"
                />
              </filter>
            </defs>
            <path
              d="M0,60 C360,120 360,0 720,60 C1080,120 1080,0 1440,60 L1440,120 L0,120 Z"
              fill={`url(#${backId})`}
              filter={`url(#${backShadowId})`}
            />
            <path
              d="M0,60 C360,120 360,0 720,60 C1080,120 1080,0 1440,60"
              fill="none"
              stroke="white"
              strokeOpacity="0.25"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="animate-wave-bob-slow absolute -top-1 left-0 h-20 w-[200%] origin-bottom overflow-hidden">
          <svg
            className="animate-wave-slow h-full w-full"
            viewBox="0 0 1440 90"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={midId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.65" />
                <stop offset="30%" stopColor="#60a5fa" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#1e40af" stopOpacity="0.45" />
              </linearGradient>
              <filter
                id={midShadowId}
                x="-20%"
                y="-20%"
                width="140%"
                height="160%"
              >
                <feDropShadow
                  dx="0"
                  dy="5"
                  stdDeviation="3.5"
                  floodColor="#0f172a"
                  floodOpacity="0.3"
                />
              </filter>
            </defs>
            <path
              d="M0,45 C120,90 240,0 360,45 C480,90 600,0 720,45 C840,90 960,0 1080,45 C1200,90 1320,0 1440,45 L1440,90 L0,90 Z"
              fill={`url(#${midId})`}
              filter={`url(#${midShadowId})`}
            />
            <path
              d="M0,45 C120,90 240,0 360,45 C480,90 600,0 720,45 C840,90 960,0 1080,45 C1200,90 1320,0 1440,45"
              fill="none"
              stroke="white"
              strokeOpacity="0.4"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="animate-wave-bob-fast absolute -top-1 left-0 h-14 w-[200%] origin-bottom overflow-hidden">
          <svg
            className="animate-wave-fast h-full w-full"
            viewBox="0 0 1440 70"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={frontId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.9" />
                <stop offset="25%" stopColor="#3b82f6" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.75" />
              </linearGradient>
              <filter
                id={frontShadowId}
                x="-20%"
                y="-20%"
                width="140%"
                height="160%"
              >
                <feDropShadow
                  dx="0"
                  dy="4"
                  stdDeviation="3"
                  floodColor="#0f172a"
                  floodOpacity="0.35"
                />
              </filter>
            </defs>
            <path
              d="M0,35 C60,70 120,0 180,35 C240,70 300,0 360,35 C420,70 480,0 540,35 C600,70 660,0 720,35 C780,70 840,0 900,35 C960,70 1020,0 1080,35 C1140,70 1200,0 1260,35 C1320,70 1380,0 1440,35 L1440,70 L0,70 Z"
              fill={`url(#${frontId})`}
              filter={`url(#${frontShadowId})`}
            />
            <path
              d="M0,35 C60,70 120,0 180,35 C240,70 300,0 360,35 C420,70 480,0 540,35 C600,70 660,0 720,35 C780,70 840,0 900,35 C960,70 1020,0 1080,35 C1140,70 1200,0 1260,35 C1320,70 1380,0 1440,35"
              fill="none"
              stroke="white"
              strokeOpacity="0.32"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <Shell className="relative flex flex-col items-center gap-3 text-center">
          <p className="font-display text-lg font-semibold text-white">
            NexHealth
          </p>
          <p className="font-mono text-xs text-blue-100">
            um projeto de TCC com uma história pessoal por trás dele.
          </p>
          <a
            id="contato"
            href="mailto:nexhealth.suporte@hotmail.com"
            className="font-mono text-xs text-blue-100 underline decoration-blue-300/40 underline-offset-4 transition-colors hover:text-white"
          >
            nexhealth.suporte@hotmail.com
          </a>
        </Shell>
      </div>
    </footer>
  );
}

export default WaveFooter;
