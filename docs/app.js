import { pickMarkets, formatIst, shortAddr } from "./sieve.js";

const statusEl = document.getElementById("status");
const listEl = document.getElementById("markets");
const countsEl = document.getElementById("counts");

function row(market) {
  const art = document.createElement("article");
  const h = document.createElement("h3");
  h.textContent = market.question;
  const meta = document.createElement("p");
  meta.className = "meta";
  const yes = market.odds && typeof market.odds.yes === "number" ? (market.odds.yes * 100).toFixed(1) + "% yes" : "odds n/a";
  meta.textContent =
    shortAddr(market.address) + "  ·  " + yes +
    "  ·  evidence cutoff " + formatIst(market.evidenceCutoffAt) +
    "  ·  " + (market.categoryLabel || market.category || "");
  art.append(h, meta);
  if (market.delphiUrl) {
    const a = document.createElement("a");
    a.href = market.delphiUrl;
    a.textContent = "Open market";
    art.append(a);
  }
  return art;
}

Promise.all([
  fetch("./data/markets.json").then((r) => r.json()),
  fetch("./data/snapshot.json").then((r) => r.json()),
])
  .then(([markets, snap]) => {
    const picked = pickMarkets(markets);
    countsEl.textContent =
      snap.markets + " markets in the snapshot taken " + (snap.fetched_at_ist || snap.fetched_at) +
      ". " + picked.length + " are open for evidence and in the 20–80% band. The list is not a live feed.";
    statusEl.textContent =
      "This page does not call the Evidence API and does not use a key. It only shows the committed snapshot.";
    listEl.replaceChildren();
    for (const m of picked) listEl.append(row(m));
  })
  .catch((err) => {
    statusEl.textContent = err.message;
  });
