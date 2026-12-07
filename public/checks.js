// Text checks for the rubric questions that have a clear wording test. Pure functions, no DOM or network.
// Why: the three graders split on strictness (one scored the same session 9, another 13). For these questions the answer does not need
// judgment, so code decides it and all three graders get the same answer. The graders still decide Q1, Q3, Q4, Q5 and Q7, which need a reading of what the residents said.
// Code YES answers carry a quote copied from an RA line, so verifyEvidence would accept them too.

const RESIDENTS = ["Alex", "Jordan"];
const raLines = history => history.filter(h => !RESIDENTS.includes(h.sender)).map(h => String(h.text ?? ""));
// "Alex, what has this been like?" is an open question; the name in front is dropped for the tests (the quote still starts at the name).
const VOCATIVE = /^(alex|jordan|both|you two|you both|guys|everyone)\s*[,:]\s*/i;
const bare = s => s.replace(VOCATIVE, "");
const IMPERATIVE = /^(do|follow|stop|wear|move|just|keep|get|go|make|use|take|be|quit|put|turn|clean|listen)\b/i;
const isOrder = s => !s.endsWith("?") && (ORDER.test(s) || IMPERATIVE.test(bare(s)) || /\b(do|follow) (it|this|that|the rules)\b/i.test(s));
const sentences = text => (text.match(/[^.!?\n]+[.!?]*/g) || []).map(s => s.trim()).filter(Boolean);
const quoteOf = s => s.split(/\s+/).slice(0, 12).join(" ");

// Every sentence the RA wrote, in order.
function allSentences(history) {
  return raLines(history).flatMap(sentences);
}

