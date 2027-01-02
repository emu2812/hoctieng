/* v256: SOI 130 MUC NGU PHAP TP (TOPIK) + 7 BAI BIEN AM — doc noi dung that.
   Ket qua soi (scratch-v256/verdicts_tp_all.json): DUNG 110 / SAI 19 / CHUA_CHAC 1 / THIEU 0 trong kho.
   SAI 19 muc: idx 5, 24, 30, 46, 48, 59, 60, 65, 103, 104, 113, 114, 115, 117, 121, 122, 123, 126, 127.
   SAI bien am 1 bai: TP_SANDHI idx 2 "Cang hoa" — 3 vi du ghi sai truong RR (hakkyo/gukppap/jaktta
   la cach doc, RR chuan la hakgyo/gukbap/jakda — QT-07). CHUA_CHAC 1 muc: idx 120 (nhieu "ca chep hoa rong").
   Da sua trong web (44 ops, scratch-v256/apply_tp_patches.py): 19 muc SAI + sandhi 2 (3 RR) + sandhi 5
   them vi du ㅌ→ㅊ (붙이다 → 부치다). TP_GRAMMAR 130 muc / 780 quiz khong doi; TP_SANDHI 7 bai.
   KEM THEO (de danh v255): 2 than cau L3 ZH — v218-l3-08 idx5 (them "MUC DICH" vao than cau) +
   v218-l3-15 idx1 (them "thai do lanh nhat, tho o" vao than cau); chi sua text q/why, khong dong o/a.
   BAY XOAY DAP AN: IIFE cuoi content-new.js xoay quiz `a` luc nap — probe CHI kiem theo TOA DO RUNTIME
   (jsdom eval) va theo NOI DUNG dap an dung, KHONG parse file tho.
   Ghi chu con lai (khong sua o v256): idx 121 + idx 127 rule van liet cum tuong duong day du
   ("mo kim day be" / "di dau cung phai giu le") — dung o phan day; quiz chi con 1 lua chon dung
   trong so do nen khong mau thuan. THIEU (muc TOPIK I-II quan trong chua co) chi ghi vao hang doi,
   chua them o v256. Cache: sw.js ielts-cache-v263 (assert am dang an toan v262===0 && v263===1) (SUA 27/11 v263).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v256_tp_grammar.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }

const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
check("sw.js CACHE_VERSION v269 (am phu dinh v268===0 && v269===1) (SUA 27/11 v263); SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359",
  (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1,
  "v268=" + (swSrc.match(/ielts-cache-v304/g) || []).length + " v269=" + (swSrc.match(/ielts-cache-v359/g) || []).length);

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.matchMedia = () => ({ matches: false, addListener() {}, removeListener: () => {} });
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8")
  + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8")
  + "\n" + inlines
  + "\n;window.__C=CONTENT;");
const G = w.eval("TP_GRAMMAR"), S = w.eval("TP_SANDHI"), ZH = w.eval("ZH_GRAMMAR");

check("TP_GRAMMAR 325 muc (SUA 27/11 v263: 203 -> 305, +102 muc TOPIK con thieu; SUA v259: 130 -> 203, +73 muc TOPIK con thieu)", G.length === 327, G.length);
check("SUA 31/12 v332: quiz TP 1950->1962 do +2 muc x 6 cau A13; TP_GRAMMAR quiz 1962 cau (SUA 27/11 v263: 1218 -> 1830, +612; SUA v259: 780 -> 1218, +438)", G.reduce((n, g) => n + g.quiz.length, 0) === 1962);
check("TP_SANDHI 7 bai", S.length === 7, S.length);

// idx 5 — Noi cau 고/지만/그래서: bo lap + bo 아서/어서, them 그래서 dung dau cau sau
const g5 = G[5];
check("5 rule co 그래서 dung dau cau sau, khong con 아서/어서", g5.rule.includes("그래서 đứng đầu câu sau") && !g5.rule.includes("아서/어서 gắn vào"));
check("5 ex2 그래서", g5.examples[2].s === "비가 와요. 그래서 집에 있어요.");
check("5 quiz2 dap an dung la cau 그래서 (SUA 01/01 v333: quiz TP 3->4 lua chon, them lua chon thu 4 vao cuoi)", g5.quiz[2].o[g5.quiz[2].a] === "비가 와요. 그래서 집에 있어요." && g5.quiz[2].o.length === 4);
check("5 quiz5 dap an dung 그래서", g5.quiz[5].o[g5.quiz[5].a] === "그래서");

// idx 24 — 에도 불구하고: dong tu/tinh tu qua khu phai danh tu hoa bang -음
const g24 = G[24];
check("24 rule -았/었음에도 불구하고", g24.rule.includes("았/었음에도 불구하고") && !/\+ 았\/었에도/.test(g24.rule));
check("24 ex0 왔음", g24.examples[0].s.includes("비가 왔음에도 불구하고"));
check("24 ex1 어려웠음", g24.examples[1].s.includes("어려웠음에도 불구하고"));
check("24 quiz0 stem 왔음", g24.quiz[0].q.includes("비가 왔음___"));
check("24 quiz2 dap an dung 피곤했음", g24.quiz[2].o[g24.quiz[2].a] === "피곤했음에도 불구하고 그는 공부했습니다.");
check("24 quiz4 stem 없었음", g24.quiz[4].q.includes("시간이 없었음에도 불구하고"));
check("24 quiz5 dap an dung 돈이 적었음", g24.quiz[5].o[g24.quiz[5].a] === "돈이 적었음에도 불구하고 그는 저축했습니다.");
check("24 khong con 왔에도/했에도/었에도 trong muc", !JSON.stringify(g24).includes("왔에도") && !JSON.stringify(g24).includes("했에도") && !JSON.stringify(g24).includes("었에도"));

// idx 30 / 46 / 48 / 59 / 60 / 65
check("30 quiz3 stem 한국 어___ (khong thua khoang trang)", G[30].quiz[3].q.includes("'한국어___ 공부해요.'") && G[30].quiz[3].o[G[30].quiz[3].a] === "한국어도");
check("46 quiz1 nhieu 때, dap an dung 데", G[46].quiz[1].o.includes("한국어를 배우는 때 시간이 걸려요.") && G[46].quiz[1].o[G[46].quiz[1].a] === "한국어를 배우는 데 시간이 걸려요.");
check("48 quiz3 nhieu 'chinh minh', dap an dung 'mua giup toi'", G[48].quiz[3].o.includes("Đã mua cho chính mình.") && G[48].quiz[3].o[G[48].quiz[3].a] === "Đã mua giúp tôi.");
check("59 quiz1 stem -조차, dap an dung 이름조차", G[59].quiz[1].q.includes("dùng mẫu -조차") && G[59].quiz[1].o[G[59].quiz[1].a] === "그는 이름조차 몰라요.");
check("60 quiz1 stem -마저, dap an dung 돈마저", G[60].quiz[1].q.includes("dùng mẫu -마저") && G[60].quiz[1].o[G[60].quiz[1].a] === "돈마저 다 썼어요.");
check("65 quiz4 why 받침 ㄹ (khong con 'nguyen am ㅏ')", G[65].quiz[4].why.includes("받침 ㄹ") && !G[65].quiz[4].why.includes("nguyên âm ㅏ"));

// SUA 15/12 v302 (TP-8): Thanh ngu quiz2 khong con meta-dap an "cả hai đều đúng" — hoi "may cach", dap an "Hai cách" (AUDIT_NGU_PHAP_V302.md TP-8; REPORT_GR_TP.md §TP-8; probe jsdom: 5/5 muc q="Trong bai nay, tuc ngu co may cach dien dat Viet tuong duong?" a="Hai cách")
for (const i of [114, 117, 122, 123, 126]) {
  check(i + " quiz2 a='Hai cách' (SUA 15/12 v302 TP-8)", G[i].quiz[2].o[G[i].quiz[2].a] === "Hai cách", JSON.stringify(G[i].quiz[2].o) + " a=" + G[i].quiz[2].a);
}
// Thanh ngu: nhieu da sua
check("103 quiz5 nhieu 'nao cung sua cham cung duoc'", G[103].quiz[5].o.includes("'소 잃고 외양간 고친다고, 나중에 천천히 고쳐도 돼요.'"));
check("103 rule khong con lap 2 lan 'Quy tắc dùng'", (G[103].rule.match(/Quy tắc dùng/g) || []).length === 1);
check("104 quiz2 nhieu 'lời nói gió bay'", G[104].quiz[2].o.includes("lời nói gió bay") && !G[104].quiz[2].o.includes("tai vách mạch rừng"));
check("113 rule+explain khong con 'tiền mất tật mang'", !G[113].rule.includes("tiền mất tật mang") && !G[113].explain.includes("tiền mất tật mang"));
check("115 quiz2 nhieu 'vất vả trăm bề'", G[115].quiz[2].o.includes("vất vả trăm bề") && !G[115].quiz[2].o.includes("dễ như trở bàn tay"));
check("121 quiz2 nhieu 'dễ như trở bàn tay' (thay 'mò kim đáy bể')", G[121].quiz[2].o.includes("dễ như trở bàn tay") && !G[121].quiz[2].o.includes("mò kim đáy bể"));
check("127 quiz4 nhieu 'uống nước lạnh cho tỉnh táo'", G[127].quiz[4].o.includes("uống nước lạnh cho tỉnh táo") && !G[127].quiz[4].o.includes("đi đâu cũng phải giữ lễ"));
check("120 quiz4 nhieu 'mương nhỏ không có cá', dap an dung 'rồng bay lên từ mương'", G[120].quiz[4].o.includes("mương nhỏ không có cá") && !G[120].quiz[4].o.includes("cá chép hóa rồng") && G[120].quiz[4].o[G[120].quiz[4].a] === "rồng bay lên từ mương");

// Bien am
check("sandhi2 RR hakgyo/gukbap/jakda (QT-07)", S[2].examples[0].rr === "hakgyo" && S[2].examples[1].rr === "gukbap" && S[2].examples[2].rr === "jakda");
check("sandhi5 them vi du ㅌ→ㅊ 붙이다 → 부치다", S[5].examples.length === 3 && S[5].examples.some(e => e.w === "붙이다" && e.read === "부치다" && e.rr === "buchida")); /* SUA 25/11 parent: chi 3 vi du — shape f4-sandhi-shape (v172) bat buoc dung 3; bo 해돋이 giu 같이/굳이/붙이다 */

// 2 than cau L3 ZH (de danh v255)
const l3a = ZH.find(x => x.id === "v218-l3-08"), l3b = ZH.find(x => x.id === "v218-l3-15");
check("L3-08 idx5 than cau co MỤC ĐÍCH, a dung la cau 为了", l3a && l3a.quiz[5].q.includes("MỤC ĐÍCH dậy sớm") && l3a.quiz[5].o[l3a.quiz[5].a] === "我为了学中文，每天早起");
check("L3-15 idx1 than cau co 'lạnh nhạt, thờ ơ', a dung 不冷不热", l3b && l3b.quiz[1].q.includes("lạnh nhạt, thờ ơ") && l3b.quiz[1].o[l3b.quiz[1].a] === "不冷不热");

console.log("TOTAL: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
process.exit(fails ? 1 : 0);