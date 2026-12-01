"use strict";

function yesOdds(market) {
  const y = market && market.odds && market.odds.yes;
  return typeof y === "number" ? y : null;
}

function isMidRange(market, lo = 0.2, hi = 0.8) {
  const y = yesOdds(market);
  return y !== null && y >= lo && y <= hi;
}

function isEvidenceOpen(market) {
  return market && market.evidenceOpen === true;
}

function pickMarkets(markets, options = {}) {
  const lo = options.lo ?? 0.2;
  const hi = options.hi ?? 0.8;
  return (markets || [])
    .filter((m) => isEvidenceOpen(m) && isMidRange(m, lo, hi))
    .slice()
    .sort((a, b) => {
      const ca = a.evidenceCutoffAt || "";
      const cb = b.evidenceCutoffAt || "";
      if (ca !== cb) return ca < cb ? -1 : 1;
      const pa = Number((a.potsRemaining && a.potsRemaining.judgement) || 0);
      const pb = Number((b.potsRemaining && b.potsRemaining.judgement) || 0);
      return pb - pa;
    });
}

function summarise(market) {
  return {
    address: market.address,
    question: market.question,
    category: market.category,
    yes: yesOdds(market),
    evidenceOpen: market.evidenceOpen === true,
    evidenceCutoffAt: market.evidenceCutoffAt || null,
    closesAt: market.closesAt || null,
    judgementRemaining: (market.potsRemaining && market.potsRemaining.judgement) || null,
    delphiUrl: market.delphiUrl || null,
    dataSources: market.dataSources || [],
  };
}

function maxSubmissions(limits) {
  const tier = limits && limits.standing && limits.standing.tier;
  if (tier === "restricted") return 1;
  return 3;
}

module.exports = { yesOdds, isMidRange, isEvidenceOpen, pickMarkets, summarise, maxSubmissions };
