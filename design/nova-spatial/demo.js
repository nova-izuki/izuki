// The sample task every concept plays, so they can be compared on the same
// moment: a question, Izuki working on a page, asking before it acts, done.
// Sample content for a design preview; nothing here talks to an AI.
export const SAMPLE = {
  ask: "Add two boxes to my Riverside order, then go to the next step.",
  site: "shop.riverside.example/order",
  steps: ["Open the order page", "Press “Add box” twice", "Press “Next”"],
  approval: "Press “Add box” twice and then “Next” on shop.riverside.example?",
  done: "Done. Two boxes are in the order and it's on the delivery step. Nothing was paid.",
  missions: [
    { name: "Sort this week's receipts", state: "Working", progress: 0.62 },
    { name: "Find a cheaper flight to Lagos", state: "Needs you", progress: 0.4 },
    { name: "Back up Notes to Drive", state: "Done", progress: 1 },
  ],
  settings: [
    { name: "Voice", hint: "How Izuki sounds and when it listens", value: "Natural · Hey Nova on" },
    { name: "Izuki's brain", hint: "Which AI answers. The free one works out of the box", value: "Free starter brain" },
    { name: "Look", hint: "Theme and how much motion you see", value: "Balanced" },
  ],
  more: ["Quick Touch gesture", "Permissions", "Connected apps", "Eye and Air Control", "Privacy and what Izuki did", "Developer options"],
};

/** Play the sample task. `on` hooks: say(who, text), step(i), approve() -> Promise<boolean>, state(s), done(). */
export async function play(on) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  on.state("thinking");
  await wait(900);
  on.state("working");
  on.step(0);
  await wait(1100);
  on.state("waiting");
  const yes = await on.approve();
  if (!yes) { on.state("idle"); on.say("izuki", "Okay, I left the order as it was."); return; }
  on.state("working");
  on.step(1);
  await wait(1200);
  on.step(2);
  await wait(900);
  on.state("idle");
  on.done();
  on.say("izuki", SAMPLE.done);
}
