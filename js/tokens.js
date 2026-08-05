// Athena Aegis Foundation Exchange — token catalog (canonical, 2026-08-02)
// Refined spec: each entity has its own token; CIPR is issued by WIBT;
// hierarchy AAF -> WIBT -> CIPR/KCC/entity tokens.
// NOTE: spec headers say 18 tokens / 14 entity tokens, but the detail list
// defines 17 coins (Coin #1-#17). Data wins — 17 tokens rendered.
window.TOKENS = [
  // ── Category 1: Core Trust Tokens (3) ───────────────────────────────────
  { symbol: "CIPR", id: "Coin #1", category: "Core", type: "Settlement Instrument", circulating: 100000000, maxSupply: 100000000000,
    issuer: "Wisdom Ignited Business Trust (WIBT)",
    utility: "1:1 reserve-backed value transfer, settlement instrument. Legal anchor 12 USC 411 and UCC Article 3. Used for value transfer, store of value, and inter-entity settlement.",
    legalAnchor: "12 USC 411 · UCC 3-311 · UCC 3-603" },
  { symbol: "KCC", id: "Coin #2", category: "Core", type: "Operational Stablecoin", circulating: 10000000, maxSupply: 100000000,
    issuer: "Knowledge & Wisdom Development",
    utility: "1:1 USD peg. Day-to-day operations, payroll, vendor payments, and inter-entity transfers.",
    legalAnchor: "1:1 USD Reserve · Traditional Banking" },
  { symbol: "WIBT", id: "Coin #3", category: "Core", type: "Governance Token", circulating: 5000000, maxSupply: 50000000,
    issuer: "Wisdom Ignited Business Trust (WIBT)",
    utility: "Beneficiary voting, trust governance, trustee resolutions, and beneficiary distributions.",
    legalAnchor: "Trust Instrument · UCC Article 3" },

  // ── Category 2: Entity Tokens (13) ──────────────────────────────────────
  { symbol: "WDT", id: "Coin #4", category: "Entity", type: "Technology Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wiz-Dev Tech LLC",
    utility: "Software development, cloud infrastructure, and technical consulting.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "MPRS", id: "Coin #5", category: "Entity", type: "Banking Token", circulating: 2500000, maxSupply: 25000000,
    issuer: "MPRS Capital Solutions LLC",
    utility: "Private banking, wealth management, and financial advisory services.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "WAC", id: "Coin #6", category: "Entity", type: "Analytics Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wisdom Analytics & Consulting LLC",
    utility: "Data analytics, market research, and strategic consulting.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "WLE", id: "Coin #7", category: "Entity", type: "Estate Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wise Legacy Estates LLC",
    utility: "Trust and estate planning, asset protection, and succession planning.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "DS", id: "Coin #8", category: "Entity", type: "Creative Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "Divine Signs LLC",
    utility: "Branding, marketing, and creative services.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "KWD", id: "Coin #9", category: "Entity", type: "Development Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "Knowledge & Wisdom Development",
    utility: "Training, education programs, and workforce development.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "WKS", id: "Coin #10", category: "Entity", type: "Professional Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wisdom & Knilo Services LLC",
    utility: "Legal, accounting, and professional consulting.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "WA", id: "Coin #11", category: "Entity", type: "Education Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wisdom Academy",
    utility: "Tuition, research grants, and academic programs.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "WCO", id: "Coin #12", category: "Entity", type: "Legal Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wiseman & Co, LLC",
    utility: "Legal services, compliance consulting, and regulatory matters.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "WTC", id: "Coin #13", category: "Entity", type: "Technology Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wisdom Technologies Corp",
    utility: "Infrastructure, IT services, and technology operations.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "MPI", id: "Coin #14", category: "Entity", type: "Corporate Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "MPRS INC",
    utility: "Corporate governance, corporate services, and business operations.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "MPP", id: "Coin #15", category: "Entity", type: "Property Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "MPRS Properties",
    utility: "Real estate investment, property acquisition, and development.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },
  { symbol: "MRC", id: "Coin #16", category: "Entity", type: "Corporate Services Token", circulating: 1000000, maxSupply: 10000000,
    issuer: "Massey & Rosupo Co.",
    utility: "Corporate management, arbitration, and professional services.",
    legalAnchor: "UCC Article 3 · Entity Formation Documents" },

  // ── Category 3: Spirit Layer Token (1) ──────────────────────────────────
  { symbol: "AAF", id: "Coin #17", category: "Governance", type: "Governance Token", circulating: 10000000, maxSupply: 100000000,
    issuer: "Athena Aegis Foundation",
    utility: "Spirit layer governance, strategic oversight, philanthropic initiatives, and ultimate beneficiary governance. Backed by the Wyoming non-profit trust structure.",
    legalAnchor: "Wyoming Non-Profit Act" },
];

// Governance hierarchy: AAF (spirit layer) -> WIBT -> CIPR/KCC/entity tokens
window.TOKEN_HIERARCHY = {
  root: "AAF",
  children: {
    "AAF": ["WIBT"],
    "WIBT": ["CIPR", "KCC", "WDT", "MPRS", "WAC", "WLE", "DS", "KWD", "WKS", "WA", "WCO", "WTC", "MPI", "MPP", "MRC"],
  },
};

window.TOKEN_SUMMARY = (() => {
  const byCat = {};
  let total = 0;
  for (const t of window.TOKENS) {
    byCat[t.category] = (byCat[t.category] || 0) + t.circulating;
    total += t.circulating;
  }
  return { byCat, total, count: window.TOKENS.length };
})();
