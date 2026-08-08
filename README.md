# Athena Aegis Foundation Exchange

Static, zero-dependency token exchange interface for the Athena Aegis Foundation
(Wyoming Non-Profit). Live at **exchange.wisdomignited.com** via GitHub Pages.

## Contents

| File | Role |
|------|------|
| `index.html` | Full site: wallet connect, 18-token catalog, reserve dashboard, legal anchors, governance |
| `css/exchange.css` | Design system (ink/gold/ether spirit-layer theme) |
| `js/tokens.js` | The CipherNex token system dataset (18 tokens, exact supplies) |
| `js/exchange.js` | Rendering, dashboard math, wallet connect, honest action handling |
| `CNAME` | exchange.wisdomignited.com |

## Token system (per spec, 2026-08-02)

- **Core (3):** CIPR (100M circ / 100B max), KCC (10M / 100M), WIBT (5M / 50M)
- **Entity (13):** WDT, MPRS (2.5M), WAC, WLE, DS, KWD, WKS, WA, WCO, WTC, MPI, MPP, MRC (1M / 10M each)
- **Governance (1):** AAF (10M / 100M)

Spec discrepancy (flagged, not silently resolved): the summary table says "18 tokens
/ 14 entity tokens / ~134M total", but the detail list defines 17 coins (Coin #1–#17:
13 entity tokens) and the sum of the listed circulations is **139,500,000**. The site
is data-derived: 17 tokens, 139.5M circulating. If a 14th entity token exists, supply
its row and it will render automatically.

## Design decisions

- **Zero npm / zero build**: pure static HTML+CSS+JS, deployable anywhere (GitHub Pages).
- **Honest actions**: Issue/Transfer/Burn/Discharge require a connected wallet; without one
  the modal says so. Nothing is simulated or fabricated — consistent with the M&R
  "no fake Document IDs" principle.
- **Wallet connect**: MetaMask uses the real injected provider (`eth_requestAccounts`)
  when present; Trezor/XRPL/Ledger are configured signing layers with handshake pending.
- **Reserve dashboard**: computed from the token dataset (no hardcoded totals).

## Deploy

```bash
# push to GitHub; Pages enabled on main; CNAME serves exchange.wisdomignited.com
git push origin main
```

DNS: point `exchange.wisdomignited.com` at the GitHub Pages IPs (185.199.108.153,
185.199.109.153, 185.199.110.153, 185.199.111.153) in the athenaaegis.org zone.
