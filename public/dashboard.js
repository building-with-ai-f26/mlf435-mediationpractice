// The dashboard: past sessions, score trend, strongest and weakest areas, and the feedback and conversation of each session.
// Everything comes from this browser's own history (history.js). Nothing is sent anywhere.
import { readLogs, writeLogs, removeLog, summarize, trendPoints } from "./history.js";
import { topicLabel, difficultyLabel } from "./config.js";

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const when = iso => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) + ", " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); };
const topic = t => (t ? topicLabel(t) : "Session");
const level = d => (d ? difficultyLabel(d) : "");

function trendChart(scored) {
  const W = 520, H = 140;
  const pts = trendPoints(scored.map(l => l.result.score), W, H, 16);
  const line = pts.length > 1 ? `<polyline fill="none" stroke="var(--navy)" stroke-width="2.5" points="${pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}"/>` : "";
  const dots = pts.map((p, i) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--navy)"><title>${esc(when(scored[i].timestamp))}: ${scored[i].result.met} of ${scored[i].result.total}</title></circle>`).join("");
  const grid = [0, 50, 100].map(v => { const y = 16 + ((100 - v) * (H - 32)) / 100; return `<line x1="16" x2="${W - 16}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${W - 14}" y="${y - 3}" font-size="10" text-anchor="end" fill="var(--muted)">${v}%</text>`; }).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="trend" role="img" aria-label="Score for each session, oldest to newest">${grid}${line}${dots}</svg>`;
}

function sessionRow(l) {
  const r = l.result;
  const score = r ? `<span class="srow-score">${r.met} of ${r.total}</span>` : `<span class="srow-score none">not graded</span>`;
  const list = xs => (xs && xs.length ? `<ul class="strength-list">${xs.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "<p>None.</p>");
  const lines = (l.transcript || []).map(h => `<li class="convo-line ${h.sender === "Alex" ? "alex" : h.sender === "Jordan" ? "jordan" : "ra"}"><span class="convo-who">${esc(h.sender === "Alex" || h.sender === "Jordan" ? h.sender : "You")}</span> ${esc(h.text)}</li>`).join("");
  return `<details class="srow">
    <summary><span class="srow-main"><strong>${esc(topic(l.topic))}</strong> <span class="srow-meta">${esc(level(l.difficulty))} &middot; ${esc(when(l.timestamp))}</span></span>${score}</summary>
    <div class="srow-body">
      ${r ? `<div class="section-block strengths"><h3>What you did well</h3>${list(r.did)}</div><div class="section-block improve"><h3>What to improve</h3>${list(r.improve)}</div>` : "<p>This session was not graded, so there is no feedback to show.</p>"}
      <details class="conversation"><summary>The conversation (${(l.transcript || []).length} messages)</summary><ul class="convo-list">${lines}</ul></details>
      <button class="btn btn-small del-btn" type="button" data-id="${esc(l.id || l.timestamp)}">Delete this session</button>
    </div></details>`;
}

function render() {
  const logs = readLogs(localStorage);
  const root = $("dash");
  $("clear-btn").hidden = logs.length === 0;
  if (!logs.length) { root.innerHTML = '<div class="section-block"><h3>No sessions yet</h3><p>Finish a practice session and its feedback shows up here.</p></div>'; return; }
  const s = summarize(logs);
  const scored = logs.filter(l => l.result && Number.isFinite(l.result.score));
  const change = s.change === null ? "" : `<span class="tile-sub ${s.change > 0 ? "up" : s.change < 0 ? "down" : ""}">${s.change > 0 ? "+" : ""}${s.change} points since the last one</span>`;
  const tile = (n, label, sub = "") => `<div class="tile"><div class="tile-n">${n}</div><div class="tile-l">${label}</div>${sub}</div>`;
  let html = `<div class="tiles">${tile(s.sessions, "Sessions")}${tile(s.average === null ? "-" : s.average + "%", "Average score")}${tile(s.best === null ? "-" : s.best + "%", "Best score")}${tile(s.latest === null ? "-" : s.latest + "%", "Latest score", change)}</div>`;
  if (scored.length) {
    html += `<div class="section-block"><h3>Score over time</h3>${trendChart(scored)}</div>`;
    html += `<div class="section-block group-chart"><h3>Your areas, averaged over ${scored.length} graded session${scored.length === 1 ? "" : "s"}</h3><ul class="gbars">${s.groups.map(g => `<li><span class="gname">${esc(g.group)}</span><span class="gtrack" aria-hidden="true"><i style="width:${g.pct || 0}%"></i></span><span class="gval">${g.pct === null ? "-" : g.pct + "%"}</span></li>`).join("")}</ul></div>`;
    if (s.missed.length) html += `<div class="section-block improve"><h3>Most often missed</h3><ul class="strength-list">${s.missed.map(m => `<li>${esc(m.short)} (${m.count} of ${scored.length})</li>`).join("")}</ul></div>`;
  }
  html += `<div class="section-block"><h3>Past sessions, newest first</h3>${[...logs].reverse().map(sessionRow).join("")}</div>`;
  root.innerHTML = html;
}

$("dash").addEventListener("click", ev => {
  const b = ev.target.closest(".del-btn");
  if (b && confirm("Delete this session from your history?")) { writeLogs(localStorage, removeLog(readLogs(localStorage), b.dataset.id)); render(); }
});
$("clear-btn").addEventListener("click", () => { if (confirm("Delete all of your saved sessions from this browser?")) { writeLogs(localStorage, []); render(); } });
render();
