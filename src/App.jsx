import { useState, useEffect, useCallback, useRef } from "react";
import {
  signInAnon,
  signInWithGoogle,
  signOutUser,
  onAuth,
  loadProgress,
  saveProgress,
} from "./firebase.js";
import { DOMAINS, COURSES, EXERCISES, MILESTONES } from "./data.js";

const LS_KEY = "cert-prep-progress";
const LS_DARK = "cert-prep-dark";
const DEBOUNCE_MS = 1200;

const THEME = {
  light: {
    bg: "#f9fafb",
    card: "#fff",
    cardHover: "#fafafa",
    text: "#1a1a2e",
    textSub: "#4b5563",
    textMuted: "#6b7280",
    textFaint: "#9ca3af",
    border: "#e5e7eb",
    borderSubtle: "#f3f4f6",
    badgeBg: "#f3f4f6",
    badgeFg: "#4b5563",
    ringTrack: "#e5e7eb",
    ringText: "#1a1a2e",
    overviewBg: "#FFFBEB",
    overviewBorder: "#FCD34D",
    overviewStrong: "#92400E",
    overviewText: "#78350F",
    tipBg: "#f0f9ff",
    tipBorder: "#bae6fd",
    tipText: "#0c4a6e",
    checkboxBorder: "#cbd5e1",
    checkboxBg: "#fff",
  },
  dark: {
    bg: "#0f172a",
    card: "#1e293b",
    cardHover: "#273449",
    text: "#f1f5f9",
    textSub: "#cbd5e1",
    textMuted: "#94a3b8",
    textFaint: "#64748b",
    border: "#334155",
    borderSubtle: "#273449",
    badgeBg: "#334155",
    badgeFg: "#cbd5e1",
    ringTrack: "#334155",
    ringText: "#f1f5f9",
    overviewBg: "#1c1400",
    overviewBorder: "#854d0e",
    overviewStrong: "#fef08a",
    overviewText: "#fde68a",
    tipBg: "#0c1a2e",
    tipBorder: "#1e3a5f",
    tipText: "#7dd3fc",
    checkboxBorder: "#475569",
    checkboxBg: "#1e293b",
  },
};

function getEmptyState() {
  return { courses: {}, topics: {}, exercises: {}, steps: {}, milestones: {} };
}

// ─── tiny reusable pieces ────────────────────────────────────────────────────

function Checkbox({ checked, onChange, t }) {
  return (
    <div
      onClick={onChange}
      style={{
        width: 20,
        height: 20,
        borderRadius: 5,
        border: checked ? "none" : `2px solid ${t.checkboxBorder}`,
        background: checked
          ? "linear-gradient(135deg, #2B8A3E, #37b24d)"
          : t.checkboxBg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
        transition: "all 0.15s",
        boxShadow: checked ? "0 1px 4px #2B8A3E44" : "none",
      }}
    >
      {checked && (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M2.5 6L5 8.5L9.5 3.5"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}

function Badge({ text, bg, fg = "#fff" }) {
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        padding: "2px 8px",
        borderRadius: 4,
        background: bg,
        color: fg,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </span>
  );
}

function SectionHeader({ title, count, total, t }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
        paddingBottom: 12,
        borderBottom: `1px solid ${t.border}`,
      }}
    >
      <h2
        style={{
          margin: 0,
          fontSize: 18,
          fontWeight: 700,
          color: t.text,
          letterSpacing: "-0.02em",
        }}
      >
        {title}
      </h2>
      <span
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: count === total ? "#2B8A3E" : t.textMuted,
          background: count === total ? "#d3f9d8" : t.badgeBg,
          padding: "4px 12px",
          borderRadius: 20,
        }}
      >
        {count}/{total}
      </span>
    </div>
  );
}

function ProgressRing({ pct, t }) {
  const r = 54,
    stroke = 8,
    circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width="136" height="136" style={{ display: "block" }}>
      <circle cx="68" cy="68" r={r} fill="none" stroke={t.ringTrack} strokeWidth={stroke} />
      <circle
        cx="68"
        cy="68"
        r={r}
        fill="none"
        stroke={pct === 100 ? "#2B8A3E" : "#E8590C"}
        strokeWidth={stroke}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 68 68)"
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
      <text
        x="68"
        y="63"
        textAnchor="middle"
        style={{
          fontSize: 30,
          fontWeight: 800,
          fill: t.ringText,
          fontFamily: "inherit",
        }}
      >
        {pct}%
      </text>
      <text
        x="68"
        y="82"
        textAnchor="middle"
        style={{ fontSize: 11, fill: t.textFaint, fontFamily: "inherit" }}
      >
        complete
      </text>
    </svg>
  );
}

