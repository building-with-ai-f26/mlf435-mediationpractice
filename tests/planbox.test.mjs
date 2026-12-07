import test from "node:test";
import assert from "node:assert/strict";
import { buildTaggerPrompt, parseTags, mediationPrompt } from "../public/logic.js";
import { getProfiles } from "../public/config.js";

const tagJson = extra => JSON.stringify({ addresses: "both", reflective_listening: false, validates_feeling: false, open_question: false, invites_to_share: false, ground_rules: false, proposes_solution: true, takes_side: false, lectures: false, proposal_on_table: true, plan_has_specifics: true, meets_needs: { alex: true, jordan: true }, ...extra });

test("the tagger is asked for one plain version of the plan", () => {
  const p = buildTaggerPrompt([], "hi", getProfiles("noise", "medium"));
  assert.match(p, /"plan":""/);
  assert.match(p, /ONE current version of the plan/);
});

test("parseTags keeps the plan when a plan is on the table, trims it, and drops it otherwise", () => {
  assert.equal(parseTags(tagJson({ plan: "  Jordan keeps the group until 11:30 on Tue and Thu — in the lounge.  " })).plan, "Jordan keeps the group until 11:30 on Tue and Thu, in the lounge.");
  assert.equal(parseTags(tagJson({ plan: "x".repeat(500) })).plan.length, 280);
  assert.equal(parseTags(tagJson({ proposal_on_table: false, plan: "a plan" })).plan, "");
  assert.equal(parseTags(tagJson({})).plan, "", "an older reply with no plan field still parses");
  assert.equal(parseTags(tagJson({ plan: 5 })).plan, "");
});

test("the resident prompt carries the plan only when there is one", () => {
  const p = getProfiles("noise", "medium");
  const withPlan = mediationPrompt("noise", "medium", [], "Alex", 5, p, 2, "RA", 0, "Quiet by 10:30 every weeknight. The study group moves to the lounge.");
  assert.match(withPlan, /THE PLAN ON THE TABLE RIGHT NOW[^\n]*: Quiet by 10:30 every weeknight/);
  assert.match(withPlan, /Judge this version, not older ones/);
  assert.doesNotMatch(mediationPrompt("noise", "medium", [], "Alex", 5, p, 2, "RA", 0), /THE PLAN ON THE TABLE/);
});
