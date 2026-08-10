import { useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  animate,
  useAnimationFrame,
} from "motion/react";
import { Moon, Droplets, Smile, Move } from "lucide-react";

const rows = [
  { icon: Moon, label: "Sono", value: "7h 20min" },
  { icon: Droplets, label: "Água", value: "1.8L" },
  { icon: Smile, label: "Humor", value: "4/5" },
];

const FALL_START = -190;
const REST_ROTATE = 3;
const MIN_CORD_LENGTH = 4;
const MAX_TILT = 12;

function VitalsCard() {
  const wrapperRef = useRef(null);
  const cardRef = useRef(null);
  const cordRef = useRef(null);
  const isDraggingRef = useRef(false);

  const x = useMotionValue(0);
  const y = useMotionValue(FALL_START);
  const rotate = useMotionValue(-14);
  const opacity = useMotionValue(0);
  const cordOpacity = useMotionValue(0);

  // 3D hover tilt: the card leans away from wherever the cursor sits,
  // so the corner under the mouse looks like it dips into the screen.
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const springTiltX = useSpring(tiltX, {
    stiffness: 300,
    damping: 22,
    mass: 0.6,
  });
  const springTiltY = useSpring(tiltY, {
    stiffness: 300,
    damping: 22,
    mass: 0.6,
  });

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

  // Every frame, measure the card's REAL rendered position (post drag
  // offset, rotation and the whileDrag scale bump) and stretch the cord
  // to reach exactly its top-center. Reading the actual DOM box instead
  // of re-deriving it from x/y math keeps the cord glued to the card no
  // matter which direction it's dragged.
  useAnimationFrame(() => {
    const wrapper = wrapperRef.current;
    const card = cardRef.current;
    const cord = cordRef.current;
    if (!wrapper || !card || !cord) return;

    const wrapperRect = wrapper.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    const anchorX = wrapperRect.width / 2;
    const cardTopCenterX =
      cardRect.left - wrapperRect.left + cardRect.width / 2;
    const cardTopCenterY = cardRect.top - wrapperRect.top;

    const dx = cardTopCenterX - anchorX;
    const dy = cardTopCenterY;
    const length = Math.max(Math.hypot(dx, dy), MIN_CORD_LENGTH);
    const angle = (Math.atan2(-dx, dy) * 180) / Math.PI;

    cord.style.height = `${length}px`;
    cord.style.transform = `translateX(-1px) rotate(${angle}deg)`;
  });

  // Explicit, guaranteed return to the exact same resting spot on release,
  // instead of relying only on the implicit drag-constraint bounce.
  const handleDragStart = () => {
    isDraggingRef.current = true;
    tiltX.set(0);
    tiltY.set(0);
  };

  const handleDragEnd = () => {
    isDraggingRef.current = false;
    animate(x, 0, { type: "spring", stiffness: 320, damping: 11 });
    animate(y, 0, { type: "spring", stiffness: 320, damping: 11 });
  };

  const handleMouseMove = (event) => {
    if (isDraggingRef.current) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(px * MAX_TILT * 2);
    tiltX.set(-py * MAX_TILT * 2);
  };

  const handleMouseLeave = () => {
    if (isDraggingRef.current) return;
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <div ref={wrapperRef} className="relative pt-12">
      <motion.div
        ref={cordRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          width: 2,
          height: 46,
          transformOrigin: "top center",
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
        ref={cardRef}
        drag
        dragMomentum={false}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileDrag={{
          scale: 1.05,
          boxShadow: "0 25px 50px rgba(15,23,42,0.25)",
        }}
        style={{
          x,
          y,
          rotate,
          rotateX: springTiltX,
          rotateY: springTiltY,
          transformPerspective: 800,
          opacity,
        }}
        className="relative w-full max-w-xs cursor-grab touch-none rounded-2xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-900/10 active:cursor-grabbing"
      >
        <span className="absolute -top-3 right-4 flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 font-mono text-[10px] text-white">
          <Move className="h-3 w-3" />
          arraste
        </span>

        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wide text-slate-600">
            hoje
          </span>
          <span className="flex items-center gap-1.5">
            <span className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span className="font-mono text-xs text-emerald-700">ao vivo</span>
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
