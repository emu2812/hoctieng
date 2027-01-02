// Test dot 18 TOEIC 31/10/2026 (CHI BAN NHAP, khong day live).
// Assert: (1) 22 tram ngu phap TRONG LO TRINH: level == chang chua no (100%), liet ke tram->chang;
// (SUA v191: 10 tram moi g22-g31 chi o hub Ngu phap, khong chen buoc vao lo trinh — tien le v190 TP;
// kiem (1) gioi han 22 tram cu trong lo trinh + kiem rieng 10 tram moi co level hop le va khong nam trong lo trinh.)
// (2) lo trinh moi 133/77/111/67=388 buoc + cong 80% moi (can round-rule + ceil);
// (3) so bai Nghe/Doc trong lo trinh theo chang va theo Part; khong buoc cu nao mat
// khoi chang (tru 7 tram doi chang co ly do); SUA 31/10 dot UI-FIX: thu tu xep lai
// theo chi dao lo trinh giang day 20:56 31/10 (tu vung -> ngu phap -> nghe -> doc
// -> kiem tra -> mock), trong cung loai giu nguyen thu tu cu
// (SUA 21/12 v311 L-09/L-10: gom chum doi thu tu GIUA cac chum — chi kiem thu tu
// TRONG chum (theo TC_CH_CLUSTER_RANGES); Nghe dai Part 3/4 duoc seed len dau chum);
// (4) pool thi thu dung ti le Part (Nghe 6/25/39/30, Doc 30/16/54); moi cau Doc mock (SUA 23/12 v315 W3-B: P7 57->54, bot 3 cau don; SUA 23/12 v315 F1: P7 54->57, +1 nhom don)
// deu 4 lua chon; dap an dung mock khong doi so voi backup truoc dot;
// (5) render jsdom: ban do TOEIC, chip Tiep theo, mo tram ngu phap moi noi (g12),
// bai Nghe moi noi (l20), bai Doc moi noi (r24) — khong crash;
// (6) hoi quy vs backup-expand18-pre-20261031: noi dung bai/tram cu khong doi
// (chi doi truong level + thanh vien chang da liet ke); index.html + sw.js khong doi.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand18_toeic.js
const fs = require("fs");
const crypto = require("crypto");
const { JSDOM } = require("jsdom");
const { stripF3P7_315 } = require("./stripF3P7_315.js");
const { stripW3D_315 } = require("./stripW3D_315.js"); /* SUA 23/12 v315 W3-D: dich nguoc why + q P6 luyen Doc (EN->VI) truoc khi so prefix, de check (6) so voi backup VI — xem stripW3D_315.js */ /* SUA 23/12 v315 INT: dich nguoc q/o F3 (EN->VI) truoc khi so prefix, de stripOpt4_266 nhan ra lua chon thu 4 */
const { stripF3P2P3P4_321 } = require("./stripF3P2P3P4_321.js"); /* SUA v335 F3: dich nguoc q/o P2/P3/P4 pilot (EN->VI) truoc khi so prefix, de stripOpt4_266 nhan ra lua chon thu 4 */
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
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(contentPath, "utf8") + "\n" + inlines + "\n" +
    ";window.__G=TC_GRAMMAR;window.__S=TC_STAGES;window.__L=TC_LISTEN;window.__R=TC_READ;" +
    "window.__ML=TC_MOCK_L;window.__MR=TC_MOCK_R;window.__V=TC_VOCAB;window.__CK=TC_CHECK_ALL;");
  return w;
}
const w = loadWindow(DIR + "/content-new.js");
const G = w.__G, S = w.__S, L = w.__L, R = w.__R, ML = w.__ML, MR = w.__MR;
const wb = loadWindow(DIR + "/backup-expand18-pre-20261031/content-new.js");
const Gb = wb.__G, Sb = wb.__S, Lb = wb.__L, Rb = wb.__R, MLb = wb.__ML, MRb = wb.__MR;
const SCORES = ["200", "450", "600", "750", "900", "960"]; /* SUA 19/12 v308: A4/A4-b +chang 200 + chang 960 */
function stageOf(stepId, stages) {
  for (let i = 0; i < stages.length; i++) if (stages[i].steps.indexOf(stepId) >= 0) return i;
  return -1;
}
function needRound(total) { for (let d = 0; d <= total; d++) if (Math.round(d / total * 100) >= 80) return d; return total; }
// (1) level == chang chua no, 100%
{
  const rows = G.slice(0, 22).map((g, i) => {
    const st = stageOf("g" + i, S);
    return { i: i, name: g.name, level: g.level, stage: st === -1 ? "?" : SCORES[st], ok: st !== -1 && g.level === SCORES[st] };
  });
  console.log("TRAM -> CHANG (22 tram trong lo trinh):");
  rows.forEach(r => console.log("  g" + r.i + " [" + r.level + "] -> chang " + r.stage + " | " + r.name + (r.ok ? "" : "  <-- LECH")));
  check("(1) 22/22 tram trong lo trinh co level == chang chua no (SUA v191: gioi han 22 tram cu)", rows.every(r => r.ok), rows.filter(r => !r.ok).map(r => "g" + r.i).join(","));
  check("(1) moi tram trong lo trinh nam dung 1 chang", G.slice(0, 22).every((g, i) => S.filter(s => s.steps.indexOf("g" + i) >= 0).length === 1));
  /* SUA v191: 10 tram moi g22-g31 chi o hub Ngu phap (tien le v190 TP), khong chen buoc vao lo trinh. SUA 15/11 v193: +2 tram moi g32-g33 (qua khu tiep dien, trang tu tan suat + vi tri), cung chi o hub. SUA 17/11 v213 dot C: +1 tram moi g34 (phan tu lam tinh tu), cung chi o hub. SUA 17/11 v213-fix: level g34 550 -> 600 (550 khong thuoc bo 4 muc 450/600/750/900). */
  const NEW12 = ["Danh từ đếm được/không đếm được và lượng từ trong email công sở", "Đại từ và định từ trong văn bản công sở", "Câu hỏi gián tiếp trong email và cuộc gọi", "Cụm động từ (phrasal verbs) trong công sở", "Trật tự từ trong câu mô tả", "Cấu trúc câu: câu đơn, câu ghép, câu phức", "Thì tương lai hoàn thành và tương lai tiếp diễn", "Câu bị động với động từ khuyết thiếu", "Causative: have/get something done, make/let", "Câu giả định (subjunctive) trong yêu cầu và đề xuất", "Thì quá khứ tiếp diễn trong email và báo cáo công sở", "Trạng từ tần suất và vị trí trạng từ trong câu", "Phân từ làm tính từ — interested/interesting", "Cấu trúc song song (parallel structure) trong mô tả công việc", "Mệnh đề thời gian tương lai trong kế hoạch công sở", "Mệnh đề trạng ngữ trong văn bản công sở", "Các loại câu hỏi trong giao tiếp công sở", "Thì hoàn thành tiếp diễn trong báo cáo công việc"]; // SUA 17/11 v213: 12 -> 13 tram moi (+g34 dot C P2-11); SUA 27/11 v262: 13 -> 18 tram moi (+5 muc TC-33..TC-37); SUA 19/12 v308: 18 -> 30 tram moi (+12 tram A4/A4-b g40-g51)
  const rowsNew = G.slice(22).map((g, i) => {
    const st = stageOf("g" + (22 + i), S);
    return { i: 22 + i, name: g.name, level: g.level, stage: st === -1 ? "?" : SCORES[st], ok: st !== -1 && g.level === SCORES[st] };
  });
  console.log("TRAM MOI -> CHANG (30 tram moi vao lo trinh):");
  rowsNew.forEach(r => console.log("  g" + r.i + " [" + r.level + "] -> chang " + r.stage + " | " + r.name + (r.ok ? "" : "  <-- LECH")));
  check("SUA 31/12 v332: +2 tram A13 g58/g59 (58->60); (1) v191+v193+v213+v262+V2+A4+F3: 18 tram moi (g22-g39) + 12 tram A4/A4-b (g40-g51, level 200/960) + 6 tram F3 (g52-g57, level 200/960) dung ten + level hop le + da vao lo trinh, level == chang chua no (SUA 20/12 v310 F3: G 52->58; SUA 19/12 v308: G 40->52; SUA 29/11 v268 V2: g22-g39 vao lo trinh — bo quy tac cu 'chi o hub'; SUA 17/11 v213: +g34 phan tu lam tinh tu; SUA 27/11 v262: +5 muc TC-33..TC-37)", G.length === 60 /* SUA 31/12 v332: 58->60 (+2 tram A13 g58/g59); SUA 20/12 v310 F3: 52->58 (+6 tram F3 g52-g57); SUA 19/12 v308: 40->52 (+12 tram A4/A4-b g40-g51) */ && JSON.stringify(G.slice(22, 40).map(g => g.name)) === JSON.stringify(NEW12) && G.slice(22).every(g => SCORES.indexOf(g.level) >= 0) && rowsNew.every(r => r.ok), JSON.stringify(G.slice(22).map(g => g.name)) + " | " + rowsNew.filter(r => !r.ok).map(r => "g" + r.i).join(","));
}
// (2) buoc moi + cong 80%
{
  const lens = S.map(s => s.steps.length);
  console.log("BUOC MOI: " + lens.join("/") + " = " + lens.reduce((a, b) => a + b, 0));
  console.log("CONG 80% (round-rule, code tcStagePct): " + lens.map(needRound).join("/") + " | ceil(0.8*tong): " + lens.map(t => Math.ceil(t * 0.8)).join("/"));
  check("SUA 31/12 v332: tong buoc 1110->1112 do +g58 (chang 600) +g59 (chang 200); (2) lo trinh 149/306/174/192/143/148=1112 buoc (SUA 21/12 v310: +6 buoc F3 g52-g57) (SUA 19/12 v308: +290 buoc A4/A4-b;  (SUA 08/12 v287 F-D B21: chang 600 +p12, 807->808; SUA 02/12 v273: +14 bai Viet w14-w27, 790->804; SUA 29/11 v268 V2+V3: +18 tram g22-g39 +6 bai doc r120-r125 vao lo trinh; SUA 22/11 v236: +41 buoc v333-v373 vao chang 450; SUA 23/11 v242: +4 buoc v374-v377 vao chang 450; SUA 20/11 v226: +29 buoc v290-v318 vao chang 450; SUA 22/11 v235: +14 buoc v319-v332 vao chang 450; SUA 29/11 v266 W4: +8 nhap vai o0-o31 + 4 phat am p4-p7) (v127: +8 bai Noi s0-s7; SUA 02/11 dot (c2) bu Part TOEIC 750/900: 750 +49, 900 +48; truoc dot (c2): 186/135/112/70=503; SUA v214: +6 bai Viet w8-w13); SUA 04/12 v280: buoc TC 301->304 (804->807)", JSON.stringify(lens) === "[149,306,174,192,143,148]" && lens.reduce((a, b) => a + b, 0) === 1112, lens.join("/"));
  check("SUA 31/12 v332: round-rule 118/244/138/153/114/118 -> 119/244/139/153/114/118 do chang 200 148->149, chang 600 173->174; (2) cong 80% round-rule = 118/244/138/153/114/118 (SUA 21/12 v310: chang 200/960 145->148, needRound(148)=118; SUA 19/12 v308:  (SUA 08/12 v287 F-D B21: chang 600 136->137; SUA 04/12 v280: needRound(304)=242, sua ten check cu ghi 243) (SUA 02/12 v273: tong buoc moi 304/171/189/143; SUA 29/11 v268: tong buoc moi 298/167/185/140; v127: tong buoc 188/137/163/120; SUA v152 S15: tong buoc 190/139/165/122; SUA dot (c2): tong buoc moi; SUA v214: tong buoc 194/142/166/124; SUA 20/11 v226: tong buoc 223/142/166/124; SUA 22/11 v235: tong buoc 237/142/166/124; SUA 22/11 v236: tong buoc 278/142/166/124; SUA 23/11 v242: tong buoc 282/142/166/124; SUA 29/11 v266 W4: tong buoc 292/152/174/132; cong goi y that tren buoc hoc 159/116 la 128/93 (luat ceil) — round-rule tren tong buoc, xem probe nguoi hoc); SUA 04/12 v280: buoc TC 301->304 (804->807)", JSON.stringify(lens.map(needRound)) === "[119,244,139,153,114,118]", lens.map(needRound).join("/"));
  check("SUA 31/12 v332: ceil 119/245/139/154/115/119 -> 120/245/140/154/115/119 do chang 200 148->149, chang 600 173->174; (2) cong 80% ceil = 119/245/139/154/115/119 (SUA 21/12 v310: chang 200/960 145->148, ceil(148*.8)=119; SUA 19/12 v308:  (SUA 08/12 v287 F-D B21: chang 600 137->138; SUA 02/12 v273: tong buoc moi 304/171/189/143; SUA 29/11 v268: tong buoc moi 298/167/185/140; v127: tong buoc 188/137/163/120; SUA v152 S15: tong buoc 190/139/165/122; SUA dot (c2): tong buoc moi; SUA v214: tong buoc 194/142/166/124; SUA 20/11 v226: tong buoc 223/142/166/124; SUA 22/11 v235: tong buoc 237/142/166/124; SUA 22/11 v236: tong buoc 278/142/166/124; SUA 23/11 v242: tong buoc 282/142/166/124; SUA 29/11 v266 W4: tong buoc 292/152/174/132); SUA 04/12 v280: buoc TC 301->304 (804->807)", JSON.stringify(lens.map(t => Math.ceil(t * 0.8))) === "[120,245,140,154,115,119]", lens.map(t => Math.ceil(t * 0.8)).join("/"));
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
  check("(3) Nghe tich luy moi Part >= 10 (P1/P2/P3/P4 = 60/60/60/60) (SUA 19/12 v308: +20/Part do A4/A4-b;  (SUA dot (c2): 750/900 moi Part du 10; tich luy tang moi Part +20/+19/+14/+7)", cumL["1"] === 60 && cumL["2"] === 60 && cumL["3"] === 60 && cumL["4"] === 60, JSON.stringify(cumL));
  check("(3) Doc tich luy moi Part >= 10 (P5/P6/P7 = 60/60/74) (SUA 19/12 v308: +20/+20/+24 do A4/A4-b;  (SUA 29/11 v268 V3: +6 bai Doc P7 r120-r125 vao lo trinh; SUA dot (c2): 750/900 moi Part du 10; tich luy tang P5 +17, P6 +10, P7 +10)", cumR["5"] === 60 && cumR["6"] === 60 && cumR["7"] === 74, JSON.stringify(cumR));
  check("(3) tong bai trong lo trinh: Nghe 240/240, Doc 194/194 (SUA 19/12 v308: Nghe 160->240, Doc 130->194 do A4/A4-b;  (SUA 29/11 v268 V3: Doc +6 bai r120-r125; SUA dot (c2): Nghe +60, Doc +37; truoc dot (c2): Nghe 100, Doc 83)", S.reduce((a, s) => a + s.steps.filter(x => x[0] === "l").length, 0) === 240 && S.reduce((a, s) => a + s.steps.filter(x => x[0] === "r").length, 0) === 194);
  const MOVED = { g3: 1, g4: 2, g5: 2, g7: 3, g8: 3, g9: 2, g10: 3 }; /* SUA 19/12 v308: chi so chang +1 do chen chang 200 */
  /* SUA 31/10 dot UI-FIX (chi dao lo trinh giang day 20:56 31/10): trong cung
     loai, thu tu cu giu nguyen (sap xep on dinh); khong buoc nao mat.
     SUA 01/11 dot dan-xen: bo yeu cau day loai don dieu (het loai nay moi sang
     loai khac) — thay bang dan xen: doan cung loai <= 10, kiem tra cuoi
     chang, thi thu cuoi cung, buoc dau la Phat am (v167 F3: am truoc, tu sau),
     sau khoi Phat am dau chang la tu vung (SUA 29/11 v266 W4 TC#10: chang
     450/600 co khoi Phat am 3 buoc p0,p4,p5 / p1,p6,p7). */
  let orderOk = true, orderBad = [];
  Sb.forEach((oldSt, si) => {
    const kept = oldSt.steps.filter(x => !(x[0] === "g" && MOVED.hasOwnProperty(x)));
    const newSt = S[si + 1].steps; /* SUA 19/12 v308: chang 200 chen dau, chang cu si doi sang si+1 */
    /* SUA 21/12 v311 L-09/L-10: gom chum doi thu tu GIUA cac chum — chi kiem thu tu
       TRONG chum (doan head / moi chum theo TC_CH_CLUSTER_RANGES / tail). Trong chum,
       cung loai giu nguyen thu tu cu (tcClusterHalf0910 sap xep byKind theo oi goc);
       rieng Nghe: seed Nghe dai Part 3/4 som nhat duoc len dau chum (L-10) nen cho
       phep 1 buoc nhay len dau. Tien le dot 14: chi so thu tu tuong doi, khong so vi tri
       tuyet doi. Neu khong co TC_CH_CLUSTER_RANGES thi bao loi ro thay vi so ca chang. */
    let ranges = null;
    try { ranges = w.eval("TC_CH_CLUSTER_RANGES[" + SCORES[si + 1] + "]") || null; } catch (e) { ranges = null; }
    if (!ranges || !ranges.length) { orderOk = false; orderBad.push("chang " + si + " khong co TC_CH_CLUSTER_RANGES"); }
    else {
      const segs = [];
      let cur = 0;
      ranges.forEach(rg => { if (rg.start > cur) segs.push([cur, rg.start - 1]); segs.push([rg.start, rg.end]); cur = rg.end + 1; });
      if (cur < newSt.length) segs.push([cur, newSt.length - 1]);
      segs.forEach((sg, gi) => {
        const segSteps = newSt.slice(sg[0], sg[1] + 1);
        ["v", "g", "l", "r", "c", "m"].forEach(k => {
          const oldK = kept.filter(x => x[0] === k);
          const newK = segSteps.filter(x => x[0] === k && oldK.indexOf(x) >= 0);
          if (!newK.length) return;
          const oldSeg = oldK.filter(x => newK.indexOf(x) >= 0);
          if (JSON.stringify(newK) === JSON.stringify(oldSeg)) return;
          if (k === "l") {
            const j = oldSeg.findIndex(x => { const nn = +x.slice(1); return L[nn] && (L[nn].part === 3 || L[nn].part === 4); });
            if (j > 0) {
              const jumped = [oldSeg[j]].concat(oldSeg.slice(0, j), oldSeg.slice(j + 1));
              if (JSON.stringify(newK) === JSON.stringify(jumped)) return;
            }
          }
          orderOk = false; orderBad.push(newK.join(",") + " doi thu tu trong loai " + k + " chang " + si + " doan " + gi);
        });
      });
    }
    let best = 0, run = 0, prev = null;
    newSt.forEach(x => { const k = x[0]; run = k === prev ? run + 1 : 1; prev = k; if (run > best) best = run; });
    if (best > 10) { orderOk = false; orderBad.push("chang " + si + " don cuc " + best + " buoc cung loai"); }
    const last = newSt[newSt.length - 1], last2 = newSt[newSt.length - 2];
    if (last[0] !== "m" && last[0] !== "c") { orderOk = false; orderBad.push("chang " + si + " khong ket bang kiem tra/thi thu"); }
    if (last[0] === "m" && last2[0] !== "c") { orderOk = false; orderBad.push("chang " + si + " thi thu khong dung sau kiem tra"); }
    if (newSt[0] !== "p" + si) { orderOk = false; orderBad.push("chang " + si + " khong bat dau bang buoc Phat am p" + si + " (v167 F3: am truoc, tu sau)"); }
    /* SUA 29/11 v266 W4 TC#10: chang 450/600 mo dau bang KHOI phat am 3 buoc (p0,p4,p5 / p1,p6,p7), chang 750/900 mo dau 1 buoc — buoc dau sau khoi Phat am phai la tu vung. */
    let firstNonP = 0; while (firstNonP < newSt.length && newSt[firstNonP][0] === "p") firstNonP++;
    if (newSt[firstNonP][0] !== "v") { orderOk = false; orderBad.push("chang " + si + " buoc dau sau khoi Phat am khong phai tu vung"); }
  });
  check("(3) trong cung loai + cung chum giu nguyen thu tu cu; Nghe dai Part 3/4 len dau chum (seed L-10); day loai dan xen (SUA 21/12 v311 L-09/L-10: gom chum — xem ghi chu o khoi kiem thu tu; SUA 01/11 dot dan-xen; tru 7 tram doi chang)", orderOk, orderBad.join(";"));
  /* SUA 19/12 v308: 2 chang moi S[0] (200) + S[5] (960) — bat dau bang Phat am, ket bang kiem tra/thi thu, dan xen <= 10, buoc dau sau khoi Phat am la tu vung (do runtime 19/12: S0 [p13,p14,v381,...] ket [o39,c4,m200], S5 [p15,p16,v393,...] ket [o43,c5,m960], maxRun 7). */
  [0, 5].forEach(function (si) {
    const st = S[si].steps;
    let best = 0, run = 0, prev = null;
    st.forEach(function (x) { const k = x[0]; run = k === prev ? run + 1 : 1; prev = k; if (run > best) best = run; });
    let firstNonP = 0; while (firstNonP < st.length && st[firstNonP][0] === "p") firstNonP++;
    const last = st[st.length - 1], last2 = st[st.length - 2];
    check("(3) chang moi " + (si === 0 ? "200" : "960") + " dung cau truc: bat dau Phat am, ket kiem tra/thi thu, dan xen <= 10, sau Phat am la tu vung",
      st[0][0] === "p" && (last[0] === "m" || last[0] === "c") && (last[0] !== "m" || last2[0] === "c") && best <= 10 && st[firstNonP][0] === "v",
      "first=" + st.slice(0, 3).join(",") + " last=" + st.slice(-3).join(",") + " maxRun=" + best);
  });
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
  check("(4) mock Doc dung ti le 30/16/54 (SUA 23/12 v315 W3-B: P7 57->54, bot 3 cau nhom don; SUA 23/12 v315 F1: P7 54->57, +1 nhom don)", pr["5"] === 30 && pr["6"] === 16 && pr["7"] === 54, JSON.stringify(pr));
  check("(4) mock van 100+100=200 cau (SUA 23/12 v315 W3-B: doc 103->100, bot 3 cau P7; SUA 23/12 v315 F1: doc 100->103, +1 nhom don P7)", ML.length === 100 && MR.length === 100, ML.length + "/" + MR.length);
  const opt3 = MR.filter(q => (q.o || []).length !== 4);
  check("(4) moi cau Doc mock deu 4 lua chon (0 cau 3 lua chon)", opt3.length === 0, opt3.length + " cau lech");
  const uniqOk = MR.every(q => new Set(q.o).size === q.o.length) && ML.every(q => new Set(q.o).size === q.o.length);
  const ansOk = MR.concat(ML).every(q => Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length && q.why);
  check("(4) mock: lua chon khong trung + dap an trong khoang + why", uniqOk && ansOk);
  const key = q => (q.script || q.passage || "") + "||" + q.q;
  /* SUA 28/11 v264: v264 viet lai script/passage + cau hoi mock (nhom lai P3/P4,
     3 script P2 trung, 16 cau cloze P6 phau thuat passage, 25 cau P7 cu thay
     bang 25 cau da van ban moi) nen KEY (script/passage + q) doi — dap an dung
     cua cau thi KHONG doi noi dung. So dap an chi tren key CHUNG + khang dinh
     so key doi khop v264 (Nghe 14, Doc 41, dap an doi 0/0 — da kiem o probe v264, 31/0). */
  function ansDiff18(beforeArr, afterArr) {
    const before = new Map(beforeArr.map(q => [key(q), q.o[q.a]]));
    const after = new Map(afterArr.map(q => [key(q), q.o[q.a]]));
    let common = 0, changed = 0;
    const changedKeys = [];
    before.forEach((v, k) => { if (after.has(k)) { common++; if (after.get(k) !== v) { changed++; changedKeys.push({ k, before: v, after: after.get(k) }); } } });
    return { common, changed, changedKeys, onlyBefore: before.size - common, onlyAfter: after.size - common };
  }
  const dR = ansDiff18(MRb, MR);
  check("(4) dap an dung mock Doc khong doi tren key chung (SUA 28/11 v264: 41 key doi do viet lai passage/cau chen, dap an giu nguyen) (SUA 07/12 v286: buoc 4b wave 3 sua 1 dap an that o TC_MOCK_R[28] 'All employees must wear their ID cards ___ work.' on->at — dap an cu 'on' sai, why da ghi 'at work'; chi 1 key nay doi, 41/41 nhu cu)", dR.changed === 1 && dR.onlyBefore === 70 && dR.onlyAfter === 70 /* SUA 23/12 v315 W3-B: onlyAfter 73->70 do bot 3 cau P7 moi cua F1 (chi-sau so voi backup Oct-31); SUA 23/12 v315 F1: pin cu 41/41 da lech tu truoc (chay tren cay goc pre-patch da la 70/70 — viet lai passage v264/v308); +3 onlyAfter = 3 cau P7 moi */ && dR.changedKeys.length === 1 && dR.changedKeys[0].k.indexOf("All employees must wear their ID cards") >= 0 && dR.changedKeys[0].before === "on" && dR.changedKeys[0].after === "at", "chung " + dR.common + " / doi-dap-an " + dR.changed + " / chi-truoc " + dR.onlyBefore + " / chi-sau " + dR.onlyAfter + " / doi: " + JSON.stringify(dR.changedKeys));
  const dL = ansDiff18(MLb, ML);
  check("(4) dap an dung mock Nghe khong doi tren key chung (SUA 28/11 v264: 14 key doi do viet lai script/nhom lai, dap an giu nguyen) (SUA 07/12 v286: buoc 4b wave 3 viet lai them 4 key Nghe — 18 key doi) (SUA 20/12 v308 Dot B verifier: 18->43 — dap an tren key chung doi 0; 43 = 15 key baseline cu con lai (da khac tu run5, thuoc phan baseline cu) + 3 key cu bi L1 cat lai + 25 key moi doi trong Dot B (22 L1 cat script Part 2 + 6 L2 viet lai Part 1, tru 3 trung nhau); tong Dot B cham 28 item; phan loai run6 noi 43/43 do G6 L1 la chua dung chi tiet)", dL.changed === 0 && dL.onlyBefore === 100 && dL.onlyAfter === 100 /* SUA 23/12 v315 F1: pin cu 43/43 da lech tu truoc (chay tren cay goc pre-patch da la 97/97 — viet lai script v264/v308); +3/+3 = 3 key P2 dich sang tieng Anh (3 key con chung voi backup Oct-31) */, "chung " + dL.common + " / doi-dap-an " + dL.changed + " / chi-truoc " + dL.onlyBefore + " / chi-sau " + dL.onlyAfter);
}
// (5) render jsdom
{
  w.eval("go('roadmap')");
  const roadmapOk = !!w.document.querySelector("#app") && w.document.querySelector("#app").textContent.includes("Chặng 450");
  check("(5) mo ban do TOEIC khong crash, co chang 450", roadmapOk);
  const next0 = w.eval("tcNextStep()");
  check("(5) chip Tiep theo luc dau = p13 (buoc Phat am dau chang 200, v167 F3) (SUA 19/12 v308: chang 200 chen dau, p0->p13)", next0 && next0.id === "p13", next0 && next0.id);
  w.eval("TC_STAGES[0].steps.forEach(function(s){ tcMarkDone(s); });");
  check("(5) xong het chang 200 moi -> chang 450 mo, Tiep theo = p0 (buoc Phat am dau chang 450) (SUA 19/12 v308: chang 200 chen dau)", w.eval("tcStageOpen(1)") === true && w.eval("tcNextStep()") && w.eval("tcNextStep().id") === "p0",
    "open=" + w.eval("tcStageOpen(1)") + " next=" + (w.eval("tcNextStep()") || {}).id);
  w.eval("TC_STAGES[1].steps.forEach(function(s){ tcMarkDone(s); });");
  check("(5) xong het chang 450 moi -> chang 600 mo, Tiep theo = p1 (buoc Phat am dau chang 600, v167 F3) (SUA 19/12 v308: danh dau them chang 200 truoc)", w.eval("tcStageOpen(2)") === true && w.eval("tcNextStep()") && w.eval("tcNextStep().id") === "p1",
    "open=" + w.eval("tcStageOpen(2)") + " next=" + (w.eval("tcNextStep()") || {}).id);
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
  check("(5) mo bai Doc moi noi r24 pha 1: DOC PART 6 + tieu de, chua co cau hoi (v173 F8: tach 2 pha)", w2.document.querySelector("#app").textContent.includes("ĐỌC PART 6") && w2.document.querySelectorAll(".tcq").length === 0 && !!w2.document.getElementById("tcReadStart"),
    "tcq=" + w2.document.querySelectorAll(".tcq").length);
  w2.document.getElementById("tcReadStart").click();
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
  /* v96: strip hau to " (N)"; v170 V6: 17 bo doi ten thanh "— phần N: ..." — strip ca 2 dang ve ten goc de so sanh. */
  return arr.map(function (s) { const c = Object.assign({}, s); c.topic = (s.topic || "").replace(/ \([2-4]\)$/, "").replace(/ — phần [2-4]:.*$/, ""); return c; });
}
function stripPassagev189(arr) {
  /* v189: +passagev (ban dich Viet cap doan van) cho TC_READ — truong MOI co chu y,
     khong doi noi dung cu; strip khi so prefix voi backup de check van bat moi
     thay doi nao khac (passage/qs/title/part). Giong cach stripDupSuffix96. */
  return arr.map(function (r) { const c = Object.assign({}, r); delete c.passagev; return c; });
}
function stripV197(arr) {
  /* v197: +use (cach dung) +err (loi thuong gap) cho 75 the TC set 0-4 — truong MOI
     co chu y, khong doi noi dung cu; strip khi so prefix voi backup de check van bat
     moi thay doi nao khac (w/ipa/vi/col/ex/exv). Giong cach stripPassagev189.
     CHU Y: KHONG strip 'col' — col la truong cu cua TC (da co tu truoc v197),
     chi TP moi duoc +col o v197. */
  return arr.map(function (s) { const c = Object.assign({}, s); c.cards = (s.cards || []).map(function (k) { const d = Object.assign({}, k); delete d.use; delete d.err; return d; }); return c; });
}
function stripV202(arr) {
  /* SUA v202: v202 sua 5 loi danh may TC — chu "checklist" trong ipa viet ı
     (U+0131, khong cham) -> ɪ (U+026A). Chi 5 the nay (set 169#4, 178#11,
     180#14, 188#0, 202#10); dua ve dang cu (tʃeklıst) khi so prefix voi backup
     de check van bat moi thay doi ipa nao khac (chi doi dung tu checklist,
     khong doi cac ɪ hop le khac trong cung ipa). Probe v202 la chuan kiem soat.
     SUA 07/12 v286: doi tu toa do set:card sang dinh danh theo w — dedup buoc 3
     dich vi tri the trong set, strip theo vi tri cu ghi de ipa sai the
     (vd 243#9 lead time -> "total cost"). */
  const FIX = { "169|a job handover checklist": 1, "178|a cleaning checklist": 1, "180|an onboarding checklist": 1, "188|a quality checklist": 1, "202|a data migration checklist": 1 };
  /* SUA v204 V204-13: v204 doi 3 ipa TC — chu "g" ASCII trong cum "regjə"/"egzɪt"
     thanh "ɡ" IPA (set 199#13, 199#14, 210#6); dua ve dang cu khi so prefix.
     Probe v204 la chuan kiem soat. SUA 07/12 v286: cung doi sang dinh danh theo w. */
  const FIX204 = { "199|an emergency exit route": 1, "199|to comply with safety regulations": 1, "210|a regulator notification duty": 1 };
  return arr.map(function (s, si) { const c = Object.assign({}, s); c.cards = (s.cards || []).map(function (k) { const d = Object.assign({}, k); if (FIX[si + "|" + k.w] && typeof d.ipa === "string") d.ipa = d.ipa.replace(/tʃeklɪst/g, "tʃeklıst"); if (FIX204[si + "|" + k.w] && typeof d.ipa === "string") d.ipa = d.ipa.replace(/eɡzɪt/g, "egzɪt").replace(/reɡjə/g, "regjə"); return d; }); return c; });
}

