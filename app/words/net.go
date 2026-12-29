package words

import (
	"fmt"
	"time"

	"github.com/egoist/mygo/i18n"
)

// Net is what the page of the people says.
type Net struct {
	Calm, Hint, Counting, CountOff, NotCounted, NeverTalked, NoteIt, Other, Unknown, Perhaps, WillDo, Matters, NoMatter, TalksTo, PickOne, AsMap, AsList, NoFree string
	// Left and the others are about who left the company.
	Left, BossLeft, NoHeir, DontKnow                    string
	LeftN, WhoNow                                       func(int) string
	LeftSeen                                            func(string) string
	OrphanAsk                                           func(boss string, n int) string
	Followers, MoreAsks                                 func(int) string
	Count                                               func(work, life int) string
	Talked                                              func(days int, last string) string
	OftenIs, Together, NeverBut, Day                    func(int) string
	Rings                                               map[int]string
	LastTalk, InGroups, Example, Sent, SentBy, Project  func(string) string
	By, Egs, Rules                                      map[string]string
	Relations                                           []string
	Place                                               map[string]string
	WrittenBy, WrittenNone, Rewrite, Rewriting, SeeCard string
	// WhoIs asks whom a nickname means, WhichWay when it is used.
	WhoIs, WhichWay                  func(string) string
	Nobody, NoNick, ToFace, ToOthers string
	// SettleTeam and SettleLeads ask about several at once; Whys tell why
	// somebody may be the boss.
	SettleTeam                                func(team, boss string, n int) string
	SettleLeads                               func(boss string, n int) string
	SettleN                                   func(n int) string
	Whys                                      map[string]func(n int) string
	AllRight, NotAll, Others, FindOne, IsBoss string
	// Meet offers to learn from the chats, where nobody is known yet.
	Meet, MeetSub, MeetWeChat, FindFriend, LearnThem string
	// ReadAll has the AI go through the chats once; ReadOn does it again.
	ReadAll, ReadOn, Halt, TryAgain, SoonRead, ReadWhat, NotRead                                                                                                                                                                                       string
	Picked                                                                                                                                                                                                                                             func(n int) string
	LastRead                                                                                                                                                                                                                                           func(ago string) string
	Troubles                                                                                                                                                                                                                                           map[string]string
	Progress                                                                                                                                                                                                                                           func(known, all int) string
	Sources, From, Study, StudySub, StudyOn, StudyOff, YouSaid, YouSaidSub, Book, BookSub, WeChatSub, FansFrom, FansSub, Never                                                                                                                         string
	Sessions, NoWeb, NoWebSub, Someone, SomeGroup, Closed                                                                                                                                                                                              string
	HandTo                                                                                                                                                                                                                                             func(string) string
	Idle                                                                                                                                                                                                                                               func(int) string
	Kinds                                                                                                                                                                                                                                              map[string]string
	Graph, List, Org, All, Work, Life, Fans, Say, Search, Me, Known, None, NoneSub, Guess, Confirm, Add, Clear, NotSet, Accounts, Unlink, Link, LinkName, Yes, No, Duties, HowTo, ToLife, ToFans, Noted, Undone, SetFor, Apply, Unsorted, Whole, Close string
	More                                                                                                                                                                                                                                               func(n int) string
	Same                                                                                                                                                                                                                                               func(app, name, app2, name2 string) string
	NotedN                                                                                                                                                                                                                                             func(n int) string
	Unclear                                                                                                                                                                                                                                            func(string) string
	Chosen                                                                                                                                                                                                                                             func(n int) string
	Reports                                                                                                                                                                                                                                            func(n int) string
	Back                                                                                                                                                                                                                                               func(time.Time) string
	// LastSaid is when something was last said in a session.
	LastSaid func(ago string) string
	// MarkTitle is whether what an AI sends says so. MarkWord is the mark itself, as in src/mark.ts.
	MarkTitle, Mark, MarkSub, MarkOff, MarkOn, MarkFollow, MarkSeen, MarkWord, MarkEg, MarkYes, MarkNone, MarkSet string
	// Parts, Tones, Cares and Near name what the service writes in one word.
	Parts, Tones, Cares, Near, Apps map[string]string
}

