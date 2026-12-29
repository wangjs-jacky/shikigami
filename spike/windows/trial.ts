// Drives run.exe through what a draft goes through. Prints a table; a failure of "job", the way that is meant for use, fails the job.
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const exe = resolve(process.argv[2]!), root = join(tmpdir(), "式神 trial " + Date.now());
const read = (f: string) => { try { return readFileSync(f, "utf8"); } catch { return ""; } };
const alive = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const until = async (what: () => boolean, ms: number) => { for (const t = Date.now() + ms; Date.now() < t; await Bun.sleep(50)) if (what()) return true; return what(); };
const prompt = ("第一行 \"引号\" & | > %PATH% ^\n" + "聊天记录 ".repeat(30_000)), sha = new Bun.CryptoHasher("sha256").update(prompt).digest("hex");
const who = ["ai", "leaf", "middle", "orphan"], rows: { kind: string; name: string; ok: boolean; more: string }[] = [];
const fresh = (name: string) => { const dir = join(root, name); mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, "prompt"), prompt); return dir; };
const up = (dir: string) => until(() => existsSync(join(dir, "beat-leaf")) && existsSync(join(dir, "beat-orphan")) && !alive(Number(read(join(dir, "pid-middle")))), 15_000);
/** Who is left, by process and, apart from that, by whether its file still grows. */
async function left(dir: string) {
  await Bun.sleep(1500);
  const size = (f: string) => { try { return statSync(join(dir, f)).size; } catch { return 0; } };
  const a = [size("beat-leaf"), size("beat-orphan")]; await Bun.sleep(700); const b = [size("beat-leaf"), size("beat-orphan")];
  return [...who.filter((w) => alive(Number(read(join(dir, "pid-" + w)) || -1))), ...(a[0] !== b[0] ? ["leaf writes"] : []), ...(a[1] !== b[1] ? ["orphan writes"] : [])];
}
const clean = (dir: string) => { for (const w of who) { const p = Number(read(join(dir, "pid-" + w))); if (p) try { process.kill(p, "SIGKILL"); } catch {} } };
const note = (kind: string, name: string, bad: string[]) => { rows.push({ kind, name, ok: bad.length === 0, more: bad.join(", ") }); console.log(kind, name, bad.length ? "FAILED: " + bad.join(", ") : "ok"); };
const service = (kind: string, life: number, dir: string, mode: string) => spawn(exe, ["_service", kind, String(life), dir, mode], { stdio: "ignore", windowsHide: true, detached: true });
const answered = (dir: string) => [...(read(join(dir, "code")).trim() === "0" ? [] : ["code " + JSON.stringify(read(join(dir, "code")))]), ...(read(join(dir, "out")) === "answer:" + sha + ":好的" ? [] : ["wrong answer"])];
const gone = (dir: string) => (existsSync(join(dir, "prompt")) ? ["prompt still on disk"] : []);

for (const kind of ["job", "tree"]) {
  { const d = fresh(kind + "-answer"), s = service(kind, 60, d, "answer"), ok = await until(() => existsSync(join(d, "code")), 20_000);
    note(kind, "answers and ends", [...(ok ? [] : ["never ended"]), ...answered(d), ...gone(d), ...(await left(d))]); s.kill("SIGKILL"); clean(d); }
  { const d = fresh(kind + "-slow"), s = service(kind, 6, d, "hang"), started = await up(d), pid = Number(read(join(d, "pid"))), over = await until(() => !alive(pid), 15_000);
    note(kind, "too slow", [...(started ? [] : ["did not start"]), ...(over ? [] : ["runner stays"]), ...(existsSync(join(d, "code")) ? ["has a code"] : []), ...gone(d), ...(await left(d))]); s.kill("SIGKILL"); clean(d); }
  { const d = fresh(kind + "-cancel"), s = service(kind, 60, d, "hang"), started = await up(d), pid = Number(read(join(d, "pid")));
    if (kind === "job") process.kill(pid, "SIGKILL"); else spawnSync("taskkill", ["/T", "/F", "/PID", String(pid)], { stdio: "ignore" });
    note(kind, "cancelled", [...(started ? [] : ["did not start"]), ...(await left(d)), ...(alive(pid) ? ["runner stays"] : [])]); s.kill("SIGKILL"); clean(d); }
  { const d = fresh(kind + "-restart"), s = service(kind, 60, d, "answer"); await until(() => existsSync(join(d, "pid-ai")), 15_000); s.kill("SIGKILL");
    const ok = await until(() => existsSync(join(d, "code")), 20_000);
    note(kind, "service killed meanwhile", [...(ok ? [] : ["draft lost"]), ...answered(d), ...gone(d), ...(await left(d))]); clean(d); }
}
// The same under Task Scheduler, which ends a task its own way.
{ const d = fresh("task"), name = "ShikigamiTrial", x = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
  const xml = '<?xml version="1.0" encoding="UTF-16"?><Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task"><Triggers><LogonTrigger><UserId>' + x(process.env.USERDOMAIN + "\\" + process.env.USERNAME) + '</UserId></LogonTrigger><TimeTrigger><StartBoundary>2026-01-01T00:00:00</StartBoundary><Repetition><Interval>PT5M</Interval></Repetition></TimeTrigger></Triggers><Principals><Principal id="A"><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals><Settings><MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy><DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries><StopIfGoingOnBatteries>false</StopIfGoingOnBatteries><ExecutionTimeLimit>PT0S</ExecutionTimeLimit></Settings><Actions Context="A"><Exec><Command>' + x(exe) + '</Command><Arguments>_service job 60 ' + x('"' + d + '"') + ' answer</Arguments></Exec></Actions></Task>';
  const file = join(root, "task.xml"); writeFileSync(file, Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml, "utf16le")]));
  const st = (...a: string[]) => { const r = spawnSync("schtasks", a, { encoding: "utf8" }); console.log("schtasks", a[0], r.status, (r.stdout + r.stderr).trim()); return r.status === 0; };
  const made = st("/Create", "/TN", name, "/XML", file, "/F"), ran = made && st("/Run", "/TN", name), started = ran && await until(() => existsSync(join(d, "pid-ai")), 20_000);
  if (!started) note("task", "starts from Task Scheduler", [made ? ran ? "did not start" : "did not run" : "not registered"]);
  else { note("task", "starts from Task Scheduler", []); st("/End", "/TN", name); const ok = await until(() => existsSync(join(d, "code")), 20_000);
    note("task", "task ended meanwhile", [...(ok ? [] : ["draft lost"]), ...answered(d), ...(await left(d))]); }
  if (made) st("/Delete", "/TN", name, "/F"); clean(d); }
const table = "| way | case | result |\n| --- | --- | --- |\n" + rows.map((r) => "| " + r.kind + " | " + r.name + " | " + (r.ok ? "ok" : "**failed**: " + r.more) + " |").join("\n") + "\n";
console.log(table);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, table);
process.exit(rows.some((r) => r.kind === "job" && !r.ok) ? 1 : 0);
