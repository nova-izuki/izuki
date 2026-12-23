// The morning brief: which words ask for it, and what it says from the
// phone's own reminders, alarms, Later list and weather. From docs/app/index.html.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "../../docs/app/index.html"), "utf8");
const from = html.indexOf("  // ---- the morning brief");
const to = html.indexOf("  // ---- end the morning brief ----");
assert.ok(from > 0 && to > from, "the morning brief is marked in index.html");
const ctx = { reminders: [], later: [], userName: () => "", window: {} };
vm.runInNewContext(html.slice(from, to) + "\nthis.wantsBrief = wantsBrief; this.briefText = briefText;", ctx);
const { wantsBrief, briefText } = ctx;

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log("  ✓ " + name); };

test("the ways people ask for it", () => {
  for (const s of ["Good morning", "good morning Nova", "Hey Nova, good morning!", "brief me", "Brief me.", "my morning briefing", "morning brief",
    "what's my day look like", "what's on my day today", "how does my day look", "how's my day looking today?"]) {
    assert.equal(wantsBrief(s), true, s);
  }
});

test("everything else stays a normal question", () => {
  for (const s of ["good morning, can you help me write an email", "brief me on the news about Nigeria", "what's the weather", "plan my day",
    "summarise this brief for me", "", "morning"]) {
    assert.equal(wantsBrief(s), false, s);
  }
});

const at = (h, m) => new Date(2026, 10, 30, h, m).getTime();
const now = new Date(2026, 10, 30, 7, 30);

test("weather, what is left of today in order, alarms by name, and the Later list", () => {
  const text = briefText({
    now,
    name: "Sam",
    weather: { temp: 21, place: "Lagos", icon: "☀️" },
    items: [
      { at: at(18, 0), text: "Call mum", done: false },
      { at: at(9, 0), text: "⏰ Gym", done: false },
      { at: at(6, 0), text: "Already gone", done: false },
      { at: at(12, 0), text: "Done one", done: true },
      { at: at(7, 30) + 86400000, text: "Tomorrow", done: false },
    ],
    laterList: [{ text: "buy rice", done: false }, { text: "old", done: true }],
  });
  assert.match(text, /^Good morning, Sam\./);
  assert.match(text, /21 degrees in Lagos/);
  assert.ok(text.indexOf("an alarm at") < text.indexOf("Call mum"), "earliest first");
  assert.match(text, /\(Gym\)/);
  for (const gone of ["Already gone", "Done one", "Tomorrow", "old"]) assert.ok(!text.includes(gone), gone);
  assert.match(text, /Later list: buy rice\./);
});

test("an empty day says so, and no weather is simply left out", () => {
  const text = briefText({ now, items: [], laterList: [], name: "" });
  assert.equal(text, "Good morning. Nothing else is set for today.");
});

test("a busy day is cut to four, and says how many more", () => {
  const items = [8, 9, 10, 11, 12, 13].map((h) => ({ at: at(h, 0), text: "Task " + h, done: false }));
  const text = briefText({ now, items, laterList: [] });
  assert.match(text, /Task 11 at [^;]*, and 2 more\./);
  assert.ok(!text.includes("Task 12"));
});

test("who you're still waiting on, when anyone", () => {
  const text = briefText({ now, items: [], laterList: [], name: "", waiting: ["sam@example.com (“Invite”)"] });
  assert.equal(text, "Good morning. Nothing else is set for today. Still waiting for a reply from sam@example.com (“Invite”).");
  assert.ok(!briefText({ now, items: [], laterList: [], name: "" }).includes("waiting"), "nobody to wait for, no line");
});

console.log(`brief: ${passed} tests passed`);