var netZh = Net{
	Left: "已离职", BossLeft: "上级已离职", NoHeir: "不用接了", DontKnow: "还不知道", LeftN: func(n int) string { return fmt.Sprintf("已离职 %d 人", n) }, WhoNow: func(n int) string { return fmt.Sprintf("这 %d 块没人接了，现在谁负责？", n) }, LeftSeen: named("%s发现 TA 已离职，资料都还在"),
	OrphanAsk: func(boss string, n int) string {
		return fmt.Sprintf("%s已离职，原来向 TA 汇报的 %d 个人，现在归谁？", boss, n)
	},
	WhoIs: named("你跟别人说的「%s」是谁？"), WhichWay: named("「%s」是当面叫，还是跟别人提起时叫？"), Nobody: "都不是", NoNick: "不用昵称", ToFace: "当面叫", ToOthers: "跟别人提起",
	Rings: map[int]string{1: "常聊", 2: "聊过", 3: "没聊过"}, Counting: "正在数聊天记录", CountOff: "从飞书学过以后，才知道跟谁常聊", NotCounted: "还没数到", NeverTalked: "没单独聊过",
	OftenIs: func(n int) string { return fmt.Sprintf("常聊 · 近 30 天 %d 天以上", n) }, Together: func(n int) string { return fmt.Sprintf("同在 %d 个群", n) }, NeverBut: func(n int) string { return fmt.Sprintf("没单独聊过，同在 %d 个群", n) },
	Talked: func(n int, last string) string {
		return fmt.Sprintf("近 30 天私聊了 %d 天，上次是%s", n, last)
	}, LastTalk: named("上次私聊是%s"), InGroups: named("没单独聊过，上次在群里找 TA 是%s"),
	Day: func(n int) string {
		switch n {
		case 0:
			return "今天"
		case 1:
			return "昨天"
		}
		return fmt.Sprintf("%d 天前", n)
	},
	Calm: "改动马上生效，随时能撤销。", Hint: "点图上的人看资料。带虚线的是从聊天里推测的，点一下就能改。",
	NoteIt: "记下", Other: "别的", Unknown: "还不知道，点一下选", Perhaps: "多半是，",
	WillDo: "式神会这样做", Matters: "手上的事", NoMatter: "手上没有事。", TalksTo: "在和谁说话", PickOne: "只画出选中的这一圈，点会话、事或人可以换。", AsMap: "图", AsList: "列表", NoFree: "空闲",
	Followers: func(n int) string { return fmt.Sprintf("粉丝 %d", n) }, MoreAsks: func(n int) string { return fmt.Sprintf("还有 %d 条", n) },
	Count: func(a, b int) string {
		return fmt.Sprintf("工作 %d 人，生活 %d 人", a, b)
	},
	Example: named("同样说「要晚一天」，对%s会这样写"), Sent: named("交给了%s"), SentBy: named("%s 交来的"), Project: named("项目：%s"),
	By:        map[string]string{"said": "你说的", "book": "飞书通讯录", "mac": "这台 Mac 的时区", "read": "聊天里读到的", "once": "只见过一次，先不用", "chart": "从你选的推出来的", "title": "从团队和职位推出来的"},
	Egs:       map[string]string{"brief": "登录今天上不了，支付回调还没验完。明天中午前给你结果。", "direct": "今天上不了，回调还没验，明天中午前好", "polite": "登录功能今天还不能上线，支付回调仍在验证，明天中午前向您同步结果。", "casual": "今天搞不完，明天弄"},
	Rules:     map[string]string{"left": "不推荐 TA 负责事情，也不让别人去找 TA。你自己照常能找 TA", "yes": "不约电话，让对方过来或当面说", "no": "不说「你过来」，约语音或线上会", "": "不知道在不在一处，不提打电话和见面", "work": "只在工作聊天里用", "both": "工作聊天里不提生活里的事，反过来也一样", "life": "工作会话看不到这张资料", "fans": "公开评论只写草稿，由你点发送", "second": "还没直接来往，不会替你主动找这个人"},
	Relations: []string{"家人", "朋友", "同学", "邻居"},
	Place:     map[string]string{"yes": "和你同一间", "no": "和你不在一处"},
	WrittenBy: "按：", WrittenNone: "还没有记 TA 的资料", Rewrite: "按这个重写", Rewriting: "已请会话按现在的资料重写，写好会再给你看", SeeCard: "看资料",
	SettleTeam: func(team, boss string, n int) string {
		return fmt.Sprintf("%s的 %d 个人都向 %s 汇报吗？", team, n, boss)
	},
	SettleLeads: func(boss string, n int) string {
		return fmt.Sprintf("%d 个团队的负责人都向 %s 汇报吗？", n, boss)
	},
	SettleN:  func(n int) string { return fmt.Sprintf("确认这 %d 个", n) },
	Whys:     map[string]func(int) string{"rule": func(int) string { return "从你选的推出来的" }, "team": func(n int) string { return fmt.Sprintf("同团队 %d 人向 TA 汇报", n) }, "leads": func(n int) string { return fmt.Sprintf("%d 个团队的负责人向 TA 汇报", n) }, "many": func(n int) string { return fmt.Sprintf("%d 人向 TA 汇报", n) }, "title": func(int) string { return "看职位像负责人" }, "mate": func(int) string { return "同一个团队" }, "lately": func(int) string { return "最近说过话" }},
	AllRight: "对", NotAll: "不全是", Others: "其他人", FindOne: "搜名字", IsBoss: "向 TA 汇报",
	Meet: "先让式神认识你身边的人", MeetSub: "读过聊天，才画得出谁管什么、谁跟你常聊。只读，不发消息，结果只存在这台 Mac。",
	MeetWeChat: "从微信挑人", FindFriend: "搜一个微信好友", LearnThem: "学习 TA",
	ReadWhat: "读什么", NotRead: "还不能读",
	Picked: func(n int) string {
		if n == 0 {
			return "选人"
		}
		return fmt.Sprintf("已选 %d 人", n)
	},
	ReadAll: "从飞书开始", ReadOn: "再读一遍", Halt: "停", TryAgain: "再试一次", SoonRead: "马上开始读",
	LastRead:   func(ago string) string { return "上次 " + ago },
	Troubles:   map[string]string{"quota": "{AI} 额度用完了", "model": "{AI} 现在的模型用不了", "signin": "{AI} 没有登录", "start": "{AI} 打不开", "old": "{AI} 版本太旧，要先升级", "failed": "连着几次没读成", "lark": "飞书没有登录", "stopped": "值班服务没在运行"},
	Progress:   func(known, all int) string { return fmt.Sprintf("已认识 %d / %d 人", known, all) },
	Sources:    "学习",
	From:       "资料从哪里来",
	Study:      "从微信聊天里学习",
	StudySub:   "只读你和 TA 的私聊。学习每天最多一次，内容交给写草稿的模型，结果只存在这台 Mac，不用在工作上。值班替你回过 TA 的话，式神日报也会把聊天交给你选的 AI 整理。",
	StudyOn:    "会开始读和 TA 的微信聊天",
	StudyOff:   "不再读和 TA 的微信聊天。记下的还在，可以逐条清掉",
	YouSaid:    "你说的",
	YouSaidSub: "最优先，不会被推测改掉",
	Book:       "飞书通讯录",
	BookSub:    "每周核对一次部门，跟着上面的学习开关",
	WeChatSub:  "只读你点名的人。在下面搜名字，点一下就开始",
	FansFrom:   "抖音评论",
	FansSub:    "数谁评论过、多久来一次。评论多的时候，每天让模型归纳一次大家在说什么",
	Never:      "还没有读过",
	Sessions:   "会话图",
	NoWeb:      "没有会话在跟进对话",
	NoWebSub:   "会话开始跟进一个群，或者在等谁回复时，会出现在这里。",
	Someone:    "私聊",
	SomeGroup:  "群",

	Closed: "已关闭",
	HandTo: named("交给「%s」"),
	Idle:   func(n int) string { return fmt.Sprintf("另有 %d 个会话没有跟进对话", n) },
	Kinds:  map[string]string{"follows": "在跟进", "waits": "在等回复", "topic": "刚被叫醒"},
	Graph:  "关系图",
	List:   "名单",
	Org:    "组织架构",
	All:    "全部",
	Work:   "工作",
	Life:   "生活",
	Fans:   "粉丝",
	Say:    "说一句就记下，比如：微信里的林秋是我妈妈",
	Search: "搜索名字、职位、城市",
	Me:     "我",
	Known:  "只知道名字",

	More:     func(n int) string { return fmt.Sprintf("还有 %d 人，在名单里看", n) },
	None:     "这里还没有人",
	NoneSub:  "式神读过聊天以后会自己认识人。\n也可以在下面写一句。",
	Guess:    "推测",
	Confirm:  "没错",
	Add:      "填写",
	Clear:    "去掉",
	NotSet:   "没设置",
	Accounts: "账号",
	Unlink:   "拆开",
	Link:     "连另一个账号",
	LinkName: "对方在那边的名字",
	Same: func(a, b, c, d string) string {
		return fmt.Sprintf("%s 的「%s」和 %s 的「%s」是同一个人吗？", a, b, c, d)
	},
	Yes:    "是",
	No:     "不是",
	Duties: "负责",
	HowTo:  "怎么说话", LastSaid: named("最后活动：%s"),
	MarkTitle: "AI 替我发的消息", Mark: "AI 标记", MarkSub: "选了马上生效。你自己打的字不会标。单个人在人物卡片里改，单个群在对话页的菜单里改", MarkOff: "不带标记", MarkOn: "带标记", MarkFollow: "跟随总设置",
	MarkSeen: "对方会看到", MarkWord: "[AI 代发] ", MarkEg: "可以，明天上午发你", MarkYes: "你点过同意再发的，写「[AI 代发，本人已确认]」。", MarkNone: "只是不加字。对方认真问是不是 AI，不会否认，会转给你来答。", MarkSet: "改好了",

	ToLife:   "归到生活",
	ToFans:   "归到粉丝",
	Noted:    "记下了",
	NotedN:   func(n int) string { return fmt.Sprintf("记下了 %d 条", n) },
	Unclear:  named("没听懂：%s"),
	Undone:   "撤回了",
	Chosen:   func(n int) string { return fmt.Sprintf("选了 %d 人", n) },
	SetFor:   "一起改",
	Apply:    "改好",
	Unsorted: "还不知道归谁",
	Reports:  func(n int) string { return fmt.Sprintf("%d 人向 TA 汇报", n) },
	Back: func(t time.Time) string {
		return fmt.Sprintf("聊天读到 %s，还在往前读", i18n.FormatDate("zh-Hans", t.Local(), i18n.DateOptions{Skeleton: "yMMMd"}))
	},
	Whole: "一年的聊天都读过了",
	Close: "关上",

	Parts: map[string]string{"title": "职位", "team": "团队", "boss": "向谁汇报", "city": "城市", "office": "办公室", "near": "和我同一间", "tone": "语气", "care": "发之前", "call": "当面叫", "mention": "跟别人提起", "relation": "关系", "met": "怎么认识的", "about": "记一句"},
	Tones: map[string]string{"brief": "先说结论，简短稳重", "direct": "直接，不客套", "polite": "礼貌，把话说完整", "casual": "随口说，不客气"},
	Cares: map[string]string{"ask": "要东西时先给我看", "show": "每条都先给我看"},
	Near:  map[string]string{"yes": "是", "no": "不是"},
	Apps:  map[string]string{"lark": "飞书", "wechat": "微信", "douyin": "抖音", "xiaohongshu": "小红书", "weibo": "微博", "discord": "Discord", "github": "GitHub", "mail": "邮箱"},
}

