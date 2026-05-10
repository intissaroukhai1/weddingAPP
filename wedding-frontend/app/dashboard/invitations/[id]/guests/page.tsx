"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { addGuest, deleteGuest, getGuestsByInvitation } from "@/lib/invitations";
import { Guest } from "@/types/guest";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Upright:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

:root {
  --blush: #f9ede8; --blush-mid: #f4d8d0;
  --rose: #d4726a; --rose-deep: #b85a52;
  --sage: #8aac8e; --sage-light: #e4f0e5;
  --gold: #c9a96e; --gold-light: #f0ddb8;
  --cream: #fdf8f3; --white: #ffffff;
  --ink: #2c1f1a; --ink-mid: #5c3d35; --ink-light: #9c7a72;
  --shadow: rgba(180,100,90,0.1); --shadow-lg: rgba(180,100,90,0.16);
  --blue: #6090d8; --blue-light: #e8f0fc;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

.mg-root {
  min-height: 100vh;
  background: var(--cream);
  font-family: 'DM Sans', sans-serif;
  color: var(--ink);
  position: relative; overflow-x: hidden;
}

.mg-bg {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(ellipse 65% 55% at 0% 0%,   rgba(249,220,215,0.5) 0%, transparent 60%),
    radial-gradient(ellipse 55% 45% at 100% 0%,  rgba(200,222,202,0.35) 0%, transparent 60%),
    radial-gradient(ellipse 45% 35% at 50% 100%, rgba(240,220,180,0.25) 0%, transparent 65%),
    var(--cream);
}
.btn-sm-copy {
  font-size: 11px; font-weight: 500; padding: 8px 14px; border-radius: 50px;
  cursor: pointer; border: 1px solid rgba(138,172,142,0.45); color: #3a7a50;
  background: var(--sage-light); transition: transform 0.15s, background 0.2s;
  font-family: 'DM Sans', sans-serif;
}
.btn-sm-copy:hover { transform: translateY(-1px); background: rgba(138,172,142,0.22); }
.mg-inner {
  position: relative; z-index: 1;
  max-width: 1200px; margin: 0 auto;
  padding: 36px 28px 72px;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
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

/* ── Page header ── */
.pg-header {
  display: flex; flex-wrap: wrap; gap: 20px;
  align-items: center; justify-content: space-between;
  margin-bottom: 28px;
}
.pg-badge {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 10px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase;
  color: var(--rose-deep);
  background: rgba(212,114,106,0.1); border: 1px solid rgba(212,114,106,0.25);
  border-radius: 50px; padding: 5px 12px; margin-bottom: 12px;
}
.pg-title {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 44px; font-weight: 500; color: var(--ink); line-height: 1.05;
}
.pg-sub { font-size: 13px; color: var(--ink-light); margin-top: 6px; }

/* ── Alert messages ── */
.alert {
  border-radius: 16px; padding: 14px 18px; font-size: 13px;
  display: flex; align-items: center; gap: 10px;
  margin-bottom: 20px;
}
.alert-err  { background: rgba(212,114,106,0.1); border: 1px solid rgba(212,114,106,0.3); color: var(--rose-deep); }
.alert-succ { background: var(--sage-light); border: 1px solid rgba(138,172,142,0.4); color: #3a7a50; }

/* ── Form card ── */
.form-card { padding: 36px 40px; margin-bottom: 24px; }
.form-title {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 28px; font-weight: 500; color: var(--ink); margin-bottom: 28px;
  display: flex; align-items: center; gap: 10px;
}

.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
@media (max-width: 640px) { .form-grid { grid-template-columns: 1fr; } }
.form-full { grid-column: 1 / -1; }

.field-label {
  display: block; font-size: 12px; font-weight: 500;
  color: var(--ink-mid); letter-spacing: 0.06em; text-transform: uppercase;
  margin-bottom: 8px;
}
.field-input, .field-textarea {
  width: 100%;
  background: rgba(253,248,243,0.8);
  border: 1.5px solid rgba(212,114,106,0.18);
  border-radius: 16px; padding: 14px 18px;
  font-size: 14px; color: var(--ink); outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  font-family: 'DM Sans', sans-serif;
}
.field-input:focus, .field-textarea:focus {
  border-color: var(--rose);
  box-shadow: 0 0 0 4px rgba(212,114,106,0.1);
  background: var(--white);
}
.field-input::placeholder, .field-textarea::placeholder { color: var(--ink-light); }

/* ── Buttons ── */
.btn-primary {
  font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500;
  padding: 14px 28px; border-radius: 50px; border: none; cursor: pointer;
  background: linear-gradient(135deg, var(--rose), var(--rose-deep));
  color: #fff; box-shadow: 0 6px 22px rgba(184,90,82,0.35);
  transition: transform 0.2s, box-shadow 0.2s; display: inline-flex; align-items: center; gap: 8px;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(184,90,82,0.42); }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

.btn-outline {
  font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
  padding: 12px 22px; border-radius: 50px; cursor: pointer;
  background: rgba(255,255,255,0.85); border: 1px solid rgba(212,114,106,0.3);
  color: var(--ink-mid); transition: background 0.2s, transform 0.2s; display: inline-flex; align-items: center; gap: 7px;
}
.btn-outline:hover { background: var(--blush); transform: translateY(-1px); }

.btn-sm-edit {
  font-size: 11px; font-weight: 500; padding: 8px 14px; border-radius: 50px;
  cursor: pointer; border: 1px solid rgba(96,144,216,0.35); color: var(--blue);
  background: var(--blue-light); transition: transform 0.15s, background 0.2s;
  font-family: 'DM Sans', sans-serif;
}
.btn-sm-edit:hover { transform: translateY(-1px); background: rgba(96,144,216,0.15); }

.btn-sm-del {
  font-size: 11px; font-weight: 500; padding: 8px 14px; border-radius: 50px;
  cursor: pointer; border: 1px solid rgba(212,114,106,0.35); color: var(--rose-deep);
  background: rgba(212,114,106,0.08); transition: transform 0.15s, background 0.2s;
  font-family: 'DM Sans', sans-serif;
}
.btn-sm-del:hover { transform: translateY(-1px); background: rgba(212,114,106,0.15); }

/* ── Guest list card ── */
.list-card { padding: 36px 40px; }
.list-title {
  font-family: 'Cormorant Upright', Georgia, serif;
  font-size: 28px; font-weight: 500; color: var(--ink); margin-bottom: 24px;
  display: flex; align-items: center; gap: 10px;
}

.divider { display: flex; align-items: center; gap: 14px; margin-bottom: 24px; }
.div-line { flex: 1; height: 1px; background: linear-gradient(to right, var(--blush-mid), transparent); }
.div-r     { flex: 1; height: 1px; background: linear-gradient(to left, var(--blush-mid), transparent); }

/* ── Guest table ── */
.g-table { width: 100%; border-collapse: separate; border-spacing: 0 10px; }
.g-table thead th {
  font-size: 10px; font-weight: 500; letter-spacing: 0.18em; text-transform: uppercase;
  color: var(--ink-light); padding: 0 16px 4px; text-align: left;
}
.g-row td {
  background: rgba(253,248,243,0.6);
  border-top: 1px solid rgba(212,114,106,0.1);
  border-bottom: 1px solid rgba(212,114,106,0.1);
  padding: 16px;
  transition: background 0.2s;
}
.g-row:hover td { background: var(--blush); }
.g-row td:first-child { border-left: 1px solid rgba(212,114,106,0.1); border-radius: 16px 0 0 16px; }
.g-row td:last-child  { border-right: 1px solid rgba(212,114,106,0.1); border-radius: 0 16px 16px 0; }

.g-avatar {
  width: 40px; height: 40px; border-radius: 50%;
  background: linear-gradient(135deg, var(--blush-mid), var(--gold-light));
  display: flex; align-items: center; justify-content: center;
  font-family: 'Cormorant Upright', serif; font-size: 16px; font-weight: 500;
  color: var(--ink-mid); flex-shrink: 0;
}
.g-name { font-weight: 500; font-size: 14px; color: var(--ink); }
.g-cell { font-size: 13px; color: var(--ink-mid); }
.g-token {
  font-size: 11px; color: var(--ink-light); font-family: monospace;
  max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block;
  background: rgba(249,237,232,0.6); padding: 4px 8px; border-radius: 6px;
}

.status-pill {
  display: inline-block; padding: 4px 12px; border-radius: 50px;
  font-size: 11px; font-weight: 500; letter-spacing: 0.06em;
  border: 1px solid rgba(212,114,106,0.2);
  background: rgba(212,114,106,0.08); color: var(--ink-mid);
}

.st-loading { color: var(--ink-light); font-style: italic; font-size: 14px; padding: 16px 0; display: flex; align-items: center; gap: 10px; }
.st-empty { color: var(--ink-light); font-style: italic; font-size: 14px; padding: 24px 0; text-align: center; }

@keyframes spin { to { transform: rotate(360deg); } }
.spinner { width: 14px; height: 14px; border: 2px solid rgba(212,114,106,0.2); border-top-color: var(--rose); border-radius: 50%; animation: spin 0.7s linear infinite; }

@media (max-width: 768px) {
  .pg-title { font-size: 34px; }
  .form-card, .list-card { padding: 24px 22px; }
  .mg-inner { padding: 20px 16px 60px; }
}
`;

export default function ManageGuestsPage() {
  const params = useParams();
  const router = useRouter();
  const invitationId = Number(params.id);

  const [guests, setGuests] = useState<Guest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", guestCount: 1, note: "" });

  useEffect(() => { if (!invitationId) return; loadGuests(); }, [invitationId]);

  const loadGuests = async () => {
    try { setIsLoading(true); setErrorMessage(""); const data = await getGuestsByInvitation(invitationId); setGuests(data); }
    catch { setErrorMessage("Failed to load guests."); }
    finally { setIsLoading(false); }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: name === "guestCount" ? Number(value) : value }));
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(""); setSuccessMessage("");
    if (!form.fullName || !form.email) { setErrorMessage("Full name and email are required."); return; }
    try {
      setIsSubmitting(true);
      await addGuest(invitationId, form);
      setSuccessMessage("Guest added successfully! 🎉You can now copy the invitation link.");
      setForm({ fullName: "", email: "", phone: "", guestCount: 1, note: "" });
      await loadGuests();
    } catch { setErrorMessage("Failed to add guest."); }
    finally { setIsSubmitting(false); }
  };

  const handleDeleteGuest = async (guestId: number) => {
    if (!window.confirm("Delete this guest?")) return;
    try {
      setErrorMessage(""); setSuccessMessage("");
      await deleteGuest(invitationId, guestId);
      setSuccessMessage("Guest removed successfully.");
      await loadGuests();
    } catch { setErrorMessage("Failed to delete guest."); }
  };
  const handleCopyInviteLink = async (guestToken: string) => {
  if (!guestToken) {
    setErrorMessage("This guest does not have an invitation token.");
    return;
  }

const publicSiteUrl =
  process.env.NEXT_PUBLIC_PUBLIC_SITE_URL || window.location.origin;

const inviteLink = `${publicSiteUrl.replace(/\/$/, "")}/invite/${guestToken}`;
  try {
    await navigator.clipboard.writeText(inviteLink);
    setErrorMessage("");
    setSuccessMessage("Invitation link copied! You can send it on Facebook Messenger.");
  } catch {
    setErrorMessage("Failed to copy invitation link.");
  }
};

  return (
    <>
      <style>{css}</style>
      <div className="mg-root">
        <div className="mg-bg" />

        <div className="mg-inner">

          {/* Page header */}
          <div className="pg-header fu1">
            <div>
              <div className="pg-badge">✦ Wedding Admin</div>
              <h1 className="pg-title">Manage Guests</h1>
              <p className="pg-sub">Invitation #{invitationId} · Add or remove attendees</p>
            </div>
            <button className="btn-outline" onClick={() => router.push("/dashboard")}>
              ← Back to Dashboard
            </button>
          </div>

          {errorMessage && <div className="alert alert-err">⚠ {errorMessage}</div>}
          {successMessage && <div className="alert alert-succ">✓ {successMessage}</div>}

          {/* Add guest form */}
          <div className="card form-card fu2">
            <h2 className="form-title">💐 Add New Guest</h2>
            <form onSubmit={handleAddGuest}>
              <div className="form-grid">
                <div>
                  <label className="field-label">Full Name *</label>
                  <input name="fullName" value={form.fullName} onChange={handleChange} className="field-input" placeholder="e.g. Sophie Martin" />
                </div>
                <div>
                  <label className="field-label">Email *</label>
                  <input name="email" value={form.email} onChange={handleChange} className="field-input" placeholder="guest@email.com" />
                </div>
                <div>
                  <label className="field-label">Phone</label>
                  <input name="phone" value={form.phone} onChange={handleChange} className="field-input" placeholder="+33 6 00 00 00 00" />
                </div>
                <div>
                  <label className="field-label">Guest Count</label>
                  <input type="number" min="1" name="guestCount" value={form.guestCount} onChange={handleChange} className="field-input" />
                </div>
                <div className="form-full">
                  <label className="field-label">Note</label>
                  <textarea name="note" value={form.note} onChange={handleChange} rows={3} className="field-textarea" placeholder="Dietary requirements, special notes…" />
                </div>
                <div className="form-full">
                  <button type="submit" disabled={isSubmitting} className="btn-primary">
                    {isSubmitting ? <><span className="spinner" /> Adding…</> : <>+ Add Guest</>}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Guest list */}
          <div className="card list-card fu3">
            <h2 className="list-title">👥 Guest List {guests.length > 0 && <span style={{ fontSize: 16, background: "rgba(212,114,106,0.1)", borderRadius: "50px", padding: "3px 10px", color: "var(--rose-deep)", fontFamily: "'DM Sans', sans-serif" }}>{guests.length}</span>}</h2>

            <div className="divider">
              <div className="div-line" />
              <span style={{ fontSize: 15, opacity: 0.5 }}>🌸</span>
              <div className="div-r" />
            </div>

            {isLoading && <div className="st-loading"><span className="spinner" /> Loading guests…</div>}

            {!isLoading && guests.length === 0 && (
              <div className="st-empty">
                <div style={{ fontSize: 36, marginBottom: 8 }}>🌿</div>
                No guests yet. Start by adding your first guest above.
              </div>
            )}

            {!isLoading && guests.length > 0 && (
              <div style={{ overflowX: "auto" }}>
                <table className="g-table">
                  <thead>
                    <tr>
                      <th>Guest</th><th>Email</th><th>Phone</th>
                      <th>Status</th><th>Count</th><th>Token</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guests.map(guest => (
                      <tr key={guest.id} className="g-row">
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                            <div className="g-avatar">{guest.fullName?.charAt(0)?.toUpperCase() || "G"}</div>
                            <div className="g-name">{guest.fullName}</div>
                          </div>
                        </td>
                        <td><span className="g-cell">{guest.email}</span></td>
                        <td><span className="g-cell">{guest.phone || "—"}</span></td>
                        <td><span className="status-pill">{guest.status}</span></td>
                        <td><span style={{ fontWeight: 600, fontSize: 14, color: "var(--ink)" }}>{guest.guestCount}</span></td>
                        <td><span className="g-token">{guest.token}</span></td>
                        <td>
  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
    <button
      type="button"
      className="btn-sm-copy"
      onClick={() => handleCopyInviteLink(guest.token)}
    >
      Copier lien
    </button>

    <a
      className="btn-sm-edit"
      href={`/invite/${guest.token}`}
      target="_blank"
      rel="noopener noreferrer"
      style={{ textDecoration: "none" }}
    >
      Ouvrir
    </a>

    <button
      type="button"
      className="btn-sm-edit"
      onClick={() => router.push(`/dashboard/invitations/${invitationId}/guests/${guest.id}/edit`)}
    >
      Edit
    </button>

    <button
      type="button"
      className="btn-sm-del"
      onClick={() => handleDeleteGuest(guest.id)}
    >
      Delete
    </button>
  </div>
</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}