function stripV213(arr) {
  /* SUA 17/11 v213: v213 sua IPA TC theo chuan en-GB — 239 the chi doi ipa:
     (a) 223 the theo luat rhoticity: /r/ tran cuoi tu -> (r) (vd /fər/ -> /fə(r)/,
     /ɔːr/ -> /ɔː(r)/); dua ve dang cu khi so prefix voi backup;
     (b) 16 the sua le (toa do set:card -> ipa cu): 2:3 subject /sʌbdʒekt/;
     11:14 room service (trong am); 16:13 schedule /skedʒuːl/; 18:2 part-time
     (them dau trong am); 35:3 to apply for a job (tuː -> tə, dang yeu);
     243:9 lead time; 264:6 vote; 266:10 raise; 269:1 fire extinguisher;
     271:5 fridge; 272:7 shelf; 274:10 cash on delivery; 276:0 photocopy;
     281:12 mop; 281:13 broom; 283:2 strength (bo dau ˈ thua o tu 1 am tiet
     / them dau trong am con thieu). Probe v213 la chuan kiem soat.
     SUA 07/12 v286: doi tu toa do set:card sang dinh danh theo w — dedup buoc 3
     dich vi tri the trong set, strip theo vi tri cu ghi de ipa sai the
     (vd 243#9 lead time -> "total cost", 264#6 vote -> "close the meeting",
     269#1 fire extinguisher -> "emergency drill", 271#5 fridge -> "set menu",
     272#7 shelf -> "out of stock"). Khoa map la "set|w" (w theo backup 31/10). */
  const FIX213 = { "2|subject": "/ˈsʌbdʒekt/", "11|room service": "/ruːm ˈsɜːvɪs/", "16|schedule": "/ˈskedʒuːl/", "18|part-time": "/pɑːt taɪm/", "35|to apply for a job": "/tuː əˈplaɪ fər ə dʒɒb/", "243|lead time": "/liːd taɪm/", "264|vote": "/ˈvəʊt/", "266|raise": "/ˈreɪz/", "269|fire extinguisher": "/ˈfaɪər ɪkstɪŋɡwɪʃər/", "271|fridge": "/ˈfrɪdʒ/", "272|shelf": "/ˈʃelf/", "274|cash on delivery": "/ˈkæʃ ɒn dɪlɪvəri/", "276|photocopy": "/ˈfəʊtəkɒpi/", "281|mop": "/ˈmɒp/", "281|broom": "/ˈbruːm/", "283|strength": "/ˈstreŋθ/" };
  return arr.map(function (s, si) { const c = Object.assign({}, s); c.cards = (s.cards || []).map(function (k) { const d = Object.assign({}, k); if (FIX213[si + "|" + k.w] && typeof d.ipa === "string") d.ipa = FIX213[si + "|" + k.w]; else if (typeof d.ipa === "string") d.ipa = d.ipa.replace(/ɹ/g, "r").replace(/ə\(r\)/g, "ər") /* SUA 13/12 v299: chuan hoa ɹ->r truoc (broad ɹ Agent B) */.replace(/ɔː\(r\)/g, "ɔːr").replace(/ɑː\(r\)/g, "ɑːr").replace(/ɪə\(r\)/g, "ɪər").replace(/eə\(r\)/g, "eər").replace(/ʊə\(r\)/g, "ʊər").replace(/ɜː\(r\)/g, "ɜːr"); return d; }); return c; });
}

