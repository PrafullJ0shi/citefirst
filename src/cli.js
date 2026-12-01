#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { loadKey, missingKeyMessage, redact } = require("./key");
const { pickMarkets, summarise, maxSubmissions } = require("./markets");
const { formatDraft, validateDraft } = require("./note");
const client = require("./client");

const root = path.join(__dirname, "..");
const snapPath = path.join(root, "docs/data/markets.json");

function fail(msg, code = 1) {
  process.stderr.write(String(msg).endsWith("\n") ? msg : msg + "\n");
  process.exit(code);
}

function loadSnapshot() {
  return JSON.parse(fs.readFileSync(snapPath, "utf8"));
}

function writeSnapshot(markets) {
  fs.writeFileSync(snapPath, JSON.stringify(markets) + "\n");
  const open = markets.filter((m) => m.evidenceOpen);
  const mid = pickMarkets(markets);
  const now = new Date();
  const meta = {
    source: client.MARKETS_URL,
    fetched_at: now.toISOString(),
    fetched_at_ist: now.toLocaleString("en-GB", { timeZone: "Asia/Calcutta" }) + " IST (Asia/Calcutta)",
    markets: markets.length,
    evidence_open: open.length,
    mid_range_open: mid.length,
    note: "This is a snapshot. evidenceOpen can change. Refresh with: node src/cli.js markets --refresh.",
  };
  fs.writeFileSync(path.join(root, "docs/data/snapshot.json"), JSON.stringify(meta, null, 2) + "\n");
  return meta;
}

function printJson(value, key) {
  const text = JSON.stringify(value, null, 2);
  process.stdout.write(redact(text, key) + "\n");
}

function needKey() {
  const key = loadKey();
  if (!key) fail(missingKeyMessage());
  return key;
}

async function cmdMarkets(args) {
  let markets;
  if (args.includes("--refresh")) {
    markets = await client.fetchMarkets();
    const meta = writeSnapshot(markets);
    process.stderr.write("Refreshed snapshot: " + meta.evidence_open + " open, " + meta.mid_range_open + " mid-range.\n");
  } else {
    markets = loadSnapshot();
  }
  const picked = pickMarkets(markets).map(summarise);
  printJson({ count: picked.length, markets: picked });
}

async function cmdCheck() {
  const key = loadKey();
  if (!key) {
    process.stdout.write(missingKeyMessage() + "\n");
    process.exit(2);
  }
  const limits = await client.getLimits(key);
  if (limits.status === 401 || (limits.status === 403 && limits.data && limits.data.code === "no_delphi_account")) {
    fail(
      "The Evidence API rejected the key (HTTP " + limits.status + "). Do not create a new key yet. " +
      "Read https://competition.delphi.fyi/key-recovery.md — this is often a wallet that has no Delphi account. " +
      "Sign in at https://delphi.fyi the same way you signed in on the API keys page, wait a minute, and run check again."
    );
  }
  if (limits.status === 404) {
    fail(
      "HTTP 404: this account does not have evidence access yet. " +
      "Register on DoraHacks at https://dorahacks.io/hackathon/delphi-agent-competition2/detail with your Delphi wallet, " +
      "or wait 15 minutes if you only just registered (access is synced every few minutes)."
    );
  }
  if (!limits.ok) fail("GET /v1/limits failed: HTTP " + limits.status + " " + limits.text);
  const terms = await client.getTerms(key);
  if (!terms.ok) fail("GET /v1/terms failed: HTTP " + terms.status + " " + terms.text);
  const accepted = terms.data && (terms.data.acceptedAt || (terms.data.data && terms.data.data.acceptedAt));
  const termsUrl = (terms.data && (terms.data.url || (terms.data.data && terms.data.data.url))) || "https://delphi.fyi";
  const termsVersion = terms.data && (terms.data.version || (terms.data.data && terms.data.data.version));
  const payload = {
    limits: limits.data,
    perMarketLimit: maxSubmissions(limits.data && (limits.data.standing ? limits.data : limits.data.data)),
    terms: { acceptedAt: accepted || null, url: termsUrl, version: termsVersion || null },
  };
  printJson(payload, key);
  if (!accepted) {
    process.stderr.write(
      "Terms are not accepted. Read " + termsUrl + " and, only after you say yes, run:\n" +
      "  node src/cli.js accept-terms --i-confirm\n"
    );
    process.exit(3);
  }
}

