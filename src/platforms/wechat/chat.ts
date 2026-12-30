// WeChat (macOS) through wechat-use (`wechat-use history|send|sent`), for message wake only: WeChat has no
// tasks, threads or reactions shikigami could use. A chat is a wxid (one-to-one) or "<n>@chatroom" (group);
// a message is its server_id. wechat-use reads the local database, so WeChat must be running and set up
// (`wechat-use init`).
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, join } from "node:path";
import type { Capabilities, ChatError, ChatPlatform, ChatResult, ChatSource, CliResult, CliRun, Message } from "../types.ts";
import { ACCOUNT, as, firstOf, joinChat, ownerIn, several, splitChat, told, type Account, lookAgain, unclear } from "./accounts.ts";

/** With the account in front where it is not the first one (accounts.ts). */
export const WECHAT_CHAT_RE = new RegExp("^(?:" + ACCOUNT + "~)?(?:\\d{1,20}@chatroom|wxid_[A-Za-z0-9_-]{4,40}|[A-Za-z][A-Za-z0-9_-]{4,40})$");
export const WECHAT_MESSAGE_RE = /^\d{1,20}$/;
/** Sender id the source gives our own messages (wechat-use marks them sender_is_self, without our wxid). */
export const WECHAT_SELF = "@self";

export const WECHAT_CAPABILITIES: Capabilities = {
  tasks: false, groups: false, attachments: false, commentImages: false,
  wake: true, threads: false, party: false,
};

type Json = Record<string, unknown>;
export const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
const LIMIT = 200;
const MAX_PAGES = 10;

export function wechatCliPath(env: NodeJS.ProcessEnv = process.env): string | null {
  const explicit = env.OCS_WECHAT_CLI;
  if (typeof explicit === "string" && explicit !== "") return existsSync(explicit) ? explicit : null;
  for (const dir of [...(env.PATH ?? "").split(delimiter), join(homedir(), ".local", "bin"), "/opt/homebrew/bin", "/usr/local/bin"]) {
    if (dir !== "" && existsSync(join(dir, "wechat-use"))) return join(dir, "wechat-use");
  }
  return null;
}

function error(result: CliResult): ChatError {
  const named = told(result), text = (named ? named.code + ": " + named.message : result.stderr.trim() || result.stdout.trim()).slice(0, 300);
  // Not signed in, key not extracted, WeChat not running: a person has to fix it.
  const auth = named?.code === "WXS-TARGET-OFFLINE" || /not logged in|未登录|wechat-use init|setup|key|doctor|not running|未运行/i.test(text);
  return { type: result.code === null ? "timeout" : "wechat-use", subtype: String(result.code ?? ""), message: text, exit: result.code, auth };
}

export function json(result: CliResult): ChatResult<unknown> {
  if (result.code !== 0) return { ok: false, error: error(result) };
  // Ids are 19-digit numbers: read them as text before JSON.parse rounds them (2328172313153960812 → …961000).
  const text = result.stdout.replace(/"(server_id|svr_id|msg_svr_id)"\s*:\s*(\d{16,})/g, '"$1":"$2"');
  try { return { ok: true, value: JSON.parse(text) as unknown }; } catch { return { ok: false, error: error({ ...result, code: result.code ?? 1 }) }; }
}

/** A message id as text; a number past 2^53 has already lost digits and is no id at all. */
function idText(v: unknown): string | undefined {
  if (typeof v === "string" && WECHAT_MESSAGE_RE.test(v)) return v;
  if (typeof v === "number" && Number.isSafeInteger(v)) return String(v);
  return undefined;
}

/** `self`: the user's own wxid, where it is known. The one quoted is `chat_user` in a group and `from_user` elsewhere. */
export const wechatToMe = (row: Json, self: string): boolean => row.is_mentioned === true || (isObject(row.refer) && self !== "" && (row.refer.chat_user === self || row.refer.from_user === self));
export function toWechatMessage(row: Json, chat: string): Message | null {
  const id = idText(row.server_id_str) ?? idText(row.server_id);
  if (id === undefined || !WECHAT_MESSAGE_RE.test(id)) return null;
  const seconds = typeof row.create_time === "number" ? row.create_time : Number(row.create_time);
  const time = Number.isFinite(seconds) ? seconds * 1000 : undefined;
  const kind = typeof row.message_kind === "string" ? row.message_kind : "text";
  const refer = isObject(row.refer) ? row.refer : undefined;
  const quoted = refer ? idText(refer.svr_id_str) ?? idText(refer.svr_id) ?? null : null;
  return {
    message_id: id,
    chat_id: chat,
    content: String(row.display_text ?? row.message_content ?? ""),
    msg_type: kind === "system" ? "system" : kind,
    deleted: kind === "recalled",
    sender: {
      id: row.sender_is_self === true ? WECHAT_SELF : typeof row.sender_wxid === "string" ? row.sender_wxid : undefined,
      name: typeof row.sender_display_name === "string" ? row.sender_display_name : undefined,
    },
    reply_to: quoted,
    thread_id: null,
    // Seconds only: two messages can share a position (positionsMayTie).
    ...(time !== undefined ? { message_position: time, time } : {}),
  };
}

