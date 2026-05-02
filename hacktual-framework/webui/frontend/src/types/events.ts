/** Server → client event union (mirrors server.py emit shapes). */

export type PhaseColor = "cyan" | "blue" | "yellow" | "red" | "magenta" | "green";

export type ScanEvent =
  | { type: "started"; target: string; phase: string }
  | { type: "phase"; name: string; color: PhaseColor }
  | { type: "tool"; tool: string; command: string }
  | { type: "narration"; text: string }
  | { type: "tool_result"; preview: string }
  | { type: "result"; summary: string; cost_usd: number | null }
  | { type: "user_followup"; text: string }
  | { type: "stopping" }
  | { type: "done"; exit_code: number | null }
  | { type: "error"; message: string }
  | { type: "raw"; text: string };

/** A line in the chat feed — what the UI renders. */
export type FeedItem =
  | { id: number; kind: "user-msg"; text: string }
  | { id: number; kind: "user-followup"; text: string }
  | { id: number; kind: "system"; text: string }
  | { id: number; kind: "phase"; name: string; color: PhaseColor }
  | { id: number; kind: "tool"; tool: string; command: string }
  | { id: number; kind: "narration"; text: string }
  | { id: number; kind: "tool-result"; preview: string }
  | { id: number; kind: "result"; summary: string; cost: number | null }
  | { id: number; kind: "error"; text: string };

/** A persisted scan conversation. */
export type Session = {
  id: string;
  target: string;
  phase: ScanConfig["phase"];
  startedAt: number;        // unix seconds
  endedAt?: number;
  status: "running" | "done" | "error" | "stopped";
  feed: FeedItem[];
};

export type ScanConfig = {
  target: string;
  authorized: boolean;
  phase: "full" | "recon" | "scan" | "exploit" | "report";
  note: string;
};

export type Health = {
  claude_available: boolean;
  container_running: boolean;
  container_status: string;
  scanning: boolean;
};

export type Target = {
  name: string;
  mtime: number;
};

export type TargetSummary = {
  target: string;
  categories: Record<string, number>;
  has_report: boolean;
};

export type TreeEntry = {
  path: string;
  is_dir: boolean;
  size: number;
};

export type Screenshot = {
  path: string;
  dir: string;
  size: number;
};

export type StateCred = {
  identity?: string;
  type?: string;
  value?: string;
  source?: string;
  first_seen?: string;
};

export type StateVuln = {
  title?: string;
  description?: string;
  endpoint?: string;
  status?: string;
  source?: string;
  severity?: string;
  confidence?: string;
  timestamp?: string;
};

export type StateAttempt = {
  ts?: string;
  kind?: string;
  action?: string;
  identity?: string;
  command?: string;
  result?: string;
  failure_class?: string;
};

export type EngagementState = {
  target?: string;
  objective?: string;
  started_at?: string;
  last_updated?: string;
  services?: Record<string, { service?: string; version?: string }>;
  tech_stack?: string[];
  users_found?: string[];
  current_creds?: StateCred[];
  vulns_confirmed?: StateVuln[];
  attempts_log?: StateAttempt[];
  flags?: {
    initial_access?: string | null;
    user?: string | null;
    root?: string | null;
    lateral?: string[];
  };
  captures?: Array<{ slot?: string; value?: string; ts?: string }>;
  files_of_interest?: Array<{ path?: string; next_step?: string; added_at?: string }>;
};

export type StateResponse = {
  target: string;
  exists: boolean;
  state: EngagementState | null;
};

export type StateEvent = Record<string, unknown> & {
  ts?: string;
  kind?: string;
  action?: string;
  command?: string;
  result?: string;
  failure_class?: string;
};

export type EventsResponse = {
  target: string;
  events: StateEvent[];
};

export type ReflectAngle = {
  title?: string;
  why_different?: string;
  first_command?: string;
  expected_signal?: string;
};

export type ReflectResponse = {
  target: string;
  ok?: boolean;
  error?: string;
  tech_keywords?: string[];
  top_endpoints?: Record<string, number>;
  top_identities?: Record<string, number>;
  chains_available?: string[];
  chains_already_pulled?: string[];
  loot_files_untouched?: string[];
  angles?: ReflectAngle[];
  captures_recorded?: number;
  raw?: string;
};

export type ChainCard = {
  id: string;
  name: string;
  techs: string[];
  path?: string;
};

export type ChainsResponse = {
  chains: ChainCard[];
};

export type TargetChainsResponse = {
  target: string;
  terms: string[];
  chains: ChainCard[];
};

export type ChainDetailResponse = {
  chain: ChainCard;
  raw: string;
};
