"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const { loadKey, redact, missingKeyMessage } = require("../src/key");
const { pickMarkets, isEvidenceOpen, maxSubmissions } = require("../src/markets");
const { validateDraft, formatDraft } = require("../src/note");

describe("citefirst", () => {
  it("loads a key from the official env name or a 600 file, and never echoes it", () => {
    const prev = process.env.DELPHI_API_ACCESS_KEY;
    const prevFile = process.env.DELPHI_API_KEY_FILE;
    delete process.env.DELPHI_API_ACCESS_KEY;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "citefirst-"));
    const file = path.join(dir, "delphi_api_key");
    fs.writeFileSync(file, "super-secret-key-value\n", { mode: 0o600 });
    process.env.DELPHI_API_KEY_FILE = file;
    try {
      assert.equal(loadKey(), "super-secret-key-value");
      process.env.DELPHI_API_ACCESS_KEY = "env-key-wins";
      assert.equal(loadKey(), "env-key-wins");
      const leaked = redact("Bearer super-secret-key-value in a log", "super-secret-key-value");
      assert.equal(leaked.includes("super-secret-key-value"), false);
      assert.match(leaked, /\[redacted\]/);
      assert.match(missingKeyMessage(), /\/workspace\/secrets\/delphi_api_key/);
      assert.match(missingKeyMessage(), /DELPHI_API_ACCESS_KEY/);
    } finally {
      if (prev === undefined) delete process.env.DELPHI_API_ACCESS_KEY;
      else process.env.DELPHI_API_ACCESS_KEY = prev;
      if (prevFile === undefined) delete process.env.DELPHI_API_KEY_FILE;
      else process.env.DELPHI_API_KEY_FILE = prevFile;
    }
  });

  it("picks mid-range open markets from the snapshot and skips a closed evidence window", () => {
    const markets = JSON.parse(fs.readFileSync(path.join(root, "docs/data/markets.json"), "utf8"));
    const snap = JSON.parse(fs.readFileSync(path.join(root, "docs/data/snapshot.json"), "utf8"));
    assert.equal(markets.length, snap.markets);
    assert.equal(markets.filter(isEvidenceOpen).length, snap.evidence_open);
    const picked = pickMarkets(markets);
    assert.equal(picked.length, snap.mid_range_open);
    assert.ok(picked.length >= 3);
    for (const m of picked) {
      assert.equal(m.evidenceOpen, true);
      assert.ok(m.odds.yes >= 0.2 && m.odds.yes <= 0.8);
    }
    const swiss = markets.find((m) => /Swiss FSO/.test(m.question));
    assert.ok(swiss);
    assert.equal(swiss.evidenceOpen, false);
    assert.equal(pickMarkets([swiss]).length, 0);
    assert.equal(maxSubmissions({ standing: { tier: "restricted" } }), 1);
    assert.equal(maxSubmissions({ standing: { tier: "standard" } }), 3);
  });

  it("accepts a dated sourced draft, rejects opinions, and dry-runs submit without a key", () => {
    const market = "0xbb2666746de61bb1b119398f4db48a53d64e20cd";
    const good = formatDraft({
      marketAddress: market,
      asOf: "2026-12-01",
      fact: "Yonhap reported X in a dispatch at the URL below.",
      link: "https://www.yna.co.kr/example",
    });
    assert.equal(good.ok, true);
    assert.equal(good.asOf, "2026-12-01");
    assert.match(good.payload.note, /^As of 2026-12-01:/);
    const bad = validateDraft({ marketAddress: market, note: "I predict this will pass.", links: [] });
    assert.equal(bad.ok, false);
    assert.ok(bad.errors.some((e) => /As of/.test(e)));
    assert.ok(bad.errors.some((e) => /link/.test(e)));
    const opinion = validateDraft({
      marketAddress: market,
      note: "As of 2026-12-01: I predict the bill will pass.",
      links: ["https://www.yna.co.kr/example"],
    });
    assert.equal(opinion.ok, false);

    const draftPath = path.join(os.tmpdir(), "citefirst-draft.json");
    fs.writeFileSync(draftPath, JSON.stringify(good));
    const ran = spawnSync(process.execPath, [path.join(root, "src/cli.js"), "submit", "--file", draftPath, "--dry-run"], {
      encoding: "utf8",
      env: { ...process.env, DELPHI_API_ACCESS_KEY: "" },
    });
    assert.equal(ran.status, 0, ran.stderr);
    const out = JSON.parse(ran.stdout);
    assert.equal(out.dryRun, true);
    assert.equal(out.wouldSubmit.marketAddress, market);
  });
});
