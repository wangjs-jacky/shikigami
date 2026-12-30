// The Telegram "CLI": operations on your own account through GramJS (MTProto), printed as JSON for chat.ts.
//
// The session (api id, api hash and the session string) lives in one file, ~/.config/shikigami/telegram.json,
// mode 600, written by `shikigami telegram connect`. It is a full login to your account: it is never printed,
// logged or passed on a command line. GramJS is loaded only here, on first use.
import { detectLang, type Locale } from "../../i18n.ts";
import { createHash } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { hidden } from "../hidden.ts";
import type { CliResult, CliRun } from "../types.ts";
import type { TelegramRow } from "./chat.ts";

export interface SessionFile { apiId: number; apiHash: string; session: string; /** Whose it is. Files from before on-call have neither. */ user?: string; name?: string }

export function telegramSessionPath(env: NodeJS.ProcessEnv = process.env, mustExist = true): string | null {
  const explicit = env.OCS_TELEGRAM_SESSION_FILE;
  const path = typeof explicit === "string" && explicit !== "" ? explicit : join(env.HOME || homedir(), ".config", "shikigami", "telegram.json");
  return !mustExist || existsSync(path) ? path : null;
}

export function readSession(path: string): SessionFile | null {
  try {
    const v = JSON.parse(readFileSync(path, "utf8")) as Partial<SessionFile>;
    if (typeof v.apiId === "number" && typeof v.apiHash === "string" && typeof v.session === "string" && v.session !== "") return v as SessionFile;
  } catch { /* below */ }
  return null;
}

/** All of it or nothing: the service may read it at any moment. */
export function writeSession(path: string, value: SessionFile) {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const next = path + "." + process.pid + ".new";
  try {
    writeFileSync(next, JSON.stringify(value) + "\n", { mode: 0o600 });
    chmodSync(next, 0o600);
    renameSync(next, path);
  } catch (e) { rmSync(next, { force: true }); throw e; }
}

/** Who is signed in, by the file alone. print changes with every sign-in and gives nothing of it away. */
export interface TelegramAccount { print: string; user?: string; name?: string }
export function telegramAccount(env: NodeJS.ProcessEnv = process.env): TelegramAccount | null {
  const path = telegramSessionPath(env), s = path === null ? null : readSession(path);
  if (s === null) return null;
  return { print: createHash("sha256").update(s.session).digest("hex").slice(0, 16), ...(typeof s.user === "string" && /^[1-9]\d*$/.test(s.user) ? { user: s.user } : {}), ...(typeof s.name === "string" ? { name: s.name } : {}) };
}
/** Notes whose the sign-in is, in a file that does not say so yet. */
export async function learnTelegramAccount(env: NodeJS.ProcessEnv = process.env, run?: CliRun): Promise<void> {
  const path = telegramSessionPath(env), s = path === null ? null : readSession(path);
  if (path === null || s === null || s.user !== undefined) return;
  const r = await (run ?? telegramRunner(path))(["me"]);
  if (r.code !== 0) return;
  const me = JSON.parse(r.stdout) as { id?: unknown; name?: unknown };
  // Somebody may have signed in anew meanwhile.
  if (typeof me.id === "string" && readSession(path)?.session === s.session) writeSession(path, { ...s, user: me.id, name: typeof me.name === "string" ? me.name : "" });
}
/** Deletes the sign-in here first, then ends it at Telegram. ended: Telegram confirmed it. */
export async function telegramLogout(env: NodeJS.ProcessEnv = process.env, end: (s: SessionFile) => Promise<void> = logOut): Promise<{ ended: boolean }> {
  const path = telegramSessionPath(env), s = path === null ? null : readSession(path);
  if (path !== null) { rmSync(path, { force: true }); drop(path); }
  if (s === null) return { ended: false };
  try { await end(s); return { ended: true }; } catch { return { ended: false }; }
}
async function logOut(s: SessionFile): Promise<void> {
  const { Api } = await import("telegram"), tg = await newClient(s.session, s.apiId, s.apiHash);
  try { await inTime((async () => { await tg.connect(); await tg.invoke(new Api.auth.LogOut()); })(), 20_000); } finally { await tg.destroy().catch(() => {}); }
}
async function inTime<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try { return await Promise.race([work, new Promise<never>((_, no) => { timer = setTimeout(() => no(Error("timeout")), ms); })]); } finally { clearTimeout(timer); }
}

