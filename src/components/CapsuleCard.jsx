import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "framer-motion";
import { FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";

export default function CapsuleCard() {
  const [capsule, setCapsule] = useState("");
  const [typedCapsule, setTypedCapsule] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showIntro, setShowIntro] = useState(true);

  const [topic, setTopic] = useState("Web Development");
  const [difficulty, setDifficulty] = useState("Beginner");

  const [streak, setStreak] = useState(
    Number(localStorage.getItem("streakCount")) || 0
  );
  const [longestStreak, setLongestStreak] = useState(
    Number(localStorage.getItem("longestStreak")) || 0
  );

  const [history, setHistory] = useState(
    JSON.parse(localStorage.getItem("capsuleHistory")) || []
  );

  /* ---------- PAGE SETUP ---------- */
  useEffect(() => {
    document.body.style.background = "#020617";
    document.body.style.color = "#e5e7eb";

    const timer = setTimeout(() => setShowIntro(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  /* ---------- STREAK ---------- */
  const updateStreak = () => {
    const today = new Date().toDateString();
    const last = localStorage.getItem("lastGeneratedDate");
    let current = Number(localStorage.getItem("streakCount")) || 0;

    if (!last) current = 1;
    else if (last !== today) {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      current =
        new Date(last).toDateString() === y.toDateString()
          ? current + 1
          : 1;
    }

    localStorage.setItem("lastGeneratedDate", today);
    localStorage.setItem("streakCount", current);
    setStreak(current);

    const longest = Math.max(
      current,
      Number(localStorage.getItem("longestStreak")) || 0
    );
    localStorage.setItem("longestStreak", longest);
    setLongestStreak(longest);
  };

  /* ---------- AI TYPING ---------- */
  const typeText = (text) => {
    setTypedCapsule("");
    const words = text.split(" ");
    let i = 0;

    const interval = setInterval(() => {
      setTypedCapsule((prev) => prev + " " + words[i]);
      i++;
      if (i >= words.length) clearInterval(interval);
    }, 30);
  };

  /* ---------- AI CALL ---------- */
  const generateCapsule = async () => {
    setLoading(true);
    setError("");
    setCapsule("");
    setTypedCapsule("");

    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "mistralai/mistral-7b-instruct",
          messages: [
            {
              role: "user",
              content: `
Create a concise daily knowledge capsule.

Topic: ${topic}
Difficulty: ${difficulty}
Time: 5 minutes

Include:
- Explanation
- Real-life example
- Interview tip
- Quick recap
`
            }
          ]
        })
      });

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (!text) throw new Error();

      setCapsule(text);
      typeText(text);
      updateStreak();

      const entry = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        topic,
        difficulty,
        content: text
      };

      const updated = [entry, ...history].slice(0, 5);
      localStorage.setItem("capsuleHistory", JSON.stringify(updated));
      setHistory(updated);
    } catch {
      setError("AI generation failed");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- ACTIONS ---------- */
  const copyCapsule = async () => {
    await navigator.clipboard.writeText(capsule);
    alert("Copied");
  };

  const shareCapsule = async () => {
    if (!navigator.share) return alert("Sharing not supported");
    await navigator.share({ title: "AI Knowledge Capsule", text: capsule });
  };

  const clearHistory = () => {
    if (!window.confirm("Clear history?")) return;
    localStorage.removeItem("capsuleHistory");
    setHistory([]);
  };

  return (
    <>
      {/* 🌌 BACKGROUND ORBS */}
      <div className="bg-orb orb1" />
      <div className="bg-orb orb2" />
      <div className="bg-orb orb3" />

      {/* 🌀 NOISE */}
      <div className="noise" />

      {/* 🚀 INTRO */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            style={introOverlay}
          >
            <motion.h1
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8 }}
              style={introText}
            >
              AI Daily Knowledge Capsule
            </motion.h1>
            <p style={{ color: "#94a3b8" }}>One idea a day. Built for engineers who think ahead.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <header style={header}>
        <h1 style={logo}>AI Daily Knowledge Capsule</h1>
        <p style={tagline}>One idea a day. Built for engineers who think ahead.</p>
      </header>

      {/* MAIN */}
      <motion.main style={card} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
        <div style={streakStyle}>
          🔥 {streak} Day Streak · ⭐ Longest {longestStreak}
        </div>

        <div style={grid}>
          <select style={select} value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option>Web Development</option>
            <option>Machine Learning</option>
            <option>Data Structures</option>
            <option>Operating Systems</option>
            <option>Computer Networks</option>
            <option>Python Programming</option>
          </select>

          <select style={select} value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>

        <button style={generateBtn} onClick={generateCapsule} disabled={loading}>
          {loading ? "Thinking…" : "Generate Capsule"}
        </button>

        {error && <p style={{ color: "#ef4444" }}>{error}</p>}

        {typedCapsule && (
          <section style={capsuleBox}>
            <ReactMarkdown>{typedCapsule}</ReactMarkdown>
            <div style={{ marginTop: 16 }}>
              <button style={actionBtn} onClick={copyCapsule}>📋 Copy</button>
              <button style={actionBtn} onClick={shareCapsule}>🔗 Share</button>
            </div>
          </section>
        )}

        {history.length > 0 && (
          <section style={{ marginTop: 32 }}>
            <h3>📚 Capsule History</h3>
            <button style={clearBtn} onClick={clearHistory}>Clear history</button>
            {history.map(h => (
              <details key={h.id} style={historyCard}>
                <summary>{h.date} · {h.topic} · {h.difficulty}</summary>
                <ReactMarkdown>{h.content}</ReactMarkdown>
              </details>
            ))}
          </section>
        )}
      </motion.main>

      {/* FOOTER */}
      <footer style={footer}>
        <span>Built by Vatsal Negi</span>
        <div style={icons}>
          <a href="https://github.com/VatsalNegi" target="_blank"><FaGithub /></a>
          <a href="https://www.linkedin.com/in/vatsal-negi-3624a12b6/" target="_blank"><FaLinkedin /></a>
          <a href="https://x.com/VatsalNegi" target="_blank"><FaTwitter /></a>
        </div>
      </footer>

      {/* 🌌 BACKGROUND STYLES */}
      <style>{`
        .bg-orb {
          position: fixed;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.45;
          animation: float 18s infinite alternate ease-in-out;
          z-index: -1;
        }

        .orb1 {
          background: #6366f1;
          top: -120px;
          left: -120px;
        }

        .orb2 {
          background: #22d3ee;
          bottom: -150px;
          right: -120px;
          animation-delay: 3s;
        }

        .orb3 {
          background: #a78bfa;
          top: 40%;
          left: 60%;
          animation-delay: 6s;
        }

        @keyframes float {
          from { transform: translateY(0px) translateX(0px); }
          to { transform: translateY(-40px) translateX(30px); }
        }

        .noise {
          position: fixed;
          inset: 0;
          background-image: url("https://grainy-gradients.vercel.app/noise.svg");
          opacity: 0.04;
          pointer-events: none;
          z-index: -1;
        }
      `}</style>
    </>
  );
}

