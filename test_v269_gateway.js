// test_v269_gateway.js — v269: buoc gateway Pinyin dau chang 1 ZH.
// Chang 1 co buoc Pinyin rieng o dau (nhu EN co buoc 44 am o buoc 1),
// tinh vao tong buoc chang 1 (132->133) va cong 80% (131->132, can 105->106).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v269_gateway.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = BASE + "/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8"); // NHAP
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : String(extra).slice(0, 400)); } else { console.log("PASS:", name); } }

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  // Nhu test_ui_fix_20261031: entrySkipped + track de render() vao thang ban do (khong dung o landing).
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "zh", progress: {}, xp: 0, cards: {}, hard: {}, pos: {}, skipped: [] }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  return w;
}

const w = loadWindow();
const ev = s => w.eval(s);

// G1: tong buoc cac chang
check("SUA 30/12 v328: chang 7 219->420 (+201 bai ky nang chặng 7: 166 + 35 Dich); SUA 21/12 v311: chang 1 138->148 (+10 muc L-08: 6 bai Doc + 4 bai Nghe); G1 zhStageSeq [148,174,203,227,261,284] (SUA 19/12 v308 A1d: chang 1 136->138 do +2 bai chu Han zhRad; SUA 05/12 v284: chang 3 202->203, chang 4 226->227; SUA 05/12 v283: chang 1 +1, chang 2 +1, chang 3 +11, chang 4 +12, chang 5 +20, chang 6 +21 do V13 + van hoa S4; SUA 01/12 v270 V13: chang 1 +2, chang 2 +1, chang 5 +2 do +5 bai Doc) (chang 1 132->133 do +1 gateway Pinyin)",
  JSON.stringify([1, 2, 3, 4, 5, 6, 7].map(s => ev("zhStageSeq(" + s + ").length"))) === JSON.stringify([152, 180, 209, 230, 262, 288, 420]),
  JSON.stringify([1, 2, 3, 4, 5, 6].map(s => ev("zhStageSeq(" + s + ").length"))));
// G2: buoc dau la gateway Pinyin, ke la starter, cuoi la kiem tra cuoi chang
const seq1 = ev("zhStageSeq(1)");
check("G2 buoc dau chang 1 la gateway Pinyin (zhPh idx 0, tieu de 'Phát âm · Pinyin')",
  seq1[0].target.lesson.type === "zhPh" && seq1[0].target.lesson.idx === 0
  && seq1[0].target.title === "Phát âm · Pinyin" && seq1[0].target.type === "Tiếng Trung · Phát âm chặng 1",
  JSON.stringify(seq1[0]));
check("G2b chang 1: gateway Pinyin + 2 bai chu Han, starter la zhVocab dau tien o vi tri 3, buoc cuoi la kiem tra cuoi chang (SUA 21/12 v311 run14-fix huong (b) — parent quyet 12:56 21/12: starter ve vi tri 3, seq1[6] nay la zhListen:36, do that probe dump-shift2.log; SUA 21/12 v311 L-10 gom chum: starter doi seq1[3]->seq1[6] do gom chum, seq1[3] nay la zhGram:44; SUA 19/12 v308 A1d: starter doi seq1[1]->seq1[3] do +2 bai chu Han zhRad chen sau gateway)",
  seq1[0].target.lesson.type === "zhPh"
  && seq1[1].target.lesson.type === "zhRad" && seq1[2].target.lesson.type === "zhRad"
  && seq1[3].target.lesson.type === "zhVocab" && seq1[3].target.lesson.setKey === "starter"
  && seq1[6].target.lesson.type === "zhListen" && seq1[6].target.lesson.idx === 36
  && seq1.map(function (x) { return x.target.lesson.type; }).indexOf("zhVocab") === 3
  && seq1[seq1.length - 1].target.lesson.type === "zhChapterTest",
  seq1[6].target.lesson.type + ":" + (seq1[6].target.lesson.setKey || seq1[6].target.lesson.idx)
  + " | seq1[3]=" + seq1[3].target.lesson.type + ":" + seq1[3].target.lesson.setKey
  + " | last:" + seq1[seq1.length - 1].target.lesson.type);
// G3: cong 80% chang 1
const ct1 = ev("zhChapterTestCount(1)");
check("G3 cong 80% chang 1: total 151, need 121 (tru buoc kiem tra cuoi chang) (SUA 29/12 v327: total 148->151, need 119->121 do +3 muc ngu phap moi chang 1; SUA 21/12 v311: total 137->147, need 110->118 do +10 bai Doc/Nghe L-08; SUA 19/12 v308 A1d: total 135->137, need 108->110 do +2 bai chu Han zhRad; SUA 05/12 v283: total 134->135 do +1 bai Doc V13 chang 1, need 108 khong doi; SUA 01/12 v270 V13: total 132->134, need 106->108 do +2 bai Doc chang 1)",
  ct1.total === 151 && ct1.done === 0 && ct1.need === 121, JSON.stringify(ct1));
// G4: nut gateway render duoc (ban gateway, data-zhph-gateway)
const nodeHtml = ev("zhSeqNodeHTML(zhStageSeq(1)[0], 1)");
check("G4 nut gateway render duoc: data-zhph-gateway=0 + tieu de buoc Pinyin dau",
  nodeHtml.indexOf('data-zhph-gateway="0"') >= 0 && nodeHtml.indexOf("Thanh mẫu cơ bản") >= 0,
  nodeHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 200));
