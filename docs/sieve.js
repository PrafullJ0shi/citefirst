export function pickMarkets(markets, lo = 0.2, hi = 0.8) {
  return (markets || [])
    .filter((m) => m.evidenceOpen === true && m.odds && m.odds.yes >= lo && m.odds.yes <= hi)
    .slice()
    .sort((a, b) => (a.evidenceCutoffAt || "").localeCompare(b.evidenceCutoffAt || ""));
}

export function formatIst(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Calcutta",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
  return parts + " IST";
}

export function shortAddr(addr) {
  if (!addr) return "—";
  return addr.slice(0, 6) + "…" + addr.slice(-4);
}
