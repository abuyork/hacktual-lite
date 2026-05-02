"use strict";

console.log("[hacktual] app.js loaded");

// ── DOM refs ─────────────────────────────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const feed = $("#feed");
const targetsList = $("#targets-list");
const wsDetail = $("#ws-detail");
const statusTag = $("#status-tag");
const healthBox = $("#health");
const healthDot = $("#health-dot");
const healthText = $("#health-text");
const scanBtn = $("#scan-btn");
const stopBtn = $("#stop-btn");
const themeBtn = $("#theme-btn");
const refreshBtn = $("#refresh-btn");
const modal = $("#modal");
const modalImg = $("#modal-img");
const modalClose = $("#modal-close");
const matrixCanvas = $("#matrix");

// ── Matrix rain state — declared before applyTheme() runs to avoid TDZ ───────
let matrixHandle = null;

// ── Theme cycle ──────────────────────────────────────────────────────────────
const THEMES = ["default", "scanlines", "matrix"];
let currentTheme = localStorage.getItem("hacktual-theme") || "default";
applyTheme(currentTheme);

themeBtn.addEventListener("click", () => {
  const idx = THEMES.indexOf(currentTheme);
  currentTheme = THEMES[(idx + 1) % THEMES.length];
  localStorage.setItem("hacktual-theme", currentTheme);
  applyTheme(currentTheme);
});

function applyTheme(theme) {
  document.body.classList.remove("theme-scanlines", "theme-matrix");
  if (theme === "scanlines") document.body.classList.add("theme-scanlines");
  if (theme === "matrix") document.body.classList.add("theme-matrix");
  themeBtn.textContent = "⚙ " + theme;
  if (theme === "matrix") startMatrix();
  else stopMatrix();
}

// ── Matrix rain (only runs when active to save CPU) ─────────────────────────
function startMatrix() {
  if (matrixHandle) return;
  const ctx = matrixCanvas.getContext("2d");
  function resize() {
    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);
  const chars = "ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789";
  const fontSize = 14;
  const cols = Math.floor(matrixCanvas.width / fontSize);
  const drops = Array(cols).fill(1).map(() => Math.random() * -100);
  function draw() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.07)";
    ctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    ctx.fillStyle = "#33ff66";
    ctx.font = fontSize + "px JetBrains Mono, monospace";
    for (let i = 0; i < drops.length; i++) {
      const ch = chars.charAt(Math.floor(Math.random() * chars.length));
      ctx.fillText(ch, i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > matrixCanvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
  }
  matrixHandle = setInterval(draw, 50);
}
function stopMatrix() {
  if (matrixHandle) {
    clearInterval(matrixHandle);
    matrixHandle = null;
    const ctx = matrixCanvas.getContext("2d");
    ctx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
  }
}

// ── Health & target list ─────────────────────────────────────────────────────
async function refreshHealth() {
  try {
    const r = await fetch("/api/health");
    const h = await r.json();
    let cls = "ok", txt = "";
    if (!h.claude_available) {
      cls = "err"; txt = "AI agent offline";
    } else if (!h.container_running) {
      cls = "warn"; txt = "container stopped";
    } else if (h.scanning) {
      cls = "ok scanning"; txt = "scanning";
    } else {
      cls = "ok"; txt = "ready";
    }
    healthBox.className = "health " + cls;
    healthText.textContent = txt;
  } catch (e) {
    healthBox.className = "health err";
    healthText.textContent = "server unreachable";
  }
}

async function refreshTargets() {
  try {
    const r = await fetch("/api/targets");
    const list = await r.json();
    targetsList.innerHTML = "";
    if (!list.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "(no targets in workspace/)";
      targetsList.appendChild(li);
      return;
    }
    list
      .sort((a, b) => b.mtime - a.mtime)
      .forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t.name;
        li.addEventListener("click", () => selectTarget(t.name, li));
        targetsList.appendChild(li);
      });
  } catch (e) {
    targetsList.innerHTML = '<li class="empty">(failed to load targets)</li>';
  }
}

let selectedTarget = null;
async function selectTarget(name, li) {
  selectedTarget = name;
  document.querySelectorAll(".targets-list li").forEach(el => el.classList.remove("active"));
  if (li) li.classList.add("active");
  wsDetail.innerHTML = '<div class="ws-empty">loading…</div>';
  try {
    const [summaryR, treeR, shotsR] = await Promise.all([
      fetch("/api/target/" + encodeURIComponent(name) + "/summary").then(r => r.json()),
      fetch("/api/target/" + encodeURIComponent(name) + "/tree").then(r => r.json()),
      fetch("/api/target/" + encodeURIComponent(name) + "/screenshots").then(r => r.json()),
    ]);
    renderTarget(name, summaryR, treeR, shotsR);
  } catch (e) {
    wsDetail.innerHTML = '<div class="ws-empty">failed to load — ' + e.message + '</div>';
  }
}