// G5: done cua gateway theo buoc pinyin dau
check("G5 nguoi moi: gateway chua xong (done=false)",
  seq1[0].done === false, String(seq1[0].done));
w.eval("state.zhPhDone['initials'] = true;");
const seq1b = ev("zhStageSeq(1)");
check("G5b xong buoc pinyin dau (thanh mau): gateway xong, chang 1 dem 1 buoc",
  seq1b[0].done === true && seq1b.filter(function (x) { return x.done; }).length === 1,
  "gateway done=" + seq1b[0].done + " doneCount=" + seq1b.filter(function (x) { return x.done; }).length);
// G6: zhFullSeq (7 Pinyin chang 0 + 1212) va trung lap zhPh idx 0 co chu dich
check("SUA 30/12 v328: 1547->1748; G6 zhFullSeq 1748 (7 Pinyin + 1741); zhPh idx 0 xuat hien 2 lan (chang 0 + gateway) (SUA 29/12 v327: 1304->1547 do chang 7 +219 buoc + 18 muc ngu phap cap 1-6 + 7 buoc pinyin; SUA 21/12 v311: 1294->1304 do +10 bai Doc/Nghe L-08 (SUA 21/12 v311: 1294->1304 do +10 bai Doc/Nghe L-08; SUA 19/12 v308 A1d: 1292->1294 do +2 bai chu Han zhRad; SUA 05/12 v284: 1290->1292; SUA 05/12 v283: 1224->1290 do V13 + van hoa S4; SUA 01/12 v270 V13: 1219->1224 do +5 bai Doc)",
  ev("zhFullSeq().length") === 1748
  && ev("zhFullSeq().filter(function(x){return x.lesson.type==='zhPh'&&x.lesson.idx===0;}).length") === 2,
  "fullSeq=" + ev("zhFullSeq().length"));
// G7: Hoc tiep van di pinyin truoc (khong doi hanh vi)
const w2 = loadWindow();
check("G7 nguoi moi: Hoc tiep la buoc Pinyin dau (thanh mau)",
  JSON.stringify(w2.eval("zhSessionTarget()")) === JSON.stringify({ kind: "zhLesson", title: "Phát âm: Thanh mẫu cơ bản", type: "Tiếng Trung · Pinyin chặng 1", lesson: { type: "zhPh", idx: 0 } }),
  JSON.stringify(w2.eval("zhSessionTarget()")));
w2.eval("state.zhPhDone['initials'] = true;");
check("G7b xong thanh mau: Hoc tiep la buoc Pinyin 2 (van mau)",
  w2.eval("zhSessionTarget()").lesson.type === "zhPh" && w2.eval("zhSessionTarget()").lesson.idx === 1,
  JSON.stringify(w2.eval("zhSessionTarget()")));
// G8: DOM ban do — 1 nut Chang 0 (data-zhph) + 1 nut gateway (data-zhph-gateway), gateway dung truoc starter
const w3 = loadWindow();
w3.eval("state.track='zh'; curTab='roadmap'; render();");
const app = w3.document.querySelector("#app");
const ph0Btns = [...app.querySelectorAll('button[data-zhph="0"]')];
const gwBtns = [...app.querySelectorAll('button[data-zhph-gateway="0"]')];
check("G8 ban do co 1 nut Pinyin buoc 0 Chang 0 + 1 nut gateway chang 1 (data-zhph-gateway)",
  ph0Btns.length === 1 && gwBtns.length === 1, "zhph=" + ph0Btns.length + " gateway=" + gwBtns.length);
let gatewayBeforeStarter = false;
if (gwBtns.length === 1) {
  const allBtns = [...app.querySelectorAll("button")];
  const gi = allBtns.indexOf(gwBtns[0]);
  const n1 = allBtns[gi + 1], n2 = allBtns[gi + 2], n3 = allBtns[gi + 3];
  // SUA 21/12 v311 run14-fix huong (b) — parent quyet 12:56 21/12: starter (zhVocab dau tien, vi tri 3 trong seq) CO nut
  // trong cua so render nay, ngay sau 2 nut chu Han; nut ke sau starter la ngu phap
  // dau chum 1 (zhGram:44). Do that probe probe-g8b2-shift2b.log: gateway idx 11,
  // zhRad idx 12-13, starter idx 14, zhGram:44 idx 15.
  gatewayBeforeStarter = !!n1 && n1.dataset.zhrad === "0" && !!n2 && n2.dataset.zhrad === "1" && !!n3 && n3.dataset.zhset === "starter" && seq1[3].target.lesson.setKey === "starter";
}
check("G8b nut gateway dung truoc 2 nut chu Han (zhRad:0, zhRad:1) roi toi nut bo khoi dong (starter); starter o vi tri 3 trong seq (SUA 21/12 v311 run14-fix huong (b) — parent quyet 12:56 21/12: do that probe probe-g8b2-shift2b.log — gateway idx 11, zhRad idx 12-13, starter idx 14, zhGram:44 idx 15; SUA 21/12 v311 L-10 gom chum: gateway idx 11, zhRad idx 12-13, zhGram:44 idx 14, starter khong co nut trong cua so render; SUA 19/12 v308 A1d: gateway khong con dung ngay truoc starter do +2 bai chu Han zhRad chen giua)",
  gatewayBeforeStarter, "gateway idx in DOM buttons: " + (gwBtns.length === 1 ? [...app.querySelectorAll("button")].indexOf(gwBtns[0]) : -1));

console.log("TONG: " + (total - fails) + " PASS, " + fails + " FAIL");
if (fails) process.exitCode = 1;
