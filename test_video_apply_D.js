/* Test dot gan video nhom D - 6-Minute English (29/10/2026).
   Assert: (1) 13 khoa co dung ID + start/end da kiem chung bang trinh duyet;
   (2) render dung 1 iframe youtube-nocookie, co start/end, khong link watch;
   (3) readEp:1/45 CHUNG ID va doan; note speakEp:65 ghi ro co video dai
   84 phut; note tung khoa ghi ro gioi han chu de chung;
   (4) 13 ID cu = 0 trong content-new.js; (5) 5 ID cam = 0 trong ca 2 file;
   (6) GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403); (7) 16 khoa giu nguyen van dung ID cu (SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)
   (SUA 29/10 dot D2: 24 khoa speakEp/readEp/listenLongEp da thay video
   moi, kiem chung trong test_video_apply_D2.js, nen khong con trong
   danh sach giu nguyen);
   (SUA 29/10 dot D3: 7 khoa nua da thay video moi, kiem chung trong
   test_video_apply_D3.js, nen danh sach giu nguyen con 9 khoa);
   (SUA 29/10 dot D3bC3: 9 khoa cuoi da thay video moi, kiem chung trong
   test_video_apply_D3bC3.js, nen danh sach giu nguyen con 0 khoa);
   va render duoc iframe. Khong hoan doi file that. */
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
const KEYS = ["speakEp:65", "speakEp:10", "readEp:1", "readEp:45", "readEp:31", "readEp:4", "readEp:5", "readEp:18", "readEp:99", "readEp:16", "readEp:50", "roleEp:49", "roleEp:26"];
const KEEP = []; // SUA 29/10 dot D3bC3: 9 khoa cuoi da thay, xem test_video_apply_D3bC3.js
const probe = `
;(function(){
  var out = { data: {}, slots: {}, kept: {} };
  ${JSON.stringify(KEYS)}.forEach(function(k){ out.data[k] = GRAMMAR_VIDEOS[k]; out.slots[k] = videoSlotHTML(k); });
  ${JSON.stringify(KEEP)}.forEach(function(k){ out.kept[k] = videoSlotHTML(k); out.data[k] = GRAMMAR_VIDEOS[k]; });
  out.keyCount = Object.keys(GRAMMAR_VIDEOS).length;
  window.__probeOut = out;
})();`;
w.eval(fs.readFileSync("/home/hatch/workspace/ielts-rebuild/config.js", "utf8") + "\n" + fs.readFileSync("/home/hatch/workspace/ielts-rebuild/content.js", "utf8") + "\n" + contentNewSrc + "\n" + inlines + probe);
const o = w.__probeOut;

const EXPECT = {
  "speakEp:65": ["XofMgQwf3Zc", 0, 5054], "speakEp:10": ["ULyT4Q5IdMU", 0, 1020],
  "readEp:1": ["2-AbC5el0zM", 0, 693], "readEp:45": ["2-AbC5el0zM", 0, 693],
  "readEp:31": ["MrJuEllkuck", 0, 770], "readEp:4": ["LwIDnQ1Xsd4", 0, 574],
  "readEp:5": ["HEFzKmhQGpg", 0, 733], "readEp:18": ["xf8uCw1YceA", 0, 780],
  "readEp:99": ["sY-zYLd3y4k", 0, 908], "readEp:16": ["IYLhR7qOjTI", 0, 372],
  "readEp:50": ["RMoF5uRgu8Q", 0, 777], "roleEp:49": ["lCl7rm0vfaI", 0, 94],
  "roleEp:26": ["KVZoTyPeEws", 0, 676]
};
const KEEP_IDS = {}; // SUA 29/10 dot D3bC3: 9 khoa cuoi da thay, xem test_video_apply_D3bC3.js
Object.keys(EXPECT).forEach(k => {
  const e = EXPECT[k], v = o.data[k], slot = o.slots[k] || "";
  check("data " + k + " = " + e[0] + " " + e[1] + "-" + e[2], v && v.id === e[0] && v.start === e[1] && v.end === e[2], JSON.stringify(v));
  check("slot " + k + " iframe nocookie dung doan, khong watch", slot.includes("youtube-nocookie.com/embed/" + e[0]) && slot.includes("start=" + e[1]) && slot.includes("end=" + e[2]) && !slot.includes("watch?v="), slot.slice(0, 200));
});
check("readEp:1/45 chung ID va doan", o.data["readEp:1"].id === o.data["readEp:45"].id && o.data["readEp:1"].end === o.data["readEp:45"].end);
check("note speakEp:65 ghi ro co video dai 84 phut", (o.data["speakEp:65"].note || "").includes("84 phút"));
check("note readEp:45 ghi ro cung video voi readEp:1", (o.data["readEp:45"].note || "").includes("readEp:1"));
Object.keys(KEEP_IDS).forEach(k => {
  check("giu nguyen " + k + " dung ID cu + render iframe", o.data[k] && o.data[k].id === KEEP_IDS[k] && (o.kept[k] || "").includes("<iframe"), JSON.stringify(o.data[k]));
});
check("GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)", o.keyCount === 192, "total=" + o.keyCount);
["R3oVOu-sxHE", "uhfVT5iAtMM", "HZd53TJpmoQ", "j2PdEQpu5js", "-XcALxwXJVY", "0YpwaYUGF94", "gUuDZ5U8P0k", "UhR-Bn4UII0", "uziFF8NSxaQ", "we4KiShNjlA", "wkjSBC-_bDA", "Ag7-U4ga9mA", "0VPwGqiWT04"].forEach(id => {
  check("ID cu " + id + " = 0 trong content-new.js", !contentNewSrc.includes(id));
});
["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"].forEach(id => {
  check("ID cam " + id + " = 0 ca 2 file", !html.includes(id) && !contentNewSrc.includes(id));
});
console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILED FILES: test_video_apply_D.js"); process.exit(1); }