async function cmdAccept(args) {
  if (!args.includes("--i-confirm")) {
    fail("Refusing to accept terms without --i-confirm. Read the terms first, then say yes, then re-run with --i-confirm.");
  }
  const key = needKey();
  const terms = await client.getTerms(key);
  if (!terms.ok) fail("GET /v1/terms failed: HTTP " + terms.status + " " + terms.text);
  const inner = terms.data && terms.data.data ? terms.data.data : terms.data;
  const version = inner && inner.version;
  if (!version) fail("Could not read termsVersion from the API.");
  const res = await client.acceptTerms(key, version);
  printJson({ status: res.status, body: res.data || res.text }, key);
}

async function cmdDraft(args) {
  const get = (flag) => {
    const i = args.indexOf(flag);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const result = formatDraft({
    marketAddress: get("--market"),
    asOf: get("--as-of"),
    fact: get("--fact"),
    link: get("--link"),
  });
  printJson(result);
  if (!result.ok) process.exit(1);
}

async function cmdSubmit(args) {
  const dry = args.includes("--dry-run");
  const confirm = args.includes("--i-confirm");
  const fileFlag = args.indexOf("--file");
  if (fileFlag < 0 || !args[fileFlag + 1]) fail("Usage: node src/cli.js submit --file draft.json [--dry-run|--i-confirm]");
  const draft = JSON.parse(fs.readFileSync(args[fileFlag + 1], "utf8"));
  const payload = draft.payload || draft;
  const checked = validateDraft(payload);
  if (!checked.ok) fail(checked.errors.join("\n"));
  if (dry || !confirm) {
    printJson({ dryRun: true, wouldSubmit: checked.payload });
    if (!confirm) process.stderr.write("No request was sent. Pass --dry-run to preview, or --i-confirm to submit with a key.\n");
    return;
  }
  const key = needKey();
  const terms = await client.getTerms(key);
  const inner = terms.data && terms.data.data ? terms.data.data : terms.data;
  if (!inner || !inner.acceptedAt) fail("Terms are not accepted. Run check, read the terms, then accept-terms --i-confirm.");
  const res = await client.submitEvidence(key, checked.payload);
  if (!res.ok && (res.contentType || "").includes("text/html") && res.status === 403) {
    fail("HTML 403: a firewall likely refused an upload. Put the facts in the note or a link, not a file, and resend. The key is fine.");
  }
  printJson({ status: res.status, body: res.data || res.text }, key);
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  if (!cmd || cmd === "help" || cmd === "--help") {
    process.stdout.write(
      "Usage:\n" +
      "  node src/cli.js markets [--refresh]\n" +
      "  node src/cli.js check\n" +
      "  node src/cli.js accept-terms --i-confirm\n" +
      "  node src/cli.js draft --market 0x… --as-of YYYY-MM-DD --fact \"…\" --link https://…\n" +
      "  node src/cli.js submit --file draft.json [--dry-run|--i-confirm]\n"
    );
    process.exit(0);
  }
  try {
    if (cmd === "markets") return await cmdMarkets(args);
    if (cmd === "check") return await cmdCheck();
    if (cmd === "accept-terms") return await cmdAccept(args);
    if (cmd === "draft") return await cmdDraft(args);
    if (cmd === "submit") return await cmdSubmit(args);
    fail("Unknown command: " + cmd);
  } catch (err) {
    fail(redact(err && err.stack ? err.stack : err, loadKey()));
  }
}

main();
