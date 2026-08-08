const BEAT = "M0,20 L14,20 L18,20 L22,8 L27,32 L31,4 L35,20 L120,20";

function HeartbeatLogo({ className = "" }) {
  return (
    <span
      className={`relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-blue-600 ${className}`}
    >
      <svg
        viewBox="0 0 120 40"
        className="h-4 w-9"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <g className="animate-ekg-nav">
          <path
            d={BEAT}
            fill="none"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={BEAT}
            transform="translate(120, 0)"
            fill="none"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </span>
  );
}

export default HeartbeatLogo;
