"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken, removeToken } from "@/lib/auth";
import { deleteInvitation, getInvitations } from "@/lib/invitations";
import { Invitation } from "@/types/invitation";

/* ─────────────────────────────────────────
   CSS
───────────────────────────────────────── */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Upright:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --blush:     #7e9eb5;
  --blush-mid: #c15914;
  --rose:      #d4726a;
  --rose-deep: #b85a52;
  --sage:      #8aac8e;
  --sage-light:#c8deca;
  --gold:      #157878;
  --gold-light:#f0ddb8;
  --cream:     #465a64;
  --white:     #a8b2c6;
  --ink:       #2c1f1a;
  --ink-mid:   #5c3d35;
  --ink-light: #9c7a72;
  --shadow:    rgba(180,100,90,0.12);
  --shadow-lg: rgba(180,100,90,0.18);
}

.db-root {
  min-height: 100vh;
  background: var(--cream);
  font-family: 'DM Sans', sans-serif;
  color: var(--ink);
  position: relative;
  overflow-x: hidden;
}

/* ── Ambient background ── */
.db-bg {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(ellipse 70% 55% at 0% 0%,   rgba(249,220,215,0.6) 0%, transparent 60%),
    radial-gradient(ellipse 60% 50% at 100% 0%,  rgba(200,222,202,0.4) 0%, transparent 60%),
    radial-gradient(ellipse 50% 40% at 50% 100%, rgba(240,220,180,0.3) 0%, transparent 65%),
    var(--cream);
}

/* ── SVG floral overlays ── */
.floral-tl {
  position: fixed; top: -20px; left: -20px;
  width: 420px; height: 420px;
  opacity: 0.18; z-index: 0; pointer-events: none;
}
.floral-br {
  position: fixed; bottom: -30px; right: -30px;
  width: 480px; height: 480px;
  opacity: 0.15; z-index: 0; pointer-events: none;
  transform: rotate(180deg);
}

/* ── Layout ── */
.db-inner {
  position: relative; z-index: 1;
  max-width: 1320px; margin: 0 auto;
  padding: 36px 28px 72px;
}

/* ── Animations ── */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(22px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.94); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes floatY {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-6px); }
}
@keyframes shimmer {
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
}
@keyframes pulse-ring {
  0%   { transform: scale(1); opacity: 0.5; }
  100% { transform: scale(1.5); opacity: 0; }
}

.fu1 { animation: fadeUp 0.7s 0.05s cubic-bezier(0.22,1,0.36,1) both; }
.fu2 { animation: fadeUp 0.7s 0.15s cubic-bezier(0.22,1,0.36,1) both; }
.fu3 { animation: fadeUp 0.7s 0.25s cubic-bezier(0.22,1,0.36,1) both; }
.fu4 { animation: fadeUp 0.7s 0.35s cubic-bezier(0.22,1,0.36,1) both; }

/* ── Cards ── */
.card {
  background: rgba(255,255,255,0.88);
  border: 1px solid rgba(212,114,106,0.15);
  border-radius: 28px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 8px 40px var(--shadow);
  transition: box-shadow 0.3s, transform 0.3s;
}
.card:hover { box-shadow: 0 16px 55px var(--shadow-lg); }

/* ── Header ── */
.db-header {
  padding: 40px 48px;
  display: flex; flex-wrap: wrap; gap: 24px;
  align-items: center; justify-content: space-between;
  margin-bottom: 28px;
  position: relative; overflow: hidden;
}
.db-header::before {
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(135deg, rgba(249,237,232,0.6) 0%, rgba(255,255,255,0.3) 100%);
  pointer-events: none;
}
.header-badge {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 10px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase;
  color: var(--rose-deep);
  background: rgba(212,114,106,0.1);
  border: 1px solid rgba(212,114,106,0.25);
  border-radius: 50px; padding: 6px 14px; margin-bottom: 14px;
}
.db-heading {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 48px; font-weight: 500; color: var(--ink);
  letter-spacing: -0.01em; line-height: 1.05;
}
.db-sub {
  font-size: 14px; font-weight: 300; color: var(--ink-light);
  margin-top: 7px; letter-spacing: 0.02em;
}
.db-user {
  display: inline-flex; align-items: center; gap: 8px;
  margin-top: 16px; font-size: 13px; color: var(--ink-light);
}
.db-user b { color: var(--ink-mid); font-weight: 500; }
.user-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: var(--sage); position: relative;
}
.user-dot::after {
  content: '';
  position: absolute; inset: -2px; border-radius: 50%;
  border: 1px solid var(--sage);
  animation: pulse-ring 1.8s ease-out infinite;
}