var netEn = Net{
	Left: "Left", BossLeft: "Boss has left", NoHeir: "Nobody needs to", DontKnow: "Not known yet", LeftN: func(n int) string { return fmt.Sprintf("%d left the company", n) }, WhoNow: func(n int) string {
		if n == 1 {
			return "Nobody has this any more. Who does now?"
		}
		return fmt.Sprintf("Nobody has these %d any more. Who does now?", n)
	}, LeftSeen: named("Found out %s that they left the company. All notes are kept"),
	OrphanAsk: func(boss string, n int) string {
		if n == 1 {
			return fmt.Sprintf("%s has left. Who leads the one who reported to them?", boss)
		}
		return fmt.Sprintf("%s has left. Who leads the %d who reported to them?", boss, n)
	},
	WhoIs: named("Who is “%s”, as you call them to others?"), WhichWay: named("Do you say “%s” to their face, or to others?"), Nobody: "None of them", NoNick: "No nickname", ToFace: "To their face", ToOthers: "To others",
	Rings: map[int]string{1: "Often", 2: "At times", 3: "Never talked"}, Counting: "Counting your chats", CountOff: "Once Lark is read you see whom you talk to often", NotCounted: "Not counted yet", NeverTalked: "Never talked directly",
	OftenIs: func(n int) string { return fmt.Sprintf("Often · %d+ of the last 30 days", n) }, Together: func(n int) string { return fmt.Sprintf("Groups with both of you: %d", n) }, NeverBut: func(n int) string { return fmt.Sprintf("Never talked directly, groups with both of you: %d", n) },
	Talked: func(n int, last string) string {
		return fmt.Sprintf("Direct chats on %d of the last 30 days, last %s", n, last)
	}, LastTalk: named("Last direct chat %s"), InGroups: named("Never talked directly, last answered or mentioned in a group %s"),
	Day: func(n int) string {
		switch n {
		case 0:
			return "today"
		case 1:
			return "yesterday"
		}
		return fmt.Sprintf("%d days ago", n)
	},
	Calm: "Changes apply at once and can be undone.", Hint: "Click somebody for more. What has a dashed line is guessed from chats, one click changes it.",
	NoteIt: "Note it", Other: "Something else", Unknown: "Not known yet, click to choose", Perhaps: "Probably, ",
	WillDo: "What Shikigami will do", Matters: "In hand", NoMatter: "Nothing in hand.", TalksTo: "Talking to", PickOne: "Only what belongs to your choice is drawn. Click a session, a chat or a person.", AsMap: "Map", AsList: "List", NoFree: "Idle",
	Followers: func(n int) string { return fmt.Sprintf("Audience %d", n) }, MoreAsks: func(n int) string { return fmt.Sprintf("%d more", n) },
	Count:   func(a, b int) string { return fmt.Sprintf("Work %d, private %d", a, b) },
	Example: named("“It will be a day late”, as written to %s"), Sent: named("Handed to %s"), SentBy: named("From %s"), Project: named("Project: %s"),
	By:        map[string]string{"said": "You said so", "book": "Lark contacts", "mac": "Time zone of this Mac", "read": "Read in chats", "once": "Seen only once, not used yet", "chart": "Follows from what you chose", "title": "Follows from team and title"},
	Egs:       map[string]string{"brief": "Login does not ship today: the payment callback is not verified. You have the result by noon tomorrow.", "direct": "Not today, callback still unverified. Tomorrow noon.", "polite": "Login cannot go live today, as we are still verifying the payment callback. I will send you the result by noon tomorrow.", "casual": "won't make it today, tomorrow then"},
	Rules:     map[string]string{"left": "Not named as responsible, and nobody is sent to them. You can still write to them", "yes": "Suggests to talk in person, not a call", "no": "Never says “come over”, suggests a call or an online meeting", "": "Does not know whether you share an office, so mentions neither calls nor visits", "work": "Used in work chats only", "both": "Keeps private matters out of work chats, and the other way round", "life": "Work sessions cannot see this card", "fans": "Only drafts public replies, you press send", "second": "You have not talked directly, so it never writes to them first"},
	Relations: []string{"Family", "Friend", "Schoolmate", "Neighbour"},
	Place:     map[string]string{"yes": "in your office", "no": "not where you work"},
	WrittenBy: "Written for: ", WrittenNone: "nothing noted about them yet", Rewrite: "Rewrite by this", Rewriting: "The session writes it anew by these notes and shows it to you again", SeeCard: "Open the card",
	SettleTeam: func(team, boss string, n int) string {
		return fmt.Sprintf("Do these %d of %s all report to %s?", n, team, boss)
	},
	SettleLeads: func(boss string, n int) string {
		return fmt.Sprintf("Do these %d team leaders all report to %s?", n, boss)
	},
	SettleN:  func(n int) string { return fmt.Sprintf("Confirm these %d", n) },
	Whys:     map[string]func(int) string{"rule": func(int) string { return "Follows from what you chose" }, "team": func(n int) string { return fmt.Sprintf("Has reports in the same team: %d", n) }, "leads": func(n int) string { return fmt.Sprintf("Team leaders who report there: %d", n) }, "many": func(n int) string { return fmt.Sprintf("Has reports: %d", n) }, "title": func(int) string { return "The title sounds like a leader" }, "mate": func(int) string { return "Same team" }, "lately": func(int) string { return "You talked lately" }},
	AllRight: "Yes, all", NotAll: "Not all", Others: "Others", FindOne: "Find a name", IsBoss: "Reports to them",
	Meet: "Let Shikigami get to know your people", MeetSub: "Who does what and whom you talk to often comes from your chats. It only reads, sends nothing, and keeps the result on this Mac.",
	MeetWeChat: "Choose from WeChat", FindFriend: "Find somebody in WeChat", LearnThem: "Learn",
	ReadWhat: "What to read", NotRead: "not possible yet",
	Picked: func(n int) string {
		if n == 0 {
			return "choose people"
		}
		return fmt.Sprintf("%d chosen", n)
	},
	ReadAll: "Start with Lark", ReadOn: "Read again", Halt: "Stop", TryAgain: "Try again", SoonRead: "Starts in a moment",
	LastRead:   func(ago string) string { return "Last read " + ago },
	Troubles:   map[string]string{"quota": "Your {AI} allowance is used up", "model": "{AI} cannot use its current model", "signin": "{AI} is not signed in", "start": "{AI} does not start", "old": "{AI} is too old, upgrade it first", "failed": "Several readings failed", "lark": "Lark is not signed in", "stopped": "On-call is not running"},
	Progress:   func(known, all int) string { return fmt.Sprintf("%d of %d people known so far", known, all) },
	Sources:    "Learning",
	From:       "Where it comes from",
	Study:      "Learn from WeChat",
	StudySub:   "Reads only your direct chat with them. It learns once a day at most. The text goes to the model that writes drafts. What it finds stays on this Mac and is not used at work. If on-call has answered them for you, the daily report also gives the chat to the AI you chose.",
	StudyOn:    "Your WeChat chat with them will be read",
	StudyOff:   "Their WeChat chat is no longer read. What was noted stays, and you can clear it line by line",
	YouSaid:    "What you say",
	YouSaidSub: "Goes first. No guess changes it",
	Book:       "Lark contacts",
	BookSub:    "Departments, once a week, while the switch above is on",
	WeChatSub:  "Only people you name. Find them below, one click starts it",
	FansFrom:   "Douyin comments",
	FansSub:    "Counts who comments and how often. With many comments, a model sums up once a day what people say",
	Never:      "Not read yet",
	Sessions:   "Sessions",
	NoWeb:      "No session follows a chat",
	NoWebSub:   "A session shows up here when it follows a group or waits for an answer.",
	Someone:    "Direct chat",
	SomeGroup:  "Group",

	Closed: "Closed",
	HandTo: named("Hand to “%s”"),
	Idle:   func(n int) string { return fmt.Sprintf("Sessions without a chat: %d", n) },
	Kinds:  map[string]string{"follows": "Follows", "waits": "Waits for an answer", "topic": "Just woken"},
	Graph:  "Graph",
	List:   "List",
	Org:    "Organisation",
	All:    "All",
	Work:   "Work",
	Life:   "Private",
	Fans:   "Audience",
	Say:    "Say it and it is noted, such as: Lin is my mother",
	Search: "Search names, titles, cities",
	Me:     "Me",
	Known:  "Only the name is known",

	More:     func(n int) string { return fmt.Sprintf("%d more, see the list", n) },
	None:     "Nobody here yet",
	NoneSub:  "Shikigami gets to know people as it reads your chats.\nYou can also write a sentence below.",
	Guess:    "Guessed",
	Confirm:  "Correct",
	Add:      "Fill in",
	Clear:    "Remove",
	NotSet:   "Not set",
	Accounts: "Accounts",
	Unlink:   "Take apart",
	Link:     "Link another account",
	LinkName: "Their name there",
	Same: func(a, b, c, d string) string {
		return fmt.Sprintf("%s “%s” and %s “%s”: the same person?", a, b, c, d)
	},
	Yes:    "Yes",
	No:     "No",
	Duties: "Takes care of",
	HowTo:  "How you talk", LastSaid: named("Last active: %s"),
	MarkTitle: "Messages an AI sends for me", Mark: "AI mark", MarkSub: "Applies at once. What you type yourself is never marked. Set one person on their card, one group in its menu under Chats", MarkOff: "No mark", MarkOn: "Marked", MarkFollow: "As set for all",
	MarkSeen: "They will see", MarkWord: "[sent by AI] ", MarkEg: "Sure, I'll send it tomorrow morning", MarkYes: "With your yes to the text it reads “[sent by AI, approved by me]”.", MarkNone: "It only leaves the words out. If somebody seriously asks whether it is an AI, that is never denied but handed to you.", MarkSet: "Changed",

	ToLife:   "Move to private",
	ToFans:   "Move to audience",
	Noted:    "Noted",
	NotedN:   func(n int) string { return fmt.Sprintf("Things noted: %d", n) },
	Unclear:  named("Not understood: %s"),
	Undone:   "Taken back",
	Chosen:   func(n int) string { return fmt.Sprintf("%d selected", n) },
	SetFor:   "Change for all",
	Apply:    "Apply",
	Unsorted: "Place not known yet",
	Reports:  func(n int) string { return fmt.Sprintf("Reports: %d", n) },
	Back: func(t time.Time) string {
		return fmt.Sprintf("Chats read back to %s, still going", i18n.FormatDate("en", t.Local(), i18n.DateOptions{Skeleton: "yMMMd"}))
	},
	Whole: "A year of chats is read",
	Close: "Close",

	Parts: map[string]string{"title": "Title", "team": "Team", "boss": "Reports to", "city": "City", "office": "Office", "near": "In my office", "tone": "Tone", "care": "Before sending", "call": "To their face", "mention": "To others", "relation": "Relation", "met": "How you met", "about": "Note"},
	Tones: map[string]string{"brief": "Conclusion first, short and measured", "direct": "Straight, no pleasantries", "polite": "Polite and in full", "casual": "Casual, as to a friend"},
	Cares: map[string]string{"ask": "Show me requests first", "show": "Show me everything first"},
	Near:  map[string]string{"yes": "Yes", "no": "No"},
	Apps:  map[string]string{"lark": "Lark", "wechat": "WeChat", "douyin": "Douyin", "xiaohongshu": "RedNote", "weibo": "Weibo", "discord": "Discord", "github": "GitHub", "mail": "Mail"},
}

