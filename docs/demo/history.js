// Practice history kept in this browser (localStorage "ra_logs"), and the numbers the debrief graph and the dashboard show.
// Pure functions: the storage is passed in, so tests use a stub. Nothing here goes to the server.
import { RUBRIC } from "./rubric.js";

export const LOG_KEY = "ra_logs";
export const MAX_LOGS = 50;

// One plain label for a percentage score, shown at the top of the debrief.
export function scoreBand(score) {
  const s = Number.isFinite(score) ? score : 0;
  if (s >= 80) return "Strong mediation";
  if (s >= 60) return "Solid session";
  if (s >= 40) return "Getting there";
  return "Early practice";
}

// Met and total per rubric group (Setting the stage, Hearing both sides, ...), from the combined grader answers.
export function groupTotals(combined, rubric = RUBRIC) {
  const groups = [...new Set(rubric.map(q => q.group))];
  return groups.map(group => {
    const qs = rubric.filter(q => q.group === group);
    const met = qs.filter(q => (combined.find(c => c.id === q.id) || {}).met).length;
    return { group, met, total: qs.length };
  });
}

// What is saved with a session once it is graded: small, no quotes.
export function resultFor(combined, score, summary, rubric = RUBRIC) {
  return {
    met: score.met, total: score.total, score: score.score,
    groups: groupTotals(combined, rubric),
    missed: combined.filter(c => !c.met).map(c => c.id),
    did: summary && summary.did ? summary.did : [],
    improve: summary && summary.improve ? summary.improve : [],
  };
}

export function readLogs(storage) {
  try {
    const v = JSON.parse(storage.getItem(LOG_KEY) || "[]");
    return Array.isArray(v) ? v.filter(x => x && typeof x === "object") : [];
  } catch (e) { return []; }
}
export function writeLogs(storage, logs) {
  try { storage.setItem(LOG_KEY, JSON.stringify(logs.slice(-MAX_LOGS))); return true; } catch (e) { return false; }
}
// Add a finished conversation. The id is the timestamp, which is unique enough for one person's browser.
export function addLog(logs, entry) {
  return [...logs, { ...entry, id: entry.id || entry.timestamp }].slice(-MAX_LOGS);
}
export function attachResult(logs, id, result) {
  return logs.map(l => ((l.id || l.timestamp) === id ? { ...l, result } : l));
}
export function removeLog(logs, id) {
  return logs.filter(l => (l.id || l.timestamp) !== id);
}

// The dashboard numbers. Only sessions that were graded count toward scores.
export function summarize(logs, rubric = RUBRIC) {
  const scored = logs.filter(l => l.result && Number.isFinite(l.result.score));
  const scores = scored.map(l => l.result.score);
  const avg = xs => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);
  const latest = scored.length ? scored[scored.length - 1] : null;
  const previous = scored.length > 1 ? scored[scored.length - 2] : null;
  const groups = [...new Set(rubric.map(q => q.group))].map(group => {
    const rows = scored.map(l => (l.result.groups || []).find(g => g.group === group)).filter(Boolean);
    const met = rows.reduce((a, g) => a + g.met, 0), total = rows.reduce((a, g) => a + g.total, 0);
    return { group, pct: total ? Math.round((met / total) * 100) : null };
  });
  const missCount = {};
  for (const l of scored) for (const id of l.result.missed || []) missCount[id] = (missCount[id] || 0) + 1;
  const missed = Object.entries(missCount)
    .map(([id, count]) => ({ id: Number(id), count, short: (rubric.find(q => q.id === Number(id)) || {}).short || `Question ${id}` }))
    .sort((a, b) => b.count - a.count || a.id - b.id).slice(0, 5);
  return {
    sessions: logs.length, scored: scored.length,
    average: avg(scores), best: scores.length ? Math.max(...scores) : null,
    latest: latest ? latest.result.score : null,
    change: latest && previous ? latest.result.score - previous.result.score : null,
    groups, missed,
  };
}

// The points of the score-over-time line in an SVG of the given size. One point is drawn as a dot at the middle.
export function trendPoints(scores, width = 520, height = 140, pad = 16) {
  const n = scores.length;
  return scores.map((s, i) => ({
    x: n === 1 ? width / 2 : pad + (i * (width - 2 * pad)) / (n - 1),
    y: pad + ((100 - Math.max(0, Math.min(100, s))) * (height - 2 * pad)) / 100,
    score: s,
  }));
}

// How the residents felt at the end, for the debrief. A plan can be reached whatever the trust level, so this is where lack of trust
// shows up. moods: { alex: { level, label }, jordan: { level, label } } from sidebarSignals. resolved: a plan was accepted by both.
export const TRUSTED = 1; // same as TRUST_EARNED in logic.js: below this a resident is still guarded
export function trustSummary(moods, resolved) {
  const names = { alex: "Alex", jordan: "Jordan" };
  const rows = ["alex", "jordan"].map(r => ({ who: names[r], level: moods[r].level, label: moods[r].label, guarded: moods[r].level < TRUSTED }));
  const guarded = rows.filter(r => r.guarded).map(r => r.who);
  const both = guarded.length === 2 ? "Alex and Jordan" : guarded[0];
  let note;
  if (resolved && guarded.length) note = `A plan was reached, but ${both} ${guarded.length === 2 ? "were" : "was"} still guarded when agreeing, so it may not hold. Next time, reflect what ${guarded.length === 2 ? "each says" : both + " says"} and name the feeling before you propose.`;
  else if (resolved) note = "A plan was reached, and both residents felt heard enough to accept it.";
  else if (guarded.length) note = `No plan was reached. ${both} stayed guarded. Reflect what ${guarded.length === 2 ? "each says" : both + " says"}, and name the feeling, before you offer solutions.`;
  else note = "No plan was reached, although both residents were open. Ask what each could live with, then settle who does what, and when.";
  return { rows, note, guarded: guarded.length };
}