// One connected client per session file for the life of the process (the poller keeps it between rounds).
type Client = import("telegram").TelegramClient;
const clients = new Map<string, { of: string; tg: Promise<Client> }>();
/** The next call connects anew. */
function drop(path: string): void {
  const c = clients.get(path);
  clients.delete(path);
  c?.tg.then((tg) => tg.destroy()).catch(() => { /* already gone */ });
}
const dialogsLoaded = new WeakSet<Client>();

export async function newClient(session: string, apiId: number, apiHash: string): Promise<Client> {
  const { TelegramClient } = await import("telegram");
  const { StringSession } = await import("telegram/sessions/index.js");
  const { Logger, LogLevel } = await import("telegram/extensions/Logger.js");
  return new TelegramClient(new StringSession(session), apiId, apiHash, { connectionRetries: 3, floodSleepThreshold: 10, deviceModel: "Shikigami", baseLogger: new Logger(LogLevel.NONE) });
}

async function client(path: string): Promise<Client> {
  const s = readSession(path), of = s?.session ?? "";
  let c = clients.get(path);
  // Signed out, or somebody else signed in: nothing goes through the old connection any more.
  if (c !== undefined && c.of !== of) { drop(path); c = undefined; }
  if (c === undefined) {
    const tg = (async () => {
      if (s === null) throw Object.assign(new Error("no Telegram session in " + path), { errorMessage: "not_authed" });
      let tg: Client;
      try { tg = await newClient(s.session, s.apiId, s.apiHash); } catch (error) {
        throw Object.assign(new Error("the Telegram session in " + path + " is unreadable: " + (error instanceof Error ? error.message : String(error))), { errorMessage: "session_invalid" });
      }
      try { await tg.connect(); } catch (error) {
        // Nothing was sent yet: say so, so a send is not reported as possibly delivered.
        throw Object.assign(new Error("could not connect to Telegram: " + (error instanceof Error ? error.message : String(error))), { errorMessage: (error as { errorMessage?: string }).errorMessage ?? "connect_failed" });
      }
      if (!(await tg.checkAuthorization())) throw Object.assign(new Error("the Telegram session is signed out"), { errorMessage: "AUTH_KEY_UNREGISTERED" });
      return tg;
    })();
    c = { of, tg };
    clients.set(path, c);
    tg.catch(() => { if (clients.get(path)?.tg === tg) clients.delete(path); });
  }
  return c.tg;
}

/** Close every client so a one-shot command can exit (GramJS keeps its socket and timers alive). */
export async function closeTelegram(): Promise<void> {
  const all = [...clients.values()];
  clients.clear();
  await Promise.all(all.map(async (c) => { try { await (await c.tg).destroy(); } catch { /* already gone */ } }));
}

/**
 * A marked peer id as something GramJS can send to. A session string carries no access hashes, so the first
 * unknown peer loads the dialog list once; that fills GramJS' entity cache for every chat you are in.
 */
async function peer(tg: Client, chat: string) {
  const id = /^-?\d+$/.test(chat) ? Number(chat) : chat;
  try { return await tg.getInputEntity(id); } catch (error) {
    if (dialogsLoaded.has(tg)) throw error;
    dialogsLoaded.add(tg);
    await tg.getDialogs({ limit: 1000 });
    return await tg.getInputEntity(id);
  }
}

interface GramMessage {
  id: number; date?: number; message?: string; out?: boolean; mentioned?: boolean; className?: string;
  senderId?: { toString(): string } | null;
  sender?: { firstName?: string | null; lastName?: string | null; username?: string | null; title?: string | null; bot?: boolean | null } | null;
  media?: { className?: string } | null;
  voice?: unknown; audio?: unknown; video?: unknown; videoNote?: unknown; gif?: unknown; sticker?: unknown;
  replyTo?: { replyToMsgId?: number | null; forumTopic?: boolean | null; replyToTopId?: number | null } | null;
}

/** What comes with the text. The preview of a link is nothing of its own. */
function mediaOf(m: GramMessage): string | undefined {
  switch (m.media?.className) {
    case undefined: case "MessageMediaEmpty": case "MessageMediaWebPage": return undefined;
    case "MessageMediaPhoto": return "image";
    case "MessageMediaDocument": return m.sticker ? "sticker" : m.voice || m.audio ? "audio" : m.video || m.videoNote || m.gif ? "media" : "file";
    default: return "other";
  }
}

