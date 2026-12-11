/** What was typed in the Izuki browser's bar: an address opens, anything else is searched. */
export function addressTarget(typed: string): string {
  const t = typed.trim();
  if (/^https?:\/\//i.test(t)) return t;
  // This PC's own servers rarely have a certificate, so https would fail on them.
  if (/^(localhost|127(\.\d{1,3}){3})(:\d+)?([/?#].*)?$/i.test(t)) return `http://${t}`;
  if (!/\s/.test(t) && /^[\w-]+(\.[\w-]+)+(:\d+)?([/?#].*)?$/.test(t)) return `https://${t}`;
  return `https://duckduckgo.com/?q=${encodeURIComponent(t)}`;
}
