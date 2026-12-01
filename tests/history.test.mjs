import test from "node:test";
import assert from "node:assert/strict";
import { RUBRIC } from "../public/rubric.js";
import { scoreBand, groupTotals, resultFor, readLogs, writeLogs, addLog, attachResult, removeLog, summarize, trendPoints, MAX_LOGS } from "../public/history.js";

const stub = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } }; };
const combined = (metIds) => RUBRIC.map(q => ({ id: q.id, met: metIds.includes(q.id), votes: 3 }));

test("scoreBand has four plain labels", () => {
  assert.deepEqual([90, 65, 45, 10, NaN].map(scoreBand), ["Strong mediation", "Solid session", "Getting there", "Early practice", "Early practice"]);
});

test("groupTotals counts met questions per group, and the totals add up to 15", () => {
  const g = groupTotals(combined([1, 2, 3]));
  assert.equal(g.reduce((a, x) => a + x.total, 0), 15);
  assert.deepEqual(g[0], { group: "Setting the stage", met: 2, total: 2 });
  assert.equal(g[1].met, 1);
});

test("history storage survives bad data and keeps only the newest sessions", () => {
  const s = stub();
  assert.deepEqual(readLogs(s), []);
  s.setItem("ra_logs", "not json"); assert.deepEqual(readLogs(s), []);
  s.setItem("ra_logs", "{}"); assert.deepEqual(readLogs(s), []);
  let logs = [];
  for (let i = 0; i < MAX_LOGS + 5; i++) logs = addLog(logs, { timestamp: `t${i}` });
  assert.equal(logs.length, MAX_LOGS);
  assert.equal(logs[0].id, "t5");
  assert.ok(writeLogs(s, logs));
  assert.equal(readLogs(s).length, MAX_LOGS);
  assert.equal(writeLogs({ setItem() { throw new Error("full"); } }, logs), false);
});

test("a result attaches to the right session by id, and old sessions without an id still work", () => {
  let logs = addLog([{ timestamp: "old" }], { timestamp: "new" });
  const r = resultFor(combined([1]), { met: 1, total: 15, score: 7 }, { did: ["a"], improve: ["b"] });
  logs = attachResult(logs, "new", r);
  assert.equal(logs[1].result.met, 1);
  assert.equal(logs[0].result, undefined);
  logs = attachResult(logs, "old", r);
  assert.ok(logs[0].result);
  assert.equal(removeLog(logs, "old").length, 1);
  assert.equal(r.missed.length, 14);
});

test("summarize ignores ungraded sessions, finds the change and the most missed items", () => {
  const mk = (ids, score) => ({ id: String(score), result: resultFor(combined(ids), { met: ids.length, total: 15, score }, null) });
  const logs = [{ id: "x" }, mk([1, 2], 13), mk([1, 2, 3, 4], 27)];
  const s = summarize(logs);
  assert.equal(s.sessions, 3); assert.equal(s.scored, 2);
  assert.equal(s.average, 20); assert.equal(s.best, 27); assert.equal(s.latest, 27); assert.equal(s.change, 14);
  assert.equal(s.missed[0].count, 2);
  assert.ok(!s.missed.some(m => m.id === 1));
  assert.equal(summarize([]).average, null);
});

test("trendPoints stays inside the box, and one point sits in the middle", () => {
  const p = trendPoints([0, 100], 520, 140, 16);
  assert.equal(p[0].x, 16); assert.equal(p[1].x, 504);
  assert.equal(p[0].y, 124); assert.equal(p[1].y, 16);
  assert.equal(trendPoints([50], 520, 140, 16)[0].x, 260);
});

import { trustSummary } from "../public/history.js";
const mood = (a, j) => ({ alex: { level: a, label: ["Guarded", "Softening", "Open to options", "Ready to compromise"][a] }, jordan: { level: j, label: ["Guarded", "Softening", "Open to options", "Ready to compromise"][j] } });

test("trustSummary says so when a plan was reached while a resident was still guarded", () => {
  const t = trustSummary(mood(0, 2), true);
  assert.equal(t.guarded, 1);
  assert.match(t.note, /A plan was reached, but Alex was still guarded when agreeing/);
  assert.match(t.note, /reflect what Alex says/);
  assert.match(trustSummary(mood(0, 0), true).note, /Alex and Jordan were still guarded/);
});

test("trustSummary covers a plan with trust, no plan with guarded residents, and no plan with open residents", () => {
  assert.match(trustSummary(mood(2, 1), true).note, /felt heard enough to accept it/);
  assert.match(trustSummary(mood(1, 0), false).note, /No plan was reached. Jordan stayed guarded/);
  assert.match(trustSummary(mood(2, 3), false).note, /although both residents were open/);
  assert.ok(!/—/.test(trustSummary(mood(0, 0), false).note));
});