/** One GramJS message as a row. In a forum topic every message points at the topic's first message; that is not a quote. */
export function rowFromGram(m: GramMessage): TelegramRow {
  const s = m.sender ?? null;
  const name = s === null ? undefined : [[s.firstName, s.lastName].filter(Boolean).join(" "), s.title, s.username].find((v) => typeof v === "string" && v !== "") ?? undefined;
  const r = m.replyTo ?? null;
  const media = mediaOf(m);
  const topicRoot = r !== null && r.forumTopic === true && (r.replyToTopId === undefined || r.replyToTopId === null);
  return {
    id: m.id,
    date: m.date ?? 0,
    text: m.message ?? "",
    out: m.out === true,
    sender: { id: m.senderId ? m.senderId.toString() : undefined, name, bot: s?.bot === true },
    reply_to: r !== null && !topicRoot && typeof r.replyToMsgId === "number" ? r.replyToMsgId : null,
    service: m.className === "MessageService",
    ...(m.mentioned === true ? { to_me: true } : {}),
    ...(media ? { media } : {}),
  };
}

const only = (list: unknown[]) => list.filter((m): m is GramMessage => typeof m === "object" && m !== null && typeof (m as GramMessage).id === "number" && (m as GramMessage).className !== "MessageEmpty");

/** Telegram's own account: it writes the login codes, which nothing here may ever read. The other one only mirrors replies. */
const CLOSED = new Set(["777000", "1271266957"]);
const nameOf = (x: { firstName?: string | null; lastName?: string | null; title?: string | null; username?: string | null }): string => [x.firstName, x.lastName].filter(Boolean).join(" ") || x.title || x.username || "";
interface GramEntity { className?: string; id: { toString(): string }; firstName?: string | null; lastName?: string | null; title?: string | null; username?: string | null; bot?: boolean; deleted?: boolean; self?: boolean; left?: boolean; deactivated?: boolean; migratedTo?: unknown }
/** What the oncall desk needs to know of a chat or of somebody. */
export interface TelegramPeer { id: string; kind: "user" | "group"; name: string; username?: string; /** Seconds. */ date?: number; /** The last message is the user's. */ out?: boolean }
const personOf = (u: GramEntity): TelegramPeer[] => (u.bot || u.deleted || u.self || CLOSED.has(u.id.toString()) ? [] : [{ id: u.id.toString(), kind: "user", name: nameOf(u), ...(u.username ? { username: u.username } : {}) }]);