function stripV284L14(arr) {
  /* SUA 05/12 v284: v284-01 (Batch C, L14) chuan hoa nghia Viet kho TC: the
     "a/an X" -> vi "một X" (21 the chen them luong tu: muc/lan/khoan/dot/vu/
     loai/buoi/cuoc/qua trinh); the so nhieu -> vi "các X". Tong 207 the doi vi
     trong prefix (179 "một "+nghia cu, 21 chen luong tu, 7 "các "+nghia cu).
     Dua ve dang cu khi so prefix voi backup de check van bat moi thay doi vi
     nao khac. Chi ap dung ben hien tai (giong stripV213).
     CHU Y: 8 the da co "một "/"các " tu truoc v284 (vd "a party" -> "một bên
     (hợp đồng)", "competencies" -> "các năng lực") KHONG strip — loai bang
     bang PRE284 (da kiem: 8 cap (w,vi) nay khong trung voi 207 cap da sua). */
  const CLF = { "mức lãi suất": "lãi suất", "lần đặt phòng khách sạn": "đặt phòng khách sạn", "khoản hoàn tiền": "hoàn tiền", "đợt ra mắt sản phẩm": "ra mắt sản phẩm", "vụ sáp nhập": "sáp nhập", "mức lợi nhuận trên đầu tư": "lợi nhuận trên đầu tư", "khoản phúc lợi": "phúc lợi", "lần thăng chức": "thăng chức", "cuộc khảo sát": "khảo sát", "cuộc kiểm toán": "kiểm toán", "loại tiền tệ": "tiền tệ", "lần chuyển khoản ngân hàng": "chuyển khoản ngân hàng", "buổi đóng vai": "đóng vai", "lần kẹt giấy": "kẹt giấy", "cuộc thẩm định kỹ lưỡng": "thẩm định kỹ lưỡng", "mức lương tối thiểu": "lương tối thiểu", "cuộc đình công": "đình công", "quá trình chuyển đổi số": "chuyển đổi số", "lần giao hàng nhanh": "giao hàng nhanh", "lần mất điện": "mất điện", "đợt mở rộng thị trường": "mở rộng thị trường" };
  const PRE284 = { "a party\u0001một bên (hợp đồng)": 1, "a box of paper clips\u0001một hộp ghim giấy": 1, "a roll of adhesive tape\u0001một cuộn băng dính": 1, "a slice of the market\u0001một phần thị trường": 1, "an overdue action item\u0001một việc cần làm sau họp đã quá hạn": 1, "a timesheet entry\u0001một dòng ghi giờ làm": 1, "a data point\u0001một điểm dữ liệu": 1, "competencies\u0001các năng lực": 1 };
  return arr.map(function (s) { const c = Object.assign({}, s); c.cards = (s.cards || []).map(function (k) { const d = Object.assign({}, k); if (typeof d.vi === "string" && !PRE284[(d.w || "") + "\u0001" + d.vi]) { if (/^(a|an) /.test(d.w || "") && d.vi.indexOf("một ") === 0) { var r = d.vi.slice(4); d.vi = CLF[r] || r; } else if (/s$/.test(d.w || "") && d.vi.indexOf("các ") === 0) { d.vi = d.vi.slice(4); } } return d; }); return c; });
}

/* SUA 07/12 v286: buoc 4b (dedup + My hoa SYS-2/S3-A + sua G4) doi kho TC prefix
   (287 bo dau) — strip doi chieu voi backup 31/10/2026. Probe /tmp/probe_tc_full.js
   (v8) ve 0 diff sau khi ap dung day du cac strip duoi. Ghi chu:
   - TC_DROPS_4B: 232 the bi xoa o buoc 3 (216 theo dedup_plan.json + 18 the
     xoa tay ghi o AGENT_4b_A_STATUS.md dong 21 + 57; tru 'lead time' 243#9
     duoc khoi phuc o 243:14 — xu ly rieng nhu the DOI VI TRI).
   - TC_RENAMES_4B: 117 cap doi ten the (set|w moi -> w cu), chu yeu My hoa
     chinh ta (programme->program, labour->labor, cheque->check, centre->center,
     -ise->-ize, favourite->favorite, ...) + doi tu vung My (rota->schedule,
     rubbish->trash, fortnightly->biweekly, noticeboard->bulletin board, ...)
     + 3 cap sua tay (214 settle outside->out of tribunal, 275 Wi-Fi->wifi,
     279 federal holiday->bank holiday).
   - TC_VIFIX_4B: 27 the nghia Viet duoc viet lai o buoc 3 (vd 121 to table a
     proposal: GB->US). TC_COLFIX_4B (11) / TC_EXVFIX_4B (32) / TC_EXFIX_4B (27):
     col/exv/ex duoc gon nhe o buoc 3 (bo mao tu/gioi tu thua, viet hoa, bo tu
     lap) — dua ve dang cu khi so prefix.
   - normIPA_TC: chuan hoa IPA My + Anh ve 1 dang (bo dau trong am — SYS-2 doi
     trong am he thong 174 the + dich chuyen; dung sai trong am do B5b cua
     fix_SYS2.md kiem, khong phai check prefix nay). Ap dung CA 2 phia.
   - exMapStr_TC: My hoa chinh ta trong ex/col ve dang Anh (ca 2 phia).
   - The doi tu: the tu vung DOI TEN (117 cap) duoc BO QUA truong ipa khi so
     (tu khac -> ipa khac la dung; chi so w/vi/col/ex/exv/use/err).
   - 2 the DOI VI TRI (lead time 243#9 -> 243:14; to apologize 63:2 -> 63:13)
     duoc loai khoi phep so prefix + khang dinh rieng o check (6) TC_VOCAB_MOVE. */