const RULE_WORDS = /ground rules?|one (person |at )?a time|take turns|taking turns|let (each|everyone|the other|him|her|them)\b.{0,20}\b(finish|speak|talk)|without interrupting|not interrupt|no interrupting|(be|stay|keep (it|things|this)) (respectful|calm|civil)|respect(ful)? (of )?each other|speak (kindly|respectfully)/i;
const ASKING = /\b(can|could|will|would) (we|you|u|both)\b|let's|\bagree\b|\bask (you|both)\b|i('d| would) (like|ask)|\bplease\b|before we (start|begin|go|dive)/i;
const FEELING = /\b(frustrat\w*|exhaust\w*|tired|worn|stress\w*|worr\w*|anxious|overwhelm\w*|upset|hurt|ignored|angry|annoy\w*|uncomfortable|rough|hard|difficult|unheard|disrespect\w*|stuck|torn|nervous|lonely|sad|drained|burn\w* out)\b/i;
const REFLECT_STEM = /\b(sounds like|sounds as if|i hear|i'm hearing|i am hearing|seems like|it seems|must (be|feel)|that('s| is) (got to be|has to be))\b/i;
const SOUNDS = /\b(that|this|it) sounds (really |so |pretty |super |like it('s| is) )?(tough|rough|hard|exhausting|frustrating|stressful|annoying|difficult|draining|overwhelming|unfair|lonely|scary)\b/i;
const STOP = new Set("about after again also because before being could does doing from have here just know like make more much need only other really really should some than that their them then there these they this those very want what when where which while will with would your youre dont thats going think yeah okay".split(" "));
// Content words of a text: 5 or more letters and not a common word, plus any token with a digit (times such as 11:30).
const contentWords = text => new Set((String(text).toLowerCase().match(/[a-z0-9:']+/g) || []).filter(w => (/\d/.test(w) || (w.length >= 5 && !STOP.has(w.replace(/'/g, ""))))));
const YOU_FEEL = /\b(you are|you're|u r|u are|ur|you feel|u feel|you seem|you must be|you've been|feeling)\b/i;
const OPEN_Q = /\b(what|how)\b(?! about\b)(?! if\b)|\b(tell me|help me understand|walk me through)\b|\bcan you (tell|describe|share|explain)\b|\bcould you (tell|describe|share|explain)\b/i;
const IDEAS_Q = /\b(what|which) (ideas|options|solutions|ways)\b|what (could|would|might) (help|work|make this work)|how (could|can|might) (we|you|the two of you|each of you)\b|\bany ideas\b|what would you (suggest|propose)/i;
const TRY_Q = /\b(give up|willing|try|change|compromise|let go|flexible|bend|would it be possible|open to|could you (adjust|shift|move|switch))\b/i;
const FOLLOW_UP = /check[- ]?in|follow[- ]?up|check back|touch base|revisit|roommate living agreement|\bRLA\b|come (find|see|talk to) me|reach out|let me know if|if anything (comes up|changes)|further support|confirm with (both|you)|get back to (you|both)|i('ll| will) (check|let you know|follow)|talk again|meet again|next (week|friday|monday|tuesday|wednesday|thursday|saturday|sunday)/i;
const ORDER = /\b(you|u|both of you|you both) (should|must|have to|ought to|are required to|gotta)\b|non-negotiable|\bstop (it|doing|playing|making)\b/i;

const SIDE = /\b(you('re| are) (right|wrong|being (unreasonable|selfish|rude|inconsiderate))|(alex|jordan)('s| is) (right|wrong|being (unreasonable|selfish|rude|inconsiderate))|(alex|jordan)('s| is) (the one|at fault|to blame)|(it's|it is) (alex|jordan)('s| s) fault|i (agree|side) with (alex|jordan)|(alex|jordan) (should|needs to) (just )?(stop|learn|grow up))\b/i;
const SHARED = /\b(both of you|each of you|you both|the two of you|you two|for both|between you|shared|together|everyone)\b/i;
const PROPOSAL = /\bwhat if (we|you|alex|jordan)\b|\bhow about\b|\byou could\b|\bwhy don't (you|we)\b|\bi (suggest|propose|recommend)\b|\blet's try\b|\bone option\b|\bwe could\b|\bhow would it be if\b|\btry (to|using|wearing|keeping)\b/i;
const WHO_WHAT = /\bwho\b[^.?!]{0,50}\b(what|does|do|will)\b/i;
const WHEN = /\b(when|by when|what time|which day|what day)\b/i;
const TIME = /\b\d{1,2}(:\d\d)?\s?(am|pm|a\.m\.|p\.m\.)\b|\b\d{1,2}:\d\d\b|\btonight\b|\btomorrow\b|\bevery\b|\beach (night|day|week|morning|evening)\b|\b(mon|tues|wednes|thurs|fri|satur|sun)day\b|\bweekdays?\b|\bweekends?\b|\bby (the )?end of\b|\bstarting\b|\bfrom now on\b/i;
const COMMIT = /\b(will|'ll|agree|agrees|agreed|plan|going to|from now on|starting|uses|keeps|wears|cleans|takes|puts|turns)\b/i;
const NAMES = /\b(alex|jordan|you|each|both)\b/i;
const mentionsResident = s => /\b(alex|jordan)\b/i.test(s);
const mentions = (s, name) => new RegExp(`\\b${name}\\b`, "i").test(s) || /\b(both|each of you|you two|the two of you|everyone)\b/i.test(s);

const firstMatch = (list, test) => list.find(test);

// Returns { id: { yes, quote } } for the questions code decides. Q9 only appears when the RA gave an order (then it is NO).
export function codeAnswers(history) {
  const ss = allSentences(history);
  const asks = ss.filter(s => s.endsWith("?"));
  const out = {};
  const yes = (id, s) => { out[id] = { yes: true, quote: quoteOf(s) }; };
  const no = id => { out[id] = { yes: false, quote: "" }; };

  const rule = firstMatch(ss, s => RULE_WORDS.test(s) && ASKING.test(s));
  rule ? yes(2, rule) : no(2);

  const feel = firstMatch(ss, s => !s.endsWith("?") && !SIDE.test(s) && (SOUNDS.test(s) || ((REFLECT_STEM.test(s) || (YOU_FEEL.test(s) && mentionsResident(s))) && FEELING.test(s))));
  feel ? yes(6, feel) : no(6);

  const open = asks.filter(s => OPEN_Q.test(bare(s)));
  open.length >= 2 ? yes(10, open[0]) : no(10);

  const ideas = firstMatch(asks, s => IDEAS_Q.test(s) && !/\bwhat if we\b/i.test(s));
  ideas ? yes(12, ideas) : no(12);

  const tries = firstMatch(asks, s => TRY_Q.test(s) && !/\bwhat if we\b/i.test(s) && !/\bhow about\b/i.test(s));
  tries ? yes(13, tries) : no(13);

  const follow = firstMatch(ss, s => FOLLOW_UP.test(s));
  follow ? yes(15, follow) : no(15);

  const gaveOrders = ss.some(isOrder);

  // Q4 and Q5, credit only: an RA statement naming the resident that repeats at least three of that resident's own content words (a casual
  // "ok so jordan ur study group goes til 11:30 tuesday thursday" counts). Code never says NO here; the graders still can.
  if (!gaveOrders) for (const [id, name] of [[4, "Alex"], [5, "Jordan"]]) {
    const said = new Set(history.filter(h => h.sender === name).flatMap(h => [...contentWords(h.text)]));
    const line = ss.find(s => !SIDE.test(s) && new RegExp(`\\b${name}\\b`, "i").test(s) && [...contentWords(s)].filter(w => said.has(w)).length >= 3);
    if (line) yes(id, line);
  }
  if (gaveOrders) no(9);

  // Q8: no side-taking, and a line that treats the problem as shared.
  const shared = firstMatch(ss, s => SHARED.test(s));
  !gaveOrders && !ss.some(s => SIDE.test(s)) && shared ? yes(8, shared) : no(8);

  // Q11: before the first proposal, the RA spoke to both residents (by name, or to both together).
  const firstProposal = ss.findIndex(s => PROPOSAL.test(s));
  const before = firstProposal < 0 ? ss : ss.slice(0, firstProposal);
  const heard = s => s.endsWith("?") || REFLECT_STEM.test(s);
  const toAlex = before.find(s => heard(s) && mentions(s, "alex")), toJordan = before.find(s => heard(s) && mentions(s, "jordan"));
  !gaveOrders && toAlex && toJordan ? yes(11, toJordan) : no(11);

  // Q14: a who-does-what-and-when question, or a plan sentence with a person, a time and a commitment.
  const whoWhen = firstMatch(ss, s => WHO_WHAT.test(s) && WHEN.test(s));
  const plan = firstMatch(ss, s => !s.endsWith("?") && NAMES.test(s) && TIME.test(s) && COMMIT.test(s));
  !gaveOrders && (whoWhen || plan) ? yes(14, whoWhen || plan) : no(14);
  return out;
}

export const CODE_IDS = [2, 6, 8, 9, 10, 11, 12, 13, 14, 15];

// Replaces a grader's answers with the code's answers for the questions code decides.
export function applyCodeChecks(answers, history) {
  const code = codeAnswers(history);
  const merged = { ...answers };
  const overridden = [];
  for (const [id, a] of Object.entries(code)) {
    const was = answers[id];
    if (!was || was.yes !== a.yes) overridden.push(Number(id));
    merged[id] = a;
  }
  return { answers: merged, overridden };
}
