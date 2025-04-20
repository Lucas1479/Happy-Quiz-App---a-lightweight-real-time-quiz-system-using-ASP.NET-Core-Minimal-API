import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getSessionSummary } from "../services/api";
import { motion, AnimatePresence } from "framer-motion";

const COLORS = [
  "#e57373", "#64b5f6", "#81c784", "#ffb74d", "#4dd0e1",
  "#9575cd", "#f06292", "#4db6ac", "#7986cb", "#a1887f"
];

function getColorFromId(userId) {
  const hash = Array.from(userId).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return COLORS[hash % COLORS.length];
}

function desaturateColor(hex, saturation = 30, lightness = 85) {
  const bigint = parseInt(hex.replace("#", ""), 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  const hsl = rgbToHsl(r, g, b);
  return `hsl(${hsl.h}, ${saturation}%, ${lightness}%)`;
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;
  const d = max - min;
  if (d === 0) {
    s = 0;
  } else {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d) % 6; break;
      case g: h = ((b - r) / d) + 2; break;
      case b: h = ((r - g) / d) + 4; break;
    }
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

const POINTS_PER_QUESTION = 30;

export default function ResultsPage() {
  const { sessionId } = useParams();
  const [summary, setSummary] = useState(null);
  const [animatedScores, setAnimatedScores] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [userColors, setUserColors] = useState({});

  useEffect(() => {
    getSessionSummary(sessionId)
      .then((res) => {
        setSummary(res.data);
        setAnimatedScores(res.data.map(u => ({ ...u, score: 0 })));
        const colorMap = {};
        res.data.forEach(u => {
          const base = getColorFromId(u.userId);
          colorMap[u.userId] = {
            primary: base,
            background: desaturateColor(base)
          };
        });
        setUserColors(colorMap);
      })
      .catch((err) => console.error("Failed to load summary:", err));
  }, [sessionId]);

  useEffect(() => {
    if (!summary) return;
    if (stepIndex >= summary[0].scores.length) return;

    const timeout = setTimeout(() => {
      const next = animatedScores.map(user => {
        const delta = summary.find(u => u.userId === user.userId)?.scores[stepIndex] || 0;
        return { ...user, score: user.score + delta };
      });

      next.sort((a, b) => b.score - a.score || a.userId.localeCompare(b.userId));
      setAnimatedScores(next);
      setStepIndex(prev => prev + 1);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [summary, animatedScores, stepIndex]);

  if (!summary || animatedScores.length === 0) return <div>Loading results...</div>;

  const maxRaw = Math.max(...summary.map(u => u.correct), 1) * POINTS_PER_QUESTION;

  return (
    <div className="results-container">
      <h2 className="results-title">Quiz Summary (Session {sessionId})</h2>
      <AnimatePresence>
        <motion.div layout className="results-grid">
          {animatedScores.map((user) => {
            const colorInfo = userColors[user.userId] || {};
            const color = colorInfo.primary || "#ccc";
            const bgColor = colorInfo.background || "#eee";
            const score = user.score * POINTS_PER_QUESTION;
            const percent = (score / maxRaw) * 100;

            return (
              <motion.div
                layout
                key={user.userId}
                className="result-card"
                style={{ backgroundColor: "#f4f5f7" }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.5 }}
              >
                <div className="result-left">
                  <div className="result-avatar" style={{ borderColor: color }}>
                    <img
                      src={`/avatar/${user.avatar}`}
                      alt={user.userId}
                      className="result-avatar-img"
                    />
                  </div>
                  <div className="result-userid">{user.userId}</div>
                </div>

                <div className="result-bar-container" style={{ backgroundColor: bgColor }}>
                  {score > 0 && (
                    <motion.div
                      className="result-bar"
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%`, backgroundColor: color }}
                      transition={{ duration: 0.5 }}
                    >
                      <div className="result-floating-score">{score}</div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
