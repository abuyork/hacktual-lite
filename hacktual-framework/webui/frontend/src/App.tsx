import { useEffect, useState } from "react";
import { GenerativeMountainScene } from "@/components/ui/mountain-scene";
import { Topbar } from "@/components/topbar";
import { ChatFeed } from "@/components/chat-feed";
import { ChatInput } from "@/components/chat-input";
import { WorkspaceDrawer } from "@/components/workspace-drawer";
import { SessionsRail } from "@/components/sessions-rail";
import { useScanWS } from "@/hooks/use-scan-ws";
import type { ScanConfig } from "@/types/events";

export default function App() {
  const {
    state,
    feed,
    sessions,
    activeId,
    runningId,
    isViewingRunning,
    start,
    stop,
    sendFollowup,
    selectSession,
    newScan,
    deleteSession,
  } = useScanWS();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Bump only when a scan finishes so the workspace drawer re-fetches.
  // (Refreshing on every event would hammer the API.)
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    if (state === "done" || state === "error") {
      setRefreshKey((n) => n + 1);
    }
  }, [state]);

  // True only when the user is viewing the session that's actively producing
  // events. Drives whether the input bar is in "start scan" mode or "send
  // mid-scan guidance" mode.
  const running =
    isViewingRunning && (state === "running" || state === "connecting" || state === "stopping");
  const idle = !running;

  const handleSubmit = (cfg: ScanConfig) => start(cfg);
  const handleSendFollowup = (text: string) => sendFollowup(text);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-900 text-slate-100">
      {/* 3D background — fixed, behind everything */}
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(125,211,252,0.10),_transparent_70%)]" />
        <GenerativeMountainScene />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/15 via-transparent to-slate-950/55 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Foreground layout: sessions rail (left) + main column + workspace drawer (right) */}
      <div className="relative z-10 flex h-full">
        <SessionsRail
          sessions={sessions}
          activeId={activeId}
          runningId={runningId}
          onSelect={selectSession}
          onNewScan={newScan}
          onDelete={deleteSession}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <Topbar
            scanning={running}
            drawerOpen={drawerOpen}
            onToggleDrawer={() => setDrawerOpen((v) => !v)}
          />

          <main className="flex-1 flex flex-col min-h-0">
            <ChatFeed feed={feed} idle={idle} onClear={undefined} />
          </main>

          <ChatInput
            onSubmit={handleSubmit}
            onStop={stop}
            onSendFollowup={handleSendFollowup}
            running={running}
          />
        </div>
      </div>

      <WorkspaceDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        refreshKey={refreshKey}
      />
    </div>
  );
}