.hdr-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }

/* ── Buttons ── */
.btn-primary {
  font-family: 'DM Sans', sans-serif;
  font-size: 13px; font-weight: 500; letter-spacing: 0.06em;
  padding: 13px 26px; border-radius: 50px; border: none; cursor: pointer;
  background: linear-gradient(135deg, var(--rose) 0%, var(--rose-deep) 100%);
  color: #fff;
  box-shadow: 0 6px 22px rgba(184,90,82,0.38);
  position: relative; overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  display: inline-flex; align-items: center; gap: 7px;
}
.btn-primary::before {
  content: '';
  position: absolute; top: 0; left: -100%;
  width: 60%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
  transition: left 0.5s;
}
.btn-primary:hover::before { left: 150%; }
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(184,90,82,0.45); }

.btn-outline {
  font-family: 'DM Sans', sans-serif;
  font-size: 13px; font-weight: 500; letter-spacing: 0.04em;
  padding: 12px 22px; border-radius: 50px; cursor: pointer;
  background: rgba(255,255,255,0.8); border: 1px solid rgba(212,114,106,0.3);
  color: var(--ink-mid);
  transition: background 0.2s, border-color 0.2s, transform 0.2s;
  display: inline-flex; align-items: center; gap: 7px;
}
.btn-outline:hover { background: var(--blush); border-color: var(--rose); transform: translateY(-1px); }

.btn-ghost {
  font-family: 'DM Sans', sans-serif;
  font-size: 13px; font-weight: 500; letter-spacing: 0.04em;
  padding: 12px 20px; border-radius: 50px; cursor: pointer;
  background: transparent; border: 1px solid rgba(92,61,53,0.18);
  color: var(--ink-light);
  transition: background 0.2s, transform 0.2s;
  display: inline-flex; align-items: center; gap: 7px;
}
.btn-ghost:hover { background: rgba(92,61,53,0.07); transform: translateY(-1px); }

.btn-danger {
  font-family: 'DM Sans', sans-serif;
  font-size: 13px; font-weight: 500; letter-spacing: 0.04em;
  padding: 12px 20px; border-radius: 50px; cursor: pointer;
  background: rgba(212,114,106,0.08); border: 1px solid rgba(212,114,106,0.3);
  color: var(--rose-deep);
  transition: background 0.2s, transform 0.2s;
  display: inline-flex; align-items: center; gap: 7px;
}
.btn-danger:hover { background: rgba(212,114,106,0.15); transform: translateY(-1px); }

/* ── Stats grid ── */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 18px; margin-bottom: 26px;
}
.stat-card {
  padding: 30px 28px;
  border-radius: 24px;
  background: rgba(255,255,255,0.85);
  border: 1px solid rgba(212,114,106,0.12);
  box-shadow: 0 4px 24px var(--shadow);
  position: relative; overflow: hidden;
  transition: transform 0.25s, box-shadow 0.25s;
}
.stat-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px var(--shadow-lg); }
.stat-card::after {
  content: '';
  position: absolute; bottom: -30px; right: -30px;
  width: 100px; height: 100px; border-radius: 50%;
  background: radial-gradient(circle, var(--blush) 0%, transparent 70%);
}
.stat-icon {
  width: 42px; height: 42px; border-radius: 14px;
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 16px; font-size: 20px;
}
.stat-lbl {
  font-size: 11px; font-weight: 500; letter-spacing: 0.16em; text-transform: uppercase;
  color: var(--ink-light); margin-bottom: 8px;
}
.stat-val {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 44px; font-weight: 400; color: var(--ink);
  line-height: 1; letter-spacing: -0.02em;
}
.stat-val.sm { font-size: 20px; line-height: 1.3; }

/* ── Divider ── */
.divider {
  display: flex; align-items: center; gap: 14px;
  margin: 0 0 28px;
}
.div-line { flex: 1; height: 1px; background: linear-gradient(to right, var(--blush-mid), transparent); }
.div-icon { color: var(--rose); opacity: 0.6; font-size: 16px; }

