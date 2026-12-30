// The session that a direct chat was handed to is not running any more (docs/handoff.md, "When the session is closed").
// As with groups, two looks in a row have to miss it, and nothing is deleted: the chat is nobody's until the session is back.
// Meanwhile on-call answers if it covers the chat. Else the session that handed it over is told what came.
import { defaultChatPlatform, handedTo, moveSenders, readState, updateState, type Delivered, type Sole, type WakeState, type Watch } from "../../wake.ts";
import type { ChatPlatform } from "../types.ts";
import type { handoffMessages } from "./handoff.ts";
import { answersDirect, presence } from "./routing.ts";
import { below, inChinese, voiceLine } from "../../reply-style.ts";

/** Woken this short before the last look that found it, the session may not have read the message: ocs holds one back for two minutes. */
export const UNREAD_MS = 150_000;
/** On-call covers the chat but does not begin: tell the session after all. */
const ONCALL_MS = 2 * 60_000;
type Held = Watch & { sole: Sole };

export const handed = (state: WakeState, now = Date.now()): Held[] => state.watches.filter((w): w is Held => w.sole !== undefined && w.expires > now);

/** The chat is nobody's any more, and its session hears why the next time the poller comes round. */
export function endWhole(state: WakeState, w: Held, open: readonly string[] = [...(w.sole.sent ?? []), ...(w.sole.waiting ?? [])].filter((x) => x.done !== true).map((x) => x.id)): void {
  state.watches = state.watches.filter((x) => x.chat !== w.chat);
  for (const s of Object.values(state.senders ?? {})) if (s.chat === w.chat) s.over = true;
  if (w.sole.gone === undefined) state.tell = [...(state.tell ?? []), { owner: w.owner, chat: w.chat, name: w.sole.name ?? w.chat, what: "back" as const, ids: [...new Set(open)] }].slice(-50);
}

export function lookAtHolders(env: NodeJS.ProcessEnv, live: ReadonlyMap<string, string> | null, now: number, log: (line: string) => void, P: ChatPlatform = defaultChatPlatform()): void {
  updateState(env, P, (state) => {
    for (const w of handed(state, now)) {
      const s = w.sole, { misses, state: is } = presence(w.owner, live, s.misses);
      s.looked = now;
      if (is === "unknown") { if (s.gone === undefined) delete s.misses; continue; }
      s.misses = misses;
      if (is === "online") {
        if (s.gone !== undefined) log(w.owner + " is back in " + w.chat);
        s.seen = now;
        delete s.misses; delete s.gone; delete s.taken;
      } else if (is === "offline" && s.gone === undefined) {
        // It wrote after a message: that one was read.
        const wrote = Math.max(0, ...state.watches.filter((x) => x.chat === w.chat && x.owner === w.owner).map((x) => x.created));
        const known = new Set((s.waiting ?? []).map((x) => x.id));
        s.gone = now;
        s.waiting = [...(s.waiting ?? []), ...(s.sent ?? []).filter((x) => !known.has(x.id) && x.at > wrote && x.at >= (s.seen ?? s.at) - UNREAD_MS)];
        delete s.sent;
        log(w.owner + " is gone; " + w.chat + " is nobody's now");
      }
    }
  });
}

/** For the other chat apps: where they keep who has a chat, since when on-call covers it, and how the user hears of what nobody answered. */
export interface Side { P?: ChatPlatform; covers?: (state: WakeState, chat: string) => number | undefined; tellUser?: (chat: string, name: string, ids: string[]) => Promise<boolean> }

/** Tells who has to know: the session itself once it is back, else the one that handed the chat over, unless on-call answers. */
export async function passOn(env: NodeJS.ProcessEnv, me: string | undefined, live: ReadonlyMap<string, string> | null, now: number,
  deliver: (owner: string, text: string) => Promise<Delivered>, T: Pick<ReturnType<typeof handoffMessages>, "back" | "unanswered" | "data">, log: (line: string) => void, side: Side = {}): Promise<void> {
  const P = side.P ?? defaultChatPlatform(), covers = side.covers ?? ((state: WakeState, chat: string) => (me === undefined ? undefined : answersDirect(state, chat, me, now)));
  for (const { chat } of handed(readState(env, P), now)) {
    const w = handedTo(readState(env, P), chat, now), s = w?.sole;
    if (w === undefined || s === undefined || !s.waiting?.length) continue;
    const mark = (change: (sole: Sole) => void) => updateState(env, P, (state) => { const x = handedTo(state, chat, now); if (x?.sole?.at === s.at && x.owner === w.owner) change(x.sole); });
    const name = s.name ?? chat;
    if (s.gone === undefined) {
      const ids = new Set(s.waiting.map((x) => x.id)), open = s.waiting.filter((x) => x.done !== true), back = T.back(name, chat, open.map((x) => x.id), open.some((x) => x.to !== undefined), s.waiting.filter((x) => x.done === true).map((x) => x.id));
      const code = await deliver(w.owner, below(back, voiceLine(env, inChinese(T.data))));
      if (code !== null && code !== 1) mark((x) => { x.waiting = x.waiting?.filter((m) => !ids.has(m.id)); });
      continue;
    }
    const since = covers(readState(env, P), chat);
    if (since !== undefined && s.taken !== undefined) mark((x) => { for (const m of x.waiting ?? []) if (m.at >= since && m.thread === undefined) m.to ??= "oncall"; });
    // On-call answers a thread by itself, and is given the same time for each.
    const gone = s.gone, soon = (m: { at: number; thread?: string }) => since !== undefined && (s.taken === undefined || m.thread !== undefined) && now - (m.thread !== undefined ? Math.max(gone, m.at) : gone) < ONCALL_MS;
    const left = (handedTo(readState(env, P), chat, now)?.sole?.waiting ?? []).filter((m) => m.to === undefined && m.done !== true && !soon(m));
    if (left.length === 0) continue;
    const from = s.from === undefined || s.from === w.owner ? undefined : live?.get(s.from.toLowerCase());
    if (from === undefined) {
      // `lark status` shows it. In the other apps the user is told.
      if (side.tellUser !== undefined && live !== null && await side.tellUser(chat, name, left.map((x) => x.id))) { const told = new Set(left.map((x) => x.id)); mark((x) => { for (const m of x.waiting ?? []) if (told.has(m.id)) m.to ??= "user"; x.told = now; }); }
      continue;
    }
    const ids = new Set(left.map((x) => x.id)), code = await deliver(from, T.unanswered(name, chat, w.owner, [...ids], from));
    if (code === null || code === 1) continue;
    mark((x) => { for (const m of x.waiting ?? []) if (ids.has(m.id)) m.to ??= "session"; });
    log("told " + from + " that " + w.owner + " is gone and " + ids.size + " message(s) wait in " + chat);
  }
}

/** The conversation goes on under another address, after /clear in the same tab. */
export function moveHolder(env: NodeJS.ProcessEnv, chat: string, owner: string, to: string): boolean {
  return updateState(env, (state) => {
    const s = handedTo(state, chat);
    if (s?.sole === undefined || s.owner !== owner) return false;
    for (const w of state.watches) if (w.chat === chat && w.owner === owner) w.owner = to;
    moveSenders(state, chat, owner, to);
    delete s.sole.gone; delete s.sole.misses; delete s.sole.taken;
    return true;
  });
}
