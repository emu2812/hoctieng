/* Test dot gan video thay Nhom A + viet chu (28/10/2026).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_video_apply.js
   Nap theo mau probe_startend: config + content + content-new + inline, mot lan eval.
   Assert: (1) 19 khoa Nhom A co dung ID moi + start/end da kiem chung bang trinh duyet;
   (2) gramOld:18 render dung 2 iframe (2 diem nang cao), khong phat doan dai lot chuong co ban;
   (3) duong don-video cu nguyen ven (khoa khong doi van 1 iframe, khong start/end; khoa thieu
   van fallback Sap co); (4) video viet chu Nhan/Tu doi sang ID moi, nhung qua youtube-nocookie
   (ID Short Tu dung chung duong nhung chuan); (5) ZH_WRITE_VIDEOS 2119 khoa (SUA 24/11 v248; SUA 26/12: 2109->2119);
   (6) 3 video nghi ngo phu de giu nguyen; (7) ID BBC cu + ID viet chu cu + 5 ID cam = 0.
   Khong hoan doi file that. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) { if (ok) { pass++; } else { fail++; failures.push(name); console.log("FAIL:", name, extra || ""); } }

const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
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
  ["gramOld:40","gramOld:41","gramOld:58","gramOld:67","gramOld:59","gramOld:72","gramOld:51","gramOld:73","gramOld:8","gramOld:0","gramOld:53","gramOld:3","gramOld:4","gramOld:45","gramOld:46","gramOld:61","gramOld:62","gramOld:83","gramOld:44"].forEach(function(k){ out.data[k] = GRAMMAR_VIDEOS[k]; });
  out.slot40 = videoSlotHTML("gramOld:40");
  out.slot18 = videoSlotHTML("gramOld:18");
  out.slot6 = videoSlotHTML("gramOld:6");
  out.slotMissing = videoSlotHTML("gramOld:999");
  out.strokeRen = zhStrokeVideoHTML({ han: "人" });
  out.strokeZi = zhStrokeVideoHTML({ han: "自" });
  out.writeCount = Object.keys(ZH_WRITE_VIDEOS).length;
  out.subIds = [GRAMMAR_VIDEOS["zhPractice:listenExtra5"] && GRAMMAR_VIDEOS["zhPractice:listenExtra5"].id,
    GRAMMAR_VIDEOS["zhPractice:listenExtra7"] && GRAMMAR_VIDEOS["zhPractice:listenExtra7"].id,
    GRAMMAR_VIDEOS["zhPractice:listenExtra9"] && GRAMMAR_VIDEOS["zhPractice:listenExtra9"].id];
  var allIds = [];
  Object.keys(GRAMMAR_VIDEOS).forEach(function(k){ var v = GRAMMAR_VIDEOS[k]; if (v.id) allIds.push(v.id); (v.videos || []).forEach(function(x){ allIds.push(x.id); }); });
  Object.keys(ZH_WRITE_VIDEOS).forEach(function(k){ allIds.push(ZH_WRITE_VIDEOS[k]); });
  out.allIds = allIds;
  window.__probeOut = out;
})();
`;
w.eval(fs.readFileSync("/home/hatch/workspace/ielts-rebuild/config.js", "utf8") + "\n" + fs.readFileSync("/home/hatch/workspace/ielts-rebuild/content.js", "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + probe);
const o = w.__probeOut;

const EXPECT = {
  "gramOld:40": ["j1PgzsfQk8M", 0, 424], "gramOld:41": ["hlqP5tQ91jg", 0, 238],
  "gramOld:58": ["-ayMo2by-co", 0, 660], "gramOld:67": ["56q4XAGayZg", 0, 897],
  "gramOld:59": ["UbaYCTuETjg", 0, 606], "gramOld:72": ["A9bbEC8f13M", 0, 542],
  "gramOld:51": ["k6OTc2m6d6c", 0, 112], "gramOld:73": ["E-kvSj98uto", 0, 208],
  "gramOld:8": ["Tn0_E8ZGEaU", 0, 360], "gramOld:0": ["DPtvsmMW8WE", 0, 333],
  "gramOld:53": ["sXjd9Uy4qDY", 0, 276], "gramOld:3": ["rdu7VpPfkjk", 0, 325],
  "gramOld:4": ["2jRQNC-243o", 0, 131], "gramOld:45": ["g-mZPcZfq_E", 0, 144],
  "gramOld:46": ["ygcboZ7Jpvs", 0, 240], "gramOld:61": ["UJ1fXlDdauA", 0, 347],
  "gramOld:62": ["temh6BgOUDY", 0, 164], "gramOld:83": ["AwUdcUax8Wo", 0, 367],
  "gramOld:44": ["SpoCci0wSAc", 0, 999.6] /* SUA 02/01 v341: end 1297 -> 999.6, moc cuoi that 999.6s (audit video 30/12) */
};
Object.keys(EXPECT).forEach(function (k) {
  const e = EXPECT[k], v = o.data[k];
  check("V1 data " + k + " = " + e[0] + " " + e[1] + "-" + e[2],
    v && v.id === e[0] && v.start === e[1] && v.end === e[2], JSON.stringify(v));
});
check("V2 slot40: 1 iframe, ID moi + start=0&end=424 + caption doan 0:00 den 7:04",
  (o.slot40.match(/<iframe/g) || []).length === 1 && o.slot40.includes("j1PgzsfQk8M") &&
  o.slot40.includes("&start=0&end=424") && o.slot40.includes("0:00") && o.slot40.includes("7:04") &&
  o.slot40.includes("Elight Learning English"), o.slot40);