/** The operations chat.ts, cli.ts and on-call ask for. Each prints one JSON object. */
export async function operate(tg: Client, args: string[]): Promise<unknown> {
  const [op, chat = "", ...rest] = args;
  const { utils, Api } = await import("telegram");
  const at = async () => {
    const p = await peer(tg, chat), id = p.className === "InputPeerSelf" ? "" : utils.getPeerId(p).toString();
    if (CLOSED.has(id)) throw Object.assign(new Error("Telegram's own messages are not read here"), { errorMessage: "CHAT_CLOSED" });
    return { p, id };
  };
  const walk = async (p: Awaited<ReturnType<typeof peer>>, how: Parameters<Client["iterMessages"]>[1], from = 0) => {
    const out: TelegramRow[] = [];
    for await (const m of tg.iterMessages(p, how)) { if (m.date < from) break; out.push(...only([m]).map(rowFromGram)); }
    return out;
  };
  switch (op) {
    case "me": {
      const me = await tg.getMe();
      return { id: me.id.toString(), name: nameOf(me as unknown as GramEntity) };
    }
    case "info": {
      const { p, id } = await at();
      const kind = p.className === "InputPeerUser" || p.className === "InputPeerSelf" ? "user" : p.className === "InputPeerChat" ? "group" : "channel";
      return { chat, kind, ...(id ? { id } : {}) };
    }
    case "history": {
      const [since = "0", limit = "200"] = rest;
      const n = Math.min(Number(limit), 500);
      // reverse: oldest first, starting after offsetDate.
      const list = await tg.getMessages((await at()).p, { reverse: true, offsetDate: Number(since), limit: n + 1 });
      const messages = only([...list]).map(rowFromGram);
      return { messages: messages.slice(0, n), more: messages.length > n };
    }
    case "get": {
      const list = await tg.getMessages((await at()).p, { ids: rest.map(Number) });
      return { messages: only([...list]).map(rowFromGram) };
    }
    // Newest first from here on, for on-call.
    case "latest": return { messages: await walk((await at()).p, { limit: Number(rest[0]) }) };
    case "between": return { messages: await walk((await at()).p, { limit: Number(rest[2]), offsetDate: Number(rest[1]) + 1 }, Number(rest[0])) };
    // Of a group only what mentions the user, answers them, or is from them. Telegram picks it out: nothing else is read.
    case "mine": {
      const [limit, from = "0", to] = rest, { p } = await at(), how = { limit: Number(limit), ...(to === undefined ? {} : { offsetDate: Number(to) + 1 }) };
      const all = [...await walk(p, { ...how, filter: new Api.InputMessagesFilterMyMentions() }, Number(from)), ...await walk(p, { ...how, fromUser: "me" }, Number(from))];
      return { messages: [...new Map(all.map((m) => [m.id, m])).values()].sort((a, b) => b.id - a.id) };
    }
    case "dialogs": {
      const chats: TelegramPeer[] = [], from = Number(rest[0] ?? 0);
      for await (const d of tg.iterDialogs({ limit: Number(chat) })) {
        if (!d.pinned && d.date < from) break;
        const e = d.entity as unknown as GramEntity | undefined, last = { date: d.date, out: d.message?.out === true };
        if (e === undefined) continue;
        if (d.isUser) chats.push(...personOf(e).map((x) => ({ ...x, ...last })));
        else if (d.isGroup && d.id && !e.left && !e.deactivated && !e.migratedTo && e.className !== "ChatForbidden" && e.className !== "ChannelForbidden") chats.push({ id: d.id.toString(), kind: "group", name: nameOf(e), ...last });
      }
      return { chats };
    }
    case "contacts": {
      const { returnBigInt } = await import("telegram/Helpers.js");
      const r = await tg.invoke(new Api.contacts.GetContacts({ hash: returnBigInt(0) }));
      return { chats: "users" in r ? (r.users as unknown as GramEntity[]).flatMap(personOf) : [] };
    }
    case "send": {
      const [text = "", replyTo = "", plain] = rest;
      // Whatever goes wrong up to here, nothing went out.
      const { p: target } = await at().catch((e) => { throw Object.assign(e as Error, { errorMessage: (e as { errorMessage?: string }).errorMessage ?? "not_sent" }); });
      // plain: just as it is written. Otherwise ** and the like are formatting.
      const sent = await tg.sendMessage(target, { message: text, ...(replyTo !== "" ? { replyTo: Number(replyTo) } : {}), ...(plain === "plain" ? { parseMode: false as const } : {}) });
      return { chat: utils.getPeerId(target).toString(), message: rowFromGram(sent as unknown as GramMessage) };
    }
  }
  throw Object.assign(new Error("unknown operation " + String(op)), { errorMessage: "bad_request" });
}

export function telegramRunner(path: string, timeoutMs = 60_000): CliRun {
  return async (args): Promise<CliResult> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<"timeout">((resolve) => { timer = setTimeout(() => resolve("timeout"), timeoutMs); });
    try {
      const value = await Promise.race([client(path).then((tg) => operate(tg, [...args])), timeout]);
      if (value === "timeout") { drop(path); return { code: null, stdout: "", stderr: "Telegram did not answer in " + timeoutMs / 1000 + "s" }; }
      return { code: 0, stdout: JSON.stringify(value), stderr: "" };
    } catch (error) {
      const r = failure(error);
      // Not an answer of Telegram's: the line is broken, and the library may have given up on it.
      if (r.code === 1 && r.stdout.startsWith('{"error":""')) drop(path);
      return r;
    } finally {
      clearTimeout(timer);
    }
  };
}
/** What went wrong, as the operations print it. */
export function failure(error: unknown): CliResult {
  // RPCError carries Telegram's code (FLOOD_WAIT, AUTH_KEY_UNREGISTERED…) in errorMessage.
  const code = typeof (error as { errorMessage?: unknown }).errorMessage === "string" ? (error as { errorMessage: string }).errorMessage : "";
  const message = error instanceof Error ? error.message : String(error);
  const wait = (error as { seconds?: unknown }).seconds;
  return { code: 1, stdout: JSON.stringify({ error: code, message, ...(typeof wait === "number" ? { wait } : {}) }), stderr: "" };
}

