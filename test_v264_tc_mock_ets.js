// v264: probe thi thu TOEIC theo format ETS hien hanh — chi do, khong sua noi dung.
// Khoa: Noi 11 nhiem vu (2 tranh mo ta, 0 propose); 200 cau 6/25/39/30,
// P3 13x3 + P4 10x3, P2 25 script rieng, moi cau P3/P4 du 4 lua chon;
// Doc thi thu P5 30 / P6 16 (4 chen) / P7 54 (29 don + 25 da: 2 kep + 3 ba); (SUA 23/12 v315 W3-B: P7 57->54, bot 3 cau nhom don; SUA 23/12 v315 F1: P7 54->57, +1 nhom don)
// Luyen Doc P6 40 chen, P7 them 6 bo da (3 kep + 3 ba); cache sw.js v264.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v264_tc_mock_ets.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

// ---------- 1. Noi TC_SPEAK_MOCK ----------
const sp = get("TC_SPEAK_MOCK");
check("Noi: TC_SPEAK_MOCK 11 muc", sp.length === 11, "got " + sp.length);
check("Noi: kinds readaloudx2/describex2/answerx3/infox3/questionx1",
  JSON.stringify(sp.map(x => x.kind)) === JSON.stringify(["readaloud", "readaloud", "describe", "describe", "answer", "answer", "answer", "info", "info", "info", "question"]),
  JSON.stringify(sp.map(x => x.kind)));
check("Noi: times [45/45,45/45,45/30,45/30,3/15,3/15,3/30,3/15,3/15,3/30,45/60]",
  JSON.stringify(sp.map(x => x.prep + "/" + x.speak)) === JSON.stringify(["45/45", "45/45", "45/30", "45/30", "3/15", "3/15", "3/30", "3/15", "3/15", "3/30", "45/60"]),
  JSON.stringify(sp.map(x => x.prep + "/" + x.speak)));
check("Noi: no 1-11", JSON.stringify(sp.map(x => x.no)) === JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]));
check("Noi: propose = 0", sp.filter(x => x.kind === "propose").length === 0);
check("Noi: describe x2 deu co model/modelVi (Q3 cong vien, Q4 van phong)",
  sp.filter(x => x.kind === "describe").length === 2
  && sp.filter(x => x.kind === "describe").every(x => x.model && x.modelVi && x.sitEn && x.sitVi),
  JSON.stringify(sp.filter(x => x.kind === "describe").map(x => ({ no: x.no, modelWords: (x.model || "").split(" ").length }))));
check("Noi: model Q3 75 tu / Q4 78 tu",
  sp[2].model.split(" ").length === 75 && sp[3].model.split(" ").length === 78,
  sp[2].model.split(" ").length + "/" + sp[3].model.split(" ").length);
check("Noi: khong con David/Green Star trong mang", JSON.stringify(sp).indexOf("Green Star") < 0 && JSON.stringify(sp).indexOf("David") < 0);
check("Noi: infoSecs 45 o index 7, twice o index 9", sp[7].infoSecs === 45 && !sp[8].infoSecs && sp[9].twice === true);
check("Noi: intro tcSpeakHTML mo ta tranh 2, khong con de xuat giai phap",
  htmlSrc.indexOf("mô tả tranh 2, trả lời câu hỏi 3") >= 0 && htmlSrc.indexOf("đề xuất giải pháp") < 0);
check("Noi: info dau nhac Cau 8 (khong con Cau 7)",
  htmlSrc.indexOf("đã đọc ở Câu 8 (45 giây)") >= 0 && htmlSrc.indexOf("đã đọc ở Câu 7 (45 giây)") < 0);

// ---------- 2. Nghe thi thu 200 (runtime sau IIFE) ----------
const L = get("TC_MOCK_L");
const byPart = p => L.filter(q => q.part === p);
const c1 = byPart(1).length, c2 = byPart(2).length, c3 = byPart(3).length, c4 = byPart(4).length;
check("Nghe thi thu: 6/25/39/30 = 100", L.length === 100 && c1 === 6 && c2 === 25 && c3 === 39 && c4 === 30,
  [L.length, c1, c2, c3, c4].join("/"));