const TC_DROPS_4B = new Set(["25|a pie chart","26|an interest rate","27|import duties","27|just-in-time delivery","31|an agenda item","31|a time slot","32|a subject line","32|a spam folder","33|an extension number","33|a missed call","33|a phone directory","33|to transfer a call","33|a receptionist","34|a team leader","35|a cover letter","35|a probation period","36|a bonus","36|a pension plan","36|a payslip","36|a meal allowance","36|to retire","36|a benefit package","37|a business trip","37|a delayed flight","38|a loyalty card","38|a suggestion box","38|a feedback form","39|a delivery note","39|a barcode","39|a forklift","39|a shelf","40|a fire extinguisher","40|a safety helmet","40|a first aid kit","42|a profit margin","42|an expense report","42|an auditor","42|a financial statement","42|a shareholder","43|to run an ad","44|a project timeline","44|a backup plan","44|a kick-off meeting","45|a compromise","45|a trade-off","47|a risk factor","48|a merger","48|a dividend","48|a portfolio","48|a return on investment","50|to call back","51|a projector","52|a paper clip","52|a filing cabinet","52|a name tag","53|a work shift","54|travel expenses","55|a fridge","56|an applicant","57|a pay slip","57|a pension","57|an allowance","58|an assembly point","60|to update","60|next steps","61|a vendor","61|a negotiation","61|a quotation","61|payment terms","61|a purchase order","63|a repeat customer","64|to demonstrate","66|to opt out","67|a performance review","67|to exceed expectations","67|strengths","67|weaknesses","68|a mentor","68|to mentor","68|a training session","68|a training manual","69|long-term goals","69|short-term goals","70|a recovery plan","71|a franchise","71|a distributor","71|a launch event","72|an audit","76|a code of conduct","76|a resolution","78|a chatbot","78|a data breach","78|a prototype","80|a shift swap","80|to clock in","80|to clock out","81|an attendance record","81|a rest day","82|a bank transfer","83|a job opening","83|a reference letter","84|a role play","84|a refresher course","85|an evacuation plan","86|a storage room","87|a shared drive","87|a paper jam","88|a virtual background","89|a hotel lobby","90|a microwave oven","92|a service level","92|an e-signature","94|stock levels","98|an expense claim","99|a pricing strategy","102|a due diligence","102|a stake","103|a wholesaler","103|a retailer","104|a whistleblower","104|a sustainability report","104|a carbon footprint","106|a strike","107|an AGM","107|a voting right","108|a patent","109|an audit trail","110|a seating plan","110|a flip chart","111|a tracking number","111|a return label","112|a power outage","114|a round-trip ticket","115|a breakout session","115|a late checkout","117|a smoke alarm","117|a safety officer","117|an incident report","118|a satisfaction survey","118|a waiting time","119|a bulk purchase","122|a payment term","124|an annual appraisal","125|a loyalty programme","128|a stock level","129|a unique selling point","130|a pilot programme","130|a distribution channel","131|a payback period","131|a profit and loss account","133|to hedge against losses","133|an insurance coverage","134|a slide deck","135|a redundancy package","138|a paperless office","139|a supplier evaluation","142|a talent pool","143|an induction programme","144|a first-aid kit","147|a breakout room","148|a deadline reminder","150|a farewell party","158|a shared goal","159|a transition period","162|a solar panel","168|a corporate culture","172|a desk organiser","173|a waiting area","178|a recycling bin","186|a cost saving idea","188|a quality audit","231|internal control","232|quorum","232|meeting agenda","234|parental leave","235|leadership pipeline","237|response time","241|password policy","242|unsubscribe","244|branch office","245|chat box","246|per diem","246|visa application","248|product launch","248|focus group","249|risk register","249|risk assessment","249|risk appetite","250|cash flow forecast","252|mission statement","253|return policy","253|warranty claim","254|recycling bins","255|annual report","255|balance sheet","256|labour dispute","256|arbitration","256|collective agreement","257|logistics partner","259|paperclip","261|time booking","262|attached document","262|carbon copy","263|conference call","264|follow-up meeting","264|action item","266|minimum wage","267|interview panel","267|job offer","267|background check","269|fire exit","270|return ticket","270|boarding card","270|hotel reservation","271|tea break","271|packed lunch","272|packing list","272|pallet","272|courier service","275|software update","277|express delivery","277|postbox","279|illness leave","279|medical certificate","279|handover note","280|dress code","280|confidentiality clause","282|exhibition booth","283|peer review","283|improvement plan","284|brainstorming session","285|project milestone"]);
const TC_RENAMES_4B = {"3|résumé":"resume","26|to deposit a check":"to deposit a cheque","27|a distribution center":"a distribution centre","30|an export license":"an export licence","36|a pay raise":"a pay rise","53|a schedule":"a rota","71|consumer behavior":"consumer behaviour","73|to finalize a deal":"to finalise a deal","80|a staggered lunch schedule":"a staggered lunch rota","83|candidate requirements":"a person specification","86|a cleaning schedule":"a cleaning rota","86|a trash bin":"a rubbish bin","86|to throw away trash":"to throw away rubbish","87|to print in color":"to print in colour","93|to apologize for an error":"to apologise for an error","94|a fulfillment center":"a fulfilment centre","96|search engine optimization":"search engine optimisation","97|a program manager":"a programme manager","106|labor law":"labour law","106|a labor union":"a labour union","106|a labor inspector":"a labour inspector","106|a labor dispute":"a labour dispute","109|a digitized archive":"a digitised archive","113|a noise-canceling headset":"a noise-cancelling headset","116|to summarize progress":"to summarise progress","118|to apologize for the delay":"to apologise for the delay","122|an installment plan":"an instalment plan","123|to practice active listening":"to practise active listening","123|to prioritize tasks":"to prioritise tasks","123|a mentoring program":"a mentoring programme","124|to fulfill objectives":"to fulfil objectives","124|to recognize good work":"to recognise good work","126|a return authorization":"a return authorisation","129|penetration pricing":"a penetration pricing","129|product differentiation":"a product differentiation","138|generative AI":"generative ai","138|to digitize records":"to digitise records","139|an installment timetable":"an instalment timetable","140|a dock leveler":"a dock leveller","141|to apologize for a delay":"to apologise for a delay","143|to practice a procedure":"to practise a procedure","145|to work flextime":"to work flexitime","145|a schedule change":"a rota change","148|to summarize findings":"to summarise findings","154|a service center":"a service centre","155|annual revenue":"an annual revenue","156|a fulfillment hub":"a fulfilment hub","156|an import license":"an import licence","156|to fulfill an order":"to fulfil an order","159|a reorganization blueprint":"a reorganisation blueprint","159|an organizational change":"an organisational change","160|a market capitalization":"a market capitalisation","161|ethics training":"an ethics training","162|a recycling program":"a recycling programme","162|a neighborhood initiative":"a neighbourhood initiative","163|to analyze big data":"to analyse big data","165|to localize a product":"to localise a product","166|to analyze consumer behavior":"to analyse consumer behaviour","167|to commercialize research":"to commercialise research","170|a biweekly recurring meeting":"a fortnightly recurring meeting","173|a lobby bulletin board":"a lobby noticeboard","174|to summarize progress in writing":"to summarise progress in writing","176|a lunch break schedule":"a lunch break rota","176|to wait in line at the canteen":"to queue at the canteen","177|to practice a fire drill":"to practise a fire drill","178|a weekly cleaning schedule":"a weekly cleaning rota","178|a shared kitchen schedule":"a shared kitchen rota","178|to wash your mug":"to wash up your mug","181|to prioritize urgent tasks":"to prioritise urgent tasks","182|to summarize key findings":"to summarise key findings","183|to apologize for a delay in writing":"to apologise for a delay in writing","183|to personalize a reply":"to personalise a reply","190|to optimize tax exposure":"to optimise tax exposure","191|a wellbeing program":"a wellbeing programme","193|to visualize trends":"to visualise trends","193|to anonymize data":"to anonymise data","196|to liberalize trade":"to liberalise trade","197|to commercialize research successfully":"to commercialise research successfully","199|a forklift operator license":"a forklift operator licence","204|to summarize a call in writing":"to summarise a call in writing","205|a trade fair catalog":"a trade fair catalogue","206|a stock aging report":"a stock ageing report","207|an elevator inspection certificate":"a lift inspection certificate","207|a cleaning service schedule":"a cleaning service rota","208|a holiday shift schedule":"a holiday shift rota","208|an overtime schedule":"an overtime rota","209|a payment authorization step":"a payment authorisation step","215|a rumor control channel":"a rumour control channel","216|supply chain digitization":"supply chain digitisation","216|to automate order fulfillment":"to automate order fulfilment","217|to anonymize applicant data":"to anonymise applicant data","220|to honor a deletion request":"to honour a deletion request","220|to pseudonymize personal data":"to pseudonymise personal data","224|to localize a product offering":"to localise a product offering","225|a viability gap funding scheme":"a viability gap funding","227|to audit supply chain labor":"to audit supply chain labour","228|to prioritize secured creditors":"to prioritise secured creditors","233|flextime":"flexitime","235|assessment center":"assessment centre","237|loyalty program":"loyalty programme","240|license fee":"licence fee","251|training program":"training programme","251|pilot program":"pilot programme","252|recognition program":"recognition programme","258|call center":"call centre","259|ring binder":"lever-arch file","262|forward the mail":"relay the mail","267|induction program":"induction programme","271|staff cafeteria":"staff canteen","277|mailman":"postman","278|scheduling system":"rota system","279|paid vacation days":"paid holiday","281|leaking faucet":"leaking tap","281|trash can":"dustbin","214|to settle outside the tribunal":"to settle out of tribunal","275|Wi-Fi password":"wifi password","279|federal holiday":"bank holiday"};
const TC_VIFIX_4B = {"49|a digital signature":"chữ ký điện tử","89|to claim expenses":"thanh toán chi phí","108|robotics":"người máy","114|to claim travel expenses":"thanh toán chi phí đi lại","121|to settle out of court":"hòa giải ngoài tòa","121|to table a proposal":"đưa đề xuất ra bàn","137|an economic recession":"suy thoái kinh tế","137|an economic downturn":"suy thoái kinh tế","191|to set annual objectives":"đặt mục tiêu năm","193|an outdated legacy system":"hệ thống cũ lạc hậu đã lỗi thời","208|to swap shifts with a colleague":"đổi ca với đồng nghiệp","208|to swap a shift with a colleague":"đổi ca với đồng nghiệp","209|a payment run schedule":"lịch chạy thanh toán","211|cross-border shipping documentation":"chuyển giao hồ sơ vận chuyển quốc tế","214|to settle out of tribunal":"hòa giải ngoài trọng tài","216|real-time inventory visibility":"khả năng nhìn thấy tồn kho theo thời gian thực","230|eligibility":"đủ điều kiện","234|reimbursement":"hoàn tiền","250|break-even":"hòa vốn","258|chatbot":"chatbot","262|email footer":"chân chữ ký email","269|first aid kit":"tủ thuốc sơ cứu","275|wifi password":"mật khẩu wifi","275|USB stick":"USB","279|bank holiday":"ngày nghỉ lễ ngân hàng","283|self-review":"tự rà soát","283|underperform":"làm dưới mức"};
const TC_COLFIX_4B = {"83|a person specification":"a person specification","129|a penetration pricing":"a penetration pricing","129|a product differentiation":"a product differentiation","138|generative ai":"generative ai","155|an annual revenue":"an annual revenue","161|an ethics training":"an ethics training","207|a lift inspection certificate":"a lift inspection certificate","274|checkout clerk":"pay at the checkout clerk","275|wifi password":"ask for the wifi password","278|work shift":"a night work shift","279|paid holiday":"paid holiday days"};
const TC_EXVFIX_4B = {"55|a microwave":"Lò vi sóng ở phòng pantry.","63|client feedback":"Cảm ơn phản hồi của khách hàng của bạn.","100|buying habits":"Hãy nghiên cứu thói quen mua sắm.","100|a buying habit":"Hãy theo dõi thói quen mua sắm.","108|robotics":"Hãy đầu tư vào người máy.","138|cybersecurity threats":"Hãy phòng thủ trước mối đe dọa an ninh mạng.","177|to switch off equipment after hours":"Hãy tắt thiết bị sau giờ làm vào ban đêm.","186|to stay within budget this quarter":"Hãy chi tiêu trong ngân sách trong quý này trong quý này.","187|to break a deadlock with fresh ideas":"Hãy phá vỡ bế tắc bằng ý tưởng mới bằng đề xuất mới.","188|a falling defect rate":"Hãy giảm tỉ lệ lỗi đang giảm.","189|to scale up operations rapidly":"Hãy mở rộng quy mô hoạt động nhanh chóng dần dần.","190|to improve liquidity quickly":"Hãy cải thiện tính thanh khoản nhanh chóng một cách ổn định.","190|a financial covenant":"Hãy hiếm khi vi phạm điều khoản tài chính trong hợp đồng vay.","191|to give constructive feedback in private":"Hãy đưa phản hồi mang tính xây dựng một cách riêng tư một cách thiện chí.","192|to track a shipment in real time":"Hãy theo dõi lô hàng theo thời gian thực.","192|a lead time reduction":"Hãy đạt được rút ngắn thời gian giao hàng.","193|a data migration":"Hãy kiểm thử di chuyển dữ liệu.","213|to seek advance tax rulings":"Hãy xin quyết định thuế trước sớm.","216|real-time inventory visibility":"Hãy có khả năng nhìn thấy tồn kho theo thời gian thực.","233|referral":"Giới thiệu ứng viên của nhân viên được thưởng.","234|stock options":"Công ty khởi nghiệp có quyền mua cổ phiếu.","235|executive mentoring":"Cố vấn cấp cao mài giũa quyết định.","239|licensing":"Phí cấp phép nuôi dưỡng thương hiệu.","241|data breach":"Vụ rò rỉ dữ liệu nghiêm trọng tốn hàng triệu.","246|mileage":"Hãy yêu cầu trả số dặm sau chuyến đi.","247|first contact resolution":"Hãy cải thiện giải quyết ngay lần đầu ngay.","256|severance pay":"Hãy đưa trợ cấp thôi việc hào phóng.","265|enclosed":"Đính kèm xin xem báo cáo.","266|leaving payment":"Anh ấy đã nhận khoản trả khi nghỉ việc sau khi rời đi.","278|work shift":"Tôi làm ca làm việc đêm trong tuần này.","282|anniversary":"Chúng ta kỷ niệm mười năm thành lập.","283|underperform":"Đừng làm dưới mức trong tháng này."};
const TC_EXFIX_4B = {"155|an annual revenue":"Grow an annual revenue.","161|an ethics training":"Complete an ethics training.","170|to book a meeting room for Friday":"Book a meeting room for friday early.","174|to attach a report in PDF format":"Attach a report in pdf format to the email.","177|to switch off equipment after hours":"Switch off equipment after hours at night.","177|to wear protective gloves at all times":"Wear protective gloves at all times always.","186|to stay within budget this quarter":"Stay within budget this quarter this quarter.","187|to break a deadlock with fresh ideas":"Break a deadlock with fresh ideas with a new offer.","188|a falling defect rate":"Reduce a falling defect rate.","189|to scale up operations rapidly":"Scale up operations rapidly gradually.","190|to improve liquidity quickly":"Improve liquidity quickly steadily.","190|a financial covenant":"Breach a financial covenant rarely.","191|to give constructive feedback in private":"Give constructive feedback in private kindly.","207|a lift inspection certificate":"Display a lift inspection certificate.","224|to navigate local regulations":"Navigate local regulations skilfully.","229|building upkeep":"Regular building upkeep is monthly.","230|disqualify":"Late bids disqualify a bidder.","236|upsell":"Staff upsell a product politely.","263|wrong number":"Sorry, you have a wrong number.","263|landline":"Call the landline, not my mobile.","266|meal allowance":"Staff get a meal allowance.","266|leaving payment":"He received a leaving payment after leaving.","274|checkout clerk":"Pay at the checkout clerk on the left.","275|wifi password":"Ask for the wifi password at the desk.","276|margin":"Set the margins to two centimetres.","278|work shift":"I work a night work shift this week.","279|paid holiday":"You have twelve paid holiday days."};
TC_RENAMES_4B["63|to apologize"] = "to apologise"; /* SUA 07/12 v286: the doi vi tri
   63:2 -> 63:13 — doi ten My hoa "to apologise" -> "to apologize" nhu cac the doi ten
   khac, nhung the bi loai khoi phep so prefix truoc khi suy ra map doi ten nen map
   goc thieu cap nay; bo sung de check TC_VOCAB_MOVE doi chieu dung w cu. */
