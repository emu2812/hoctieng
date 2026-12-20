// Test dot 18 TOEIC 31/10/2026 (CHI BAN NHAP, khong day live).
// Assert: (1) 22 tram ngu phap: level == chang chua no (100%), liet ke tram->chang;
// (2) lo trinh moi 133/77/111/67=388 buoc + cong 80% moi (can round-rule + ceil);
// (3) so bai Nghe/Doc trong lo trinh theo chang va theo Part; khong buoc cu nao mat
// khoi chang (tru 7 tram doi chang co ly do); SUA 31/10 dot UI-FIX: thu tu xep lai
// theo chi dao lo trinh giang day 20:56 31/10 (tu vung -> ngu phap -> nghe -> doc
// -> kiem tra -> mock), trong cung loai giu nguyen thu tu cu;
// (4) pool thi thu dung ti le Part (Nghe 6/25/39/30, Doc 30/16/54); moi cau Doc mock
// deu 4 lua chon; dap an dung mock khong doi so voi backup truoc dot;
// (5) render jsdom: ban do TOEIC, chip Tiep theo, mo tram ngu phap moi noi (g12),
// bai Nghe moi noi (l20), bai Doc moi noi (r24) — khong crash;
// (6) hoi quy vs backup-expand18-pre-20261031: noi dung bai/tram cu khong doi
// (chi doi truong level + thanh vien chang da liet ke); index.html + sw.js khong doi.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand18_toeic.js
const fs = require("fs");
const crypto = require("crypto");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(contentPath, lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState || { entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8") + "\n" +
    fs.readFileSync(contentPath, "utf8") + "\n" + inlines + "\n" +
    ";window.__G=TC_GRAMMAR;window.__S=TC_STAGES;window.__L=TC_LISTEN;window.__R=TC_READ;" +
    "window.__ML=TC_MOCK_L;window.__MR=TC_MOCK_R;window.__V=TC_VOCAB;window.__CK=TC_CHECK_ALL;");
  return w;
}
const w = loadWindow(DIR + "/content-new.js");
const G = w.__G, S = w.__S, L = w.__L, R = w.__R, ML = w.__ML, MR = w.__MR;
const wb = loadWindow(DIR + "/backup-expand18-pre-20261031/content-new.js");
const Gb = wb.__G, Sb = wb.__S, Lb = wb.__L, Rb = wb.__R, MLb = wb.__ML, MRb = wb.__MR;
const SCORES = ["450", "600", "750", "900"];
function stageOf(stepId, stages) {
  for (let i = 0; i < stages.length; i++) if (stages[i].steps.indexOf(stepId) >= 0) return i;
  return -1;
}
function needRound(total) { for (let d = 0; d <= total; d++) if (Math.round(d / total * 100) >= 80) return d; return total; }
// (1) level == chang chua no, 100%
{
  const rows = G.map((g, i) => {
    const st = stageOf("g" + i, S);
    return { i: i, name: g.name, level: g.level, stage: st === -1 ? "?" : SCORES[st], ok: st !== -1 && g.level === SCORES[st] };
  });
  console.log("TRAM -> CHANG:");
  rows.forEach(r => console.log("  g" + r.i + " [" + r.level + "] -> chang " + r.stage + " | " + r.name + (r.ok ? "" : "  <-- LECH")));
  check("(1) 22/22 tram co level == chang chua no", rows.every(r => r.ok), rows.filter(r => !r.ok).map(r => "g" + r.i).join(","));
  check("(1) moi tram nam dung 1 chang", G.every((g, i) => S.filter(s => s.steps.indexOf("g" + i) >= 0).length === 1));
}
// (2) buoc moi + cong 80%
{
  const lens = S.map(s => s.steps.length);
  console.log("BUOC MOI: " + lens.join("/") + " = " + lens.reduce((a, b) => a + b, 0));
  console.log("CONG 80% (round-rule, code tcStagePct): " + lens.map(needRound).join("/") + " | ceil(0.8*tong): " + lens.map(t => Math.ceil(t * 0.8)).join("/"));
  check("(2) lo trinh 186/135/161/118=600 buoc (SUA 02/11 dot (c2) bu Part TOEIC 750/900: 750 +49, 900 +48; truoc dot (c2): 186/135/112/70=503)", JSON.stringify(lens) === "[186,135,161,118]" && lens.reduce((a, b) => a + b, 0) === 600, lens.join("/"));
  check("(2) cong 80% round-rule = 148/108/128/94 (SUA dot (c2): tong buoc moi; cong goi y that tren buoc hoc 159/116 la 128/93 (luat ceil) — round-rule tren tong buoc, xem probe nguoi hoc)", JSON.stringify(lens.map(needRound)) === "[148,108,128,94]", lens.map(needRound).join("/"));
  check("(2) cong 80% ceil = 149/108/129/95 (SUA dot (c2): tong buoc moi)", JSON.stringify(lens.map(t => Math.ceil(t * 0.8))) === "[149,108,129,95]", lens.map(t => Math.ceil(t * 0.8)).join("/"));
}
// (3) Nghe/Doc trong lo trinh theo chang + Part; buoc cu bao toan
{
  function perPart(stages, arr, prefix) {
    return stages.map(s => {
      const c = {};
      s.steps.filter(x => x[0] === prefix).forEach(x => { const p = arr[+x.slice(1)].part; c[p] = (c[p] || 0) + 1; });
      return c;
    });
  }
  const lPart = perPart(S, L, "l"), rPart = perPart(S, R, "r");
  console.log("NGHE theo chang (Part:so bai): " + lPart.map(c => JSON.stringify(c)).join(" | "));
  console.log("DOC theo chang (Part:so bai): " + rPart.map(c => JSON.stringify(c)).join(" | "));
  const cumL = {}, cumR = {};
  lPart.forEach(c => Object.keys(c).forEach(p => cumL[p] = (cumL[p] || 0) + c[p]));
  rPart.forEach(c => Object.keys(c).forEach(p => cumR[p] = (cumR[p] || 0) + c[p]));
  console.log("TICH LUY toi chang 900 — Nghe: " + JSON.stringify(cumL) + " | Doc: " + JSON.stringify(cumR));
  check("(3) Nghe tich luy moi Part >= 10 (P1/P2/P3/P4 = 40/40/40/40) (SUA dot (c2): 750/900 moi Part du 10; tich luy tang moi Part +20/+19/+14/+7)", cumL["1"] === 40 && cumL["2"] === 40 && cumL["3"] === 40 && cumL["4"] === 40, JSON.stringify(cumL));
  check("(3) Doc tich luy moi Part >= 10 (P5/P6/P7 = 40/40/40) (SUA dot (c2): 750/900 moi Part du 10; tich luy tang P5 +17, P6 +10, P7 +10)", cumR["5"] === 40 && cumR["6"] === 40 && cumR["7"] === 40, JSON.stringify(cumR));
  check("(3) tong bai trong lo trinh: Nghe 160/160, Doc 120/120 (SUA dot (c2): Nghe +60, Doc +37; truoc dot (c2): Nghe 100, Doc 83)", S.reduce((a, s) => a + s.steps.filter(x => x[0] === "l").length, 0) === 160 && S.reduce((a, s) => a + s.steps.filter(x => x[0] === "r").length, 0) === 120);
  const MOVED = { g3: 0, g4: 1, g5: 1, g7: 2, g8: 2, g9: 1, g10: 2 };
  /* SUA 31/10 dot UI-FIX (chi dao lo trinh giang day 20:56 31/10): trong cung
     loai, thu tu cu giu nguyen (sap xep on dinh); khong buoc nao mat.
     SUA 01/11 dot dan-xen: bo yeu cau day loai don dieu (het loai nay moi sang
     loai khac) — thay bang dan xen: doan cung loai <= 10, kiem tra cuoi
     chang, thi thu cuoi cung, buoc dau la tu vung. */
  let orderOk = true, orderBad = [];
  Sb.forEach((oldSt, si) => {
    const kept = oldSt.steps.filter(x => !(x[0] === "g" && MOVED.hasOwnProperty(x)));
    const newSt = S[si].steps;
    ["v", "g", "l", "r", "c", "m"].forEach(k => {
      const oldK = kept.filter(x => x[0] === k);
      const newK = newSt.filter(x => x[0] === k);
      /* SUA 02/11 dot 14: so sanh THU TU TUONG DOI (loc newK ve cac buoc cu roi so chuoi), khong so vi tri tuyet doi — dot 14 chen buoc moi xen ke giua cac buoc cu nen vi tri dich nhung thu tu cu khong doi (da kiem chung bang probe). */
      const newKept = newK.filter(x => oldK.indexOf(x) >= 0);
      oldK.forEach((x, i) => { if (newKept[i] !== x) { orderOk = false; orderBad.push(x + " doi thu tu trong loai " + k + " chang " + si); } });
    });
    let best = 0, run = 0, prev = null;
    newSt.forEach(x => { const k = x[0]; run = k === prev ? run + 1 : 1; prev = k; if (run > best) best = run; });
    if (best > 10) { orderOk = false; orderBad.push("chang " + si + " don cuc " + best + " buoc cung loai"); }
    const last = newSt[newSt.length - 1], last2 = newSt[newSt.length - 2];
    if (last[0] !== "m" && last[0] !== "c") { orderOk = false; orderBad.push("chang " + si + " khong ket bang kiem tra/thi thu"); }
    if (last[0] === "m" && last2[0] !== "c") { orderOk = false; orderBad.push("chang " + si + " thi thu khong dung sau kiem tra"); }
    if (newSt[0][0] !== "v") { orderOk = false; orderBad.push("chang " + si + " khong bat dau bang tu vung"); }
  });
  check("(3) trong cung loai giu nguyen thu tu cu; day loai dan xen (SUA 01/11 dot dan-xen; tru 7 tram doi chang)", orderOk, orderBad.join(";"));
  const movedOk = Object.keys(MOVED).every(g => stageOf(g, S) === MOVED[g]);
  check("(3) 7 tram doi chang dung chang moi (g3->450, g4/g5/g9->600, g7/g8/g10->750)", movedOk,
    Object.keys(MOVED).map(g => g + "->" + SCORES[stageOf(g, S)]).join(","));
  const allSteps = S.reduce((a, s) => a.concat(s.steps), []);
  check("(3) khong buoc trung trong lo trinh", new Set(allSteps).size === allSteps.length);
  check("(3) moi buoc deu co meta (tcStepMeta != null)", allSteps.every(x => { try { return !!w.eval("tcStepMeta('" + x + "')"); } catch (e) { return false; } }));
}
// (4) pool thi thu + mock Doc 4 lua chon + dap an dung khong doi
{
  const pc = arr => { const c = {}; arr.forEach(q => { c[q.part] = (c[q.part] || 0) + 1; }); return c; };
  const pl = pc(ML), pr = pc(MR);
  console.log("MOCK Nghe Part: " + JSON.stringify(pl) + " | Mock Doc Part: " + JSON.stringify(pr));
  check("(4) mock Nghe dung ti le 6/25/39/30", pl["1"] === 6 && pl["2"] === 25 && pl["3"] === 39 && pl["4"] === 30, JSON.stringify(pl));
  check("(4) mock Doc dung ti le 30/16/54", pr["5"] === 30 && pr["6"] === 16 && pr["7"] === 54, JSON.stringify(pr));
  check("(4) mock van 100+100=200 cau", ML.length === 100 && MR.length === 100, ML.length + "/" + MR.length);
  const opt3 = MR.filter(q => (q.o || []).length !== 4);
  check("(4) moi cau Doc mock deu 4 lua chon (0 cau 3 lua chon)", opt3.length === 0, opt3.length + " cau lech");
  const uniqOk = MR.every(q => new Set(q.o).size === q.o.length) && ML.every(q => new Set(q.o).size === q.o.length);
  const ansOk = MR.concat(ML).every(q => Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length && q.why);
  check("(4) mock: lua chon khong trung + dap an trong khoang + why", uniqOk && ansOk);
  const key = q => (q.script || q.passage || "") + "||" + q.q;
  const beforeR = new Map(MRb.map(q => [key(q), q.o[q.a]]));
  const afterR = new Map(MR.map(q => [key(q), q.o[q.a]]));
  let ansSame = beforeR.size === afterR.size;
  beforeR.forEach((v, k) => { if (afterR.get(k) !== v) ansSame = false; });
  check("(4) dap an dung mock Doc khong doi so voi backup (so theo noi dung dap an)", ansSame, "truoc " + beforeR.size + " / sau " + afterR.size);
  const beforeL = new Map(MLb.map(q => [key(q), q.o[q.a]]));
  const afterL = new Map(ML.map(q => [key(q), q.o[q.a]]));
  let ansSameL = beforeL.size === afterL.size;
  beforeL.forEach((v, k) => { if (afterL.get(k) !== v) ansSameL = false; });
  check("(4) dap an dung mock Nghe khong doi so voi backup", ansSameL);
}
// (5) render jsdom
{
  w.eval("go('roadmap')");
  const roadmapOk = !!w.document.querySelector("#app") && w.document.querySelector("#app").textContent.includes("Chặng 450");
  check("(5) mo ban do TOEIC khong crash, co chang 450", roadmapOk);
  const next0 = w.eval("tcNextStep()");
  check("(5) chip Tiep theo luc dau = v0", next0 && next0.id === "v0", next0 && next0.id);
  w.eval("TC_STAGES[0].steps.forEach(function(s){ tcMarkDone(s); });");
  check("(5) xong het chang 450 moi -> chang 600 mo, Tiep theo = v2", w.eval("tcStageOpen(1)") === true && w.eval("tcNextStep()") && w.eval("tcNextStep().id") === "v2",
    "open=" + w.eval("tcStageOpen(1)") + " next=" + (w.eval("tcNextStep()") || {}).id);
  const w2 = loadWindow(DIR + "/content-new.js");
  w2.eval("tcOpenStep('g12','practice')");
  const g12html = w2.document.querySelector("#app").textContent;
  check("(5) mo tram ngu phap moi noi g12: man ly thuyet hien ten + MUC 450, chua co cau hoi (SUA 02/11 D9d tach 2 man)", g12html.includes("Mạo từ a/an/the") && g12html.includes("MỨC 450") && w2.document.querySelectorAll(".tcq").length === 0,
    "tcq=" + w2.document.querySelectorAll(".tcq").length);
  w2.document.getElementById("tcGramStart").click();
  check("(5) bam Vao luyen tap: hien du 6 cau (phan trang 1 cau/man, ca 6 cau van trong DOM)", w2.document.querySelectorAll(".tcq").length === 6,
    "tcq=" + w2.document.querySelectorAll(".tcq").length);
  w2.eval("tcOpenStep('l20','practice')");
  const l20html = w2.document.querySelector("#app").textContent;
  check("(5) mo bai Nghe moi noi l20: NGHE PART 1 + tieu de + 1 cau", l20html.includes("NGHE PART 1") && l20html.includes("cửa hàng quần áo") && w2.document.querySelectorAll(".tcq").length === 1,
    "tcq=" + w2.document.querySelectorAll(".tcq").length);
  w2.eval("tcOpenStep('r24','practice')");
  const r24html = w2.document.querySelector("#app").textContent;
  check("(5) mo bai Doc moi noi r24: DOC PART 6 + tieu de + 4 cau", r24html.includes("ĐỌC PART 6") && r24html.includes("xác nhận đơn hàng") && w2.document.querySelectorAll(".tcq").length === 4,
    "tcq=" + w2.document.querySelectorAll(".tcq").length);
  w2.eval("tcOpenStep('g7','practice')");
  const g7html = w2.document.querySelector("#app").textContent;
  check("(5) mo tram doi chang g7: hien MUC 750", g7html.includes("Mệnh đề quan hệ rút gọn") && g7html.includes("MỨC 750"));
}
// (6) hoi quy vs backup
/* SUA v96 muc 13 (khu trung tieu de): 18 lan doi ten co chu dich — ap dung len
   ban baseline truoc khi so sanh, de check van bat moi thay doi nao khac:
   TC_READ: chi bai co cau "The meeting was ___ to next week." doi title
   "Hoàn thành câu: cuộc họp" -> "Hoàn thành câu: cuộc họp bị dời lại" (bai
   r16 cung title giu nguyen); TC_VOCAB: 17 bo trung topic them " (2)"/" (3)"/
   " (4)" — lan giu ten goc chon theo thu tu chang (khong phai thu tu mang),
   nen khi so prefix thi strip hau to " (N)" o phia hien tai roi moi so voi
   baseline, dong thoi check rieng dung 17 ten doi (liet ke cu the) de check
   van bat moi thay doi nao khac. */
