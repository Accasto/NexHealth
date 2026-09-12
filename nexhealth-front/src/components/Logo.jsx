const tamanhos = {
  sm: { badge: "h-7 w-7", icon: "h-3.5 w-3.5", text: "text-base" },
  md: { badge: "h-9 w-9", icon: "h-4.5 w-4.5", text: "text-lg" },
  lg: { badge: "h-11 w-11", icon: "h-5.5 w-5.5", text: "text-xl" },
};

function PulseMark({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M4 17h4.5l2-6.5 3.5 13 3-16 2.5 9.5h8.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Logo({ size = "md", light = false, showText = true, className = "" }) {
  const t = tamanhos[size];

  return (
    <span className={`flex shrink-0 items-center gap-2 ${className}`}>
      <span
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-blue-600 via-blue-600 to-sky-400 shadow-sm shadow-blue-600/30 ${t.badge}`}
      >
        <span className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-white/20 blur-sm" />
        <PulseMark className={`${t.icon} text-white`} />
      </span>

      {showText && (
        <span
          className={`font-display flex items-baseline font-bold tracking-tight ${t.text}`}
        >
          <span className={light ? "text-white" : "text-slate-900"}>Nex</span>
          <span className={light ? "text-sky-200" : "text-blue-600"}>
            Health
          </span>
        </span>
      )}
    </span>
  );
}

export default Logo;
