// Book capture presses the page's own Next only on the page it just saved:
// the check and the press are one script (src-tauri/src/browser.rs book_next),
// so a page the person opened meanwhile is never pressed.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src-tauri/src/browser.rs", import.meta.url), "utf8");
const next = src.match(/const NEXT_JS: &str = r#"([\s\S]*?)"#;/)?.[1];
assert.ok(next, "NEXT_JS is where the check expects it");
assert.match(src, /format!\("\(location\.href === \{\} \? \{NEXT_JS\} : 'moved'\)"/, "book_next guards the press with the saved address");

function run(href, saved, label = "Next", rels = [], to = undefined) {
  let clicked = 0;
  const button = { href: to, getAttribute: () => null, innerText: label, getBoundingClientRect: () => ({ width: 5, height: 5 }), click() { clicked++; } };
  const document = { querySelectorAll: (sel) => (sel.includes("rel~=next") ? rels : [button]) };
  const location = { href };
  const said = new Function("location", "document", `return (location.href === ${JSON.stringify(saved)} ? ${next} : 'moved')`)(location, document);
  return { said, clicked, went: location.href === href ? null : location.href };
}
const rel = (url, text = "", shown = true, tagName = "A") => ({ tagName, href: url, innerText: text, getAttribute: () => null, getBoundingClientRect: () => ({ width: shown ? 5 : 0, height: 5 }) });

assert.deepEqual(run("https://book/1", "https://book/1"), { said: "Next", clicked: 1, went: null }, "the saved page: Next is pressed");
assert.deepEqual(run("https://mail/inbox", "https://book/1"), { said: "moved", clicked: 0, went: null }, "another page: nothing is pressed");
assert.deepEqual(run("https://book/1", "https://book/1", "Submit"), { said: "", clicked: 0, went: null }, "never Submit");
assert.equal(run("https://book/1", "https://book/1", "Next", [], "https://book/2").clicked, 1, "a Next link to the next page is pressed");
assert.equal(run("https://book/1", "https://book/1", "Next", [], "https://lms/quiz/submit").clicked, 0, "a Next link whose address submits isn't");
assert.equal(run("https://book/1", "https://book/1", "Continue", [], "https://shop/checkout/pay").clicked, 0, "a Continue link to a payment isn't");
// rel=next goes through the same filter: never a Submit/Pay/Start quiz link, never a hidden one.
assert.deepEqual(run("https://book/1", "https://book/1", "Next", [rel("https://book/2", "Next")]), { said: "next", clicked: 0, went: "https://book/2" }, "a visible rel=next is followed");
assert.deepEqual(run("https://book/1", "https://book/1", "Next", [rel("https://book/2", "", true, "LINK")]), { said: "next", clicked: 0, went: "https://book/2" }, "the head's rel=next hint is followed");
assert.equal(run("https://book/1", "https://book/1", "Submit", [rel("https://quiz/q9", "Submit quiz")]).went, null, "a rel=next named Submit isn't followed");
assert.equal(run("https://book/1", "https://book/1", "Submit", [rel("https://quiz/start-quiz/9", "", true, "LINK")]).went, null, "a rel=next hint to a start-quiz address isn't followed");
assert.equal(run("https://book/1", "https://book/1", "Submit", [rel("https://shop/pay?x=1", "Continue")]).went, null, "a rel=next to a payment isn't followed");
assert.equal(run("https://book/1", "https://book/1", "Submit", [rel("https://book/2", "Next", false)]).went, null, "a hidden rel=next link isn't followed");
assert.equal(run("https://book/1", "https://book/1", "Submit", [rel("https://lms/q?action=submit_attempt", "Next")]).went, null, "a rel=next whose query submits isn't followed");
assert.equal(run("https://book/1", "https://book/1", "Submit", [rel("javascript:go()", "Next")]).went, null, "a javascript: rel=next isn't followed");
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
console.log("book-next: presses only on the saved page, never Submit (rel=next too); hidden sign-in boxes don't count ✓");
