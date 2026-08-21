import { useEffect, useRef } from "react";

const CRACKS = [
  [[0.06, 0.92], [0.22, 0.78], [0.34, 0.58], [0.48, 0.5], [0.58, 0.36], [0.74, 0.24], [0.94, 0.08]],
  [[0.34, 0.58], [0.4, 0.72], [0.46, 0.88]],
  [[0.58, 0.36], [0.68, 0.44], [0.82, 0.4]],
  [[0.48, 0.5], [0.5, 0.32], [0.42, 0.16]],
];
const PARTICLE_COLORS = ["#FFE3A8", "#F6BD60", "#E29578"];

function pointOnCrack(index, t) {
  const pts = CRACKS[index];
  const segCount = pts.length - 1;
  const segT = Math.min(Math.max(t, 0), 0.999) * segCount;
  const i = Math.min(Math.floor(segT), segCount - 1);
  const localT = segT - i;
  const [x1, y1] = pts[i];
  const [x2, y2] = pts[i + 1];
  return [x1 + (x2 - x1) * localT, y1 + (y2 - y1) * localT];
}

function makeParticle(w, h) {
  const crackIndex = Math.floor(Math.random() * CRACKS.length);
  const [nx, ny] = pointOnCrack(crackIndex, Math.random());
  return {
    x: nx * w + (Math.random() - 0.5) * 16,
    y: ny * h + (Math.random() - 0.5) * 16,
    r: 0.8 + Math.random() * 1.7,
    color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
    baseAlpha: 0.2 + Math.random() * 0.6,
    vx: (Math.random() - 0.5) * 0.12,
    vy: -0.06 - Math.random() * 0.16,
    life: Math.random() * 200,
    maxLife: 260 + Math.random() * 260,
    wobble: Math.random() * Math.PI * 2,
  };
}

export function ObsidianCanvas({ className = "" }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const stateRef = useRef({ particles: [], visible: true, raf: null, w: 0, h: 0, dpr: 1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = stateRef.current;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      st.w = rect.width;
      st.h = rect.height;
      st.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(st.w * st.dpr);
      canvas.height = Math.floor(st.h * st.dpr);
      canvas.style.width = `${st.w}px`;
      canvas.style.height = `${st.h}px`;
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
    };
    resize();
    st.particles = Array.from({ length: Math.min(90, Math.max(46, Math.floor(st.w / 18))) }, () => makeParticle(st.w, st.h));

    const drawCracks = (pulse) => {
      CRACKS.forEach((pts, index) => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0] * st.w, pts[0][1] * st.h);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] * st.w, pts[i][1] * st.h);
        ctx.strokeStyle = "rgba(255,255,255,0.06)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.save();
        ctx.shadowColor = index % 2 === 0 ? "rgba(246,189,96,0.65)" : "rgba(226,149,120,0.6)";
        ctx.shadowBlur = 18 + pulse * 16;
        ctx.strokeStyle = `rgba(212,163,115,${0.16 + 0.18 * pulse})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      });
    };

    const drawFrame = (time) => {
      ctx.clearRect(0, 0, st.w, st.h);
      const grad = ctx.createLinearGradient(0, 0, st.w, st.h);
      grad.addColorStop(0, "#0B0D11");
      grad.addColorStop(1, "#12161F");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, st.w, st.h);
      const pulse = 0.5 + 0.5 * Math.sin(time / 1600);
      drawCracks(pulse);
      st.particles.forEach((p) => {
        p.life += 1;
        p.x += p.vx + Math.sin(p.life * 0.02 + p.wobble) * 0.05;
        p.y += p.vy;
        const lifeT = p.life / p.maxLife;
        const envelope = lifeT < 0.5 ? lifeT * 2 : (1 - lifeT) * 2;
        const alpha = Math.max(0, p.baseAlpha * envelope);
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        if (p.life >= p.maxLife || p.y < -12) Object.assign(p, makeParticle(st.w, st.h), { life: 0 });
      });
    };

    const loop = (time) => {
      if (!st.visible) { st.raf = null; return; }
      drawFrame(time);
      st.raf = requestAnimationFrame(loop);
    };

    if (reduced) {
      drawFrame(0);
    } else {
      st.raf = requestAnimationFrame(loop);
    }

    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    const observer = new IntersectionObserver(([entry]) => {
      st.visible = entry.isIntersecting && document.visibilityState === "visible";
      if (st.visible && !reduced && !st.raf) st.raf = requestAnimationFrame(loop);
    }, { threshold: 0.05 });
    observer.observe(container);

    const onVisibility = () => {
      st.visible = document.visibilityState === "visible";
      if (st.visible && !reduced && !st.raf) st.raf = requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
      if (st.raf) cancelAnimationFrame(st.raf);
    };
  }, []);

  return (
    <div ref={containerRef} className={`obsidian-canvas-wrap absolute inset-0 -z-10 w-full h-full pointer-events-none overflow-hidden ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} data-testid="obsidian-canvas" />
    </div>
  );
}
