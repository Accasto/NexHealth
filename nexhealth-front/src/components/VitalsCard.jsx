import { useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "motion/react";
import { Moon, Droplets, Smile, Move } from "lucide-react";

const rows = [
  { icon: Moon, label: "Sono", value: "7h 20min" },
  { icon: Droplets, label: "Água", value: "1.8L" },
  { icon: Smile, label: "Humor", value: "4/5" },
];

const CORD_LENGTH = 46;
const FALL_START = -190;
const REST_ROTATE = 3;

function VitalsCard() {
  const x = useMotionValue(0);
  const y = useMotionValue(FALL_START);
  const rotate = useMotionValue(-14);
  const opacity = useMotionValue(0);
  const cordOpacity = useMotionValue(0);

  const cordDx = x;
  const cordDy = useTransform(y, (v) => CORD_LENGTH + v);
  // Real distance to the card, so the cord's length always matches how
  // far the card actually is from the anchor (above or below it).
  const cordStretch = useTransform([cordDx, cordDy], ([dxv, dyv]) =>
    Math.sqrt(dxv * dxv + dyv * dyv),
  );
  const cordScale = useTransform(
    cordStretch,
    (v) => Math.max(v, 4) / CORD_LENGTH,
  );
  // CSS rotate() is clockwise for positive angles, but a downward-pointing
  // segment rotated clockwise swings its tip to the LEFT, not the right.
  // Since we want the cord to lean the same way the card is dragged
  // (dx > 0 = dragged right = cord should lean right), the angle from
  // atan2(dx, dy) has to be negated to match drag direction correctly.
  const cordAngle = useTransform(
    [cordDx, cordDy],
    ([dxv, dyv]) => -(Math.atan2(dxv, dyv) * 180) / Math.PI,
  );

  useEffect(() => {
    const fallOpacity = animate(opacity, 1, { duration: 0.25 });
    const fallY = animate(y, 0, {
      type: "spring",
      stiffness: 160,
      damping: 10.5,
      mass: 1,
    });
    const fallRotate = animate(rotate, REST_ROTATE, {
      type: "spring",
      stiffness: 130,
      damping: 8.5,
      mass: 0.9,
      delay: 0.05,
    });
    const fallCord = animate(cordOpacity, 1, { duration: 0.5, delay: 0.3 });

    return () => {
      fallOpacity.stop();
      fallY.stop();
      fallRotate.stop();
      fallCord.stop();
    };
  }, [opacity, y, rotate, cordOpacity]);

  return (
    <div className="relative pt-12">
      <motion.div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          width: 2,
          height: CORD_LENGTH,
          marginLeft: -1,
          transformOrigin: "top center",
          rotate: cordAngle,
          scaleY: cordScale,
          opacity: cordOpacity,
          background:
            "repeating-linear-gradient(to bottom, #bfdbfe 0px, #bfdbfe 5px, transparent 5px, transparent 10px)",
        }}
      />
      <motion.span
        aria-hidden="true"
        style={{ opacity: cordOpacity }}
        className="absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-blue-300 bg-white"
      />

      <motion.div
        drag
        dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
        dragElastic={0.65}
        dragTransition={{ bounceStiffness: 500, bounceDamping: 18 }}
        whileDrag={{
          scale: 1.05,
          boxShadow: "0 25px 50px rgba(15,23,42,0.25)",
        }}
        style={{ x, y, rotate, opacity }}
        className="relative w-full max-w-xs cursor-grab touch-none rounded-2xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-900/10 active:cursor-grabbing"
      >
        <span className="absolute -top-3 right-4 flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 font-mono text-[10px] text-white">
          <Move className="h-3 w-3" />
          arraste
        </span>

        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wide text-slate-400">
            hoje
          </span>
          <span className="flex items-center gap-1.5">
            <span className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span className="font-mono text-xs text-emerald-600">ao vivo</span>
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {rows.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-slate-500">
                <Icon className="h-4 w-4 text-blue-500" />
                {label}
              </span>
              <span className="font-mono text-sm font-medium text-slate-900">
                {value}
              </span>
            </div>
          ))}
        </div>

        <svg
          viewBox="0 0 200 40"
          className="mt-4 h-10 w-full"
          aria-hidden="true"
        >
          <polyline
            points="0,30 25,22 50,26 75,10 100,18 125,8 150,15 175,5 200,12"
            fill="none"
            stroke="#2563eb"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    </div>
  );
}

export default VitalsCard;