const Rb96 = Rb.map(function (r) {
  if (r.qs && r.qs[0] && r.qs[0].q === "The meeting was ___ to next week.") {
    const c = Object.assign({}, r); c.title = "Hoàn thành câu: cuộc họp bị dời lại"; return c;
  }
  return r;
});
function stripDupSuffix96(arr) {
  return arr.map(function (s) { const c = Object.assign({}, s); c.topic = (s.topic || "").replace(/ \([2-4]\)$/, ""); return c; });
}
const sufTopics96 = w.__V.slice(0, wb.__V.length).map(function (s) { return s.topic; }).filter(function (t) { return / \([2-4]\)$/.test(t); }).sort();
{
  check("(6) TC_LISTEN: kho cu giu nguyen dang prefix + 4 bai dot 14 + 56 bai dot (c1) + 60 bai dot (c2) (SUA dot (c2): +l100-l159)", JSON.stringify(L.slice(0, Lb.length)) === JSON.stringify(Lb) && L.length === Lb.length + 120);
  check("(6) TC_READ: kho cu giu nguyen dang prefix + 9 bai dot 14 + 40 bai dot (c1) + 37 bai dot (c2) (SUA dot (c2): +r83-r119) (SUA v96 muc 13: r6 doi title khu trung, r16 giu nguyen)", JSON.stringify(R.slice(0, Rb.length)) === JSON.stringify(Rb96) && R.length === Rb.length + 86);
  check("(6) TC_VOCAB: kho cu giu nguyen dang prefix + 3 bo dot 14 (SUA 02/11 dot 14: +v287-v289) (SUA v96 muc 13: strip hau to (2)/(3)/(4) khi so prefix; 17 bo doi ten co chu dich)", JSON.stringify(stripDupSuffix96(w.__V.slice(0, wb.__V.length))) === JSON.stringify(wb.__V) && w.__V.length === wb.__V.length + 3);
  check("(6) TC_VOCAB v96: dung 17 bo doi ten khu trung (2)/(3)/(4), khong them/khong thieu", JSON.stringify(sufTopics96) === JSON.stringify(["An toàn nơi làm việc (2)", "Chuyển đổi số và dữ liệu (2)", "Chiến lược kinh doanh (2)", "Chiến lược kinh doanh (3)", "Email công việc hằng ngày (2)", "Quản lý chuỗi cung ứng (2)", "Quản lý dự án (2)", "Quản lý dự án (3)", "Quản lý dự án (4)", "Quản trị công ty và cổ đông (2)", "Quản trị doanh nghiệp (2)", "Quản trị rủi ro (2)", "Sáp nhập và đầu tư (2)", "Văn phòng phẩm và thiết bị (2)", "Điện thoại văn phòng (2)", "Đào tạo nhân viên mới (2)", "Lương và phúc lợi cơ bản (2)"].sort()), sufTopics96.join(" | "));
  check("(6) TC_CHECK_ALL nguyen ven (deep-equal backup)", JSON.stringify(w.__CK) === JSON.stringify(wb.__CK));
  /* SUA 31/10 dot UI-FIX (brief diem 3): tram g0 mo rong explain (giu nguyen 2 vi du
     cu + them quy tac day du) va them bang thi 3 hang; ten + quiz g0 nguyen ven,
     cac tram khac nguyen ven hoan toan. */
  const gContentSame = G.every((g, i) => {
    if (g.name !== Gb[i].name || JSON.stringify(g.quiz) !== JSON.stringify(Gb[i].quiz)) return false;
    if (i === 0) return g.explain.indexOf("I write to confirm the meeting") >= 0 && g.explain.indexOf("I wrote to you yesterday") >= 0 && g.explain.length > Gb[i].explain.length && Array.isArray(g.tenseTable) && g.tenseTable.length === 3;
    return g.explain === Gb[i].explain;
  });
  check("(6) tram cu: ten + quiz nguyen ven; g0 mo rong explain + bang thi theo brief (cac tram khac explain nguyen ven)", gContentSame);
  const levelDiff = G.map((g, i) => (g.level === Gb[i].level ? null : "g" + i + ":" + Gb[i].level + "->" + g.level)).filter(Boolean);
  check("(6) chi 6 tram doi level (g3,g4,g5,g7,g9,g10), g8 giu 750", JSON.stringify(levelDiff) === JSON.stringify(["g3:600->450", "g4:750->600", "g5:750->600", "g7:600->750", "g9:750->600", "g10:900->750"]), levelDiff.join(","));
  const md5 = f => crypto.createHash("md5").update(fs.readFileSync(f)).digest("hex");
  check("(6) index.html la ban dot 18 (khac backup do luot HSK-TOPIK/nhan sau luot TOEIC: render HSKK moi + nhan dong) (SUA 31/10 dot expand18: bo ghim byte-identical vi luot sau cung dot sua index.html theo brief)", md5(DIR + "/index.html") !== md5(DIR + "/backup-expand18-pre-20261031/index.html") && fs.readFileSync(DIR + "/index.html", "utf8").includes("zhHskkItems") && fs.readFileSync(DIR + "/index.html", "utf8").includes("TC_GRAMMAR.length"));
  check("(6) sw.js la ban bump v57 (SUA 04/11 dot v59: bump cache v58 -> v59; SUA 04/11 dot v58: bump cache v57 -> v58; SUA 04/11 dot v57: bump cache v56 -> v57; SUA 04/11 dot v56: bump cache v55 -> v56; SUA 04/11 dot v55: bump cache v54 -> v55; SUA 04/11 dot v54: bump cache v53 -> v54; SUA 03/11 dot dan-xen v47: bump cache v46 -> v47; SUA 03/11 dot Parroto: bump cache v47 -> v48; SUA 03/11 dot do hoa Parroto 4: bump cache v48 -> v49; SUA dot game 03/11: bump cache v49 -> v50; SUA dot link game ngoai 03/11: bump cache v50 -> v51; SUA dot video 03/11: bump cache v51 -> v52; SUA 04/11 dot v53: bump cache v52 -> v53; SUA dot (d1): bump cache v41 -> v42; SUA dot (d2a): bump cache v42 -> v43; SUA dot (d2b): bump cache v43 -> v44; SUA dot (e1): bump cache v44 -> v45; SUA 03/11 dot (e2): bump cache v45 -> v46, md5 moi thay cho md5 v45 cu)", md5(DIR + "/sw.js") === "37972ea7cb3e71c53e4676bf99fcdc74", md5(DIR + "/sw.js"));
  const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
  const srcAll = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  check("(6) ID video cam = 0 ca 2 file", BANNED.every(id => !srcAll.includes(id)), BANNED.filter(id => srcAll.includes(id)).join(","));
}
console.log("\nTONG EXPAND18 TOEIC: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
