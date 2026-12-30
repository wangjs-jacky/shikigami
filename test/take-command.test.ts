// `shikigami telegram take` from the words on the command line to the state, with a made-up Telegram and a made-up ocs.
import { afterEach, expect, spyOn, test } from "bun:test";
import { chmodSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { telegramWake } from "../src/platforms/telegram/cli.ts";
import { TELEGRAM_CHAT } from "../src/platforms/telegram/chat.ts";
import { handed } from "../src/platforms/lark/absent-holder.ts";
import { WAKE_SPEC, wakeCommand } from "../src/wake-cli.ts";
import type { CliRun } from "../src/platforms/types.ts";
import { readState } from "../src/wake.ts";
import { autoCleanupTempDirs, tempDir } from "./tmp";
autoCleanupTempDirs();
const before = { ...process.env };
afterEach(() => { for (const k of ["OCS_HOME", "SHIKIGAMI_HOME", "PATH"]) if (before[k] === undefined) delete process.env[k]; else process.env[k] = before[k]; });

test("take, unwatch and give-back on the command line", async () => {
  const bin = tempDir("ocs-bin-"), ocs = join(bin, "ocs"), now = Math.floor(Date.now() / 1000);
  writeFileSync(ocs, "#!/bin/sh\n[ \"$1\" = whoami ] && echo '{\"id\":\"claude-aaaa0001\",\"name\":\"one\"}'\nexit 0\n");
  chmodSync(ocs, 0o755);
  Object.assign(process.env, { OCS_HOME: tempDir("take-cli-"), SHIKIGAMI_HOME: tempDir("take-cli-home-"), PATH: bin + ":" + process.env.PATH });
  const rows = [{ id: 41, date: now - 60, text: "hi", out: true, sender: { id: "700000009" }, reply_to: null, service: false }, { id: 42, date: now - 30, text: "Is the build out?", out: false, sender: { id: "700000001", name: "Kim" }, reply_to: null, service: false }];
  const run: CliRun = async (a) => ({ code: 0, stderr: "", stdout: JSON.stringify(a[0] === "me" ? { id: "700000009" } : a[0] === "info" ? { kind: "user" } : { messages: rows, more: false }) });
  // No poller is started for a test: the round is over once the state says so.
  const cli = { ...telegramWake("en"), binary: () => "telegram", runner: () => run }, whole = cli.whole!;
  const out: string[] = [], log = spyOn(console, "log").mockImplementation((x) => { out.push(String(x)); });
  try {
    expect(WAKE_SPEC.bool).toContain("all");
    await whole({ sub: "take", rest: ["700000001"], all: false, env: process.env, run, deliver: async () => 0 });
    const w = handed(readState(process.env, TELEGRAM_CHAT))[0]!;
    expect(w).toMatchObject({ owner: "claude-aaaa0001", chat: "700000001", sole: { name: "Kim", peer: "700000001" } });
    expect(out.join("\n")).toContain("Still without an answer: 700000001/42");
    expect(out.join("\n")).toContain("shikigami telegram send -- --chat 700000001 --text");
    // It would end the chat without a word.
    await wakeCommand(cli, { positional: ["unwatch", w.id], flags: new Map() });
    expect(handed(readState(process.env, TELEGRAM_CHAT))).toHaveLength(1);
    expect(out.at(-1)).toContain("give-back 700000001");
    await expect(whole({ sub: "handoff", rest: ["700000001"], all: false, env: process.env, run, deliver: async () => 0 })).rejects.toThrow("usage:");
    await wakeCommand(cli, { positional: ["give-back", "700000001"], flags: new Map() });
    expect(handed(readState(process.env, TELEGRAM_CHAT))).toEqual([]);
    expect(out.at(-1)).toContain("Tell your user: 700000001/42");
  } finally { log.mockRestore(); }
});
