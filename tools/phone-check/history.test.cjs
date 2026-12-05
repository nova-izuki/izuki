// The chat history drawer is part of the phone shell: it has to open from a
// clear control, stay usable with a keyboard, keep chats on the device, and
// keep the toolbar's six 44 px controls intact while adding the drawer. These
// checks pin the contract.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const html = fs.readFileSync(path.join(root, "docs/app/index.html"), "utf8");
const pkg = fs.readFileSync(path.join(root, "package.json"), "utf8");

let pass = 0;
let fail = 0;
function is(label, got, want) {
  if (JSON.stringify(got) === JSON.stringify(want)) { pass++; console.log("  ok   " + label); }
  else { fail++; console.log("  FAIL " + label + " -> got " + JSON.stringify(got) + ", wanted " + JSON.stringify(want)); }
}

is("the history control is a real button with its drawer named", /<button[^>]+id="open-history"[^>]+aria-controls="history-sheet"/.test(html), true);
is("the history control says whether the drawer is open", /id="open-history"[^>]+aria-expanded="false"/.test(html), true);
is("the drawer is a labelled modal dialog", /id="history-sheet"[\s\S]{0,220}role="dialog"[\s\S]{0,120}aria-modal="true"[\s\S]{0,120}aria-labelledby="history-title"/.test(html), true);
is("the drawer has a close control", /id="close-history"[^>]+aria-label="Close your chats"/.test(html), true);
is("the drawer has a new-chat control", /id="new-chat"[^>]*>[\s\S]{0,120}Start a new chat/.test(html), true);
is("an empty drawer explains itself", /id="history-empty"[^>]+hidden[^>]*>No saved chats yet/.test(html), true);
is("the drawer says chats stay on the phone", /Chats stay on this phone unless you send one to your PC/.test(html), true);
is("the drawer is built from the saved chats", /function renderHistory\(\)[\s\S]{0,1600}for \(const c of matches\)/.test(html), true);
is("the saved chats are what the search filters", /const matches = chats\.filter\(\(c\) => historyMatches\(c, q\)\)/.test(html), true);
is("the drawer has a labelled search field", /id="history-search"[^>]+placeholder="Search your chats"[^>]+aria-label="Search your chats"/.test(html), true);
is("search reads both the title and what was said", /historyLabel\(c\) \+ " " \+ said\)\.toLowerCase\(\)\.includes\(q\)/.test(html), true);
is("deleting a chat can be undone", /function showHistoryUndo\(c, at\)[\s\S]{0,500}deletedChat = \{ chat: c, at \}/.test(html) && /history-undo-btn[\s\S]{0,500}chats\.splice/.test(html), true);
is("the active conversation is marked, not guessed", /history-current[\s\S]{0,500}aria-current/.test(html), true);
is("a chat opens from the drawer and the drawer closes", /open\.onclick = \(\) => \{[\s\S]{0,500}history = c\.history\.slice\(\);[\s\S]{0,500}closeHistory\(\);/.test(html), true);
is("Escape closes the drawer", /e\.key !== "Escape" \|\| !historySheet \|\| historySheet\.hidden\) return;[\s\S]{0,300}closeHistory\(\);/.test(html), true);
is("Escape clears a search before closing the drawer", /if \(historyQuery\) \{[\s\S]{0,200}renderHistory\(\);[\s\S]{0,40}return;/.test(html), true);
is("closing restores the page's scroll", /function closeHistory\(\)[\s\S]{0,400}document\.body\.style\.overflow = ""/.test(html), true);
is("archiving does not add the same chat twice", /chats\.filter\(\(c\) => !\(c\.title === title && \(c\.history\?\.\[c\.history\.length - 1\]\?\.text \|\| ""\) === last\)\)/.test(html), true);
is("the command centre offers the same chats", /data-quick="history"/.test(html), true);
is("the toolbar keeps exactly six controls", (html.match(/<span class="tools">[\s\S]*?<\/span>\s*<\/header>/) || [""])[0].split("<button").length - 1, 6);
is("every phone control is a 44 px target", /\.app > header \.tools > button \{ width: 44px !important; min-width: 44px !important; height: 44px !important; min-height: 44px !important;/.test(html), true);
is("the phone row wraps only under 350 px", /@media \(max-width: 349px\) \{ \.app > header \.tools \{ flex: 1 1 100% !important/.test(html), true);
is("the history control is one of the six toolbar buttons", /<span class="tools">\s*<button class="icon-btn history-btn" id="open-history"/.test(html), true);
is("the phone-test suite runs this file", /node tools\/phone-check\/history\.test\.cjs/.test(pkg), true);
is("all ids in the page are unique", (() => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  return ids.filter((id, i) => ids.indexOf(id) !== i);
})(), []);

console.log("");
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
