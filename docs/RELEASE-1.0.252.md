# Izuki 1.0.252: one chat with your PC, Copilot joins, and a fresh look

What changed in this release:

- **One chat with your PC.** On your phone, open **Your PC chat** (in the tools, or in PC Missions). You see the chat that's open on your PC, live, and you can write into it. Izuki answers there, exactly as if you'd typed it on the PC, with the same approvals.
  - Your PC chat stays where it was, so nothing is moved or lost.
  - If you send two messages quickly, they're answered one after the other, in order.
- **Copilot can use Izuki's hands too.** Connect all now also plugs Izuki into VS Code, so Copilot can ask Izuki to do things on your PC, like Claude, ChatGPT and Gemini already can. Copilot shows in the Team tab's list of AIs.
- **You see when an AI asks Izuki for something,** even with the Team tab closed: "🤝 ChatGPT asked Izuki: …" shows on the Island.
- **PC tabs are easier to see and click** (Freebuff):
  - a glass tab deck with a sliding gradient pick
  - a bigger dock that opens its labels when you reach it, with Alt+1 to 4 shortcuts and Alt+, / Alt+. to move between tabs
  - section links in one slim row you can slide or drag sideways
- **The phone wears midnight glass**, like the PC home: soft aurora light in your app colour, frosted cards, and one violet-to-teal accent (Freebuff).
- **The website's Download buttons** wear the app's violet-blue-teal gradient instead of green (Freebuff).

Tested for real on this PC, in hidden test copies with made-up messages:
- The PC chat: 5 of 5 live checks passed. A phone message lands in the Chat tab, Izuki answers, the phone's copy has both, and two quick messages are answered in order.
- The connector: 12 of 12 live checks passed, including the new status on the Island.
- The release-built izuki.exe answered an AI app correctly as a connector.
- VS Code's add-connector command was tried on a throwaway profile. Adding twice keeps one entry.
- 1008 Rust tests, plus the phone, page, conversation, chat-history and panel checks.
