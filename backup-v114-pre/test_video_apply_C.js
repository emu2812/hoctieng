/* Test dot gan video nhom C - phat am nang cao pronAdv (29/10/2026).
   Assert: (1) 11 khoa co dung ID + start/end da kiem chung bang trinh duyet;
   (2) render dung 1 iframe youtube-nocookie, co start/end, khong link watch;
   (3) 2 ghi chu co: canFluent ghi ro gioi han (can doi chieu can't),
   stress ghi ro CO VANG (nhan "Ban long tieng tu dong");
   (4) 11 ID cu = 0 trong content-new.js; (5) 5 ID cam = 0 trong ca 2 file;
   (6) GRAMMAR_VIDEOS van 192 khoa; (7) 6 khoa giu nguyen van dung ID cu
   va render duoc iframe (SUA 29/10 dot C2: 9 khoa elision, intrusiveR,
   the2ways, haveTo, andFluent, dDisappear, assimTJ, haveAux, twinningT
   da thay video moi, kiem chung trong test_video_apply_C2.js, nen
   khong con trong danh sach giu nguyen)
   (SUA 29/10 dot D3bC3: 4 khoa assimTP, linkingR, assimS, plosives da thay
   video moi, kiem chung trong test_video_apply_D3bC3.js, nen khong con
   trong danh sach giu nguyen); (8) linking/cvLinking CHUNG ID nhung doan khac nhau.
   Khong hoan doi file that. */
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
const KEYS = ["pronAdv:linking", "pronAdv:cvLinking", "pronAdv:schwa", "pronAdv:wasWere", "pronAdv:linkingW", "pronAdv:nd", "pronAdv:linkingJ", "pronAdv:sSound", "pronAdv:hWords", "pronAdv:canFluent", "pronAdv:stress"];
const KEEP = ["pronAdv:wouldYou", "pronAdv:assimNP", "pronAdv:assimDG", "pronAdv:been", "pronAdv:assimTK", "pronAdv:assimDB"]; // SUA 29/10 dot D3bC3: assimTP, linkingR, assimS, plosives da thay
const probe = `
;(function(){
  var out = { data: {}, slots: {}, kept: {} };
  ${JSON.stringify(KEYS)}.forEach(function(k){ out.data[k] = GRAMMAR_VIDEOS[k]; out.slots[k] = videoSlotHTML(k); });
  ${JSON.stringify(KEEP)}.forEach(function(k){ out.kept[k] = videoSlotHTML(k); out.data[k] = GRAMMAR_VIDEOS[k]; });
  out.keyCount = Object.keys(GRAMMAR_VIDEOS).length;
  window.__probeOut = out;
})();`;
w.eval(fs.readFileSync("/home/hatch/workspace/english-web-standalone/config.js", "utf8") + "\n" + fs.readFileSync("/home/hatch/workspace/english-web-standalone/content.js", "utf8") + "\n" + contentNewSrc + "\n" + inlines + probe);
const o = w.__probeOut;

const EXPECT = {
  "pronAdv:linking": ["gHe4Gm2Qs5E", 0, 573], "pronAdv:cvLinking": ["gHe4Gm2Qs5E", 28, 166],
  "pronAdv:schwa": ["CBVV_L7eU94", 0, 566], "pronAdv:wasWere": ["sJhFmKDQ3rQ", 0, 278],
  "pronAdv:linkingW": ["4G5erQS-J-c", 402, 451], "pronAdv:nd": ["fUM9Uupg6uo", 0, 551],
  "pronAdv:linkingJ": ["tsPH5fUEKwI", 0, 109], "pronAdv:sSound": ["Yof1BQPaRc4", 0, 111],
  "pronAdv:hWords": ["2AvwyD-bihM", 0, 97], "pronAdv:canFluent": ["18iXHaEBIc0", 0, 107],
  "pronAdv:stress": ["iAUm827SuVw", 0, 215]
};
const KEEP_IDS = {
  "pronAdv:wouldYou": "3rXlFsd-yUA",
  "pronAdv:assimNP": "Yrzg7DDo0ao",
  "pronAdv:assimDG": "sDDV01W20bo", "pronAdv:been": "ZNsWDzoAffA",
  "pronAdv:assimTK": "lc2eOCVJMuQ",
  "pronAdv:assimDB": "Wiz1YeLMjyA"
}; // SUA 29/10 dot D3bC3: assimTP, linkingR, assimS, plosives da thay
Object.keys(EXPECT).forEach(k => {
  const e = EXPECT[k], v = o.data[k], slot = o.slots[k] || "";
  check("data " + k + " = " + e[0] + " " + e[1] + "-" + e[2], v && v.id === e[0] && v.start === e[1] && v.end === e[2], JSON.stringify(v));
  check("slot " + k + " iframe nocookie dung doan, khong watch", slot.includes("youtube-nocookie.com/embed/" + e[0]) && slot.includes("start=" + e[1]) && slot.includes("end=" + e[2]) && !slot.includes("watch?v="), slot.slice(0, 200));
});
check("linking/cvLinking chung ID nhung doan khac nhau", o.data["pronAdv:linking"].id === o.data["pronAdv:cvLinking"].id && o.data["pronAdv:linking"].start !== o.data["pronAdv:cvLinking"].start, JSON.stringify([o.data["pronAdv:linking"], o.data["pronAdv:cvLinking"]]));
check("note canFluent ghi ro gioi han (can doi chieu can't)", (o.data["pronAdv:canFluent"].note || "").includes("đối chiếu với can't"));
check("note stress ghi ro CO VANG (Ban long tieng tu dong)", (o.data["pronAdv:stress"].note || "").includes("CỜ VÀNG") && (o.data["pronAdv:stress"].note || "").includes("Bản lồng tiếng tự động"));
Object.keys(KEEP_IDS).forEach(k => {
  check("giu nguyen " + k + " dung ID cu + render iframe", o.data[k] && o.data[k].id === KEEP_IDS[k] && (o.kept[k] || "").includes("<iframe"), JSON.stringify(o.data[k]));
});
check("GRAMMAR_VIDEOS van 192 khoa", o.keyCount === 192, "total=" + o.keyCount);
["KJFC6ZgoPKo", "mV_CEIroJs8", "KwDJnXt3ZVQ", "psI7E_J1zPo", "cu-VK3JlgAk", "pzze3JfGDoA", "2Oi0NLl5Fdg", "IOfEQjlKH64", "x6wLCnaHsJU", "hbu6X_TYqMQ", "EPZ9i1Pe4fw"].forEach(id => {
  check("ID cu " + id + " = 0 trong content-new.js", !contentNewSrc.includes(id));
});
["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"].forEach(id => {
  check("ID cam " + id + " = 0 ca 2 file", !html.includes(id) && !contentNewSrc.includes(id));
});
console.log("\nTỔNG: " + pass + " PASS, " + fail + " FAIL");
if (fail) { console.log("FAILED FILES: test_video_apply_C.js"); process.exit(1); }
