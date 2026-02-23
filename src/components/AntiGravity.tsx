import { useState, useEffect, useCallback, useRef } from "react";
import { motion, useAnimation, AnimatePresence } from "framer-motion";

interface FloatingElement {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  velocityX: number;
  velocityY: number;
  emoji: string;
}

const EMOJIS = ["🚀", "⚡", "🔧", "✨", "🎯", "💡", "🎨", "📐", "🔮", "⭐", "🌀", "💫", "🎪", "🎭", "🎬"];

export function useAntiGravity() {
  const [active, setActive] = useState(false);
  const [particles, setParticles] = useState<FloatingElement[]>([]);
  const animFrameRef = useRef<number>();
  const particlesRef = useRef<FloatingElement[]>([]);

  const toggleGravity = useCallback(() => {
    setActive((prev) => {
      const next = !prev;
      if (next) {
        // Spawn particles
        const newParticles: FloatingElement[] = Array.from({ length: 20 }, (_, i) => ({
          id: i,
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          rotation: Math.random() * 360,
          scale: 0.5 + Math.random() * 1.5,
          velocityX: (Math.random() - 0.5) * 4,
          velocityY: (Math.random() - 0.5) * 4,
          emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
        }));
        particlesRef.current = newParticles;
        setParticles(newParticles);
      } else {
        particlesRef.current = [];
        setParticles([]);
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!active) return;

    const animate = () => {
      particlesRef.current = particlesRef.current.map((p) => {
        let { x, y, velocityX, velocityY, rotation } = p;
        x += velocityX;
        y += velocityY;
        rotation += velocityX * 2;

        // Bounce off walls
        if (x < 0 || x > window.innerWidth - 40) velocityX *= -0.9;
        if (y < 0 || y > window.innerHeight - 40) velocityY *= -0.9;

        // Keep in bounds
        x = Math.max(0, Math.min(window.innerWidth - 40, x));
        y = Math.max(0, Math.min(window.innerHeight - 40, y));

        // Add slight random drift
        velocityX += (Math.random() - 0.5) * 0.3;
        velocityY += (Math.random() - 0.5) * 0.3 - 0.05; // slight upward float

        // Dampen
        velocityX *= 0.995;
        velocityY *= 0.995;

        return { ...p, x, y, velocityX, velocityY, rotation };
      });

      setParticles([...particlesRef.current]);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [active]);

  // Keyboard shortcut: Ctrl+Shift+G
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === "G") {
        e.preventDefault();
        toggleGravity();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [toggleGravity]);

  return { active, toggleGravity, particles };
}

export function AntiGravityOverlay({
  active,
  particles,
  toggleGravity,
}: {
  active: boolean;
  particles: FloatingElement[];
  toggleGravity: () => void;
}) {
  return (
    <>
      {/* Floating particles */}
      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 z-[9998] pointer-events-none overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-radial from-primary/5 via-transparent to-transparent" />

            {particles.map((p) => (
              <motion.div
                key={p.id}
                className="absolute text-2xl select-none"
                style={{
                  left: p.x,
                  top: p.y,
                  transform: `rotate(${p.rotation}deg) scale(${p.scale})`,
                  filter: `drop-shadow(0 0 ${8 * p.scale}px hsl(262 80% 60% / 0.5))`,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: p.scale }}
                exit={{ opacity: 0, scale: 0 }}
              >
                {p.emoji}
              </motion.div>
            ))}

            {/* Floating geometric shapes */}
            {active &&
              Array.from({ length: 8 }).map((_, i) => (
                <motion.div
                  key={`shape-${i}`}
                  className="absolute rounded-full border border-primary/20"
                  style={{
                    width: 20 + i * 15,
                    height: 20 + i * 15,
                  }}
                  initial={{ opacity: 0, x: window.innerWidth / 2, y: window.innerHeight / 2 }}
                  animate={{
                    opacity: [0, 0.4, 0],
                    x: [window.innerWidth / 2, Math.random() * window.innerWidth, window.innerWidth / 2],
                    y: [window.innerHeight / 2, Math.random() * window.innerHeight, window.innerHeight / 2],
                    scale: [0.5, 1.5, 0.5],
                    rotate: [0, 360],
                  }}
                  transition={{
                    duration: 4 + i * 0.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.3,
                  }}
                />
              ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <motion.button
        onClick={toggleGravity}
        className={`fixed bottom-6 right-6 z-[9999] flex h-14 w-14 items-center justify-center rounded-full shadow-2xl transition-colors ${
          active
            ? "bg-destructive text-destructive-foreground shadow-destructive/30"
            : "bg-primary text-primary-foreground shadow-primary/30"
        }`}
        whileHover={{ scale: 1.15, rotate: active ? 0 : 15 }}
        whileTap={{ scale: 0.9 }}
        animate={active ? { rotate: [0, 360], transition: { duration: 3, repeat: Infinity, ease: "linear" } } : {}}
        title={active ? "Disable Anti-Gravity (Ctrl+Shift+G)" : "Enable Anti-Gravity (Ctrl+Shift+G)"}
      >
        <span className="text-xl">{active ? "🌍" : "🚀"}</span>
      </motion.button>

      {/* Status toast */}
      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed top-20 left-1/2 z-[9999] -translate-x-1/2 rounded-full border border-primary/30 bg-card/90 px-6 py-3 shadow-2xl backdrop-blur-xl"
            initial={{ opacity: 0, y: -20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
          >
            <p className="text-sm font-medium">
              <span className="mr-2">🚀</span>
              Anti-Gravity Mode Active!
              <span className="ml-2 text-xs text-muted-foreground">(Ctrl+Shift+G to toggle)</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function AntiGravityPageEffect({ active }: { active: boolean }) {
  return (
    <motion.div
      animate={
        active
          ? {
              rotateX: [0, 1, -1, 0.5, -0.5, 0],
              rotateY: [0, -1, 1, -0.5, 0.5, 0],
              y: [0, -8, -5, -10, -3, 0],
            }
          : { rotateX: 0, rotateY: 0, y: 0 }
      }
      transition={
        active
          ? { duration: 6, repeat: Infinity, ease: "easeInOut" }
          : { duration: 0.5 }
      }
      style={{ perspective: 1000, transformStyle: "preserve-3d" }}
    >
      {/* Children will be passed as props */}
    </motion.div>
  );
}
