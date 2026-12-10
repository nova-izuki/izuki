// Book capture presses the page's own Next only on the page it just saved:
// the check and the press are one script (src-tauri/src/browser.rs book_next),
// so a page the person opened meanwhile is never pressed.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src-tauri/src/browser.rs", import.meta.url), "utf8");
const next = src.match(/const NEXT_JS: &str = r#"([\s\S]*?)"#;/)?.[1];
assert.ok(next, "NEXT_JS is where the check expects it");
assert.match(src, /format!\("\(location\.href === \{\} \? \{NEXT_JS\} : 'moved'\)"/, "book_next guards the press with the saved address");

function run(href, saved, label = "Next") {
  let clicked = 0;
  const button = { getAttribute: () => null, innerText: label, getBoundingClientRect: () => ({ width: 5, height: 5 }), click() { clicked++; } };
  const document = { querySelector: () => null, querySelectorAll: () => [button] };
  const said = new Function("location", "document", `return (location.href === ${JSON.stringify(saved)} ? ${next} : 'moved')`)({ href }, document);
  return { said, clicked };
}

assert.deepEqual(run("https://book/1", "https://book/1"), { said: "Next", clicked: 1 }, "the saved page: Next is pressed");
assert.deepEqual(run("https://mail/inbox", "https://book/1"), { said: "moved", clicked: 0 }, "another page: nothing is pressed");
assert.deepEqual(run("https://book/1", "https://book/1", "Submit"), { said: "", clicked: 0 }, "never Submit");
// Sign-in: only a password box the person can see. A hidden login box on a
// readable page (visibility:hidden still has layout boxes) isn't one.
const signIn = src.match(/signIn: (\[\.\.\.document[\s\S]*?\)\)) \}\)";/)?.[1];
assert.ok(signIn, "BOOK_JS's signIn is where the check expects it");
const sees = (boxes) => new Function("document", "getComputedStyle", `return ${signIn}`)(
  { querySelectorAll: () => boxes },
  (n) => n.style ?? { visibility: "visible", display: "block", opacity: "1" },
);
const box = (shown) => ({ getClientRects: () => [1], checkVisibility: (o) => (assert.ok(o.visibilityProperty), shown) });
assert.equal(sees([box(true)]), true, "a visible password box is a sign-in");
assert.equal(sees([box(false)]), false, "a hidden login box isn't");
assert.equal(sees([{ getClientRects: () => [], checkVisibility: () => true }]), false, "no layout box isn't");
// Where checkVisibility is missing, the fallback looks up the containers too.
const plain = { visibility: "visible", display: "block", opacity: "1" };
const node = (style, parentElement = null) => ({ style, parentElement, getClientRects: () => [1] });
assert.equal(sees([node(plain, node(plain))]), true, "fallback: a visible box is a sign-in");
assert.equal(sees([node(plain, node({ ...plain, opacity: "0" }))]), false, "fallback: inside a see-through container isn't");
assert.equal(sees([node({ ...plain, visibility: "hidden" }, node(plain))]), false, "fallback: visibility:hidden isn't");
assert.equal(sees([node(plain, node({ ...plain, display: "none" }))]), false, "fallback: inside a hidden container isn't");
console.log("book-next: presses only on the saved page, never Submit; hidden sign-in boxes don't count ✓");