var netJa = Net{
	Left: "退職済み", BossLeft: "上司が退職", NoHeir: "引き継ぎ不要", DontKnow: "まだ不明", LeftN: func(n int) string { return fmt.Sprintf("退職済み %d 人", n) }, WhoNow: func(n int) string {
		return fmt.Sprintf("担当のいない仕事が %d 件あります。今は誰が担当ですか？", n)
	}, LeftSeen: named("退職を確認: %s。記録は残っています"),
	OrphanAsk: func(boss string, n int) string {
		return fmt.Sprintf("%sさんは退職しました。部下だった %d 人の今の上司は誰ですか？", boss, n)
	},
	WhoIs: named("他の人に話した「%s」は誰ですか？"), WhichWay: named("「%s」は本人への呼び方ですか、他の人に話すときですか？"), Nobody: "どれも違う", NoNick: "あだ名なし", ToFace: "本人への呼び方", ToOthers: "他の人に話すとき",
	Rings: map[int]string{1: "よく話す", 2: "話したことがある", 3: "話したことがない"}, Counting: "チャットを数えています", CountOff: "Lark から学ぶと、よく話す相手がわかります", NotCounted: "まだ数えていません", NeverTalked: "直接話したことはありません",
	OftenIs: func(n int) string { return fmt.Sprintf("よく話す · 直近 30 日で %d 日以上", n) }, Together: func(n int) string { return fmt.Sprintf("同じグループ：%d", n) }, NeverBut: func(n int) string {
		return fmt.Sprintf("直接話したことはありません。同じグループ：%d", n)
	},
	Talked: func(n int, last string) string {
		return fmt.Sprintf("直近 30 日で %d 日やり取り、最後は%s", n, last)
	}, LastTalk: named("最後の個別チャットは%s"), InGroups: named("個別には話していません。グループでの最後のやり取りは%s"),
	Day: func(n int) string {
		switch n {
		case 0:
			return "今日"
		case 1:
			return "昨日"
		}
		return fmt.Sprintf("%d 日前", n)
	},
	Calm: "変更はすぐ反映され、いつでも元に戻せます。", Hint: "人を押すと詳細が出ます。破線はチャットからの推測で、押せば直せます。",
	NoteIt: "記録", Other: "その他", Unknown: "まだ不明。押して選ぶ", Perhaps: "おそらく、",
	WillDo: "式神の対応", Matters: "進行中の件", NoMatter: "進行中の件はありません。", TalksTo: "話している相手", PickOne: "選んだものだけを線で示します。セッション、件、人を押すと切り替わります。", AsMap: "図", AsList: "一覧", NoFree: "空き",
	Followers: func(n int) string { return fmt.Sprintf("ファン %d", n) }, MoreAsks: func(n int) string { return fmt.Sprintf("ほか %d 件", n) },
	Count: func(a, b int) string {
		return fmt.Sprintf("仕事 %d 人、私生活 %d 人", a, b)
	},
	Example: named("「1 日遅れる」を %s に伝えるなら"), Sent: named("%s に渡した"), SentBy: named("%s から"), Project: named("プロジェクト：%s"),
	By:        map[string]string{"said": "あなたが言った", "book": "Lark の連絡先", "mac": "この Mac のタイムゾーン", "read": "チャットで読んだ", "once": "一度だけ見た。まだ使わない", "chart": "選んだ内容から推測", "title": "チームと役職から推測"},
	Egs:       map[string]string{"brief": "ログインは本日出せません。決済コールバックの検証が残っています。明日の正午までに結果をお伝えします。", "direct": "今日は無理です。コールバック未検証、明日の昼までに", "polite": "ログイン機能は本日の公開が難しい状況です。決済コールバックを検証中で、明日の正午までに結果をご報告いたします。", "casual": "今日は終わらない、明日やる"},
	Rules:     map[string]string{"left": "担当者として挙げず、この人に聞くよう案内もしません。あなたからは普段どおり連絡できます", "yes": "電話ではなく、直接話すことを提案", "no": "「来て」とは言わず、通話かオンライン会議を提案", "": "同じ場所か不明なので、電話や対面には触れない", "work": "仕事のチャットだけで使う", "both": "仕事では私生活の話をせず、その逆もしない", "life": "仕事のセッションからは見えない", "fans": "公開コメントは下書きだけ。送信はあなたが押す", "second": "直接のやり取りがないので、こちらから連絡しない"},
	Relations: []string{"家族", "友人", "同級生", "近所の人"},
	Place:     map[string]string{"yes": "同じオフィス", "no": "別の場所"},
	WrittenBy: "宛先の情報：", WrittenNone: "まだ記録がありません", Rewrite: "これで書き直す", Rewriting: "今の情報で書き直すよう伝えました。もう一度確認できます", SeeCard: "カードを開く",
	SettleTeam: func(team, boss string, n int) string {
		return fmt.Sprintf("%s の %d 人の上司は全員 %s ですか？", team, n, boss)
	},
	SettleLeads: func(boss string, n int) string {
		return fmt.Sprintf("%d チームのリーダーの上司は全員 %s ですか？", n, boss)
	},
	SettleN:  func(n int) string { return fmt.Sprintf("この %d 人で確定", n) },
	Whys:     map[string]func(int) string{"rule": func(int) string { return "選んだ内容から推測" }, "team": func(n int) string { return fmt.Sprintf("同じチームに部下 %d 人", n) }, "leads": func(n int) string { return fmt.Sprintf("%d チームのリーダーの上司", n) }, "many": func(n int) string { return fmt.Sprintf("部下 %d 人", n) }, "title": func(int) string { return "役職がリーダーらしい" }, "mate": func(int) string { return "同じチーム" }, "lately": func(int) string { return "最近話した" }},
	AllRight: "はい", NotAll: "一部違う", Others: "ほかの人", FindOne: "名前で探す", IsBoss: "この人が上司",
	Meet: "まず式神にまわりの人を覚えてもらう", MeetSub: "誰が何の担当か、誰とよく話すかは、チャットを読むとわかります。読むだけで送信はせず、結果はこの Mac にだけ残ります。",
	MeetWeChat: "WeChat から選ぶ", FindFriend: "WeChat の友だちを検索", LearnThem: "この人を学ぶ",
	ReadWhat: "読む対象", NotRead: "まだ読めません",
	Picked: func(n int) string {
		if n == 0 {
			return "人を選ぶ"
		}
		return fmt.Sprintf("%d 人を選択中", n)
	},
	ReadAll: "Lark から始める", ReadOn: "もう一度読む", Halt: "止める", TryAgain: "やり直す", SoonRead: "まもなく読み始めます",
	LastRead:   func(ago string) string { return "前回：" + ago },
	Troubles:   map[string]string{"quota": "{AI} の利用枠を使い切りました", "model": "{AI} の今のモデルが使えません", "signin": "{AI} にログインしていません", "start": "{AI} を起動できません", "old": "{AI} が古いため、更新が必要です", "failed": "続けて読み取りに失敗しました", "lark": "Lark にログインしていません", "stopped": "当番サービスが動いていません"},
	Progress:   func(known, all int) string { return fmt.Sprintf("%[2]d 人中 %[1]d 人を把握", known, all) },
	Sources:    "学ぶ",
	From:       "情報の出どころ",
	Study:      "WeChat から学ぶ",
	StudySub:   "この人との個人チャットだけを読みます。学習は多くて 1 日 1 回です。内容は下書き用のモデルに渡り、結果はこの Mac だけに保存され、仕事には使いません。当番が代わりに返信した場合は、日報でもこのチャットを選んだ AI に渡してまとめます。",
	StudyOn:    "この人との WeChat を読み始めます",
	StudyOff:   "この人との WeChat はもう読みません。記録は残り、1 つずつ消せます",
	YouSaid:    "あなたの言葉",
	YouSaidSub: "最優先です。推測で変わることはありません",
	Book:       "Lark の連絡先",
	BookSub:    "上の設定がオンの間、週に 1 回部署を確認します",
	WeChatSub:  "あなたが選んだ人だけです。下で名前を検索し、押すと始まります",
	FansFrom:   "Douyin のコメント",
	FansSub:    "誰がどのくらいコメントしたかを数えます。多いときは、話題を 1 日 1 回モデルがまとめます",
	Never:      "まだ読んでいません",
	Sessions:   "セッション図",
	NoWeb:      "チャットを担当しているセッションはありません",
	NoWebSub:   "グループを担当したり返信を待ったりすると、ここに表示されます。",
	Someone:    "個人チャット",
	SomeGroup:  "グループ",

	Closed: "終了済み",
	HandTo: named("「%s」に渡す"),
	Idle:   func(n int) string { return fmt.Sprintf("チャットを担当していないセッション：%d", n) },
	Kinds:  map[string]string{"follows": "担当中", "waits": "返信待ち", "topic": "呼ばれたばかり"},
	Graph:  "関係図",
	List:   "リスト",
	Org:    "組織図",
	All:    "すべて",
	Work:   "仕事",
	Life:   "プライベート",
	Fans:   "ファン",
	Say:    "一言書けば記録します。例：Lin は母です",
	Search: "名前、役職、都市で検索",
	Me:     "自分",
	Known:  "名前だけわかっています",

	More:     func(n int) string { return fmt.Sprintf("ほかに %d 人。リストで見られます", n) },
	None:     "まだ誰もいません",
	NoneSub:  "チャットを読むうちに、式神が人を覚えていきます。\n下の欄に一言書いても記録できます。",
	Guess:    "推測",
	Confirm:  "合っている",
	Add:      "入力",
	Clear:    "消す",
	NotSet:   "未設定",
	Accounts: "アカウント",
	Unlink:   "切り離す",
	Link:     "別のアカウントをつなぐ",
	LinkName: "そこでの名前",
	Same: func(a, b, c, d string) string {
		return fmt.Sprintf("%s の「%s」と %s の「%s」は同じ人ですか？", a, b, c, d)
	},
	Yes:    "はい",
	No:     "いいえ",
	Duties: "担当",
	HowTo:  "話し方", LastSaid: named("最後の動き：%s"),
	MarkTitle: "AI が代わりに送るメッセージ", Mark: "AI の印", MarkSub: "すぐに反映されます。自分で入力した文には付きません。個人は人物カード、グループはチャット画面のメニューで変えられます", MarkOff: "印なし", MarkOn: "印あり", MarkFollow: "全体の設定",
	MarkSeen: "相手に見える文", MarkWord: "[AI 代理送信] ", MarkEg: "大丈夫です。明日の午前に送ります", MarkYes: "あなたが承認した文には「[AI 代理送信・本人確認済み]」と付きます。", MarkNone: "印を付けないだけです。AI かどうか真剣に聞かれたら、否定せず、あなたに回します。", MarkSet: "変更しました",

	ToLife:   "プライベートに移す",
	ToFans:   "ファンに移す",
	Noted:    "記録しました",
	NotedN:   func(n int) string { return fmt.Sprintf("%d 件を記録しました", n) },
	Unclear:  named("わかりませんでした：%s"),
	Undone:   "取り消しました",
	Chosen:   func(n int) string { return fmt.Sprintf("%d 人を選択中", n) },
	SetFor:   "まとめて変更",
	Apply:    "変更する",
	Unsorted: "所属はまだわかりません",
	Reports:  func(n int) string { return fmt.Sprintf("部下 %d 人", n) },
	Back: func(t time.Time) string {
		return fmt.Sprintf("%s までのチャットを読みました。まだ続けています", i18n.FormatDate("ja", t.Local(), i18n.DateOptions{Skeleton: "yMMMd"}))
	},
	Whole: "一年分のチャットを読みました",
	Close: "閉じる",

	Parts: map[string]string{"title": "役職", "team": "チーム", "boss": "上司", "city": "都市", "office": "オフィス", "near": "同じオフィス", "tone": "口調", "care": "送る前", "call": "本人への呼び方", "mention": "他の人に話すとき", "relation": "間柄", "met": "知り合ったきっかけ", "about": "メモ"},
	Tones: map[string]string{"brief": "結論から、短く落ち着いて", "direct": "率直に、前置きなし", "polite": "丁寧に、省略せず", "casual": "気軽に"},
	Cares: map[string]string{"ask": "頼みごとは先に見せる", "show": "すべて先に見せる"},
	Near:  map[string]string{"yes": "はい", "no": "いいえ"},
	Apps:  map[string]string{"lark": "Lark", "wechat": "WeChat", "douyin": "Douyin", "xiaohongshu": "RedNote", "weibo": "Weibo", "discord": "Discord", "github": "GitHub", "mail": "メール"},
}

