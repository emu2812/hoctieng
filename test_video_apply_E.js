/* Test dot gan video nhom E tieng Trung (29/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_video_apply_E.js
   Nap theo mau test_video_apply.js: config + content + content-new + inline, mot lan eval.
   Assert: (1) 12 khoa nhom E co dung ID + start/end da kiem chung bang trinh duyet;
   (2) render moi khoa dung 1 iframe youtube-nocookie, co start/end, co chu
   "chi phat dung doan nay", khong link watch; (3) 2 khoa song ngu chu thich ghi ro
   "Song ngu chu thich" + "chua phai giang tieng Viet day du" trong note;
   (4) 12 ID cu = 0 trong ca 2 file; (5) 5 ID cam = 0 trong ca 2 file;
   (6) GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403), ZH_WRITE_VIDEOS 2119 khoa (SUA 26/12: 2109->2119; SUA 24/11 v248; SUA 07/12 v286: GRAMMAR_VIDEOS 192->186 do 6 key pronAdv da xoa co chu y, T2 P11);
   (7) 42 khoa giu nguyen van ton tai va render duoc iframe (khong roi ve "Sap co");
   (8) khoa nhom A van nguyen (gramOld:40).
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
const probe = `
;(function(){
  var out = {};
  out.data = {};
  ["zhGram:le","zhRole:nhahang","zhSpeak:chaohoi1","zhPractice:wordorder","zhPractice:janus1","zhPractice:janus2","zhReview:family","zhReview:objects","zhPh:tones","zhPh:sandhi","zhSpeak:chaohoi2","zhPractice:janus3"].forEach(function(k){ out.data[k] = GRAMMAR_VIDEOS[k]; out["slot_" + k] = videoSlotHTML(k); });
  out.keyCount = Object.keys(GRAMMAR_VIDEOS).length;
  out.writeCount = Object.keys(ZH_WRITE_VIDEOS).length;
  out.kept = {};
  ["zhListen:anuong","zhPractice:listenExtra1","zhPractice:listenExtra2","zhPractice:listenExtra3","zhPractice:listenExtra4","zhPractice:listenExtra6","zhPractice:listenExtra8","zhPractice:listenExtra10","zhPractice:listenExtra11","zhPh:pairs","zhPh:song","zhSpeak:chaohoi3","zhReview:hsk3words","zhPractice:xiaoyun01","zhPractice:xiaoyun02","zhPractice:xiaoyun03","zhPractice:xiaoyun04","zhPractice:xiaoyun05","zhPractice:xiaoyun06","zhPractice:xiaoyun07","zhPractice:xiaoyun08","zhPractice:xiaoyun09","zhPractice:xiaoyun10","zhPractice:xiaoyun11","zhPractice:xiaoyun12","zhPractice:xiaoyun13","zhPractice:xiaoyun14","zhPractice:xiaoyun15","zhPractice:xiaoyun16","zhPractice:xiaoyun18","zhPractice:xiaoyun19","zhPractice:xiaoyun20","zhPractice:xiaoyun21","zhPractice:xiaoyun22","zhPractice:xiaoyun23","zhPractice:xiaoyun24","zhPractice:xiaoyun25","zhPractice:xiaoyun26","zhPractice:xiaoyun27","zhPractice:xiaoyun28","zhPractice:xiaoyun29","zhPractice:xiaoyun30"].forEach(function(k){ out.kept[k] = videoSlotHTML(k); });
  out.slotA40 = videoSlotHTML("gramOld:40");
  out.dataA40 = GRAMMAR_VIDEOS["gramOld:40"];
  window.__probeOut = out;
})();
`;
w.eval(fs.readFileSync("/home/hatch/workspace/ielts-rebuild/config.js", "utf8") + "\n" + fs.readFileSync("/home/hatch/workspace/ielts-rebuild/content.js", "utf8") + "\n" + contentNewSrc + "\n" + inlines + probe);
const o = w.__probeOut;

const EXPECT = {
  "zhGram:le": ["k6xcu7ULDvY", 0, 259], "zhRole:nhahang": ["LfbZjYeIa78", 0, 500],
  "zhSpeak:chaohoi1": ["_2n07_QNnQM", 0, 614], "zhPractice:wordorder": ["1DPc65qpJYI", 0, 660],
  "zhPractice:janus1": ["WWisN7FNbF8", 25, 478], "zhPractice:janus2": ["I-HI6D1ZFQo", 0, 1372],
  "zhReview:family": ["xqNqqzkH6bw", 0, 677], "zhReview:objects": ["FkBqj0hanTY", 0, 774],
  "zhPh:tones": ["xUiCa25MsJ0", 0, 347], "zhPh:sandhi": ["3EGz8TjLG_I", 0, 442],
  "zhSpeak:chaohoi2": ["vyxCWX7O5Fc", 0, 488], "zhPractice:janus3": ["2E_Cf4iDwdY", 0, 989]
};
Object.keys(EXPECT).forEach(function (k) {
  const e = EXPECT[k], v = o.data[k];
  check("data " + k + " = " + e[0] + " " + e[1] + "-" + e[2],
    v && v.id === e[0] && v.start === e[1] && v.end === e[2], JSON.stringify(v));
  const slot = o["slot_" + k] || "";
  const iframes = (slot.match(/<iframe/g) || []).length;
  check("render " + k + " dung 1 iframe nocookie co start/end, khong watch",
    iframes === 1 && slot.indexOf("youtube-nocookie.com/embed/" + e[0] + "?rel=0&start=" + e[1] + "&end=" + e[2]) >= 0 && slot.indexOf("watch?") < 0 && slot.indexOf("chỉ phát đúng đoạn này") >= 0, slot.slice(0, 300));
});
["zhSpeak:chaohoi2", "zhPractice:janus3"].forEach(function (k) {
  const n = (o.data[k] && o.data[k].note) || "";
  check("fallback song ngu chu thich " + k + " ghi ro trong note",
    n.indexOf("Song ngữ chú thích") >= 0 && n.indexOf("chưa phải giảng tiếng Việt đầy đủ") >= 0, n);
});
const OLD_IDS = ["QHFSJbiFzDM", "gtOFg6mTSJ8", "BpKcUecpG3Y", "2fFYObYJG1k", "ZemMzFxYIG4", "iia5jcW0PBo", "esxcTuxO8sA", "wER9yp2-UMw", "b783_f6QlKI", "rxNHIdn_xjE", "Io3aJWbHZt8", "xsarqZa_Os0"];
check("12 ID cu = 0 trong ca 2 file",
  OLD_IDS.every(function (id) { return html.indexOf(id) < 0 && contentNewSrc.indexOf(id) < 0; }), "");
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY"];
check("5 ID cam = 0 trong ca 2 file",
  BANNED.every(function (id) { return html.indexOf(id) < 0 && contentNewSrc.indexOf(id) < 0; }), "");
check("GRAMMAR_VIDEOS van 192 khoa (SUA 26/12 v320 lan 2: 190->192 do +2 tpGram:281/298 video phuong ngu moi); SUA 19/12 v308: 185->190, Dot A +5 khoa: 3 tcStrategy:0/1/2 moi A1a + 2 pronAdv:wouldYou/been khoi phuc A5; SUA 10/12 v290 W2 DU-C-09: 186->185 do xoa listenLongEp:7 video chet 403) (SUA 07/12 v286: 192->186 do 6 key pronAdv da xoa co chu y, T2 P11)", o.keyCount === 192, "count=" + o.keyCount);
check("ZH_WRITE_VIDEOS 2119 khoa (SUA 24/11 v248; SUA 26/12: 2109->2119)", o.writeCount === 2119, "count=" + o.writeCount);
const keptKeys = Object.keys(o.kept);
check("42 khoa giu nguyen van render duoc iframe (khong Sap co)",
  keptKeys.length === 42 && keptKeys.every(function (k) { const s = o.kept[k] || ""; return (s.match(/<iframe/g) || []).length >= 1 && s.indexOf("Sắp có") < 0; }),
  "kept=" + keptKeys.length);
check("nhom A nguyen ven (gramOld:40)",
  o.dataA40 && o.dataA40.id === "j1PgzsfQk8M" && o.dataA40.start === 0 && o.dataA40.end === 424 && o.slotA40.indexOf("j1PgzsfQk8M") >= 0, JSON.stringify(o.dataA40));

console.log("\n==== KET QUA: PASS " + pass + " / FAIL " + fail + " ====");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
