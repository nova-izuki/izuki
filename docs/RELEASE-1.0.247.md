# Izuki 1.0.247: your Blackboard course in your notes, and far fewer screenshots

What changed in this release:

- **Save a whole Blackboard course to your notes.** Say "save my biology materials to my notes", and Izuki keeps every item you can open, word for word, filed by course and week. This works even on pages that won't let you copy or download.
  - The course's PDFs (slides, readings) go onto your Textbooks shelf, so you can ask "what does page 12 of the week 3 slides say?"
  - Items your teacher hasn't released yet stay locked, and Izuki names them.
  - Items that open in an outside tool, like uCertify labs, are named too, with how to save one: open it and say "save this to my notes".
- **Blackboard works without the Chrome extension.** Izuki reads your grades, announcements and materials through the Izuki browser, where you sign in to Blackboard once, the normal way. If you're not signed in, it opens Blackboard there for you. It never types your password.
- **Smarter notes.**
  - Say "rename this note to Lab 9.3.11" and the note is renamed straight away.
  - Say "make flashcards from my lab 9.3.11 note" and you get flashcards. Izuki finds the note from the numbers you say.
  - Notes from a lab page are named after the page's own heading ("Network Defense 4e — Lab 9.3.11 Configure a Firewall"), not the tab's vague name.
- **Far fewer screenshots in Windows apps.** Izuki looks once, then reads the app's own buttons and labels instead of sending a picture after every click. On a Calculator test: 1 screenshot instead of 5, 69% less data sent to the AI, and the task took 5.2 s instead of 7.1 s.
- **Less AI allowance used in the Izuki browser.** After a click on the same page, only the words that changed are sent: 76% less text over a 7-step test.
- **Fixed: double presses.** When a click's result was small on screen, like a Calculator key, Izuki sometimes pressed it again, so 7 became 77. It now checks the app's own labels first.
- **Bookmarks in the Izuki browser.** Bring yours from Chrome and Edge (addresses and names only, never passwords or history), star pages, or say "open Blackboard".
- **Quick answers from local AI** (Settings → Offline AI, off by default): Ollama answers straight away instead of thinking first.
- **From your phone, "do this on my PC" just does it.** Izuki asks "phone or PC?" only when an Android phone is paired for control too.
- **In VR, "quiz me"** asks practice questions about what's up, and asks the ones you missed more often. (Freebuff)
- Pointing boxes and the overlay follow your app colours. (Freebuff)
- Release checks for the website, the Android app, the Quest preview and the in-app browser can now be run locally with made-up data. (Freebuff)

Tested for real on this PC, in hidden test copies with made-up data:
- Blackboard sign-in through the Izuki browser (a stand-in school site with a made-up cookie): 3/3 pass.
- Rename by voice: "rename my lab 9.3.1 note to …" renamed the 9.3.1 note, not the 9.3.11 one. The flashcards ask reached the flashcard maker. The free starter AI was down at the time (on its side), so no cards were made in that run.
- Bookmarks, including Bring my bookmarks against made-up Chrome and Edge profiles: 16/16 pass. Freebuff's own runs agreed on the browser numbers (#370).
- Not tested against a real Blackboard: that needs the owner's own sign-in.