function groupsOf(part) { const m = new Map(); byPart(part).forEach(q => m.set(q.script, (m.get(q.script) || []).concat(q))); return m; }
const g3 = groupsOf(3), g4 = groupsOf(4);
check("Nghe P3: 13 nhom x 3 cau", g3.size === 13 && [...g3.values()].every(v => v.length === 3),
  "groups=" + g3.size + " sizes=" + [...g3.values()].map(v => v.length).join(","));
check("Nghe P4: 10 nhom x 3 cau", g4.size === 10 && [...g4.values()].every(v => v.length === 3),
  "groups=" + g4.size + " sizes=" + [...g4.values()].map(v => v.length).join(","));
check("Nghe P2: 25 script rieng", new Set(byPart(2).map(q => q.script)).size === 25);
check("Nghe P3/P4: moi cau du 4 lua chon", byPart(3).every(q => q.o.length === 4) && byPart(4).every(q => q.o.length === 4));
check("Nghe P1 4 lua chon / P2 3 lua chon", byPart(1).every(q => q.o.length === 4) && byPart(2).every(q => q.o.length === 3));
check("Nghe: moi cau a hop le + co why", L.every(q => q.a >= 0 && q.a < q.o.length && q.why));

// ---------- 3. Doc thi thu 200 (runtime sau IIFE) ----------
const R = get("TC_MOCK_R");
const rByPart = p => R.filter(q => q.part === p);
check("Doc thi thu: P5 30 / P6 16 / P7 54 = 100 (SUA 23/12 v315 W3-B: P7 57->54, R 103->100; SUA 23/12 v315 F1: P7 54->57, R 100->103)", R.length === 100 && rByPart(5).length === 30 && rByPart(6).length === 16 && rByPart(7).length === 54,
  [R.length, rByPart(5).length, rByPart(6).length, rByPart(7).length].join("/"));
const p6ins = rByPart(6).filter(q => q.q.indexOf("Which of the following sentences best fits blank") === 0);
check("Doc P6 thi thu: 4 cau chen + 12 cau dien", p6ins.length === 4 && p6ins.every(q => q.o.length === 4 && q.why),
  "insert=" + p6ins.length);
check("Doc P6 thi thu: moi van ban 1 chen, khe cu da dien dung tu",
  (() => {
    const byPass = new Map();
    rByPart(6).forEach(q => { if (!byPass.has(q.passage)) byPass.set(q.passage, []); byPass.get(q.passage).push(q); });
    if (byPass.size !== 4) return false;
    for (const [p, qs] of byPass) {
      if (qs.filter(q => q.q.indexOf("Which of the following sentences best fits blank") === 0).length !== 1) return false;
      for (let n = 1; n <= 4; n++) if ((p.match(new RegExp("\\(" + n + "\\)", "g")) || []).length !== 1) return false;
    }
    return true;
  })());
const p7 = rByPart(7);
const multi = p7.filter(q => q.setId);
const single = p7.filter(q => !q.setId);
check("Doc P7 thi thu: 25 cau da van ban + 29 cau don (SUA 23/12 v315 W3-B: 32->29, bot 1 cau/nhom o 3 nhom 4 cau; SUA 23/12 v315 F1: 29->32, 9->10 nhom don)", multi.length === 25 && single.length === 29,
  "multi=" + multi.length + " single=" + single.length);
check("Doc P7 thi thu: 10 nhom don (SUA 23/12 v315 F1: 9->10 nhom don)",
  new Set(single.map(q => q.passage)).size === 10,
  "nhom don=" + new Set(single.map(q => q.passage)).size);
const bySet = {};
multi.forEach(q => { (bySet[q.setId] = bySet[q.setId] || []).push(q); });
check("Doc P7 thi thu: 5 bo x 5 cau (2 kep + 3 ba), moi bo 2 cau cross",
  Object.keys(bySet).length === 5
  && Object.values(bySet).every(qs => qs.length === 5 && qs.every(q => q.passage === qs[0].passage))
  && Object.values(bySet).map(qs => qs[0].kind).sort().join(",") === "double,double,triple,triple,triple"
  && Object.values(bySet).every(qs => qs.filter(q => q.cross).length === 2),
  JSON.stringify(Object.entries(bySet).map(([k, qs]) => k + ":" + qs[0].kind + "/cross" + qs.filter(q => q.cross).length)));