check("V3 slot18: dung 2 iframe", (o.slot18.match(/<iframe/g) || []).length === 2, o.slot18);
check("V4 slot18 clip1: hVmkGO_jsjE + start=1790&end=2125 + Diem 1",
  o.slot18.includes("hVmkGO_jsjE") && o.slot18.includes("&start=1790&end=2125") &&
  o.slot18.includes("Điểm 1") && o.slot18.includes("29:50") && o.slot18.includes("35:25"), o.slot18);
check("V5 slot18 clip2: GzEBihxtshA + start=0&end=533 + Diem 2",
  o.slot18.includes("GzEBihxtshA") && o.slot18.includes("&start=0&end=533") &&
  o.slot18.includes("Điểm 2") && o.slot18.includes("8:53"), o.slot18);
check("V6 slot18: khong phat doan dai 549-2125 (khong lot chuong co ban)",
  !o.slot18.includes("&start=549"), o.slot18);
check("V7 slot6 khoa khong doi: 1 iframe, khong start/end",
  (o.slot6.match(/<iframe/g) || []).length === 1 && o.slot6.includes("y73F5oV9MJQ") &&
  !o.slot6.includes("&start=") && !o.slot6.includes("&end="), o.slot6);
check("V8 slot khoa thieu: ghi chu trung thuc, khong Sap co (SUA 31/10 dot UI-FIX diem 7: go dong giu cho Sap co)", o.slotMissing.includes("chưa có video cho trạm này") && !o.slotMissing.includes("Sắp có"), o.slotMissing);
check("V9 viet chu 人: iframe youtube-nocookie ID Yhihx--4_-Q",
  o.strokeRen.includes("youtube-nocookie") && o.strokeRen.includes("Yhihx--4_-Q") &&
  o.strokeRen.includes('id="zhStrokeVideoFrame"'), o.strokeRen);
check("V10 viet chu 自: iframe youtube-nocookie ID qxPz2hGWP6M (Short nhung chung duong chuan)",
  o.strokeZi.includes("youtube-nocookie") && o.strokeZi.includes("qxPz2hGWP6M") &&
  o.strokeZi.includes('id="zhStrokeVideoFrame"'), o.strokeZi);
check("V11 ZH_WRITE_VIDEOS 2119 khoa (SUA 24/11 v248; SUA 26/12: 2109->2119)", o.writeCount === 2119, o.writeCount);
check("V12 3 video nghi ngo phu de giu nguyen",
  o.subIds[0] === "0773HgHPQaI" && o.subIds[1] === "pseCq1Wj6Q4" && o.subIds[2] === "fNL3uuZyxdw",
  JSON.stringify(o.subIds));
const OLD_BBC = ["aizd-rWx1Zg","cO51ghRAWLI","FtruQRWZ44U","cGfF6jIl_dU","zX4xVqhMoEg","zfQh-Dg2Ggo","qT5Ul3tMjDA","RpunLrghIjo","bpYTihB4bqc","OsW5sV3GMDM","tcOLyvkBc48","mAFd4jjo0YU","P6R1V2uQM4M","gb2P04ZfAjc","MGLedoA3SSE","9fgQaoDNU2k","S595XIgg4ss","Ue16zUM3O6c","cetrtFDN2Zg","QICgIltwsWs","hIZjig-uYMI","DnpmT7vHd88"];
check("V13 ID BBC cu + ID viet chu cu = 0 trong toan bo du lieu video",
  OLD_BBC.every(function (id) { return o.allIds.indexOf(id) < 0; }), "");
const BANNED = ["VJsg658r_rw","lOQZo57VCtg","UKAd3wGYY1Q","ju7JtM8Kugc","quIMChzYwWY"];
check("V14 5 ID cam = 0 trong toan bo du lieu video",
  BANNED.every(function (id) { return o.allIds.indexOf(id) < 0; }), "");

console.log("\n==== KET QUA: PASS " + pass + " / FAIL " + fail + " ====");
if (failures.length) console.log("FAILURES: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
