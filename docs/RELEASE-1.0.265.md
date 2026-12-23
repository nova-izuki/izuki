# Izuki 1.0.265: "tell me when Sam emails me", follow-up nudges, and who you're waiting on

What changed in this release:

- **"Tell me when Sam emails me."** Say "tell me when sam@example.com emails me", "let me know when I get an email from Amazon" or "tell me if Professor Okafor replies". Izuki watches your inbox and tells you once their email arrives, with its subject and first line. It works on the PC, the phone, by voice and from Discord. If you say "my boss" or "anyone", Izuki asks who you mean instead of guessing. Asking again tells you how long the watch has left. It follows your email heads-up switch, and "Forget everything" clears it.
- **Follow-up nudges.** If nobody has answered an email Izuki sent for you after three days, you get one heads-up with the exact words to say, like "email sam@example.com a follow-up about Invite". The follow-up is drafted and shown first, and is sent only on your yes. Izuki only says "hasn't answered" when it could really check every Gmail account.
- **Who you're waiting on, in the morning brief.** The PC's morning brief and the phone's "good morning" add a line like "Still waiting for a reply from sam@example.com (“Invite”)". The line is left out while email heads-ups are off, since nothing is checked then.

Tested on this PC:
- 1037 Rust tests, the type check, the conversation checks (117), the phone checks (140 in the apps test, plus the brief and routing checks) and the browser checks passed.
- Tested with made-up emails only. A real email arriving in a real Gmail inbox has not been tried yet.
