# Waiting for the next release

- Quest and web chat: a failed key no longer hides the free AI's retry time or connection error, and Settings has a Back to chat button next to the key check. (Dot)

Codex and Freebuff: add one line per change you pushed. Write it in plain
words for the owner, and put your name in brackets. Claude moves these lines
into the next `docs/RELEASE-x.y.z.md` when it releases, then clears this list.

- Izuki knows who it is. Every AI it talks to, on the PC, the phone and the web, is told that Izuki was created by Solomon Nwachukwu, and that the AI model answering (Gemini, Llama or another) comes from a separate company that doesn't own Izuki. Asked which model is answering, it says so. (Claude)
- When Gemini is busy on the phone or web app, Izuki now tries your other connected AIs before giving up, and says what happened in plain words instead of showing Google's error message. The technical details are still in the troubleshooting log. (Claude)
- Meta closed its Llama API in July 2026, so Izuki no longer offers it as a free AI. Llama still works through Groq or NVIDIA. (Claude)
- Paste a whole setup: copy an example from an AI's website (a cURL or Python example, an .env file, JSON or YAML) and paste it into Quick setup on the PC, or into Settings on the phone and web app. Izuki finds the service, address, model and key, shows what it found and what it costs, and saves it only after a real test answers. It never runs anything you paste, and it won't send a key to an address that doesn't belong to that key's service. (Claude)
- Settings › AI now starts with four plain choices: Automatic (Izuki picks and switches when one is busy), Free Only (never an AI that charges you; paid services and unknown online ones are skipped), Local Only (only AI on this PC, nothing leaves it) and Custom (the old order-and-backup choices). On the PC for now; the phone and web app follow. (Claude)
- On the phone, web and Quest apps, a key that stops working (wrong, deleted or out of free uses) no longer leaves you stuck: when none of your AIs can answer, Izuki's free built-in AI answers instead, and the troubleshooting log says why. This is the fix for Meta's Quest review ("stuck unable to interact with the AI companion using the provided key"). (Claude)
- The Quest, phone and web apps can hear you with no key at all. A Quest headset's browser can't turn speech into words by itself, so before this a missing or dead key left it deaf. Now Izuki uses the same open speech model as the PC app, running inside the browser: the first time it downloads once (about 60 MB) and after that it hears you in under a second. Your voice never leaves the device. (Claude)
