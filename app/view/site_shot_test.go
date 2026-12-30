package view

import (
	"image"
	"image/draw"
	"image/png"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/egoist/mygo/ui"

	"github.com/leeguooooo/shikigami/app/desk"
	"github.com/leeguooooo/shikigami/app/desk/demo"
	"github.com/leeguooooo/shikigami/app/words"
)

// SITE_SHOTS=dir draws what the website shows, with made-up data: site/shots.sh.
func TestSiteShots(t *testing.T) {
	dir := os.Getenv("SITE_SHOTS")
	if dir == "" {
		t.Skip()
	}
	save := func(b *bench, name string, x, y, w, h float32) {
		b.tt.SetScale(2)
		b.tt.Advance(2 * time.Second)
		img := b.tt.Image()
		r := image.Rect(int(x*2), int(y*2), int((x+w)*2), int((y+h)*2)).Intersect(img.Bounds())
		out := image.NewRGBA(image.Rect(0, 0, r.Dx(), r.Dy()))
		draw.Draw(out, out.Bounds(), img, r.Min, draw.Src)
		f, err := os.Create(filepath.Join(dir, name+".png"))
		if err != nil {
			t.Fatal(err)
		}
		defer f.Close()
		if err := png.Encode(f, out); err != nil {
			t.Fatal(err)
		}
	}
	type said struct{ tag, rows, rowsSaid, names, old, days, who, did, undo, by, nora string }
	for _, x := range []said{
		{"zh-Hans", "导出接口每页给 50 条还是 100 条", "50 条", "埋点名要不要沿用旧的", "登录页先用旧文案吗", "12月29日 – 1月5日", "顾北辰", "修好测试环境的登录报错", "撤回那次提交", "星图登录", "林知夏"},
		{"en", "50 or 100 rows a page in the export", "50", "Keep the old event names?", "Old text on the sign-in page for now?", "Dec 29 – Jan 5", "Marcus Hale", "Fixed the sign-in error in the test environment", "revert that commit", "Starmap sign-in", "Nora Ellis"},
		{"ja", "エクスポートは 1 ページ 50 件か 100 件か", "50 件", "計測の名前は今のままでよいか", "ログイン画面の文言はいったん前のままか", "12月29日 – 1月5日", "久我 誠", "テスト環境のログインエラーを直した", "そのコミットを取り消す", "スターマップのログイン", "七瀬 あかり"},
		{"es", "50 o 100 filas por página en la exportación", "50", "¿Mantenemos los nombres de los eventos?", "¿El texto anterior en la página de acceso por ahora?", "29 dic – 5 ene", "Andrés Lozano", "Arreglado el error de acceso en pruebas", "revertir ese commit", "Acceso a Starmap", "Elena Vidal"},
	} {
		lang := x.tag[:2]
		page := func(name string, w, h int, set func(*desk.Snapshot)) *bench {
			b := open(t, demo.Normal, name)
			b.d.Speak(x.tag)
			b.m.Speak(words.For(x.tag))
			b.settle()
			b.tt.Close()
			b.tt = ui.NewTester(b.m.Main, float32(w), float32(h))
			// WeCom waits for the next version.
			b.alter(func(s *desk.Snapshot) { s.WeCom = nil })
			if set != nil {
				b.alter(set)
			}
			b.settle()
			return b
		}
		quiet := func(s *desk.Snapshot) { s.Asks, s.Blocked = nil, nil }
		back := func(s *desk.Snapshot) {
			quiet(s)
			at := time.Now().Add(-26 * time.Hour)
			s.Away = &desk.Away{Days: x.days, Decided: []desk.Settled{
				{ID: "d1", Text: x.rows, Who: x.who, At: at, Answer: "words", Said: x.rowsSaid, Begun: true},
				{ID: "d2", Text: x.names, Who: x.who, At: at, Answer: "yes", Change: true},
				{ID: "d3", Text: x.old, Who: x.who, At: at, Answer: "no"},
			}, Did: []desk.Deed{{Text: x.did, Undo: x.undo, By: x.by, At: at}}}
		}
		save(page(pageHome, 1080, 720, nil), "app."+lang, 0, 0, 1080, 720)
		save(page(pageSettings, 1080, 720, nil), "apps."+lang, 0, 0, 1080, 720)
		save(page(pageTools, 1080, 720, nil), "tools."+lang, 0, 0, 1080, 720)
		// Each picture once more from a narrow window, to be read on a phone.
		for _, v := range []struct {
			end string
			w   int
		}{{"", 840}, {".phone", 640}} {
			if lang == "es" && v.end != "" {
				v.w = 690 // longer words
			}
			left, wide := float32(233), float32(v.w-233-20)
			save(page(pageDaily, v.w, 1000, nil), "daily."+lang+v.end, left, 150, wide, 440)
			save(page(pageHome, v.w, 1000, quiet), "board."+lang+v.end, left, 150, wide, 440)
			save(page(pageHome, v.w, 1000, back), "away."+lang+v.end, left, 266, wide, 400)
			b := page(pageDaily, v.w, 560, nil)
			b.m.yearOn.Set(2026)
			b.settle()
			b.tt.Key(0, ui.KeyRight)
			b.settle()
			save(b, "year."+lang+v.end, left, 40, wide, 500)
		}
		b := page(pagePeople, 1040, 720, nil)
		b.click(x.nora)
		save(b, "people."+lang, 213, 92, 827, 480)
		save(b, "people."+lang+".phone", 700, 92, 340, 440)
	}
}
