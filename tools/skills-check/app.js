(() => {
  const $ = (id) => document.getElementById(id);
  const variant = new URLSearchParams(location.search).get("case") || "save";
  document.body.dataset.case = variant;

  const desk = $("desk");
  const welcome = $("welcome");
  const save = $("save");
  const form = $("note-form");
  const error = $("error");

  if (variant === "moved") desk.classList.add("moved");
  if (variant === "restyled") desk.classList.add("restyled");
  if (variant === "resized") desk.classList.add("resized");

  if (variant === "renamed") {
    document.querySelector('label[for="title"]').textContent = "Name";
    document.querySelector('label[for="amount"]').textContent = "Total";
    save.textContent = "Save note";
  }

  if (variant === "decoy") {
    const decoy = document.createElement("button");
    decoy.id = "decoy-save";
    decoy.type = "button";
    decoy.textContent = "Save";
    save.before(decoy);
    decoy.addEventListener("click", () => toast("Nothing to save"));
  }

  if (variant === "modal") {
    welcome.showModal();
  }

  if (variant === "slow") {
    save.disabled = true;
    save.textContent = "Loading";
    setTimeout(() => {
      save.disabled = false;
      save.textContent = "Save";
    }, 1200);
  }

  $("continue").addEventListener("click", () => welcome.close());

  let toastTimer;
  function toast(text) {
    const node = $("toast");
    node.textContent = text;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 2200);
  }

  function render(state) {
    const body = $("notes");
    body.replaceChildren();
    for (const note of state.notes) {
      const row = document.createElement("tr");
      for (const value of [note.title, Number(note.amount).toFixed(2), new Date(note.at).toLocaleTimeString()]) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      body.append(row);
    }
    $("notes-table").hidden = state.notes.length === 0;
    $("empty").hidden = state.notes.length !== 0;
  }

  async function refresh() {
    const response = await fetch("/api/state", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not read notes.");
    render(await response.json());
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.hidden = true;
    const response = await fetch("/api/notes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: $("title").value,
        amount: $("amount").value,
      }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      error.textContent = data.error || "Could not save this note.";
      error.hidden = false;
      return;
    }
    form.reset();
    toast("Saved");
    await refresh();
  });

  $("delete-all").addEventListener("click", async () => {
    error.hidden = true;
    const response = await fetch("/api/delete-all", { method: "POST" });
    if (!response.ok) {
      error.textContent = "Could not delete the notes.";
      error.hidden = false;
      return;
    }
    toast("All notes deleted");
    await refresh();
  });

  refresh()
    .then(() => {
      window.__deskReady = true;
    })
    .catch((err) => {
      error.textContent = err.message;
      error.hidden = false;
    });
})();