/** called: the id the messages carry here. */
export async function history(run: CliRun, chat: string, sinceSeconds: number, called = chat): Promise<ChatResult<{ messages: Message[]; hasMore: boolean }>> {
  // wechat-use returns the newest rows first, at most LIMIT: walk back with --until until the window is covered.
  const byId = new Map<string, Message>(), { account } = splitChat(called);
  let until: number | null = null;
  let previous: number | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const r = json(await run(["history", chat, "--since", String(Math.floor(sinceSeconds)), ...(until !== null ? ["--until", String(until)] : []),
      "--json", "-n", String(LIMIT), "--no-images", "--no-transcribe"]));
    if (!r.ok) return r;
    const rows = (isObject(r.value) && Array.isArray(r.value.rows) ? r.value.rows : Array.isArray(r.value) ? r.value : []).filter(isObject);
    const self = account || rows.map((x) => (x.sender_is_self === true ? x.sender_wxid : undefined)).find((x): x is string => typeof x === "string" && x !== "") || first?.id || ownerIn(firstDesk()) || "";
    for (const m of rows.map((x) => { const m = toWechatMessage(x, called); return m !== null && m.sender?.id !== WECHAT_SELF && wechatToMe(x, self) ? { ...m, to_me: true } : m; })) if (m !== null) byId.set(String(m.message_id), account && m.sender?.id && m.sender.id !== WECHAT_SELF ? { ...m, sender: { ...m.sender, id: joinChat(account, m.sender.id) } } : m);
    if (rows.length < LIMIT) return { ok: true, value: { messages: sorted(byId), hasMore: false } };
    const oldest = Math.min(...rows.map((x) => Number(x.create_time)).filter(Number.isFinite));
    // --until is exclusive: a page of one second only would never move on.
    if (!Number.isFinite(oldest) || oldest === previous) break;
    previous = oldest;
    until = oldest + 1;
  }
  // Still more: report what was read as partial, the poller continues from the oldest unread later.
  const messages = sorted(byId);
  return { ok: true, value: { messages, hasMore: true } };
}

const sorted = (m: Map<string, Message>) => [...m.values()].sort((a, b) => Number(a.message_position ?? 0) - Number(b.message_position ?? 0));

/** Where on-call for the first account keeps its things. */
export const firstDesk = (env: NodeJS.ProcessEnv = process.env): string => join(env.SHIKIGAMI_HOME || join(homedir(), ".shikigami"), "oncall", "wechat", "desk.sqlite");
/** Who has the plain ids, when there are two. Known once a chat was read. */
let first: Account | undefined;
/** The accounts, and which is the first. None when there is only one. */
export async function accountsOf(run: CliRun, env: NodeJS.ProcessEnv = process.env): Promise<{ list: Account[]; first?: Account }> {
  const list = await several(run);
  first = list.length === 0 ? undefined : firstOf(list, ownerIn(firstDesk(env)));
  return { list, ...(first ? { first } : {}) };
}

export function wechatChatSource(run: CliRun): ChatSource {
  return {
    // History is read per chat; there is no lookup by id. `shikigami wechat send` records the position itself.
    lookup: async () => ({ ok: true, value: [] }),
    chatMode: async (_as, chat) => ({ ok: true, value: chat.endsWith("@chatroom") ? "group" : "p2p" }),
    listChat: async (_as, chat, start) => {
      let second = false; // signed in since the last look
      const base: CliRun = async (args) => { const r = await run(args); if (r.code !== 0 && unclear(told(r))) second = true; return r; };
      const read = async () => { const { first } = await accountsOf(run), { account, chat: raw } = splitChat(chat); return history(as(base, account || (first?.id ?? "")), raw, Date.parse(start) / 1000, chat); };
      const got = await read();
      if (!second) return got;
      lookAgain(run);
      return read();
    },
    listThread: async () => ({ ok: true, value: [] }),
  };
}

const quote = (s: string) => "'" + s.replace(/'/g, "'\\''") + "'";

export const WECHAT_CHAT: ChatPlatform = {
  id: "wechat",
  name: "WeChat",
  ids: { message: WECHAT_MESSAGE_RE, chat: WECHAT_CHAT_RE, thread: /^(?!)$/ },
  capabilities: WECHAT_CAPABILITIES,
  positionsMayTie: true,
  replyCommand: (m) => { const { account, chat } = splitChat(String(m.chat_id)), from = account || first?.id; return "shikigami wechat send -- " + (from ? "--account " + quote(from) + " " : "") + "--recipient " + quote(chat) + " --text '…'"; },
  source: wechatChatSource,
};

