# Izuki 1.0.264: Izuki watches for replies, checks the address, and always asks before sending

What changed in this release:

- **Waiting for a reply.** When Izuki sends an email for you, it watches your inbox for the answer. When the person replies, you get a heads-up on the PC and phone with who answered and the first line. Ask "any replies yet?", "who hasn't replied?" or "who am I waiting on?" on the PC, the phone or typed Talk. Izuki stops waiting after two weeks. It follows your email heads-up switch: turn that off and it stops checking. "Forget everything" clears the list.
- **A check on the address.** If an email is going to an address you never typed yourself, the draft says so before you approve it: "you didn't type this address, I picked it". An address Izuki only read in a selected email or an attached file counts as one you didn't type.
- **The phone always asks before it sends.** Emails, invites, posts and moving mail to the bin now always show the full draft on the phone first, like the PC: who it's from, who it's to, everyone on Cc and Bcc, the whole message, and any field the change would empty. Only a yes to that exact draft sends it, and only once. If the same thing was sent a few minutes ago, Izuki tells you before sending again.
- **A yes has to be a real yes, on the PC and phone.** "Yes", "send it", "sure, do it" or "go ahead" approve. "Ok", "great, thanks", "go away", "wait" or a question like "do you send it?" don't. A yes to a later question ("Anything else?" "Yes") never sends an older draft.
- **Every send is confirmed.** After a yes, Izuki says "Done" only when the app confirms it. If it didn't go through, it says so. If no confirmation came back, it tells you to check before asking again instead of guessing.

Tested on this PC:
- 1034 Rust tests, the type check, the conversation checks (117), the phone checks (121 in the apps test) and the browser checks all passed, and GitHub's web, Windows, Android and iPhone builds passed.
- Tested with made-up emails only. A real reply arriving in a real Gmail inbox has not been tried yet.