/** Calls on with everything Telegram announces, until close(). live: is it still the connection in use? */
export async function telegramUpdates(path: string, on: (update: unknown) => void): Promise<{ live(): boolean; close(): void }> {
  const tg = await client(path), { Raw } = await import("telegram/events/index.js"), all = new Raw({}), used = clients.get(path)?.tg;
  tg.addEventHandler(on, all);
  return { live: () => used !== undefined && clients.get(path)?.tg === used && tg.connected === true, close: () => tg.removeEventHandler(on, all) };
}

const login: Record<Locale, { terminal: string; cancelled: string; api: string; phone: string; code: string; password: string; done(who: string, path: string): string }> = {
  en: { terminal: "shikigami telegram connect asks for your phone, login code and password: run it yourself in a terminal", cancelled: "cancelled", api: "api_id is a number and api_hash 32 hex digits", phone: "phone number (+81…):", code: "login code Telegram sent you:", password: "two-step verification password:", done: (who, path) => "signed in as " + who + "; session saved to " + path + " (mode 600)" },
  zh: { terminal: "shikigami telegram connect 会问手机号、登录码和密码，请自己在终端里运行", cancelled: "已取消", api: "api_id 是数字，api_hash 是 32 位十六进制", phone: "手机号（+81…）：", code: "Telegram 发给你的登录码：", password: "两步验证密码：", done: (who, path) => "已登录 " + who + "，会话存在 " + path + "（权限 600）" },
  ja: { terminal: "shikigami telegram connect では電話番号、ログインコード、パスワードを入力します。自分のターミナルで実行してください", cancelled: "キャンセルしました", api: "api_id は数字、api_hash は 32 桁の 16 進数です", phone: "電話番号（+81…）:", code: "Telegram から届いたログインコード:", password: "2 段階認証のパスワード:", done: (who, path) => who + " としてログインしました。セッションは " + path + " に保存しました（権限 600）" },
  es: { terminal: "shikigami telegram connect pide tu teléfono, el código de acceso y la contraseña: ejecútalo tú en una terminal", cancelled: "cancelado", api: "api_id es un número y api_hash son 32 dígitos hexadecimales", phone: "número de teléfono (+81…):", code: "código de acceso que te envió Telegram:", password: "contraseña de la verificación en dos pasos:", done: (who, path) => "sesión iniciada como " + who + "; guardada en " + path + " (permisos 600)" },
};
/**
 * Sign in once from a terminal: api id and hash from https://my.telegram.org, then phone, code and 2FA password.
 * Prompts go to this terminal only; the session is written to the session file and never shown.
 */
export async function telegramLogin(env: NodeJS.ProcessEnv, flags: Map<string, string | true>, lang: Locale = detectLang()): Promise<void> {
  const w = login[lang];
  if (!process.stdin.isTTY || !process.stdout.isTTY || env.CLAUDECODE !== undefined) {
    throw new Error(w.terminal);
  }
  const path = telegramSessionPath(env, false)!;
  const secret = async (q: string) => { const a = (await hidden(q + " ")).trim(); if (a === "") throw new Error(w.cancelled); return a; };
  const ask = (q: string) => { const a = prompt(q); if (a === null || a.trim() === "") throw new Error(w.cancelled); return a.trim(); };
  const flag = (k: string) => (typeof flags.get(k) === "string" ? (flags.get(k) as string) : undefined);
  const apiId = Number(flag("api-id") ?? env.TELEGRAM_API_ID ?? ask("api_id (https://my.telegram.org → API development tools):"));
  const apiHash = flag("api-hash") ?? env.TELEGRAM_API_HASH ?? await secret("api_hash:");
  if (!Number.isInteger(apiId) || apiId <= 0 || !/^[0-9a-f]{32}$/i.test(apiHash)) throw new Error(w.api);
  const tg = await newClient("", apiId, apiHash);
  try {
    await tg.start({
      phoneNumber: async () => ask(w.phone),
      phoneCode: () => secret(w.code),
      password: () => secret(w.password),
      onError: (error) => { console.error(error.message); return Promise.resolve(true); },
    });
    const session = tg.session.save() as unknown as string;
    const me = await tg.getMe();
    writeSession(path, { apiId, apiHash, session, user: me.id.toString(), name: nameOf(me as unknown as GramEntity) });
    console.log(w.done([me.firstName, me.lastName].filter(Boolean).join(" ") + (me.username ? " (@" + me.username + ")" : ""), path));
  } finally {
    await tg.destroy().catch(() => {});
  }
}
