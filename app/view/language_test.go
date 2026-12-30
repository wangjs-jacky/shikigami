package view

import (
	"strings"
	"testing"
	"unicode"

	"github.com/egoist/mygo/ui"
	"golang.org/x/text/encoding/japanese"

	"github.com/leeguooooo/shikigami/app/desk"
	"github.com/leeguooooo/shikigami/app/desk/demo"
	"github.com/leeguooooo/shikigami/app/words"
)

func (b *bench) speak(tag string) {
	b.d.Speak(tag)
	b.m.Speak(words.For(tag))
	b.settle()
}

// foreign is what is shown in Chinese though the app speaks another language.
// The languages' own names are as they are.
func (b *bench) foreign(tag string) (found []string) {
	for _, s := range b.tt.Texts() {
		rest := s
		for _, name := range words.Names {
			rest = strings.ReplaceAll(rest, name, "")
		}
		for _, r := range rest {
			if !unicode.Is(unicode.Han, r) {
				continue
			}
			if tag == "ja" {
				if _, err := japanese.ShiftJIS.NewEncoder().String(string(r)); err == nil {
					continue
				}
			}
			found = append(found, s)
			break
		}
	}
	return found
}

// Every page, in every state, is in the language of the app. It starts in
// Chinese, so this also finds what stays behind when the language changes.
func TestNoChinese(t *testing.T) {
	for _, tag := range words.Tags {
		if tag == "zh-Hans" {
			continue
		}
		for _, scene := range demo.Scenes {
			for _, page := range []string{pageHome, pageChats, pageSessions, pageMail, pageDouyin, pagePeople, pageDates, pageSettings} {
				t.Run(tag+"/"+string(scene)+"/"+page, func(t *testing.T) {
					b := open(t, scene, page)
					b.speak(tag)
					look := func(what string) {
						if f := b.foreign(tag); len(f) > 0 {
							t.Errorf("%s: %q", what, f)
						}
					}
					look("page")
					if scene != demo.Normal {
						return
					}
					if page == pagePeople {
						b.click(b.m.T.Net.Sources)
						look("rules")
					}
					if page != pageHome {
						return
					}
					for _, a := range []desk.Action{
						{Do: desk.CoverAll}, {Do: desk.CoverAll, App: desk.WeChat}, {Do: desk.GoLive}, {Do: desk.TrustAll}, {Do: desk.Free}, {Do: desk.Learn}, {Do: desk.Forget}, {Do: desk.Appoint, ID: "all"}, {Do: desk.Grave, ID: "group:c2"},
						{Do: desk.Trust, ID: "c2"}, {Do: desk.Leave, ID: "c2"}, {Do: desk.GiveBack, ID: "c6"}, {Do: desk.Agree, ID: "a1"}, {Do: desk.Agree, ID: "a2"}, {Do: desk.Cover, ID: "o1"},
						{Do: desk.AccountOn, ID: "y1"}, {Do: desk.AccountRemove, ID: "y1"}, {Do: desk.Close, ID: "s1"}, {Do: desk.Close, ID: "s2"},
					} {
						b.m.Do(a)
						b.settle()
						if b.m.question.Peek() == nil {
							t.Errorf("%s asks nothing", a.Do)
						}
						look("question " + string(a.Do) + " " + a.ID)
						b.click(b.m.T.Cancel)
					}
				})
			}
		}
	}
}

// The language is chosen in the settings and holds at once.
func TestChooseLanguage(t *testing.T) {
	b := open(t, demo.Normal, pageSettings)
	chosen := "none"
	b.m.Choose = func(tag string) { chosen = tag; b.speak(tag) }
	b.click(b.m.T.Language)
	b.click("Español")
	if chosen != "es" || !b.tt.HasText("Idioma") || b.tt.HasText("语言") {
		t.Fatalf("chose %q, shown: %q", chosen, b.tt.Texts())
	}
	if b.m.page.Peek() != pageSettings {
		t.Error("went to another page")
	}
}

// Nobody has to read the language that is on to change it: the globe with the
// language's own name is beside every page, also when there is no service, and
// the first page has all of them.
func TestLanguageNearby(t *testing.T) {
	for _, scene := range demo.Scenes {
		b := open(t, scene, pageHome)
		b.m.Choose = func(tag string) { b.speak(tag) }
		b.click(b.m.T.Tongue())
		b.click("Español")
		if b.m.T.Locale != "es" || !b.tt.HasText("Español") || b.m.Language.Peek() != "es" {
			t.Errorf("%s: still %s", scene, b.m.T.Locale)
		}
		b.click(b.m.T.Tongue())
		b.click(b.m.T.Appearances[0])
		if b.m.Language.Peek() != "" {
			t.Errorf("%s: does not follow the system again", scene)
		}
	}
	b := open(t, "new", pageHome)
	b.m.Choose = func(tag string) { b.speak(tag) }
	b.click("日本語")
	if !b.tt.HasText(words.For("ja").First.Title) {
		t.Errorf("the first page: %q", b.tt.Texts())
	}
}

// The panel of the menu bar stays open and changes with the rest.
func TestPanelLanguage(t *testing.T) {
	b := open(t, demo.Normal, pageHome)
	b.tt = ui.NewTester(b.m.Panel(func() {}, func() {}), 320, 520)
	b.settle()
	b.m.Choose = func(tag string) { b.speak(tag) }
	b.click(b.m.T.Tongue())
	if err := b.tt.ChooseMenuItem("English"); err != nil {
		t.Fatal(err)
	}
	b.settle()
	b.has(words.For("en").OpenApp)
	if f := b.foreign("en"); len(f) > 0 {
		t.Errorf("in Chinese: %q", f)
	}
}

func TestTongues(t *testing.T) {
	b := open(t, demo.Normal, pageHome)
	b.m.Language.Set("ja")
	all := b.m.Tongues()
	if len(all) != len(words.Tags)+1 || all[0].Tag != "" {
		t.Fatal(all)
	}
	for _, x := range all {
		if x.On != (x.Tag == "ja") || x.Name == "" {
			t.Errorf("%+v", x)
		}
	}
}
