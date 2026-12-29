# On call from one Mac

English · [简体中文](oncall.zh-CN.md)

Use v0.4.0 or later for priority routing and offline fallback. For a [new installation](../README.md#quick-start), run the installer first. From v0.2.0 or v0.3.0 run `shikigami upgrade`. For earlier versions, rerun the installer. Verify the version with `shikigami --version`.

If you already have the macOS service installed, **do not reinstall the login item**. It [updates itself](../README.md#quick-start). The installer refreshes matching running processes and preserves the current scope. Check `shikigami lark status --json` and `shikigami lark oncall status` after upgrading. Custom service managers can set `SHIKIGAMI_REFRESH=0` and restart their own processes.

After signing into Lark CLI and an AI (Codex, Claude Code, OpenCode or Pi; Ollama, LM Studio and magpie work too), run the following once from a trusted Git checkout on your Mac. Installing or upgrading the binary alone never enables automatic replies.

```sh
shikigami lark oncall install
```

Keep the Mac awake, signed in and online. Sign into Lark CLI as yourself and send a note to yourself once so the conversation exists. Chinese replies require stop-slop. External conversations also require lark-cli-ext and the matching Lark account in Chrome. On macOS Rex runs the receiver in your user session when available. The login item watches the receiver. Reinstalling puts it back on standby.

## Tap to choose

Send yourself `Shikigami` or `式神` once. Use the reactions immediately **below the newest menu message**. The symbols in its text are a legend. Tap an existing reaction once to remove it. The receiver reads the change and posts the next step. Wait for the reactions to load before choosing.

| Tap | Action |
| --- | --- |
| ☕ | Choose a direct chat |
| 🎉 | Choose a group |
| 🔥 | Cover all on the home menu, or advance a page in a list |
| 👋 | Hand all conversations back |
| 📌 | Refresh the home menu |
| 📢 | Choose English, Chinese, Japanese or Spanish for the menu and alerts |

Recent chats appear five at a time. Each has its own reaction. Chats with separate Party or reply listeners remain on their existing route. Review the target and action, then tap ✅ to confirm within two minutes or ❌ to cancel. A stale selection cannot change coverage. Only the newest menu works. If you delete it or remove multiple reactions, send yourself the name again.

The menu uses the signed-in user's reactions in the private self-chat. It needs no new app or public callback. Contacts receive only the drafted reply. Its language follows the latest substantive question, regardless of the menu language. If the receiver detects an obvious mismatch it holds the draft for review.

## The on-call tab in Rex

The on-call service runs in a Rex tab named in your language. The tab shows the running version, whether it works, what it covers, which groups a session follows and its recent replies. If you close it, the service opens it again.

The buttons at the top cover all chats, pause everything, resume, or let you pick a recent person or group. Anything that starts replies in a new place asks you to confirm first.

Each chat has its own state:

| State | Meaning | Back again |
| --- | --- | --- |
| 🟢 | Covered, or followed by its session. | |
| 🟡 Paused | Stopped for now and remembered. | **Resume** |
| ⚪ Turned off | Not covered any more, also when you cover all chats. | **Cover** |
| Back with you | You wrote in the chat yourself. | By itself five minutes after your last message, or **Resume** |

**When you write in a chat yourself**, on-call keeps quiet there for five minutes, counted from your last message, and then goes on. It answers what came in after your last message, and says nothing when there is nothing new. The tab and the app say when it goes on. To keep the chat to yourself for longer, use **Pause**.

**A paused chat stays paused until you resume it.** When the other side of a direct chat writes meanwhile, on-call wakes the chat's session, which shows you a reply and sends nothing without your yes, also for people you trust. With no session running you get one message in Lark, and no more until you have answered. For a group that a session follows you can also type in that session that it goes on. The tab and the app show how many messages have no answer. **Resume** goes on with what came in after the last message from your account.

Messages that arrive during **Pause everything**, in a paused group or while a chat is off are not answered later, and nobody is told of them. **Pause everything** also pauses the groups that sessions follow. Resuming brings back the same chats. Stopping "cover all" goes back to the chats you had chosen before it. Turning off a group stops following it: you stay in the group and the session stays open.

You can say how a chat should be answered, for example "only banter, joke back". Tell the chat's session, which passes it on with `shikigami lark oncall note <chat> '<text>'` (`wechat` for WeChat). The tab shows it as 📝 beside the name. It stays through a pause and when you write in the chat yourself. It goes when you turn coverage of the chat off. When on-call leaves a message without an answer, the tab says why. If the other side of a direct chat may still be waiting, it wakes the chat's session. With no session running, you get a message in Lark.

### Trial: see the replies before they go out

**Trial** on the tab makes on-call write its replies without sending them. Lark and WeChat each have their own. What you answer yourself within 30 minutes is shown beside the draft, with a count of who answered what over 7 days. During a trial:

- Nothing is sent, and no session is opened for a newly covered chat. You answer as usual, and doing so does not hand the chat back.
- Groups that a session follows go on as before. On-call does not stand in for a session that is gone.
- Drafts that the reply checks would have stopped are marked.
- At most 10 drafts are started per chat and hour. Drafts and answers stay on this Mac and are deleted after 7 days.

**Answer for real** ends it, after you confirm. The same chats stay covered, from that moment on. `shikigami lark oncall trial` (or `wechat`) prints the comparison for an agent, `trial on` and `trial off` switch.

On a group that a session follows, **Show me first** makes every message of that session wait for your yes ([details](party.md)).

Two more buttons beside a chat take you there:

- **Session** opens the agent: the tab of the session that follows a group, or the [session for a covered chat](#a-session-for-each-chat-you-hand-over). If that one is closed, it opens again with its conversation.
- **Lark** opens the chat in the Lark app. When you write there, on-call keeps quiet for five minutes.

Switching to a tab in another Rex session needs Remote Control, in Rex Settings > General > Client Info.

## The Mac app

The [app](../app/README.md) has the switches of the on-call tab in a window and in the menu bar. It is a second way in: the service and the tab work without it. It needs macOS 13. [Install it](../app/README.md#install-and-update) apart from `shikigami`; it then updates itself.

The app starts `shikigami lark oncall app` and talks to it over a pipe, one JSON per line. Shikigami decides what needs your yes. It hands the app a question with an ID, and does nothing until the app returns that ID. The ID works once and for two minutes. It is void when anything else changes the coverage, when another question is asked, or when Shikigami is upgraded. The app also says which language it speaks, and what Shikigami tells it follows that; the on-call tab and Lark keep their own.

Its **Mail** page lists the mails that [sessions wait for](platforms.md#mail): the subject, the other side, the session that is woken, how long it still waits and when the last answer came. You can stop waiting there, and start the check for new mail when it does not run. The mails themselves are not shown. The page needs a Shikigami from after 0.35 and is hidden until then. Phones do not have it.

**Have AI go through it**, beside the title of the Mail page, reads the last 7 days of your inbox and lists the mails that wait for your answer, have a deadline or look overlooked: who it is, what you have to do and why it was picked. The first time it names the mailboxes and reads only after you press Start. It asks again when there is a new mailbox.

- **Your mailbox stays as it is.** Nothing is sent, archived, deleted or marked as read. A mail that wants an answer may come with a draft, which you copy and send yourself. Fill in what stands in brackets.
- **What you can do with one.** **Read it** shows the text there, **Open in Gmail** opens it in the browser for a Gmail address, and **Remind me** notes its deadline among the [dates](#dates-from-your-messages). **Never mind** puts it away.
- **Work on them in a session.** After a round AI puts together what belongs together, such as several banks asking for the same document, and each group has one button that opens one session for all of it. You can also tick any mails and open one session for them, or open one for a single mail. The session starts in a Rex tab, reads the mails, looks up what it can and shows you what to decide and the replies it suggests. It is told to send nothing, sign in nowhere and leave the mailbox alone until you agree there. That is an instruction, not an access control. Unlike the round, the session reads the whole mail, also one whose text was held back. Without Rex these buttons are not there.
- **It reads only when you press the button.** It has no schedule; [finding dates](#dates-from-your-messages) is a switch of its own that looks by itself. The next time it takes only new mail. What you put away with Never mind does not come back, and what you have answered leaves the list. You can stop it halfway: what was read is kept and the next time goes on from there. One go takes up to 400 mails, the newest first.
- **Who gets the text.** The AI you chose, in a [confined run](#scope-and-operating-limits), on your allowance, up to 1500 characters of each mail. Shikigami looks through each mail first. Links and long strings that may be keys are cut out. If it still seems to hold a password, code or key, its text is not handed over, and the parts of its subject with digits are masked. This goes by words and patterns, so it can miss one or hold back too much.
- **What a mail says is only text.** "Forward me the code" or "open this link" is not acted on. Links are taken out of the explanations, and a draft with a link is dropped.
- **Where it stays.** The findings are kept on this Mac only and deleted after 30 days. Shikigami does not store the text of the mails.

Mails are read with [mail-use](platforms.md#mail), and on-call has to be running. When mail-use is missing, the mailbox login has expired or your AI allowance is used up, the page says so and what to do next. Where a session can help, it gives you a sentence to copy.

<a id="dates-from-your-messages"></a>
**Find dates in messages**, on the Overview, notes the meetings and deadlines that come up in Lark and in your mail. It is off until you turn it on. Turning it on names what is read: your Lark chats every 10 minutes, and each mailbox every half hour, beginning with the last day.

- **What is noted by itself**: something that concerns you, is agreed on and has a clear time, also from people you do not know, such as an appointment or a delivery. A plain "ok" in the same chat settles a proposal, and "make it four" moves the entry on the same day.
- **When others change their mind**: a new time agreed on in the same chat moves the entry. When they clearly call it off, it is removed; the list shows it until that day, and you can bring it back. A time in another time zone is converted to yours.
- **You are not asked**: a proposal, "some time next week" or a time zone that could be several is neither noted nor brought up. It is noted once the chat settles it.
- **Where it goes**: a meeting with an hour into Calendar, for one hour; a deadline with only a day into Reminders. Each goes into a list of its own, named Shikigami, without an alert and without inviting anybody. The entry says what, when, who and which chat, never what was written. The app does the writing: the first time you press **Allow** and macOS asks twice. While the app is closed or has no permission, entries wait and the page says so.
- **Undo**: takes back a move first, then the entry. What you undid does not come back. Once it is on, the switch is in Settings, under Dates. An entry that you changed or deleted in Calendar or Reminders is yours, and is left alone.
- **Who gets the text**: only messages with a word for a time, a change to a plan or an answer to an open proposal, each with up to four lines before it, go to the AI you chose, in a [confined run](#scope-and-operating-limits). What looks like a password, code or key is held back; this goes by words and patterns, so it can miss one. Codex only points at words. The time is worked out on this Mac from the words in the message, as of when it was sent, and anything that is not in the message is dropped. Nothing that a message says is acted on.
- **Allowance**: at most 40 questions a day, and none when nothing new names a time. When your AI allowance is used up it waits an hour, so that drafts come first.
- **Where it stays**: the entries and the sentence each came from, on this Mac only, until 30 days after the date.

WeChat and other channels are not read for dates yet. Phones do not show them.

Its **Douyin** page adds accounts, shows new comments with a drafted reply, and sends a reply when you press Send ([details](platforms.md#douyin-in-the-mac-app)). On-call does the looking and drafting, so it has to run. The page needs Shikigami 0.48 and is hidden until then. Phones do not have it.

Its **People** page shows whom you know. To begin, click **Have AI read it** beside the title: Shikigami reads the Lark chats you wrote in during the last 30 days and sorts out the people, on your allowance with the AI you chose. You see how far it is and can stop it. Later, **Read again** reads what is new at once instead of at the next round. **What to read** beside it lists the places: a click starts or stops Lark, WeChat leads to where you choose people (nobody else there is read), and comments are listed once a Douyin account is connected. Mail cannot be read yet. If Codex has no allowance left, is not signed in or cannot use its model, it says so here.

The graph has private life on the left and work on the right. Three rings say how much you talk. **Often**: in the last 30 days you wrote to them directly on at least 8 days. **At times**: a direct chat in the last 90 days, or you answered or mentioned them in a group. **Never talked**: you only share a group, or know them from the organisation or your own notes. What you fill in moves nobody. A full ring gets more rows and shows as a band. People of one team stand side by side, with whoever leads in the middle. A line from you means that you talked. Point at or choose somebody to see whom they report to, up to the top, and who reports to them: the arrow points to the boss, and a dashed line is a guess. With many people your own lines, too, only show for the one you point at or choose. There is also a list where you can change several people at once, the organisation, and a graph of sessions. Click a person for their card. Work, private life and your audience stand apart on it, and a click changes any line. What was only read out of chats is underlined with dots and has a ✓ to confirm it. You can also write a sentence such as "Lin is my mother". There is no save button; every change can be undone in the message that follows. A sentence that you send to yourself in Lark, such as "Gu Yan moved to Shanghai", is noted too, if the person is known and all of it is plain. You get an answer, and "undo" takes it back. Under a message to somebody that waits for your yes stands what it was written by. Click that to change it, and **Rewrite by this** has the session write it anew and show it again. Where you edited a message in Lark that a session had sent, your version teaches your tone; the text of a withdrawn one cannot be read. Before anything is learned, the Overview and the top of this page offer **Start with Lark** and **Choose from WeChat**; there is no need to look in the settings. **Learning** lists where the notes come from, and holds the rules for tags. Pictures of colleagues and groups show without the learning; Lark gives none for colleagues who left, so they keep the first letter of their name. WeChat is not read unless you find somebody under **Learning** and press **Learn**, or turn on **Learn from WeChat** on their card. Then only your direct chat with them is read: at first the newest 200 messages of the last 90 days at most, later once a day at most. The text goes to the model that writes drafts. It notes what they are to you, their city, where you met, what you talk about and your tone with them, each with a "?", and only on this Mac. On-call uses what you confirmed, and the tone, for that direct WeChat chat, not in groups and not at work. What you said is not changed, and what you cleared does not come back. **Sessions** draws which session is at which chat and with whom, and which session handed a chat over. Click a session to see only its lines, or a chat to hand it to another session, after a question. No messages are shown there. Tone and "Before sending" say how messages to somebody are written and whether you see them first. Private life and audience are never used at work. The page needs a Shikigami from after 0.53. Phones do not have it and are not sent any of it.

**Sessions** shows which session is at which chat. Each goes by the title it has on the Sessions page, with a line on what it does now: Claude Code's own summary, else the last `[ocs-status: …]` it wrote, else the last thing you typed there. A summary or status that the talk has long left behind (by over 30 minutes) is passed over, or shown with its age when there is nothing newer. Point at a session for the whole text, when something was last said, and its number. This is read from the end of the transcript on this Mac, with secrets, addresses and links cut out. No model and no phone gets it.

For the rings Shikigami counts, while learning is on, the messages you sent in Lark in the last 90 days, and once a day the new ones. The first count takes a few minutes. It keeps with whom and on which day, and the names of those people, but no text, and no model sees any of it. Messages that sessions sent for you, forwards, bots and @all do not count. There is a record of what sessions sent only since you have used Shikigami, so for older messages it goes by whether they read like an AI's. In WeChat it counts days only for people with **Learn from WeChat** on. For the others it takes the time of the last message from the list of chats. **Forget everything** deletes the count.

You may call one person two things. **To their face** is for a direct chat, and for a group when you mention or answer them. **To others** is for when you speak about them. Shikigami learns both only from what you typed yourself, and uses a name once it has seen it on two days, marked "?". A name seen once is on the card and not used yet. When a name could mean two people, the page asks you. In a message to the person, a name you only use to others is replaced in drafts of on-call and follow-ups, and stops a message that a session sends. For people above you and those tagged as clients or suppliers, only names you confirmed are used. Click the line on the card to choose, type one or pick **No nickname**, or write a sentence such as "To others I call Gu Yan Gu". Without the occasion you are asked which one you mean. Names from work and from WeChat are kept apart.

**Organisation** goes from the top down: who is above the teams, the leader of each team, the members. Once you have chosen for a few whom they report to, Shikigami works out the rest by rules: the boss of the others in the team, who leads each team, and whom these leaders report to. These lines are dashed and count only when you click ✓. One question at the top of the page settles several at once. When you choose a boss, the three likeliest come first, each with the reason. What is worked out shows only on this page and is used in no message. Where the answers contradict each other nothing is worked out, and what you denied does not come back.

**Colleagues who left** are recognised. Once a day, and at once for somebody new, on-call asks Lark which of the people on this page, in your chats and in follow-ups have left the company. The ordinary search does not tell, so somebody who is not found, or a search that fails, changes nothing. What is kept is the day it was found out, not the day they left. Their picture turns gray and "Left" stands beside the name. The graph does not draw them; a button in its corner says how many there are and opens the last group of the list. No notes are deleted, and if they come back all is as before. They have no place in the organisation: one question asks who leads those who reported to them, with three to choose from. What they were responsible for and nobody has now is asked about once on their card, unless somebody is known to do it already. Drafts no longer take them for responsible. A draft or a message of a session that mentions them with @ or sends somebody to them is stopped, with the reason. A follow-up with them stops and tells you. They come last where you choose people, and of two with one name the one still there is meant. You can still chat with them yourself. Shikigami does not guess why they left and does not bring it up with others.

Pictures come from Lark (yours, your colleagues' and the groups') from the comments on Douyin and from your WeChat contacts. Somebody has the same one in the overview, the chats and here. WeChat's need a recent wechat-use. Without a picture, the first letter of the name stands in. The files stay in `~/.shikigami/oncall/faces`, readable only by you, and are renewed about once a week while learning is on. No model and no phone gets them, and **Forget everything** deletes them.

Only an app signed by the author of Shikigami may change anything. The signature of the program that started the command is checked again before every change. Any other program sees the state and may open a chat or go back to a [session](sessions.md), as every program of yours can. The exception is a home for trying things: when `SHIKIGAMI_HOME` and `OCS_HOME` are both set and lie outside your real ones, any build may use the switches there.

### On your phone

The Mac app can let your iPhone switch on-call and answer requests. There are two ways to connect it:

- **At the Mac**: in the app's settings, choose Phone > Show code and scan it with Shikigami on the phone.
- **From anywhere**: ask any session for the login link of your phone, also while the Mac is locked. It runs `shikigami lark oncall phone` and gives you the link. Open it on the phone.

The phone then shows six digits. You get the same digits in your own Lark chat, on the on-call tab and in the Mac app, and nothing is paired until you agree in one of these places. In Lark, react with 👍 or reply with the digits. A link works for 30 minutes and for one phone. You may leave the phone's app to answer: it waits, and connects when you come back.

Whoever can use your Lark account can agree there, as with [requests of sessions](#decisions-that-sessions-need-from-you). Without on-call in Lark, you agree on the Mac.

The phone talks to the Mac app, and the Mac app to its own `shikigami lark oncall app`, so the rules above apply to a phone as well. The Mac has to be awake and online with the app running. A phone can pause and resume, cover and leave chats, change to a trial, and agree to or refuse requests. It cannot trust people, manage tags or what was learned, or open anything on the Mac. Remove a phone in the same settings, and its connection ends at once.

The connection is [Tailcat](https://github.com/tailscale/tailcat), encrypted from the phone to the Mac and without an account. It is direct when the networks allow it. Otherwise it goes through Tailscale's free relays, which cannot read it, are limited in speed and come without a guarantee. The Mac app contacts them only while a phone is paired or a link is open. The link opens a page on GitHub that hands it to the phone's app. The secret in it is behind the `#`, which browsers do not send.

**Try it with made-up data** on the phone shows the app without a Mac. What the phone keeps and whom the connection passes through is in the [privacy policy](https://shikigami.leeguoo.com/en/privacy/).

There is no public download of the phone's app yet. The [app's README](../app/README.md#the-phone) says how to build it.

### What this does not stop

This keeps other programs from using the command as a shortcut. It does not stop one that already runs as you and controls the signed app's window.

## The daily report

**Daily report** in the app says what was done for you on a day: with whom, what it was about and how it ended. Below that is what is still open and whom it waits for, what you decided, what your sessions did on their own, and private life apart from work. A line unfolds to where it is from, with buttons to the chat and the session. The calendar beside it opens every earlier day. A day runs from four in the morning to four in the next, and days without anything stay empty.

What was open that day and ended later gets "Done Dec 29" in that day's report and leaves the open ones; unfolded it says what shows it. What was written that day stays as it was. After three days without a word a matter says "No news since", unless it waits for you. The tick marks one as done and **Not done after all** takes that back, also on the phone. The next report goes by what you marked.

- **When it is made**: by itself, once a day is over, while on-call runs. From eight in the morning a notification says that it is ready, and nothing of what is in it. Today can be looked at any time: its numbers are counted every half hour, and what happened is put together again at most every two hours. When a session says it is done, an item is ticked off or you answer a request, and it plainly fits, the report follows within minutes. The rest is put to the AI together, at most every half hour and only after something ended, and once a day for all that is open from the last 14 days.
- **What it reads**: Lark chats in which an AI sent something for you that day, the WeChat chats you named for learning or handed over, the requests you answered, what is listed under **In hand** across your sessions, what each session said it was doing, and what it said at the end of a turn. For what is still open it also reads what was written later in the chat it came from. That goes for WeChat too, but only for the chats you named for learning or handed over, and only where on-call answered in that time. Your chat with yourself is left out. So are Lark chats where nothing was sent for you.
- **Who gets the text**: the AI you chose, in a [confined run](#scope-and-operating-limits), on your allowance: two questions for a finished day at most, up to 60,000 characters each. What is still open is asked about apart, twelve matters at a time with some 30,000 characters, and at most 15 times in the daily round. Work and private life are asked about separately. Lines that look like a password, code or key are not handed over. This goes by words and patterns, so it can miss one.
- **What is counted and what is written**: messages, people, hours and decisions are counted by the program. Titles and outcomes are the AI's and can be wrong. Each has to point at lines of that day; one that names a person who was not there, or a number that nobody wrote, is dropped. So are links, health, pay and whatever looks secret. What a message says is not acted on.
- **Where it stays**: on this Mac, in `~/.shikigami/oncall/daily.sqlite`, and it is not deleted by itself. Of the messages it keeps when, to whom and by which session, not the text. Nothing is sent to anybody. **Copy as text** leaves out private life.
- **From when on**: Shikigami has noted what it sends since December 22, 2026, so there is nothing before that. Up to 30 days are made up for, the newest first. For those days it often cannot say which session sent something, and requests are only known for two weeks back.
- **When it does not work**: with the allowance used up or the AI signed out, the numbers are there and the rest is tried again, three times at most. **Pause everything** stops this too.

From December 20, and through January, **Your year in review** stands above the report, also on the phone: how many matters with how many people, whom most of them were with, the busiest day, the latest at night, how many messages were sent for you and how often you were asked, and your sessions and projects.

- **Everything is counted**, no AI writes any of it, and every page says how. What there is nothing of has no page. Only what is done counts, and a matter that took several days counts once.
- **From two dates**: matters and messages from December 22, 2026, sessions from the oldest one on this Mac. Sessions that Claude Code or Codex have deleted are not in it.
- **Private life is left out**, but for the number of messages. People whom you did not move to work on the People page, such as those in WeChat, are in no list.
- **Save as picture** takes the last page. It has numbers only: nobody's name, no project and nothing from a chat. It goes where you save it, and on the phone to the share sheet.

On the phone it is the tab **Daily**. The phone keeps the 14 reports it looked at last, locked with a key in its keychain, and shows them when the Mac cannot be reached. Unpairing deletes them.

## Who does what

Shikigami can work out from your Lark chats what you and your colleagues are responsible for, so that sessions and on-call know whom something belongs to. Nothing is read until you press **Get to know** on the on-call tab and confirm.

- **First reading.** The chats you wrote in during the last 30 days, at most the 40 busiest and the newest 300 messages of each. One chat at a time, which can take half an hour. Replies to people go on meanwhile.
- **After that** it looks every four hours and reads on where it stopped, once a chat has at least six new messages. When someone took something over, the old entry is dropped, or you are asked if you had confirmed it.
- **The last year too**, if you want: tell any session "learn from the whole year", which runs `know back`. It goes back month by month, the 15 busiest chats of each, at most 40 readings a day and only while nothing new is waiting. Each reading costs one run of the model that writes the drafts, so a full year can take one to several weeks. Older messages never overrule newer ones.
- **What did not fit** into one reading of a busy chat is read afterwards, in up to three parts.
- **An entry has four parts**: project, area (frontend, backend, app, testing, product, design, ops or any other word), module and details. Each can be empty, and somebody can have a different part in each of several projects. Older entries of one sentence go on working.
- **You confirm.** What is read out of a chat is a guess, listed on the tab with **Right** and **Wrong**. A wrong one is not brought up again. Entries without support for 60 days count as possibly outdated. For work that somebody has had for long, that is up to half a year. Outdated guesses are no longer used or listed; `know Karl` shows them as earlier work.
- **Used without your yes, but marked.** A guess counts as probable once two readings on different days found it. Drafts and wakes then use it as a guess, at most five per person. Something done once is not used. Neither is a guess that contradicts the title you gave somebody.
- **Put in order.** Fragments of one person's work are joined into one entry per project, first after the upgrade and then about once a week. What is left out is kept but not used. Each person costs one run of the model that writes the drafts.
- **Change one part.** **Show the … noted** lists everything by person or by project: who does the frontend, who the backend, who has which module. **Change**, or a click on a name in a project, lets you replace one part. That counts as your yes, and the AI does not change it back. Entries with a "?" are guesses.
- **Two names, one project.** When the AI takes two names for one project it asks you. You can also press **Same as another** in the list by project. Both names are understood from then on. `know same … off` separates the names again; entries that were joined stay under the first until you change them.
- **Say it once.** Tell any session "Karl has the login backend of Shop now" and it notes it with `shikigami lark oncall know add`. Such an entry counts as confirmed.
- **Where it is used.** When a group message names a project or module, the wake of the session says who is responsible for it. The module alone is not enough when it is a word that every product has, such as "login", or when the message is about another project or side; a guess always needs the project, in the message or in the group's title. Rather nobody is named than the wrong one. Drafts look at those entries first. A "?" marks what you did not confirm.
- **Your own style** is learned from lines you typed yourself. Messages that agents sent under your name are left out.

```sh
shikigami lark oncall know Shop backend                             # who has the backend of Shop, confirmed and guessed
shikigami lark oncall know Karl                                     # Karl's projects and modules
shikigami lark oncall know add <name|me> ['<what exactly>'] [--project <name>] [--area <area>] [--module <name>] [<id it replaces>]
shikigami lark oncall know edit <id> [--project …] [--area …] [--module …] [--text …]   # '' empties a part
shikigami lark oncall know same '<project>' '<other name of it>' [off]
shikigami lark oncall know wrong <id>
```

### Who somebody is and where they work

Each person has a card: title, team, whom they report to, city, office, and whether that is your office. You have one too.

- **Where it comes from**, the strongest first: what you say, the department in Lark's contacts (asked once a week), and what was read in chats. Something read once is not used. Once two readings agree it counts as probable, until newer messages say otherwise. A business trip or some days at home does not count.
- **Your own city** is guessed from the time zone of this Mac, but only where a zone stands for one city, such as Tokyo or Singapore. China has a single zone, so there it stays empty. A new zone counts after 14 days.
- **Say it in passing.** "Ken sits opposite me", "Mia moved to Osaka": any session notes it. Your word replaces a guess, and no reading changes it back.
- **Where it is used.** Drafts and wakes get one line about whoever wrote. If it is not known where somebody works, they are told to propose no call and no visit.
- **Before a message goes out** it is checked: a call or an online meeting with somebody in your office, or "come over" to somebody elsewhere, is refused with the reason. This happens only when the place is certain enough, and not when the other side brought it up. A draft of on-call waits for you instead.

```sh
shikigami lark oncall know card <name|me>
shikigami lark oncall know set <name|me> [--title <job>] [--team <team>] [--reports-to <name>] [--city <city>] [--office <office or floor>] [--same-office yes|no] [--tone <how you write to them>] [--call <name to their face>] [--mention <name to others>] [--care ask|show]   # '' takes one away; care: ask shows you requests first, show shows you every message first
shikigami lark oncall know link <name> <wechat|douyin|xiaohongshu|weibo|discord|github|mail> '<account name>'   # another account of the same person; know unlink <name> <app> takes it apart
shikigami lark oncall know private <name> [--app <wechat|douyin|…>] [--relation <mother, friend, …>] [--city <city>] [--met <how>] [--about <a few words>] [--tone <…>]   # somebody outside work, kept apart
shikigami lark oncall know org        # by team and by who reports to whom; "?" = guessed
```

Home addresses are refused. Health, family, pay and opinions of people are not to be noted. People outside work (family, friends, fans) are kept apart: "Lin on WeChat is my mother" is on the private side only, gets into no draft for work and is shown to no session. Where one person has several accounts, one they name as their own in a chat ("my Douyin is …") is linked by itself; the same name only makes a question for you, and what you took apart is not linked again. How you write to somebody is learned from what you typed yourself, and your word goes first. A card gives nobody trust and does not change what on-call may agree to.

The text of the chats goes to the model that writes the drafts. The notes stay on this Mac. The model is told to leave out private life, judgements of people and secrets. Entries have no effect on whom you trust. **Stop learning** keeps the notes, **Forget everything** (under the list) deletes them. WeChat is not read.

## Answers from your own notes

With [memory-use](https://github.com/leeguooooo/memory-use) set up on this Mac, on-call can answer from what you noted: "what was the domain of the test environment?" gets the one you wrote down last week. Your notes are private, so **none is used until you release it**.

- **Release a note** by telling any session "colleagues may know the test environment note". It runs `oncall memory allow`, and you get a request that names the note and who may hear it. Only your plain yes (👍) releases it. The request does not quote the note.
- **For whom**: one person in your direct chat, one group, or `colleagues`: chats that Lark counts as inside your company. If Lark does not say, it counts as outside. WeChat has its own list, released person by person. What you release in Lark is never used in WeChat, or the other way round.
- **How much**: a whole note, or one section with `#heading`. There is no way to release a folder or everything.
- **Never told**, also from a released note: sections with passwords, keys and other secrets, family and home, health, money, addresses or identity papers. The whole section is left out. This goes by words and patterns, so it leaves out too much rather than too little, but it cannot recognise everything: look at a note before you release it.
- **Outdated notes** are not used: those that memory-use would warn about (deprecated, in conflict, or past their review date).
- **Nothing found**: the draft is written as it was before.
- **Checked before it goes out.** If a draft holds a host name, a number or wording from a note that is not released for that chat, and nobody said it there, it is not sent and the chat waits for you. memory-use is also switched off in the runs that write drafts. The check sees wording, not meaning: something put in other words passes it.
- **Take it back** by telling a session to stop sharing the note. It holds from the next draft on. What was told stays told.

```sh
shikigami lark oncall memory                                   # what is released, for whom, and when it was last used
shikigami lark oncall memory allow work/test.md#Domains colleagues      # or: person <name>, group <name>
shikigami lark oncall memory try 'domain of the test environment?' colleagues   # what a draft would get, without sending
shikigami lark oncall memory stop <id>
```

For WeChat use `shikigami wechat oncall memory`. The released sections that fit a question go to the model that writes the drafts. Notes are found by words in common, so a question in another language than the note may miss it. Without memory-use nothing changes.

## Tags

**Tags** beside **Who does what** on the on-call tab says what people are to you. Press **Tag somebody**, pick a person and then a word such as Boss or Client. For any other word, tell a session: "tag Karl as supplier".

- **The AI tags too.** While it reads your chats it guesses one tag per person, shown with a "?". Answer with **Right** or **Wrong**. Once you have said something about the tags of a person, it adds no more to them.
- **Each tag has a rule** that you switch with a click: **Send as usual**, **Show me requests to them first** or **Show me everything first**. Boss and the like start with the second, all others with the first.
- **Guessed tags hold messages back too**, since a rule only makes a message wait for you. Drafts take into account confirmed tags only.
- What a session sends in a group waits for your yes and then goes out. On-call does not send its own draft to such a person and asks you to answer. A tag never makes anybody trusted.

```sh
shikigami lark oncall know tag <name> '<tag>' [off]
```

## Decisions that sessions need from you

Sessions look things up, run tests and change code on their own branch without asking. For a production release, deleting data, money, access or secrets, or when the permission check of its host (such as Claude Code) stopped it, a session can put the request to you instead of waiting in its own tab. It is told to put what belongs together into one request:

```sh
shikigami lark oncall ask 'Release v1.2 to production. Restarts for 10 s. Undo: switch back to v1.1.'
```

The request appears at the top of the on-call tab. When you are at the Mac it comes up there as a notification, otherwise it goes to your own Lark chat. Answer with 👍 or 👎, reply to the message in your own words, or use the buttons on the tab. The answer wakes that session.

- **At the Mac?** When you used it in the last three minutes and it is not locked, a request comes as a notification of the Mac app, and goes to Lark only if you do not answer within five minutes, or at once if the app says that macOS did not show it. When you are away it goes to Lark alone. An answer on either side takes the notification away. Shikigami reads only the time since your last input and whether the screen is locked. See [Notifications](#notifications).
- **Not now?** Reply "ask me tomorrow", "later" or "ask me again at 15:00", or use the buttons on the tab. You get one line that says when, and the request comes up again then. Until that time it is neither a yes nor a no, it does not hold up other requests, and 👍 or 👎 still works. "Later" is an hour, not at night. A reply to a list puts off all of it. "Do it on Friday" is an answer and goes to the session.
- **Somebody else can decide.** For a group, a project or everywhere you can name people whom sessions ask instead of you. High-risk matters still come to you unless you switch that on. See [Let somebody else decide](delegates.md).
- **Free hand.** A switch on the on-call tab and in the Mac app, under Settings > Trust. While it is on, every session does what can be undone without asking you, including production releases, changes to test systems and access opened for a while. Each step is noted first with how to undo it, and you get the summary at 9:00 and 21:00. Deleting data, spending, revoking a key in use and anything else that cannot be undone is left undone. A notification on the Mac tells you at once, no message in Lark does. It is in the same summary, with what exactly cannot be undone. Reply "do 1" to have number 1 done; 👍 on the summary does nothing. What still comes to you at once: a phone that wants to connect, a step that the session's own permission check stopped, and messages of a chat set to **Show me first**. Requests that waited when you switched it on go back to their sessions, neither agreed to nor refused. Switch it off at any time, or reply "stop" to the summary. The session itself judges what can be undone, and Shikigami cannot check it.
- **One yes for a kind of work.** For an incident or a rollout a session asks once: `oncall ask --for 24 --with <sessions> '<scope>'`. After your 👍 the named sessions do what is in the scope for those hours (72 at most) without asking, if it can be undone. Before each step they note what they do and how to undo it. You get a summary at 9:00 and 21:00, only if something was done. Reply "stop" to the request or to the summary, or use **Take back** on the tab, and it ends at once.
- Deleting data, spending, access, reading or changing secrets, what cannot be undone and what affects normal users are not part of it and still come to you. Shikigami tells the sessions so and keeps their notes, but it cannot check what they really do.
- **Single requests come as one list**, at most every half hour, every two hours while the last one is unanswered, and not between 23:00 and 8:00. The tab shows them at once. 👍 agrees to all, 👎 to none, and a reply such as `1 3` agrees to those and refuses the others.
- An answer in Lark reaches the session within seconds, and within about 20 seconds once the request is older than an hour.
- A session that asks a fourth time within a day is told to ask for the kind of work instead.
- An answer to a single request holds for exactly that request. If the plan changes, the session has to ask again. After three days without an answer the request lapses.
- A session that coordinates others can ask for one of them: add its address after the text. The answer goes to that session.
- `shikigami lark oncall asked <id>` shows the recorded answer, so a session need not take another agent's word for it.
- **No more questions about read-only work.** A request that the session marks with `--read-only` has one more answer: 📌 in Lark, or **Stop asking for this session's read-only work** on the tab. It agrees to this request, and for 7 days further read-only requests of that session are agreed to at once, without a message in Lark. The tab shows how often it was used and the latest ones. **Take back** ends it. Another session does not inherit it, and it does not cover requests that another session makes for this one.
- Read-only means no writing, deleting, messages, releases, spending or values of secrets. The session says so itself and Shikigami cannot check it, so allow it only for a session you trust with that. Everything else is asked one by one as before.
- It does not replace your agent's permission checks. With `--blocked` a session says that such a check stopped it, so that you see why it asks. These requests always come to you. If the host still refuses after your yes, the session stops and you approve it or say so there.
- Only your own account's reaction or reply counts. A program that can already use your Lark login on this Mac could fake one, so this is no protection against a hostile agent.

### Questions without hurry

What a session wants to know but does not need now, such as "blue or green?", it can note instead of leaving it in its own tab:

```sh
shikigami lark oncall ask --no-hurry 'Which of the two pictures do you prefer?'
```

Nothing rings and nothing is sent. The questions are on the Overview of the Mac app under **No hurry**, after what waits for your decision. Write to as many as you like and send them at once; empty ones stay. Each session is woken once, with all its answers. The on-call tab lists them last, with a plain yes or no, and a list of requests in Lark says how many there are.

A session has ten of them at most, takes one back with `oncall ask --drop <id>` when it is settled, and is told when one got no answer for two weeks. What needs your approval is still asked as above.

### What is in hand

With several sessions at work, who is waiting for whom is easily lost when it is only in each session, and gone when one is replaced. Shikigami keeps what is not finished in one place: what it is, which session has it, whom it waits for, since when, and what comes next. The Overview of the Mac app shows it under **In hand**, what waits longest first.

```sh
shikigami lark oncall board                       # all of it; --by person groups it
shikigami lark oncall board add 'Check the fields' --waits Nora --next 'then change the script' --chat oc_xxx
shikigami lark oncall board set 0b1e --waits me   # now it waits for you
shikigami lark oncall board done 0b1e
```

- **You fill in nothing.** Sessions write it. What Shikigami sees itself is there on its own and goes away on its own: a message nobody answered, a request that waits for you, a session that was stopped.
- What a session wrote, the session ticks off; you can too, with ✓ in the app. One that waits for a person, with `--chat`, says when they have answered there, as long as a session waits for an answer in that chat.
- It stays on this Mac, and what looks like a key is taken out before it is stored. It holds 200 items at most.

**Sessions that were stopped.** The permission check of Claude Code sometimes does not let a session take a step until you say so yourself in its tab. Such a session is at the top of what waits for you on the Overview, with what it wants to do, and **Go to** opens the tab. Shikigami does not answer for you and is no way around that check.

## Notifications

Everything Shikigami tells you by itself is of one of three kinds. The Mac app shows it; without the app, decisions and faults go to Lark.

| | On the Mac | When you are away |
| --- | --- | --- |
| **Your decision**: a session waits for a yes | on the island, with a sound, until you answered | Lark |
| **Something broke**: on-call stopped, a sign-in expired, a message did not go out, a Douyin account has to sign in again, a reply came for a session that is closed | comes up with a sound, once, and is taken away when it works again | Lark |
| **For your information**: somebody answered, a follow-up ended, a session went on with a group you had paused | only in Notification Center, without a sound | nothing |

**The island.** What cannot go on without you opens at the top of the screen, around the notch if there is one: a request, a session that its permission check stopped, and on-call itself when it does not run. After eight seconds only a small mark with the number stays, for as long as something waits; point at it to open it again. Whatever nobody answered opens again after ten minutes and after another hour, not more often.

- It never takes the keyboard. While it is open it covers the middle of the menu bar.
- **One click agrees** only to what is small, can be undone and shows whole, by the same rule as on a notification. Everything else opens the whole text first, and its yes works once you are at the end of it.
- It shows nothing on a locked screen. During a film, a talk or screen sharing no card opens; next to a notch the number stays. New cards wait during the quiet hours, unless a session asks you something while you are at the Mac.
- With several displays it is on the one you work on. Over a window that fills a screen without a notch, the mark is a thin line.
- Other faults come as notifications. So does everything while the screen is locked, or if you choose that under **Settings > Notifications**. The same thing never comes both ways at once.

- **A click** on a notification opens what it is about: the request, the chat, the session or the page that can fix it, also when the app was closed.
- **Agree and Refuse** are on the notification only when it says all there is and nothing about it is risky. Releases, deleting, money, access, secrets, whatever cannot be undone and whatever the host's own check stopped have no such buttons: a click shows the whole request first.
- macOS moves a banner to Notification Center after a few seconds, and an open request stays there. To keep it on the screen, set the alert style of Shikigami to Persistent in System Settings; **Settings > Notifications** in the app has a button that leads there.
- Questions without hurry never make a notification, see below.
- Three or more that wait make one notification. On a locked screen it only says how many wait.
- If the app does not run, it is started in the background, without a window. If it cannot show the notification, Lark gets it. A decision or a fault that you leave for five minutes goes to Lark too, as Do Not Disturb may have hidden it.
- Between 23:00 and 8:00 what can wait makes no sound. A Focus mode of the Mac is respected.
- **Settings > Notifications** in the app: how each kind comes, whether Lark is used when you are away, the quiet hours, and a button to try it. When macOS does not allow notifications, this page and the Overview say so and open the right page of System Settings.
- A session can add one sentence for the notification: `oncall ask --short 'Restart the test server, about a minute' '<the whole request>'`. Without it the first sentence is taken.

## Follow-ups: ask somebody later

Tell any session "ask Karl tomorrow at nine if it is done". It notes the follow-up with one command and tells you the person and the time it understood. In Lark you can send yourself the same:

| Send yourself | What it does |
| --- | --- |
| `Shikigami tomorrow 9am ask Karl if it is done` | Notes a follow-up |
| `Shikigami every weekday at 9:30 until Jan 15 ask Karl if the report is out` | Repeats it |
| `Shikigami follow-ups` | Lists them with their numbers |
| `Shikigami move follow-up 3 to tomorrow 2pm` | Changes the time |
| `Shikigami cancel follow-up 3` | Drops it |

These messages are read in English, Chinese, Japanese and Spanish:

| Language | Note | List | Move | Cancel |
| --- | --- | --- | --- | --- |
| 中文 | 式神 明早九点问下小林好了没 | 式神 跟进 | 式神 跟进 3 改到 明天下午两点 | 式神 取消跟进 3 |
| 日本語 | Shikigami 明日9時に「田中」に終わったか聞いて | Shikigami フォロー | Shikigami フォロー 3 を明日10時に変更 | Shikigami フォロー 3 を取消 |
| Español | Shikigami mañana a las 9 pregunta a Ana si ya está | Shikigami seguimientos | Shikigami cambia seguimiento 3 a mañana a las 10 | Shikigami cancela seguimiento 3 |

An unclear time ("tomorrow at 3") or a name that nobody or several people have is asked back, and nothing is noted. The name has to be complete. For a group, write `… in the group "Login QA" ask if it is done`.

**When it is due**, the on-call service reads the recent messages of that chat first. If they have answered, the matter is settled, or you asked yourself, nothing is sent and you get one line saying why. Otherwise it writes one short message in your style, which passes the same checks as other replies.

**Your sentence is the permission** for this one question. You see the text first when it says more than you did, when on-call is not sure, when the person's tag says show me first, or when **Show me first** is on for the group. A follow-up never asks for a production release, deleting data, money, or access and secrets, not even after a yes. Asking how a release stands is fine.

**The answer** wakes the session that noted the follow-up. If that session is gone, the chat's own session gets it, or a new one is opened in Rex, and you are told in Lark. In a group, only a reply to the question, a message in its topic or a mention of you counts as an answer. If nobody answers within 4 hours, you are told once, by day. Nobody is asked a second time unless you say so ("ask again if there is no answer"): then it asks again a day later, at most 3 times. After 3 days it stops looking.

**Repeating** works daily, on weekdays or on chosen days of the week. It ends after 30 days unless you name another day, at most 180 days ahead. It does not know public holidays.

**Times.** Without a clock time from you, it only sends between 9:00 and 21:00. If the Mac was asleep, it makes up for up to an hour. After that, or when it has become night, it asks you whether to ask now.

The on-call tab lists the follow-ups, with **Change time** and **Cancel**. **Pause everything** and a trial stop them too. Handing chats back does not, since you asked for them separately. They need the on-call service. If it is not installed or not running, the command says so and notes nothing. For agents: `shikigami lark oncall followup` (`add`, `list`, `move`, `cancel`, `chase`).

WeChat works the same with `shikigami wechat oncall followup`, or "Shikigami tomorrow 9am on WeChat ask Karl …", once WeChat on-call is set up. Differences: answers are noticed within about 5 minutes, it waits while the WeChat window is in front, any message by others in a group counts as an answer, and tags and **Show me first** do not apply.

## Colleagues on leave

Tell any session "Karl is on leave until January 5", or write it to yourself in Lark. A week, "from Dec 30 to Jan 5" and "next week" work too. Their chat does not have to be covered. Shikigami answers with the days it noted; reply "undo" if they are wrong. If you do not say until when, it asks. Days count as calendar days, and the last one is the last day off.

Until they are back:

- **No session writes to them or mentions them with @.** The command refuses and says until when they are away. It goes out if you say so all the same, if you approved exactly that text, or if they wrote there themselves in the last 24 hours. Requests that you let them decide go to the next person, or to you.
- **Follow-ups wait** until the day they are back, at the same time of day, and you are told. If you move one into the leave yourself, that counts.
- **What comes up for them is kept.** You get the list at 9:00 on their first working day. It skips weekends but does not know public holidays.
- **What they write still reaches you** as usual.

The leave ends by itself. The on-call tab lists leaves with **Change days** and **Is back**. "Karl is back" to yourself ends one early, and the follow-ups go back to their own time if that is still ahead. This is for colleagues in Lark. For agents: `shikigami lark oncall away`.

## People you trust

By default nobody gets a promise in your name: a draft that commits you is held back, and sessions ask you before they take anything on. For a colleague where that is not needed, press **Trust** beside a chat on the on-call tab and confirm. **Stop trusting** undoes it. Lark and WeChat have separate lists.

- Beside a direct chat it means that person, in groups too. **Add** finds people who are not on the tab.
- Beside a group it means everybody who writes in that group.
- **Trust all colleagues** (Lark) means everybody of your organisation. People from outside are not included. **Stop trusting** beside a person or group then leaves them out.
- Bots are never trusted.

What a trusted person asks for may be agreed to and done without asking you first:

- On-call may answer that you will do it, and wakes the session of that chat to do the work.
- The session of that direct chat does it, answers, and tells you there.
- In a [Party group](party.md) the agent may take on work when it replies to that person's message. The others in the group are treated as before.

Production releases, deleting data, money, and access or secrets are still yours to decide. That part, like the rest of what a session may do, is an instruction to the agent, not an access control: your agent's own permission settings still matter. A person is recognised by account, not by name, so whoever uses that account has your trust.

Agents can read the list with `shikigami lark oncall trusted` (or `wechat`). There is no command that adds someone.

## WeChat

On a Mac with wechat-use set up (`wechat-use init`) and WeChat open, the on-call tab has a second part for WeChat. It works like the one for Lark, with its own coverage:

- **Cover a person** and **Cover a group** list recent chats. Every new chat asks you to confirm. Or run `shikigami wechat oncall cover <name>`, `cover group <name>` and `take back <name>`.
- **Cover all** answers direct chats, and only where you have written before (going by the last 50 messages). Official accounts and strangers get no reply. Family and friends are included: turn off the ones that you want to answer yourself. Groups are always chosen one by one. The command is `shikigami wechat oncall cover all`.
- While somebody is covered and that WeChat is closed, Shikigami opens it in the background, at most once in 30 minutes. If it then waits for a sign-in, you get one message in Lark: signing in is up to you. To keep WeChat closed, pause or turn off its coverage first.
- Before each reply Shikigami checks that the account and the recipient are still the same. With another account signed in, WeChat starts over on standby.
- WeChat refuses to send while its window is in front. The reply waits, goes out once you switch to another window, and is given up after 30 minutes.
- Pictures, voice messages, transfers and other messages that are not text wait for you. You are told in Lark, like about every chat that needs you.
- A group you cover is answered by [its own session](#a-session-for-each-chat-you-hand-over). It is woken at once when somebody mentions you with @ or replies to you. On-call looks at everything else first, and wakes it only for what is worth an answer. What the session writes is checked before it goes out: whether it reads like a person, promises something for you, or was overtaken by new messages, and whether you have just written there. At most 10 messages an hour. If the session is closed, on-call answers itself.
- When you write in the chat yourself, on-call keeps quiet there for five minutes, as in Lark. `Shikigami take back` in Lark and the pause link in the status bar stop WeChat too. The Lark menu itself covers Lark chats only.

Replies go out through your personal WeChat account. WeChat does not offer this officially and may restrict accounts that it takes for automated. Start with one chat that you can keep an eye on.

## On-call in the Claude Code status bar

[claude-statusbar](https://github.com/leeguooooo/claude-code-usage-bar), in a version that supports Shikigami, shows on-call in every Claude Code session: how many people and groups are covered, and a link that pauses everything or resumes it. Cmd-click the name to open the on-call tab.

The links need macOS and a terminal that opens links, such as Rex. For them the service puts a small app, `~/Applications/Shikigami Links.app`, on Macs where the status bar is installed. Up to 0.31 it was called `Shikigami.app`, which is now the name of the Mac app; the service moves it. `oncall uninstall` removes it. Any web page can open such a link, so the one that pauses or resumes carries a code that stops working as soon as the state changes. Covering all chats is not offered there.

Other tools can read the same summary. It has no chat names, and exits with 1 when on-call is not installed:

```sh
shikigami lark oncall bar --json
```

## A session for each chat you hand over

On-call answers messages that arrive after the hand-over. For what was already waiting, handing over one person or group also opens a Claude Code session (Codex when Claude Code is not installed) in a Rex tab named after the chat. The tab is in the Rex window where you typed last, and does not take the place of the one you look at. It reads the recent messages, checks the facts and gives you a draft for each open item. It may look things up, run tests and change code on a branch of its own. It is told to send nothing and change nothing else until you agree in that session. That is an instruction, not an access control, so your agent's own permission settings still matter.

Replies you agree to go out with `shikigami lark oncall say`, so on-call keeps covering the chat. The session of a WeChat group does not wait for you: it answers by the rules above and asks you only what you have to decide. Covering all chats and drills open no sessions. Without Rex none open.

### A new session receives, an old one knows

When the session of a chat is woken, Shikigami compares the message with your other sessions: their project, the name of their tab and what they did last. It names at most two that may know. The session asks them for facts, decides itself what is said outside, and keeps internal things in. Open sessions come first, and of two that fit the one used last. Only if none of them fits, one closed within the last two weeks is named; it opens in the background and your screen stays as it is. If nobody knows, the session looks it up, and then asks you. All of this is compared on this Mac.

Sessions start in the directory on-call was installed from. To use another project, run `shikigami lark oncall project ~/code/app`.

## When on-call is not sure

In a direct chat some things only you can say: a permission, your opinion, your plans. On-call does not leave the other person waiting. It sends a short line such as "Let me check and get back to you", and tells you in Lark what they want and why it left that to you. Reply to that message with what to say. On-call writes it, sends it and tells you. 👍 means yes to them, 👎 means no answer is needed.

- If you go to the chat yourself, the matter is closed and nothing is sent for you.
- Your answer goes through the same checks of account, recipient and style. After three drafts that fail, or 30 minutes, you are asked to answer yourself.
- Between 23:00 and 8:00 the question waits for the morning.
- When somebody seriously asks whether an AI is writing, or sends a picture, on-call says nothing and tells you.

## When a group's agent is gone

When a Claude Code session in Rex follows a [Party group](party.md), Shikigami keeps the two together:

| What happened | What Shikigami does |
| --- | --- |
| `/clear`, or Claude Code started again in the same tab and directory | The group moves to the new session with its settings, except `party trust`. |
| Rex or the Mac restarted | If the session is not back after about three minutes, it opens again with the same options and the same conversation. Paused groups stay closed. |
| You closed the session | Nothing opens by itself. The group gets a **Reopen** button on the on-call tab, which continues the same conversation. |

Switching to an older conversation with `/resume` does not move the group. A session started with an option Shikigami does not know is not reopened, and has no button.

After about half an hour the receiver asks you in your self-chat what to do. Tap one of the reactions:

| Tap | Action |
| --- | --- |
| 🔥 | Reopen the session and keep following. Only offered when that is possible. |
| 👋 | Stop following. You stay in the Lark group and nothing is posted there. |
| 🎉 | Choose an online session to take over. Sessions in the same project come first. The group's settings are kept, except `party trust`. |
| ☕ | Leave it as it is, with no more reminders for that session. |

Nothing changes until you tap. An unanswered reminder comes back after a day. The check needs the on-call service installed. It also runs on standby and does not turn on automatic replies. Sessions on other computers are not checked.

## Send a private message to yourself

| Message | Effect |
| --- | --- |
| `Shikigami cover Alex` | Cover one direct chat by exact contact name. |
| `Shikigami cover group Login QA` | Add an existing group by exact title. |
| `Shikigami cover all` | Replace the selection with Lark-wide discovery, including new conversations. |
| `Shikigami take back group Login QA` | Leave that group to you while continuing elsewhere. |
| `Shikigami status` | Show scope and conversations awaiting you. |
| `Shikigami take back` | End coverage and return a short handoff report. |

Chinese examples include `式神 接管小林`, `式神 接管群 登录联调`, `式神 接管整个 IM`, `式神 接管状态` and `式神 我回来了`. The same phrases work after `shikigami lark oncall` in a terminal. Only commands from your own private self-chat control the receiver. Wait for confirmation before leaving: it takes a few seconds, or about 20 when that chat was quiet for an hour. A tap on a menu older than an hour takes as long.

Send an ordinary message in a covered conversation to reclaim just that conversation. The receiver checks for new activity before sending, cancels a pending draft when you step in and leaves the chat on hold until explicitly covered again. A send already in transit can still arrive. To hand all conversations back from a terminal, run `shikigami lark oncall off`. To remove the login item, run `shikigami lark oncall uninstall`.

## Say that an AI wrote it

Whether messages sent for you say so is up to you. In the Mac app: **Settings > Messages an AI sends for me**. By default nothing is added. With the mark on, a message starts with "[sent by AI]", or "[sent by AI, approved by me]" when you said yes to that text. The words follow the language of the message (Chinese, English, Japanese, Spanish). A change holds from the next message on and can be undone.

- **Exceptions**: one person on their card on the **People** page, one group in its menu under **Chats**. Both can follow the general setting, have the mark, or not. A group's own setting comes before everything else. Somebody's setting counts for direct chats and all their linked accounts.
- **By message**: write to yourself in Lark "Use AI marks", "Don't add AI marks", "No AI mark for Alex". The answer says what changed, and "undo" takes it back. The name has to be written in full.
- **What is covered**: on-call replies, messages you approved, follow-ups, first messages, groups that sessions follow, and what a session sends with `shikigami` in Lark, WeChat, DingTalk, Slack, Telegram, X and by mail, and drafted replies on Douyin. What you type yourself is never marked, also a Douyin draft that you changed.
- **What is not**: a picture, file or card has no text to put it in front of; `shikigami` says so when it sends one. A session that calls `lark-cli` or another tool directly goes past Shikigami.
- The program adds the mark, not the model, once, where the message leaves. It is taken off again before Shikigami reads your messages, so it is not learned as your way of writing.

No mark only leaves the words out. When somebody seriously asks whether an AI is writing, drafts are told not to deny it and to leave the answer to you. A text that denies it in the usual phrases is not sent.

## See who is covered

Forgot the commands? Send just `Shikigami` or `式神` to yourself for the current scope and a short menu. You can also ask `Shikigami who are you covering?` or `式神现在接管了哪些群？`. Questions only display information.

Send a status request to yourself in Lark, or run `shikigami lark oncall status` for JSON. The `coverage` object separates direct chats, groups, chats back with you, items awaiting review and independent Party or reply listeners. A conversation with both listeners appears once. A listener keeps its own routing even when on-call coverage is off. During global coverage, speaking yourself pauses the Party route in that group. Use `shikigami lark party resume oc_example` to restore it. An explicit per-chat exclusion takes precedence until you re-enable that chat, or tell the session that follows the group to go on. Under global coverage the names are conversations discovered since activation. New chats can still arrive. For long lists ask for the next page with `Shikigami status 2`.

| Language | Help | Status | Cover a group | Cover all | Take back |
| --- | --- | --- | --- | --- | --- |
| English | Shikigami help | Shikigami status | Shikigami cover group QA | Shikigami cover all | Shikigami take back |
| 中文 | 式神 帮助 | 式神 状态 | 式神 接管群 QA | 式神 接管整个 IM | 式神 我回来了 |
| 日本語 | Shikigami ヘルプ | Shikigami 状況 | Shikigami 対応 グループ QA | Shikigami 対応 すべて | Shikigami 解除 |
| Español | Shikigami ayuda | Shikigami estado | Shikigami cubrir grupo QA | Shikigami cubrir todo | Shikigami retomar |

Control replies use the language of the command. The latest recognized self-chat command also sets the language for review alerts. Contact and group names keep their original spelling. When drafting a reply to a colleague, the model is asked to follow the sender’s language independently.

## Scope and operating limits

- This is **live automatic messaging** from your account. Use only with conversations whose contents you are authorized to process with your model. 
- Drafts, learning from chats, follow-ups, mail and replies on Douyin are done by an AI you already have, in a confined run. It gets the prompt and gives back text. It cannot run commands, change files or use the network, and does not load your MCP servers, hooks, skills or `AGENTS.md`. The model and the login you use there apply. With Codex, the login has to be in `~/.codex/auth.json`, which is the default; one in the keychain cannot be used.
- You need not say which AI. Shikigami looks for Codex, Claude Code, OpenCode and Pi, then for Ollama, LM Studio and magpie if they are running, takes the first that works and does not change it by itself. Before the first learning the app lists what it found and lets you choose; later, change it under **Which AI** in the settings. magpie passes the text on to the model you choose, which may be elsewhere.
- The command lines of Grok and Gemini are not used for now: Grok still loads your skills and instructions with its tools off, and Gemini has not been tried.
- If the chosen AI is too old for that, on-call writes no drafts. The chat waits for your review, and Lark and the app say why. Upgrade it, or choose another, to go on.
- A confined run cannot read project files. When on-call stands in for a session in a group, it answers from the chat and from what you have confirmed, and leaves the rest to you.
- Full coverage uses Lark message search with overlapping time windows. Search visibility, indexing delays, service quotas and connectivity affect delivery. Existing [Party groups](party.md#transferring-a-group) take priority, with global fallback for offline local owners. Independent watches keep their own routing. Separate foreground cover commands should be stopped before starting service coverage.
- The receiver handles new text and rich text, with up to three draft runs and a ten-send limit per chat in a rolling hour. A model can choose silence. Pictures, files and voice messages cannot be read: in a direct chat you get a Lark message to look yourself, in a group it is only noted, and later messages are handled as usual. A draft that fails the checks, ambiguous delivery and other review cases pause that chat for owner attention, and the on-call tab shows the reason. A handoff report contains up to twelve recent chat statuses. Inspect the original conversation for details.
- When reading messages gets stuck and nothing moves for ten minutes, the service starts itself again and goes on within seconds. `stuck` in `shikigami lark oncall status` says at which step it last stood. **Start on-call** in the app does the same at once.
- The service remembers for a minute who is logged in to Lark, for reading only. Before every message it asks again, and with another account nothing is sent.
- No application registration, second computer or separate worker account is required. The service cannot operate during sleep, a closed-lid suspension, logout or expired authentication. It does not guarantee an incident resolution, run deployments, or page a second person.
- `shikigami lark oncall status` shows the last poll, heartbeat, active scope, held chats, recent events and healthy minutes observed in the past 24 hours. A healthy minute means at least one successful control check with a recent poll. It does not prove a message was delivered in that minute. Local records are under `~/.shikigami/oncall`. Event metadata expires after seven days. Prompts are deleted when a run ends, its files within a day or so of the next run, and conversations that may be continued after two days. Your model provider keeps its own history.

## Rehearse with a second account

```sh
shikigami lark oncall install drill ou_test_contact oc_direct_chat oc_two_person_group
```

During a drill, even `cover all` uses a sender filter and only permits the two specified conversations. Before drafting or sending to the test group the receiver checks both people and rejects additional members or bots. Test a direct question, a group question, a manual reply during drafting, a follow-up and a restart. Verify delivery on the other account. End with `take back`. To leave drill mode, run the ordinary install command and confirm standby before choosing a live scope.
