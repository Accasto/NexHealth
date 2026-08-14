function SonoIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M21.5 4.5c-5.8 1.1-9.9 6.2-9.9 12.1 0 6.8 5.5 12.3 12.3 12.3 3.2 0 6.1-1.2 8.3-3.3-1.4.5-2.9.8-4.5.8-7.3 0-13.2-5.9-13.2-13.2 0-3.2 1.1-6.1 3-8.4-2.1.4 0-.3 0-.3z"
        transform="translate(-4 -1)"
        fill="currentColor"
        fillOpacity="0.15"
      />
      <path
        d="M20.2 5.3c-5.1 1.3-8.7 5.9-8.7 11.3 0 6.5 5.3 11.8 11.8 11.8 2.9 0 5.6-1 7.6-2.8-1 .2-2.1.4-3.2.4-6.9 0-12.5-5.6-12.5-12.5 0-2.9 1-5.6 2.7-7.7-.2.1-.4.2-.7.3z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 8.5l1 1M6 14l1.4.3M22 4l.6 1.4M25.5 8l1.4-.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.6"
      />
      <circle cx="4.5" cy="18.5" r="1.1" fill="currentColor" opacity="0.55" />
      <circle cx="9" cy="23" r="0.7" fill="currentColor" opacity="0.4" />
    </svg>
  );
}

function AguaIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 3.5c3.6 5.1 9 12.4 9 17.3 0 5-4 9.1-9 9.1s-9-4.1-9-9.1c0-4.9 5.4-12.2 9-17.3z"
        fill="currentColor"
        fillOpacity="0.15"
      />
      <path
        d="M16 3.5c3.6 5.1 9 12.4 9 17.3 0 5-4 9.1-9 9.1s-9-4.1-9-9.1c0-4.9 5.4-12.2 9-17.3z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 21c0 2.8 2.2 5.3 5.2 5.7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M7.2 19.2c1.6.8 3.6 1.2 5.8.9 2.7-.4 3.9-1.6 6.5-1.2 1.7.3 2.9 1 3.9 1.7"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.4"
      />
    </svg>
  );
}

function ExercicioIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2.5"
        y="12.5"
        width="4"
        height="7"
        rx="1.3"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="25.5"
        y="12.5"
        width="4"
        height="7"
        rx="1.3"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M6.5 16h3.2M22.3 16h3.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect
        x="9.5"
        y="10.5"
        width="3"
        height="11"
        rx="1.4"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="19.5"
        y="10.5"
        width="3"
        height="11"
        rx="1.4"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M4 9.5l1.6 1.6M4.5 23l1.6-1.6M28 9.5l-1.6 1.6M27.5 23l-1.6-1.6"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}

export { SonoIcon, AguaIcon, ExercicioIcon };
