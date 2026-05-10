"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getResponsesByInvitation } from "@/lib/invitations";
import { InvitationResponseItem } from "@/types/response";

type FilterStatus = "All" | "Present" | "Absent" | "Pending";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Upright:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

:root {
  --blush: #f9ede8; --blush-mid: #f4d8d0;
  --rose: #d4726a; --rose-deep: #b85a52;
  --sage: #8aac8e; --sage-light: #c8deca;
  --gold: #c9a96e; --gold-light: #f0ddb8;
  --cream: #fdf8f3; --white: #ffffff;
  --ink: #2c1f1a; --ink-mid: #5c3d35; --ink-light: #9c7a72;
  --shadow: rgba(180,100,90,0.1); --shadow-lg: rgba(180,100,90,0.16);
  --emerald: #4caf7d; --amber-c: #d97706;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'DM Sans', sans-serif; }

.rsp-root {
  min-height: 100vh;
  background: var(--cream);
  font-family: 'DM Sans', sans-serif;
  color: var(--ink);
  position: relative;
  overflow-x: hidden;
}

.rsp-bg {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(ellipse 60% 55% at 5% 5%,   rgba(249,220,215,0.55) 0%, transparent 60%),
    radial-gradient(ellipse 55% 45% at 95% 10%,  rgba(200,222,202,0.35) 0%, transparent 60%),
    radial-gradient(ellipse 50% 40% at 50% 95%,  rgba(240,220,180,0.25) 0%, transparent 65%),
    var(--cream);
}

.floral-corner {
  position: fixed; z-index: 0; pointer-events: none; opacity: 0.12;
}

.rsp-inner {
  position: relative; z-index: 1;
  max-width: 1320px; margin: 0 auto;
  padding: 36px 28px 72px;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes countUp { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }

.fu1 { animation: fadeUp 0.7s 0.05s cubic-bezier(0.22,1,0.36,1) both; }
.fu2 { animation: fadeUp 0.7s 0.15s cubic-bezier(0.22,1,0.36,1) both; }
.fu3 { animation: fadeUp 0.7s 0.25s cubic-bezier(0.22,1,0.36,1) both; }

.card {
  background: rgba(255,255,255,0.9);
  border: 1px solid rgba(212,114,106,0.14);
  border-radius: 28px;
  backdrop-filter: blur(16px);
  box-shadow: 0 8px 40px var(--shadow);
}

/* ── Hero section ── */
.hero-section {
  padding: 40px 44px;
  margin-bottom: 24px;
  display: grid;
  grid-template-columns: 1.4fr 0.85fr;
  gap: 32px;
  align-items: center;
}
@media (max-width: 900px) { .hero-section { grid-template-columns: 1fr; } }

.hero-badge {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 10px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase;
  color: var(--rose-deep);
  background: rgba(212,114,106,0.1); border: 1px solid rgba(212,114,106,0.25);
  border-radius: 50px; padding: 6px 14px; margin-bottom: 14px;
}
.hero-title {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 50px; font-weight: 500; color: var(--ink);
  line-height: 1.05; letter-spacing: -0.01em;
}
.hero-sub { font-size: 14px; color: var(--ink-light); margin-top: 8px; font-weight: 300; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }

/* Progress card */
.progress-card {
  background: linear-gradient(145deg, rgba(249,237,232,0.5), rgba(255,255,255,0.8));
  border: 1px solid rgba(212,114,106,0.18);
  border-radius: 24px;
  padding: 28px;
}
.prog-lbl { font-size: 12px; font-weight: 500; color: var(--ink-light); letter-spacing: 0.08em; text-transform: uppercase; }
.prog-num {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 60px; font-weight: 400; color: var(--ink);
  line-height: 1; letter-spacing: -0.03em;
  animation: countUp 0.6s 0.4s cubic-bezier(0.22,1,0.36,1) both;
}
.prog-bar-wrap { height: 10px; background: var(--blush-mid); border-radius: 50px; overflow: hidden; margin: 16px 0; }
.prog-bar {
  height: 100%; border-radius: 50px;
  background: linear-gradient(90deg, var(--rose) 0%, var(--gold) 60%, var(--sage) 100%);
  transition: width 0.9s cubic-bezier(0.22,1,0.36,1);
}
.prog-chips { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; }
.prog-chip {
  flex: 1; min-width: 70px; padding: 10px 8px; text-align: center;
  background: rgba(255,255,255,0.7); border: 1px solid rgba(212,114,106,0.12);
  border-radius: 14px;
}
.chip-val { font-size: 18px; font-weight: 600; }
.chip-lbl { font-size: 10px; color: var(--ink-light); letter-spacing: 0.08em; text-transform: uppercase; margin-top: 2px; }

/* ── Stat cards ── */
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px; margin-bottom: 24px;
}
.stat-mini {
  background: rgba(255,255,255,0.85);
  border: 1px solid rgba(212,114,106,0.12);
  border-radius: 22px; padding: 24px 22px;
  box-shadow: 0 4px 20px var(--shadow);
  transition: transform 0.25s, box-shadow 0.25s;
}
.stat-mini:hover { transform: translateY(-3px); box-shadow: 0 10px 35px var(--shadow-lg); }
.stat-mini-lbl { font-size: 11px; color: var(--ink-light); letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 8px; }
.stat-mini-val {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 38px; font-weight: 400; color: var(--ink); line-height: 1;
}
.stat-mini-sub { font-size: 12px; color: var(--ink-light); margin-top: 4px; }

/* ── Filters & search ── */
.filter-row {
  display: flex; flex-wrap: wrap; gap: 12px;
  align-items: center; justify-content: space-between;
  margin-bottom: 24px;
}
.search-wrap { position: relative; flex: 1; min-width: 240px; max-width: 380px; }
.search-icon { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: var(--ink-light); font-size: 15px; }
.search-inp {
  width: 100%; height: 46px;
  background: rgba(255,255,255,0.9);
  border: 1px solid rgba(212,114,106,0.2);
  border-radius: 50px; padding: 0 18px 0 42px;
  font-size: 13px; color: var(--ink); outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  font-family: 'DM Sans', sans-serif;
}
.search-inp:focus { border-color: var(--rose); box-shadow: 0 0 0 4px rgba(212,114,106,0.1); }
.search-inp::placeholder { color: var(--ink-light); }

.filter-tabs { display: flex; background: var(--blush); border-radius: 50px; padding: 4px; border: 1px solid rgba(212,114,106,0.15); }
.filter-tab {
  padding: 9px 18px; border-radius: 50px;
  font-size: 12px; font-weight: 500; cursor: pointer; border: none;
  background: transparent; color: var(--ink-light);
  transition: background 0.2s, color 0.2s, transform 0.15s;
  font-family: 'DM Sans', sans-serif;
}
.filter-tab.active { background: var(--white); color: var(--ink); box-shadow: 0 2px 10px var(--shadow); }
.filter-tab:hover:not(.active) { color: var(--ink-mid); }

/* ── Table ── */
.rsp-table { width: 100%; border-collapse: separate; border-spacing: 0 10px; }
.rsp-table thead th {
  font-size: 10px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase;
  color: var(--ink-light); padding: 0 16px 6px; text-align: left;
}
.rsp-row td {
  background: rgba(255,255,255,0.72);
  border-top: 1px solid rgba(212,114,106,0.1);
  border-bottom: 1px solid rgba(212,114,106,0.1);
  padding: 16px;
  transition: background 0.2s, transform 0.2s;
}
.rsp-row:hover td { background: var(--blush); }
.rsp-row td:first-child { border-left: 1px solid rgba(212,114,106,0.1); border-radius: 16px 0 0 16px; }
.rsp-row td:last-child  { border-right: 1px solid rgba(212,114,106,0.1); border-radius: 0 16px 16px 0; }
.guest-avatar {
  width: 42px; height: 42px; border-radius: 50%;
  background: linear-gradient(135deg, var(--blush-mid), var(--gold-light));
  display: flex; align-items: center; justify-content: center;
  font-family: 'Cormorant Upright', serif; font-size: 17px; font-weight: 500; color: var(--ink-mid);
  flex-shrink: 0;
}
.guest-name { font-weight: 500; font-size: 14px; color: var(--ink); }
.guest-id   { font-size: 11px; color: var(--ink-light); margin-top: 2px; }
.cell-text  { font-size: 13px; color: var(--ink-mid); }

/* Status badges */
.badge {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 5px 12px; border-radius: 50px;
  font-size: 11px; font-weight: 500; letter-spacing: 0.06em;
  border: 1px solid;
}
.badge-present { background: rgba(76,175,125,0.1); border-color: rgba(76,175,125,0.3); color: #2d8a57; }
.badge-absent  { background: rgba(212,114,106,0.1); border-color: rgba(212,114,106,0.3); color: var(--rose-deep); }
.badge-pending { background: rgba(217,119,6,0.1);  border-color: rgba(217,119,6,0.3);  color: #b35a00; }

/* Mobile cards */
.mob-card {
  background: rgba(255,255,255,0.85);
  border: 1px solid rgba(212,114,106,0.12);
  border-radius: 22px; padding: 20px;
  box-shadow: 0 4px 20px var(--shadow);
  margin-bottom: 12px;
}
.mob-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 16px; }
.mob-info { background: rgba(249,237,232,0.4); border-radius: 14px; padding: 12px 14px; }
.mob-info-lbl { font-size: 10px; color: var(--ink-light); letter-spacing: 0.12em; text-transform: uppercase; }
.mob-info-val { font-size: 13px; font-weight: 500; color: var(--ink-mid); margin-top: 3px; }

/* States */
.st-load { background: var(--gold-light); border: 1px solid rgba(201,169,110,0.3); color: #7a5a2a; border-radius: 16px; padding: 16px 20px; font-size: 14px; display: flex; align-items: center; gap: 10px; }
.st-err  { background: rgba(212,114,106,0.08); border: 1px solid rgba(212,114,106,0.25); color: var(--rose-deep); border-radius: 16px; padding: 16px 20px; font-size: 14px; }
.st-empty { border: 1.5px dashed rgba(212,114,106,0.28); border-radius: 22px; padding: 60px 20px; text-align: center; }
.st-empty-t { font-family: 'Cormorant Upright', serif; font-size: 22px; font-weight: 500; color: var(--ink); margin: 12px 0 6px; }
.st-empty-s { font-size: 13px; color: var(--ink-light); font-style: italic; }

/* Buttons */
.btn-primary {
  font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
  padding: 12px 24px; border-radius: 50px; border: none; cursor: pointer;
  background: linear-gradient(135deg, var(--rose), var(--rose-deep));
  color: #fff; box-shadow: 0 5px 18px rgba(184,90,82,0.35);
  transition: transform 0.2s, box-shadow 0.2s; display: inline-flex; align-items: center; gap: 7px;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 26px rgba(184,90,82,0.4); }
.btn-outline {
  font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
  padding: 11px 22px; border-radius: 50px; cursor: pointer;
  background: rgba(255,255,255,0.85); border: 1px solid rgba(212,114,106,0.28);
  color: var(--ink-mid); transition: background 0.2s, transform 0.2s; display: inline-flex; align-items: center; gap: 7px;
}
.btn-outline:hover { background: var(--blush); transform: translateY(-1px); }

@keyframes spin { to { transform: rotate(360deg); } }
.spinner { width: 16px; height: 16px; border: 2px solid rgba(201,169,110,0.3); border-top-color: var(--gold); border-radius: 50%; animation: spin 0.7s linear infinite; }

@media (max-width: 768px) {
  .hero-title { font-size: 36px; }
  .hero-section { padding: 28px 24px; }
  .rsp-inner { padding: 20px 16px 60px; }
}
`;

export default function InvitationResponsesPage() {
  const params = useParams();
  const router = useRouter();
  const invitationId = Number(params.id);

  const [responses, setResponses] = useState<InvitationResponseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("All");

  useEffect(() => { if (!invitationId) return; loadResponses(); }, [invitationId]);

  const loadResponses = async () => {
    try {
      setIsLoading(true); setErrorMessage("");
      const data = await getResponsesByInvitation(invitationId);
      setResponses(data);
    } catch { setErrorMessage("Failed to load responses."); }
    finally { setIsLoading(false); }
  };

  const stats = useMemo(() => {
    const total = responses.length;
    const present = responses.filter(r => r.status === "Present").length;
    const absent  = responses.filter(r => r.status === "Absent").length;
    const pending = responses.filter(r => r.status === "Pending").length;
    const totalGuestsComing = responses.filter(r => r.status === "Present").reduce((s, r) => s + (r.guestCount || 0), 0);
    const responseRate = total > 0 ? Math.round(((present + absent) / total) * 100) : 0;
    return { total, present, absent, pending, totalGuestsComing, responseRate };
  }, [responses]);

  const filteredResponses = useMemo(() => responses.filter(item => {
    const matchesStatus = activeFilter === "All" || item.status === activeFilter;
    const s = searchTerm.toLowerCase();
    const matchesSearch = item.fullName?.toLowerCase().includes(s) || item.email?.toLowerCase().includes(s) || item.phone?.toLowerCase().includes(s);
    return matchesStatus && matchesSearch;
  }), [responses, activeFilter, searchTerm]);

  const badgeClass = (status: string) =>
    status === "Present" ? "badge badge-present" : status === "Absent" ? "badge badge-absent" : "badge badge-pending";

  const formatDate = (value?: string | null) => {
    if (!value) return "—";
    return new Date(value).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <>
      <style>{css}</style>
      <div className="rsp-root">
        <div className="rsp-bg" />

        <main className="rsp-inner">

          {/* Hero */}
          <section className="card hero-section fu1">
            <div>
              <div className="hero-badge">✦ Wedding RSVP Manager ✦</div>
              <h1 className="hero-title">Invitation Responses</h1>
              <p className="hero-sub">Guest attendance & RSVP status for invitation #{invitationId}</p>
              <div className="hero-actions">
                <button className="btn-outline" onClick={loadResponses}>🔄 Refresh</button>
                <button className="btn-primary" onClick={() => router.push("/dashboard")}>← Dashboard</button>
              </div>
            </div>

            <div className="progress-card">
              <p className="prog-lbl">RSVP Completion</p>
              <p className="prog-num">{stats.responseRate}%</p>
              <p style={{ fontSize: 12, color: "var(--ink-light)", marginTop: 4 }}>guests who replied</p>
              <div className="prog-bar-wrap">
                <div className="prog-bar" style={{ width: `${stats.responseRate}%` }} />
              </div>
              <div className="prog-chips">
                <div className="prog-chip">
                  <div className="chip-val" style={{ color: "#2d8a57" }}>{stats.present}</div>
                  <div className="chip-lbl">Present</div>
                </div>
                <div className="prog-chip">
                  <div className="chip-val" style={{ color: "var(--rose-deep)" }}>{stats.absent}</div>
                  <div className="chip-lbl">Absent</div>
                </div>
                <div className="prog-chip">
                  <div className="chip-val" style={{ color: "#b35a00" }}>{stats.pending}</div>
                  <div className="chip-lbl">Pending</div>
                </div>
                <div className="prog-chip">
                  <div className="chip-val" style={{ color: "var(--ink)" }}>{stats.totalGuestsComing}</div>
                  <div className="chip-lbl">Coming</div>
                </div>
              </div>
            </div>
          </section>

          {/* Stat cards */}
          <section className="stats-row fu2">
            {[
              { title: "Total Invitees", value: stats.total, sub: "All guests linked", icon: "👥" },
              { title: "Confirmed Present", value: stats.present, sub: "Accepted invitation", icon: "✅" },
              { title: "Pending Replies", value: stats.pending, sub: "Waiting for answer", icon: "⏳" },
              { title: "Total Coming", value: stats.totalGuestsComing, sub: "Including companions", icon: "🎉" },
            ].map(({ title, value, sub, icon }) => (
              <div key={title} className="stat-mini">
                <div className="stat-mini-lbl">{icon} {title}</div>
                <div className="stat-mini-val">{value}</div>
                <div className="stat-mini-sub">{sub}</div>
              </div>
            ))}
          </section>

          {/* Guest list */}
          <section className="card fu3" style={{ padding: "32px 36px" }}>
            <div style={{ marginBottom: 24 }}>
              <p style={{ fontSize: 10, fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--rose)", marginBottom: 4 }}>Guest List</p>
              <h2 style={{ fontFamily: "'Cormorant Upright', serif", fontSize: 26, fontWeight: 500, color: "var(--ink)" }}>RSVP Details</h2>
            </div>

            <div className="filter-row">
              <div className="search-wrap">
                <span className="search-icon">🔍</span>
                <input
                  className="search-inp"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search guest, email or phone…"
                />
              </div>
              <div className="filter-tabs">
                {(["All", "Present", "Absent", "Pending"] as FilterStatus[]).map(status => (
                  <button
                    key={status}
                    onClick={() => setActiveFilter(status)}
                    className={`filter-tab${activeFilter === status ? " active" : ""}`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {isLoading && (
              <div className="st-load">
                <div className="spinner" /> Loading responses…
              </div>
            )}
            {errorMessage && <div className="st-err">⚠ {errorMessage}</div>}
            {!isLoading && !errorMessage && filteredResponses.length === 0 && (
              <div className="st-empty">
                <div style={{ fontSize: 40 }}>🌸</div>
                <p className="st-empty-t">No responses found</p>
                <p className="st-empty-s">Try adjusting your filter or search term</p>
              </div>
            )}

            {!isLoading && !errorMessage && filteredResponses.length > 0 && (
              <>
                {/* Desktop table */}
                <div style={{ display: "none" }} className="xl-only">
                  <table className="rsp-table">
                    <thead>
                      <tr>
                        <th>Guest</th><th>Email</th><th>Phone</th>
                        <th>Status</th><th>Count</th><th>Note</th><th>Responded At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredResponses.map(item => (
                        <tr key={item.guestId} className="rsp-row">
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              <div className="guest-avatar">{item.fullName?.charAt(0)?.toUpperCase() || "G"}</div>
                              <div>
                                <div className="guest-name">{item.fullName}</div>
                                <div className="guest-id">ID #{item.guestId}</div>
                              </div>
                            </div>
                          </td>
                          <td><span className="cell-text">{item.email}</span></td>
                          <td><span className="cell-text">{item.phone || "—"}</span></td>
                          <td><span className={badgeClass(item.status)}>{item.status}</span></td>
                          <td><span style={{ fontWeight: 600, fontSize: 14, color: "var(--ink)" }}>{item.guestCount || 0}</span></td>
                          <td><span className="cell-text" style={{ maxWidth: 160, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.note || "—"}</span></td>
                          <td><span className="cell-text">{formatDate(item.respondedAt)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Cards (all sizes, table is hidden by default – swap display logic in production) */}
                <div>
                  {filteredResponses.map(item => (
                    <div key={item.guestId} className="mob-card">
                      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div className="guest-avatar">{item.fullName?.charAt(0)?.toUpperCase() || "G"}</div>
                          <div>
                            <div className="guest-name">{item.fullName}</div>
                            <div className="guest-id">{item.email}</div>
                          </div>
                        </div>
                        <span className={badgeClass(item.status)}>{item.status}</span>
                      </div>
                      <div className="mob-info-grid">
                        <div className="mob-info"><div className="mob-info-lbl">Phone</div><div className="mob-info-val">{item.phone || "—"}</div></div>
                        <div className="mob-info"><div className="mob-info-lbl">Guest count</div><div className="mob-info-val">{item.guestCount || 0}</div></div>
                        <div className="mob-info"><div className="mob-info-lbl">Responded at</div><div className="mob-info-val">{formatDate(item.respondedAt)}</div></div>
                        <div className="mob-info"><div className="mob-info-lbl">Note</div><div className="mob-info-val">{item.note || "—"}</div></div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </main>
      </div>
    </>
  );
}