check("Doc P7 thi thu: cau da van ban du 4 lua chon + why", multi.every(q => q.o.length === 4 && q.why && q.a >= 0 && q.a < 4));

// ---------- 4. Luyen Doc TC_READ ----------
const TR = get("TC_READ");
check("Luyen Doc: TC_READ 241 muc (SUA 23/12 v315 F5c+F5c2: 194->241, +47 bai P7 da van ban (F5c +26, F5c2 +21); SUA 19/12 v308: 130->194, +64 bai Dot A v308; SUA 29/11 v266 W6: +4 bai Doc van hoa r126-r129)", TR.length === 241, "got " + TR.length);
const trP6 = TR.filter(x => x.part === 6);
check("Luyen P6: 60 van ban, moi van ban 1 cau chen (SUA 19/12 v308: 40->60; LUU Y: 20 van ban moi idx 40-59 co 4 cau dien nhung KHONG CO cau chen — LOI THAT, vi pham dinh dang P6)", trP6.length === 60
  && trP6.every(x => x.qs.filter(q => q.q.indexOf("Which of the following sentences best fits blank") === 0).length === 1),
  "p6items=" + trP6.length);
check("Luyen P6: cau chen du 4 lua chon; moi passage moi so khe dung 1 lan (EN + VI), marker o ranh gioi cau (SUA 23/12 v315 W3-INT: lay so khe tu (n) hoac [n] do W3-D dich q chen sang dang (n))",
  trP6.every(x => {
    const ins = x.qs.find(q => q.q.indexOf("Which of the following sentences best fits blank") === 0);
    if (!ins || ins.o.length !== 4) return false;
    for (let n = 1; n <= 4; n++) {
      if ((x.passage.match(new RegExp("\\[" + n + "\\]", "g")) || []).length !== 1) return false;
      if ((x.passagev.match(new RegExp("\\[" + n + "\\]", "g")) || []).length !== 1) return false;
    }
    const tok = "[" + ins.q.match(/[\[(](\d+)[\])]/)[1] + "]"; /* SUA 23/12 v315 W3-INT: q chen luyen P6 sau W3-D dung "(n)" nhu mock (truoc: "[n]"); lay so khe tu ngoac tron hoac vuong, marker trong passage van "[n]" */
    for (const t of [x.passage, x.passagev]) {
      const mp = t.indexOf(tok);
      if (mp < 2 || t[mp - 2] !== "." || t[mp - 1] !== " ") return false;
    }
    return true;
  }));
const trP7 = TR.filter(x => x.part === 7);
const trMulti = trP7.filter(x => x.passage.indexOf("Text 2") >= 0);
check("Luyen P7: 121 van ban, them 65 bo da (60 kep + 5 ba) (SUA 23/12 v315 F5c+F5c2: 74->121, 18->65 bo da (F5c +26, F5c2 +21, deu 2 van ban); SUA 19/12 v308: 50->74, 6->18 bo da, 3->5 bo ba; LUU Y: 12 bo moi chi co 4 cau thay vi 5 — xem check ke tiep, LOI THAT; SUA 29/11 v266 W6: +4 bai Doc van hoa, 46->50)", trP7.length === 121 && trMulti.length === 65
  && trMulti.filter(x => x.passage.indexOf("Text 3") >= 0).length === 5,
  "p7items=" + trP7.length + " multi=" + trMulti.length);
check("Luyen P7: bo da moi du 5 cau x 4 lua chon + why",
  trMulti.every(x => x.qs.length === 5 && x.qs.every(q => q.o.length === 4 && q.why && q.a >= 0 && q.a < 4)));

// ---------- 5. Cache ----------
check("sw.js: cache ielts-cache-v333 (assert duong); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0);
check("sw.js: khong con ielts-cache-v263 (assert phu dinh)", (swSrc.match(/ielts-cache-v263/g) || []).length === 0);

console.log("\n" + (total - fails) + "/" + total + " PASS, " + fails + " FAIL");
process.exit(fails ? 1 : 0);