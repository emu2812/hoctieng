// DRAFT — test bien cho ham uoc luong IBT TOPIK (v285) — CHI DO, KHONG SUA HAM.
// Ham nam trong index.html (v278): tpEstIBT1 / tpEstIBT2 / tpLevelMinIBT.
//   tpEstIBT1(lc,rc): nl=nr=26; l=Math.round(lc/26*200); r=Math.round(rc/26*200);
//     total=l+r; level: total>=236 "TOPIK I cấp 2", >=121 "TOPIK I cấp 1", else "chưa đạt cấp 1".
//   tpEstIBT2(lc,rc): nl=nr=30; l=Math.round(lc/30*200); r=Math.round(rc/30*200);
//     total=l+r; levelMin=tpLevelMinIBT(total).
//   tpLevelMinIBT(total): ap truc tiep nguong /600 cua NIIED len tong /400:
//     >=431 cap 6, >=361 cap 5, >=291 cap 4, >=191 cap 3, else "Chưa đạt".
//   NIIED cham theo IRT, khong co cong thuc cong khai — day la uoc luong
//   trong so deu noi bo; test chi kiem hanh vi bien cua ham hien tai.
// Luu y da kiem chung bang node (truoc khi viet test):
//   - Gia tri tung phan IBT1 (k=0..26): 0,8,15,23,31,38,46,54,62,69,77,85,92,100,108,115,123,131,138,146,154,162,169,177,185,192,200
//     => tong 121/236 KHONG dat duoc: max <121 la 116, min >=121 la 123; max <236 la 231, min >=236 la 238.
//   - Gia tri tung phan IBT2 (k=0..30): 0,7,13,20,27,33,40,47,53,60,67,73,80,87,93,100,107,113,120,127,133,140,147,153,160,167,173,180,187,193,200
//     => max <191 la 187, min >=191 la 193; max <291 la 287, min >=291 la 293;
//        max <361 la 360, min >=361 la 366; tong toi da 400 < 431 => cap 6 toi thieu
//        KHONG BAO GIO dat duoc chi tu Nghe+Doc (can them diem Viet).
//   - Khong co truong hop .5 dung: 200k/13 va 20k/3 khong bao gio co phan le .5
//     (phan le la boi cua 1/13 va 1/3) => Math.round chi lam tron len/xuong binh thuong.
//   - Cau bo trong / thieu cau: submit() chi dem answers["L"+i]===q.a / answers["R"+i]===q.a;
//     key chua tra loi la undefined => khong dem (tinh nhu sai, 0 diem, khong co diem tung phan).
//   - Chuoi levelMin co dang "Cấp tối thiểu chắc chắn: cấp N (...; nếu Viết tốt có thể
//     lên cấp N+1–6)" nen KIEM CAP PHAI NEO DAU CHUOI (/^Cấp tối thiểu chắc chắn: cấp N/):
//     /cấp N/ khong neo se khop nham vao cum "có thể lên cấp ..." (bay test C5/C8/C10/D1/D2
//     lan chay dau — loi test, khong phai loi ham; da sua sang regex neo dau chuoi).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_ibt_boundary_v285.js
//   tai ~/workspace/ielts-rebuild/ (file goc nhap; da move tu scratch-fix20261202/v285/ibt_boundary_DRAFT.js).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const doc = w.document;
const e1 = (lc, rc) => get("tpEstIBT1(" + lc + "," + rc + ")");
const e2 = (lc, rc) => get("tpEstIBT2(" + lc + "," + rc + ")");

