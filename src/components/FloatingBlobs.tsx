import { useEffect, useRef, useState } from "react";

const rand = (min: number, max: number) => Math.random() * (max - min) + min;
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const HUES = [211, 262, 170, 330, 38, 195, 280, 350];

interface Shape {
  id: number;
  x: number; y: number;
  size: number;
  opacity: number;
  animDur: number;
  animDelay: number;
  kind: "orb" | "ring" | "pill" | "diamond" | "dot";
  hue: number;
  rotDur: number;
  driftX: number;
  driftY: number;
}

function makeShapes(n: number): Shape[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i,
    x: rand(2, 96),
    y: rand(2, 110),
    size: rand(14, 52),          // much smaller
    opacity: rand(0.30, 0.65),
    animDur: rand(8, 18),
    animDelay: rand(-20, 0),
    kind: pick(["orb", "ring", "pill", "diamond", "dot"]),
    hue: pick(HUES),
    rotDur: rand(12, 40),
    driftX: rand(-50, 50),
    driftY: rand(-70, -15),
  }));
}

const KEYFRAMES = `
@keyframes fs0 {
  0%,100%{ transform:translate(0,0) scale(1) rotate(0deg); }
  30%    { transform:translate(var(--dx),var(--dy)) scale(1.12) rotate(8deg); }
  60%    { transform:translate(calc(var(--dx)*-0.6),calc(var(--dy)*0.4)) scale(0.9) rotate(-5deg); }
  80%    { transform:translate(calc(var(--dx)*0.3),calc(var(--dy)*0.8)) scale(1.05) rotate(3deg); }
}
@keyframes fs1 {
  0%,100%{ transform:translate(0,0) scale(1) rotate(0deg); }
  25%    { transform:translate(var(--dx),calc(var(--dy)*0.5)) scale(1.15) rotate(-10deg); }
  55%    { transform:translate(calc(var(--dx)*-0.8),var(--dy)) scale(0.88) rotate(6deg); }
  75%    { transform:translate(calc(var(--dx)*0.4),calc(var(--dy)*0.3)) scale(1.08) rotate(-3deg); }
}
@keyframes fs2 {
  0%,100%{ transform:translate(0,0) scale(1); }
  40%    { transform:translate(var(--dx),var(--dy)) scale(1.18); }
  70%    { transform:translate(calc(var(--dx)*-0.5),calc(var(--dy)*0.6)) scale(0.92); }
}
@keyframes fs3 {
  0%,100%{ transform:translate(0,0) rotate(0deg) scale(1); }
  35%    { transform:translate(var(--dx),calc(var(--dy)*0.7)) rotate(15deg) scale(1.1); }
  65%    { transform:translate(calc(var(--dx)*-0.7),var(--dy)) rotate(-8deg) scale(0.94); }
}
@keyframes fs4 {
  0%,100%{ transform:translate(0,0) scale(1) rotate(0deg); }
  20%    { transform:translate(calc(var(--dx)*0.5),var(--dy)) scale(1.2) rotate(20deg); }
  50%    { transform:translate(var(--dx),calc(var(--dy)*0.3)) scale(0.85) rotate(-12deg); }
  80%    { transform:translate(calc(var(--dx)*-0.3),calc(var(--dy)*0.8)) scale(1.06) rotate(5deg); }
}
@keyframes spinCW  { to { transform: rotate(360deg); } }
@keyframes spinCCW { to { transform: rotate(-360deg); } }
`;

