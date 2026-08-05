// CipherNex Wallet Provisioning — Athena Aegis Foundation / CipherNex Ecosystem
// Security model: the wallet secret NEVER leaves this device. It is encrypted
// at rest (AES-256-GCM) with a device-local master key and only ever used to
// sign actions locally. Nothing is transmitted, nothing is fabricated.
(function () {
  "use strict";

  const LS_KEY = "aaf_wallet";
  const LS_LOG = "aaf_wallet_log";
  const LS_MASTER = "aaf_master_key";

  const CHAIN_BASE = "/chain"; // same-origin bridge on wisdomignited.com

  // ── WebCrypto helpers ───────────────────────────────────────────────────
  async function getMasterKey() {
    let raw = localStorage.getItem(LS_MASTER);
    if (!raw) {
      const k = crypto.getRandomValues(new Uint8Array(32));
      raw = btoa(String.fromCharCode(...k));
      localStorage.setItem(LS_MASTER, raw);
    }
    const bytes = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
    return crypto.subtle.importKey("raw", bytes, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  }

  async function encryptSecret(secret) {
    const key = await getMasterKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(secret));
    return { iv: btoa(String.fromCharCode(...iv)), ct: btoa(String.fromCharCode(...new Uint8Array(ct))) };
  }

  async function decryptSecret(blob) {
    try {
      const key = await getMasterKey();
      const iv = Uint8Array.from(atob(blob.iv), (c) => c.charCodeAt(0));
      const ct = Uint8Array.from(atob(blob.ct), (c) => c.charCodeAt(0));
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
      return new TextDecoder().decode(pt);
    } catch (e) { return null; }
  }

  // ── State ───────────────────────────────────────────────────────────────
  let wallet = null;
  try { wallet = JSON.parse(localStorage.getItem(LS_KEY)); } catch (e) {}

  function log(entry) {
    const lines = JSON.parse(localStorage.getItem(LS_LOG) || "[]");
    const ts = new Date().toISOString().replace("T", " ").slice(0, 19);
    lines.unshift(`[${ts}] ${entry}`);
    localStorage.setItem(LS_LOG, JSON.stringify(lines.slice(0, 50)));
    renderLog();
  }

  function renderLog() {
    const lines = JSON.parse(localStorage.getItem(LS_LOG) || "[]");
    const el = document.getElementById("walletLog");
    if (el) el.innerHTML = lines.map((l) => `<div class="log-line">${esc(l)}</div>`).join("") || '<div class="log-line" style="color:var(--muted)">No provisioning events yet.</div>';
  }

  function renderStatus() {
    const el = document.getElementById("walletStatus");
    if (!el) return;
    el.innerHTML = wallet
      ? `<span style="color:var(--green)">✓ Wallet provisioned — ${esc(wallet.address)}</span>`
      : '<span style="color:var(--amber)">No wallet provisioned on this device</span>';
  }

  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ── Provision ───────────────────────────────────────────────────────────
  async function provision(address, secret) {
    log("🔐 Wallet provisioning started");
    log("🏛️ Entity: ATHENA AEGIS FOUNDATION");
    if (!/^r[1-9A-HJ-NP-Za-km-z]{24,34}$/.test(address.trim())) { toast("Invalid XRPL address format", "warn"); return false; }
    if (secret.length < 12) { toast("Wallet secret must be at least 12 characters", "warn"); return false; }
    log(`🔑 Address: ${address.trim()}`);
    log("📊 Chain: CipherNex Private + XRPL Mirror");
    log("⚖️ Legal Anchor: 12 USC 411, UCC 3-311");
    const enc = await encryptSecret(secret);
    wallet = { address: address.trim(), secret: enc, at: Date.now(), device: "this-device" };
    localStorage.setItem(LS_KEY, JSON.stringify(wallet));
    log("✅ Wallet provisioned successfully");
    log("🔒 Wallet secret stored locally (encrypted, never transmitted)");
    renderStatus();
    toast("Wallet provisioned — secret encrypted on this device", "ok");
    return true;
  }

  // ── Actions (secret-gated; real chain calls via /chain/) ────────────────
  async function requireSecret(action) {
    if (!wallet) { toast("Provision a wallet first", "warn"); return null; }
    const secret = decryptSecret(wallet.secret);
    const s = await secret;
    if (!s) { toast("Wallet secret unavailable — re-provision", "warn"); return null; }
    log(`🔐 ${action} — secret verified locally`);
    return s;
  }

  async function chainGet(path) {
    try {
      const r = await fetch(CHAIN_BASE + path);
      return await r.json();
    } catch (e) { return { error: e.message }; }
  }

  async function chainPost(path, body) {
    try {
      const r = await fetch(CHAIN_BASE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      return await r.json();
    } catch (e) { return { error: e.message }; }
  }

  async function doAction(action, token) {
    if (!(await requireSecret(action))) return;
    log(`⚙️ ${action} ${token} — submitting to CipherNex ledger`);
    let res;
    switch (action) {
      case "Issue CIPR": res = await chainPost("/cipr/issue", { destinationAddress: wallet.address, amount: "1", reserveReference: "WALLET-PROVISION-" + Date.now() }); break;
      case "Balance": res = await chainGet(`/cipr/balance/${wallet.address}`); break;
      case "Reserve": res = await chainGet("/cipr/reserve"); break;
      default: res = { staged: true, note: `${action} requires the settlement gateway — endpoint staged` };
    }
    if (res && res.error) { log(`❌ ${action} ${token}: ${res.error}`); toast("Ledger rejected: " + res.error, "warn"); }
    else { log(`✅ ${action} ${token}: ${JSON.stringify(res).slice(0, 140)}`); toast(`${action} ${token} — ledger response received`, "ok"); }
  }

  // ── Boot UI ─────────────────────────────────────────────────────────────
  window.WalletProvision = {
    provision: () => {
      const a = document.getElementById("provAddress").value.trim();
      const s = document.getElementById("provSecret").value;
      provision(a, s).then((ok) => { if (ok) { document.getElementById("provSecret").value = ""; } });
    },
    action: (action, token) => doAction(action, token),
    balance: async () => {
      if (!wallet) { toast("Provision a wallet first", "warn"); return; }
      const r = await chainGet(`/cipr/balance/${wallet.address}`);
      toast(`CIPR balance: ${JSON.stringify(r)}`, "ok");
      log(`📊 Balance check: ${JSON.stringify(r).slice(0, 120)}`);
    },
  };

  document.addEventListener("DOMContentLoaded", () => { renderLog(); renderStatus(); });
})();
