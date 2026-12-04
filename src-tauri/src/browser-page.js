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
  const SEL = 'a[href],button,input,textarea,select,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=menuitemcheckbox],[role=menuitemradio],[role=checkbox],[role=radio],[role=switch],[role=combobox],[role=listbox],[role=option],[role=slider],[role=spinbutton],[role=gridcell],[role=treeitem],[role=textbox],[role=searchbox],[contenteditable=true]';
  // Every control, also inside open shadow parts and same-site frames. A
  // cross-site frame can't be read from the page; the screen view still has it.
  // A see-through or hidden frame shows nothing inside it (checkVisibility
  // never looks past a frame into the page around it, so each frame is asked).
  const framesShown = (el) => {
    for (let w = el.ownerDocument.defaultView; w && w.frameElement; w = w.parent) if (!actionable(w.frameElement)) return false;
    return true;
  };
  const deep = (root, out = []) => {
    out.push(...root.querySelectorAll(SEL));
    for (const host of root.querySelectorAll('*')) if (host.shadowRoot) deep(host.shadowRoot, out);
    for (const frame of root.querySelectorAll('iframe,frame')) { try { if (frame.contentDocument && actionable(frame)) deep(frame.contentDocument, out); } catch {} }
    return out;
  };
  const roleOf = (el) => (el.getAttribute('role') || '').toLowerCase();
  const kindOf = (el) => {
    const r = roleOf(el), t = (el.getAttribute('type') || '').toLowerCase();
    if (el.tagName === 'INPUT' && t === 'file') return 'file upload';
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
    return s;
  };
  const valueOf = (el) => {
    if (el.tagName === 'SELECT') return el.selectedOptions[0] ? ` = ${el.selectedOptions[0].text.trim().slice(0, 80)} (${el.options.length} choices)` : '';
    if (el.matches('input[type=checkbox],input[type=radio],input[type=file]')) return '';
    if (el.matches('input,textarea')) return el.value ? ' = ' + el.value.slice(0, 160) : '';
    const v = el.getAttribute('aria-valuetext') || el.getAttribute('aria-valuenow');
    return v ? ' = ' + v.slice(0, 40) : '';
  };
  const privateField = (el) => el.matches('input[type=password],[autocomplete=current-password],[autocomplete=new-password],[autocomplete=one-time-code],[autocomplete^="cc-"]');
  const byIds = (el, attr) => (el.getAttribute(attr) || '').split(/\s+/).map((id) => (id && el.getRootNode().getElementById?.(id)?.innerText) || '').join(' ').trim();
  // A field's own words: its aria name, what labels it (<label for>, a
  // wrapping label, aria-labelledby), then its text, hint or title.
  const label = (el) => (el.getAttribute('aria-label') || byIds(el, 'aria-labelledby') || [...(el.labels || [])].map((l) => l.innerText).join(' ').trim()
    || (el.matches('input[type=button],input[type=submit],input[type=reset]') ? el.value : el.matches('input,select,textarea') ? '' : el.innerText)
    || el.placeholder || el.title || el.name || '').trim().replace(/\s+/g, ' ').slice(0, 100);
  const resolve = (n) => {
    const t = targets.get(n);
    if (!t || !t.el.isConnected || !actionable(t.el) || !framesShown(t.el) || label(t.el) !== t.label) throw Error('The page changed. Read it again before acting.');
    if (privateField(t.el)) throw Error('Sign in or enter private details yourself in the browser.');
    if (t.el.disabled || t.el.getAttribute('aria-disabled') === 'true') throw Error('That control is disabled.');
    return t.el;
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
        if (!actionable(el) || privateField(el) || el.type === 'hidden') continue;
        const name = label(el), kind = kindOf(el);
        if (!name && !['field', 'file upload', 'menu', 'slider', 'checkbox', 'choice', 'switch'].includes(kind)) continue;
        targets.set(++n, { el, label: name });
        const state = stateOf(el);
        items.push(`${n}. [${kind}${state.length ? ', ' + state.join(', ') : ''}] ${name || '(empty)'}${valueOf(el)}`);
      }
      return JSON.stringify({ title: document.title || '', url: location.href,
        text: (document.body?.innerText || '').replace(/\n{3,}/g, '\n\n').slice(0, 9000), items,
        password: [...document.querySelectorAll('input[type=password]')].some(visible) });
    },
    click(n) {
      try { const el = resolve(n); el.scrollIntoView({ block: 'center' }); el.click(); return 'ok'; }
      catch (e) { return String(e.message); }
    },
    type(n, value, submit) {
      try {
        const el = resolve(n);
        // A file can't be typed into a page; the person picks it.
        if (kindOf(el) === 'file upload') return 'That is a file upload: choose the file yourself in the window it opens, then tell Izuki to carry on.';
        if (!el.matches('input,textarea,select,[contenteditable=true]') || el.readOnly || ['checkbox', 'choice'].includes(kindOf(el))) return 'That is not an editable field.';
        el.scrollIntoView({ block: 'center' }); el.focus();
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
          if (el.form?.requestSubmit) el.form.requestSubmit();
          else return 'Text entered. Use the visible submit button to finish.';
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', toolbar, { once: true }); else toolbar();
})();
