/* Test dot gan video nhom B - ly thuyet (29/10/2026).
   Assert: (1) 22 khoa co dung ID + start/end da kiem chung bang trinh duyet
   (khop dung ten khoa "write:Task 1", "write:Task 2" co khoang trang/chu hoa);
   (2) render dung 1 iframe youtube-nocookie, co start/end, khong link watch;
   (3) cac co/gioi han ghi trong note: flu end uoc luong, lizMock co bat buoc,
   band7 moi nghe ~50 giay dau, writeCrit:task gioi han Task 2, band9 mot chu de;
   (4) 22 ID cu = 0 trong content-new.js; (5) 5 ID cam = 0 trong ca 2 file;
   (6) GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403). (SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11) Khong hoan doi file that. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) { if (ok) { pass++; } else { fail++; failures.push(name); console.log("FAIL:", name, extra || ""); } }

const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const contentNewSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const KEYS = ["speakCrit:flu", "speakCrit:lex", "speakCrit:gram", "speakCrit:pron", "speakCrit:mistakes", "speak:part1tips", "write:Task 1", "write:Task 2", "write:barchart", "write:piechart", "writeCrit:task", "writeCrit:gram", "read:strategies", "read:tips0", "listenLong:MC", "listenLong:16", "listenLong:map1", "listenLong:map2", "mockHub:listenTut", "mockSheet:lizMock", "mockSheet:band9", "mockSheet:band7"];
const probe = `
;(function(){
  var out = { data: {}, slots: {} };
  ${JSON.stringify(KEYS)}.forEach(function(k){ out.data[k] = GRAMMAR_VIDEOS[k]; out.slots[k] = videoSlotHTML(k); });
  out.keyCount = Object.keys(GRAMMAR_VIDEOS).length;
  window.__probeOut = out;
})();`;
w.eval(fs.readFileSync("/home/hatch/workspace/ielts-rebuild/config.js", "utf8") + "\n" + fs.readFileSync("/home/hatch/workspace/ielts-rebuild/content.js", "utf8") + "\n" + contentNewSrc + "\n" + inlines + probe);
const o = w.__probeOut;

const EXPECT = {
  "speakCrit:flu": ["COfFzy0oa94", 0, 95], "speakCrit:lex": ["qTbR33lFZh4", 0, 146],
  "speakCrit:gram": ["EBbkxdJDXXg", 0, 103], "speakCrit:pron": ["ea9_vZbBRp8", 0, 95],
  "speakCrit:mistakes": ["ZlZVz5reiUo", 0, 319], "speak:part1tips": ["_aEgFrW2uNE", 0, 678],
  "write:Task 1": ["QWMXRJAN-Gs", 0, 665], "write:Task 2": ["VbJAEjZb8T0", 0, 911],
  "write:barchart": ["6j-1ZYXAjcQ", 0, 812], "write:piechart": ["y2WNnp5nZ54", 0, 349],
  "writeCrit:task": ["BsMiwxRs4y0", 0, 872], "writeCrit:gram": ["wQE8li_eX4Y", 0, 1268],
  "read:strategies": ["x16oGwaYBkE", 0, 1683], "read:tips0": ["itiSuzW8vgI", 0, 808],
  "listenLong:MC": ["T9bUadni5GM", 0, 712], "listenLong:16": ["hTj3bvbit3U", 0, 553],
  "listenLong:map1": ["_KLGlBMUDJk", 0, 938], "listenLong:map2": ["KQNi-jWJmdc", 0, 1500],
  "mockHub:listenTut": ["g-qi2PQtius", 0, 164], "mockSheet:lizMock": ["IZlFuWcwzGE", 0, 967],
  "mockSheet:band9": ["EPARK9w7lvM", 0, 2671], "mockSheet:band7": ["ZmAMh5vmhD8", 0, 3862]
};
Object.keys(EXPECT).forEach(k => {
  const e = EXPECT[k], v = o.data[k], slot = o.slots[k] || "";
  check("data " + k + " = " + e[0] + " " + e[1] + "-" + e[2], v && v.id === e[0] && v.start === e[1] && v.end === e[2], JSON.stringify(v));
  check("slot " + k + " iframe nocookie dung doan, khong watch", slot.includes("youtube-nocookie.com/embed/" + e[0]) && slot.includes("start=" + e[1]) && slot.includes("end=" + e[2]) && !slot.includes("watch?v="), slot.slice(0, 200));
});
check("note flu ghi ro co end uoc luong", (o.data["speakCrit:flu"].note || "").includes("ước lượng"));
check("note lizMock ghi ro co bat buoc", (o.data["mockSheet:lizMock"].note || "").includes("CỜ BẮT BUỘC GHI RÕ") && (o.data["mockSheet:lizMock"].note || "").includes("bản chất của bài thi"));
check("note band7 ghi ro co moi nghe ~50 giay dau", (o.data["mockSheet:band7"].note || "").includes("~50 giây"));
check("note writeCrit:task ghi ro gioi han Task 2", (o.data["writeCrit:task"].note || "").includes("Task 2"));
check("note band9 ghi ro gioi han mot chu de Beauty", (o.data["mockSheet:band9"].note || "").includes("Beauty"));
check("GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)", o.keyCount === 192, "total=" + o.keyCount);
["2SI0twnNEN8", "LQQE2hWrl98", "Yq6IZBtM4IU", "UawwTSzaZzk", "BQP_uHMoXBg", "HqfjgbeJMME", "VQluL1IRDbY", "kCwsDUzDqPw", "QC8vN3GVQhI", "Dz9uUds4I14", "oSENKzdGYa0", "70xfxRxFRcE", "m9x9fZCBIMY", "NpLRXo-BxQI", "AkW0IeF46cA", "HYp08TMG5uw", "IpSQwnGhzrI", "SYvFHQNPI5s", "oVOgzN1O__I", "n5ohxW5lTIs", "9KrJux6z-Fg", "gjp9PgIugrw"].forEach(id => {
  check("ID cu " + id + " = 0 trong content-new.js", !contentNewSrc.includes(id));
});
["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"].forEach(id => {
  check("ID cam " + id + " = 0 ca 2 file", !html.includes(id) && !contentNewSrc.includes(id));
});
console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILED FILES: test_video_apply_B.js"); process.exit(1); }
