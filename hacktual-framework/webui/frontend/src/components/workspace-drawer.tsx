import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  KeyRound,
  Lightbulb,
  RefreshCw,
  Server,
  ShieldAlert,
  Target as TargetIcon,
  X,
} from "lucide-react";
import { cn, formatBytes, relativeTime } from "@/lib/utils";
import type {
  ChainCard,
  ChainDetailResponse,
  ChainsResponse,
  EngagementState,
  EventsResponse,
  ReflectResponse,
  Screenshot,
  StateEvent,
  StateResponse,
  Target,
  TargetChainsResponse,
  TargetSummary,
  TreeEntry,
} from "@/types/events";

type Props = {
  open: boolean;
  onClose: () => void;
  refreshKey: number; // bump from parent (scan complete) to force re-fetch
};

export function WorkspaceDrawer({ open, onClose, refreshKey }: Props) {
  const [targets, setTargets] = useState<Target[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [summary, setSummary] = useState<TargetSummary | null>(null);
  const [tree, setTree] = useState<TreeEntry[]>([]);
  const [shots, setShots] = useState<Screenshot[]>([]);
  const [engagementState, setEngagementState] = useState<EngagementState | null>(null);
  const [stateExists, setStateExists] = useState(false);
  const [events, setEvents] = useState<StateEvent[]>([]);
  const [reflect, setReflect] = useState<ReflectResponse | null>(null);
  const [reflectLoading, setReflectLoading] = useState(false);
  const [reflectError, setReflectError] = useState<string | null>(null);
  const [allChains, setAllChains] = useState<ChainCard[]>([]);
  const [targetChains, setTargetChains] = useState<ChainCard[]>([]);
  const [chainTerms, setChainTerms] = useState<string[]>([]);
  const [chainRaw, setChainRaw] = useState<string | null>(null);
  const [chainDetail, setChainDetail] = useState<ChainCard | null>(null);
  const [chainLoading, setChainLoading] = useState(false);
  const [chainError, setChainError] = useState<string | null>(null);
  const [modalShot, setModalShot] = useState<string | null>(null);
  const [localRefresh, setLocalRefresh] = useState(0);
  // Expanded folder paths. Empty string = root (always expanded).
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set([""]));

  // ── Fetch targets when drawer opens or any refresh fires ──────────────────
  useEffect(() => {
    if (!open) return;
    fetch("/api/targets")
      .then((r) => r.json())
      .then((list: Target[]) => setTargets(list.sort((a, b) => b.mtime - a.mtime)))
      .catch(() => setTargets([]));
  }, [open, refreshKey, localRefresh]);

  // ── Fetch detail when selection changes ───────────────────────────────────
  useEffect(() => {
    if (!selected) return;
    Promise.all([
      fetch(`/api/target/${encodeURIComponent(selected)}/summary`).then((r) => r.json()),
      fetch(`/api/target/${encodeURIComponent(selected)}/tree`).then((r) => r.json()),
      fetch(`/api/target/${encodeURIComponent(selected)}/screenshots`).then((r) => r.json()),
      fetch(`/api/target/${encodeURIComponent(selected)}/state`).then((r) => r.json()),
      fetch(`/api/target/${encodeURIComponent(selected)}/events?limit=80`).then((r) => r.json()),
      fetch("/api/chains").then((r) => r.json()),
      fetch(`/api/target/${encodeURIComponent(selected)}/chains`).then((r) => r.json()),
    ])
      .then(([s, t, sh, st, ev, chains, targetChainResp]: [
        TargetSummary,
        { entries?: TreeEntry[] },
        { screenshots?: Screenshot[] },
        StateResponse,
        EventsResponse,
        ChainsResponse,
        TargetChainsResponse,
      ]) => {
        setSummary(s);
        setTree(t.entries || []);
        setShots(sh.screenshots || []);
        setStateExists(Boolean(st.exists));
        setEngagementState(st.state || null);
        setEvents(ev.events || []);
        setAllChains(chains.chains || []);
        setTargetChains(targetChainResp.chains || []);
        setChainTerms(targetChainResp.terms || []);
        setChainRaw(null);
        setChainDetail(null);
        setChainError(null);
        setReflect(null);
        setReflectError(null);
        // Reset folder expansion to just root + the five default categories
        // so the user lands on a clean view per target.
        setExpanded(new Set([""]));
      })
      .catch(() => {
        setSummary(null);
        setTree([]);
        setShots([]);
        setStateExists(false);
        setEngagementState(null);
        setEvents([]);
        setAllChains([]);
        setTargetChains([]);
        setChainTerms([]);
        setChainRaw(null);
        setChainDetail(null);
        setChainError(null);
        setReflect(null);
        setReflectError(null);
      });
  }, [selected, refreshKey, localRefresh]);

  const runReflect = async () => {
    if (!selected || reflectLoading) return;
    setReflectLoading(true);
    setReflectError(null);
    try {
      const r = await fetch(`/api/target/${encodeURIComponent(selected)}/reflect`, { method: "POST" });
      const body = (await r.json()) as ReflectResponse;
      if (!r.ok || body.ok === false) {
        setReflect(null);
        setReflectError(body.error || `reflect failed (${r.status})`);
        return;
      }
      setReflect(body);
    } catch {
      setReflect(null);
      setReflectError("reflect request failed");
    } finally {
      setReflectLoading(false);
    }
  };

  const openChain = async (id: string) => {
    if (chainLoading) return;
    if (chainDetail?.id === id) {
      setChainDetail(null);
      setChainRaw(null);
      setChainError(null);
      return;
    }
    setChainLoading(true);
    setChainError(null);
    try {
      const r = await fetch(`/api/chains/${encodeURIComponent(id)}`);
      const body = (await r.json()) as ChainDetailResponse;
      if (!r.ok) {
        setChainRaw(null);
        setChainDetail(null);
        setChainError(`chain lookup failed (${r.status})`);
        return;
      }
      setChainDetail(body.chain);
      setChainRaw(body.raw);
    } catch {
      setChainRaw(null);
      setChainDetail(null);
      setChainError("chain lookup request failed");
    } finally {
      setChainLoading(false);
    }
  };

  // ── Build a parent → children map. Server returns a flat list with full
  //    paths; we group by `dirname(path)` so we can render recursively. ─────
  const childrenByParent = useMemo(() => {
    const map = new Map<string, TreeEntry[]>();
    for (const e of tree) {
      const slash = e.path.lastIndexOf("/");
      const parent = slash < 0 ? "" : e.path.slice(0, slash);
      if (!map.has(parent)) map.set(parent, []);
      map.get(parent)!.push(e);
    }
    // Folders first, then alphabetical within each group.
    for (const arr of map.values()) {
      arr.sort((a, b) => {
        if (a.is_dir !== b.is_dir) return a.is_dir ? -1 : 1;
        return a.path.localeCompare(b.path);
      });
    }
    return map;
  }, [tree]);

  const toggleExpand = (path: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  if (!open) return null;

  const rootChildren = childrenByParent.get("") || [];

  return (
    <>
      <aside className="fixed top-0 right-0 h-full w-full sm:w-[420px] z-30 glass-strong border-l border-cyan-400/15 flex flex-col animate-fade-up">
        <div className="flex items-center justify-between px-5 py-4 border-b border-cyan-400/10">
          <div className="flex items-center gap-2 text-cyan-200 font-semibold">
            <Folder className="w-4 h-4" />
            Workspace
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setLocalRefresh((n) => n + 1)}
              className="p-1.5 rounded-md hover:bg-slate-800/60 text-slate-400 hover:text-slate-200"
              title="refresh"
              type="button"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-md hover:bg-slate-800/60 text-slate-400 hover:text-slate-200"
              type="button"
              aria-label="close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Targets list */}
          <div className="px-5 py-3 border-b border-slate-800/60">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">targets</div>
            {targets.length === 0 ? (
              <div className="text-xs text-slate-500 italic">(no targets in workspace/)</div>
            ) : (
              <ul className="space-y-1">
                {targets.map((t) => (
                  <li key={t.name}>
                    <button
                      type="button"
                      onClick={() => setSelected(t.name)}
                      className={cn(
                        "w-full flex items-center justify-between px-2 py-1.5 rounded text-sm transition",
                        selected === t.name
                          ? "bg-cyan-500/15 text-cyan-200 border border-cyan-400/30"
                          : "text-slate-300 hover:bg-slate-800/40",
                      )}
                    >
                      <span className="font-mono truncate">{t.name}</span>
                      <span className="text-[10px] text-slate-500 shrink-0 ml-2">{relativeTime(t.mtime)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Detail */}
          {selected && summary && (
            <div className="px-5 py-4 space-y-4">
              <div>
                <div className="text-cyan-300 font-mono text-sm mb-2 break-all">{selected}</div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(summary.categories).map(([cat, n]) => (
                    <span
                      key={cat}
                      className={cn(
                        "px-2 py-0.5 text-[11px] rounded font-mono border",
                        n > 0
                          ? "border-cyan-500/30 text-cyan-200 bg-cyan-500/5"
                          : "border-slate-700/50 text-slate-500",
                      )}
                    >
                      {cat}: {n}
                    </span>
                  ))}
                  {summary.has_report && (
                    <span className="px-2 py-0.5 text-[11px] rounded font-mono border border-emerald-400/30 text-emerald-200 bg-emerald-500/5 inline-flex items-center gap-1">
                      <FileText className="w-3 h-3" /> report.md
                    </span>
                  )}
                </div>
              </div>

              <StatePanel
                state={engagementState}
                exists={stateExists}
                events={events}
                reflect={reflect}
                reflectLoading={reflectLoading}
                reflectError={reflectError}
                onReflect={runReflect}
              />

              <ChainBrowser
                allChains={allChains}
                targetChains={targetChains}
                terms={chainTerms}
                detail={chainDetail}
                raw={chainRaw}
                loading={chainLoading}
                error={chainError}
                onOpen={openChain}
              />

              {shots.length > 0 && (
                <div>
                  <SectionTitle icon={<Camera className="w-3.5 h-3.5" />}>
                    screenshots ({shots.length})
                  </SectionTitle>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    {shots.map((s) => (
                      <button
                        key={s.path}
                        type="button"
                        onClick={() => setModalShot("/api/screenshot?path=" + encodeURIComponent(s.path))}
                        className="aspect-video bg-slate-900/40 border border-slate-700/50 rounded overflow-hidden hover:border-cyan-400/50 transition"
                      >
                        <img
                          src={"/api/screenshot?path=" + encodeURIComponent(s.path)}
                          alt={s.dir}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <SectionTitle icon={<Folder className="w-3.5 h-3.5" />}>files</SectionTitle>
                {rootChildren.length === 0 ? (
                  <div className="text-xs text-slate-500 italic mt-1">(empty)</div>
                ) : (
                  <ul className="mt-1 font-mono text-xs">
                    {rootChildren.map((entry) => (
                      <TreeNode
                        key={entry.path}
                        entry={entry}
                        depth={0}
                        expanded={expanded}
                        toggle={toggleExpand}
                        childrenByParent={childrenByParent}
                      />
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {!selected && (
            <div className="px-5 py-6 text-center text-slate-500 text-sm">
              click a target to inspect its workspace
            </div>
          )}
        </div>
      </aside>

      {modalShot && (
        <div
          className="fixed inset-0 z-40 bg-black/85 backdrop-blur-sm flex items-center justify-center cursor-zoom-out p-6"
          onClick={() => setModalShot(null)}
        >
          <img src={modalShot} alt="screenshot" className="max-w-[92vw] max-h-[92vh] border border-cyan-500/30 rounded" />
        </div>
      )}
    </>
  );
}

function ChainBrowser({
  allChains,
  targetChains,
  terms,
  detail,
  raw,
  loading,
  error,
  onOpen,
}: {
  allChains: ChainCard[];
  targetChains: ChainCard[];
  terms: string[];
  detail: ChainCard | null;
  raw: string | null;
  loading: boolean;
  error: string | null;
  onOpen: (id: string) => void;
}) {
  const recommended = targetChains.length > 0 ? targetChains : allChains.slice(0, 8);
  return (
    <div className="rounded-lg border border-violet-400/15 bg-slate-950/25 px-3 py-3 space-y-3">
      <div className="flex items-center justify-between">
        <SectionTitle icon={<BookOpen className="w-3.5 h-3.5" />}>chain cards</SectionTitle>
        <span className="text-[10px] text-slate-600 font-mono">
          {targetChains.length > 0 ? `${targetChains.length} match` : `${allChains.length} total`}
        </span>
      </div>

      {terms.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {terms.slice(0, 8).map((term) => (
            <span key={term} className="px-1.5 py-0.5 rounded border border-violet-400/20 text-violet-200 bg-violet-500/5 text-[10px]">
              {term}
            </span>
          ))}
        </div>
      )}

      {recommended.length === 0 ? (
        <div className="text-xs text-slate-500 italic">no chain cards found</div>
      ) : (
        <div className="space-y-1.5">
          {recommended.slice(0, 10).map((chain) => (
            <button
              key={chain.id}
              type="button"
              onClick={() => onOpen(chain.id)}
              className={cn(
                "w-full text-left rounded border px-2 py-2 transition",
                detail?.id === chain.id
                  ? "border-violet-300/50 bg-violet-500/10"
                  : "border-slate-700/50 bg-slate-900/25 hover:border-violet-400/40 hover:bg-violet-500/5",
              )}
            >
              <div className="font-mono text-xs text-violet-200 truncate">{chain.id}</div>
              <div className="text-xs text-slate-300 truncate">{chain.name}</div>
              {chain.techs.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {chain.techs.slice(0, 4).map((tech) => (
                    <span key={tech} className="text-[10px] text-slate-500 border border-slate-700/50 rounded px-1">
                      {tech}
                    </span>
                  ))}
                  {chain.techs.length > 4 && <span className="text-[10px] text-slate-600">+{chain.techs.length - 4}</span>}
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {loading && <div className="text-xs text-slate-500 italic">loading card...</div>}
      {error && <div className="text-xs text-red-300">{error}</div>}

      {detail && raw && (
        <div className="rounded border border-slate-700/50 bg-slate-950/40 overflow-hidden">
          <div className="px-2 py-1.5 border-b border-slate-700/50 text-xs text-slate-200 font-medium">
            {detail.name}
          </div>
          <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words p-2 text-[11px] leading-relaxed text-slate-300 font-mono">
            {raw}
          </pre>
        </div>
      )}
    </div>
  );
}

function StatePanel({
  state,
  exists,
  events,
  reflect,
  reflectLoading,
  reflectError,
  onReflect,
}: {
  state: EngagementState | null;
  exists: boolean;
  events: StateEvent[];
  reflect: ReflectResponse | null;
  reflectLoading: boolean;
  reflectError: string | null;
  onReflect: () => void;
}) {
  const services = Object.entries(state?.services || {});
  const creds = state?.current_creds || [];
  const vulns = state?.vulns_confirmed || [];
  const captures = state?.captures || [];
  const files = state?.files_of_interest || [];
  const tech = state?.tech_stack || [];
  const attempts = state?.attempts_log || [];
  const recentAttempts = attempts.slice(-5).reverse();
  const recentEvents = events.slice(-5).reverse();
  const failures = countFailures(events);

  if (!exists || !state) {
    return (
      <div className="rounded-lg border border-slate-700/50 bg-slate-900/25 px-3 py-3">
        <div className="flex items-center justify-between">
          <SectionTitle icon={<Activity className="w-3.5 h-3.5" />}>state</SectionTitle>
          <ReflectButton loading={reflectLoading} disabled onClick={onReflect} />
        </div>
        <div className="text-xs text-slate-500 italic mt-2">
          no state.json yet
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-cyan-500/15 bg-slate-950/25 px-3 py-3 space-y-3">
      <div className="flex items-center justify-between">
        <SectionTitle icon={<Activity className="w-3.5 h-3.5" />}>state</SectionTitle>
        <div className="flex items-center gap-2">
          {state.last_updated && (
            <span className="text-[10px] text-slate-600 font-mono">
              {shortDate(state.last_updated)}
            </span>
          )}
          <ReflectButton loading={reflectLoading} disabled={false} onClick={onReflect} />
        </div>
      </div>

      {state.objective && (
        <div className="text-xs text-slate-400 leading-relaxed line-clamp-2">
          {state.objective}
        </div>
      )}

      <div className="grid grid-cols-2 gap-1.5">
        <Metric icon={<Server className="w-3 h-3" />} label="services" value={services.length} />
        <Metric icon={<KeyRound className="w-3 h-3" />} label="creds" value={creds.length} />
        <Metric icon={<ShieldAlert className="w-3 h-3" />} label="vulns" value={vulns.length} />
        <Metric icon={<TargetIcon className="w-3 h-3" />} label="captures" value={captures.length} />
      </div>

      {tech.length > 0 && (
        <CompactBlock title="tech">
          <div className="flex flex-wrap gap-1">
            {tech.slice(0, 10).map((t) => (
              <span key={t} className="px-1.5 py-0.5 rounded border border-cyan-500/20 text-cyan-200 bg-cyan-500/5">
                {t}
              </span>
            ))}
            {tech.length > 10 && <span className="text-slate-600">+{tech.length - 10}</span>}
          </div>
        </CompactBlock>
      )}

      {services.length > 0 && (
        <CompactBlock title="services">
          {services.slice(0, 5).map(([host, svc]) => (
            <MiniRow
              key={host}
              left={host}
              right={[svc.service, svc.version].filter(Boolean).join(" ") || "-"}
            />
          ))}
        </CompactBlock>
      )}

      {creds.length > 0 && (
        <CompactBlock title="creds">
          {creds.slice(0, 4).map((cred, idx) => (
            <MiniRow
              key={`${cred.identity || "cred"}-${idx}`}
              left={`${cred.identity || "unknown"}${cred.type ? ` [${cred.type}]` : ""}`}
              right={cred.value || ""}
            />
          ))}
        </CompactBlock>
      )}

      {vulns.length > 0 && (
        <CompactBlock title="confirmed vulns">
          {vulns.slice(0, 4).map((vuln, idx) => (
            <MiniRow
              key={`${vuln.title || "vuln"}-${idx}`}
              left={vuln.title || vuln.description || "unnamed finding"}
              right={vuln.severity || vuln.status || ""}
            />
          ))}
        </CompactBlock>
      )}

      {files.length > 0 && (
        <CompactBlock title="files of interest">
          {files.slice(0, 4).map((file, idx) => (
            <MiniRow
              key={`${file.path || "file"}-${idx}`}
              left={basename(file.path || "")}
              right={file.next_step || ""}
            />
          ))}
        </CompactBlock>
      )}

      {(recentAttempts.length > 0 || recentEvents.length > 0) && (
        <CompactBlock title="recent attempts">
          {(recentAttempts.length > 0 ? recentAttempts : recentEvents).slice(0, 5).map((attempt, idx) => (
            <div key={idx} className="border-l border-slate-700/60 pl-2 py-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className={cn("text-[10px] uppercase", failureTone(attempt.failure_class || ""))}>
                  {attempt.failure_class || attempt.kind || "event"}
                </span>
                {attempt.ts && <span className="text-[10px] text-slate-600">{shortDate(attempt.ts)}</span>}
              </div>
              <div className="text-xs text-slate-400 truncate">
                {attempt.action || attempt.command || String(attempt.kind || "")}
              </div>
            </div>
          ))}
        </CompactBlock>
      )}

      {failures.length > 0 && (
        <CompactBlock title="failure classes">
          <div className="flex flex-wrap gap-1">
            {failures.map(([name, count]) => (
              <span key={name} className={cn("px-1.5 py-0.5 rounded border text-[10px]", failureBadgeTone(name))}>
                {name}: {count}
              </span>
            ))}
          </div>
        </CompactBlock>
      )}

      {(reflect || reflectError || reflectLoading) && (
        <ReflectPanel reflect={reflect} loading={reflectLoading} error={reflectError} />
      )}
    </div>
  );
}

function ReflectButton({
  loading,
  disabled,
  onClick,
}: {
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center gap-1 rounded border px-2 py-1 text-[10px] font-medium transition",
        disabled || loading
          ? "border-slate-700/50 text-slate-600 cursor-not-allowed"
          : "border-amber-400/30 text-amber-200 bg-amber-500/5 hover:bg-amber-500/10 hover:border-amber-300/50",
      )}
      title="run reflect for alternative angles"
    >
      <Lightbulb className={cn("w-3 h-3", loading && "animate-pulse")} />
      {loading ? "thinking" : "reflect"}
    </button>
  );
}

function ReflectPanel({
  reflect,
  loading,
  error,
}: {
  reflect: ReflectResponse | null;
  loading: boolean;
  error: string | null;
}) {
  const angles = reflect?.angles || [];
  return (
    <div className="rounded border border-amber-400/20 bg-amber-500/[0.03] px-3 py-2 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-amber-200">
          <Lightbulb className="w-3.5 h-3.5" />
          reflect
        </div>
        {typeof reflect?.captures_recorded === "number" && (
          <span className="text-[10px] text-slate-600 font-mono">
            captures {reflect.captures_recorded}
          </span>
        )}
      </div>

      {loading && (
        <div className="text-xs text-slate-500 italic">reading recent attempts...</div>
      )}

      {error && (
        <div className="text-xs text-red-300 whitespace-pre-wrap break-words">{error}</div>
      )}

      {!loading && !error && reflect && angles.length === 0 && (
        <div className="text-xs text-slate-500 italic">
          no concrete angles yet; recent state may be too sparse
        </div>
      )}

      {reflect?.tech_keywords && reflect.tech_keywords.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {reflect.tech_keywords.slice(0, 8).map((kw) => (
            <span key={kw} className="px-1.5 py-0.5 rounded border border-slate-700/50 text-slate-400 text-[10px]">
              {kw}
            </span>
          ))}
        </div>
      )}

      {angles.slice(0, 5).map((angle, idx) => (
        <div key={`${angle.title || "angle"}-${idx}`} className="rounded border border-slate-700/50 bg-slate-950/25 p-2 space-y-1">
          <div className="flex gap-2">
            <span className="text-amber-300 font-mono text-xs shrink-0">{idx + 1}</span>
            <div className="min-w-0">
              <div className="text-xs text-slate-200 font-medium leading-snug">
                {angle.title || "Untitled angle"}
              </div>
              {angle.why_different && (
                <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                  {angle.why_different}
                </div>
              )}
            </div>
          </div>
          {angle.first_command && (
            <pre className="text-[11px] text-cyan-200 bg-slate-900/45 border border-slate-700/40 rounded px-2 py-1 overflow-x-auto whitespace-pre-wrap break-all">
              {angle.first_command}
            </pre>
          )}
          {angle.expected_signal && (
            <div className="text-[11px] text-emerald-300/80 leading-snug">
              signal: {angle.expected_signal}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded border border-slate-700/50 bg-slate-900/30 px-2 py-1.5 flex items-center gap-2">
      <span className="text-cyan-300/80">{icon}</span>
      <span className="text-[10px] uppercase tracking-wider text-slate-500">{label}</span>
      <span className="ml-auto text-sm font-mono text-slate-200">{value}</span>
    </div>
  );
}

function CompactBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-slate-600 mb-1">{title}</div>
      <div className="font-mono text-xs space-y-1">{children}</div>
    </div>
  );
}

function MiniRow({ left, right }: { left: string; right: string }) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <span className="text-slate-300 truncate">{left}</span>
      {right && <span className="ml-auto text-slate-500 truncate max-w-[45%]">{right}</span>}
    </div>
  );
}

function countFailures(events: StateEvent[]): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const event of events) {
    const cls = typeof event.failure_class === "string" ? event.failure_class : "";
    if (!cls || cls === "ok") continue;
    counts.set(cls, (counts.get(cls) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
}

function failureTone(name: string): string {
  if (!name || name === "ok") return "text-emerald-400/80";
  if (name.includes("auth")) return "text-amber-300";
  if (name.includes("timeout") || name.includes("network")) return "text-sky-300";
  return "text-red-300";
}

function failureBadgeTone(name: string): string {
  if (name.includes("auth")) return "border-amber-400/30 text-amber-200 bg-amber-500/5";
  if (name.includes("timeout") || name.includes("network")) return "border-sky-400/30 text-sky-200 bg-sky-500/5";
  return "border-red-400/30 text-red-200 bg-red-500/5";
}

function shortDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value.slice(0, 16);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ── Recursive tree node ─────────────────────────────────────────────────────
type TreeNodeProps = {
  entry: TreeEntry;
  depth: number;
  expanded: Set<string>;
  toggle: (path: string) => void;
  childrenByParent: Map<string, TreeEntry[]>;
};

function TreeNode({ entry, depth, expanded, toggle, childrenByParent }: TreeNodeProps) {
  const isOpen = expanded.has(entry.path);
  const kids = childrenByParent.get(entry.path) || [];
  const name = basename(entry.path);

  // Cap visual indent so deep paths don't overflow the drawer width.
  const indent = Math.min(depth, 5) * 12;

  return (
    <li>
      {entry.is_dir ? (
        <button
          type="button"
          onClick={() => toggle(entry.path)}
          className="w-full text-left flex items-center gap-1 py-0.5 px-1 rounded hover:bg-slate-800/40 text-cyan-400/85"
          style={{ paddingLeft: `${indent + 4}px` }}
        >
          {isOpen ? (
            <ChevronDown className="w-3 h-3 shrink-0 opacity-70" />
          ) : (
            <ChevronRight className="w-3 h-3 shrink-0 opacity-70" />
          )}
          <span className="truncate">{name}/</span>
          {kids.length > 0 && (
            <span className="text-[10px] text-slate-600 ml-auto pr-1 shrink-0">{kids.length}</span>
          )}
        </button>
      ) : (
        <div
          className="flex items-center gap-1 py-0.5 px-1 text-slate-300"
          style={{ paddingLeft: `${indent + 18}px` }}
        >
          <span className="truncate">{name}</span>
          <span className="ml-auto pr-1 text-[10px] text-slate-600 shrink-0">{formatBytes(entry.size)}</span>
        </div>
      )}
      {entry.is_dir && isOpen && kids.length > 0 && (
        <ul>
          {kids.map((c) => (
            <TreeNode
              key={c.path}
              entry={c}
              depth={depth + 1}
              expanded={expanded}
              toggle={toggle}
              childrenByParent={childrenByParent}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

function basename(path: string): string {
  const slash = path.lastIndexOf("/");
  return slash < 0 ? path : path.slice(slash + 1);
}

function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-slate-500">
      {icon}
      {children}
    </div>
  );
}
