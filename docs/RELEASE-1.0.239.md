# Izuki 1.0.239: offline AI on your own PC, and a simpler AI setup

What changed in this release:

- **Offline AI.** Settings → Izuki's brain → "Check my PC" reads your memory, graphics card and free disk space, and picks the AI that runs fast and gives good answers on this PC. One more tap installs Ollama (free) and downloads that model, with a progress bar and a Stop button. When the internet is down, Izuki thinks with it, and opens Ollama itself if it's closed. When you're online, your usual AI and web search work as before.
  - The Ollama installer is only run when Windows confirms it's signed by Ollama Inc.; otherwise it's deleted.
  - Setup keeps going if you close the card; opening it again shows where it is.
- **A simpler "How should Izuki think?" pop-up.** If no AI is set up yet, it offers one choice: free online AI ("Get my free key") or offline AI on this PC. Voice, apps, phone and TV fold under "More to connect later". The ✕ (or Esc) still closes it.
- **On your phone, "Answer for me" has an Auto button.** Settings → Android hands-free controls → Answer for me: one tap sets "Show me the answer here" and "Ask me each time", and Undo puts your old choices back. It never turns on the microphone, the wake word or screen reading.
- **The docked "Stopped." card in Settings no longer shows a grab cursor.**

Not tested yet: a real Ollama install and model download. The PC check was run read-only on a real PC (32 GB memory, no big graphics card → Qwen3 30B-A3B, 18.6 GB); the setup steps were checked in tests, not end to end.
