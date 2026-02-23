import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AntiGravityOverlay, useAntiGravity } from "@/components/AntiGravity";
import { FloatingBlobs } from "@/components/FloatingBlobs";
import { motion } from "framer-motion";

export function Layout({ children }: { children: React.ReactNode }) {
  const { active, toggleGravity, particles } = useAntiGravity();

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Always-on ambient blobs — behind everything */}
      <FloatingBlobs />

      {/* Content layer — has a subtle frosted backdrop so blobs blur under it */}
      <div
        className="relative z-10 flex min-h-screen flex-col"
        style={{
          background: "transparent",
        }}
      >
        <Navbar />
        <motion.main
          className="flex-1"
          animate={
            active
              ? {
                  rotateX: [0, 0.5, -0.5, 0.3, -0.3, 0],
                  rotateY: [0, -0.5, 0.5, -0.3, 0.3, 0],
                  y: [0, -6, -3, -8, -2, 0],
                }
              : { rotateX: 0, rotateY: 0, y: 0 }
          }
          transition={
            active
              ? { duration: 8, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.5 }
          }
          style={{ perspective: 1200, transformStyle: "preserve-3d" }}
        >
          {children}
        </motion.main>
        <Footer />
      </div>

      <AntiGravityOverlay active={active} particles={particles} toggleGravity={toggleGravity} />
    </div>
  );
}
