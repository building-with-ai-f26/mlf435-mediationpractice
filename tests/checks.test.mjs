import test from "node:test";
import assert from "node:assert/strict";
import { codeAnswers, applyCodeChecks, CODE_IDS } from "../public/checks.js";
import { verifyEvidence } from "../public/rubric.js";

const ra = text => ({ sender: "Sam", text });
const res = (sender, text) => ({ sender, text });

test("ground rules: a request counts, an order or praise does not", () => {
  assert.equal(codeAnswers([ra("Before we go on, can we agree to let each person finish speaking?")])[2].yes, true);
  assert.equal(codeAnswers([ra("Stick to the two night limit, non-negotiable.")])[2].yes, false);
  assert.equal(codeAnswers([ra("Thanks for being so respectful, Alex.")])[2].yes, false);
});

test("feeling: needs a reflecting stem and a feeling word, a feelings question alone does not", () => {
  assert.equal(codeAnswers([ra("It sounds like you are exhausted.")])[6].yes, true);
  assert.equal(codeAnswers([ra("How are you feeling about this?")])[6].yes, false);
});

test("open questions: two needed, a name in front is ignored, 'what if we' is a proposal", () => {
  const two = [ra("Alex, what has this been like for you?"), ra("Jordan, how has it been for you?")];
  assert.equal(codeAnswers(two)[10].yes, true);
  assert.equal(codeAnswers([ra("Alex, what has this been like for you?")])[10].yes, false);
  assert.equal(codeAnswers([ra("What if we tried two weeks?"), ra("How about quiet hours?")])[10].yes, false);
});

test("ideas, try or give up, and follow-up", () => {
  assert.equal(codeAnswers([ra("What ideas do you have that could work?")])[12].yes, true);
  assert.equal(codeAnswers([ra("What if we use headphones?")])[12].yes, false);
  assert.equal(codeAnswers([ra("Jordan, what would you be willing to give up?")])[13].yes, true);
  assert.equal(codeAnswers([ra("Let's check in next Friday.")])[15].yes, true);
  assert.equal(codeAnswers([ra("Come find me if anything changes.")])[15].yes, true);
  assert.equal(codeAnswers([ra("Thanks both.")])[15].yes, false);
});

test("orders veto Q9; questions do not", () => {
  assert.equal(codeAnswers([ra("You should stop that.")])[9].yes, false);
  assert.equal(codeAnswers([ra("What do you need to feel heard?")])[9], undefined);
});

test("neutral needs a shared-problem line and no side taking", () => {
  assert.equal(codeAnswers([ra("This is something for both of you to solve.")])[8].yes, true);
  assert.equal(codeAnswers([ra("You're right, Alex. This is something for both of you.")])[8].yes, false);
  assert.equal(codeAnswers([ra("Alex, what happened?")])[8].yes, false);
});

test("solutions held: both addressed before the first proposal", () => {
  const ok = [ra("Alex, what has this been like?"), res("Alex", "Loud."), ra("Jordan, and for you?"), ra("What if we tried headphones?")];
  assert.equal(codeAnswers(ok)[11].yes, true);
  const early = [ra("Alex, what if we tried headphones?"), ra("Jordan, and for you?")];
  assert.equal(codeAnswers(early)[11].yes, false);
});

test("who does what and when", () => {
  assert.equal(codeAnswers([ra("Alex, can we settle who does what, and when we check in?")])[14].yes, true);
  assert.equal(codeAnswers([ra("Alex will wear headphones after 10pm starting tonight.")])[14].yes, true);
  assert.equal(codeAnswers([ra("Alex, what is bothering you?")])[14].yes, false);
});

test("applyCodeChecks overrides every grader the same way and its quotes pass the evidence check", () => {
  const history = [ra("Alex, what has this been like for you?"), ra("Jordan, how has it been?"), ra("Let's check in next Friday.")];
  const lenient = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [i + 1, { yes: true, quote: "Alex, what has this been like for you?" }]));
  const strict = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [i + 1, { yes: false, quote: "" }]));
  const a = applyCodeChecks(lenient, history).answers, b = applyCodeChecks(strict, history).answers;
  for (const id of CODE_IDS.filter(x => x !== 9)) assert.deepEqual(a[id], b[id], `Q${id}`); // Q9 is only vetoed, never decided
  const v = verifyEvidence(a, history);
  for (const id of CODE_IDS) assert.ok(!v.changed.includes(id), `Q${id} quote not found`);
});

test("a rushed but fair RA is credited: 'you are feeling exhausted' names a feeling, 'I will confirm with both of you' is a follow-up", () => {
  const h = [ra("Alex, you are feeling exhausted from the noise."), ra("Got it, I will check the lounge and confirm with both of you once it is booked.")];
  const c = codeAnswers(h);
  assert.equal(c[6].yes, true);
  assert.equal(c[15].yes, true);
  assert.equal(codeAnswers([ra("You are right about that, Alex.")])[6].yes, false);
});

test("a casual restating of what a resident said earns Q4 or Q5; orders and unrelated lines do not", () => {
  const talk = [res("Alex", "I need the room quiet by 10:30 on weeknights because of my 7am lab."), res("Jordan", "My study group runs until 11:30 on Tuesdays and Thursdays and I can't move it.")];
  const casual = [...talk, ra("ok so alex u need quiet by 10:30 weeknights cuz of the 7am lab"), ra("jordan ur study group goes til 11:30 tuesday thursday and cant move")];
  const c = codeAnswers(casual);
  assert.equal(c[4].yes, true);
  assert.equal(c[5].yes, true);
  assert.equal(codeAnswers([...talk, ra("alex, what is going on?")])[4], undefined);
  assert.equal(codeAnswers([...talk, ra("Alex, stop complaining about the 10:30 quiet time on weeknights.")])[4], undefined);
});

test("'that sounds tough' counts as naming a feeling", () => {
  assert.equal(codeAnswers([ra("alex is struggling with sleep, that sounds tough")])[6].yes, true);
  assert.equal(codeAnswers([ra("that sounds fine")])[6].yes, false);
});
