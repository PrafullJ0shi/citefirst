"use strict";

const fs = require("node:fs");

const DEFAULT_FILE = "/workspace/secrets/delphi_api_key";

function keyPath() {
  return process.env.DELPHI_API_KEY_FILE || DEFAULT_FILE;
}

function loadKey() {
  const env = process.env.DELPHI_API_ACCESS_KEY;
  if (typeof env === "string" && env.trim()) return env.trim();
  const file = keyPath();
  if (fs.existsSync(file)) {
    const line = fs.readFileSync(file, "utf8").trim().split(/\r?\n/)[0].trim();
    if (line) return line;
  }
  return null;
}

function redact(value, key) {
  if (value == null) return value;
  const text = String(value);
  if (!key) return text;
  if (!text.includes(key)) return text;
  return text.split(key).join("[redacted]");
}

function missingKeyMessage() {
  return (
    "No Delphi API key was found. This agent does not submit anything without one.\n" +
    "1. Sign in at https://delphi.fyi first (that creates the Delphi account).\n" +
    "2. Register on DoraHacks at https://dorahacks.io/hackathon/delphi-agent-competition2/detail with the Delphi wallet shown on your Delphi profile — not a MetaMask address if those differ.\n" +
    "3. Sign in the same way at https://api-access.delphi.fyi and create a Mainnet key.\n" +
    "4. Put the key in exactly one of these places (never in the git repository):\n" +
    "   - a file at /workspace/secrets/delphi_api_key (mode 600, one line, no quotes)\n" +
    "   - or the environment variable DELPHI_API_ACCESS_KEY\n" +
    "The agent reads the environment variable first, then the file. It never prints the key."
  );
}

module.exports = { DEFAULT_FILE, keyPath, loadKey, redact, missingKeyMessage };
