// Runs inside a normal website. This has no native/IPC privileges.
(() => {
  if (window.__izukiPage) return;
  let targets = new Map();
  const visible = (el) => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
  };
  // What a person could click now: drawn, not see-through (a parent's too),
  // and taking the pointer. A hover-only button (opacity 0, no pointer)
  // used to be listed and "clicked" while nobody could see it.
  const actionable = (el) => visible(el) && getComputedStyle(el).pointerEvents !== 'none'
    && (!el.checkVisibility || el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
  const SEL = 'a[href],button,input,textarea,select,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio],[role=checkbox],[role=radio],[role=switch],[role=combobox],[role=listbox],[role=option],[role=slider],[role=spinbutton],[role=gridcell],[role=treeitem],[role=textbox],[role=searchbox],[contenteditable=true],canvas,[role=application]';
  // Every control, also inside open shadow parts and same-site frames. A
  // cross-site frame can't be read from the page; the screen view still has it.
  // A see-through or hidden frame shows nothing inside it (checkVisibility
  // never looks past a frame into the page around it, so each frame is asked).
  const framesShown = (el) => {
    for (let w = el.ownerDocument.defaultView; w && w !== w.top; w = w.parent) {
      let host = null;
      try { host = w.frameElement; } catch {}
      // Another site's frame can't see its <iframe>: hidden (display: none) or zero-sized, it has no room.
      if (host ? !actionable(host) : w === window && (innerWidth === 0 || innerHeight === 0)) return false;
    }
    return true;
  };
  // Something a person drags (a list item to reorder, a card, a resize
  // handle, a splitter): marked draggable, or drawn with a grab, move or
  // resize pointer. Its inside inherits the pointer, so only the outermost counts.
  const grabs = (el) => el.getAttribute('draggable') === 'true' || /^(-webkit-)?grab$|^move$|resize$/.test(getComputedStyle(el).cursor);
  const grabbable = (el) => grabs(el) && !(el.parentElement && grabs(el.parentElement));
  const deep = (root, out = []) => {
    out.push(...root.querySelectorAll(SEL));
    for (const host of root.querySelectorAll('*')) {
      if (host.shadowRoot) deep(host.shadowRoot, out);
      if (!host.matches(SEL) && grabbable(host)) out.push(host);
    }
    for (const frame of root.querySelectorAll('iframe,frame')) { try { if (frame.contentDocument && actionable(frame)) deep(frame.contentDocument, out); } catch {} }
    return out;
  };
  const roleOf = (el) => (el.getAttribute('role') || '').toLowerCase();
  const kindOf = (el) => {
    const r = roleOf(el), t = (el.getAttribute('type') || '').toLowerCase();
    if (el.tagName === 'INPUT' && t === 'file') return 'file upload';
    // A canvas (drawing, maps, charts, editors): nothing inside to list, so
    // it is acted on at points (clickWith "at x y", drag "from x y to x y").
    if (el.tagName === 'CANVAS' || r === 'application') return 'drawing area';
    if (t === 'checkbox' || r === 'checkbox' || r === 'menuitemcheckbox') return 'checkbox';
    if (t === 'radio' || r === 'radio' || r === 'menuitemradio') return 'choice';
    if (r === 'switch') return 'switch';
    if (el.tagName === 'SELECT' || r === 'combobox' || r === 'listbox') return 'menu';
    if (r === 'option' || r === 'treeitem') return 'option';
    if (t === 'range' || r === 'slider' || r === 'spinbutton') return 'slider';
    if (r === 'gridcell') return 'cell';
    if (el.matches('input,textarea,[contenteditable=true],[role=textbox],[role=searchbox]')) return 'field';
    if (el.tagName === 'A' || r === 'link') return 'link';
    if (r === 'tab') return 'tab';
    if (grabbable(el) && !el.matches('button,[role=button],input')) return 'draggable';
    return 'button';
  };
  // Checked, open, selected, pressed, disabled: what the control is now.
  const stateOf = (el) => {
    const a = (n) => el.getAttribute(n), s = [];
    if (el.matches('input[type=checkbox],input[type=radio]')) s.push(el.checked ? 'checked' : 'not checked');
    else if (a('aria-checked')) s.push(a('aria-checked') === 'true' ? 'checked' : a('aria-checked') === 'mixed' ? 'partly checked' : 'not checked');
    if (a('aria-pressed')) s.push(a('aria-pressed') === 'true' ? 'pressed' : 'not pressed');
    if (a('aria-expanded')) s.push(a('aria-expanded') === 'true' ? 'open' : 'closed');
    if (a('aria-selected') === 'true') s.push('selected');
    if (el.disabled || a('aria-disabled') === 'true') s.push('disabled');
    if (el.matches('canvas,[role=application]')) { const r = el.getBoundingClientRect(); s.push(`${Math.round(r.width)}\u00D7${Math.round(r.height)}, points from its top-left`); }
    return s;
  };
  const valueOf = (el) => {
    if (el.tagName === 'SELECT') return el.selectedOptions[0] ? ` = ${el.selectedOptions[0].text.trim().slice(0, 80)} (${el.options.length} choices)` : '';
    if (el.matches('input[type=checkbox],input[type=radio],input[type=file]')) return '';
    if (el.matches('input,textarea')) return el.value ? ' = ' + el.value.slice(0, 160) : '';
    // A rich message box (most mail sites): what it says is its value.
    if (el.isContentEditable) { const t = (el.innerText || '').trim(); return t ? ' = ' + t.slice(0, 160) : ''; }
    const v = el.getAttribute('aria-valuetext') || el.getAttribute('aria-valuenow');
    // A slider's range: what TYPE may set it to.
    const lo = el.getAttribute('aria-valuemin') ?? (el.matches('input[type=range]') ? el.min || '0' : null), hi = el.getAttribute('aria-valuemax') ?? (el.matches('input[type=range]') ? el.max || '100' : null);
    const range = kindOf(el) === 'slider' && lo !== null && hi !== null ? ` (${lo} to ${hi})` : '';
    return v ? ' = ' + v.slice(0, 40) + range : range;
  };
  // A list box with no name of its own (aria-label/labelledby) is only the
  // box its options sit in: its options are listed. Named after its
  // options' words, "click North depot" used to land on the box.
  const bareList = (el) => roleOf(el) === 'listbox' && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby');
  const privateField = (el) => el.matches('input[type=password],[autocomplete=current-password],[autocomplete=new-password],[autocomplete=one-time-code],[autocomplete^="cc-"]');
  const byIds = (el, attr) => (el.getAttribute(attr) || '').split(/\s+/).map((id) => (id && el.getRootNode().getElementById?.(id)?.innerText) || '').join(' ').trim();
  // A field's own words: its aria name, what labels it (<label for>, a
  // wrapping label, aria-labelledby), then its text, hint or title.
  const label = (el) => (el.getAttribute('aria-label') || byIds(el, 'aria-labelledby') || [...(el.labels || [])].map((l) => l.innerText).join(' ').trim()
    || (el.matches('input[type=button],input[type=submit],input[type=reset]') ? el.value : el.matches('input,select,textarea') ? '' : el.innerText)
    || el.placeholder || el.title || el.name || besideFile(el)).trim().replace(/\s+/g, ' ').slice(0, 100);
  // A hidden file input with no name of its own: the one button beside it ("Choose file").
  const besideFile = (el) => {
    const near = el.matches('input[type=file]') ? [...(el.parentElement?.querySelectorAll('button,[role=button]') || [])] : [];
    return near.length === 1 ? label(near[0]) : '';
  };
  const resolve = (n) => {
    const t = targets.get(n);
    if (!t || !t.el.isConnected || !actionable(t.el) || !framesShown(t.el) || label(t.el) !== t.label) throw Error('The page changed. Read it again before acting.');
    if (privateField(t.el)) throw Error('Sign in or enter private details yourself in the browser.');
    if (t.el.disabled || t.el.getAttribute('aria-disabled') === 'true') throw Error('That control is disabled.');
    return t.el;
  };
  // What a click can change on the control itself, read the same way before and after.
  const stateKey = (el) => [el.checked, ...['aria-checked', 'aria-pressed', 'aria-expanded', 'aria-selected', 'aria-valuenow', 'aria-activedescendant'].map((a) => el.getAttribute(a)),
    el.value, roleOf(el) === 'combobox' ? (el.innerText || '').slice(0, 80) : '', el.isConnected && actionable(el)].join('|');
  // A control that shows its own state: no change there means the click did nothing.
  const stateful = (el, kind) => ['checkbox', 'switch'].includes(kind) || (kind === 'choice' && !(el.checked || el.getAttribute('aria-checked') === 'true'))
    || (kind === 'menu' && el.hasAttribute('aria-expanded'));
  // The click being checked: the page around it is watched until verify().
  let pending = null;
  // The page's lines, to say in words what a step changed (lastChange()).
  const lines = () => (document.body?.innerText || '').split('\n').map((s) => s.trim()).filter(Boolean);
  let changed = '';
  // The place showing `words` (a column, a drop zone, a heading), not inside
  // what's being dragged: the smallest showing exactly them, else containing them.
  const placeNamed = (words, from) => {
    const doc = from.ownerDocument, want = String(words).trim().toLowerCase().replace(/\s+/g, ' ');
    const text = (e) => (e.innerText || '').trim().toLowerCase().replace(/\s+/g, ' ');
    const area = (e) => { const r = e.getBoundingClientRect(); return r.width * r.height; };
    const all = want ? [...doc.body.querySelectorAll('*')].filter((e) => visible(e) && !from.contains(e) && !e.closest('#__izuki_nav')) : [];
    const smallest = (list) => list.sort((a, b) => area(a) - area(b))[0];
    const found = smallest(all.filter((e) => text(e) === want)) || smallest(all.filter((e) => text(e).includes(want)));
    if (!found) throw Error(`Nothing on the page says \u201C${words}\u201D to drop onto. Read the page again.`);
    return found;
  };
  // Where the last select() put its selection (a document, or a field).
  let selDoc = null;
  // A drag under way, a step at a time (dragOn), and a button held down (release).
  let dragging = null, held = null;
  // "right 120", "left 40 down 20": a distance to drag by (to resize or move
  // something), in screen pixels; null when it's a place instead.
  const offsetOf = (s) => {
    const t = String(s).toLowerCase();
    if (!/^\s*((left|right|up|down)\s*\d+\s*(px|pixels)?\s*(,|and)?\s*)+$/.test(t)) return null;
    const by = { x: 0, y: 0 };
    for (const [, way, n] of t.matchAll(/(left|right|up|down)\s*(\d+)/g)) {
      if (way === 'left' || way === 'right') by.x += way === 'left' ? -n : +n; else by.y += way === 'up' ? -n : +n;
    }
    return by;
  };
  // A point inside `el`, `x y` from its top-left, or an error if outside it.
  const pointIn = (el, x, y) => {
    const r = el.getBoundingClientRect();
    if (x >= r.width || y >= r.height) throw Error(`That point is outside it: it is ${Math.round(r.width)}\u00D7${Math.round(r.height)}.`);
    return { x: r.left + x, y: r.top + y };
  };
  const AT = /\bat\s*(\d+)\s*[, x]\s*(\d+)/, ALONG = /^\s*from\s*(\d+)\s*[, x]\s*(\d+)\s*to\s*(\d+)\s*[, x]\s*(\d+)\s*$/i;
  // Izuki's own toolbar (hidden while dragging, then put back) is not the page changing.
  const ours = (n) => !!(n.nodeType === 1 ? n : n.parentElement)?.closest?.('#__izuki_nav');
  const watch = (el) => {
    changed = '';
    let changes = 0;
    const roots = new Set([el.ownerDocument, document, el.getRootNode()]);
    const observers = [...roots].map((r) => { const o = new MutationObserver((l) => { changes += l.filter((m) => !ours(m.target)).length; }); o.observe(r, { subtree: true, childList: true, attributes: true, characterData: true }); return o; });
    return { el, kind: kindOf(el), before: stateKey(el), url: location.href, text: new Set(lines()), changes: () => changes, stop: () => observers.forEach((o) => o.disconnect()), pressed: false };
  };
  // A custom slider: arrow keys, one step at a time, until it reads the target.
  const slide = (el, value) => {
    const want = Number(value), now = () => Number(el.getAttribute('aria-valuenow'));
    if (!Number.isFinite(want) || !el.hasAttribute('aria-valuenow')) return 'Give the slider a number.';
    for (let i = 0; i < 200 && now() !== want; i++) {
      const was = now(), key = was < want ? 'ArrowRight' : 'ArrowLeft';
      for (const type of ['keydown', 'keyup']) el.dispatchEvent(new KeyboardEvent(type, { key, code: key, bubbles: true, cancelable: true, composed: true }));
      const is = now();
      if (is === was) break;
      // Stepped past it: keep whichever is closer.
      if ((was < want) !== (is < want) && is !== want) {
        if (Math.abs(was - want) < Math.abs(is - want)) for (const type of ['keydown', 'keyup']) el.dispatchEvent(new KeyboardEvent(type, { key: key === 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight', bubbles: true, cancelable: true, composed: true }));
        break;
      }
    }
    return now() === want ? 'ok' : `The slider is at ${el.getAttribute('aria-valuetext') || now()}, not ${value}. Read the page again.`;
  };
  // A custom drop-down: opened if need be, then the option with that name
  // chosen (its own list via aria-controls/aria-owns, or the page's).
  const choose = (el, value) => {
    const want = String(value).trim().toLowerCase();
    const options = () => {
      const lists = `${el.getAttribute('aria-controls') || ''} ${el.getAttribute('aria-owns') || ''}`.split(/\s+/).filter(Boolean).map((id) => el.getRootNode().getElementById?.(id)).filter(Boolean);
      return (lists.length ? lists : [el.ownerDocument]).flatMap((l) => [...l.querySelectorAll('[role=option]')]).filter(actionable);
    };
    if (!options().length) el.click();
    const all = options(), text = (o) => (o.innerText || '').trim().toLowerCase();
    const pick = all.find((o) => text(o) === want) || all.find((o) => text(o).includes(want));
    if (!pick) return all.length ? `No option called "${value}" in that list.` : 'The list is opening. Read the page again, then click the option.';
    pending?.stop(); pending = watch(el);
    pick.scrollIntoView({ block: 'nearest' }); pick.click();
    return 'ok';
  };
  const duckedMedia = new Map();
  let duckRestoreTimer;
  const videoIds = new WeakMap();
  let videoSequence = 0;
  const duckMedia = (on) => {
    clearTimeout(duckRestoreTimer);
    if (on) {
      for (const media of document.querySelectorAll('video,audio')) {
        if (duckedMedia.has(media) || media.muted || media.volume < 0.03) continue;
        const was = media.volume, lowered = was * 0.2;
        duckedMedia.set(media, { was, lowered });
        media.volume = lowered;
      }
      duckRestoreTimer = setTimeout(() => duckMedia(false), 50_000);
    } else {
      for (const [media, { was, lowered }] of duckedMedia) {
        if (Math.abs(media.volume - lowered) < 0.001) media.volume = was;
      }
      duckedMedia.clear();
    }
  };
  window.__izukiPage = {
    duckMedia,
    snapshot() {
      targets = new Map();
      const items = []; let n = 0;
      for (const el of new Set(deep(document))) {
        if (items.length >= 70) break;
        // A file input is usually hidden behind a styled button: still listed, so an upload can be seen.
        const hiddenFile = el.matches('input[type=file]') && el.isConnected && framesShown(el);
        if ((!actionable(el) && !hiddenFile) || privateField(el) || el.type === 'hidden' || bareList(el)) continue;
        const name = label(el), kind = kindOf(el);
        if (!name && !['field', 'file upload', 'menu', 'slider', 'checkbox', 'choice', 'switch', 'drawing area'].includes(kind)) continue;
        targets.set(++n, { el, label: name });
        const state = stateOf(el);
        items.push(`${n}. [${kind}${state.length ? ', ' + state.join(', ') : ''}] ${name || '(empty)'}${valueOf(el)}`);
      }
      return JSON.stringify({ title: document.title || '', url: location.href,
        text: (document.body?.innerText || '').replace(/\n{3,}/g, '\n\n').slice(0, 9000), items,
        password: [...document.querySelectorAll('input[type=password]')].some(visible) });
    },
    // A frame its own parent can't read into (another site's): browser.rs
    // asks it directly. The page itself, and frames their parent can read,
    // are false: the parent's look already lists them (a site's frame lists
    // its own same-site frames, so they aren't numbered twice).
    outside() {
      if (window === window.top) return false;
      try { void window.parent.document.body; return false; } catch { return true; }
    },
    // What's filled in now, of the things last listed (browser.rs filled): no renumbering.
    filled() {
      return [...targets.values()].map(({ el, label: name }) => {
        const v = el.isConnected ? valueOf(el) : '';
        return v ? `${name || '(empty)'}${v}` : '';
      }).filter(Boolean).join('\n');
    },
    // Item n as the person reads it ("button “Add box”"): numbers change with the page, names don't.
    named(n) { const t = targets.get(n); return t ? `${kindOf(t.el)} \u201C${t.label || '(empty)'}\u201D` : ''; },
    click(n) {
      try {
        const el = resolve(n);
        if (el.tagName === 'SELECT') return 'That is a drop-down list: choose with [TYPE: n | the option you want].';
        el.scrollIntoView({ block: 'center' });
        pending?.stop(); pending = watch(el);
        el.click(); return 'ok';
      } catch (e) { return String(e.message); }
    },
    // After the page settled, did the click do what that control does?
    // 'ok'; 'retry' when a control with its own state didn't change (Izuki
    // then presses it the other way, press()); 'unchanged' when nothing did.
    verify() {
      const p = pending;
      if (!p) return 'ok';
      const own = stateKey(p.el) !== p.before, page = location.href !== p.url || p.changes() > 0;
      const done = (v) => { changed = location.href !== p.url ? '' : lines().filter((l) => !p.text.has(l)).slice(0, 3).join(' / ').slice(0, 200); p.stop(); pending = null; return v; };
      if (stateful(p.el, p.kind) ? own : own || page) return done('ok');
      if (stateful(p.el, p.kind) && !p.pressed && p.el.isConnected) return 'retry';
      return done('unchanged');
    },
    // New text the last checked step brought onto the same page ('' if none or a new page).
    lastChange() { return changed; },
    // The real file input behind item n: a styled button or label often
    // fronts a hidden one (browser.rs hands it its file). Throws if none.
    // `watching`: the page is watched from here, so lastChange() can say what the file did.
    fileInput(n, watching) {
      const input = this.fileFor(n);
      if (watching) { pending?.stop(); pending = watch(input); }
      return input;
    },
    fileFor(n) {
      const t = targets.get(n);
      if (!t || !t.el.isConnected || !framesShown(t.el) || label(t.el) !== t.label) throw Error('The page changed. Read it again before acting.');
      const el = t.el, isFile = (x) => !!x?.matches?.('input[type=file]');
      if (isFile(el)) return el;
      const own = [el.control, el.querySelector?.('input[type=file]'), el.closest?.('label')?.control].find(isFile);
      if (own) return own;
      // Only nearby, and only a control that says it uploads: an unrelated
      // button must never stand for the file field on the approval card.
      const saysUpload = /upload|attach|choose|browse|select file|add file|file/i.test(label(el));
      for (let p = el.parentElement, i = 0; saysUpload && p && i < 3; p = p.parentElement, i++) {
        const near = p.querySelectorAll('input[type=file]');
        if (near.length === 1) return near[0];
        if (near.length > 1) break;
      }
      throw Error('That is not a file upload. Read the page and pick the upload itself.');
    },
    // The names of the files item n now holds ('' if none).
    fileNames(n) { return this.fileList(n).join(', '); },
    // The same, one name each (a name may hold a comma).
    fileList(n) { try { return [...this.fileFor(n).files].map((f) => f.name); } catch { return []; } },
    // Which file input item n stands for, so an approval is for that input ('' if none).
    fileKey(n) {
      try {
        const input = this.fileFor(n), doc = input.ownerDocument;
        return [doc === document ? 'page' : doc.URL, [...doc.querySelectorAll('input[type=file]')].indexOf(input), input.name, input.id, input.accept].join('|');
      } catch { return ''; }
    },
    // A pointer press without a click: for controls that act on mousedown or
    // pointerdown. Only after verify() saw the click change nothing on a
    // control that shows its state, so it can't do the same thing twice.
    press() {
      const p = pending;
      if (!p || !p.el.isConnected) return 'gone';
      p.pressed = true;
      const r = p.el.getBoundingClientRect();
      const at = { bubbles: true, cancelable: true, composed: true, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerType: 'mouse', isPrimary: true };
      for (const [Kind, type] of [[PointerEvent, 'pointerdown'], [MouseEvent, 'mousedown'], [PointerEvent, 'pointerup'], [MouseEvent, 'mouseup']]) p.el.dispatchEvent(new Kind(type, at));
      return 'ok';
    },
    // Drag item n onto item `onto` (a number), onto the place showing those
    // words (a column, a drop zone: they're seldom controls), or by a distance
    // ("right 120 down 40": to resize or move it), with the events a person's
    // pointer makes: the page's own drag-and-drop for a draggable item,
    // otherwise a press, a move across and a release. This presses; dragOn()
    // does the rest a step at a time, so a page that waits between them (a
    // hold before dragging, a move per frame) sees a hand, not a jump.
    drag(n, onto) {
      if (dragging) dragging.end();
      // Izuki's own toolbar floats over the page: out of the way while dragging,
      // or the page sees the pointer over it instead of the list.
      const nav = document.getElementById('__izuki_nav'), shown = nav?.style.visibility ?? '';
      if (nav) nav.style.visibility = 'hidden';
      const restore = () => { if (nav) nav.style.visibility = shown; };
      try {
        const from = resolve(n), route = typeof onto === 'string' ? ALONG.exec(onto) : null;
        const by = route || typeof onto === 'number' ? null : offsetOf(onto);
        const to = by || route ? null : typeof onto === 'number' ? resolve(onto) : placeNamed(onto, from);
        if (from === to) { restore(); return 'Pick two different things: what to drag, and where to drop it.'; }
        if (to && to.ownerDocument !== from.ownerDocument) { restore(); return 'Those two are in different parts of the page (one is inside a frame). Pick two in the same part.'; }
        if (by && !by.x && !by.y) { restore(); return 'Say how far to drag it, e.g. right 120.'; }
        from.scrollIntoView({ block: 'center' });
        const doc = from.ownerDocument;
        if (to) { const box = to.getBoundingClientRect(); if (box.bottom < 0 || box.top > doc.defaultView.innerHeight) to.scrollIntoView({ block: 'nearest' }); }
        const centre = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
        const a = route ? pointIn(from, +route[1], +route[2]) : centre(from);
        const b = route ? pointIn(from, +route[3], +route[4]) : by ? { x: a.x + by.x, y: a.y + by.y } : centre(to), hit = (p) => doc.elementFromPoint(p.x, p.y) || to || from;
        const along = (i, of) => ({ x: a.x + (b.x - a.x) * i / of, y: a.y + (b.y - a.y) * i / of });
        const start = from.getBoundingClientRect(), steps = [];
        let cancel = () => {};
        // Before the drop: the place is still on the page, and what the hand is
        // over is that place or in it (a list that reorders as the hand passes
        // moves the item itself there, so that counts too). Anything else there:
        // the page moved, nothing is dropped.
        const stillThere = () => {
          // A route inside a drawing area: the end must still be on that area.
          if (route) { const over = doc.elementFromPoint(b.x, b.y); return !!over && from.contains(over); }
          if (!to) return true;
          const over = to.isConnected && doc.elementFromPoint(b.x, b.y);
          return !!over && (to.contains(over) || over.contains(to) || from.contains(over) || over.contains(from));
        };
        const MOVED = 'The place to drop it moved or is gone, so nothing was dropped. Read the page again.';
        pending?.stop(); pending = watch(from);
        if (from.getAttribute('draggable') === 'true') {
          const data = new DataTransfer();
          const fire = (el, type, p) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, composed: true, dataTransfer: data, clientX: p.x, clientY: p.y }));
          steps.push(() => fire(from, 'dragstart', a));
          for (let i = 1; i <= 5; i++) steps.push(() => { const p = along(i, 5), over = hit(p); fire(over, 'dragenter', p); fire(over, 'dragover', p); });
          steps.push(() => { if (!stillThere()) { fire(from, 'dragend', b); throw Error(MOVED); } fire(hit(b), 'drop', b); fire(from, 'dragend', b); });
          cancel = () => fire(from, 'dragend', a);
        } else {
          const fire = (el, type, p) => {
            const o = { bubbles: true, cancelable: true, composed: true, button: 0, buttons: type.endsWith('up') ? 0 : 1, clientX: p.x, clientY: p.y, pointerId: 1, pointerType: 'mouse', isPrimary: true };
            el.dispatchEvent(type.startsWith('pointer') ? new PointerEvent(type, o) : new MouseEvent(type, o));
          };
          steps.push(() => { fire(from, 'pointerdown', a); fire(from, 'mousedown', a); });
          for (let i = 1; i <= 10; i++) steps.push(() => { const p = along(i, 10), el = hit(p); fire(el, 'pointermove', p); fire(el, 'mousemove', p); });
          steps.push(() => { if (!stillThere()) { fire(from, 'pointercancel', a); throw Error(MOVED); } const end = hit(b); fire(end, 'pointerup', b); fire(end, 'mouseup', b); });
          cancel = () => fire(from, 'pointercancel', a);
        }
        dragging = { steps, i: 0, from, start, cancel, end: () => { dragging = null; restore(); } };
        return this.dragOn();
      } catch (e) { restore(); return String(e.message); }
    },
    // A drag that can't go on (Izuki lost the page mid-way): let go, put the toolbar back.
    dragCancel() { const d = dragging; if (!d) return 'ok'; try { d.cancel(); } finally { d.end(); } return 'ok'; },
    // The next step of the drag: 'more', or when it's dropped, how far the
    // dragged thing moved and grew ("ok dx dy dw dh", in pixels).
    dragOn() {
      const d = dragging;
      if (!d) return 'The drag was interrupted. Read the page again.';
      try { d.steps[d.i++](); } catch (e) { d.end(); return String(e.message); }
      if (d.i < d.steps.length) return 'more';
      d.end();
      const r = d.from.getBoundingClientRect(), s = d.start;
      return d.from.isConnected ? `ok ${Math.round(r.left - s.left)} ${Math.round(r.top - s.top)} ${Math.round(r.width - s.width)} ${Math.round(r.height - s.height)}` : 'ok';
    },
    // Click item n the way `how` says: with ctrl, shift or alt held (to pick
    // several, or a range), a double or right click, or press and hold (then
    // release()). The events a person's mouse makes, with those keys down.
    clickWith(n, how) {
      try {
        const w = String(how).toLowerCase();
        const keys = { ctrlKey: /ctrl|control/.test(w), shiftKey: /shift/.test(w), altKey: /\balt\b/.test(w), metaKey: /meta|cmd|command/.test(w) };
        const kind = /double/.test(w) ? 'double' : /right/.test(w) ? 'right' : /hold|long/.test(w) ? 'hold' : '';
        const spot = AT.exec(w);
        if (!kind && !spot && !Object.values(keys).some(Boolean)) return `Say how to click: ctrl, shift, alt, double, right, hold, or at a point (not \u201C${how}\u201D).`;
        const el = resolve(n);
        el.scrollIntoView({ block: 'center' });
        pending?.stop(); pending = watch(el);
        const r = el.getBoundingClientRect(), button = kind === 'right' ? 2 : 0;
        const p = spot ? pointIn(el, +spot[1], +spot[2]) : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        // At a point, whatever part of it is there gets the click (a map's pin, a layer).
        const under = spot ? el.ownerDocument.elementFromPoint(p.x, p.y) : null;
        if (spot && !(under && el.contains(under))) throw Error('Something else is over that point. Read the page again.');
        const target = under || el;
        const at = { bubbles: true, cancelable: true, composed: true, button, clientX: p.x, clientY: p.y, pointerId: 1, pointerType: 'mouse', isPrimary: true, view: el.ownerDocument.defaultView, ...keys };
        const fire = (type, more = {}) => target.dispatchEvent(new (type.startsWith('pointer') ? PointerEvent : MouseEvent)(type, { ...at, buttons: type.endsWith('down') ? 1 << (button && 1) : 0, ...more }));
        const down = () => { fire('pointerdown'); fire('mousedown'); };
        const up = () => { fire('pointerup'); fire('mouseup'); };
        if (kind !== 'right') el.focus?.({ preventScroll: true });
        down();
        if (kind === 'hold') {
          // Let go only onto the same control, still there and usable; otherwise no click.
          held = (stop) => {
            if (stop) { fire('pointercancel'); return 'The task was stopped while it was held, so it wasn’t clicked.'; }
            const now = el.ownerDocument.elementFromPoint(p.x, p.y);
            if (!target.isConnected || !el.isConnected || el.disabled || el.getAttribute('aria-disabled') === 'true' || !actionable(el) || !(now && (target.contains(now) || now.contains(target)))) {
              fire('pointercancel');
              return 'The control changed while it was held, so it wasn\u2019t clicked. Read the page again.';
            }
            up(); fire('click', { detail: 1 });
            return 'ok';
          };
          return 'hold';
        }
        up();
        if (kind === 'right') { fire('contextmenu'); return 'ok'; }
        fire('click', { detail: 1 });
        if (kind === 'double') { down(); up(); fire('click', { detail: 2 }); fire('dblclick', { detail: 2 }); }
        return 'ok';
      } catch (e) { return String(e.message); }
    },
    // Let go of the button clickWith(n, 'hold') pressed.
    // `stop`: let go without a click (the task was stopped while it was held).
    release(stop) { const h = held; held = null; return h ? h(stop) : 'Nothing was held.'; },
    // Select text as a person sweeps across it: `text` inside item n, or
    // anywhere on the page when n is 0; all of item n when `text` is empty.
    select(n, text) {
      try {
        const want = String(text || '').trim();
        if (!n && !want) return 'Say which text to select.';
        const root = n ? resolve(n) : document.body;
        pending?.stop(); pending = watch(root);
        if (root.matches('input,textarea')) {
          const i = want ? root.value.toLowerCase().indexOf(want.toLowerCase()) : 0;
          if (i < 0) return `\u201C${want}\u201D isn't in that field.`;
          root.focus(); root.setSelectionRange(i, want ? i + want.length : root.value.length);
          selDoc = root;
          return 'ok';
        }
        const doc = root.ownerDocument, nodes = [];
        let all = '';
        const walk = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let t; (t = walk.nextNode());) if (t.parentElement && visible(t.parentElement)) { nodes.push([t, all.length]); all += t.data; }
        if (!nodes.length) return 'There is no text there.';
        let start = 0, end = all.length;
        if (want) {
          // Spaces and line breaks on the page needn't match the words exactly.
          const found = new RegExp(want.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), 'i').exec(all);
          if (!found) return `\u201C${want}\u201D isn't on ${n ? 'that item' : 'the page'}. Read the page again.`;
          start = found.index; end = found.index + found[0].length;
        }
        const place = (i, isEnd) => {
          for (const [node, base] of nodes) if (isEnd ? i <= base + node.data.length : i < base + node.data.length) return [node, i - base];
          const [node, base] = nodes[nodes.length - 1];
          return [node, Math.min(i - base, node.data.length)];
        };
        const range = doc.createRange();
        range.setStart(...place(start, false)); range.setEnd(...place(end, true));
        range.startContainer.parentElement?.scrollIntoView({ block: 'center' });
        const s = doc.getSelection(); s.removeAllRanges(); s.addRange(range);
        selDoc = doc;
        return 'ok';
      } catch (e) { return String(e.message); }
    },
    // What is selected now (after select()).
    selected() {
      if (selDoc?.matches?.('input,textarea')) return selDoc.value.slice(selDoc.selectionStart, selDoc.selectionEnd);
      return String(selDoc?.getSelection?.() || '');
    },
    type(n, value, submit) {
      try {
        const el = resolve(n);
        pending?.stop(); pending = null; changed = '';
        // A file can't be typed into a page; the person picks it.
        if (kindOf(el) === 'file upload') return 'That is a file upload: use [UPLOAD: n | the file] instead.';
        if (kindOf(el) === 'slider' && !el.matches('input')) { el.scrollIntoView({ block: 'center' }); el.focus(); return slide(el, value); }
        if (roleOf(el) === 'combobox' && !el.matches('input,select,textarea,[contenteditable=true]')) { el.scrollIntoView({ block: 'center' }); return choose(el, value); }
        if (!el.matches('input,textarea,select,[contenteditable=true]') || el.readOnly || ['checkbox', 'choice'].includes(kindOf(el))) return 'That is not an editable field.';
        el.scrollIntoView({ block: 'center' }); el.focus();
        if (el.tagName === 'SELECT') {
          // Chosen by what the person reads (or the option's value).
          const want = String(value).trim().toLowerCase();
          const option = [...el.options].find((o) => o.text.trim().toLowerCase() === want || o.value.toLowerCase() === want)
            || [...el.options].find((o) => o.text.trim().toLowerCase().includes(want));
          if (!option || option.disabled) return `No choice called "${value}" in that list.`;
          el.value = option.value;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          return el.value === option.value ? 'ok' : 'The list did not keep that choice. Read the page again.';
        }
        if (el.isContentEditable) el.textContent = value;
        else {
          const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
          Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
        }
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        if ((el.isContentEditable ? el.textContent : el.value) !== value) return 'The field did not keep that text. Read the page again.';
        // A real form submission is one action; synthetic Enter plus submit
        // used to submit some forms twice.
        if (submit) {
          if (!el.form?.requestSubmit) return 'Text entered. Use the visible submit button to finish.';
          // Only a search is sent by typing. Any other form (Send, Pay, Submit
          // an assignment) is finished by pressing its own button, which is
          // checked and asked about like every press (approvals.rs).
          const button = el.form.querySelector('button[type=submit],input[type=submit],button:not([type])');
          const label = String(button?.innerText || button?.value || button?.getAttribute('aria-label') || '').trim();
          const about = [el.type, el.name, el.id, el.placeholder, el.getAttribute('role'), el.getAttribute('aria-label')].join(' ');
          const search = el.type === 'search' || /search|\bq\b|query/i.test(about) || /^(search|go|find|filter)$/i.test(label);
          if (!search) return `Text entered, not sent. To finish, press the form's own button${label ? ` (“${label.slice(0, 40)}”)` : ''} with a click.`;
          el.form.requestSubmit();
        }
        return 'ok';
      } catch (e) { return String(e.message); }
    },
    video(action, expectedVideo) {
      const videos = [...document.querySelectorAll('video')].filter(visible).sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight);
      const v = videos[0];
      if (!v) return JSON.stringify({ error: 'Open a video in the Izuki browser first. Embedded players may need opening on their own website.' });
      if (!videoIds.has(v)) videoIds.set(v, `${Date.now()}-${++videoSequence}`);
      const videoId = `${location.href}|${videoIds.get(v)}|${v.currentSrc}`;
      if (expectedVideo && expectedVideo !== videoId) return JSON.stringify({ error: 'The video changed. Start a new lesson for this video.' });
      if (action === 'pause') v.pause();
      else if (action === 'play') { const p = v.play(); if (p?.catch) p.catch(() => {}); }
      else if (action === 'slow') v.playbackRate = 0.75;
      else if (action === 'normal') v.playbackRate = 1;
      const cues = [...v.textTracks].flatMap((track) => [...(track.activeCues || [])].map((cue) => cue.text || ''));
      const captions = [...new Set([...cues, ...[...document.querySelectorAll('.ytp-caption-segment')].map((e) => e.textContent)])].join(' ').slice(0, 1800);
      const r = v.getBoundingClientRect();
      const left = Math.max(0, r.left), top = Math.max(0, r.top);
      const bounds = { x: left, y: top, w: Math.max(0, Math.min(innerWidth, r.right) - left), h: Math.max(0, Math.min(innerHeight, r.bottom) - top), scale: devicePixelRatio };
      return JSON.stringify({ paused: v.paused, rate: v.playbackRate, time: v.currentTime, title: document.title, url: location.href, captions, videoId, bounds });
    }
  };

  const toolbar = () => {
    if (!document.body || document.getElementById('__izuki_nav')) return;
    const host = document.createElement('div'); host.id = '__izuki_nav';
    host.style.cssText = 'position:fixed;top:8px;left:3%;width:94%;z-index:2147483647;';
    const root = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = '.bar{display:flex;gap:6px;align-items:center;padding:8px;border:1px solid #ffffff30;border-radius:16px;background:#151326ee;color:white;box-shadow:0 8px 25px #0004;font:13px system-ui}button,input{font:inherit;color:inherit;border:1px solid #ffffff20;background:#ffffff0c;border-radius:9px;padding:6px 9px}button{cursor:pointer}button:hover{background:#7c5cff55}input{min-width:60px;flex:1}span{font-weight:600;color:#70dfd5}';
    const bar = document.createElement('form'); bar.className = 'bar';
    const brand = document.createElement('span'); brand.textContent = 'Izuki'; bar.append(brand);
    const button = (text, title, action) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.title = title; b.setAttribute('aria-label', title); b.onclick = action; bar.append(b); };
    button('←', 'Back', () => history.back()); button('→', 'Forward', () => history.forward()); button('↻', 'Reload', () => location.reload());
    const address = document.createElement('input'); address.type = 'text'; address.setAttribute('aria-label', 'Search or enter a web address'); address.value = location.href === 'about:blank' ? '' : location.href; address.placeholder = 'Search or enter a web address'; bar.append(address);
    const go = () => {
      const text = address.value.trim(); if (!text) return;
      let url;
      try { url = new URL(/^https?:\/\//i.test(text) ? text : !/\s/.test(text) && text.includes('.') ? 'https://' + text : 'https://duckduckgo.com/?q=' + encodeURIComponent(text)); } catch { return; }
      if (['http:', 'https:'].includes(url.protocol)) location.href = url.href;
    };
    button('Go', 'Go', go); bar.onsubmit = (e) => { e.preventDefault(); go(); };
    button('−', 'Collapse toolbar', () => { const collapsed = address.hidden; for (const el of bar.children) if (el !== brand && el !== bar.lastChild) el.hidden = !collapsed; });
    root.append(style, bar); document.body.append(host);
  };
  // This runs in every frame (browser.rs reaches a frame from another site
  // through it); the toolbar belongs to the page itself.
  if (window !== window.top) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', toolbar, { once: true }); else toolbar();
})();
