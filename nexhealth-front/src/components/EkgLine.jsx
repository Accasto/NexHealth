const BEAT = "M0,60 L110,60 L130,60 L142,25 L156,95 L170,20 L184,60 L400,60";

function EkgLine({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 800 120"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g className="animate-ekg">
        <path
          d={BEAT}
          fill="none"
          stroke="url(#ekg-gradient)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={BEAT}
          transform="translate(400, 0)"
          fill="none"
          stroke="url(#ekg-gradient)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <linearGradient id="ekg-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default EkgLine;
