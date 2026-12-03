# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.
- File Organizer sorts inside your folders now: a file in Downloads goes to Downloads\Installers (or Documents_and_Notes, Media_and_Assets…), not to a separate Izuki_Organized folder. Every loose file gets a home (3D prints, phone apps, web pages and unknown types too; unknown ones go to Other). Desktop shortcuts stay put. Undo still puts back an organization made with 1.0.228, and removes the old Izuki_Organized folder. (Claude)
- Settings → Izuki's brain: every AI has a "Get a free key" button that opens the exact page; copy the key there and Izuki saves and tests it by itself. Ollama gets "Download Ollama" and OmniRoute "Get OmniRoute". (Claude)
- Settings → Izuki's brain is simpler: with no AI key yet, one big "Get a free Gemini key" button and three steps sit on top; Model and address are folded under Advanced; names show instead of codes ("Google Gemini", not "gemini"). (Claude)
- The Task Stage (the glass panel that shows a running task) moves and resizes: drag it by its top bar (or the small pill when it's folded), drag its bottom-right corner to make it bigger or smaller, and double-click the top bar to put it back. It remembers where you left it. Dragging works even while a task is running. (Claude)
- The Task Stage is easier to read and nicer to use: bigger text, buttons that press in, a soft light on the progress bar while Izuki works, and finished steps that slide in. "Pause after step" is now just "Pause" (Izuki finishes the step it is on, then waits). Pressing Stop now closes it right away. (Claude)

- Verify Groq after pasting a key before reporting it ready; add maximize and restore to floating Island chat; explain local and cloud AI separately on the homepage.

- In the browser side panel, select dropdown options by their visible names and check that the page kept the selection. Set checkboxes to an explicit state instead of blindly toggling them.

- Choose a desktop wake-word model directly, even if it is old or outside Downloads. The Downloads scan recognises recently copied files.

- Edit the display names of custom wake words, or remove a model and undo the removal from the same screen.