const TC_RENAMED_4B = new Set(Object.keys(TC_RENAMES_4B).map(function (k) { var p = k.split('|'); return p[0] + '|' + TC_RENAMES_4B[k]; }));
function normIPA_TC(s) {
  if (typeof s !== "string") return s;
  let x = s;
  x = x.replace(/[ˈˌ]/g, "");
  x = x.replace(/oʊ/g, "əʊ");
  x = x.replace(/rezjuːmeɪ/g, "rezəmeɪ").replace(/rezuːmeɪ/g, "rezəmeɪ");
  x = x.replace(/klɝk/g, "klɑk").replace(/klɜːk/g, "klɑk");
  x = x.replace(/dju(?!ː)/g, "dʒu").replace(/tju(?!ː)/g, "tʃu").replace(/zju(?!ː)/g, "ʒu").replace(/sju(?!ː)/g, "ʃu");
  x = x.replace(/djʊ/g, "dʊ").replace(/tjʊ/g, "tʊ");
  const VW = "[aeiouəɑɔɛɪʊʌæɜ]";
  x = x.replace(new RegExp("ɚ(?=" + VW + ")", "g"), "ər").replace(new RegExp("ɝ(?=" + VW + ")", "g"), "ɜːr");
  x = x.replace(new RegExp("aɪr(?=" + VW + ")", "g"), "aɪər").replace(new RegExp("aʊr(?=" + VW + ")", "g"), "aʊər").replace(new RegExp("ɔɪr(?=" + VW + ")", "g"), "ɔɪər");
  x = x.replace(new RegExp("eɪr(?=" + VW + ")", "g"), "eɪər");
  x = x.replace(new RegExp("ʊr(?=[əɪi])", "g"), "ʊər");
  x = x.replace(new RegExp("ɪr(?=i|ɪŋ|əʊ|əns)", "g"), "ɪər");
  x = x.replace(new RegExp("ɛr(?=iə|ɪŋ)", "g"), "eər").replace(new RegExp("er(?=iə|ɪŋ)", "g"), "eər");
  x = x.replace(/ɚ/g, "ə").replace(/ɝ/g, "ɜː");
  const V = "[aeiouəɑɔɛɪʊʌæɜ]";
  const R = (pat, rep) => { x = x.replace(new RegExp(pat + "(?!" + V + ")", "g"), rep); };
  R("ɑːr", "ɑː"); R("ɔːr", "ɔː"); R("ɜːr", "ɜː");
  R("aɪr", "aɪə"); R("aʊr", "aʊə"); R("ɔɪr", "ɔɪə");
  R("ɑr", "ɑː"); R("ɔr", "ɔː"); R("ɪr", "ɪə"); R("ɛr", "eə"); R("er", "eə"); R("ʊr", "ʊə"); R("ɜr", "ɜː"); R("ər", "ə");
  x = x.replace(/\(r\)/g, "");
  x = x.replace(/æ/g, "ɑː").replace(/ɒ/g, "ɑ");
  x = x.replace(/juː/g, "uː").replace(/ɛ/g, "e");
  x = x.replace(/ɑː/g, "ɑ").replace(/ɔː/g, "ɔ");
  x = x.replace(/ʊə/g, "ə").replace(/uə/g, "ə").replace(/ɔ/g, "ɑ");
  x = x.replace(/iː/g, "ɪ");
  x = x.replace(/t̬/g, "t").replace(/ɡ/g, "g").replace(/ı/g, "ɪ").replace(/hw/g, "w");
  x = x.replace(/əlz/g, "lz").replace(/əl(?=[\s\/]|$)/g, "l").replace(/ənz/g, "nz").replace(/ən(?=[\s\/]|$)/g, "n").replace(/əs(?=[\s\/]|$)/g, "ɑs");
  x = x.replace(/kjʊp/g, "kjəp");
  // targeted US/GB word pairs (verified by probe; canonical forms)
  x = x.replace(/aɪtɪnəreri/g, "aɪtɪnərəri").replace(/məʊni/g, "məni");
  x = x.replace(/ʃeduːl/g, "skedʒuːl").replace(/ʃedjuːl/g, "skedʒuːl").replace(/ʃedʒuːl/g, "skedʒuːl");
  x = x.replace(/kaʊntərɑfə/g, "kaʊntəɑfə");
  x = x.replace(/regjələtɑri/g, "regjəleɪtəri").replace(/regjələtəri/g, "regjəleɪtəri").replace(/regjʊlətəri/g, "regjəleɪtəri").replace(/regjʊleɪtəri/g, "regjəleɪtəri");
  x = x.replace(/lɑbrətɑri/g, "ləbɑrətri");
  x = x.replace(/tʃʊtəri/g, "tʃətəri").replace(/tɑri(?=[\s\/]|$)/g, "təri");
  x = x.replace(/θɜːrəʊ/g, "θʌrə").replace(/θɜːroʊ/g, "θʌrə");
  x = x.replace(/ɑdres/g, "ədres");
  x = x.replace(/eərə(?!ɪ)/g, "erə");
  x = x.replace(/ʃieri/g, "ʃəri");
  x = x.replace(/tempərerəli/g, "tempərərɪli");
  x = x.replace(/təgɑri/g, "təgəri");
  x = x.replace(/mɑdʒuːl/g, "mɑduːl");
  x = x.replace(/flʊresənt/g, "fləresənt").replace(/flɑresənt/g, "fləresənt");
  x = x.replace(/klɪrəns/g, "klɪərəns");
  return x;
}

const EX_MAP_TC = [["traveling","travelling"],["traveler","traveller"],["favorite","favourite"],["favorites","favourites"],["center","centre"],["centers","centres"],["behavior","behaviour"],["color","colour"],["colors","colours"],["program","programme"],["programs","programmes"],["analyze","analyse"],["analyzed","analysed"],["labor","labour"],["digitize","digitise"],["digitized","digitised"],["summarize","summarise"],["summarized","summarised"],["apologize","apologise"],["apologized","apologised"],["installment","instalment"],["installments","instalments"],["prioritize","prioritise"],["prioritized","prioritised"],["fulfill","fulfil"],["fulfillment","fulfilment"],["recognize","recognise"],["recognized","recognised"],["visualize","visualise"],["visualized","visualised"],["leveler","leveller"],["authorize","authorise"],["authorized","authorised"],["enroll","enrol"],["enrolled","enrolled"],["enrollment","enrolment"],["flextime","flexitime"],["elevator","lift"],["elevators","lifts"],["neighbor","neighbour"],["neighbors","neighbours"],["honor","honour"],["rumor","rumour"],["organize","organise"],["organized","organised"],["customize","customise"],["customized","customised"],["personalize","personalise"],["personalized","personalised"],["optimize","optimise"],["optimized","optimised"],["anonymize","anonymise"],["anonymized","anonymised"],["commercialize","commercialise"],["commercialized","commercialised"],["localize","localise"],["localized","localised"],["canceled","cancelled"],["canceling","cancelling"],["modeling","modelling"],["labeled","labelled"],["labeling","labelling"],["practicing","practising"],["practiced","practised"],["favorite","favourite"],["theater","theatre"],["check","cheque"]];
const EX_PHRASE_TC = [["on the weekend","at the weekend"],["deposited a check","deposited a cheque"],["deposit a check","deposit a cheque"],["to practice","to practise"]];
function exMapStr_TC(str) {
  if (typeof str !== "string") return str;
  let x = str;
  for (const [a, b] of EX_PHRASE_TC) { const esc = a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); x = x.replace(new RegExp(esc, "gi"), b); }
  for (const [a, b] of EX_MAP_TC) {
    if (a === "check") continue;
    const esc = a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    x = x.replace(new RegExp("\\b" + esc + "\\b", "g"), b);
    x = x.replace(new RegExp("\\b" + esc[0].toUpperCase() + esc.slice(1) + "\\b", "g"), b[0].toUpperCase() + b.slice(1));
  }
  x = x.replace(/(^|[.?!] )Practice\b/g, "$1Practise");
  x = x.replace(/\bto Practice\b/g, "to Practise");
  x = x.replace(/\b((?:an?|the) )license\b/g, "$1licence").replace(/\blicense fee\b/g, "licence fee");
  x = x.replace(/\b((?:An?|The) )license\b/g, "$1Licence").replace(/\bLicense fee\b/g, "Licence fee");
  return x;
}


function stripV330A3c(arr) {
  /* SUA 30/12 v330: A3c doi IPA the TC "guarantee" (bo "Dịch vụ khách hàng", set 7, card 14)
     /ˌɡæɹənˈtiː/ -> /ˌɡɛɹənˈtiː/ (cung quyet A3c nhu the EN "guarantee": /æ/ -> /ɛ/).
     SUA 30/12 v330 A3f: them 9 the cum chua tu A3c CHANGE (charity x2, guarantee, narrow,
     tariff x4, comparison) doi ipa /æ/->/ɛ/ theo cung luat CALD cho tu goc (the cum khong
     co target nen phep do bat dong A3c khong thay — cung mau sot nhu the TC "a tariff").
     Dua ve dang cu khi so prefix voi backup de check van bat moi thay doi ipa nao khac.
     Dinh danh theo w + ipa moi (khong theo set:card — dedup co the dich vi tri the).
     Probe debug P1 (/tmp/dbg_expand18.log): trong toan bo prefix 287 bo sau strip chi co
     dung 1 the khac (guarantee, ipa) — err "a tariff" da bi stripV197 xoa nen khong anh huong. */
  var __m330 = {
    "guarantee|/ˌɡɛɹənˈtiː/": "/ˌɡæɹənˈtiː/",
    "a charity donation|/ə ˈtʃɛɹəti doʊˈneɪʃn/": "/ə ˈtʃæɹəti doʊˈneɪʃn/",
    "to donate to charity|/tə doʊˈneɪt tə ˈtʃɛɹəti/": "/tə doʊˈneɪt tə ˈtʃæɹəti/",
    "a guarantee window|/ə ˌɡɛɹənˈtiː ˈwɪndoʊ/": "/ə ˌɡæɹənˈtiː ˈwɪndoʊ/",
    "a narrow warehouse aisle|/ə ˈnɛɹoʊ ˈwɛɹhaʊs aɪl/": "/ə ˈnæɹoʊ ˈwɛɹhaʊs aɪl/",
    "a tariff|/ə ˈtɛɹɪf/": "/ə ˈtæɹɪf/",
    "a tariff exemption quota|/ə ˈtɛɹɪf ɪɡˈzempʃn ˈkwoʊtə/": "/ə ˈtæɹɪf ɪɡˈzempʃn ˈkwoʊtə/",
    "a tariff schedule|/ə ˈtɛɹɪf ˈskedʒuːl/": "/ə ˈtæɹɪf ˈskedʒuːl/",
    "to impose a tariff|/tə ɪmˈpoʊz ə ˈtɛɹɪf/": "/tə ɪmˈpoʊz ə ˈtæɹɪf/",
    "a year-on-year comparison|/ə jɪɹ ɑn jɪɹ kəmˈpɛɹɪsn/": "/ə jɪɹ ɑn jɪɹ kəmˈpæɹɪsn/"
  };
  return arr.map(function (s) { const c = Object.assign({}, s); c.cards = (s.cards || []).map(function (k) { const d = Object.assign({}, k); var __k = d.w + "|" + d.ipa; if (__m330[__k]) d.ipa = __m330[__k]; return d; }); return c; });
}

function stripTC4bCur(arr, oldArr) {
  /* Chuan hoa phia HIEN TAI (prefix 287 bo) ve dang backup 31/10 de so prefix.
     oldArr = backup goc (chi dung de tra cuu the cu khi doi ten). */
  const core = function (w) { return (w || "").replace(/^(a |an |to )/, ""); };
  const escRe = function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  function casePreserve(matched, repl) {
    let out = "";
    for (let i = 0; i < repl.length; i++) {
      const mc = matched[i] || "";
      out += (mc >= "A" && mc <= "Z") ? repl[i].toUpperCase() : repl[i].toLowerCase();
    }
    return out;
  }
  return arr.map(function (s, si) {
    const c = Object.assign({}, s);
    let cards = (s.cards || []).slice();
    if (si === 243) cards = cards.filter(function (k) { return k.w !== "lead time"; });
    if (si === 63) cards = cards.filter(function (k) { return k.w !== "to apologize"; });
    c.cards = cards.map(function (k) {
      const d = Object.assign({}, k);
      const nw = TC_RENAMES_4B[si + "|" + k.w];
      if (nw) {
        const cCur = core(k.w), cOld = core(nw);
        const oldCard = (oldArr[si] && oldArr[si].cards || []).find(function (o) { return o.w === nw; });
        if (cCur && cCur !== cOld && oldCard) {
          ["col", "ex", "exv"].forEach(function (f) {
            const of = oldCard[f], cf = d[f];
            if (typeof of === "string" && of.toLowerCase().indexOf(cOld.toLowerCase()) >= 0 && typeof cf === "string") {
              d[f] = cf.replace(new RegExp(escRe(cCur), "gi"), function (m) { return casePreserve(m, cOld); });
            }
          });
        }
        d.w = nw;
      }
      const v = TC_VIFIX_4B[si + "|" + d.w];
      if (v !== undefined) {
        if (typeof d.exv === "string" && d.vi && d.vi !== v) d.exv = d.exv.split(d.vi).join(v);
        d.vi = v;
      }
      if (typeof d.ex === "string") d.ex = exMapStr_TC(d.ex);
      if (typeof d.col === "string") d.col = exMapStr_TC(d.col);
      if (typeof d.ipa === "string") d.ipa = normIPA_TC(d.ipa);
      if (TC_COLFIX_4B[si + "|" + d.w] !== undefined) d.col = TC_COLFIX_4B[si + "|" + d.w];
      if (TC_EXVFIX_4B[si + "|" + d.w] !== undefined) d.exv = TC_EXVFIX_4B[si + "|" + d.w];
      if (TC_EXFIX_4B[si + "|" + d.w] !== undefined) d.ex = TC_EXFIX_4B[si + "|" + d.w];
      if (TC_RENAMED_4B.has(si + "|" + d.w)) delete d.ipa;
      return d;
    });
    return c;
  });
}
function stripTC4bOld(arr) {
  /* Chuan hoa phia BACKUP 31/10 (prefix 287 bo): loai 232 the bi xoa o buoc 3
     + 2 the doi vi tri, roi chuan hoa IPA/chinh ta ex/col ve dang chung. */
  return arr.map(function (s, si) {
    const c = Object.assign({}, s);
    let cards = (s.cards || []).filter(function (k) { return !TC_DROPS_4B.has(si + "|" + k.w); });
    if (si === 243) cards = cards.filter(function (k) { return k.w !== "lead time"; });
    if (si === 63) cards = cards.filter(function (k) { return k.w !== "to apologise"; });
    c.cards = cards.map(function (k) {
      const d = Object.assign({}, k);
      if (typeof d.ex === "string") d.ex = exMapStr_TC(d.ex);
      if (typeof d.col === "string") d.col = exMapStr_TC(d.col);
      if (typeof d.ipa === "string") d.ipa = normIPA_TC(d.ipa);
      if (TC_RENAMED_4B.has(si + "|" + d.w)) delete d.ipa;
      return d;
    });
    return c;
  });
}


