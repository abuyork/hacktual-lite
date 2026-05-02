import { useEffect, useRef, useState } from "react";
import { Crosshair, Send, ShieldCheck, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScanConfig } from "@/types/events";

type Props = {
  onSubmit: (cfg: ScanConfig) => void;
  onStop: () => void;
  /**
   * Mid-scan guidance handler. When `running` is true, pressing Enter calls
   * this with the textarea contents instead of starting a new scan.
   */
  onSendFollowup: (text: string) => void;
  running: boolean;
};

export function ChatInput({ onSubmit, onStop, onSendFollowup, running }: Props) {
  const [text, setText] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [phase, setPhase] = useState<ScanConfig["phase"]>("full");
  const [note, setNote] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // When the active scan ends, we want focus back on the input for a
  // potential follow-up scan.
  useEffect(() => {
    if (!running) inputRef.current?.focus();
  }, [running]);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (running) {
      // Mid-scan: send as guidance to the running agent.
      onSendFollowup(trimmed);
      setText("");
      return;
    }

    // Idle: starting a new scan — auth gate still applies.
    if (!authorized) {
      // The hint below the input bar tells the user; clicking it opens options.
      setShowOptions(true);
      return;
    }
    onSubmit({ target: trimmed, authorized, phase, note: note.trim() });
    setText("");
    setNote("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // While a scan is running, options are irrelevant — the next message is
  // mid-stream guidance, not a new scan request.
  const showAuthOptions = !running && showOptions;
  const sendDisabled = !text.trim() || (!running && !authorized);

  return (
    <div className="relative z-10 px-4 sm:px-8 pb-5 pt-3">
      <div className="max-w-4xl mx-auto">
        {showAuthOptions && (
          <div className="glass rounded-xl px-4 py-3 mb-2 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-fade-up">
            <Field label="phase">
              <select
                value={phase}
                onChange={(e) => setPhase(e.target.value as ScanConfig["phase"])}
                className="bg-slate-900/60 border border-slate-700/60 rounded-md px-2 py-1.5 text-sm font-mono text-slate-200 focus:border-cyan-400/50 focus:outline-none w-full"
              >
                <option value="full">full</option>
                <option value="recon">recon</option>
                <option value="scan">scan</option>
                <option value="exploit">exploit</option>
                <option value="report">report</option>
              </select>
            </Field>
            <Field label="note">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="extra instructions (optional)"
                maxLength={500}
                className="bg-slate-900/60 border border-slate-700/60 rounded-md px-2 py-1.5 text-sm font-mono text-slate-200 focus:border-cyan-400/50 focus:outline-none w-full placeholder:text-slate-600"
              />
            </Field>
            <Field label="authorization">
              <button
                type="button"
                onClick={() => setAuthorized((v) => !v)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm border transition w-full justify-center",
                  authorized
                    ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200"
                    : "border-slate-700/60 text-slate-400 hover:border-slate-500",
                )}
              >
                <ShieldCheck className={cn("w-4 h-4", authorized ? "text-emerald-300" : "text-slate-500")} />
                {authorized ? "confirmed" : "not confirmed"}
              </button>
            </Field>
          </div>
        )}

        <div
          className={cn(
            "glass-strong rounded-2xl px-4 py-2.5 flex items-center gap-2",
            running ? "border-emerald-400/30" : "border-cyan-400/20",
          )}
        >
          <Crosshair
            className={cn(
              "w-5 h-5 shrink-0",
              running ? "text-emerald-400/80" : "text-cyan-400/70",
            )}
          />
          <textarea
            ref={inputRef}
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={
              running
                ? "send guidance mid-scan. 'try sql injection'"
                : "target hostname, IP, or URL · press Enter to start"
            }
            maxLength={running ? 2000 : 200}
            className="flex-1 bg-transparent border-0 outline-none resize-none text-slate-100 placeholder:text-slate-500 font-mono text-base leading-6 py-1.5 max-h-32 self-center"
          />

          {!running && (
            <button
              type="button"
              onClick={() => setShowOptions((v) => !v)}
              className={cn(
                "px-2.5 py-2 rounded-lg text-xs font-medium transition shrink-0",
                showOptions
                  ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                  : "text-slate-400 hover:text-slate-200 border border-slate-700/0 hover:border-slate-700/50",
              )}
              title="more options"
            >
              options
            </button>
          )}

          {running && (
            <button
              type="button"
              onClick={onStop}
              className="bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-red-200 rounded-lg px-3 py-2 text-sm font-medium transition flex items-center gap-1.5 shrink-0"
              title="stop the running scan"
            >
              <Square className="w-4 h-4" />
              stop
            </button>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={sendDisabled}
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-semibold transition flex items-center gap-1.5 shrink-0",
              !sendDisabled
                ? running
                  ? "bg-emerald-500/90 hover:bg-emerald-400 text-slate-950"
                  : "bg-cyan-500/90 hover:bg-cyan-400 text-slate-950"
                : "bg-slate-800/60 text-slate-500 cursor-not-allowed",
            )}
            title={running ? "send guidance" : (authorized ? "start scan" : "open options to confirm authorization")}
          >
            <Send className="w-4 h-4" />
            {running ? "send" : "scan"}
          </button>
        </div>

        {!running && !authorized && (
          <div className="text-xs text-slate-400 mt-2 px-2 flex items-center gap-1.5">
            <ShieldCheck className="w-3 h-3" />
            authorization required for active scanning — open{" "}
            <button
              onClick={() => setShowOptions(true)}
              className="underline text-cyan-300 hover:text-cyan-200"
            >
              options
            </button>{" "}
            to confirm.
          </div>
        )}

        {running && (
          <div className="text-xs text-slate-400 mt-2 px-2 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse-soft" />
            scan running — your message is queued as the next user turn for the agent
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-widest text-slate-500 font-medium">{label}</span>
      {children}
    </label>
  );
}
