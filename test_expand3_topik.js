// Test dot bo sung 3 TOPIK 30/10/2026.
// Assert: (1) tong that: 49 bo/735 the, lo trinh 6+45+31+35=117 buoc;
// (2) thi thu II du 104 nhiem vu: Nghe 50 + Viet 4 (51/52/53/54) + Doc 50,
// dap an xoay khong don, tpEst2(50,50)=200, Viet tu cham khong cong diem tu dong;
// (3) tu moi slice(43,49): 6 bo/90 the (SUA 30/10 dot expand4: gioi han dung dot 3; dot 4 them v49-v85 sau do), du 5 truong, 0 trung kho cu,
// buoc v43-v48 chay duoc va nam dung chang truoc nut kiem tra;
// (4) man mock II: 104 nhiem vu + 180 phut, bat dau hien du Viet 51-54;
// (5) ID video cam = 0.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand3_topik.js
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
    fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
const w = loadWindow({ entrySkipped: true, track: "tp", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tpDone: {}, tpHard: [], tpMockTests: [] });
{
  const d = w.eval("({v: TP_VOCAB.length, vc: TP_VOCAB.reduce((a,s)=>a+s.cards.length,0), ml: TP_MOCK2_L.length, mr: TP_MOCK2_R.length, mw: TP_MOCK2_W.length, st: TP_STAGES.map((s)=>s.steps.length).join(','), tot: TP_STAGES.reduce((a,s)=>a+s.steps.length,0)})");
  check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 29/12 v324: 460->539 bo, 10373->14263 the do +79 bo/+3890 the NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TOPIK dot 3: 460 bo / 10373 the; SUA 19/12 v308: 324->427 bo, 4865->8807 the (A1e +3 bo, A2 +100 bo); SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848 (L14 drop 6 the TP trung khoang trang); SUA 05/12 v284: 4843->4854 (+11 the: set 8 'So dem va thoi gian' 15->26) (SUA 31/10 dot expand16: +80 bo cap 3-6)", d.v === 539 && d.vc === 14270, JSON.stringify(d));
  check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; SUA 21/12 v311 run13-fix: ch1 152->153, tong 980->981; SUA 22/12 W1-A: 981->1001 (bo v428 vao chang 1, L-08 GĐ2); TOPIK dot 3: lo trinh 13+153+138+50+139+168+165+175=1001; SUA 19/12 v308: 880->980 (ch1 +8, ch2 +6, ch4 +34, ch5 +52) (SUA 02/12 v275: gom lai 12 muc van hoa 3/chang 4-7 (dao nguoc v268)) (SUA 29/11 v266 W6: +12 van hoa, 868->880) (SUA 27/11 v263: +277 g-step TP, 540->817) (SUA 29/11 v266 W5: +32 o-step, +10 r-step, +4 l-step, b0 ve chang 0, 817->863) (SUA 29/11 v266 W5: +5 v-step the loi v319-v323, 863->868) (SỬA v136 đợt bài Nói TP: +16 bài Nói s0-s15, 517→533) (SỬA v172 F4: +7 buoc bien am b0-b6, 533→540) (SUA 01/11 dot noi-dung-giai-tri: +w2/w3/m1-m4) buoc (SUA 31/10 dot expand18: Cap1 72->79, Cap2 71->78, Nen tang 39->41) (SUA 30/10 dot expand5: +20 bo)", d.st === "14,157,138,50,146,174,212,223" && d.tot === 1114, JSON.stringify(d));
  check("TOPIK II dot 3: 50 Nghe + 50 Doc + 4 Viet = 104 nhiem vu (SUA 02/12 v272 R: Doc viet lai dung khoi de that, 52->50, 106->104)", d.ml === 50 && d.mr === 50 && d.mw === 4, JSON.stringify(d));
  const tasks = w.eval("TP_MOCK2_W.map(function(x){return x.task;}).sort(function(a,b){return a-b;}).join(',')");
  check("TOPIK II dot 3: Viet du 4 dang 51/52/53/54", tasks === "51,52,53,54", tasks);
  check("TOPIK II dot 3: Viet du truong (de bai + bai mau + tieu chi)", w.eval("TP_MOCK2_W.every(function(x){return x.prompt && x.model && x.why && x.criteria;})"));
  const m54 = w.eval("TP_MOCK2_W.filter(function(x){return x.task===54;})[0]");
  /* SUA 05/12 v284: bai mau Viet 54 do tong ky tu ke ca khoang trang theo chuan TOPIK (tieu chi + nhan trong model deu ghi '600-700 chu, dem ca khoang trang'), KHONG dem rieng am tiet Han - dem am tiet chi duoc 478 trong khi bai mau 663 ky tu (v284-31 viet lai do bai cu ~907 ky tu vuot khung). */
  const essay54 = m54.model.slice(m54.model.indexOf("'") + 1, m54.model.lastIndexOf("'"));
  const totLen54 = essay54.length;
  check("TOPIK II dot 3: bai mau Viet 54 dai 600-700 ky tu (dem ca khoang trang theo chuan TOPIK); SUA 05/12 v284: doi metric dem am tiet Han (478) sang dem tong ky tu ke ca khoang trang (663) - v284-31 viet lai bai mau do bai cu ~907 ky tu vuot khung", totLen54 >= 600 && totLen54 <= 700, String(totLen54));
  check("TOPIK II dot 3: tieu chi Viet 54 neu khoang 600-700 tu", String(m54.criteria).includes("600") && String(m54.criteria).includes("700"));
  const fields = w.eval("TP_MOCK2_L.concat(TP_MOCK2_R).every(function(q){return q.q && q.o && q.o.length===4 && q.a>=0 && q.a<4 && q.why;})");
  check("TOPIK II dot 3: Nghe/Doc du truong (4 lua chon + dap an + giai thich)", fields);
  const dist = w.eval("({l: [0,1,2,3].map(function(i){return TP_MOCK2_L.filter(function(q){return q.a===i;}).length;}), r: [0,1,2,3].map(function(i){return TP_MOCK2_R.filter(function(q){return q.a===i;}).length;})})");
  check("TOPIK II dot 3: dap an xoay khong don (moi vi tri 5-20)", dist.l.every(n => n >= 5 && n <= 20) && dist.r.every(n => n >= 5 && n <= 20), JSON.stringify(dist));
  const est = w.eval("tpEst2(50,50)");
  check("TOPIK II dot 3: tpEst2(50,50) = 200 (SUA 02/12 v272 R: mau so Doc 50)", est.l === 100 && est.r === 100 && est.total === 200, JSON.stringify(est));
  check("TOPIK II dot 3: tpEst2 chi nhan Nghe/Doc (Viet khong co tham so diem)", w.eval("tpEst2.length") === 2);
}
{
  const nv = w.eval("TP_VOCAB.slice(43,49)");
  check("TOPIK moi dot 3: 6 bo / 90 the", nv.length === 6 && nv.reduce((a, s) => a + s.cards.length, 0) === 90, nv.length + "/" + nv.reduce((a, s) => a + s.cards.length, 0));
  check("TOPIK moi dot 3: the du 5 truong", nv.every((s) => s.cards.every((c) => c.w && c.r && c.vi && c.ex && c.exv)));
  const oldWords = new Set(w.eval("TP_VOCAB.slice(0,43)").flatMap((s) => s.cards.map((c) => c.w)));
  const overlap = nv.flatMap((s) => s.cards.map((c) => c.w)).filter((x) => oldWords.has(x));
  check("TOPIK moi dot 3: 0 trung tu kho cu", overlap.length === 0, overlap.join(","));
  const allNew = nv.flatMap((s) => s.cards.map((c) => c.w));
  check("TOPIK moi dot 3: 0 trung trong dot moi", new Set(allNew).size === allNew.length);
  const metas = w.eval("[43,44,45,46,47,48].map(function(i){ return tpStepMeta('v'+i); })");
  check("TOPIK moi dot 3: buoc v43-v48 chay duoc qua tpStepMeta", metas.every((m) => m && m.kind === "vocab"), JSON.stringify(metas));
  const s2 = w.eval("TP_STAGES[2].steps"), s3 = w.eval("TP_STAGES[3].steps");
  check("TOPIK moi dot 3: v43-v46 o cap 2 truoc k2", ["v43", "v44", "v45", "v46"].every(v => s2.includes(v)) && s2.indexOf("v43") < s2.indexOf("k2"));
  check("TOPIK moi dot 3: v47,v48 o huong II truoc k3", ["v47", "v48"].every(v => s3.includes(v)) && s3.indexOf("v47") < s3.indexOf("k3"));
}
{
  w.eval("tpOpenMock2('practice')");
  const t = w.document.querySelector("#app").textContent;
  check("TOPIK II dot 3: man mock II ghi 104 nhiem vu + 2 dong ho 110/70 phut (SUA 02/12 v272 R: 106->104) (SUA 29/11 v268 V8+L7: bo dong ho don 180 phut, chia 2 buoi 110 + 70)",
    t.includes("104 nhiệm vụ") && t.includes("110 phút") && t.includes("70 phút") && !!w.document.querySelector("#tpMock2Start"), t.slice(0, 200));
  check("TOPIK II dot 3: man mock II ghi ro Viet tu cham, KHONG cong vao diem so",
    t.includes("tự chấm") && t.includes("KHÔNG cộng vào điểm số"), t.slice(0, 400));
  w.eval("document.getElementById('tpMock2Start').click()");
  const body = w.document.querySelector("#tpMock2Body").textContent;
  check("TOPIK II dot 3: bat dau hien Nghe + Doc + Viet 51-54",
    body.includes("Nghe 1:") && body.includes("Đọc 1:") && body.includes("Viết 51:") && body.includes("Viết 52:") && body.includes("Viết 53:") && body.includes("Viết 54:"), body.slice(0, 200));
  // Nop bai trang de dung dong ho interval (tpMockTimer) — khong thi tien trinh node khong thoat.
  w.eval("document.getElementById('tpMock2Submit').click()");
  const res = w.document.querySelector("#tpMock2Result").textContent;
  check("TOPIK II dot 3: nop bai trang luu moc + hien ket qua du cau",
    w.eval("state.tpMockTests.length") === 1 && res.includes("Kết quả thi thử TOPIK II đủ câu"), res.slice(0, 200));
}
{
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("TOPIK dot 3: ID video cam = 0 ca 2 file",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