function renderTarget(name, summary, tree, shots) {
  const cats = summary.categories || {};
  const parts = [];
  parts.push("<h3>" + esc(name) + "</h3>");

  const counts = ["recon", "scans", "exploit", "loot", "brute"]
    .map(c => `<span class="${cats[c] ? 'has' : ''}">${c}: ${cats[c] || 0}</span>`)
    .join("");
  parts.push(`<div class="cat-counts">${counts}${summary.has_report ? '<span class="has">📄 report.md</span>' : ''}</div>`);

  if (shots.screenshots && shots.screenshots.length) {
    parts.push("<h3>screenshots (" + shots.screenshots.length + ")</h3>");
    parts.push('<div class="shots-grid">');
    shots.screenshots.forEach((s) => {
      const url = "/api/screenshot?path=" + encodeURIComponent(s.path);
      parts.push(`<img src="${url}" alt="${esc(s.dir)}" data-path="${esc(s.path)}" />`);
    });
    parts.push("</div>");
  }

  if (tree.entries && tree.entries.length) {
    parts.push("<h3>files</h3>");
    parts.push("<ul class=\"tree-list\">");
    tree.entries.slice(0, 200).forEach((e) => {
      const cls = e.is_dir ? "dir" : "";
      const size = e.is_dir ? "" : `<span class="size">${humanSize(e.size)}</span>`;
      parts.push(`<li class="${cls}">${e.is_dir ? '▾ ' : '  '}${esc(e.path)}${size}</li>`);
    });
    if (tree.entries.length > 200) {
      parts.push(`<li class="dir">… ${tree.entries.length - 200} more</li>`);
    }
    parts.push("</ul>");
  } else {
    parts.push('<div class="ws-empty">(no files yet)</div>');
  }

  wsDetail.innerHTML = parts.join("");

  // Wire screenshot clicks
  wsDetail.querySelectorAll(".shots-grid img").forEach((img) => {
    img.addEventListener("click", () => {
      modalImg.src = img.src;
      modal.classList.remove("hidden");
    });
  });
}

modal.addEventListener("click", (e) => {
  if (e.target === modal || e.target === modalClose) {
    modal.classList.add("hidden");
    modalImg.src = "";
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.classList.contains("hidden")) {
    modal.classList.add("hidden");
    modalImg.src = "";
  }
});

refreshBtn.addEventListener("click", () => {
  refreshTargets();
  if (selectedTarget) {
    const li = Array.from(document.querySelectorAll(".targets-list li"))
      .find(el => el.textContent === selectedTarget);
    selectTarget(selectedTarget, li);
  }
});

// ── Scan WebSocket ───────────────────────────────────────────────────────────
let ws = null;

function startScan() {
  console.log("[hacktual] scan button clicked");
  if (ws) {
    appendError("a scan is already running — stop it first");
    return;
  }

  const target = $("#target").value.trim();
  const authorized = $("#authorized").checked;
  const phase = $("#phase").value;
  const note = $("#note").value;

  if (!target) {
    appendError("target required");
    $("#target").focus();
    return;
  }
  if (!authorized) {
    appendError("authorization checkbox required for active scanning");
    $("#authorized").focus();
    return;
  }

  // Clear feed for a fresh run
  feed.innerHTML = "";
  setRunning(true);

  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = proto + "//" + location.host + "/ws/scan";
  console.log("[hacktual] opening WS:", wsUrl);
  appendMeta("connecting to " + wsUrl + " …");

  try {
    ws = new WebSocket(wsUrl);
  } catch (e) {
    appendError("WebSocket constructor failed: " + e.message);
    setRunning(false);
    return;
  }

  ws.onopen = () => {
    console.log("[hacktual] WS open — sending config");
    appendMeta("websocket connected — sending config");
    ws.send(JSON.stringify({ target, authorized, phase, note }));
    refreshHealth();
  };

  ws.onmessage = (msg) => {
    let ev;
    try { ev = JSON.parse(msg.data); } catch (_) { return; }
    handleEvent(ev);
  };

  ws.onerror = (err) => {
    console.error("[hacktual] WS error", err);
    appendError("websocket error — check the server log (run.sh terminal)");
  };

  ws.onclose = (e) => {
    console.log("[hacktual] WS closed", e.code, e.reason);
    if (e.code !== 1000 && e.code !== 1001) {
      appendMeta("websocket closed (code=" + e.code + ")");
    }
    ws = null;
    setRunning(false);
    refreshHealth();
    refreshTargets();
    if (selectedTarget) {
      const li = Array.from(document.querySelectorAll(".targets-list li"))
        .find(el => el.textContent === selectedTarget);
      if (li) selectTarget(selectedTarget, li);
    }
  };
}

