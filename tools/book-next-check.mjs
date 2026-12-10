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
console.log("book-next: presses only on the saved page, never Submit ✓");
