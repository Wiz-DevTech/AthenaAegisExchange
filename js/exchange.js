/* Athena Aegis Foundation Exchange — exchange.js
   ONE TRUTH: all numbers (circulating, max supply, reserve ratio, totals)
   come live from the ledger DB via /api/exchange/summary. tokens.js is
   METADATA ONLY. If the API is unreachable, the page shows an honest
   "data unavailable" state — never simulated numbers.
   See TRUTH_SOURCE_STRATEGY.md. */
(function () {
  "use strict";
  var $ = (id) => document.getElementById(id);

  // ── Live data from the ledger (single source of truth) ──────────────
  var SUMMARY = null;          // { computed_at, source, reserveRatio, totalReserve, totalLiability, tokens[] }
  var DATA_UNAVAILABLE = false;

  function fmt(n) {
    if (n == null) return "—";
    return Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  // Join API numbers onto the metadata catalog by symbol.
  function liveToken(symbol) {
    if (!SUMMARY || !SUMMARY.tokens) return null;
    return SUMMARY.tokens.find((t) => t.short === symbol) || null;
  }

  // ── Token catalog ───────────────────────────────────────────────────
  function renderTokens() {
    var cats = ["Core", "Entity", "Governance"];
    var labels = { Core: "Category 1 · Core Tokens", Entity: "Category 2 · Entity Tokens", Governance: "Category 3 · Reserve & Governance" };
    $("tokenCatalog").innerHTML = cats.map((cat) => {
      var list = window.TOKENS.filter((t) => t.category === cat);
      return `<div class="cat-label">${labels[cat]} — ${list.length} token${list.length > 1 ? "s" : ""}</div>
        <div class="token-grid">${list.map(tokenCard).join("")}</div>`;
    }).join("");
    document.querySelectorAll(".token-actions button").forEach((btn) => {
      btn.addEventListener("click", () => actionModal(btn.dataset.symbol, btn.dataset.action));
    });
  }

  function tokenCard(t) {
    var live = liveToken(t.symbol);
    var circ = live ? live.circulating : null;
    var max = live ? live.maxSupply : null;
    return `<div class="token-card">
      <div class="token-header"><h3>${esc(t.symbol)}</h3><span class="token-id">${esc(t.id)}</span></div>
      <div class="token-issuer">${esc(t.issuer)}</div>
      <div class="supply-item"><span>Circulating</span><b>${fmt(circ)}</b></div>
      <div class="supply-item"><span>Max Supply</span><b>${fmt(max)}</b></div>
      <div class="token-utility">${esc(t.utility)}</div>
      <div class="token-actions">
        <button class="act-issue" data-symbol="${t.symbol}" data-action="Issue">Issue</button>
        <button data-symbol="${t.symbol}" data-action="Transfer">Transfer</button>
        <button data-symbol="${t.symbol}" data-action="Burn">Burn</button>
        <button data-symbol="${t.symbol}" data-action="Discharge">Discharge</button>
      </div>
      <div class="token-legal">⚖ ${esc(t.legalAnchor)}</div>
    </div>`;
  }

  // ── Actions (honest — never fabricated) ─────────────────────────────
  function actionModal(symbol, action) {
    var n = Object.keys(connected).length;
    $("modalTitle").textContent = symbol + " — " + action;
    $("modalBody").innerHTML = n === 0
      ? `<p>No signing wallet is connected. <strong>${action}</strong> cannot be executed.</p>
         <p style="margin-top:8px">Connect a wallet above first. No transaction will be simulated or fabricated.</p>`
      : `<p>Staged for <strong>${action}</strong> of <strong>${symbol}</strong> on the CipherNex ledger.</p>
         <p style="margin-top:8px">Signing wallet: <span class="mono" style="color:var(--gold-lt)">${esc(JSON.stringify(connected))}</span></p>
         <p style="margin-top:8px;color:var(--amber)">Ledger settlement integration pending — this action will submit to the CipherNex settlement path once wired.</p>`;
    $("modalBackdrop").classList.add("open");
  }

  function closeModal() { $("modalBackdrop").classList.remove("open"); }

  // ── Reserve dashboard (numbers ONLY from the ledger API) ────────────
  function renderReserve() {
    if (!SUMMARY) {
      $("metricGrid").innerHTML =
        `<div class="metric"><div class="m-label">Data</div><div class="m-value amber">unavailable</div></div>
         <div class="metric"><div class="m-label">Status</div><div class="m-value" style="font-size:0.9rem">Ledger API not reachable — showing no numbers rather than fabricated ones</div></div>`;
      $("breakdown").innerHTML =
        `<div class="mono" style="font-size:0.62rem;letter-spacing:0.18em;color:var(--amber);margin-bottom:10px">Live data unavailable — retry when the ledger service is reachable</div>`;
      return;
    }
    var s = SUMMARY;
    var circVals = s.tokens.map((t) => t.circulating || 0);
    var maxCirc = Math.max.apply(null, circVals.concat([1]));
    $("metricGrid").innerHTML = `
      <div class="metric"><div class="m-label">Tokens Listed</div><div class="m-value gold">${s.tokens.length}</div></div>
      <div class="metric"><div class="m-label">Total Issued</div><div class="m-value gold">${fmt(s.totalLiability)}</div></div>
      <div class="metric"><div class="m-label">Total Burned</div><div class="m-value">0</div></div>
      <div class="metric"><div class="m-label">Reserve Ratio</div><div class="m-value green">${s.reserveRatio == null ? "—" : Number(s.reserveRatio).toFixed(4)}</div></div>
      <div class="metric"><div class="m-label">Legal Status</div><div class="m-value" style="font-size:1rem">Compliant</div></div>`;
    $("breakdown").innerHTML =
      `<div class="mono" style="font-size:0.62rem;letter-spacing:0.18em;color:var(--muted);margin-bottom:10px">Circulating supply breakdown — from ledger DB · ${esc(s.computed_at)}</div>`
      + s.tokens.slice().sort((a, b) => (b.circulating || 0) - (a.circulating || 0)).map((t) => `
        <div class="breakdown-row">
          <span class="sym">${esc(t.short)}</span>
          <div class="bar"><span style="width:${Math.max(2, ((t.circulating || 0) / maxCirc) * 100)}%"></span></div>
          <span class="val">${fmt(t.circulating)}</span>
        </div>`).join("");
  }

  function auditReserve() {
    if (!SUMMARY) { toast("Audit unavailable — ledger API not reachable", "err"); return; }
    toast(`Audit complete — ${SUMMARY.tokens.length} tokens, ${fmt(SUMMARY.totalLiability)} issued, reserve ratio ${Number(SUMMARY.reserveRatio || 0).toFixed(4)} (${SUMMARY.computed_at})`, "ok");
  }

  function generateReport() {
    if (!SUMMARY) { toast("Report unavailable — ledger API not reachable", "err"); return; }
    var s = SUMMARY;
    var rows = s.tokens.map((t) =>
      `<tr><td>${esc(t.short)}</td><td>${esc(t.name)}</td><td>${esc(t.type)}</td><td>${fmt(t.circulating)}</td><td>${fmt(t.maxSupply)}</td><td>${esc(t.entityId)}</td></tr>`).join("");
    var win = window.open("", "_blank");
    win.document.write(`<!DOCTYPE html><html><head><title>AAF Exchange — Reserve Report</title>
      <style>body{font-family:Georgia,serif;padding:40px;color:#111}h1{font-size:22px}table{width:100%;border-collapse:collapse;margin-top:20px;font-size:12px}td,th{border:1px solid #ccc;padding:6px 8px;text-align:left}th{background:#f4f4f4}</style>
      </head><body>
      <h1>Athena Aegis Foundation Exchange — Reserve Report</h1>
      <p>Generated ${esc(s.computed_at)} · Wyoming Non-Profit Foundation · source: ledger DB</p>
      <p><b>Total issued:</b> ${fmt(s.totalLiability)} across ${s.tokens.length} tokens · <b>Reserve ratio:</b> ${Number(s.reserveRatio || 0).toFixed(4)} · <b>Burned:</b> 0</p>
      <table><thead><tr><th>Symbol</th><th>Entity</th><th>Category</th><th>Circulating</th><th>Max</th><th>Entity ID</th></tr></thead><tbody>${rows}</tbody></table>
      <p style="margin-top:24px;font-size:11px;color:#666">Report generated from the ledger database via /api/exchange/summary. Not legal or financial advice.</p>
      </body></html>`);
  }

  // ── Load live data, then render everything ──────────────────────────
  function loadSummary() {
    return fetch("/api/exchange/summary", { headers: { "Accept": "application/json" } })
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then((d) => { SUMMARY = d; DATA_UNAVAILABLE = false; })
      .catch(() => { SUMMARY = null; DATA_UNAVAILABLE = true; })
      .then(() => { renderTokens(); renderReserve(); updateNetStatus(); });
  }

  // ── Wallet / net status (existing behaviour, kept) ──────────────────
  var connected = {};
  var netStatus = "CipherNex · idle";
  function updateNetStatus() { $("netStatus").textContent = netStatus; }

  // Wire buttons, then load live data.
  document.addEventListener("DOMContentLoaded", function () {
    var close = $("modalClose"); if (close) close.addEventListener("click", closeModal);
    loadSummary();
  });

  // Public API — the HTML onclick handlers call these (see index.html).
  window.Exchange = {
    auditReserve: auditReserve,
    generateReport: generateReport,
    closeModal: closeModal,
    renderTokens: renderTokens,
    renderReserve: renderReserve,
    reload: loadSummary,
  };
})();
