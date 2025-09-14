import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, TimerReset } from "lucide-react";

// ---- Tailwindなし・内蔵スタイル版（確実に表示される） ----
const bgFor = (phase) =>
  phase === "go" ? "#10b981" :
  phase === "waiting" ? "#f59e0b" :
  phase === "tooSoon" ? "#ef4444" : "#475569";
const pageStyle = { minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 };
const cardStyle = { maxWidth: 560, width: "100%" };
const boxStyle = (bg) => ({ background: bg, height: 280, borderRadius: 16, display: "grid", placeItems: "center", cursor: "pointer", userSelect: "none", boxShadow: "0 10px 20px rgba(0,0,0,.25)" });
const small = { fontSize: 12, opacity: 0.75, marginTop: 8, display: "flex", alignItems: "center", gap: 6 };
const titleRow = { display: "flex", alignItems: "center", gap: 8, marginBottom: 12, color: "#e2e8f0" };
const title = { fontWeight: 700 };
const fmtMs = (ms) => `${ms.toFixed(0)} ms`;

function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : initial; }
    catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [key, value]);
  return [value, setValue];
}

function ReactionGame() {
  const [phase, setPhase] = useState("ready"); // ready | waiting | go | tooSoon | done
  const startRef = useRef(null);
  const [elapsed, setElapsed] = useState(0);
  const timeoutRef = useRef(null);
  const [best, setBest] = useLocalStorage("fa:reactionBest", Infinity);

  useEffect(() => () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); }, []);

  const startWaiting = () => {
    setPhase("waiting");
    const wait = 1000 + Math.random() * 2500; // 1.0〜3.5s
    timeoutRef.current = setTimeout(() => {
      setPhase("go");
      startRef.current = performance.now();
    }, wait);
  };

  const onClick = () => {
    if (phase === "ready") {
      startWaiting();
    } else if (phase === "waiting") {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setPhase("tooSoon");
    } else if (phase === "go") {
      const t = performance.now() - (startRef.current ?? performance.now());
      setElapsed(t);
      setPhase("done");
      if (t < best) setBest(t);
    } else { // tooSoon or done
      setPhase("ready");
      setElapsed(0);
    }
  };

  const bg = bgFor(phase);
  const label =
    phase === "ready" ? "クリックで開始" :
    phase === "waiting" ? "色が緑になったらクリック！" :
    phase === "go" ? "今だ！クリック！" :
    phase === "tooSoon" ? "早すぎ！もう一度" :
    `結果: ${fmtMs(elapsed)} — もう一度`;

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <div style={titleRow}><Zap size={20}/><span style={title}>Reaction</span></div>
        <div role="button" onClick={onClick} style={boxStyle(bg)}>
          <AnimatePresence mode="wait">
            <motion.div
              key={phase}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              style={{ textAlign: "center", padding: "0 16px" }}
            >
              <p style={{ fontSize: 22, fontWeight: 800, textShadow: "0 1px 2px rgba(0,0,0,.3)" }}>{label}</p>
              {Number.isFinite(best) && (
                <p style={{ marginTop: 8, fontSize: 13, opacity: 0.85 }}>
                  ベスト: <span style={{ fontWeight: 700 }}>{fmtMs(best)}</span>
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <div style={small}><TimerReset size={16}/>黄色→緑に変わってからクリック。早押し勝負！</div>
      </div>
    </div>
  );
}

export default ReactionGame;
