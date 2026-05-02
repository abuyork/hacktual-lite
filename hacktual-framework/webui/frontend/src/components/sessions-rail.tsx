import { useState } from "react";
import { History, MessageSquarePlus, PanelLeftClose, PanelLeftOpen, Radio, Trash2, X } from "lucide-react";
import { cn, relativeTime } from "@/lib/utils";
import type { Session } from "@/types/events";

type Props = {
  sessions: Session[];
  activeId: string | null;
  runningId: string | null;
  onSelect: (id: string | null) => void;
  onNewScan: () => void;
  onDelete: (id: string) => void;
};

export function SessionsRail({
  sessions,
  activeId,
  runningId,
  onSelect,
  onNewScan,
  onDelete,
}: Props) {
  const [open, setOpen] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Newest first.
  const sorted = [...sessions].sort((a, b) => b.startedAt - a.startedAt);

  return (
    <aside
      className={cn(
        "relative z-20 shrink-0 h-full glass border-r border-cyan-400/10 flex flex-col transition-all duration-200",
        open ? "w-64" : "w-12",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-cyan-400/10">
        {open ? (
          <>
            <div className="flex items-center gap-2 text-cyan-200 text-xs font-semibold uppercase tracking-widest">
              <History className="w-3.5 h-3.5" />
              history
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded hover:bg-slate-800/50 text-slate-400 hover:text-slate-100"
              title="collapse"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mx-auto p-1 rounded hover:bg-slate-800/50 text-slate-400 hover:text-slate-100"
            title="expand history"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* New scan button */}
      <button
        type="button"
        onClick={onNewScan}
        className={cn(
          "mx-3 mt-3 mb-1 flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition",
          "border-cyan-400/30 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/15 hover:border-cyan-400/50",
          !open && "px-0",
        )}
        title="new scan"
      >
        <MessageSquarePlus className="w-4 h-4 shrink-0" />
        {open && <span>new scan</span>}
      </button>

      {/* Sessions list */}
      {open && (
        <div className="flex-1 overflow-y-auto px-2 py-2">
          {sorted.length === 0 ? (
            <div className="text-xs text-slate-500 italic px-2 py-4 text-center">
              no scans yet
            </div>
          ) : (
            <ul className="space-y-1">
              {sorted.map((s) => {
                const isActive = s.id === activeId;
                const isRunning = s.id === runningId;
                const showDelete = confirmDelete === s.id;
                return (
                  <li key={s.id}>
                    <div
                      className={cn(
                        "group relative rounded-lg px-2 py-2 cursor-pointer transition border",
                        isActive
                          ? "bg-cyan-500/10 border-cyan-400/30 text-cyan-100"
                          : "border-transparent text-slate-300 hover:bg-slate-800/40 hover:text-slate-100",
                      )}
                      onClick={() => onSelect(s.id)}
                    >
                      <div className="flex items-center gap-1.5">
                        {isRunning && (
                          <Radio className="w-3 h-3 text-emerald-400 animate-pulse-soft shrink-0" />
                        )}
                        <div className="font-mono text-sm truncate flex-1">{s.target}</div>
                        {!showDelete ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDelete(s.id);
                            }}
                            disabled={isRunning}
                            className={cn(
                              "opacity-0 group-hover:opacity-60 hover:opacity-100 transition shrink-0",
                              isRunning && "hidden",
                            )}
                            title="delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        ) : (
                          <div className="flex gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(s.id);
                                setConfirmDelete(null);
                              }}
                              className="text-red-400 text-[10px] px-1.5 py-0.5 rounded border border-red-500/40 hover:bg-red-500/10"
                            >
                              del
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDelete(null);
                              }}
                              className="text-slate-400 text-[10px] hover:text-slate-200"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 flex justify-between">
                        <span>
                          {s.phase !== "full" ? `${s.phase} · ` : ""}
                          {statusBadge(s.status, isRunning)}
                        </span>
                        <span>{relativeTime(s.startedAt)}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </aside>
  );
}

function statusBadge(status: Session["status"], live: boolean): string {
  if (live) return "running";
  switch (status) {
    case "done": return "done";
    case "error": return "error";
    case "stopped": return "stopped";
    case "running": return "running";
  }
}
