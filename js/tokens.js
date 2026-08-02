// Athena Aegis Foundation Exchange — token catalog
// Source: CipherNex Token System specification (2026-08-02).
// NOTE: the summary table says "Entity Tokens 14"; the detail list defines 13
// (WDT..MRC). Data wins — 13 entity tokens, 18 total.
window.TOKENS = [
  // ── Category 1: Core Tokens ────────────────────────────────────────────
  { symbol: "CIPR", id: "Coin #1", category: "Core", circulating: 100000000, maxSupply: 100000000000,
    issuer: "Massey & Rosupo Co. (CipherNex Reserve)",
    utility: "Primary settlement instrument. Backed 1:1 by reserves (bills, bonds, pledges). Legal anchor under 12 USC 411 and UCC Article 3. Used for value transfer, store of value, and inter-entity settlement.",
    legalAnchor: "12 USC 411 · UCC 3-311 · UCC 3-603" },
  { symbol: "KCC", id: "Coin #2", category: "Core", circulating: 10000000, maxSupply: 100000000,
    issuer: "Knowledge & Wisdom Development",
    utility: "Operational stablecoin. Pegged 1:1 to USD. Used for day-to-day operations, payroll, vendor payments, and inter-entity transfers.",
    legalAnchor: "Traditional banking · 1:1 USD peg" },
  { symbol: "WIBT", id: "Coin #3", category: "Core", circulating: 5000000, maxSupply: 50000000,
    issuer: "Wisdom Ignited Business Trust",
    utility: "Trust governance token. Represents beneficiary interest in Wisdom Ignited Business Trust. Used for trustee resolutions, beneficiary distributions, and trust governance.",
    legalAnchor: "Trust Instrument · UCC Article 3" },

  // ── Category 2: Entity Tokens ──────────────────────────────────────────
  { symbol: "WDT", id: "Coin #4", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wiz-Dev Tech LLC",
    utility: "Technology services token. Used for software development services, cloud infrastructure, and technical consulting.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "MPRS", id: "Coin #5", category: "Entity", circulating: 2500000, maxSupply: 25000000,
    issuer: "MPRS Capital Solutions LLC",
    utility: "Banking and finance token. Used for private banking, wealth management, and financial advisory services.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "WAC", id: "Coin #6", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wisdom Analytics & Consulting LLC",
    utility: "Analytics and consulting token. Used for data analytics, market research, and strategic consulting.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "WLE", id: "Coin #7", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wise Legacy Estates LLC",
    utility: "Estate planning token. Used for trust and estate planning, asset protection, and succession planning.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "DS", id: "Coin #8", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "Divine Signs LLC",
    utility: "Creative services token. Used for branding, marketing, and creative services.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "KWD", id: "Coin #9", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "Knowledge & Wisdom Development",
    utility: "Development and education token. Used for training, education programs, and workforce development.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "WKS", id: "Coin #10", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wisdom & Knilo Services LLC",
    utility: "Professional services token. Used for legal, accounting, and professional consulting.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "WA", id: "Coin #11", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wisdom Academy",
    utility: "Education and research token. Used for tuition, research grants, and academic programs.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "WCO", id: "Coin #12", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wiseman & Co, LLC",
    utility: "Legal and compliance token. Used for legal services, compliance consulting, and regulatory matters.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "WTC", id: "Coin #13", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "Wisdom Technologies Corp",
    utility: "Technology operations token. Used for infrastructure, IT services, and technology operations.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "MPI", id: "Coin #14", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "MPRS INC",
    utility: "Corporate token. Used for corporate governance, corporate services, and business operations.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "MPP", id: "Coin #15", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "MPRS Properties",
    utility: "Real estate and property token. Used for real estate investment, property acquisition, and development.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },
  { symbol: "MRC", id: "Coin #16", category: "Entity", circulating: 1000000, maxSupply: 10000000,
    issuer: "Massey & Rosupo Co.",
    utility: "Closed corporation services token. Used for corporate management, arbitration, and professional services.",
    legalAnchor: "UCC Article 3 · Trust Instrument" },

  // ── Category 3: Reserve & Governance ───────────────────────────────────
  { symbol: "AAF", id: "Coin #17", category: "Governance", circulating: 10000000, maxSupply: 100000000,
    issuer: "Athena Aegis Foundation (non-profit)",
    utility: "Spirit layer governance token. Used for strategic oversight, philanthropic initiatives, and ultimate beneficiary governance. Backed by the Wyoming non-profit trust structure.",
    legalAnchor: "Wyoming Non-Profit Act" },
];

window.TOKEN_SUMMARY = (() => {
  const byCat = {};
  let total = 0;
  for (const t of window.TOKENS) {
    byCat[t.category] = (byCat[t.category] || 0) + t.circulating;
    total += t.circulating;
  }
  return { byCat, total, count: window.TOKENS.length };
})();