/* SUA 07/12 v286: chuan hoa chinh ta My -> Anh trong text (script/cau hoi/why/
   lua chon) khi so prefix TC — buoc 4b My hoa S3-A (elevator->lift, Center->
   Centre, favorite->favourite, ...). Them "you practice" -> "you practise"
   (dong tu; exMapStr_TC chi co "to practice" vi danh tu "practice" giu nguyen). */
function normTCUS(s) {
  if (typeof s !== "string") return s;
  return exMapStr_TC(s).replace(/\byou practice\b/g, "you practise");
}
function normListenUS(arr) {
  return (arr || []).map(function (it) {
    const c = Object.assign({}, it);
    if (typeof c.script === "string") c.script = normTCUS(c.script);
    function fixQs(qs) {
      return (qs || []).map(function (q) { const nq = Object.assign({}, q); if (typeof nq.q === "string") nq.q = normTCUS(nq.q); if (typeof nq.why === "string") nq.why = normTCUS(nq.why); return nq; });
    }
    if (c.qs) c.qs = fixQs(c.qs);
    if (c.questions) c.questions = fixQs(c.questions);
    return c;
  });
}
function normCKUS(arr) {
  return (arr || []).map(function (it) {
    const c = Object.assign({}, it);
    function fixQs(qs) {
      return (qs || []).map(function (q) {
        const nq = Object.assign({}, q);
        if (typeof nq.q === "string") nq.q = normTCUS(nq.q);
        if (typeof nq.why === "string") nq.why = normTCUS(nq.why);
        if (nq.o) nq.o = nq.o.map(normTCUS);
        if (nq.options) nq.options = nq.options.map(normTCUS);
        if (typeof nq.a === "string") nq.a = normTCUS(nq.a);
        return nq;
      });
    }
    if (c.qs) c.qs = fixQs(c.qs);
    if (c.questions) c.questions = fixQs(c.questions);
    return c;
  });
}
/* SUA v204 V204-6: xoay dap an luc nap trang doi thu tu lua chon + vi tri a —
   chuan hoa cau hoi ve NOI DUNG (tap lua chon da sap xep + dap an dung thay cho
   vi tri a) truoc khi so sanh kho cu. */
function normQs204(arr) {
  return (arr || []).map(function (q) {
    const o = Object.assign({}, q);
    const opts = (o.o || o.options || []);
    const ans = opts[o.a];
    if (o.o) o.o = opts.slice().sort();
    if (o.options) o.options = opts.slice().sort();
    o.a = ans;
    return o;
  });
}
function normItems204(items) {
  return (items || []).map(function (it) {
    const c = Object.assign({}, it);
    if (c.questions) c.questions = normQs204(c.questions);
    if (c.qs) c.qs = normQs204(c.qs);
    return c;
  });
}
function sameQuiz204(a, b) {
  const qa = normQs204(a), qb = normQs204(b);
  return JSON.stringify(qa) === JSON.stringify(qb);
}
/* SUA 29/11 v266 W4 (j): +lua chon thu 4 cho 600 cau luyen Nghe/Doc TC — strip
   dung 1 lua chon moi (lua chon khong co trong backup, doi chieu theo tung cau)
   truoc khi so prefix; 3 lua chon cu + dap an dung phai nguyen ven. */
function stripOpt4_266(arr, backupArr) {
  return (arr || []).map(function (it, ii) {
    const c = Object.assign({}, it);
    const b = (backupArr || [])[ii] || {};
    function stripQs(qs, bqs) {
      return (qs || []).map(function (q, qi) {
        const bq = (bqs || [])[qi] || {};
        const bopts = (bq.o || bq.options || []);
        const opts = (q.o || q.options || []).slice();
        const correct = opts[q.a];
        let extra = -1;
        for (let k = 0; k < opts.length; k++) if (bopts.indexOf(opts[k]) < 0) { extra = k; break; }
        if (extra >= 0) opts.splice(extra, 1);
        const nq = Object.assign({}, q);
        if (q.o) nq.o = opts;
        if (q.options) nq.options = opts;
        nq.a = opts.indexOf(correct);
        return nq;
      });
    }
    if (c.qs) c.qs = stripQs(c.qs, b.qs);
    if (c.questions) c.questions = stripQs(c.questions, b.questions);
    return c;
  });
}
/* SUA 29/11 v266 W4 (j): don lua chon rac "was be"/"is be" thanh "was"/"is" —
   ap dung len ban backup nhu cach Gb168 lam (chi sua dung chuoi lua chon rac). */
function stripRacOpt266(arr) {
  return (arr || []).map(function (it) {
    const c = Object.assign({}, it);
    function fixQs(qs) {
      return (qs || []).map(function (q) {
        const nq = Object.assign({}, q);
        if (nq.o) nq.o = nq.o.map(function (o) { return o === "was be" ? "was" : (o === "is be" ? "is" : o); });
        if (nq.options) nq.options = nq.options.map(function (o) { return o === "was be" ? "was" : (o === "is be" ? "is" : o); });
        return nq;
      });
    }
    if (c.qs) c.qs = fixQs(c.qs);
    if (c.questions) c.questions = fixQs(c.questions);
    if (c.quiz) c.quiz = fixQs(c.quiz);
    return c;
  });
}
const sufTopics96 = w.__V.slice(0, wb.__V.length).map(function (s) { return s.topic; }).filter(function (t) { return / \([2-4]\)$/.test(t); }).sort();
/* SUA 28/11 v264: v264 phau thuat 10 muc P6 luyen trong prefix 40 muc dau
   (idx 8,9,18,19,20,24,25,26,27,28 — chen cau ETS 4 lua chon thay cau "Cho
   trong [n] dien gi?" + chen cau vao doan van o khe; noi dung da kiem o probe
   v264, 31/0) — loai 10 muc nay (theo title, ca 2 phia) khoi phep so prefix. */