function DomainDots({ domainIds }) {
  return domainIds.map((did) => {
    const d = DOMAINS.find((x) => x.id === did);
    return d ? (
      <span
        key={did}
        title={d.name}
        style={{
          display: "inline-block",
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: d.color,
          marginRight: 3,
        }}
      />
    ) : null;
  });
}

// ─── main app ────────────────────────────────────────────────────────────────

export default function App() {
  const [state, setState] = useState(getEmptyState);
  const [uid, setUid] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [expandedDomain, setExpandedDomain] = useState(null);
  const [expandedExercise, setExpandedExercise] = useState(null);
  const [dark, setDark] = useState(() => localStorage.getItem(LS_DARK) === "1");
  const saveTimer = useRef(null);

  const t = THEME[dark ? "dark" : "light"];

  // ── sync dark mode to body + localStorage ──
  useEffect(() => {
    document.body.style.background = t.bg;
    document.body.style.transition = "background 0.2s";
    localStorage.setItem(LS_DARK, dark ? "1" : "0");
  }, [dark, t.bg]);

  // ── Auth ──
  useEffect(() => {
    const unsub = onAuth(async (user) => {
      if (user) {
        setUid(user.uid);
        setUserInfo({
          isAnonymous: user.isAnonymous,
          email: user.email,
          name: user.displayName,
          photo: user.photoURL,
        });
        setSyncing(true);
        const remote = await loadProgress(user.uid);
        if (remote) {
          setState(remote);
          localStorage.setItem(LS_KEY, JSON.stringify(remote));
        } else {
          try {
            const local = JSON.parse(localStorage.getItem(LS_KEY));
            if (local && Object.keys(local).length) {
              setState(local);
              await saveProgress(user.uid, local);
            }
          } catch {}
        }
        setSyncing(false);
      } else {
        setUid(null);
        setUserInfo(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // ── debounced save ──
  const debouncedSave = useCallback(
    (newState) => {
      localStorage.setItem(LS_KEY, JSON.stringify(newState));
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (uid) {
        setSyncing(true);
        saveTimer.current = setTimeout(async () => {
          await saveProgress(uid, newState);
          setSyncing(false);
        }, DEBOUNCE_MS);
      }
    },
    [uid]
  );

  const toggle = (category, id) => {
    setState((prev) => {
      const next = {
        ...prev,
        [category]: { ...prev[category], [id]: !prev[category]?.[id] },
      };
      debouncedSave(next);
      return next;
    });
  };

  const countChecked = (category, ids) =>
    ids.filter((id) => state[category]?.[id]).length;

  const allCheckableIds = [
    ...COURSES.map((c) => ({ cat: "courses", id: c.id })),
    ...DOMAINS.flatMap((d) =>
      d.topics.map((_, i) => ({ cat: "topics", id: `${d.id}-${i}` }))
    ),
    ...EXERCISES.map((e) => ({ cat: "exercises", id: e.id })),
    ...EXERCISES.flatMap((e) =>
      e.steps.map((_, i) => ({ cat: "steps", id: `${e.id}-s${i}` }))
    ),
    ...MILESTONES.map((m) => ({ cat: "milestones", id: m.id })),
  ];

  const totalProgress = () => {
    const done = allCheckableIds.filter((x) => state[x.cat]?.[x.id]).length;
    return Math.round((done / allCheckableIds.length) * 100);
  };

  const resetAll = () => {
    if (confirm("Reset all progress? This cannot be undone.")) {
      const empty = getEmptyState();
      setState(empty);
      debouncedSave(empty);
    }
  };

  const progress = totalProgress();

  // ── loading state ──
  if (!authReady) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
          fontFamily: "'DM Sans', system-ui, sans-serif",
          color: t.textFaint,
          fontSize: 14,
          background: t.bg,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 32,
              height: 32,
              border: `3px solid ${t.border}`,
              borderTopColor: "#E8590C",
              borderRadius: "50%",
              margin: "0 auto 12px",
              animation: "spin 0.7s linear infinite",
            }}
          />
          Loading your progress…
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  const tabItems = [
    ["overview", "Study Plan"],
    ["courses", "Courses"],
    ["domains", "Domains"],
    ["exercises", "Exercises"],
    ["milestones", "Milestones"],
  ];

  const tabStyle = (id) => ({
    padding: "10px 16px",
    fontSize: 13,
    fontWeight: activeTab === id ? 700 : 500,
    color: activeTab === id ? t.text : t.textMuted,
    background: "transparent",
    border: "none",
    borderBottom:
      activeTab === id ? "2.5px solid #E8590C" : "2.5px solid transparent",
    cursor: "pointer",
    transition: "all 0.2s",
    fontFamily: "inherit",
    whiteSpace: "nowrap",
  });

  const authBtnStyle = {
    fontSize: 12,
    fontWeight: 600,
    padding: "6px 14px",
    borderRadius: 6,
    border: `1px solid ${t.border}`,
    background: t.card,
    color: t.text,
    cursor: "pointer",
    fontFamily: "inherit",
  };

  return (
    <div
      style={{
        maxWidth: 740,
        margin: "0 auto",
        padding: "28px 18px 60px",
        color: t.text,
        fontFamily: "'DM Sans', system-ui, sans-serif",
      }}
    >
      {/* ── header ── */}
      <div style={{ textAlign: "center", marginBottom: 28, position: "relative" }}>
        {/* dark mode toggle */}
        <button
          onClick={() => setDark((d) => !d)}
          title={dark ? "Switch to light mode" : "Switch to dark mode"}
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            background: t.card,
            border: `1px solid ${t.border}`,
            borderRadius: 8,
            width: 36,
            height: 36,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            transition: "background 0.2s",
          }}
        >
          {dark ? "☀️" : "🌙"}
        </button>

        <div
          style={{
            display: "inline-block",
            background: "#E8590C",
            color: "#fff",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            padding: "4px 14px",
            borderRadius: 4,
            marginBottom: 10,
          }}
        >
          Certification Prep
        </div>
        <h1
          style={{
            margin: "0 0 6px",
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: t.text,
          }}
        >
          Claude Certified Architect
        </h1>
        <p style={{ margin: 0, fontSize: 13, color: t.textMuted }}>
          Foundations · Multiple choice · 720 / 1000 to pass
        </p>
        {/* sync indicator */}
        <div
          style={{
            marginTop: 8,
            fontSize: 11,
            color: syncing ? "#E8590C" : t.textFaint,
            transition: "color 0.3s",
            height: 16,
          }}
        >
          {syncing
            ? "⟳ Syncing…"
            : uid && !userInfo?.isAnonymous
            ? `☁ Synced as ${userInfo?.email || userInfo?.name}`
            : uid
            ? "☁ Saved to cloud (this device only)"
            : "Local only — sign in to sync across devices"}
        </div>
        <div style={{ marginTop: 10, display: "flex", gap: 8, justifyContent: "center" }}>
          {uid && !userInfo?.isAnonymous ? (
            <button
              onClick={async () => {
                await signOutUser();
                setState(getEmptyState());
                localStorage.removeItem(LS_KEY);
              }}
              style={authBtnStyle}
            >
              Sign out
            </button>
          ) : (
            <button
              onClick={() => signInWithGoogle().catch((e) => alert(e.message))}
              style={authBtnStyle}
            >
              Sign in with Google
            </button>
          )}
        </div>
      </div>

      {/* ── progress ring + domain legend ── */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 36,
          marginBottom: 28,
          flexWrap: "wrap",
        }}
      >
        <ProgressRing pct={progress} t={t} />
        <div>
          {DOMAINS.map((d) => {
            const ids = d.topics.map((_, i) => `${d.id}-${i}`);
            const done = countChecked("topics", ids);
            return (
              <div
                key={d.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 7,
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: d.color,
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontSize: 12, color: t.textSub }}>
                  {d.name.split("&")[0].trim()}{" "}
                  <span style={{ fontWeight: 600, color: done === d.topics.length ? "#2B8A3E" : t.textFaint }}>
                    {done}/{d.topics.length}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── tabs ── */}
      <div
        style={{
          display: "flex",
          borderBottom: `1px solid ${t.border}`,
          marginBottom: 24,
          overflowX: "auto",
          scrollbarWidth: "none",
        }}
      >
        {tabItems.map(([id, label]) => (
          <button key={id} style={tabStyle(id)} onClick={() => setActiveTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {/* ═══════ OVERVIEW ═══════ */}
      {activeTab === "overview" && (
        <div>
          <div
            style={{
              background: t.overviewBg,
              border: `1px solid ${t.overviewBorder}`,
              borderRadius: 10,
              padding: "16px 18px",
              marginBottom: 22,
              fontSize: 13,
            }}
          >
            <strong style={{ color: t.overviewStrong }}>
              Recommended study order:
            </strong>
            <div
              style={{
                marginTop: 10,
                color: t.overviewText,
                lineHeight: 2,
              }}
            >
              <span style={{ fontWeight: 600 }}>①</span> Skilljar courses
              (Courses tab) →{" "}
              <span style={{ fontWeight: 600 }}>②</span> Domain topic review
              (Domains tab) →{" "}
              <span style={{ fontWeight: 600 }}>③</span> Hands-on exercises
              (Exercises tab) →{" "}
              <span style={{ fontWeight: 600 }}>④</span> Practice exam →{" "}
              <span style={{ fontWeight: 600 }}>⑤</span> Sit the exam
            </div>
          </div>

          <div style={{ fontSize: 13, color: t.textSub, lineHeight: 1.85 }}>
            <p style={{ margin: "0 0 14px" }}>
              The exam presents <strong>4 random scenarios</strong> (from a pool
              of 6) with multiple-choice questions. Each scenario maps to 2-3
              domains. The heaviest domain is{" "}
              <strong>Agentic Architecture (27%)</strong>, so prioritize agentic
              loops, multi-agent orchestration, and Agent SDK hooks.
            </p>
            <p style={{ margin: "0 0 14px" }}>
              <strong>6 exam scenarios:</strong> Customer Support Agent, Code
              Generation with Claude Code, Multi-Agent Research System, Developer
              Productivity, CI/CD Integration, and Structured Data Extraction.
            </p>
            <p style={{ margin: "0 0 14px" }}>
              Questions test{" "}
              <em>practical judgment about production tradeoffs</em> — not just
              API knowledge. Expect "which approach best solves this production
              issue?" where multiple options seem plausible.
            </p>
            <p style={{ margin: 0 }}>
              <strong>Scoring:</strong> 100–1000 scale, <strong>720 to pass</strong>.
              No penalty for guessing — always answer every question.
            </p>
          </div>

          <div
            style={{
              marginTop: 22,
              background: t.tipBg,
              border: `1px solid ${t.tipBorder}`,
              borderRadius: 10,
              padding: "14px 18px",
              fontSize: 12,
              color: t.tipText,
              lineHeight: 1.7,
            }}
          >
            <strong>💡 Exam tips from the guide:</strong>
            <br />
            • Programmatic enforcement {">"} prompt-based guidance for critical
            business rules
            <br />
            • Tool descriptions are the #1 lever for tool selection reliability
            <br />
            • Batch API (50% savings) only for non-blocking, latency-tolerant
            workloads
            <br />
            • Independent review instances catch more bugs than self-review in
            the same session
            <br />• Few-shot examples beat vague instructions like "be
            conservative"
          </div>
        </div>
      )}

      {/* ═══════ COURSES ═══════ */}
      {activeTab === "courses" && (
        <div>
          <SectionHeader
            title="Anthropic Skilljar Courses"
            count={countChecked("courses", COURSES.map((c) => c.id))}
            total={COURSES.length}
            t={t}
          />
          <p
            style={{
              fontSize: 12,
              color: t.textFaint,
              margin: "-8px 0 18px",
            }}
          >
            All free at{" "}
            <a
              href="https://anthropic.skilljar.com"
              target="_blank"
              rel="noopener"
              style={{ color: "#E8590C", fontWeight: 600 }}
            >
              anthropic.skilljar.com
            </a>
            . Complete{" "}
            <span style={{ color: "#E8590C", fontWeight: 700 }}>Essential</span>{" "}
            courses first.
          </p>
          {COURSES.map((c) => {
            const done = !!state.courses?.[c.id];
            return (
              <div
                key={c.id}
                style={{
                  display: "flex",
                  gap: 14,
                  alignItems: "flex-start",
                  padding: "14px 0",
                  borderBottom: `1px solid ${t.borderSubtle}`,
                  opacity: done ? 0.55 : 1,
                  transition: "opacity 0.2s",
                }}
              >
                <Checkbox checked={done} onChange={() => toggle("courses", c.id)} t={t} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      flexWrap: "wrap",
                      marginBottom: 4,
                    }}
                  >
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener"
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: t.text,
                        textDecoration: done ? "line-through" : "none",
                      }}
                    >
                      {c.name} ↗
                    </a>
                    <Badge
                      text={c.priority}
                      bg={
                        c.priority === "essential"
                          ? "#E8590C"
                          : c.priority === "recommended"
                          ? "#1971C2"
                          : "#868E96"
                      }
                    />
                    <span style={{ fontSize: 11, color: t.textFaint }}>
                      {c.duration}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: t.textMuted, marginBottom: 5 }}>
                    {c.description}
                  </div>
                  {c.domains.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 11,
                        color: t.textFaint,
                      }}
                    >
                      <DomainDots domainIds={c.domains} />
                      {c.domains
                        .map(
                          (did) =>
                            DOMAINS.find((d) => d.id === did)?.name
                              .split("&")[0]
                              .trim()
                        )
                        .join(", ")}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ═══════ DOMAINS ═══════ */}
      {activeTab === "domains" && (
        <div>
          <SectionHeader
            title="Exam Domains — Topic Checklist"
            count={countChecked(
              "topics",
              DOMAINS.flatMap((d) => d.topics.map((_, i) => `${d.id}-${i}`))
            )}
            total={DOMAINS.flatMap((d) => d.topics).length}
            t={t}
          />
          {DOMAINS.map((d) => {
            const ids = d.topics.map((_, i) => `${d.id}-${i}`);
            const done = countChecked("topics", ids);
            const isOpen = expandedDomain === d.id;
            return (
              <div
                key={d.id}
                style={{
                  border: `1px solid ${t.border}`,
                  borderRadius: 10,
                  marginBottom: 10,
                  overflow: "hidden",
                  background: t.card,
                }}
              >
                <div
                  onClick={() => setExpandedDomain(isOpen ? null : d.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "13px 16px",
                    cursor: "pointer",
                    background: isOpen ? t.cardHover : t.card,
                    transition: "background 0.15s",
                  }}
                >
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 3,
                      background: d.color,
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: t.text }}>
                    {d.name}
                  </span>
                  <Badge text={d.weight} bg={t.badgeBg} fg={t.badgeFg} />
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: done === d.topics.length ? "#2B8A3E" : t.textFaint,
                    }}
                  >
                    {done}/{d.topics.length}
                  </span>
                  <span
                    style={{
                      transform: isOpen ? "rotate(180deg)" : "rotate(0)",
                      transition: "transform 0.2s",
                      fontSize: 11,
                      color: t.textFaint,
                    }}
                  >
                    ▼
                  </span>
                </div>
                {isOpen && (
                  <div style={{ padding: "4px 16px 16px", background: t.card }}>
                    {d.topics.map((topic, i) => {
                      const tid = `${d.id}-${i}`;
                      const checked = !!state.topics?.[tid];
                      return (
                        <div
                          key={tid}
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 12,
                            padding: "9px 0",
                            borderBottom:
                              i < d.topics.length - 1
                                ? `1px solid ${t.borderSubtle}`
                                : "none",
                          }}
                        >
                          <Checkbox
                            checked={checked}
                            onChange={() => toggle("topics", tid)}
                            t={t}
                          />
                          <span
                            style={{
                              fontSize: 13,
                              color: checked ? t.textFaint : t.textSub,
                              textDecoration: checked ? "line-through" : "none",
                              transition: "color 0.2s",
                              lineHeight: 1.5,
                            }}
                          >
                            {topic}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ═══════ EXERCISES ═══════ */}
      {activeTab === "exercises" && (
        <div>
          <SectionHeader
            title="Hands-on Exercises"
            count={countChecked("exercises", EXERCISES.map((e) => e.id))}
            total={EXERCISES.length}
            t={t}
          />
          <p
            style={{
              fontSize: 12,
              color: t.textFaint,
              margin: "-8px 0 18px",
            }}
          >
            From the exam guide. Build real projects to reinforce each domain.
            Expand for step-by-step checklist.
          </p>
          {EXERCISES.map((e) => {
            const mainDone = !!state.exercises?.[e.id];
            const isOpen = expandedExercise === e.id;
            const stepIds = e.steps.map((_, i) => `${e.id}-s${i}`);
            const stepsDone = countChecked("steps", stepIds);
            return (
              <div
                key={e.id}
                style={{
                  border: `1px solid ${t.border}`,
                  borderRadius: 10,
                  marginBottom: 10,
                  overflow: "hidden",
                  background: t.card,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "14px 16px",
                    cursor: "pointer",
                    background: isOpen ? t.cardHover : t.card,
                    transition: "background 0.15s",
                  }}
                  onClick={() => setExpandedExercise(isOpen ? null : e.id)}
                >
                  <Checkbox
                    checked={mainDone}
                    onChange={(ev) => {
                      ev?.stopPropagation?.();
                      toggle("exercises", e.id);
                    }}
                    t={t}
                  />
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: mainDone ? t.textFaint : t.text,
                        textDecoration: mainDone ? "line-through" : "none",
                        marginBottom: 4,
                      }}
                    >
                      {e.name}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 11,
                        color: t.textFaint,
                      }}
                    >
                      <DomainDots domainIds={e.domains} />
                      {e.domains
                        .map(
                          (did) =>
                            DOMAINS.find((d) => d.id === did)?.name
                              .split("&")[0]
                              .trim()
                        )
                        .join(", ")}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: stepsDone === e.steps.length ? "#2B8A3E" : t.textFaint,
                    }}
                  >
                    {stepsDone}/{e.steps.length}
                  </span>
                  <span
                    style={{
                      transform: isOpen ? "rotate(180deg)" : "rotate(0)",
                      transition: "transform 0.2s",
                      fontSize: 11,
                      color: t.textFaint,
                    }}
                  >
                    ▼
                  </span>
                </div>
                {isOpen && (
                  <div style={{ padding: "4px 16px 16px", background: t.card }}>
                    {e.steps.map((step, i) => {
                      const sid = `${e.id}-s${i}`;
                      const checked = !!state.steps?.[sid];
                      return (
                        <div
                          key={sid}
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 12,
                            padding: "9px 0",
                            borderBottom:
                              i < e.steps.length - 1
                                ? `1px solid ${t.borderSubtle}`
                                : "none",
                          }}
                        >
                          <Checkbox
                            checked={checked}
                            onChange={() => toggle("steps", sid)}
                            t={t}
                          />
                          <span
                            style={{
                              fontSize: 13,
                              color: checked ? t.textFaint : t.textSub,
                              textDecoration: checked ? "line-through" : "none",
                              lineHeight: 1.5,
                            }}
                          >
                            <span style={{ color: t.textFaint, marginRight: 6 }}>
                              {i + 1}.
                            </span>
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ═══════ MILESTONES ═══════ */}
      {activeTab === "milestones" && (
        <div>
          <SectionHeader
            title="Final Milestones"
            count={countChecked("milestones", MILESTONES.map((m) => m.id))}
            total={MILESTONES.length}
            t={t}
          />
          {MILESTONES.map((m, i) => {
            const checked = !!state.milestones?.[m.id];
            return (
              <div
                key={m.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "15px 0",
                  borderBottom:
                    i < MILESTONES.length - 1
                      ? `1px solid ${t.borderSubtle}`
                      : "none",
                }}
              >
                <Checkbox
                  checked={checked}
                  onChange={() => toggle("milestones", m.id)}
                  t={t}
                />
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: checked ? t.textFaint : t.text,
                    textDecoration: checked ? "line-through" : "none",
                  }}
                >
                  {m.label}
                </span>
              </div>
            );
          })}

          <div style={{ marginTop: 32, paddingTop: 20, borderTop: `1px solid ${t.border}` }}>
            <button
              onClick={resetAll}
              style={{
                padding: "8px 18px",
                fontSize: 12,
                fontWeight: 600,
                color: "#ef4444",
                background: "none",
                border: "1px solid #fecaca",
                borderRadius: 6,
                cursor: "pointer",
                fontFamily: "inherit",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => (e.target.style.background = "#fef2f2")}
              onMouseLeave={(e) => (e.target.style.background = "none")}
            >
              Reset all progress
            </button>
            <p style={{ marginTop: 12, fontSize: 11, color: t.textFaint }}>
              {uid ? `Session: ${uid.slice(0, 8)}… · ` : ""}
              Data synced to Firebase Firestore
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
