import { motion } from "framer-motion";

const ORBS = [
  { size: 620, top: "-12%", left: "-8%", color: "rgba(245,158,11,0.20)", dur: 30, x: [0, 90, 0], y: [0, 70, 0] },
  { size: 520, top: "28%", right: "-10%", color: "rgba(217,119,6,0.16)", dur: 36, x: [0, -80, 0], y: [0, 60, 0] },
  { size: 460, bottom: "-14%", left: "22%", color: "rgba(245,158,11,0.12)", dur: 42, x: [0, 60, 0], y: [0, -70, 0] },
  { size: 320, top: "8%", left: "44%", color: "rgba(255,236,196,0.08)", dur: 26, x: [0, -50, 0], y: [0, 50, 0] },
];

export function SpatialBackground() {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <div className="spatial-bg" aria-hidden="true">
      {ORBS.map((o, i) => {
        const { size, dur, x, y, color, ...pos } = o;
        return (
          <motion.div
            key={i}
            className="orb"
            style={{ width: size, height: size, background: `radial-gradient(circle, ${color}, transparent 70%)`, ...pos }}
            animate={reduced ? {} : { x, y }}
            transition={{ duration: dur, repeat: Infinity, ease: "easeInOut" }}
          />
        );
      })}
      <div className="bg-grain" />
    </div>
  );
}
