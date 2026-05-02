import { useEffect, useRef } from "react";
import { Bot, ChevronRight, Terminal, Trash2, User, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { HacktualLogo } from "@/components/ui/logo";
import type { FeedItem, PhaseColor } from "@/types/events";

const PHASE_CLASS: Record<PhaseColor, string> = {
  cyan:    "border-l-phase-recon   text-phase-recon   bg-phase-recon/5",
  blue:    "border-l-phase-probe   text-phase-probe   bg-phase-probe/5",
  yellow:  "border-l-phase-scan    text-phase-scan    bg-phase-scan/5",
  red:     "border-l-phase-exploit text-phase-exploit bg-phase-exploit/5",
  magenta: "border-l-phase-post    text-phase-post    bg-phase-post/5",
  green:   "border-l-phase-report  text-phase-report  bg-phase-report/5",
};

type ChatFeedProps = {
  feed: FeedItem[];
  idle: boolean;
  onClear?: () => void;
};

export function ChatFeed({ feed, idle, onClear }: ChatFeedProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new items.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 200;
    if (nearBottom) el.scrollTop = el.scrollHeight;
  }, [feed]);

  if (feed.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-6 py-8">
        <div className="glass-strong rounded-3xl px-8 py-10 max-w-xl w-full text-center border-cyan-500/15 shadow-2xl">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-400/20 mb-5">
            <HacktualLogo className="w-10 h-10 text-cyan-300 drop-shadow-[0_0_6px_rgba(125,211,252,0.4)]" />
          </div>
          <h2 className="text-2xl font-semibold mb-3 text-slate-50">
            Which site you want to hack today?
          </h2>
          <p className="text-slate-200/90 leading-relaxed text-[15px]">
            Type a target below, confirm authorization, and Hacktual will drive the engagement —
            <span className="text-cyan-300 font-medium"> recon</span> →
            <span className="text-blue-300 font-medium"> enumeration</span> →
            <span className="text-red-300 font-medium"> exploitation</span> →
            <span className="text-emerald-300 font-medium"> report</span>.
          </p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2 text-left text-sm">
            <Hint label="example.com" sub="full assessment" />
            <Hint label="10.10.11.42" sub="HTB-style box, recon first" />
            <Hint label="api.target.io" sub="scope: API only" />
            <Hint label="juice-shop.local" sub="known vulns, exploit phase" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="relative flex-1 overflow-y-auto">
      {idle && onClear && (
        <button
          type="button"
          onClick={onClear}
          className={cn(
            "sticky top-3 float-right mr-4 z-10 flex items-center gap-1.5",
            "px-2.5 py-1 rounded-md text-xs font-medium",
            "glass border-slate-700/60 text-slate-400 hover:text-slate-100 hover:border-slate-500/60 transition",
          )}
          title="clear chat"
        >
          <Trash2 className="w-3.5 h-3.5" />
          clear
        </button>
      )}
      <div className="px-4 sm:px-8 py-6 space-y-3">
        {feed.map((item) => (
          <FeedRow key={item.id} item={item} />
        ))}
        {!idle && (
          <div className="flex items-center gap-2 text-slate-500 text-xs italic pl-12 animate-pulse-soft">
            <Bot className="w-3.5 h-3.5" />
            hacktual is thinking…
          </div>
        )}
      </div>
    </div>
  );
}

function Hint({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="glass rounded-lg px-3 py-2.5 border-cyan-500/10">
      <div className="font-mono text-cyan-300 text-sm">{label}</div>
      <div className="text-xs text-slate-500">{sub}</div>
    </div>
  );
}

function FeedRow({ item }: { item: FeedItem }) {
  switch (item.kind) {
    case "user-msg":
      return (
        <div className="flex justify-end animate-fade-up">
          <div className="flex items-start gap-2 max-w-[80%]">
            <div className="glass-strong rounded-2xl px-4 py-2.5 border-cyan-400/30 text-cyan-100 font-mono text-sm whitespace-pre-wrap">
              {item.text}
            </div>
            <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center mt-0.5 shrink-0">
              <User className="w-4 h-4 text-cyan-300" />
            </div>
          </div>
        </div>
      );

    case "user-followup":
      return (
        <div className="flex justify-end animate-fade-up">
          <div className="flex items-start gap-2 max-w-[80%]">
            <div className="glass-strong rounded-2xl px-4 py-2.5 border-emerald-400/30 text-emerald-50 font-mono text-sm whitespace-pre-wrap">
              <span className="text-emerald-300/80 text-[10px] uppercase tracking-widest mr-2 align-top">guide</span>
              {item.text}
            </div>
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center mt-0.5 shrink-0">
              <User className="w-4 h-4 text-emerald-300" />
            </div>
          </div>
        </div>
      );

    case "system":
      return (
        <div className="text-slate-500 italic text-xs pl-12 font-mono animate-fade-up">
          {item.text}
        </div>
      );

    case "phase":
      return (
        <div className={cn(
          "glass rounded-r-lg border-l-4 px-4 py-2 my-3 font-mono text-sm font-bold tracking-widest uppercase animate-fade-up",
          PHASE_CLASS[item.color],
        )}>
          ── {item.name} ──
        </div>
      );

    case "tool":
      return (
        <div className="flex items-start gap-2 pl-2 sm:pl-12 animate-fade-up">
          <div className="w-6 h-6 rounded-md bg-slate-800/60 border border-slate-700/50 flex items-center justify-center shrink-0 mt-1">
            <Terminal className="w-3 h-3 text-cyan-400/70" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-slate-500 mb-0.5">{item.tool.toLowerCase()}</div>
            <pre className="font-mono text-sm text-slate-200 bg-slate-900/40 rounded px-3 py-1.5 border border-slate-700/40 overflow-x-auto whitespace-pre-wrap break-all">
              <ChevronRight className="w-3 h-3 inline -mt-0.5 mr-1 text-cyan-400/60" />
              {item.command}
            </pre>
          </div>
        </div>
      );

    case "narration":
      return (
        <div className="flex items-start gap-2 max-w-[88%] animate-fade-up">
          <div className="w-8 h-8 rounded-full bg-slate-800/60 border border-slate-700/50 flex items-center justify-center shrink-0 mt-0.5">
            <Bot className="w-4 h-4 text-cyan-300" />
          </div>
          <div className="glass rounded-2xl px-4 py-2.5 text-slate-200 text-sm leading-relaxed">
            {item.text}
          </div>
        </div>
      );

    case "tool-result":
      return (
        <div className="pl-12 pr-4 animate-fade-up">
          <div className="text-xs text-slate-500 font-mono whitespace-pre-wrap break-all border-l border-slate-700/40 pl-3 py-1">
            {item.preview}
          </div>
        </div>
      );

    case "result":
      return (
        <div className="glass-strong rounded-2xl border-emerald-400/30 border-2 px-5 py-4 my-4 animate-fade-up">
          <div className="flex items-center gap-2 mb-2 text-emerald-300 font-semibold tracking-wider text-sm">
            <HacktualLogo className="w-4 h-4" />
            ASSESSMENT COMPLETE
          </div>
          <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">
            {item.summary || "(no summary)"}
          </div>
          {typeof item.cost === "number" && (
            <div className="mt-3 text-xs text-slate-500 font-mono">
              cost: ${item.cost.toFixed(4)}
            </div>
          )}
        </div>
      );

    case "error":
      return (
        <div className="flex items-start gap-2 text-red-300 animate-fade-up">
          <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <div className="text-sm">{item.text}</div>
        </div>
      );
  }
}
