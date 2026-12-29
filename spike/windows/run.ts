// Trial for #220, not for main: can a draft be started and ended cleanly on Windows, without /bin/sh?
//   run.exe _run <tree|job> <seconds> <dir> <program> [args]   the runner, in place of the script in src/confined.ts
//   run.exe _ai <mode>                                          a made-up AI, which starts processes of its own
//   run.exe _service <kind> <seconds> <dir> <mode>              a made-up service: starts a runner and stays
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, closeSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const self = process.execPath, [cmd, ...rest] = process.argv.slice(2);
const forever = () => setInterval(() => {}, 1000);
export const startRunner = (kind: string, life: number, dir: string, mode: string) => {
  const p = spawn(self, ["_run", kind, String(life), dir, self, "_ai", mode, dir], { cwd: dir, detached: true, stdio: "ignore", windowsHide: true });
  writeFileSync(join(dir, "pid"), String(p.pid));
  p.unref();
  return p.pid!;
};

/** Everything this process starts from now on ends with it, however it ends: the last handle of the job closes then. */
async function ownJob() {
  const { dlopen, ptr } = await import("bun:ffi");
  const k = dlopen("kernel32.dll", {
    CreateJobObjectW: { args: ["ptr", "ptr"], returns: "u64" },
    SetInformationJobObject: { args: ["u64", "i32", "ptr", "u32"], returns: "i32" },
    AssignProcessToJobObject: { args: ["u64", "u64"], returns: "i32" },
    GetCurrentProcess: { args: [], returns: "u64" },
  }).symbols;
  const info = new Uint8Array(144); // JOBOBJECT_EXTENDED_LIMIT_INFORMATION on 64 bit
  new DataView(info.buffer).setUint32(16, 0x2000, true); // JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
  const job = k.CreateJobObjectW(null, null);
  if (!job || !k.SetInformationJobObject(job, 9, ptr(info), info.length) || !k.AssignProcessToJobObject(job, k.GetCurrentProcess())) throw Error("no job");
}

if (cmd === "_run") {
  const [kind, life, dir, bin, ...args] = rest as [string, string, string, string, ...string[]];
  if (kind === "job") await ownJob();
  const f = { in: openSync(join(dir, "prompt"), "r"), out: openSync(join(dir, "out"), "w"), err: openSync(join(dir, "err"), "w") };
  const p = spawn(bin, args, { cwd: dir, stdio: [f.in, f.out, f.err], windowsHide: true });
  const end = (code?: number) => {
    if (kind === "tree") spawnSync("taskkill", ["/T", "/F", "/PID", String(p.pid)], { stdio: "ignore", windowsHide: true });
    try { closeSync(f.in); } catch {}
    rmSync(join(dir, "prompt"), { force: true });
    if (code !== undefined) { writeFileSync(join(dir, "part"), String(code)); renameSync(join(dir, "part"), join(dir, "code")); }
    process.exit(0);
  };
  p.on("error", () => end(127));
  p.on("exit", (code) => end(code ?? 1));
  setTimeout(() => end(), Number(life) * 1000);
} else if (cmd === "_ai") {
  const [mode, dir] = rest as [string, string];
  const note = (who: string) => writeFileSync(join(dir, "pid-" + who), String(process.pid));
  const child = (m: string) => spawn(self, ["_ai", m, dir], { stdio: "ignore", windowsHide: true, detached: m !== "leaf" });
  if (mode === "leaf" || mode === "orphan") { note(mode); setInterval(() => appendFileSync(join(dir, "beat-" + mode), "."), 100); }
  else if (mode === "middle") { note("middle"); child("orphan").unref(); setTimeout(() => process.exit(0), 700); }
  else {
    note("ai");
    const said = readFileSync(0, "utf8");
    child("leaf"); child("middle").unref();
    if (mode === "hang") forever();
    else setTimeout(() => { process.stdout.write("answer:" + new Bun.CryptoHasher("sha256").update(said).digest("hex") + ":好的"); process.exit(0); }, 3000);
  }
} else if (cmd === "_service") {
  const [kind, life, dir, mode] = rest as [string, string, string, string];
  startRunner(kind, Number(life), dir, mode);
  forever();
}
