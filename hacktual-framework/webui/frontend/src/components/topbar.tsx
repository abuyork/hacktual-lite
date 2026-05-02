import { useEffect, useState } from "react";
import { Activity, Folder, Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { HacktualLogo } from "@/components/ui/logo";
import type { Health } from "@/types/events";

type Props = {
  scanning: boolean;
  onToggleDrawer: () => void;
  drawerOpen: boolean;
};

export function Topbar({ scanning, onToggleDrawer, drawerOpen }: Props) {
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        const r = await fetch("/api/health");
        if (!r.ok) throw new Error("bad status");
        const h = (await r.json()) as Health;
        if (!cancelled) setHealth(h);
      } catch {
        if (!cancelled) setHealth(null);
      }
    };
    refresh();
    const id = setInterval(refresh, 8000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [scanning]);

  const status = (() => {
    if (!health) return { text: "server unreachable", tone: "err" as const };
    if (!health.claude_available) return { text: "AI agent offline", tone: "err" as const };
    if (!health.container_running) return { text: "container stopped", tone: "warn" as const };
    if (scanning || health.scanning) return { text: "scanning", tone: "active" as const };
    return { text: "ready", tone: "ok" as const };
  })();

  return (
    <header className="relative z-10 flex items-center justify-between px-6 py-4 glass border-b border-cyan-500/10">
      <div className="flex items-center gap-3">
        <HacktualLogo className="w-7 h-7 text-cyan-300 drop-shadow-[0_0_6px_rgba(125,211,252,0.5)]" />
        <div className="font-mono text-xl font-bold tracking-wider text-cyan-300 drop-shadow-[0_0_8px_rgba(125,211,252,0.4)]">
          HACKTUAL
        </div>
        <div className="text-xs text-slate-400 hidden sm:block">
          AI Pentest Console <span className="text-slate-600">·</span> v0.2
        </div>
      </div>

      <div className="flex items-center gap-3">
        <StatusPill status={status} />
        <button
          type="button"
          onClick={onToggleDrawer}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition",
            "border glass",
            drawerOpen
              ? "border-cyan-400/40 text-cyan-200"
              : "border-slate-700/60 text-slate-300 hover:border-cyan-500/30 hover:text-cyan-200",
          )}
          aria-label="toggle workspace"
        >
          <Folder className="w-3.5 h-3.5" />
          workspace
        </button>
      </div>
    </header>
  );
}

function StatusPill({ status }: { status: { text: string; tone: "ok" | "warn" | "err" | "active" } }) {
  const tones = {
    ok: "border-emerald-500/40 text-emerald-300",
    warn: "border-amber-500/40 text-amber-300",
    err: "border-red-500/40 text-red-300",
    active: "border-cyan-400/50 text-cyan-200",
  } as const;
  const dot = {
    ok: <ShieldCheck className="w-3.5 h-3.5" />,
    warn: <ShieldAlert className="w-3.5 h-3.5" />,
    err: <ShieldAlert className="w-3.5 h-3.5" />,
    active: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
  }[status.tone];
  return (
    <div className={cn(
      "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border glass",
      tones[status.tone],
    )}>
      {dot}
      <span>{status.text}</span>
    </div>
  );
}

export { Activity };
