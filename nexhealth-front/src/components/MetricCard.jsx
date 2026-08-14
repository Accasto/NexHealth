const THEME = {
  blue: {
    bg: "bg-blue-50",
    border: "border-blue-100",
    iconBg: "bg-blue-500",
    iconText: "text-white",
    ring: "focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-200",
    label: "text-blue-700",
  },
  cyan: {
    bg: "bg-cyan-50",
    border: "border-cyan-100",
    iconBg: "bg-cyan-500",
    iconText: "text-white",
    ring: "focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-200",
    label: "text-cyan-700",
  },
  amber: {
    bg: "bg-amber-50",
    border: "border-amber-100",
    iconBg: "bg-amber-500",
    iconText: "text-white",
    ring: "focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-200",
    label: "text-amber-700",
  },
};

function MetricCard({ icon: Icon, color = "blue", label, unit, children }) {
  const theme = THEME[color] ?? THEME.blue;

  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl border ${theme.border} ${theme.bg} p-4 transition-shadow hover:shadow-sm`}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${theme.iconBg} ${theme.iconText}`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="flex flex-col leading-tight">
          <span className={`text-sm font-semibold ${theme.label}`}>
            {label}
          </span>
          {unit && (
            <span className="text-[11px] font-medium text-slate-400">
              {unit}
            </span>
          )}
        </div>
      </div>

      <div
        className={`flex items-center rounded-xl border border-white bg-white/70 px-3 transition-colors ${theme.ring}`}
      >
        {children}
      </div>
    </div>
  );
}

export default MetricCard;