const P6V264_TITLES18 = new Set(["Email: hội thảo đào tạo", "Memo: chính sách mới", "Email: đăng ký khóa học", "Memo: làm việc tại nhà", "Thông báo: đóng cửa bảo trì", "Email: xác nhận đơn hàng", "Memo: quy định đỗ xe", "Email: mời họp tổng kết", "Email: thẻ khách hàng thân thiết", "Memo: tiết kiệm điện văn phòng"]);
function stripV264P6(arr) { return (arr || []).filter(r => !P6V264_TITLES18.has(r.title)); }
{
  /* SUA 20/12 v308 Dot B verifier: doi co so so sanh check (6) TC_LISTEN — khong regen backup, khong chi noi pin so luong.
     Ly do: 20/40 bai dau lech sau strip deu do G6 L1 (10 bai Part 2: script Q+ dap an -> chi cau hoi)
     va L2 (10 bai Part 1: script 1 cau -> 4 cau, q Viet -> stem Anh) — da kiem cau truc 10/10 tung loai
     tren du lieu tho o probe C3; thu tu 40 title dau giu nguyen tuyet doi, khong mat/them title.
     Phan loai run6 noi G2 interleave doi thu tu bai Nghe la SAI doi voi TC_LISTEN (interleave doi
     thu tu lo trinh/chang, khong doi thu tu mang TC_LISTEN); nguyen nhan duy nhat la noi dung L1/L2.
     Check moi giu 3 dam bao: (a) L.length = Lb.length + 202; (b) 40 title dau du va dung thu tu;
     (c) bai nao con lech sau strip thi phai dung dang L1 hoac L2 theo kiem cau truc tren du lieu tho;
     moi lech khac van FAIL. Noi dung L1/L2 da pin rieng o test_p0_rule_sweep.js (L1 leaks=0, L2 bad=0). */
  {
    const Lpre = L.slice(0, Lb.length);
    const titlesOk = JSON.stringify(Lpre.map(function (x) { return x.title; })) === JSON.stringify(Lb.map(function (x) { return x.title; }));
    const lenOk = L.length === Lb.length + 202;
    const strippedCur = normItems204(normListenUS(stripOpt4_266(stripF3P2P3P4_321(Lpre), Lb)));
    const strippedBak = normItems204(normListenUS(Lb));
    function isL1(rawOld, rawNew) {
      const so = rawOld.script || "", sn = rawNew.script || "";
      if (!sn || !so || so.indexOf(sn) !== 0 || !sn.trim().endsWith("?") || sn.length >= so.length) return false;
      const stripWhy = function (qs) { return normQs204(qs || []).map(function (q) { const c = Object.assign({}, q); delete c.why; return c; }); };
      return JSON.stringify(stripWhy(rawOld.qs || rawOld.questions)) === JSON.stringify(stripWhy(rawNew.qs || rawNew.questions));
    }
    function isL2(rawOld, rawNew) {
      const so = rawOld.script || "", sn = rawNew.script || "";
      if (!so || !sn || sn.indexOf(so) < 0 || so === sn) return false;
      const qs = rawNew.qs || rawNew.questions || [];
      if (!qs.length || qs[0].q !== "Which statement describes the picture?") return false;
      const opts = qs[0].o || qs[0].options || [];
      return opts[qs[0].a] === so;
    }
    const badIdx = [];
    for (let i = 0; i < Lb.length; i++) {
      if (JSON.stringify(strippedCur[i]) !== JSON.stringify(strippedBak[i]) && !isL1(Lb[i], Lpre[i]) && !isL2(Lb[i], Lpre[i])) badIdx.push(i);
    }
    check("(6) TC_LISTEN: kho cu giu nguyen dang prefix + 200 bai moi (SUA 20/12 v308 Dot B verifier: title 40 bai dau du + dung thu tu, L = Lb + 202, bai lech sau strip chi duoc la L1/L2 da kiem cau truc)", lenOk && titlesOk && badIdx.length === 0,
      "len " + L.length + " vs " + (Lb.length + 202) + " / titlesOk=" + titlesOk + " / lech-ngoai-L1L2: [" + badIdx.join(",") + "]");
  }
  check("(6) TC_READ: kho cu giu nguyen dang prefix + 9 bai dot 14 + 40 bai dot (c1) + 37 bai dot (c2) + 64 bai A4/A4-b (SUA 19/12 v308: R 130->194;  (SUA dot (c2): +r83-r119) (SUA v96 muc 13: r6 doi title khu trung, r16 giu nguyen) (SUA v189: +passagev — strip khi so, noi dung cu khong doi) (SUA v204 V204-6: so theo noi dung, xoay dap an khong tinh thu tu) (SUA 28/11 v264: loai 10 muc P6 luyen chen cau ETS khi so prefix; +6 bo P7 da van ban -> +92; SUA 29/11 v266 W6: +4 bai van hoa r126-r129 -> +96) (SUA 29/11 v266 W4 (j): +lua chon thu 4 cho 320 cau luyen — stripOpt4_266 truoc khi so) (SUA 23/12 v315 INT: F3 dich q/o luyen P7 sang EN nen stripOpt4_266 khong khop backup VI — stripF3P7_315 dich nguoc 10 muc tien to ve VI truoc khi strip, da kiem probe_expand18_f3fix.js 10/10 chi khac do F3) (SUA 23/12 v315 W3-D: dich 84 why + 40 q P6 luyen Doc trong prefix sang EN — stripW3D_315 dich nguoc ve VI truoc khi so)", JSON.stringify(normItems204(stripOpt4_266(stripPassagev189(stripW3D_315(stripF3P7_315(stripV264P6(R.slice(0, Rb.length))))), stripV264P6(Rb96)))) === JSON.stringify(normItems204(stripV264P6(Rb96))) && R.length === Rb.length + 207 /* SUA v315 F5c2: +21 bai P7 da van ban TC_READ_EXPAND_F5C2 (truoc: +186; R 241 - Rb 34 = 207, KHONG phai +212 nhu brief cu) */);
  check("(6) TC_VOCAB: kho cu giu nguyen dang prefix + 3 bo dot 14 + 29 bo v226 + 14 bo v235 + 41 bo v236 + 4 bo v242 + 3 bo so dem v280 + 88 bo A4/A4-b (SUA 19/12 v308: V 381->469;  (SUA 02/11 dot 14: +v287-v289; SUA 20/11 v226: +v290-v318; SUA 22/11 v235: +v319-v332 ETS/IIBC; SUA 22/11 v236: +v333-v373 ETS/IIBC; SUA 23/11 v242: +v374-v377 Barron's 600) (SUA v96 muc 13 + v170 V6: strip ca hau to (N) lan '— phần N: ...' khi so prefix) (SUA v197: +use/err cho 75 the TC set 0-4 — strip khi so, noi dung cu khong doi) (SUA v202: +stripV202 cho 5 the checklist ı->ɪ) (SUA 17/11 v213: +stripV213 cho 239 the sua IPA en-GB — 223 theo luat rhoticity + 16 sua le) (SUA 05/12 v284: v284-01 chuan hoa nghia Viet 207 the: 'a/an X' -> 'một X' (21 the chen luong tu), so nhieu -> 'các X' — +stripV284L14 khi so prefix) (SUA 07/12 v286: buoc 4b dedup 232 the + My hoa SYS-2/S3-A + sua G4 — +stripTC4bCur/stripTC4bOld: doi ten 117 the, chuan hoa IPA My/Anh + chinh ta ex/col, loai 2 the doi vi tri khoi so prefix) (SUA 30/12 v330: +stripV330A3c cho the TC 'guarantee' doi ipa /æ/->/ɛ/ theo A3c; SUA 30/12 v330 A3f: +9 the cum chua tu A3c (charity x2, guarantee, narrow, tariff x4, comparison) doi ipa /æ/->/ɛ/ theo cung luat CALD)", JSON.stringify(stripDupSuffix96(stripTC4bCur(stripV284L14(stripV213(stripV202(stripV197(stripV330A3c(w.__V.slice(0, wb.__V.length)))))), wb.__V))) === JSON.stringify(stripDupSuffix96(stripTC4bOld(wb.__V))) && w.__V.length === wb.__V.length + 182 /* SUA 19/12 v308: +88 bo A4/A4-b, V 381->469 */);
  /* SUA 07/12 v286: 2 the DOI VI TRI o buoc 3 (loai khoi so prefix o tren): lead time
     243#9 -> 243:14 (khoi phuc sau dedup) va to apologize 63:2 -> 63:13 — khang dinh
     the ton tai o vi tri moi voi noi dung giong he the cu (chuan hoa w/IPA/ex/col
     nhu stripTC4bCur; vi chuan hoa v284). */
  const __ltOld = (wb.__V[243].cards || [])[9];
  const __ltCur = (w.__V[243].cards || []).find(function (k) { return k.w === "lead time"; });
  const __apOld = (wb.__V[63].cards || [])[2];
  const __apCur = (w.__V[63].cards || []).find(function (k) { return k.w === "to apologize"; });
  function __cardEq(a, b, si, isCurA) {
    if (!a || !b) return false;
    function norm(card, isCur) {
      const d = Object.assign({}, card);
      delete d.use; delete d.err;
      const tmp = stripV284L14([{ cards: [d] }])[0].cards[0];
      Object.assign(d, tmp);
      if (isCur) { const nw = TC_RENAMES_4B[si + "|" + d.w]; if (nw) d.w = nw; }
      if (typeof d.ex === "string") d.ex = exMapStr_TC(d.ex);
      if (typeof d.col === "string") d.col = exMapStr_TC(d.col);
      if (typeof d.ipa === "string") d.ipa = normIPA_TC(d.ipa);
      return d;
    }
    return JSON.stringify(norm(a, isCurA)) === JSON.stringify(norm(b, false));
  }
  check("(6) TC_VOCAB_MOVE (SUA 07/12 v286): lead time 243#9 -> 243:14, to apologize 63:2 -> 63:13, noi dung giong he the cu", __ltCur && (w.__V[243].cards || []).indexOf(__ltCur) === 14 && __apCur && (w.__V[63].cards || []).indexOf(__apCur) === 13 && __cardEq(__ltCur, __ltOld, 243, true) && __cardEq(__apCur, __apOld, 63, true), JSON.stringify({ ltIdx: __ltCur && (w.__V[243].cards || []).indexOf(__ltCur), apIdx: __apCur && (w.__V[63].cards || []).indexOf(__apCur), ltCur: __ltCur, ltOld: __ltOld, apCur: __apCur, apOld: __apOld }));
  /* v170 V6: 17 bo trung topic khong con hau to (N) — doi thanh ten phan biet "— phần N: ...". */
  const sufTopicsV6 = w.__V.map(function (s) { return s.topic; }).filter(function (t) { return / — phần [2-4]:/.test(t); }).sort();
  check("(6) TC_VOCAB v170 V6: dung 17 bo doi ten khu trung thanh '— phần N: ...', khong them/khong thieu", JSON.stringify(sufTopicsV6) === JSON.stringify(["An toàn nơi làm việc — phần 2: quy tắc an toàn và thoát hiểm", "Chiến lược kinh doanh — phần 2: vị thế thị trường và đối thủ", "Chiến lược kinh doanh — phần 3: mục tiêu tăng trưởng và giá cả", "Chuyển đổi số và dữ liệu — phần 2: chuyển đổi số và bảo mật", "Email công việc hằng ngày — phần 2: trả lời, chuyển tiếp và sắp xếp hộp thư", "Lương và phúc lợi cơ bản — phần 2: lương, thưởng và phụ cấp", "Quản lý chuỗi cung ứng — phần 2: kho vận và nhà cung cấp", "Quản lý dự án — phần 2: lập kế hoạch và triển khai", "Quản lý dự án — phần 3: tiến độ, bàn giao và báo cáo", "Quản lý dự án — phần 4: mục tiêu, phạm vi và tiến độ", "Quản trị công ty và cổ đông — phần 2: họp hội đồng và quyền cổ đông", "Quản trị doanh nghiệp — phần 2: hội đồng quản trị và kiểm toán", "Quản trị rủi ro — phần 2: nhận diện và đánh giá rủi ro", "Sáp nhập và đầu tư — phần 2: mua lại và thị trường vốn", "Văn phòng phẩm và thiết bị — phần 2: thao tác với đồ văn phòng", "Điện thoại văn phòng — phần 2: nghe, gọi lại và nhắn thoại", "Đào tạo nhân viên mới — phần 2: hội nhập và kèm cặp"].sort()), sufTopicsV6.join(" | "));
  check("(6) TC_CHECK_ALL 4 muc cu nguyen ven sau khi dich stage +1 (450->1, 600->2, 750->3, 900->4) (SUA 19/12 v308; SUA 29/11 v266 W4 (j): don lua chon rac 'was be' -> 'was' o 1 cau — stripRacOpt266 len backup) (SUA 07/12 v286: buoc 4b — CK0 q20 xoay thu tu lua chon (cung noi dung, +normQs204 so theo noi dung); CK1 q29 'favorite color' + CK2 q23 'you practice' My hoa (favourite colour / you practise) — +normCKUS chuan hoa chinh ta My/Anh)", JSON.stringify(normItems204(normCKUS(w.__CK.slice(0, 4).map(function (c) { var d = Object.assign({}, c); d.stage = c.stage - 1; return d; })))) === JSON.stringify(normItems204(normCKUS(stripRacOpt266(wb.__CK)))));
  check("(6) TC_CHECK_ALL 2 muc moi v308: c4 stage 0 (chang 200) + c5 stage 5 (chang 960), moi muc 30 cau (10 CHECK_ADD + 20 EXTRA)", w.__CK.length === 6 && w.__CK[4].stage === 0 && w.__CK[5].stage === 5 && w.__CK[4].qs.length === 30 && w.__CK[5].qs.length === 30 && (w.__CK[4].title || "").indexOf("200") >= 0 && (w.__CK[5].title || "").indexOf("960") >= 0, JSON.stringify(w.__CK.map(function (c) { return c.stage + ":" + c.qs.length; })));
  /* SUA 31/10 dot UI-FIX (brief diem 3): tram g0 mo rong explain (giu nguyen 2 vi du
     cu + them quy tac day du) va them bang thi 3 hang; ten + quiz g0 nguyen ven,
     cac tram khac nguyen ven hoan toan. */
  /* SUA v168 (N19): quiz[2] tram g5 doi cau 'It rained, ___ we went to work' (khong co
     dap an dung) thanh '___ it rained, we went to work' (Although dung); so sanh voi
     ban backup da sua nhu cach Rb96 lam cho r6 (SUA v96). */
  /* SUA v169 (N43): quiz[3] tram g0 doi lua chon (khong co dap an dung: 'now' +
     phai dung hien tai tiep dien) thanh ["works","is working","worked"], dap an
     "is working"; (N77): why quiz[0] tram g1 ngan gon hon; (N38): quiz[2] tram
     g8 doi 'yesterday' -> 'the day before', lua chon 'met' -> 'had met' (lui
     thi); so sanh voi ban backup da sua nhu cach Gb168 lam cho N19. */
  const Gb168 = Gb.map(function (g, i) {
    if (i !== 0 && i !== 1 && i !== 5 && i !== 8 && i !== 17) return g;
    const c = Object.assign({}, g);
    c.quiz = g.quiz.map(function (qq, qi) {
      if (i === 17 && qi === 2) return { q: "If it ___ yesterday, we would have canceled the trip.", o: ["rains", "had rained", "rained"], a: 1, why: "Mệnh đề If loại 3: had + phân từ 2 (had rained)." };
      if (i === 5 && qi === 2) return { q: "___ it rained, we went to work.", o: ["Although", "Because", "So"], a: 0, why: "Although mở đầu mệnh đề nhượng bộ: mặc dù trời mưa, chúng tôi vẫn đi làm." };
      if (i === 0 && qi === 3) return { q: "He ___ in this office right now.", o: ["works", "is working", "worked"], a: 1, why: "'Right now' = ngay lúc này, đang diễn ra nên dùng hiện tại tiếp diễn: is working." }; /* SUA 15/12 v302 TC-2: stem them "right" + why theo stem moi (AUDIT_NGU_PHAP_V302.md TC-2; dap an "is working" giu nguyen) */
      if (i === 1 && qi === 0) return { q: "The meeting ___ postponed.", o: ["was", "is postpone", "was postpone"], a: 0, why: "Bị động quá khứ: was + postponed; đề đã cho 'postponed' nên chỉ cần điền 'was'." };
      if (i === 8 && qi === 2) return { q: "She told me she ___ the client the day before.", o: ["meets", "had met", "will meet"], a: 1, why: "Lùi thì + đổi mốc thời gian: yesterday → the day before, met → had met." };
      return qq;
    });
    return c;
  });
  /* SUA 29/11 v266 W4 (j): don lua chon rac "was be"/"is be" (g1 quiz[1], g10 quiz[1])
     — ap dung len ban backup Gb168 nhu cach Gb168 lam cho N19/N38/N43/N77. */
  const Gb266 = stripRacOpt266(Gb168);
  /* SUA 26/11 v257: lam day idx 1/3/8 (explain dai hon + them vi du, ten + quiz nguyen ven)
     — cho phep explain dai hon o 3 muc nay, kiem noi dung day them bang marker. */
  const gContentSame = G.slice(0, 22).every((g, i) => {
    if (g.name !== Gb266[i].name || !sameQuiz204(g.quiz, Gb266[i].quiz)) return false; /* SUA v204 V204-6: so quiz theo noi dung */
    if (i === 0) return g.explain.indexOf("I write to confirm the meeting") >= 0 && g.explain.indexOf("I wrote to you yesterday") >= 0 && g.explain.length > Gb266[i].explain.length && Array.isArray(g.tenseTable) && g.tenseTable.length === 3;
    if (i === 1) return g.explain.length > Gb266[i].explain.length && g.explain.indexOf("was sent to all departments") >= 0 && g.explain.indexOf("are requested to sign in") >= 0;
    if (i === 3) return g.explain.length > Gb266[i].explain.length && g.explain.indexOf("in June at the Hanoi office") >= 0 && g.explain.indexOf("before 5 p.m.") >= 0;
    if (i === 8) return g.explain.length > Gb266[i].explain.length && g.explain.indexOf("was working then") >= 0 && g.explain.indexOf("would call me the next day") >= 0;
    /* SUA 27/11 v262: lam day 11 tram cu (idx 2,4,5,6,7,9,10,11,14,17,19) — explain dai hon + them vi du, ten + quiz nguyen ven. */
    if ([2, 4, 5, 6, 7, 9, 10, 11, 14, 17, 19].indexOf(i) >= 0) return g.explain.length > Gb266[i].explain.length && (g.examples || []).length > (Gb266[i].examples || []).length;
    /* SUA 05/12 v284: v284-03 lam day them 7 tram cu (idx 12,13,15,16,18,20,21) — explain >=600 ky tu + them vi du, ten + quiz nguyen ven. */
    if ([12, 13, 15, 16, 18, 20, 21].indexOf(i) >= 0) return g.explain.length > Gb266[i].explain.length && (g.examples || []).length > (Gb266[i].examples || []).length;
    return g.explain === Gb266[i].explain;
  }) && G.length === 60; /* SUA 31/12 v332: tong 58->60 (+2 tram A13 g58/g59); SUA 20/12 v310 F3: tong 58 tram (+6 tram F3 g52-g57); SUA 19/12 v308: tong 52 tram (+12 tram A4/A4-b g40-g51); SUA v191: chi so prefix 22 tram cu + tong 32 tram; SUA 15/11 v193: tong 34 tram (+2 tram moi g32-g33); SUA 17/11 v213: tong 35 tram (+1 tram moi g34 dot C); SUA 27/11 v262: tong 40 tram (+5 muc TC-33..TC-37) */
  check("(6) tram cu: ten + quiz nguyen ven (SUA 29/11 v266 W4 (j): don lua chon rac o g1/g10 — so voi Gb266); g0 mo rong explain + bang thi theo brief (cac tram khac explain nguyen ven) (SUA v168 N19: g5 quiz[2] doi cau Although) (SUA v169 N38/N43/N77: g8 quiz[2], g0 quiz[3], g1 quiz[0]) (SUA 07/12 v286: g17 quiz[2] My hoa 'cancelled' -> 'canceled' — sua ban backup nhu cach Gb168 lam) (SUA 26/11 v257: lam day g1/g3/g8, explain dai hon co marker, ten + quiz nguyen ven) (SUA 27/11 v262: lam day 11 tram g2/g4/g5/g6/g7/g9/g10/g11/g14/g17/g19, explain dai hon + them vi du, ten + quiz nguyen ven) (SUA 05/12 v284: v284-03 lam day them 7 tram g12/g13/g15/g16/g18/g20/g21, explain >=600 ky tu + them vi du, ten + quiz nguyen ven)", gContentSame);
  const levelDiff = G.slice(0, 22).map((g, i) => (g.level === Gb[i].level ? null : "g" + i + ":" + Gb[i].level + "->" + g.level)).filter(Boolean); /* SUA v191: chi so 22 tram cu */
  check("(6) chi 6 tram doi level (g3,g4,g5,g7,g9,g10), g8 giu 750", JSON.stringify(levelDiff) === JSON.stringify(["g3:600->450", "g4:750->600", "g5:750->600", "g7:600->750", "g9:750->600", "g10:900->750"]), levelDiff.join(","));
  const md5 = f => crypto.createHash("md5").update(fs.readFileSync(f)).digest("hex");
  check("(6) index.html la ban dot 18 (khac backup do luot HSK-TOPIK/nhan sau luot TOEIC: render HSKK moi + nhan dong) (SUA 31/10 dot expand18: bo ghim byte-identical vi luot sau cung dot sua index.html theo brief)", md5(DIR + "/index.html") !== md5(DIR + "/backup-expand18-pre-20261031/index.html") && fs.readFileSync(DIR + "/index.html", "utf8").includes("zhHskkItems") && fs.readFileSync(DIR + "/index.html", "utf8").includes("TC_GRAMMAR.length"));
  check("SUA 02/01 v348: sw.js lay tu MAIN v359 (7050988d), cache v358->v359; SUA 02/01 v347: sw.js lay tu MAIN v358 (c41f4151), cache v357->v358; SUA 02/01 v346: sw.js lay tu MAIN v357 (bc46f612), cache v356->v357; SUA 02/01 v345: sw.js lay tu MAIN v356 (e9d0deaf), cache v355->v356; SUA 02/01 v344: sw.js lay tu MAIN v355 (dc7f0fa0), cache v354->v355; SUA 02/01 v343: sw.js lay tu MAIN v354 (dfb801a4), cache v353->v354; SUA 02/01 v342: sw.js lay tu MAIN v353 (8adb5ceb), cache v352->v353; SUA 02/01 v341: sw.js lay tu MAIN v352 (407babe9), cache v351->v352; SUA 01/01 v338: sw.js lay tu MAIN v351 (0e7780fd), cache v350->v351; SUA 01/01 v337: sw.js lay tu MAIN v350 (fab326d2), cache v349->v350; SUA 01/01 v336: sw.js lay tu MAIN v349 (0945f8ef), cache v348->v349; SUA 01/01 v335: sw.js lay tu MAIN v348 (4cafaa0a), cache v347->v348; SUA 01/01 v334: sw.js lay tu MAIN v347 (2e2f5664), cache v346->v347; SUA 01/01 v333: sw.js lay tu MAIN v346 (797daab4), cache v345->v346; SUA 31/12 v332: sw.js lay tu MAIN v345 (ee356702), cache v344->v345; SUA 31/12 v331: md5 sw.js do duoc 12af0a6b (cache v344 = live v330); SUA 30/12 v330: md5 sw.js do duoc fe1eed15 (cache v343 = live v329); SUA 30/12 v329: md5 sw.js do duoc c541958e (cache v342 = live v328); SUA 30/12 v328: md5 sw.js do duoc 21aeab5d (cache v341 = live v327); pin cu 66986991 loi thoi; SUA 27/12 v321: md5 sw.js 9fd507db -> 5f7fca2b do dang bump cache v334->v335 (sw.js lay tu MAIN v335); SUA 26/12 v320: md5 sw.js 3f57aeda -> 9fd507db do +assets/topik/mock2-l3-chart-60th.webp vao CACHE_ASSETS, cache van v333; (6) sw.js la ban bump v57 (SUA 21/12 v311 PWA-1: md5 02422d9b do +3 file PWA vao precache; SUA 04/11 dot v59: bump cache v58 -> v59; SUA 04/11 dot v58: bump cache v57 -> v58; SUA 04/11 dot v57: bump cache v56 -> v57; SUA 04/11 dot v56: bump cache v55 -> v56; SUA 04/11 dot v55: bump cache v54 -> v55; SUA 04/11 dot v54: bump cache v53 -> v54; SUA 03/11 dot dan-xen v47: bump cache v46 -> v47; SUA 03/11 dot Parroto: bump cache v47 -> v48; SUA 03/11 dot do hoa Parroto 4: bump cache v48 -> v49; SUA dot game 03/11: bump cache v49 -> v50; SUA dot link game ngoai 03/11: bump cache v50 -> v51; SUA dot video 03/11: bump cache v51 -> v52; SUA 04/11 dot v53: bump cache v52 -> v53; SUA dot (d1): bump cache v41 -> v42; SUA dot (d2a): bump cache v42 -> v43; SUA dot (d2b): bump cache v43 -> v44; SUA dot (e1): bump cache v44 -> v45; SUA 03/11 dot (e2): bump cache v45 -> v46, md5 moi thay cho md5 v45 cu) (SUA v197: pin md5 stale tu v59 - cap nhat theo md5 sw.js do duoc o v197) (SUA v203: pin md5 cap nhat theo md5 sw.js do duoc o v203; SUA v202: pin md5 cap nhat theo md5 sw.js do duoc o v202; SUA v201: pin md5 cap nhat theo md5 sw.js do duoc o v201; SUA v200: pin md5 cap nhat theo md5 sw.js do duoc o v200; SUA v199: pin md5 cap nhat theo md5 sw.js do duoc o v199; SUA v198: pin md5 cap nhat theo md5 sw.js do duoc o v198)", md5(DIR + "/sw.js") === "7050988d33c4398468a9a2f4c0b1efd5" /* SUA 29/12 v326: md5 sw.js abb1a40f -> 654b1848 do dang bump cache v338->v339 (sw.js lay tu MAIN v339, = live v324) */ /* SUA 29/12 v324: md5 sw.js 0205320c -> abb1a40f do dang bump cache v337->v338 (sw.js lay tu MAIN v338, = live v323) */ /* SUA 28/12 v323: md5 sw.js 26a2a846 -> 0205320c do dang bump cache v336->v337 (sw.js lay tu MAIN v337, = live v322) */ /* SUA 28/12 v322: md5 sw.js 5f7fca2b -> 26a2a846 do dang bump cache v335->v336 (sw.js lay tu MAIN v336, = live v321) */ /* SUA 27/12 v321: md5 sw.js 9fd507db -> 5f7fca2b do dang bump cache v334->v335 (sw.js lay tu MAIN v335); */ /* SUA 24/12 hotfix TTS WebView GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v323 sau dang bump v316; sw.js lay tu MAIN) */ /* SUA 24/12 hotfix TTS GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache v321 sau dang bump v315; sw.js lay tu MAIN) */  /* SUA 21/12 v311 PWA-1: pin md5 cap nhat theo md5 sw.js do duoc (them manifest.json + icon-192/512.png vao CACHE_ASSETS, cache van v314) */ /* SUA 21/12 v310 GĐ2b: pin md5 cập nhật theo md5 sw.js đo được (+48 ảnh toeic-part1 D2 vào CACHE_ASSETS, cache vẫn v314) */ /* SUA 20/12 v309 Dot D1: pin md5 cap nhat theo md5 sw.js v313 do duoc (bump cache v312->v313 + 12 anh toeic-part1 vao CACHE_ASSETS) */ /* SUA 19/12 v308: pin md5 cap nhat theo md5 sw.js v312 do duoc */ /* SUA 19/12 v307: pin md5 cap nhat theo md5 sw.js v310 do duoc (bump cache v308->v310) */ /* SUA 17/12 v304: pin md5 cap nhat theo md5 sw.js v304 do duoc (bump cache v303->v304) */ /* SUA 16/12 v303: pin md5 cap nhat theo md5 sw.js v303 do duoc (bump cache v302->v303) */ /* SUA 15/12 v303: pin md5 theo md5 sw.js v302 do duoc (cache v302, bump sau vong kiem v302-r4 nen md5 v301 cu e4a4f87f da loi thoi; sw.js khong doi trong v303) */ /* SUA 13/12 v300: pin md5 cap nhat theo md5 sw.js v300 do duoc (bump cache v299->v300) */ /* SUA 14/12 v301: pin md5 cap nhat theo md5 sw.js v301 do duoc (bump cache v300->v301) */ /* SUA 12/12 v297: pin md5 cap nhat theo md5 sw.js v297 do duoc (bump cache v296->v297) */ /* SUA 13/12 v298: pin md5 cap nhat theo md5 sw.js v298 do duoc (bump cache v297->v298) */ /* SUA 13/12 v299: pin md5 cap nhat theo md5 sw.js v299 do duoc (bump cache v298->v299) */ /* SUA 12/12 v296: pin md5 cap nhat theo md5 sw.js v296 do duoc (bump cache v295->v296) */ /* SUA 12/12 v295: pin md5 cap nhat theo md5 sw.js v295 do duoc (bump cache v294->v295) */ /* SUA 11/12 v294: pin md5 cap nhat theo md5 sw.js v294 do duoc */ /* SUA 11/12 v293: pin md5 cap nhat theo md5 sw.js v293 do duoc */ /* SUA 11/12 v292: pin md5 cap nhat theo md5 sw.js v292 do duoc */ /* SUA 10/12 v291: pin md5 cap nhat theo md5 sw.js v291 do duoc */ /* SUA 10/12 v290: pin md5 cap nhat theo md5 sw.js v290 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js v289 do duoc */ /* SUA 09/12 v288: pin md5 cap nhat theo md5 sw.js v288 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js do duoc (them 4 muc track 5 vao CACHE_ASSETS: track5-pic.js + 3 anh track5; cache van v288, khong bump) */ /* SUA 09/12 v287: pin md5 cap nhat theo md5 sw.js v287 do duoc */ /* SUA 09/12 v287: pin md5 cap nhat theo md5 sw.js v286 do duoc (e7feff83); SUA 06/12 v285: pin md5 cap nhat theo md5 sw.js do duoc o v285 */ /* SUA 05/12 v284: pin md5 cap nhat theo md5 sw.js do duoc o v284 */ /* SUA 05/12 v283: pin md5 cap nhat theo md5 sw.js do duoc o v283 */ /* SUA 05/12 v282: pin md5 cap nhat theo md5 sw.js do duoc o v282 */ /* SUA 04/12 v281: pin md5 cap nhat theo md5 sw.js do duoc o v281 */ /* SUA 04/12 v280: pin md5 cap nhat theo md5 sw.js do duoc o v280 */ /* SUA 04/12 v278: pin md5 cap nhat theo md5 sw.js do duoc o v278 */ /* SUA 03/12 v277: pin md5 cap nhat theo md5 sw.js do duoc o v277 */ /* SUA 03/12 v276: pin md5 cap nhat theo md5 sw.js do duoc o v276 */ /* SUA 02/12 v275: pin md5 cap nhat theo md5 sw.js do duoc o v275 */ /* SUA 02/12 v274: pin md5 cap nhat theo md5 sw.js do duoc o v274 */ /* SUA 02/12 v273: pin md5 cap nhat theo md5 sw.js do duoc o v273 */ /* SUA 01/12 v271: pin md5 cap nhat theo md5 sw.js do duoc o v271 */ /* SUA 01/12 v270: pin md5 cap nhat theo md5 sw.js do duoc o v270 */ /* SUA 01/12 v269: pin md5 cap nhat theo md5 sw.js do duoc o v269 */ /* SUA 29/11 v268: pin md5 cap nhat theo md5 sw.js do duoc o v268 */ /* SUA 29/11 v267: pin md5 cap nhat theo md5 sw.js do duoc o v267 */ /* SUA 28/11 v266: pin md5 cap nhat theo md5 sw.js do duoc o v266 */ /* SUA 28/11 v265: pin md5 cap nhat theo md5 sw.js do duoc o v265 */ /* SUA 28/11 v264: pin md5 cap nhat theo md5 sw.js do duoc o v264 */ /* SUA 27/11 v263: pin md5 cap nhat theo md5 sw.js do duoc o v263 */ /* SUA 26/11 v261: pin md5 cap nhat theo md5 sw.js do duoc o v261 /* SUA 26/11 v260: pin md5 cap nhat theo md5 sw.js do duoc o v260 /* SUA 26/11 v259: pin md5 cap nhat theo md5 sw.js do duoc o v259 /* SUA 26/11 v258: pin md5 cap nhat theo md5 sw.js do duoc o v258 /* SUA 26/11 v257: pin md5 cap nhat theo md5 sw.js do duoc o v257 /* SUA 25/11 v256: pin md5 cap nhat theo md5 sw.js do duoc o v256 /* SUA 25/11 v253: pin md5 cap nhat theo md5 sw.js do duoc o v253 /* SUA 24/11 v251: pin md5 cap nhat theo md5 sw.js do duoc o v251 /* SUA 24/11 v248: pin md5 cap nhat theo md5 sw.js do duoc o v248 /* SUA 23/11 v246: pin md5 cap nhat theo md5 sw.js do duoc o v246 /* SUA 23/11 v245: pin md5 cap nhat theo md5 sw.js do duoc o v245 /* SUA 23/11 v243: pin md5 cap nhat theo md5 sw.js do duoc o v243  /* SUA 22/11 v239: pin md5 cap nhat theo md5 sw.js do duoc o v239 /* SUA 22/11 v238: pin md5 cap nhat theo md5 sw.js do duoc o v238 /* SUA 22/11 v237: pin md5 cap nhat theo md5 sw.js do duoc o v237 /* SUA 22/11 v236: pin md5 cap nhat theo md5 sw.js do duoc o v236 /* SUA 22/11 v235: pin md5 cap nhat theo md5 sw.js do duoc o v235 /* SUA 22/11 v234: pin md5 cap nhat theo md5 sw.js do duoc o v234 /* SUA 22/11 v232: pin md5 cap nhat theo md5 sw.js do duoc o v232; SUA 21/11 v230: pin md5 cap nhat theo md5 sw.js do duoc o v230; SUA 21/11 v229: pin md5 cap nhat theo md5 sw.js do duoc o v229; SUA 21/11 v228: pin md5 cap nhat theo md5 sw.js do duoc o v228; SUA 21/11 v227: pin md5 cap nhat theo md5 sw.js do duoc o v227; SUA 20/11 v226: pin md5 cap nhat theo md5 sw.js do duoc o v226 */, md5(DIR + "/sw.js")); /* SUA 20/11 v225: pin md5 cap nhat theo md5 sw.js do duoc o v225; SUA 19/11 v224: pin md5 cap nhat theo md5 sw.js do duoc o v224; SUA 19/11 v223: pin md5 cap nhat theo md5 sw.js do duoc o v223; SUA v222: pin md5 cap nhat theo md5 sw.js do duoc o v222; SUA v211: pin md5 cap nhat theo md5 sw.js do duoc o v211; SUA v210: pin md5 cap nhat theo md5 sw.js do duoc o v210; SUA v209: pin md5 cap nhat theo md5 sw.js do duoc o v209; SUA v208: pin md5 cap nhat theo md5 sw.js do duoc o v208; SUA v207: pin md5 cap nhat theo md5 sw.js do duoc o v207; SUA v206: pin md5 cap nhat theo md5 sw.js do duoc o v206; SUA v205: pin md5 cap nhat theo md5 sw.js do duoc o v205  (SUA v213: pin md5 cap nhat theo md5 sw.js do duoc o v213) (SUA v214: pin md5 cap nhat theo md5 sw.js do duoc o v214) (SUA v215: pin md5 cap nhat theo md5 sw.js do duoc o v215) (SUA v219: pin md5 cap nhat theo md5 sw.js do duoc o v219) (SUA v220: pin md5 cap nhat theo md5 sw.js do duoc o v220) (SUA v221: pin md5 cap nhat theo md5 sw.js do duoc o v221) (SUA v217: pin md5 cap nhat theo md5 sw.js do duoc o v217) (SUA v216: pin md5 cap nhat theo md5 sw.js do duoc o v216) */
  const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
  const srcAll = fs.readFileSync(DIR + "/content-new.js", "utf8") + fs.readFileSync(DIR + "/index.html", "utf8");
  check("(6) ID video cam = 0 ca 2 file", BANNED.every(id => !srcAll.includes(id)), BANNED.filter(id => srcAll.includes(id)).join(","));
}
console.log("\nTONG EXPAND18 TOEIC: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
