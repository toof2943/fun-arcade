import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// -------- Color palette for screws --------
const COLORS = [
  { main: "#ef4444", dark: "#991b1b" },
  { main: "#3b82f6", dark: "#1d4ed8" },
  { main: "#22c55e", dark: "#15803d" },
  { main: "#f59e0b", dark: "#b45309" },
  { main: "#a855f7", dark: "#7e22ce" },
  { main: "#ec4899", dark: "#be185d" },
];

const TUBE_CAP = 4; // max screws per tube

// -------- Helpers --------
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makePuzzle(numColors) {
  let all = [];
  for (let c = 0; c < numColors; c++)
    for (let i = 0; i < TUBE_CAP; i++) all.push(c);
  all = shuffle(all);
  const tubes = [];
  for (let i = 0; i < numColors; i++)
    tubes.push(all.slice(i * TUBE_CAP, (i + 1) * TUBE_CAP));
  tubes.push([]); // 2 free empty tubes
  tubes.push([]);
  return tubes;
}

function isSolved(tubes) {
  return tubes.every(
    (t) =>
      t.length === 0 ||
      (t.length === TUBE_CAP && t.every((c) => c === t[0]))
  );
}

// -------- Screw visual --------
function Screw({ colorIdx, lifted }) {
  const color = COLORS[colorIdx];
  return (
    <motion.div
      animate={{ y: lifted ? -10 : 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", pointerEvents: "none" }}
    >
      {/* Head */}
      <div
        style={{
          width: 40,
          height: 15,
          borderRadius: "6px 6px 2px 2px",
          background: color.main,
          boxShadow: `inset 0 -3px 0 ${color.dark}, 0 2px 6px rgba(0,0,0,0.45)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          filter: lifted ? "brightness(1.3)" : "none",
          transition: "filter 0.1s",
        }}
      >
        <div style={{ width: 22, height: 3, background: color.dark, borderRadius: 2, opacity: 0.85 }} />
      </div>
      {/* Shaft with threads */}
      <div
        style={{
          width: 13,
          height: 30,
          background: color.main,
          backgroundImage: `repeating-linear-gradient(
            to bottom,
            transparent 0px, transparent 4px,
            ${color.dark}99 4px, ${color.dark}99 6px
          )`,
          borderRadius: "0 0 4px 4px",
          boxShadow: `inset -2px 0 0 ${color.dark}55`,
        }}
      />
    </motion.div>
  );
}

// -------- Tube --------
function Tube({ tube, index, selected, canReceive, isComplete, onClick }) {
  const isSel = selected === index;
  const topColor = tube.length > 0 ? tube[tube.length - 1] : null;

  return (
    <div
      onClick={onClick}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", cursor: "pointer" }}
    >
      {/* Floating screw above tube when selected */}
      <div style={{ height: 56, display: "flex", alignItems: "flex-end", marginBottom: 2 }}>
        {isSel && topColor !== null && <Screw colorIdx={topColor} lifted />}
      </div>

      {/* Tube body */}
      <motion.div
        whileTap={{ scale: 0.96 }}
        style={{
          width: 62,
          minHeight: TUBE_CAP * 52 + 18,
          background: isComplete
            ? "linear-gradient(to bottom, #0c1f0a, #142b10)"
            : "linear-gradient(to bottom, #1c0803, #2b1006)",
          border: `3px solid ${
            isSel ? "#fde68a" : canReceive ? "#4ade80" : isComplete ? "#22c55e" : "#5a2a08"
          }`,
          borderRadius: "5px 5px 18px 18px",
          padding: "8px 6px 6px",
          display: "flex",
          flexDirection: "column-reverse",
          gap: 4,
          boxShadow: isSel
            ? "0 0 18px #fde68a99"
            : canReceive
            ? "0 0 18px #4ade8099"
            : isComplete
            ? "0 0 10px #22c55e55"
            : "inset 0 4px 14px rgba(0,0,0,0.55)",
          transition: "border-color 0.15s, box-shadow 0.15s",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Grain texture */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(168deg, transparent 0px, transparent 9px, rgba(255,200,120,0.025) 9px, rgba(255,200,120,0.025) 10px)",
            pointerEvents: "none",
          }}
        />

        {/* Empty slots */}
        {Array.from({ length: TUBE_CAP - tube.length }, (_, i) => (
          <div
            key={`e${i}`}
            style={{
              width: "100%",
              height: 49,
              borderRadius: 8,
              background: "rgba(0,0,0,0.22)",
              border: "1px dashed rgba(255,255,255,0.05)",
            }}
          />
        ))}

        {/* Screws — index 0 = bottom */}
        {tube.map((colorIdx, si) => {
          const isTop = si === tube.length - 1;
          return (
            <div
              key={si}
              style={{
                display: "flex",
                justifyContent: "center",
                opacity: isSel && isTop ? 0 : 1,
                transition: "opacity 0.1s",
              }}
            >
              <Screw colorIdx={colorIdx} lifted={false} />
            </div>
          );
        })}
      </motion.div>

      {isComplete && (
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ marginTop: 6, fontSize: 18 }}>
          ✅
        </motion.div>
      )}
    </div>
  );
}

// -------- Main Game --------
export default function ScrewSort() {
  const [numColors, setNumColors] = useState(4);
  const [tubes, setTubes] = useState(() => makePuzzle(4));
  const [selected, setSelected] = useState(null);
  const [moves, setMoves] = useState(0);
  const [history, setHistory] = useState([]);
  const [won, setWon] = useState(false);

  const reset = useCallback(
    (n = numColors) => {
      setNumColors(n);
      setTubes(makePuzzle(n));
      setSelected(null);
      setMoves(0);
      setHistory([]);
      setWon(false);
    },
    [numColors]
  );

  const handleTubeClick = (idx) => {
    if (won) return;

    if (selected === null) {
      if (tubes[idx].length > 0) setSelected(idx);
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }

    const from = tubes[selected];
    const to = tubes[idx];
    if (from.length === 0) { setSelected(null); return; }

    const topColor = from[from.length - 1];
    const canMove =
      to.length < TUBE_CAP && (to.length === 0 || to[to.length - 1] === topColor);

    if (canMove) {
      const next = tubes.map((t) => [...t]);
      next[idx].push(next[selected].pop());
      setHistory((h) => [...h, tubes]);
      setTubes(next);
      setMoves((m) => m + 1);
      setSelected(null);
      if (isSolved(next)) setWon(true);
    } else {
      setSelected(to.length > 0 ? idx : null);
    }
  };

  const getCanReceive = (idx) => {
    if (selected === null || selected === idx) return false;
    const from = tubes[selected];
    const to = tubes[idx];
    if (from.length === 0) return false;
    const topColor = from[from.length - 1];
    return to.length < TUBE_CAP && (to.length === 0 || to[to.length - 1] === topColor);
  };

  const totalTubes = tubes.length;
  const rowMax = totalTubes <= 6 ? totalTubes : Math.ceil(totalTubes / 2);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse at top, #1d0905 0%, #090200 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "20px 12px 48px",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 14 }}>
        <h1
          style={{
            color: "#fbbf24",
            fontWeight: 900,
            fontSize: 30,
            margin: 0,
            letterSpacing: 3,
            textShadow: "0 2px 10px rgba(251,191,36,0.45)",
          }}
        >
          🔩 SCREW SORT
        </h1>
        <p style={{ color: "#92400e", fontSize: 13, margin: "6px 0 0" }}>
          同じ色のネジを同じ穴にまとめよう！
        </p>
      </div>

      {/* Difficulty */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        {[3, 4, 5, 6].map((n) => (
          <button
            key={n}
            onClick={() => reset(n)}
            style={{
              padding: "5px 16px",
              borderRadius: 8,
              border: `2px solid ${numColors === n ? "#fbbf24" : "#5a2a08"}`,
              cursor: "pointer",
              background: numColors === n ? "#fbbf24" : "transparent",
              color: numColors === n ? "#090200" : "#fbbf24",
              fontWeight: 700,
              fontSize: 13,
              transition: "all 0.15s",
            }}
          >
            {n}色
          </button>
        ))}
      </div>

      {/* Stats */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
        <span style={{ color: "#fbbf24", fontSize: 14 }}>
          手数：<b>{moves}</b>
        </span>
        <button
          onClick={() => {
            if (history.length === 0) return;
            setTubes(history[history.length - 1]);
            setHistory((h) => h.slice(0, -1));
            setMoves((m) => Math.max(0, m - 1));
            setSelected(null);
            setWon(false);
          }}
          disabled={history.length === 0}
          style={{
            padding: "4px 12px",
            borderRadius: 6,
            border: "1px solid #92400e",
            background: "transparent",
            color: history.length > 0 ? "#fbbf24" : "#5a2a08",
            cursor: history.length > 0 ? "pointer" : "not-allowed",
            fontSize: 13,
          }}
        >
          ↩ 戻す
        </button>
        <button
          onClick={() => reset()}
          style={{
            padding: "4px 12px",
            borderRadius: 6,
            border: "1px solid #92400e",
            background: "transparent",
            color: "#fbbf24",
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          ↺ リセット
        </button>
      </div>

      {/* Tubes */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 16,
          maxWidth: rowMax * 90,
        }}
      >
        {tubes.map((tube, idx) => (
          <Tube
            key={idx}
            tube={tube}
            index={idx}
            selected={selected}
            canReceive={getCanReceive(idx)}
            isComplete={tube.length === TUBE_CAP && tube.every((c) => c === tube[0])}
            onClick={() => handleTubeClick(idx)}
          />
        ))}
      </div>

      {/* Hint */}
      <p style={{ color: "#5a2a08", fontSize: 12, marginTop: 22, textAlign: "center", lineHeight: 1.7 }}>
        ネジをクリックして選択 → 移動先をクリック
        <br />
        🟡 黄枠＝選択中　🟢 緑枠＝移動できる穴
      </p>

      {/* Win overlay */}
      <AnimatePresence>
        {won && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.78)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 200,
            }}
          >
            <motion.div
              initial={{ scale: 0.7, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              style={{
                background: "linear-gradient(145deg, #1d0905, #2c1208)",
                border: "3px solid #fbbf24",
                borderRadius: 22,
                padding: "40px 56px",
                textAlign: "center",
                boxShadow: "0 24px 64px rgba(0,0,0,0.85), 0 0 48px rgba(251,191,36,0.18)",
              }}
            >
              <div style={{ fontSize: 60, marginBottom: 10 }}>🏆</div>
              <h2 style={{ color: "#fbbf24", margin: "0 0 8px", fontSize: 32, fontWeight: 900, letterSpacing: 1 }}>
                クリア！
              </h2>
              <p style={{ color: "#92400e", margin: "0 0 26px", fontSize: 16 }}>
                {moves} 手で完成しました！
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                <button
                  onClick={() => reset(numColors)}
                  style={{
                    padding: "11px 26px",
                    borderRadius: 11,
                    border: "none",
                    background: "#fbbf24",
                    color: "#090200",
                    fontWeight: 800,
                    fontSize: 15,
                    cursor: "pointer",
                  }}
                >
                  もう一度
                </button>
                <button
                  onClick={() => reset(Math.min(numColors + 1, 6))}
                  style={{
                    padding: "11px 26px",
                    borderRadius: 11,
                    border: "none",
                    background: "#22c55e",
                    color: "white",
                    fontWeight: 800,
                    fontSize: 15,
                    cursor: "pointer",
                  }}
                >
                  次のレベル →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
