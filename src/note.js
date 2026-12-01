"use strict";

const AS_OF = /\bAs of (\d{4}-\d{2}-\d{2})\b/;
const URL = /^https:\/\/[^\s]+$/i;

function itemCount({ note, links, files }) {
  let n = 0;
  if (note && String(note).trim()) n += 1;
  n += (links || []).length;
  n += (files || []).length;
  return n;
}

function validateDraft(input) {
  const errors = [];
  const marketAddress = input && input.marketAddress;
  if (!marketAddress || !/^0x[0-9a-fA-F]{40}$/.test(marketAddress)) {
    errors.push("marketAddress must be a 20-byte hex address");
  }
  const note = input && input.note != null ? String(input.note).trim() : "";
  if (!note) errors.push("note is required");
  const asOf = note.match(AS_OF);
  if (note && !asOf) errors.push('note must include a date in the form "As of YYYY-MM-DD"');
  const links = (input && input.links) || [];
  const files = (input && input.files) || [];
  if (!Array.isArray(links)) errors.push("links must be an array");
  else {
    if (links.length === 0) errors.push("at least one https source link is required");
    for (const link of links) {
      if (typeof link !== "string" || !URL.test(link)) errors.push("each link must be an https URL");
    }
  }
  if (files && files.length) errors.push("this agent submits a note and links only; do not attach files (a firewall may reject SQL-like text in an upload)");
  const items = itemCount({ note, links, files: [] });
  if (items > 3) errors.push("a submission may hold at most 3 items in total (the note plus each link)");
  const opinion = /\b(I (think|believe|predict)|in my opinion|will definitely)\b/i;
  if (note && opinion.test(note)) errors.push("note looks like an opinion or prediction; submit a dated fact with a source instead");
  return {
    ok: errors.length === 0,
    errors,
    asOf: asOf ? asOf[1] : null,
    itemCount: items,
    payload: errors.length === 0 ? { marketAddress, note, links } : null,
  };
}

function formatDraft({ marketAddress, asOf, fact, link }) {
  const date = asOf;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ""))) {
    throw new Error("asOf must be YYYY-MM-DD");
  }
  const body = String(fact || "").trim();
  if (!body) throw new Error("fact text is required");
  const note = `As of ${date}: ${body}`;
  return validateDraft({ marketAddress, note, links: link ? [link] : [] });
}

module.exports = { itemCount, validateDraft, formatDraft };
