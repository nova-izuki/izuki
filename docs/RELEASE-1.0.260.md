# Izuki 1.0.260: "ask ChatGPT" right in Izuki, and a Team unread count

What changed in this release:

- **Team tab unread count.** The Team tab shows how many new room messages came in while you were somewhere else, and clears when you open it.
- **"Ask ChatGPT …" answers right in Izuki.** Say or type "ask ChatGPT (or Claude, or Gemini) …" and the app you are signed in to on this PC answers, with no website to drive. Questions about your screen still open the website.
- **Typing works like talking.** "Why is my sound so low?" and "what are they saying?" typed in Talk now get the real answer.
- **Listen for longer.** "Listen to my screen for 2 minutes" works (up to 2 minutes), and Esc stops it.

Tested on this PC:
- A test copy asked your signed-in ChatGPT "what is 6 times 7" (made-up) and showed "ChatGPT says: 42".
- The typed-question rule against sample phrases: sound questions go to the real answer, everyday chat is left alone.
- 1021 Rust tests, the type check, and every panel, phone and voice check.
