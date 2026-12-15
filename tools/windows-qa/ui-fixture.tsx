// Test-only fixture page for the ShowMeOnce real-browser check. It mounts the
// real component and the real store; only the watch_* IPC calls come from the
// scriptable shim (ui-ipc-shim.ts). No Tauri, no real recording, no user data.
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { ShowMeOnce } from "../../src/components/ShowMeOnce";
import { useIzuki } from "../../src/lib/store";

function StatusProbe() {
  const status = useIzuki((s) => s.status);
  return (
    <div data-testid="global-status" style={{ fontSize: 11, minHeight: 15, marginBottom: 8, color: "#9ca3af" }}>
      {status ? `${status.kind}: ${status.message}` : ""}
    </div>
  );
}

function Fixture() {
  useEffect(() => {
    let alive = true;
    let off: (() => void) | undefined;
    void useIzuki
      .getState()
      .bind()
      .then((cleanup) => {
        if (alive) {
          off = cleanup;
          (window as unknown as { __watchUiBind?: boolean }).__watchUiBind = true;
        } else {
          cleanup();
        }
      });
    return () => {
      alive = false;
      off?.();
    };
  }, []);
  return (
    <div
      data-testid="scroll-panel"
      style={{ height: "100vh", overflowY: "auto", background: "#0f0e17", padding: 12, boxSizing: "border-box" }}
    >
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <StatusProbe />
        <ShowMeOnce />
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
