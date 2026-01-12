import { motion } from "framer-motion";
import CapsuleCard from "./components/CapsuleCard";

export default function App() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      style={appContainer}
    >
      {/* App-level subtle background glow */}
      <div style={appGlow} />

      {/* Main content */}
      <CapsuleCard />
    </motion.div>
  );
}

/* ================= STYLES ================= */

const appContainer = {
  minHeight: "100vh",
  width: "100%",
  position: "relative",
  overflowX: "hidden",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif"
};

const appGlow = {
  position: "fixed",
  inset: 0,
  background:
    "radial-gradient(600px at 50% 0%, rgba(99,102,241,0.12), transparent 60%)",
  pointerEvents: "none",
  zIndex: -1
};