function stopScan() {
  console.log("[hacktual] stop button clicked");
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ action: "stop" }));
  }
}

// Button-click bindings (form is non-submitting, so this is the only path).
scanBtn.addEventListener("click", startScan);
stopBtn.addEventListener("click", stopScan);

// Belt-and-suspenders: if the form somehow fires a submit, swallow it.
$("#scan-form").addEventListener("submit", (e) => {
  e.preventDefault();
  return false;
});

// Allow Enter in any field to start a scan.
$("#scan-form").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !ws) {
    e.preventDefault();
    startScan();
  }
});

function setRunning(running) {
  scanBtn.disabled = running;
  stopBtn.disabled = !running;
  $("#target").disabled = running;
  $("#authorized").disabled = running;
  $("#phase").disabled = running;
  $("#note").disabled = running;
  if (running) {
    statusTag.className = "status-tag running";
    statusTag.textContent = "running";
  } else {
    statusTag.className = "status-tag";
    statusTag.textContent = "idle";
  }
}

// ── Event rendering ──────────────────────────────────────────────────────────
function handleEvent(ev) {
  switch (ev.type) {
    case "started":
      appendMeta(`▶ scan started — target=${ev.target} phase=${ev.phase}`);
      break;
    case "phase":
      appendPhase(ev.name, ev.color);
      break;
    case "tool":
      appendTool(ev.tool, ev.command);
      break;
    case "narration":
      appendNarration(ev.text);
      break;
    case "tool_result":
      appendResultPreview(ev.preview);
      break;
    case "result":
      appendResult(ev.summary, ev.cost_usd);
      break;
    case "stopping":
      appendMeta("■ stopping…");
      break;
    case "done":
      statusTag.className = "status-tag done";
      statusTag.textContent = "done (exit " + (ev.exit_code ?? "?") + ")";
      break;
    case "error":
      appendError(ev.message);
      statusTag.className = "status-tag error";
      statusTag.textContent = "error";
      break;
    case "raw":
      appendMeta(ev.text);
      break;
  }
  feed.scrollTop = feed.scrollHeight;
}

function appendPhase(name, color) {
  const el = document.createElement("div");
  el.className = "feed-phase " + (name || "").toLowerCase();
  el.textContent = "[ " + name + " ]";
  feed.appendChild(el);
}
function appendTool(tool, cmd) {
  const el = document.createElement("div");
  el.className = "feed-line feed-tool";
  el.innerHTML = `<span class="arrow">↳</span>${esc(cmd)}`;
  feed.appendChild(el);
}
function appendNarration(text) {
  const el = document.createElement("div");
  el.className = "feed-line feed-narration";
  if (text.length <= 120) {
    el.innerHTML = '<span class="prompt">&gt;</span><span class="cursor"></span>';
    feed.appendChild(el);
    typewriter(el.querySelector(".cursor"), text);
  } else {
    el.innerHTML = '<span class="prompt">&gt;</span>' + esc(text);
    feed.appendChild(el);
  }
}
function appendResultPreview(preview) {
  const el = document.createElement("div");
  el.className = "feed-line feed-result-preview";
  el.textContent = "└─ " + preview;
  feed.appendChild(el);
}
function appendResult(summary, cost) {
  const el = document.createElement("div");
  el.className = "feed-result";
  el.innerHTML = '<div class="feed-result-title">— assessment complete —</div>'
    + '<div>' + esc(summary || "(no summary)") + '</div>'
    + (typeof cost === "number" ? `<div class="feed-meta">cost: $${cost.toFixed(4)}</div>` : "");
  feed.appendChild(el);
}
function appendError(message) {
  const el = document.createElement("div");
  el.className = "feed-line feed-error";
  el.textContent = "✗ " + message;
  feed.appendChild(el);
}
function appendMeta(text) {
  const el = document.createElement("div");
  el.className = "feed-line feed-meta";
  el.textContent = text;
  feed.appendChild(el);
}

// Typewriter effect — only used for short narration lines so it doesn't slow scans
function typewriter(cursor, text) {
  const parent = cursor.parentNode;
  let i = 0;
  const speed = 22;
  function tick() {
    if (i >= text.length) {
      cursor.remove();
      return;
    }
    parent.insertBefore(document.createTextNode(text[i]), cursor);
    i++;
    setTimeout(tick, speed);
  }
  tick();
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function esc(s) {
  if (s == null) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function humanSize(b) {
  if (b < 1024) return b + "B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + "K";
  if (b < 1024 * 1024 * 1024) return (b / 1024 / 1024).toFixed(1) + "M";
  return (b / 1024 / 1024 / 1024).toFixed(1) + "G";
}

// ── Init ─────────────────────────────────────────────────────────────────────
refreshHealth();
refreshTargets();
setInterval(refreshHealth, 8000);
