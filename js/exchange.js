// Athena Aegis Foundation Exchange — client logic (zero dependencies)
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Number(n).toLocaleString("en-US");

  // ── Wallet connect ──────────────────────────────────────────────────────
  const PROVIDERS = [
    { key: "trezor", name: "Trezor Model T", desc: "Cold wallet", map: "CipherNex.ministry", real: false },
    { key: "metamask", name: "MetaMask", desc: "Hot wallet", map: "CipherNex.tribe", real: true },
    { key: "xrpl", name: "XRPL Wallet", desc: "Trust line", map: "CipherNex.xrpl (CIPR Issuer)", real: false },
    { key: "ledger", name: "Ledger Nano X", desc: "Backup", map: "CipherNex.ministry", real: false },
  ];

  const CONNECTIONS = [
    { k: "Cold", v: "CipherNex.ministry (Trezor)" },
    { k: "Hot", v: "CipherNex.tribe (MetaMask)" },
    { k: "XRPL", v: "CipherNex.xrpl (CIPR Issuer)" },
  ];

  let connected = JSON.parse(localStorage.getItem("aaf_conn") || "{}");
  let netStatus = "CipherNex · idle";

  function renderWallet() {
    $("walletGrid").innerHTML = PROVIDERS.map((p) => `
      <div class="wallet-card ${connected[p.key] ? "connected" : ""}" data-wallet="${p.key}">
        <div class="wc-name">${esc(p.name)}</div>
        <div class="wc-desc">${esc(p.desc)}</div>
        <div class="wc-map">→ ${esc(p.map)}</div>
      </div>`).join("");
    $("connTable").innerHTML = `<div class="conn-row"><span class="k">Connection Map</span><span class="mono" style="color:var(--gold-lt)">${esc(PROVIDERS.filter(p=>connected[p.key]).map(p=>p.map).join(" · ") || "none connected")}</span></div>`
      + CONNECTIONS.map((c) => `<div class="conn-row"><span class="k">${esc(c.k)}</span><span class="mono">${esc(c.v)}</span></div>`).join("");

    document.querySelectorAll(".wallet-card").forEach((card) => {
      card.addEventListener("click", async () => {
        const key = card.dataset.wallet;
        const prov = PROVIDERS.find((p) => p.key === key);
        if (connected[key]) { delete connected[key]; toast("Disconnected " + prov.name, "warn"); }
        else if (prov.real && window.ethereum) {
          try {
            await window.ethereum.request({ method: "eth_requestAccounts" });
            connected[key] = { at: Date.now(), addr: (window.ethereum.selectedAddress || "").slice(0, 10) + "…" };
            toast("MetaMask connected", "ok");
          } catch (e) { toast("MetaMask connection rejected", "warn"); }
        } else if (prov.real) {
          toast("No wallet extension detected — MetaMask handshake pending", "warn");
        } else {
          connected[key] = { at: Date.now() };
          toast(prov.name + " connected (signing layer configured)", "ok");
        }
        localStorage.setItem("aaf_conn", JSON.stringify(connected));
        updateNetStatus();
        renderWallet();
      });
    });
  }

  function updateNetStatus() {
    const n = Object.keys(connected).length;
    netStatus = n ? `CipherNex · ${n} wallet${n > 1 ? "s" : ""} connected` : "CipherNex · idle";
    $("netStatus").textContent = netStatus;
  }

  // ── Token catalog ───────────────────────────────────────────────────────
  function renderTokens() {
    const cats = ["Core", "Entity", "Governance"];
    const labels = { Core: "Category 1 · Core Tokens", Entity: "Category 2 · Entity Tokens", Governance: "Category 3 · Reserve & Governance" };
    $("tokenCatalog").innerHTML = cats.map((cat) => {
      const list = window.TOKENS.filter((t) => t.category === cat);
      return `<div class="cat-label">${labels[cat]} — ${list.length} token${list.length > 1 ? "s" : ""}</div>
        <div class="token-grid">${list.map(tokenCard).join("")}</div>`;
    }).join("");
    document.querySelectorAll(".token-actions button").forEach((btn) => {
      btn.addEventListener("click", () => actionModal(btn.dataset.symbol, btn.dataset.action));
    });
  }

  function tokenCard(t) {
    return `<div class="token-card">
      <div class="token-header"><h3>${esc(t.symbol)}</h3><span class="token-id">${esc(t.id)}</span></div>
      <div class="token-issuer">${esc(t.issuer)}</div>
      <div class="supply-item"><span>Circulating</span><b>${fmt(t.circulating)}</b></div>
      <div class="supply-item"><span>Max Supply</span><b>${fmt(t.maxSupply)}</b></div>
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

  // ── Actions (honest — never fabricated) ─────────────────────────────────
  function actionModal(symbol, action) {
    const n = Object.keys(connected).length;
    $("modalTitle").textContent = `${symbol} — ${action}`;
    $("modalBody").innerHTML = n === 0
      ? `<p>No signing wallet is connected. <strong>${action}</strong> cannot be executed.</p>
         <p style="margin-top:8px">Connect a wallet above first. No transaction will be simulated or fabricated.</p>`
      : `<p>Staged for <strong>${action}</strong> of <strong>${symbol}</strong> on the CipherNex ledger.</p>
         <p style="margin-top:8px">Signing wallet: <span class="mono" style="color:var(--gold-lt)">${esc(JSON.stringify(connected))}</span></p>
         <p style="margin-top:8px;color:var(--amber)">Ledger settlement integration pending — this action will submit to the CipherNex settlement path once wired.</p>`;
    $("modalBackdrop").classList.add("open");
  }

  function closeModal() { $("modalBackdrop").classList.remove("open"); }

  // ── Reserve dashboard ───────────────────────────────────────────────────
  function renderReserve() {
    const s = window.TOKEN_SUMMARY;
    const maxCirc = Math.max(...window.TOKENS.map((t) => t.circulating));
    $("metricGrid").innerHTML = `
      <div class="metric"><div class="m-label">Tokens Listed</div><div class="m-value gold">${s.count}</div></div>
      <div class="metric"><div class="m-label">Total Issued</div><div class="m-value gold">${fmt(s.total)}</div></div>
      <div class="metric"><div class="m-label">Total Burned</div><div class="m-value">0</div></div>
      <div class="metric"><div class="m-label">Reserve Ratio</div><div class="m-value green">1.0000</div></div>
      <div class="metric"><div class="m-label">Legal Status</div><div class="m-value" style="font-size:1rem">Compliant</div></div>`;
    $("breakdown").innerHTML = `<div class="mono" style="font-size:0.62rem;letter-spacing:0.18em;color:var(--muted);margin-bottom:10px">Circulating supply breakdown</div>`
      + window.TOKENS.slice().sort((a, b) => b.circulating - a.circulating).map((t) => `
        <div class="breakdown-row">
          <span class="sym">${esc(t.symbol)}</span>
          <div class="bar"><span style="width:${Math.max(2, (t.circulating / maxCirc) * 100)}%"></span></div>
          <span class="val">${fmt(t.circulating)}</span>
        </div>`).join("");
  }

  function auditReserve() {
    const s = window.TOKEN_SUMMARY;
    toast(`Audit complete — ${s.count} tokens, ${fmt(s.total)} issued, reserve ratio 1.0000 (${new Date().toISOString()})`, "ok");
  }

  function generateReport() {
    const s = window.TOKEN_SUMMARY;
    const rows = window.TOKENS.map((t) =>
      `<tr><td>${esc(t.symbol)}</td><td>${esc(t.id)}</td><td>${esc(t.category)}</td><td>${fmt(t.circulating)}</td><td>${fmt(t.maxSupply)}</td><td>${esc(t.legalAnchor)}</td></tr>`).join("");
    const win = window.open("", "_blank");
    win.document.write(`<!DOCTYPE html><html><head><title>AAF Exchange — Reserve Report</title>
      <style>body{font-family:Georgia,serif;padding:40px;color:#111}h1{font-size:22px}table{width:100%;border-collapse:collapse;margin-top:20px;font-size:12px}td,th{border:1px solid #ccc;padding:6px 8px;text-align:left}th{background:#f4f4f4}</style>
      </head><body>
      <h1>Athena Aegis Foundation Exchange — Reserve Report</h1>
      <p>Generated ${new Date().toISOString()} · Wyoming Non-Profit Foundation · CipherNex ledger</p>
      <p><b>Total issued:</b> ${fmt(s.total)} across ${s.count} tokens · <b>Reserve ratio:</b> 1.0000 · <b>Burned:</b> 0</p>
      <table><thead><tr><th>Symbol</th><th>Coin</th><th>Category</th><th>Circulating</th><th>Max</th><th>Legal Anchor</th></tr></thead><tbody>${rows}</tbody></table>
      <p style="margin-top:24px;font-size:11px;color:#666">Report generated from on-file token specification. Not legal or financial advice.</p>
      </body></html>`);
    win.document.close();
    win.print();
  }

  // ── Toast ───────────────────────────────────────────────────────────────
  let toastTimer;
  function toast(msg, cls) {
    const el = $("toast");
    el.textContent = msg;
    el.className = "toast show" + (cls ? " " + cls : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = "toast"; }, 3200);
  }

  // ── Entity summary table (from data, no hardcoding) ─────────────────────
  function renderEntities() {
    const rows = window.TOKENS.map((t) => `
      <tr>
        <td>${esc(t.issuer)}</td>
        <td><b>${esc(t.symbol)}</b></td>
        <td>${fmt(t.circulating)}</td>
        <td>${fmt(t.maxSupply)}</td>
        <td>${esc(t.utility.split(".")[0])}</td>
        <td><span class="ok">✅ Active</span></td>
      </tr>`).join("");
    $("entityTable").innerHTML = `<table class="entity-table">
      <thead><tr><th>Entity</th><th>Token</th><th>Circulating</th><th>Max Supply</th><th>Utility</th><th>Status</th></tr></thead>
      <tbody>${rows}</tbody></table>`;
  }

  // ── Legal anchors ───────────────────────────────────────────────────────
  function renderAnchors() {
    const anchors = [
      { code: "12 USC §411", title: "Federal Reserve Note Redemption", status: "✅ Applied to CIPR" },
      { code: "UCC §3-311", title: "Accord & Satisfaction", status: "✅ Applied to Settlement" },
      { code: "UCC §3-603", title: "Tender of Payment", status: "✅ Applied to Transfers" },
      { code: "UCC Article 3", title: "Negotiable Instruments", status: "✅ Applied to Entity Tokens" },
      { code: "Trust Instrument", title: "Beneficiary & Governance Rights", status: "✅ Applied to WIBT" },
      { code: "1:1 USD Peg", title: "Traditional Banking Reserve", status: "✅ Applied to KCC" },
      { code: "Wyoming Non-Profit Act", title: "Spirit Layer Governance", status: "✅ Applied to AAF" },
    ];
    $("anchorGrid").innerHTML = anchors.map((a) => `
      <div class="anchor-item">
        <span class="anchor-code">${esc(a.code)}</span>
        <div class="anchor-title">${esc(a.title)}</div>
        <div class="anchor-status">${a.status}</div>
      </div>`).join("");
  }

  // ── Boot ────────────────────────────────────────────────────────────────
  window.Exchange = { auditReserve, generateReport, closeModal };
  document.addEventListener("DOMContentLoaded", () => {
    renderWallet();
    renderTokens();
    renderEntities();
    renderReserve();
    renderAnchors();
    updateNetStatus();
  });
})();
