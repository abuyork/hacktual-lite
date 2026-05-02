import { useCallback, useEffect, useRef, useState } from "react";
import type { FeedItem, ScanConfig, ScanEvent, Session } from "@/types/events";
import { loadBackendSessions, loadSessions, mergeSessions, newSessionId, saveSessions } from "@/lib/sessions-store";

export type ScanState = "idle" | "connecting" | "running" | "stopping" | "done" | "error";

let nextId = 1;
const newId = (): number => nextId++;
const nowS = (): number => Math.floor(Date.now() / 1000);

export function useScanWS() {
  const [sessions, setSessions] = useState<Session[]>(() => loadSessions());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [state, setState] = useState<ScanState>("idle");
  const [hydrated, setHydrated] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const runningIdRef = useRef<string | null>(null); // session ID currently producing events

  useEffect(() => {
    let cancelled = false;
    loadBackendSessions().then((remote) => {
      if (cancelled) return;
      if (remote.length > 0) {
        setSessions((local) => mergeSessions(local, remote));
      }
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist on every change so a tab close doesn't lose history.
  useEffect(() => {
    if (hydrated) saveSessions(sessions);
  }, [sessions, hydrated]);

  // ── Active session derivation ────────────────────────────────────────────
  const activeSession = activeId
    ? sessions.find((s) => s.id === activeId) ?? null
    : null;
  const feed: FeedItem[] = activeSession?.feed ?? [];

  // ── Mutators that always target the running session, not the viewed one ──
  const appendToRunning = useCallback((item: FeedItem) => {
    const id = runningIdRef.current;
    if (!id) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, feed: [...s.feed, item] } : s)),
    );
  }, []);

  const finishRunning = useCallback((status: Session["status"]) => {
    const id = runningIdRef.current;
    if (!id) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status, endedAt: nowS() } : s)),
    );
  }, []);

  const handleEvent = useCallback(
    (ev: ScanEvent) => {
      switch (ev.type) {
        case "started":
          appendToRunning({ id: newId(), kind: "system", text: `▶ scan started — ${ev.target} (${ev.phase})` });
          break;
        case "phase":
          appendToRunning({ id: newId(), kind: "phase", name: ev.name, color: ev.color });
          break;
        case "tool":
          appendToRunning({ id: newId(), kind: "tool", tool: ev.tool, command: ev.command });
          break;
        case "narration":
          appendToRunning({ id: newId(), kind: "narration", text: ev.text });
          break;
        case "tool_result":
          appendToRunning({ id: newId(), kind: "tool-result", preview: ev.preview });
          break;
        case "result":
          appendToRunning({ id: newId(), kind: "result", summary: ev.summary, cost: ev.cost_usd });
          break;
        case "user_followup":
          appendToRunning({ id: newId(), kind: "user-followup", text: ev.text });
          break;
        case "stopping":
          appendToRunning({ id: newId(), kind: "system", text: "■ stopping…" });
          setState("stopping");
          break;
        case "done":
          appendToRunning({ id: newId(), kind: "system", text: `done (exit ${ev.exit_code ?? "?"})` });
          finishRunning("done");
          setState("done");
          break;
        case "error":
          appendToRunning({ id: newId(), kind: "error", text: ev.message });
          finishRunning("error");
          setState("error");
          break;
        case "raw":
          appendToRunning({ id: newId(), kind: "system", text: ev.text });
          break;
      }
    },
    [appendToRunning, finishRunning],
  );

  // ── Public API ──────────────────────────────────────────────────────────
  const start = useCallback(
    (cfg: ScanConfig) => {
      if (wsRef.current) return; // a scan is already running
      if (!cfg.target.trim()) return;
      if (!cfg.authorized) return;

      // Create a new session and make it active.
      const session: Session = {
        id: newSessionId(),
        target: cfg.target.trim(),
        phase: cfg.phase,
        startedAt: nowS(),
        status: "running",
        feed: [
          {
            id: newId(),
            kind: "user-msg",
            text: `pentest ${cfg.target.trim()}${cfg.phase !== "full" ? ` (${cfg.phase})` : ""}${cfg.note.trim() ? `\n${cfg.note.trim()}` : ""}`,
          },
        ],
      };
      setSessions((prev) => [...prev, session]);
      setActiveId(session.id);
      runningIdRef.current = session.id;
      setState("connecting");

      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      const url = `${proto}//${location.host}/ws/scan`;

      let ws: WebSocket;
      try {
        ws = new WebSocket(url);
      } catch (e) {
        appendToRunning({ id: newId(), kind: "error", text: `WebSocket failed: ${(e as Error).message}` });
        finishRunning("error");
        setState("error");
        runningIdRef.current = null;
        return;
      }
      wsRef.current = ws;

      ws.onopen = () => {
        setState("running");
        ws.send(JSON.stringify(cfg));
      };

      ws.onmessage = (msg) => {
        try {
          const ev = JSON.parse(msg.data) as ScanEvent;
          handleEvent(ev);
        } catch {
          // ignore malformed frames
        }
      };

      ws.onerror = () => {
        appendToRunning({ id: newId(), kind: "error", text: "websocket error — see server log" });
      };

      ws.onclose = (e) => {
        wsRef.current = null;
        if (e.code !== 1000 && e.code !== 1001) {
          appendToRunning({ id: newId(), kind: "system", text: `websocket closed (code=${e.code})` });
        }
        // If still running by our state machine, mark done now.
        setState((s) => {
          if (s === "running" || s === "connecting" || s === "stopping") {
            finishRunning("done");
            return "done";
          }
          return s;
        });
        runningIdRef.current = null;
      };
    },
    [appendToRunning, finishRunning, handleEvent],
  );

  const stop = useCallback(() => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ action: "stop" }));
    }
  }, []);

  const sendFollowup = useCallback((text: string) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    const trimmed = text.trim();
    if (!trimmed) return false;
    ws.send(JSON.stringify({ action: "send", text: trimmed }));
    return true;
  }, []);

  const selectSession = useCallback((id: string | null) => {
    setActiveId(id);
  }, []);

  const newScan = useCallback(() => {
    // "New scan" just deselects the current view so the empty state shows.
    // It does not stop a running scan in another session — the WS keeps
    // delivering events to that session in the background.
    setActiveId(null);
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    setActiveId((cur) => (cur === id ? null : cur));
  }, []);

  // ── Cleanup if component unmounts mid-scan ───────────────────────────────
  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  // Whether the *currently viewed* session is the one running a scan.
  const isViewingRunning =
    runningIdRef.current !== null && runningIdRef.current === activeId;

  return {
    state,
    feed,
    sessions,
    activeId,
    runningId: runningIdRef.current,
    isViewingRunning,
    start,
    stop,
    sendFollowup,
    selectSession,
    newScan,
    deleteSession,
  };
}
