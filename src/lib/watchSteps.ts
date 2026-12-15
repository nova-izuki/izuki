/**
 * Pure helpers behind "Show me once" review (ShowMeOnce.tsx) and the Windows
 * recorder QA lab (tools/windows-qa). No React or Tauri imports, so Node tests
 * can bundle and exercise them directly.
 *
 * watch.rs returns a flat list of strings:
 *   in <app>                      the app the next steps were recorded in
 *   click the "..." <kind>        a step
 *   type "..." into "..."         a step (never a password)
 *   then the window says "..."    a check, not a step (replay.rs plan())
 *
 * A mixed recording can hold several `in` lines and other apps' steps. replay.rs
 * plan() refuses more than one app, so the review pins one app and builds the
 * saved list from that app plus at most one check, kept separate from steps.
 */

export interface WatchAction {
  /** App the step was recorded in, or "" when the recording named none. */
  app: string;
  line: string;
}

export interface ParsedWatch {
  actions: WatchAction[];
  /** Apps that own at least one action, in first-seen order (deduped, case-insensitive). */
  apps: string[];
  /** The last `then the window says "..."` line, or null. */
  check: string | null;
}

export interface ScopeChoice {
  app: string;
  count: number;
}

export interface SavePlan {
  /** The app that was pinned, or "" when the recording named no app. */
  app: string;
  kept: { index: number; action: WatchAction }[];
  /** Exactly what watchSave should store: one `in <app>`, kept steps, optional check. */
  steps: string[];
  check: string | null;
}

export const IN_PREFIX = "in ";
export const CHECK_PREFIX = "then the window says ";

export function sameApp(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** The window title in `then the window says "..."`, or null for any other line. */
export function checkTitle(line: string): string | null {
  const text = line.trim();
  if (!text.startsWith(CHECK_PREFIX)) return null;
  const rest = text.slice(CHECK_PREFIX.length).trim();
  if (rest.length >= 2 && rest.startsWith('"') && rest.endsWith('"')) return rest.slice(1, -1);
  return null;
}

/** A check line is an outcome test, not a click/type step. */
export function isCheckLine(line: string): boolean {
  return line.trim().startsWith(CHECK_PREFIX);
}

/** The button the Izuki recorder panel itself shows to stop watching. */
export function looksLikeStopClick(line: string): boolean {
  return /^click the ["“]Done["”] button$/i.test(line.trim());
}

/**
 * Parse raw watch_stop lines into actions scoped to their `in <app>` marker,
 * the list of apps that have actions, and the final checked outcome.
 * Check and scope lines are never returned as actions.
 */
export function parseWatchLines(lines: string[]): ParsedWatch {
  const actions: WatchAction[] = [];
  const apps: string[] = [];
  let app = "";
  let check: string | null = null;
  for (const raw of lines) {
    const line = typeof raw === "string" ? raw.trim() : "";
    if (!line) continue;
    if (line.startsWith(IN_PREFIX)) {
      const next = line.slice(IN_PREFIX.length).trim();
      // Keep one spelling for an app even if markers change case.
      app = apps.find((known) => sameApp(known, next)) ?? next;
      continue;
    }
    if (line.startsWith(CHECK_PREFIX)) {
      check = line;
      continue;
    }
    actions.push({ app, line });
    if (app && !apps.some((known) => sameApp(known, app))) apps.push(app);
  }
  return { actions, apps, check };
}

/**
 * Join watch_stop segments from Pause/Resume. Scope and action lines stay in
 * order; an earlier stop's check is dropped in favour of the latest one.
 */
export function combineWatchSegments(segments: string[][]): string[] {
  const lines: string[] = [];
  let check: string | null = null;
  for (const segment of segments) {
    for (const raw of segment) {
      const line = typeof raw === "string" ? raw.trim() : "";
      if (!line) continue;
      if (line.startsWith(CHECK_PREFIX)) {
        check = line;
        continue;
      }
      lines.push(line);
    }
  }
  if (check) lines.push(check);
  return lines;
}

/** Apps that own recorded actions, with how many raw steps each owns. */
export function scopeChoices(parsed: ParsedWatch): ScopeChoice[] {
  const choices: ScopeChoice[] = [];
  for (const action of parsed.actions) {
    if (!action.app) continue;
    const known = choices.find((choice) => sameApp(choice.app, action.app));
    if (known) known.count++;
    else choices.push({ app: action.app, count: 1 });
  }
  return choices;
}

/**
 * The app to pin first: the one with the most recorded steps. Ties keep the
 * app seen first. "" when the recording named no app.
 */
export function defaultPinnedApp(parsed: ParsedWatch): string {
  const choices = scopeChoices(parsed);
  let best: ScopeChoice | null = null;
  for (const choice of choices) {
    if (!best || choice.count > best.count) best = choice;
  }
  return best?.app ?? "";
}

/**
 * Build the saved skill from a reviewed recording.
 * - Pins one app: other apps' steps are dropped and at most one `in <app>` is written.
 * - `removed` holds indexes into parsed.actions the person removed.
 * - The check is saved only when it existed and keepCheck is true.
 */
export function savePlan(
  parsed: ParsedWatch,
  pinnedInput: string,
  removed: ReadonlySet<number> = new Set<number>(),
  keepCheck = true
): SavePlan {
  const choices = scopeChoices(parsed);
  const match = pinnedInput ? choices.find((choice) => sameApp(choice.app, pinnedInput)) : undefined;
  const pinned = match ? match.app : pinnedInput.trim();
  const kept = parsed.actions
    .map((action, index) => ({ index, action }))
    .filter(({ action, index }) => !removed.has(index) && (!pinned || sameApp(action.app, pinned)));
  const check = keepCheck ? parsed.check : null;
  const steps = kept.length
    ? [...(pinned ? [`${IN_PREFIX}${pinned}`] : []), ...kept.map(({ action }) => action.line), ...(check ? [check] : [])]
    : [];
  return { app: pinned, kept, steps, check };
}
