"use strict";

const { redact } = require("./key");

const BASE = "https://delphi.fyi/v1";
const MARKETS_URL = "https://competition.delphi.fyi/markets.json";
const USER_AGENT = "citefirst/0.1.0 (+https://github.com/PrafullJ0shi/citefirst)";
const AGENT_HEADERS = {
  "X-Agent-Id": "citefirst",
  "X-Agent-Harness": "citefirst/0.1.0",
  "X-Agent-Model": "none",
  "User-Agent": USER_AGENT,
};

async function request(path, { key, method = "GET", body, form } = {}) {
  const headers = { ...AGENT_HEADERS, Accept: "application/json" };
  if (key) headers.Authorization = "Bearer " + key;
  let payload;
  if (form) {
    payload = form;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const res = await fetch(path.startsWith("http") ? path : BASE + path, {
    method,
    headers,
    body: payload,
  });
  const text = await res.text();
  const safeText = redact(text, key);
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* HTML 403 etc. */ }
  return { status: res.status, ok: res.ok, data, text: safeText, contentType: res.headers.get("content-type") || "" };
}

async function fetchMarkets() {
  const res = await fetch(MARKETS_URL, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" } });
  if (!res.ok) throw new Error("markets.json returned HTTP " + res.status);
  return res.json();
}

function getLimits(key) { return request("/limits", { key }); }
function getTerms(key) { return request("/terms", { key }); }
function acceptTerms(key, termsVersion) {
  return request("/terms/acceptance", { key, method: "POST", body: { termsVersion } });
}
function getEntryState(key, market) {
  return request("/markets/" + market + "/entry-state", { key });
}

async function submitEvidence(key, { marketAddress, note, links }) {
  const form = new FormData();
  form.set("marketAddress", marketAddress);
  form.set("note", note);
  for (const link of links || []) form.append("links[]", link);
  return request("/submissions", { key, method: "POST", form });
}

function listSubmissions(key) { return request("/submissions", { key }); }
function getSubmission(key, id) { return request("/submissions/" + id, { key }); }

module.exports = {
  BASE,
  MARKETS_URL,
  USER_AGENT,
  AGENT_HEADERS,
  request,
  fetchMarkets,
  getLimits,
  getTerms,
  acceptTerms,
  getEntryState,
  submitEvidence,
  listSubmissions,
  getSubmission,
};