// ---------- A. IBT1: nguong cap (tong 121/236 khong dat duoc — bien that 116/123 va 231/238) ----------
check("A1 IBT1(0,0)=0 chua dat", (function () { const e = e1(0, 0); return e.total === 0 && e.l === 0 && e.r === 0 && e.level === "chưa đạt cấp 1"; })(), JSON.stringify(e1(0, 0)));
check("A2 IBT1(8,7)=116 chua dat (max <121)", (function () { const e = e1(8, 7); return e.total === 116 && e.l === 62 && e.r === 54 && e.level === "chưa đạt cấp 1"; })(), JSON.stringify(e1(8, 7)));
check("A3 IBT1(16,0)=123 cap 1 (min >=121)", (function () { const e = e1(16, 0); return e.total === 123 && e.l === 123 && e.r === 0 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(e1(16, 0)));
check("A4 IBT1(0,16)=123 cap 1 (doi xung L/R)", (function () { const e = e1(0, 16); return e.total === 123 && e.l === 0 && e.r === 123 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(e1(0, 16)));
check("A5 IBT1(16,14)=231 cap 1 (max <236)", (function () { const e = e1(16, 14); return e.total === 231 && e.l === 123 && e.r === 108 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(e1(16, 14)));
check("A6 IBT1(16,15)=238 cap 2 (min >=236)", (function () { const e = e1(16, 15); return e.total === 238 && e.l === 123 && e.r === 115 && e.level === "TOPIK I cấp 2"; })(), JSON.stringify(e1(16, 15)));
check("A7 IBT1(15,15)=230 cap 1 (duoi 236)", (function () { const e = e1(15, 15); return e.total === 230 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(e1(15, 15)));
check("A8 IBT1(26,0)=200 cap 1 (chi Nghe toi da)", (function () { const e = e1(26, 0); return e.total === 200 && e.l === 200 && e.r === 0 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(e1(26, 0)));
check("A9 IBT1(0,26)=200 cap 1 (chi Doc toi da)", (function () { const e = e1(0, 26); return e.total === 200 && e.l === 0 && e.r === 200 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(e1(0, 26)));
check("A10 IBT1(26,26)=400 cap 2 (toi da)", (function () { const e = e1(26, 26); return e.total === 400 && e.l === 200 && e.r === 200 && e.level === "TOPIK I cấp 2"; })(), JSON.stringify(e1(26, 26)));
check("A11 IBT1(13,13)=200 cap 1", (function () { const e = e1(13, 13); return e.total === 200 && e.l === 100 && e.r === 100 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(e1(13, 13)));

// ---------- B. IBT1: lam tron tung phan (Math.round; khong co .5 dung vi 200k/13) ----------
check("B1 IBT1(1,0): l=8 (7.69 lam tron len)", e1(1, 0).l === 8, JSON.stringify(e1(1, 0)));
check("B2 IBT1(2,0): l=15 (15.38 lam tron xuong)", e1(2, 0).l === 15, JSON.stringify(e1(2, 0)));
check("B3 IBT1(4,0): l=31 (30.77 lam tron len)", e1(4, 0).l === 31, JSON.stringify(e1(4, 0)));
check("B4 IBT1(8,0): l=62 (61.54 lam tron len)", e1(8, 0).l === 62, JSON.stringify(e1(8, 0)));
check("B5 IBT1(15,0): l=115 (115.38 lam tron xuong)", e1(15, 0).l === 115, JSON.stringify(e1(15, 0)));
check("B6 IBT1(16,0): l=123 (123.08 lam tron xuong)", e1(16, 0).l === 123, JSON.stringify(e1(16, 0)));
check("B7 IBT1: khong co k nao cho phan le dung .5 (200k/13)", (function () { for (let k = 0; k <= 26; k++) { const f = (k / 26 * 200) % 1; if (Math.abs(f - 0.5) < 1e-9) return false; } return true; })());
check("B8 IBT1: total = l+r dung, khong lam tron them o tong", (function () { const e = e1(16, 15); return e.total === e.l + e.r && e.total === 238; })(), JSON.stringify(e1(16, 15)));

// ---------- C. IBT2: nguong cap toi thieu (bien that 187/193, 287/293, 360/366; 431 khong toi) ----------
check("C1 IBT2(0,0)=0 Chua dat", (function () { const e = e2(0, 0); return e.total === 0 && /Chưa đạt/.test(e.levelMin); })(), JSON.stringify(e2(0, 0)));
check("C2 IBT2(28,0)=187 Chua dat (max <191)", (function () { const e = e2(28, 0); return e.total === 187 && e.l === 187 && e.r === 0 && /Chưa đạt/.test(e.levelMin); })(), JSON.stringify(e2(28, 0)));
check("C3 IBT2(29,0)=193 cap 3 toi thieu (min >=191)", (function () { const e = e2(29, 0); return e.total === 193 && e.l === 193 && /cấp 3/.test(e.levelMin); })(), JSON.stringify(e2(29, 0)));
check("C4 IBT2(0,29)=193 cap 3 toi thieu (doi xung L/R)", (function () { const e = e2(0, 29); return e.total === 193 && e.r === 193 && /cấp 3/.test(e.levelMin); })(), JSON.stringify(e2(0, 29)));
check("C5 IBT2(13,30)=287 cap 3 (max <291)", (function () { const e = e2(13, 30); return e.total === 287 && e.l === 87 && e.r === 200 && /^Cấp tối thiểu chắc chắn: cấp 3 \(tổng thật ≥191/.test(e.levelMin); })(), JSON.stringify(e2(13, 30)));
check("C6 IBT2(14,30)=293 cap 4 toi thieu (min >=291)", (function () { const e = e2(14, 30); return e.total === 293 && e.l === 93 && /cấp 4/.test(e.levelMin); })(), JSON.stringify(e2(14, 30)));
check("C7 IBT2(22,22)=294 cap 4 toi thieu", (function () { const e = e2(22, 22); return e.total === 294 && e.l === 147 && e.r === 147 && /cấp 4/.test(e.levelMin); })(), JSON.stringify(e2(22, 22)));
check("C8 IBT2(24,30)=360 cap 4 (max <361)", (function () { const e = e2(24, 30); return e.total === 360 && e.l === 160 && /^Cấp tối thiểu chắc chắn: cấp 4 \(tổng thật ≥291/.test(e.levelMin); })(), JSON.stringify(e2(24, 30)));
check("C9 IBT2(26,29)=366 cap 5 toi thieu (min >=361)", (function () { const e = e2(26, 29); return e.total === 366 && e.l === 173 && e.r === 193 && /cấp 5/.test(e.levelMin); })(), JSON.stringify(e2(26, 29)));
check("C10 IBT2(30,30)=400 cap 5 toi thieu (toi da, khong len cap 6)", (function () { const e = e2(30, 30); return e.total === 400 && e.l === 200 && e.r === 200 && /^Cấp tối thiểu chắc chắn: cấp 5 \(tổng thật ≥361/.test(e.levelMin); })(), JSON.stringify(e2(30, 30)));
check("C11 IBT2(15,15)=200 cap 3 toi thieu", (function () { const e = e2(15, 15); return e.total === 200 && /cấp 3/.test(e.levelMin); })(), JSON.stringify(e2(15, 15)));
check("C12 IBT2(14,14)=186 Chua dat (<191)", (function () { const e = e2(14, 14); return e.total === 186 && /Chưa đạt/.test(e.levelMin); })(), JSON.stringify(e2(14, 14)));

// ---------- D. tpLevelMinIBT truc tiep: bien +-1 quanh 191/291/361/431 ----------
check("D1 tpLevelMinIBT: 190 Chua / 191 cap3 / 290 cap3 / 291 cap4",
  /^Chưa đạt/.test(get("tpLevelMinIBT(190)")) && /^Cấp tối thiểu chắc chắn: cấp 3 \(tổng thật ≥191/.test(get("tpLevelMinIBT(191)")) && /^Cấp tối thiểu chắc chắn: cấp 3 \(tổng thật ≥191/.test(get("tpLevelMinIBT(290)")) && /^Cấp tối thiểu chắc chắn: cấp 4 \(tổng thật ≥291/.test(get("tpLevelMinIBT(291)")));
check("D2 tpLevelMinIBT: 360 cap4 / 361 cap5 / 430 cap5 / 431 cap6",
  /^Cấp tối thiểu chắc chắn: cấp 4 \(tổng thật ≥291/.test(get("tpLevelMinIBT(360)")) && /^Cấp tối thiểu chắc chắn: cấp 5 \(tổng thật ≥361/.test(get("tpLevelMinIBT(361)")) && /^Cấp tối thiểu chắc chắn: cấp 5 \(tổng thật ≥361/.test(get("tpLevelMinIBT(430)")) && /^Cấp tối thiểu chắc chắn: cấp 6 \(tổng thật ≥431/.test(get("tpLevelMinIBT(431)")));
check("D3 tpLevelMinIBT: 0 Chua dat / 600 cap6", /Chưa đạt/.test(get("tpLevelMinIBT(0)")) && /cấp 6/.test(get("tpLevelMinIBT(600)")));
check("D4 tpLevelMinIBT(431) la cap 6 nhung tpEstIBT2 khong bao gio toi 431 (max 400)",
  /cấp 6/.test(get("tpLevelMinIBT(431)")) && e2(30, 30).total === 400 && e2(30, 30).total < 431);

// ---------- E. IBT2: lam tron tung phan (khong co .5 dung vi 20k/3) ----------
check("E1 IBT2(1,0): l=7 (6.67 lam tron len)", e2(1, 0).l === 7, JSON.stringify(e2(1, 0)));
check("E2 IBT2(2,0): l=13 (13.33 lam tron xuong)", e2(2, 0).l === 13, JSON.stringify(e2(2, 0)));
check("E3 IBT2(7,0): l=47 (46.67 lam tron len)", e2(7, 0).l === 47, JSON.stringify(e2(7, 0)));
check("E4 IBT2(8,0): l=53 (53.33 lam tron xuong)", e2(8, 0).l === 53, JSON.stringify(e2(8, 0)));
check("E5 IBT2(15,0): l=100 chinh xac (khong lam tron)", e2(15, 0).l === 100, JSON.stringify(e2(15, 0)));
check("E6 IBT2(29,0): l=193 (193.33 lam tron xuong)", e2(29, 0).l === 193, JSON.stringify(e2(29, 0)));
check("E7 IBT2: khong co k nao cho phan le dung .5 (20k/3)", (function () { for (let k = 0; k <= 30; k++) { const f = (k / 30 * 200) % 1; if (Math.abs(f - 0.5) < 1e-9) return false; } return true; })());
check("E8 IBT2: total = l+r dung, khong lam tron them o tong", (function () { const e = e2(29, 29); return e.total === e.l + e.r && e.total === 386; })(), JSON.stringify(e2(29, 29)));

// ---------- F. GHI NHAN hanh vi ngoai mien (ham khong clamp / khong kiem tra dau vao) ----------
// Day la hanh vi hien tai, khong phai loi: submit() chi truyen 0..26 / 0..30.
// Neu sau nay them clamp, cac check nay se FAIL co chu dich va can cap nhat cung ham.
check("F1 GHI NHAN: tpEstIBT1(27,26)=408 cap 2 (vuot 26 cau, khong clamp)", (function () { const e = e1(27, 26); return e.l === 208 && e.total === 408 && e.level === "TOPIK I cấp 2"; })(), JSON.stringify(e1(27, 26)));
check("F2 GHI NHAN: tpEstIBT2(31,30)=407 cap 5 (vuot 30 cau, khong clamp)", (function () { const e = e2(31, 30); return e.l === 207 && e.total === 407 && /cấp 5/.test(e.levelMin); })(), JSON.stringify(e2(31, 30)));
check("F3 GHI NHAN: tpEstIBT1(-1,0): l=-8, total=-8, chua dat (am, khong clamp)", (function () { const e = e1(-1, 0); return e.l === -8 && e.total === -8 && e.level === "chưa đạt cấp 1"; })(), JSON.stringify(e1(-1, 0)));
check("F4 GHI NHAN: tpEstIBT1(12.5,0): l=96 (so thap phan khong bi chan)", e1(12.5, 0).l === 96, JSON.stringify(e1(12.5, 0)));

// ---------- G. UI: cau bo trong = khong dem (submit chi dem answers[key]===q.a) ----------
w.eval("tpOpenMockIBT1('home')");
doc.getElementById("tpIBT1Start").click();
(function () {
  const L = get("TP_MOCK_IBT1_L");
  for (let i = 0; i < 8; i++) {
    const btn = doc.querySelector('.tpoptIBT1[data-qi="L' + i + '"][data-oi="' + L[i].a + '"]');
    if (btn) btn.click();
  }
  // Bo trong: khong cham gi o phan Doc (26 cau) + 18 cau Nghe con lai.
})();
doc.getElementById("tpIBT1Submit").click();
check("G1 IBT1 UI: bo trong 44/52 cau -> Nghe 8/26, Doc 0/26", /Nghe: 8\/26 câu \(điểm thô\) · Đọc: 0\/26 câu \(điểm thô\)/.test(doc.getElementById("tpIBT1Result").innerHTML), (doc.getElementById("tpIBT1Result").textContent || "").slice(0, 160));
check("G2 IBT1 UI: bo trong -> diem 62/400, chua dat cap 1", /Điểm ước lượng: 62\/400 — chưa đạt cấp 1/.test(doc.getElementById("tpIBT1Result").innerHTML), (doc.getElementById("tpIBT1Result").textContent || "").slice(0, 160));
check("G3 IBT1 UI: cau bo trong hien '(Bạn chưa đúng)' o phan xem lai", (doc.getElementById("tpIBT1Result").innerHTML.match(/\(Bạn chưa đúng\)/g) || []).length === 44, "got " + (doc.getElementById("tpIBT1Result").innerHTML.match(/\(Bạn chưa đúng\)/g) || []).length);
check("G4 IBT1 UI: nut Nop bi khoa sau khi nop", doc.getElementById("tpIBT1Submit").disabled === true);

w.eval("if(tpMockTimer){clearInterval(tpMockTimer);tpMockTimer=null;} tpOpenMockIBT2('home')");
doc.getElementById("tpIBT2Start").click();
(function () {
  const L = get("TP_MOCK_IBT2_L");
  for (let i = 0; i < 29; i++) {
    const btn = doc.querySelector('.tpoptIBT2[data-qi="L' + i + '"][data-oi="' + L[i].a + '"]');
    if (btn) btn.click();
  }
  // Bo trong: 1 cau Nghe + toan bo 30 cau Doc + 3 nhiem vu Viet (Viet khong cong diem).
})();
doc.getElementById("tpIBT2Submit").click();
check("G5 IBT2 UI: bo trong 31 cau trac nghiem -> Nghe 29/30, Doc 0/30", /Nghe: 29\/30 câu \(điểm thô\) · Đọc: 0\/30 câu \(điểm thô\)/.test(doc.getElementById("tpIBT2Result").innerHTML), (doc.getElementById("tpIBT2Result").textContent || "").slice(0, 200));
check("G6 IBT2 UI: bo trong -> diem 193/400, cap 3 toi thieu (bien 191)", /Điểm ước lượng Nghe \+ Đọc: 193\/400/.test(doc.getElementById("tpIBT2Result").innerHTML) && /Cấp tối thiểu chắc chắn: cấp 3/.test(doc.getElementById("tpIBT2Result").innerHTML), (doc.getElementById("tpIBT2Result").textContent || "").slice(0, 300));
check("G7 IBT2 UI: nut Nop bi khoa sau khi nop", doc.getElementById("tpIBT2Submit").disabled === true);

// ---------- H. Van ban hien thi hien tai (doi chieu cho de xuat chen dong moi) ----------
check("H1 IBT1 ket qua: ghi dung bien hien thi 123/238", /tổng hiển thị đạt được gần nhất là 123 \(cấp 1\) và 238 \(cấp 2\)/.test(htmlSrc), "xem index.html:34175");
check("H2 IBT2 ket qua: ghi dung bien hien thi 193/293/366", /cấp tối thiểu 3 từ 193, cấp 4 từ 293, cấp 5 từ 366/.test(htmlSrc));
check("H3 Dong de xuat chen DA co tren UI (2 lan: ket qua IBT1 + IBT2): 'Điểm IBT ước lượng dựa trên thang điểm chính thức'", (htmlSrc.match(/Điểm IBT ước lượng dựa trên thang điểm chính thức/g) || []).length === 2, "da co " + (htmlSrc.match(/Điểm IBT ước lượng dựa trên thang điểm chính thức/g) || []).length + " lan");
check("H4 Intro IBT1+IBT2 da co cau tuong duong: 'NIIED không công bố điểm từng câu IBT'", (htmlSrc.match(/NIIED không công bố điểm từng câu IBT/g) || []).length === 2, "got " + (htmlSrc.match(/NIIED không công bố điểm từng câu IBT/g) || []).length + " lan");

// ---------- I. Fallback khi mang cau hoi chua dinh nghia (lam CUOI CUNG: set undefined khong khoi phuc duoc) ----------
w.eval("TP_MOCK_IBT1_L = undefined; TP_MOCK_IBT1_R = undefined; TP_MOCK_IBT2_L = undefined; TP_MOCK_IBT2_R = undefined;");
check("I1 Fallback: TP_MOCK_IBT1_* undefined -> van dung nl=nr=26, (13,13)=200 cap 1", (function () { const e = e1(13, 13); return e.total === 200 && e.l === 100 && e.r === 100 && e.level === "TOPIK I cấp 1"; })(), JSON.stringify(e1(13, 13)));
check("I2 Fallback: TP_MOCK_IBT2_* undefined -> van dung nl=nr=30, (29,0)=193 cap 3", (function () { const e = e2(29, 0); return e.total === 193 && /cấp 3/.test(e.levelMin); })(), JSON.stringify(e2(29, 0)));

w.eval("if(tpMockTimer){clearInterval(tpMockTimer);tpMockTimer=null;}");
console.log("TOTAL " + total + " FAIL " + fails);
process.exit(fails ? 1 : 0);
