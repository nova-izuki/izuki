# Waiting for the next release

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.
- New **Files** tab: the Smart File Organizer sorts the loose files on your Desktop and in Downloads into one `Izuki_Organized` folder (`Code_Projects`, `Music_Production`, `AI_and_Models`, `Installers`, `Documents_and_Notes`, `Media_and_Assets`). It shows every `original -> new` pair first and only moves after you approve; project folders, hidden files, ordinary folders and files still being written stay put; a name already taken becomes `name_1`; the undo log is written before the first file moves, and **Undo Last Organization** puts every one back. [Freebuff]
- File Organizer fixes: **Organize** now moves only the files you saw in the preview (a file that downloads after you looked stays put), and a user or folder whose name merely starts with "windows" is no longer mistaken for a system folder. [Claude]
- **Think with my PC** (phone and headset, Settings → Other free AIs): when your PC is linked and on, its AI answers your questions (the keys, OmniRoute or Ollama set up there). Words only, nothing happens on the PC; pictures and voice clips still use the phone's own AI, and if the PC can't be reached the phone answers itself. [Claude]
- "Join all my clips into one" works with clips of different sizes, frame rates or no sound (phone + screen recordings): Izuki fits them together instead of making a broken file. [Claude]
- Phone remote control no longer freezes on a weak signal: every request to the PC gives up after a few seconds instead of hanging forever. [Claude]
- Headset: closing the projector (or asking something new) while a hologram or the live space station was loading no longer leaves an empty reply, and the station's dot keeps moving when you ask for it twice. [Claude]