var netEs = Net{
	Left: "Ya no está", BossLeft: "Su jefe ya no está", NoHeir: "No hace falta", DontKnow: "Aún no se sabe", LeftN: func(n int) string { return fmt.Sprintf("%d ya no están", n) }, WhoNow: func(n int) string {
		if n == 1 {
			return "Esto se ha quedado sin nadie. ¿Quién lo lleva ahora?"
		}
		return fmt.Sprintf("Estas %d cosas se han quedado sin nadie. ¿Quién las lleva ahora?", n)
	}, LeftSeen: named("Ya no está en la empresa (visto %s). Las notas se conservan"),
	OrphanAsk: func(boss string, n int) string {
		if n == 1 {
			return fmt.Sprintf("%s ya no está. ¿Quién dirige ahora a quien dependía de esa persona?", boss)
		}
		return fmt.Sprintf("%s ya no está. ¿Quién dirige ahora a las %d personas que dependían de esa persona?", boss, n)
	},
	WhoIs: named("¿Quién es «%s», como le llamas ante otros?"), WhichWay: named("¿Dices «%s» a la cara o al hablar con otros?"), Nobody: "Nadie de estos", NoNick: "Sin apodo", ToFace: "A la cara", ToOthers: "Con otros",
	Rings: map[int]string{1: "A menudo", 2: "Alguna vez", 3: "Sin hablar"}, Counting: "Contando tus chats", CountOff: "Cuando lea Lark verás con quién hablas a menudo", NotCounted: "Aún sin contar", NeverTalked: "Nunca habéis hablado en privado",
	OftenIs: func(n int) string { return fmt.Sprintf("A menudo · %d+ de los últimos 30 días", n) }, Together: func(n int) string { return fmt.Sprintf("Grupos en común: %d", n) }, NeverBut: func(n int) string { return fmt.Sprintf("Nunca habéis hablado en privado, grupos en común: %d", n) },
	Talked: func(n int, last string) string {
		return fmt.Sprintf("Chats privados en %d de los últimos 30 días, el último %s", n, last)
	}, LastTalk: named("Último chat privado: %s"), InGroups: named("Nunca en privado; en un grupo, la última vez %s"),
	Day: func(n int) string {
		switch n {
		case 0:
			return "hoy"
		case 1:
			return "ayer"
		}
		return fmt.Sprintf("hace %d días", n)
	},
	Calm: "Los cambios se aplican al momento y se pueden deshacer.", Hint: "Pulsa a alguien para ver más. La línea discontinua es una suposición sacada de los chats: un clic la cambia.",
	NoteIt: "Anotar", Other: "Otra cosa", Unknown: "Aún no se sabe, pulsa para elegir", Perhaps: "Probablemente, ",
	WillDo: "Lo que hará Shikigami", Matters: "Entre manos", NoMatter: "Nada entre manos.", TalksTo: "Habla con", PickOne: "Solo se dibuja lo que toca a tu elección. Pulsa una sesión, un chat o una persona.", AsMap: "Mapa", AsList: "Lista", NoFree: "Libre",
	Followers: func(n int) string { return fmt.Sprintf("Público %d", n) }, MoreAsks: func(n int) string { return fmt.Sprintf("%d más", n) },
	Count: func(a, b int) string {
		return fmt.Sprintf("Trabajo %d, vida privada %d", a, b)
	},
	Example: named("«Se retrasa un día», dicho a %s"), Sent: named("Pasado a %s"), SentBy: named("De %s"), Project: named("Proyecto: %s"),
	By:        map[string]string{"said": "Lo dijiste tú", "book": "Contactos de Lark", "mac": "Zona horaria de este Mac", "read": "Leído en los chats", "once": "Visto una sola vez, aún no se usa", "chart": "Se deduce de lo que elegiste", "title": "Se deduce del equipo y el cargo"},
	Egs:       map[string]string{"brief": "El acceso no sale hoy: falta comprobar el aviso de pago. Tendrás el resultado mañana antes del mediodía.", "direct": "Hoy no sale, falta comprobar el aviso de pago. Mañana a mediodía", "polite": "El acceso no puede publicarse hoy, pues seguimos comprobando el aviso de pago. Le informaré del resultado mañana antes del mediodía.", "casual": "hoy no llego, mañana lo hago"},
	Rules:     map[string]string{"left": "No se le nombra como responsable ni se manda a nadie a hablar con esa persona. Tú puedes escribirle igual", "yes": "Propone hablar en persona, no llamar", "no": "Nunca dice «pásate», propone una llamada o reunión en línea", "": "No sabe si compartís oficina, así que no menciona llamadas ni visitas", "work": "Solo se usa en chats de trabajo", "both": "No lleva lo privado al trabajo, ni al revés", "life": "Las sesiones de trabajo no ven esta ficha", "fans": "Solo prepara respuestas públicas, tú pulsas enviar", "second": "No habéis hablado directamente, así que nunca le escribe primero"},
	Relations: []string{"Familia", "Amigo", "Compañero de clase", "Vecino"},
	Place:     map[string]string{"yes": "en tu oficina", "no": "no trabaja donde tú"},
	WrittenBy: "Escrito para: ", WrittenNone: "aún no hay nada anotado", Rewrite: "Reescribir con esto", Rewriting: "La sesión lo reescribe con estas notas y te lo enseña otra vez", SeeCard: "Abrir la ficha",
	SettleTeam: func(team, boss string, n int) string {
		return fmt.Sprintf("¿Estas %d personas de %s responden a %s?", n, team, boss)
	},
	SettleLeads: func(boss string, n int) string {
		return fmt.Sprintf("¿Estos %d responsables de equipo responden a %s?", n, boss)
	},
	SettleN:  func(n int) string { return fmt.Sprintf("Confirmar estas %d", n) },
	Whys:     map[string]func(int) string{"rule": func(int) string { return "Se deduce de lo que elegiste" }, "team": func(n int) string { return fmt.Sprintf("A su cargo en el mismo equipo: %d", n) }, "leads": func(n int) string { return fmt.Sprintf("Responsables de equipo a su cargo: %d", n) }, "many": func(n int) string { return fmt.Sprintf("A su cargo: %d", n) }, "title": func(int) string { return "Su cargo parece de responsable" }, "mate": func(int) string { return "Mismo equipo" }, "lately": func(int) string { return "Hablasteis hace poco" }},
	AllRight: "Sí, todos", NotAll: "No todos", Others: "Otras personas", FindOne: "Buscar un nombre", IsBoss: "Responde a",
	Meet: "Deja que Shikigami conozca a tu gente", MeetSub: "Quién hace qué y con quién hablas a menudo sale de tus chats. Solo lee, no envía nada y el resultado se queda en este Mac.",
	MeetWeChat: "Elegir de WeChat", FindFriend: "Buscar a alguien en WeChat", LearnThem: "Aprender",
	ReadWhat: "Qué leer", NotRead: "aún no es posible",
	Picked: func(n int) string {
		if n == 0 {
			return "elegir personas"
		}
		return fmt.Sprintf("%d elegidas", n)
	},
	ReadAll: "Empezar con Lark", ReadOn: "Leer otra vez", Halt: "Parar", TryAgain: "Reintentar", SoonRead: "Empieza enseguida",
	LastRead:   func(ago string) string { return "Última lectura: " + ago },
	Troubles:   map[string]string{"quota": "Se agotó tu cuota de {AI}", "model": "{AI} no puede usar su modelo actual", "signin": "{AI} no tiene la sesión iniciada", "start": "{AI} no arranca", "old": "{AI} es demasiado antiguo, actualízalo", "failed": "Fallaron varias lecturas seguidas", "lark": "Lark no tiene la sesión iniciada", "stopped": "La guardia no está en marcha"},
	Progress:   func(known, all int) string { return fmt.Sprintf("%d de %d personas conocidas", known, all) },
	Sources:    "Aprendizaje",
	From:       "De dónde sale",
	Study:      "Aprender de WeChat",
	StudySub:   "Lee solo tu chat directo con esa persona. Aprende como mucho una vez al día. El texto va al modelo que redacta los borradores. Lo que encuentra se queda en este Mac y no se usa en el trabajo. Si la guardia le ha respondido por ti, el informe diario también pasa el chat a la IA que elegiste.",
	StudyOn:    "Se leerá tu chat de WeChat con esa persona",
	StudyOff:   "Ya no se lee su chat de WeChat. Lo anotado se queda y puedes borrarlo línea a línea",
	YouSaid:    "Lo que dices tú",
	YouSaidSub: "Tiene prioridad. Ninguna suposición lo cambia",
	Book:       "Contactos de Lark",
	BookSub:    "Los departamentos, una vez por semana, con el ajuste de arriba activado",
	WeChatSub:  "Solo personas que elijas. Búscalas abajo y basta un clic",
	FansFrom:   "Comentarios de Douyin",
	FansSub:    "Cuenta quién comenta y con qué frecuencia. Si hay muchos, un modelo resume una vez al día de qué se habla",
	Never:      "Aún sin leer",
	Sessions:   "Sesiones",
	NoWeb:      "Ninguna sesión sigue un chat",
	NoWebSub:   "Una sesión aparece aquí cuando sigue un grupo o espera una respuesta.",
	Someone:    "Chat directo",
	SomeGroup:  "Grupo",

	Closed: "Cerrada",
	HandTo: named("Pasar a «%s»"),
	Idle:   func(n int) string { return fmt.Sprintf("Sesiones sin chat: %d", n) },
	Kinds:  map[string]string{"follows": "Lo sigue", "waits": "Espera respuesta", "topic": "Recién avisada"},
	Graph:  "Mapa",
	List:   "Lista",
	Org:    "Organigrama",
	All:    "Todos",
	Work:   "Trabajo",
	Life:   "Vida privada",
	Fans:   "Público",
	Say:    "Escríbelo y queda anotado, por ejemplo: Lin es mi madre",
	Search: "Buscar nombres, cargos, ciudades",
	Me:     "Yo",
	Known:  "Solo se sabe el nombre",

	More:     func(n int) string { return fmt.Sprintf("%d más en la lista", n) },
	None:     "Aún no hay nadie",
	NoneSub:  "Shikigami va conociendo a la gente al leer tus chats.\nTambién puedes escribir una frase abajo.",
	Guess:    "Supuesto",
	Confirm:  "Correcto",
	Add:      "Rellenar",
	Clear:    "Quitar",
	NotSet:   "Sin definir",
	Accounts: "Cuentas",
	Unlink:   "Separar",
	Link:     "Unir otra cuenta",
	LinkName: "Su nombre allí",
	Same: func(a, b, c, d string) string {
		return fmt.Sprintf("%s «%s» y %s «%s»: ¿son la misma persona?", a, b, c, d)
	},
	Yes:    "Sí",
	No:     "No",
	Duties: "Se encarga de",
	HowTo:  "Cómo le hablas", LastSaid: named("Última actividad: %s"),
	MarkTitle: "Mensajes que la IA envía por mí", Mark: "Marca de IA", MarkSub: "Se aplica al momento. Lo que escribes tú no se marca. Una persona se ajusta en su ficha y un grupo en su menú de Chats", MarkOff: "Sin marca", MarkOn: "Con marca", MarkFollow: "Ajuste general",
	MarkSeen: "Lo que verán", MarkWord: "[enviado por IA] ", MarkEg: "Claro, te lo envío mañana por la mañana", MarkYes: "Si diste el sí al texto, pone «[enviado por IA, aprobado por mí]».", MarkNone: "Solo se omite el texto. Si alguien pregunta en serio si es una IA, nunca se niega y te lo paso a ti.", MarkSet: "Cambiado",

	ToLife:   "Pasar a vida privada",
	ToFans:   "Pasar a público",
	Noted:    "Anotado",
	NotedN:   func(n int) string { return fmt.Sprintf("Cosas anotadas: %d", n) },
	Unclear:  named("No se entendió: %s"),
	Undone:   "Deshecho",
	Chosen:   func(n int) string { return fmt.Sprintf("Seleccionados: %d", n) },
	SetFor:   "Cambiar para todos",
	Apply:    "Aplicar",
	Unsorted: "Aún sin ubicar",
	Reports:  func(n int) string { return fmt.Sprintf("A su cargo: %d", n) },
	Back: func(t time.Time) string {
		return fmt.Sprintf("Chats leídos hasta el %s; sigue leyendo", i18n.FormatDate("es", t.Local(), i18n.DateOptions{Skeleton: "yMMMd"}))
	},
	Whole: "Leído un año de chats",
	Close: "Cerrar",

	Parts: map[string]string{"title": "Cargo", "team": "Equipo", "boss": "Responde a", "city": "Ciudad", "office": "Oficina", "near": "En mi oficina", "tone": "Tono", "care": "Antes de enviar", "call": "A la cara", "mention": "Con otros", "relation": "Relación", "met": "Cómo os conocisteis", "about": "Nota"},
	Tones: map[string]string{"brief": "Primero la conclusión, breve y con mesura", "direct": "Directo, sin cortesías", "polite": "Cortés y completo", "casual": "Informal, como a un amigo"},
	Cares: map[string]string{"ask": "Enseñarme antes las peticiones", "show": "Enseñármelo todo antes"},
	Near:  map[string]string{"yes": "Sí", "no": "No"},
	Apps:  map[string]string{"lark": "Lark", "wechat": "WeChat", "douyin": "Douyin", "xiaohongshu": "RedNote", "weibo": "Weibo", "discord": "Discord", "github": "GitHub", "mail": "Correo"},
}