/* ---------- STYLES ---------- */
const introOverlay = {
  position: "fixed",
  inset: 0,
  background: "#020617",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 9999
};

const introText = {
  fontSize: "2.4rem",
  fontWeight: 700,
  background: "linear-gradient(90deg,#60a5fa,#a78bfa)",
  WebkitBackgroundClip: "text",
  color: "transparent"
};

const header = {
  padding: "80px 20px 40px",
  textAlign: "center"
};

const logo = {
  fontSize: "2.4rem",
  fontWeight: 700,
  background: "linear-gradient(90deg,#60a5fa,#a78bfa)",
  WebkitBackgroundClip: "text",
  color: "transparent"
};

const tagline = { marginTop: 10, color: "#94a3b8" };

const card = {
  maxWidth: 900,
  margin: "0 auto 80px",
  padding: 32,
  borderRadius: 24,
  background: "rgba(15,23,42,0.75)",
  backdropFilter: "blur(16px)"
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 14
};

const select = {
  padding: 14,
  borderRadius: 12,
  background: "#020617",
  color: "#e5e7eb",
  border: "1px solid #334155"
};

const generateBtn = {
  marginTop: 20,
  width: "100%",
  padding: 16,
  borderRadius: 14,
  border: "none",
  background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
  color: "#fff",
  fontWeight: 600
};

const capsuleBox = {
  marginTop: 28,
  padding: 24,
  borderRadius: 16,
  background: "#020617",
  lineHeight: 1.65
};

const actionBtn = {
  marginRight: 10,
  padding: "8px 12px",
  borderRadius: 8,
  border: "none"
};

const historyCard = {
  marginTop: 12,
  padding: 14,
  borderRadius: 12,
  background: "#020617"
};

const clearBtn = {
  background: "none",
  border: "none",
  color: "#ef4444",
  cursor: "pointer",
  marginBottom: 10
};

const streakStyle = {
  marginBottom: 16,
  color: "#f97316",
  fontWeight: 600
};

const footer = {
  padding: 30,
  textAlign: "center",
  color: "#94a3b8",
  borderTop: "1px solid #1e293b"
};

const icons = {
  marginTop: 10,
  display: "flex",
  justifyContent: "center",
  gap: 20,
  fontSize: "1.5rem"
};