export function FloatingBlobs() {
  const [isDark, setIsDark] = useState(
    () => document.documentElement.classList.contains("dark")
  );
  const shapes = useRef<Shape[]>(makeShapes(22));

  useEffect(() => {
    if (!document.getElementById("fb-kf")) {
      const el = document.createElement("style");
      el.id = "fb-kf";
      el.textContent = KEYFRAMES;
      document.head.appendChild(el);
    }
  }, []);

  useEffect(() => {
    const obs = new MutationObserver(() =>
      setIsDark(document.documentElement.classList.contains("dark"))
    );
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  const bigBlobs = [
    { x: "-5%", y: "-8%",  w: 560, hue: 211 },
    { x: "68%", y: "-3%",  w: 500, hue: 262 },
    { x: "12%", y: "52%",  w: 460, hue: 170 },
    { x: "62%", y: "58%",  w: 440, hue: 330 },
    { x: "38%", y: "30%",  w: 340, hue: 38  },
  ];

  const bigAlpha        = isDark ? 0.13 : 0.26;
  const shapeAlphaScale = isDark ? 0.75 : 1;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Big ambient blobs */}
      {bigBlobs.map((b, i) => (
        <div key={`bb-${i}`} style={{
          position: "absolute",
          left: b.x, top: b.y,
          width: b.w, height: b.w,
          borderRadius: "50%",
          background: `radial-gradient(circle at 38% 38%,
            hsla(${b.hue},85%,68%,${bigAlpha * 1.5}),
            hsla(${b.hue},75%,58%,${bigAlpha * 0.6}) 45%,
            transparent 72%)`,
          filter: "blur(72px)",
          animation: `fs${i % 5} ${16 + i * 3}s ease-in-out ${i * -4}s infinite`,
          "--dx": `${(i % 2 === 0 ? 1 : -1) * (28 + i * 7)}px`,
          "--dy": `${-38 - i * 9}px`,
        } as React.CSSProperties} />
      ))}

      {/* Small geometric shapes */}
      {shapes.current.map((s) => {
        const alpha     = s.opacity * shapeAlphaScale;
        const color     = `hsla(${s.hue},82%,${isDark ? 68 : 52}%,${alpha})`;
        const colorFill = `hsla(${s.hue},82%,${isDark ? 68 : 52}%,${alpha * 0.4})`;
        const animName  = `fs${s.id % 5}`;
        const base: React.CSSProperties = {
          position: "absolute",
          left: `${s.x}%`, top: `${s.y}%`,
          width: s.size, height: s.size,
          animation: `${animName} ${s.animDur}s ease-in-out ${s.animDelay}s infinite`,
          "--dx": `${s.driftX}px`,
          "--dy": `${s.driftY}px`,
          willChange: "transform",
        } as React.CSSProperties;

        if (s.kind === "orb") return (
          <div key={s.id} style={{ ...base, borderRadius: "50%",
            background: `radial-gradient(circle at 35% 32%, ${colorFill}, transparent 70%)`,
            border: `1.5px solid ${color}`,
            boxShadow: `0 0 ${s.size * 0.6}px ${colorFill}, 0 0 ${s.size * 0.3}px ${color}`,
          }} />
        );
        if (s.kind === "ring") return (
          <div key={s.id} style={{ ...base, borderRadius: "50%",
            border: `${Math.max(1.5, s.size * 0.08)}px solid ${color}`,
            boxShadow: `0 0 ${s.size * 0.5}px ${colorFill}, inset 0 0 ${s.size * 0.35}px ${colorFill}`,
            animation: `${animName} ${s.animDur}s ease-in-out ${s.animDelay}s infinite, spinCW ${s.rotDur}s linear infinite`,
          }} />
        );
        if (s.kind === "pill") return (
          <div key={s.id} style={{ ...base,
            width: s.size * 1.9, height: s.size * 0.5,
            borderRadius: "999px",
            background: `linear-gradient(90deg, ${color}, hsla(${s.hue+40},80%,60%,${alpha*0.7}))`,
            boxShadow: `0 0 ${s.size * 0.5}px ${colorFill}`,
            animation: `${animName} ${s.animDur}s ease-in-out ${s.animDelay}s infinite, spinCCW ${s.rotDur*1.2}s linear infinite`,
          }} />
        );
        if (s.kind === "diamond") return (
          <div key={s.id} style={{ ...base, borderRadius: "12%",
            background: colorFill, border: `1.5px solid ${color}`,
            boxShadow: `0 0 ${s.size * 0.4}px ${colorFill}`,
            animation: `${animName} ${s.animDur}s ease-in-out ${s.animDelay}s infinite, spinCW ${s.rotDur*0.8}s linear infinite`,
          }} />
        );
        return (
          <div key={s.id} style={{ ...base, borderRadius: "50%",
            background: color, filter: `blur(${s.size * 0.15}px)`,
            boxShadow: `0 0 ${s.size}px ${color}`,
          }} />
        );
      })}
    </div>
  );
}