/* ── Section header ── */
.sec-hdr {
  display: flex; flex-wrap: wrap; gap: 12px;
  align-items: flex-end; justify-content: space-between;
  margin-bottom: 24px;
}
.sec-title {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 28px; font-weight: 500; color: var(--ink);
}
.sec-sub {
  font-size: 13px; color: var(--ink-light); margin-top: 3px;
  font-style: italic;
}

/* ── State messages ── */
.st-msg { border-radius: 16px; padding: 16px 20px; font-size: 14px; letter-spacing: 0.02em; display: flex; align-items: center; gap: 10px; }
.st-load { background: var(--gold-light); border: 1px solid rgba(201,169,110,0.35); color: #7a5a2a; }
.st-err  { background: rgba(212,114,106,0.1); border: 1px solid rgba(212,114,106,0.3); color: var(--rose-deep); }

/* ── Empty state ── */
.empty {
  border: 1.5px dashed rgba(212,114,106,0.3);
  border-radius: 24px; padding: 60px 24px;
  text-align: center; background: rgba(249,237,232,0.3);
}
.empty-t {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 24px; font-weight: 500; color: var(--ink); margin: 16px 0 8px;
}
.empty-s { font-size: 14px; color: var(--ink-light); font-style: italic; margin-bottom: 28px; }

/* ── Table ── */
.inv-table { width: 100%; border-collapse: separate; border-spacing: 0 10px; }
.inv-table thead th {
  font-size: 10px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase;
  color: var(--ink-light); padding: 0 16px 4px; text-align: left;
}
.inv-row td {
  background: rgba(255,255,255,0.75);
  border-top: 1px solid rgba(212,114,106,0.1);
  border-bottom: 1px solid rgba(212,114,106,0.1);
  padding: 18px 16px;
  transition: background 0.2s;
}
.inv-row:hover td { background: var(--blush); }
.inv-row td:first-child {
  border-left: 1px solid rgba(212,114,106,0.1);
  border-radius: 16px 0 0 16px;
}
.inv-row td:last-child {
  border-right: 1px solid rgba(212,114,106,0.1);
  border-radius: 0 16px 16px 0;
}
.inv-t {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 16px; font-weight: 500; color: var(--ink);
}
.inv-id { font-size: 11px; color: var(--ink-light); letter-spacing: 0.06em; margin-top: 3px; }
.inv-couple { font-size: 14px; color: var(--ink-mid); }
.inv-meta { font-size: 13px; color: var(--ink-light); }

.row-acts { display: flex; flex-wrap: wrap; gap: 6px; }
.ab {
  font-size: 11px; font-weight: 500; letter-spacing: 0.08em;
  padding: 7px 13px; border-radius: 50px; border: 1px solid;
  cursor: pointer; background: transparent;
  transition: transform 0.15s, background 0.2s;
  font-family: 'DM Sans', sans-serif;
}
.ab:hover { transform: translateY(-1px); }
.ab.e   { border-color: rgba(100,140,220,0.4); color: #5070c0; }
.ab.e:hover   { background: rgba(100,140,220,0.1); }
.ab.gu  { border-color: rgba(138,172,142,0.5); color: var(--sage); }
.ab.gu:hover  { background: rgba(138,172,142,0.12); }
.ab.re  { border-color: rgba(212,114,106,0.4); color: var(--rose); }
.ab.re:hover  { background: rgba(212,114,106,0.1); }
.ab.de  { border-color: rgba(180,60,60,0.3); color: #b04040; }
.ab.de:hover  { background: rgba(180,60,60,0.08); }

/* ── Floating petals ── */
.petals { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
.petal { position: absolute; top: -30px; animation: petalFall linear infinite; }
@keyframes petalFall {
  0%   { transform: translateY(0) rotate(0deg) translateX(0); opacity: 0; }
  5%   { opacity: 0.7; }
  95%  { opacity: 0.2; }
  100% { transform: translateY(105vh) rotate(480deg) translateX(40px); opacity: 0; }
}
  

@media (max-width: 768px) {
  .db-header { padding: 28px 24px; }
  .db-heading { font-size: 36px; }
  .db-inner { padding: 20px 16px 60px; }
  .stat-val { font-size: 36px; }
}
`;

/* ── Petals ── */
function Petals() {
  const data = Array.from({ length: 14 }, (_, i) => ({
    id: i,
    left: `${(i * 7.3 + 2) % 100}%`,
    size: 8 + (i % 4) * 3,
    dur: `${10 + (i % 6) * 2.4}s`,
    delay: `${-(i * 2.1)}s`,
    color: i % 3 === 0 ? "rgba(212,114,106,0.55)" : i % 3 === 1 ? "rgba(249,220,215,0.7)" : "rgba(200,222,202,0.5)",
  }));
  return (
    <div className="petals">
      {data.map((p) => (
        <div key={p.id} className="petal" style={{ left: p.left, animationDuration: p.dur, animationDelay: p.delay }}>
          <svg width={p.size} height={p.size * 1.3} viewBox="0 0 20 26" fill="none">
            <path d="M10 1 C15 4,21 10,19 17 C17 23,3 23,1 17 C-1 10,5 4,10 1Z" fill={p.color} />
          </svg>
        </div>
      ))}
    </div>
  );
}

/* ── Floral SVG ── */
function FloralDecor({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="200" cy="200" r="140" stroke="#d4726a" strokeWidth="0.5" opacity="0.3" />
      <circle cx="200" cy="200" r="100" stroke="#d4726a" strokeWidth="0.5" opacity="0.2" />
      {[0,45,90,135,180,225,270,315].map((angle, i) => {
        const r = (angle * Math.PI) / 180;
        const cx = 200 + Math.cos(r) * 130;
        const cy = 200 + Math.sin(r) * 130;
        return (
          <g key={i} transform={`translate(${cx},${cy}) rotate(${angle + 90})`}>
            <ellipse rx="18" ry="30" fill={i % 2 === 0 ? "#d4726a" : "#8aac8e"} opacity="0.4" />
          </g>
        );
      })}
      <circle cx="200" cy="200" r="20" fill="#c9a96e" opacity="0.3" />
    </svg>
  );
}

/* ── Icon helper ── */
const Icon = ({ d }: { d: string }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

/* ─────────────────────────────────────────
   Dashboard Page
───────────────────────────────────────── */
export default function DashboardPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState("");
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) { router.push("/login"); return; }
    const user = localStorage.getItem("user");
    if (user) { const p = JSON.parse(user); setUserEmail(p.email ?? ""); }
    loadInvitations();
  }, [router]);

  const loadInvitations = async () => {
    try { setIsLoading(true); setErrorMessage(""); const data = await getInvitations(); setInvitations(data); }
    catch { setErrorMessage("Failed to load invitations."); }
    finally { setIsLoading(false); }
  };

  const handleLogout = () => { removeToken(); localStorage.removeItem("user"); router.push("/login"); };

  const handleDeleteInvitation = async (id: number) => {
    if (!window.confirm("Delete this invitation?")) return;
    try { setErrorMessage(""); await deleteInvitation(id); await loadInvitations(); }
    catch { setErrorMessage("Failed to delete invitation."); }
  };

  const stats = useMemo(() => {
    const total = invitations.length;
    const upcoming = invitations.filter(inv => new Date(inv.eventDate).getTime() >= new Date().setHours(0,0,0,0)).length;
    const locations = new Set(invitations.map(inv => inv.locationName).filter(Boolean)).size;
    const latest = invitations.length > 0 ? invitations.reduce((a, b) => new Date(a.eventDate) > new Date(b.eventDate) ? a : b) : null;
    return { total, upcoming, locations, latestTitle: latest?.title ?? "No invitation yet" };
  }, [invitations]);

  return (
    <>
      <style>{css}</style>
      <div className="db-root">
        <div className="db-bg" />
        <FloralDecor className="floral-tl" />
        <FloralDecor className="floral-br" />
        <Petals />

        <div className="db-inner">

          {/* Header */}
          <div className="card db-header fu1">
            <div style={{ position: "relative" }}>
              <div className="header-badge">
                <span>✦</span> Wedding Admin Panel <span>✦</span>
              </div>
              <h1 className="db-heading">Dashboard</h1>
              <p className="db-sub">Manage invitations, guests & responses</p>
              <div className="db-user">
                <span className="user-dot" />
                Connected as &nbsp;<b>{userEmail || "—"}</b>
              </div>
            </div>
            <div className="hdr-actions">
              <button className="btn-primary" onClick={() => router.push("/dashboard/create-invitation")}>
                <Icon d="M12 5v14M5 12h14" /> Create Invitation
              </button>
              <button className="btn-outline" onClick={loadInvitations}>
                <Icon d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /> Refresh
              </button>
              <button className="btn-ghost" onClick={handleLogout}>
                <Icon d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" /> Logout
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-grid fu2">
            {[
              { label: "Total Invitations", value: stats.total, icon: "📋", bg: "rgba(212,114,106,0.1)" },
              { label: "Upcoming Events",   value: stats.upcoming, icon: "📅", bg: "rgba(138,172,142,0.12)" },
              { label: "Locations",         value: stats.locations, icon: "📍", bg: "rgba(201,169,110,0.12)" },
              { label: "Latest Event", value: stats.latestTitle, icon: "✨", bg: "rgba(212,114,106,0.07)", sm: true },
            ].map(({ label, value, icon, bg, sm }) => (
              <div key={label} className="stat-card">
                <div className="stat-icon" style={{ background: bg, fontSize: "20px" }}>{icon}</div>
                <div className="stat-lbl">{label}</div>
                <div className={`stat-val${sm ? " sm" : ""}`}>{value}</div>
              </div>
            ))}
          </div>

          {/* Invitations */}
          <div className="card fu3" style={{ padding: "36px 40px 32px" }}>
            <div className="sec-hdr">
              <div>
                <h2 className="sec-title">All Invitations</h2>
                <p className="sec-sub">Your created wedding invitations</p>
              </div>
            </div>

            <div className="divider">
              <div className="div-line" />
              <span className="div-icon">🌸</span>
              <div className="div-line" style={{ background: "linear-gradient(to left, var(--blush-mid), transparent)" }} />
            </div>

            {isLoading && (
              <div className="st-msg st-load">
                <span>🌸</span> Loading your invitations…
              </div>
            )}
            {!isLoading && errorMessage && (
              <div className="st-msg st-err">
                <span>⚠</span> {errorMessage}
              </div>
            )}
            {!isLoading && !errorMessage && invitations.length === 0 && (
              <div className="empty">
                <div style={{ fontSize: 48 }}>💐</div>
                <p className="empty-t">No invitations yet</p>
                <p className="empty-s">Begin by creating your first wedding invitation</p>
                <button className="btn-primary" onClick={() => router.push("/dashboard/create-invitation")}>
                  <Icon d="M12 5v14M5 12h14" /> Create Invitation
                </button>
              </div>
            )}

            {!isLoading && !errorMessage && invitations.length > 0 && (
              <div style={{ overflowX: "auto" }}>
                <table className="inv-table">
                  <thead>
                    <tr>
                      {["Event", "Couple", "Date", "Time", "Location", "Actions"].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {invitations.map((inv) => (
                      <tr key={inv.id} className="inv-row">
                        <td>
                          <div className="inv-t">{inv.title}</div>
                          <div className="inv-id">ID #{inv.id}</div>
                        </td>
                        <td><div className="inv-couple">💍 {inv.brideName} & {inv.groomName}</div></td>
                        <td><div className="inv-meta">📅 {new Date(inv.eventDate).toLocaleDateString()}</div></td>
                        <td><div className="inv-meta">🕐 {inv.eventTime}</div></td>
                        <td><div className="inv-meta">📍 {inv.locationName}</div></td>
                        <td>
                          <div className="row-acts">
                            <button className="btn-icon-edit" onClick={() => router.push(`/dashboard/invitations/${inv.id}/edit`)}>✏ Edit</button>
                            <button className="ab gu" onClick={() => router.push(`/dashboard/invitations/${inv.id}/guests`)}>👥 Guests</button>
                            <button className="ab re" onClick={() => router.push(`/dashboard/invitations/${inv.id}/responses`)}>💌 Responses</button>
                            <button className="btn-icon-del" onClick={() => handleDeleteInvitation(inv.id)}>🗑 Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <p style={{ textAlign: "center", marginTop: 44, fontSize: 12, letterSpacing: "0.18em", color: "var(--ink-light)", opacity: 0.5, fontFamily: "'Cormorant Upright', serif" }}>
            ✦ &nbsp; Wedding Management Portal &nbsp; ✦
          </p>
        </div>
      </div>
    </>
  );
  
}