// Test dot 17 PHAN A (31/10/2026): lap o mong HSK len >=10 bai/cap. CHI BAN NHAP.
// (1) Ma tran sau dot: Doc/Nghe/Noi/Viet moi o cap 1-6 deu = 10 (truoc: Doc 5/9/9/10/10/8,
// Nghe 5/10/10/8/9/10, Noi 10/8/9/8/8/8, Viet 10/7/9/6/6/7); in ro ma tran truoc/sau.
// (2) 41 bai moi dung so luong tung o, du truong, dap an hop le, why khong rong.
// (3) Probe 0 chu Han ngoai cap trong 41 bai moi (tap cho phep = chu Han trong han/col/ex
// cua cac the CONTENT.zhVocab co ma hsk <= cap; han-only se loai ca 的/是/吗/呢 nen
// khong dung — chung minh: bai cu L1/S1/W1 cung chi dat 0 theo dinh nghia han+col+ex).
// (4) 0 trung id/title/noi dung/cau hoi voi bai cu va trong dot moi.
// (5) ID video cam = 0 ca 2 file. (6) Du 4 dong push EXPAND17 (+1 dong push ngu phap).
// (7) node --check content-new.js chay rieng ngoai test (xem bao cao).
// Ngu phap: truoc 5/11/11/9/8/8 -> sau 11/11/12/10/8/8 (cap 1 +6, cap 3 +1, cap 4 +1).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand17_hsk.js
// KHONG chay full suite (dieu phoi vien chay cuoi dot); KHONG sua pin test cu.
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const html = fs.readFileSync(DIR + "/index.html", "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "tc", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {}, tcDone: {}, tcHard: [], tcMockTests: [] }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8") + "\n" +
  fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8") + "\n" +
  fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines + "\n" +
  ";window.__ZR=ZH_READING;window.__ZL=ZH_LISTENING;window.__ZS=ZH_SPEAK;window.__ZW=ZH_WRITE;window.__ZG=ZH_GRAMMAR;" +
  "window.__NR=ZH_READING_EXPAND17;window.__NL=ZH_LISTEN_EXPAND17;window.__NS=ZH_SPEAK_EXPAND17;" +
  "window.__NW=ZH_WRITE_EXPAND17;window.__NG=ZH_GRAMMAR_EXPAND17;window.__N18L=ZH_LISTEN_EXPAND18;window.__N214L=ZH_LISTEN_EXPAND_V214D;window.__N214W=ZH_WRITE_EXPAND_V214D;window.__V=CONTENT.zhVocab;");
const ZR = w.__ZR, ZL = w.__ZL, ZS = w.__ZS, ZW = w.__ZW, ZG = w.__ZG;
const NR = w.__NR, NL = w.__NL, NS = w.__NS, NW = w.__NW, NG = w.__NG, V = w.__V;
const N18L = w.__N18L; // DOT 18: 1 bai Nghe mock L1 (zh18-mock-l1) cung nam trong kho Nghe.
const N214L = w.__N214L, N214W = w.__N214W; // SUA v214 (d): 4 bai Nghe mock + 5 bai Viet mock, loai khoi ma tran truoc nhu N18L.
/* SUA 29/11 v266 W6: loai them khoi ma tran truoc nhu N18L/N214L (bai them SAU dot 17 khong thuoc trang thai truoc dot 17): W1 (6 bai doc tiankong + 1 bai doc yufa + 2 doan nghe dubai), W6 (4 bai doc/noi van hoa ZH, id sN-), 7 bai Viet luan chặng 6 s6-write-luan-*. */
const W6R = ["v266-s1-read-tiankong", "v266-s2-read-tiankong", "v266-s3-read-tiankong", "s4-read-tiankong", "s5-read-tiankong", "s6-read-tiankong", "s6-read-yufa", "s2-chunjie", "s3-zhongqiu", "s4-liyi", "s5-chizhuo"].map(id => ZR.find(x => x.id === id)).filter(Boolean); /* SUA 29/11 v266 pin: doi id v266-s4/s5/s6- -> sN- theo tien le W6; s1-s3 giu nguyen */
const W6L = ["s4-listen-dubai-1", "s4-listen-dubai-2"].map(id => ZL.find(x => x.id === id)).filter(Boolean); /* SUA 29/11 v266 pin: doi id v266-s4- -> s4- theo tien le W6 */
const W6S = ["s2-chunjie", "s3-zhongqiu", "s4-liyi", "s5-chizhuo-moicom"].map(id => ZS.find(x => x.id === id)).filter(Boolean); /* SUA 29/11 v266 pin: bai Noi s5 doi id s5-chizhuo -> s5-chizhuo-moicom (trung id voi bai Doc s5-chizhuo) */
const W6W = ["s6-write-luan-dulich", "s6-write-luan-mangxahoi", "s6-write-luan-ngoaingu", "s6-write-luan-thanhpho", "s6-write-luan-sach", "s6-write-luan-moitruong", "s6-write-luan-tet"].map(id => ZW.find(x => x.id === id)).filter(Boolean); /* SUA 29/11 v266 pin: doi id v266-s6- -> s6- theo tien le W6 */
/* SUA 05/12 v283: loai them bai moi v283 khoi ma tran truoc (bai them SAU dot 17, khong thuoc trang thai truoc dot 17): V13 7 bai Doc + 56 bai Nghe (id v283-), van hoa S4 s4-duanwujie (Doc + Noi). */
const V283R = ZR.filter(x => String(x.id || "").indexOf("v283-") === 0 || x.id === "s4-duanwujie");
const V283L = ZL.filter(x => String(x.id || "").indexOf("v283-") === 0);
/* SUA 05/12 v284: loai them 2 bai Nghe moi v284 khoi ma tran truoc (cap 3 +1, cap 4 +1). */
const V284L = ZL.filter(x => String(x.id || "").indexOf("v284-") === 0);
/* SUA 21/12 v311 run13-fix: loai them 10 bai L-08 ZH chang 1 khoi ma tran truoc (bai them SAU dot 17, khong thuoc trang thai truoc dot 17 — theo dung mau V283/V284): 6 bai Doc + 4 bai Nghe, id s1-*. */
const V311R = ZR.filter(x => ["s1-read-shenti", "s1-read-shangxue", "s1-read-zhoumo", "s1-read-gongyuan", "s1-read-yifu", "s1-read-shenti2"].indexOf(x.id) >= 0);
const V311L = ZL.filter(x => ["s1-listen-kanbing", "s1-listen-maiyifu", "s1-listen-zuoshenme", "s1-listen-jichang"].indexOf(x.id) >= 0);
const V283S = ZS.filter(x => x.id === "s4-duanwujie");
function cnt(arr, s) { return arr.filter(x => x.stage === s).length; }
function mat(arr) { return [1, 2, 3, 4, 5, 6].map(s => cnt(arr, s)).join("/"); }
function matOld(arr, nw) { const old = arr.filter(x => nw.indexOf(x) < 0); return [1, 2, 3, 4, 5, 6].map(s => cnt(old, s)).join("/"); }
{
  console.log("MA TRAN TRUOC: Doc " + matOld(ZR, NR) + " | Nghe " + matOld(ZL, NL) + " | Noi " + matOld(ZS, NS) + " | Viet " + matOld(ZW, NW) + " | Ngu phap " + matOld(ZG, NG));
  console.log("MA TRAN SAU:   Doc " + mat(ZR) + " | Nghe " + mat(ZL) + " | Noi " + mat(ZS) + " | Viet " + mat(ZW) + " | Ngu phap " + mat(ZG));
  check("Ma tran truoc dung nhu brief (SUA 21/12 v311 run13-fix: loai them 10 bai L-08 chang 1 (V311R/V311L) khoi ma tran truoc, theo mau V283/V284;  (SUA 31/10 dot expand18: tru ca bai Nghe mock L1 dot 18 khoi ma tran truoc; SUA v214 (d): tru them 4 bai Nghe mock + 5 bai Viet mock (d) khoi ma tran truoc; SUA 01/11 dot noi-dung-giai-tri: muc cum 7 chang 1 khong thuoc dot 17/18 nen van nam trong ma tran truoc: Doc 5->6, Nghe 5->7, Noi 10->11, Viet 10->11; SUA 29/11 v266 W6: loai them bai sau dot 17 (W1 tiankong/dubai/yufa, W6 van hoa, Viet luan v266) khoi ma tran truoc; SUA 05/12 v283: loai them bai moi v283 (V13 7 Doc/56 Nghe + s4-duanwujie Doc/Noi) khoi ma tran truoc; SUA 05/12 v284: loai them 2 bai Nghe moi v284 (v284-hsk3-l-p3-01 cap 3, v284-hsk4-l-p1-03 cap 4) khoi ma tran truoc)", matOld(ZR, NR.concat(W6R, V283R, V311R)) === "9/10/11/12/17/10" /* SUA 01/12 v270 V13: 7/9/11/12/15/10 -> 9/10/11/12/17/10 do +5 bai Doc (chang 1 +2, chang 2 +1, chang 5 +2), bai moi khong thuoc danh sach loai truoc dot 17 */ && matOld(ZL, NL.concat(N18L, N214L, W6L, V283L, V284L, V311L)) === "7/10/10/8/9/10" && matOld(ZS, NS.concat(W6S, V283S)) === "12/8/9/8/8/9" && matOld(ZW, NW.concat(N214W, W6W)) === "11/7/9/6/8/9",
    [matOld(ZR, NR), matOld(ZL, NL), matOld(ZS, NS), matOld(ZW, NW)].join(" | "));
  check("Ma tran sau: Doc 22/14/15/16/19/17 (SUA 21/12 v311 run13-fix: chang 1 16->22 do +6 bai Doc L-08, GĐ2) (SUA 05/12 v283: 15/13/14/14/19/14 -> 16/14/15/16/19/17 do +7 bai Doc V13 (chang 1/2/3/4/6: +1/+1/+1/+1/+3) +1 bai Doc van hoa S4 (s4-duanwujie chang 4); SUA 01/12 v270 V13: 13/12/14/14/17/14 -> 15/13/14/14/19/14 do +5 bai Doc; SUA 29/11 v268: V13 +10 bai Doc +2 bai Doc van hoa) (SUA 01/11 dot noi-dung-giai-tri: chang 1 10->11 do cum 7; SUA 29/11 v266 W1: +6 bai doc tiankong + 1 bai doc yufa; SUA 29/11 v266 W6: +4 bai doc van hoa chang 2-5)", mat(ZR) === "22/14/15/16/19/17", mat(ZR));
  check("Ma tran sau: Nghe 17/10/21/22/31/30; SUA 21/12 v311 run13-fix: chang 1 13->17 do +4 bai Nghe L-08, GĐ2; SUA 05/12 v284: chang 3 20->21, chang 4 21->22 do +2 bai Nghe moi v284 (SUA 05/12 v283: 13/10/10/13/11/12 -> 13/10/20/21/31/30 do +56 bai Nghe V13 (chang 3 +10, chang 4 +8, chang 5 +20, chang 6 +18); SUA 31/10 dot expand18: chang 1 = 11 do +1 bai Nghe mock L1 nam trong kho; SUA 01/11 dot noi-dung-giai-tri: chang 1 11->13 do cum 7; SUA v214 (d): chang 4/5/6 +1/+1/+2 do 4 bai Nghe mock; SUA 29/11 v266 W1: chang 4 +2 doan nghe dubai, 11->13)", mat(ZL) === "17/10/21/22/31/30", mat(ZL));
  check("Ma tran sau: Noi 12/11/11/12/11/11 (SUA 05/12 v283: 12/11/11/11/11/11 -> 12/11/11/12/11/11 do +1 bai Noi van hoa S4 (s4-duanwujie chang 4); SUA 29/11 v268: +2 bai Noi van hoa s1-cha/s6-changcheng) (SUA 01/11 dot noi-dung-giai-tri: chang 1 10->11 do cum 7; SUA 29/11 v266 W6: +4 bai noi van hoa chang 2-5)", mat(ZS) === "12/11/11/12/11/11", mat(ZS));
  check("Ma tran sau: Viet 11/10/10/13/13/20 (SUA 01/11 dot noi-dung-giai-tri: chang 1 10->11 do cum 7; SUA 03/11 dot (e2): chang 5/6 moi cap +2 bai Viet tu do; SUA v214 (d): chang 4/5/6 +3/+1/+1 do 5 bai Viet mock; SUA 29/11 v266: chang 6 +7 bai Viet luan s6-write-luan-*, 13->20)", mat(ZW) === "11/10/10/13/13/20", mat(ZW));
  check("Ma tran sau: Ngu phap 51/89/88/78/71/69 (SUA 29/12 v327: 48/84/83/76/71/66 -> 51/89/88/78/71/69 do +115 muc HSK 3.0 (+3/+5/+5/+2/+0/+3, +97 chang 7); SUA 01/11 dot noi-dung-giai-tri: chang 1 11->12 do cum 7; SUA 03/11 dot (e2): chang 5/6 moi cap +2 tram ngu phap; SUA 15/11 v192: +6/+8/+15/+22/+13/+10; SUA 15/11 v194: +5/+6/+1/+2/+2/+2 do +18 muc ngu phap; SUA 17/11 v213: +0/+5/+7/+4/+3/+5 do +24 muc ngu phap; SUA v218: +25/+51/+46/+38/+43/+39 do +242 muc ngu phap; SUA 23/11 v244: chang 2 81->84, chang 3 81->83 do +5 muc moi)", mat(ZG) === "51/89/88/78/71/69", mat(ZG));
}
{
  check("Mang moi Doc 9 (cap 1: 5, cap 2: 1, cap 3: 1, cap 6: 2)",
    NR.length === 9 && cnt(NR, 1) === 5 && cnt(NR, 2) === 1 && cnt(NR, 3) === 1 && cnt(NR, 6) === 2,
    NR.length + " / " + [1, 2, 3, 4, 5, 6].map(s => cnt(NR, s)).join("/"));
  check("Mang moi Nghe 8 (cap 1: 5, cap 4: 2, cap 5: 1)",
    NL.length === 8 && cnt(NL, 1) === 5 && cnt(NL, 4) === 2 && cnt(NL, 5) === 1,
    NL.length + " / " + [1, 2, 3, 4, 5, 6].map(s => cnt(NL, s)).join("/"));
  check("Mang moi Noi 9 (cap 2: 2, cap 3: 1, cap 4: 2, cap 5: 2, cap 6: 2)",
    NS.length === 9 && cnt(NS, 2) === 2 && cnt(NS, 3) === 1 && cnt(NS, 4) === 2 && cnt(NS, 5) === 2 && cnt(NS, 6) === 2,
    NS.length + " / " + [1, 2, 3, 4, 5, 6].map(s => cnt(NS, s)).join("/"));
  check("Mang moi Viet 15 (cap 2: 3, cap 3: 1, cap 4: 4, cap 5: 4, cap 6: 3)",
    NW.length === 15 && cnt(NW, 2) === 3 && cnt(NW, 3) === 1 && cnt(NW, 4) === 4 && cnt(NW, 5) === 4 && cnt(NW, 6) === 3,
    NW.length + " / " + [1, 2, 3, 4, 5, 6].map(s => cnt(NW, s)).join("/"));
  check("Tong 41 bai moi", NR.length + NL.length + NS.length + NW.length === 41);
  check("Mang moi Ngu phap 8 (cap 1: 6, cap 3: 1, cap 4: 1)",
    NG.length === 8 && cnt(NG, 1) === 6 && cnt(NG, 3) === 1 && cnt(NG, 4) === 1,
    NG.length + " / " + [1, 2, 3, 4, 5, 6].map(s => cnt(NG, s)).join("/"));
  check("ID moi deu tien to zh17-", [...NR, ...NL, ...NS, ...NW, ...NG].every(x => String(x.id).indexOf("zh17") === 0));
}
function qsValid(qs) {
  return qs && qs.length > 0 && qs.every(q => {
    const o = q.options || q.o;
    return q.q && o && o.length === 4 &&
      Number.isInteger(q.a) && q.a >= 0 && q.a < o.length && q.why && new Set(o).size === o.length;
  });
}
{
  check("Doc moi du truong, moi bai 5 cau, options 4, dap an hop le, why khong rong",
    NR.every(r => r.id && r.stage && r.title && r.topic && r.text && r.pinyin && r.vi && r.note &&
      r.questions.length === 5 && qsValid(r.questions)));
  check("Nghe moi du truong, moi bai 4 cau o[4] (SUA 14/12 v301 U1: bo yeu cau note boilerplate — note L0 'tu soan + giong may zh-CN' da ve 1 dong o Tro giup -> Cach tinh diem -> 'Diem HSK'; giu id/stage/title/topic/lines>=5 + 4 cau hop le)",
    NL.every(l => l.id && l.stage && l.title && l.topic && l.lines && l.lines.length >= 5 &&
      l.lines.every(x => x.sp && x.han && x.py && x.vi) &&
      l.questions.length === 4 && qsValid(l.questions)));
  check("Noi moi du truong, hook 1 cau, moi bai 5 luot han/pinyin/dich du (SUA 14/12 v301 U1: bo yeu cau note boilerplate S0 — da ve 1 dong o Tro giup; giu id/stage/title/topic/hook + 5 luot)",
    NS.every(s => s.id && s.stage && s.title && s.topic && s.hook &&
      s.lines.length === 5 && s.lines.every(l => l.sp && l.han && l.py && l.vi)));
  check("Viet moi du truong, kind order, words 5-6 tu, prompt + why du (SUA 14/12 v301 U1: bo yeu cau note boilerplate W0 — da ve 1 dong o Tro giup; giu id/stage/title/kind/prompt/why/words 5-6)",
    NW.every(x => x.id && x.stage && x.title && x.kind === "order" && x.prompt && x.why &&
      x.words && x.words.length >= 5 && x.words.length <= 6));
  check("Ngu phap moi du truong, quiz >=6 cau o[4], dap an hop le, why khong rong (SUA 23/11 v244: zh17g-quxiang 6->8 cau do FIX them quiz doi chieu GF)",
    NG.every(g => g.id && g.stage && g.title && g.hook && (g.examples || []).length >= 4 && g.speak && g.rule && g.tip && g.note &&
      g.quiz.length >= 6 && qsValid(g.quiz)));
}
{
  // Probe chu Han ngoai cap: tap cho phep = chu Han trong han/col/ex cua the vocab co hsk <= cap.
  function allowed(S) {
    const s = new Set();
    V.forEach(g => {
      if (parseInt(String(g.hsk).replace("HSK", "")) <= S) (g.cards || []).forEach(c => {
        ["han", "col", "ex"].forEach(f => { if (c[f]) for (const ch of c[f]) if (/[\u4e00-\u9fff]/.test(ch)) s.add(ch); });
      });
    });
    return s;
  }
  function hanChars(o) { const s = new Set(); for (const ch of JSON.stringify(o)) if (/[\u4e00-\u9fff]/.test(ch)) s.add(ch); return s; }
  function probe(arr, label, allowExtra) {
    const bad = [];
    arr.forEach(it => { const extra = (allowExtra && allowExtra[it.id]) || ""; const out = [...hanChars(it)].filter(c => !allowed(it.stage).has(c) && extra.indexOf(c) < 0); if (out.length) bad.push(it.id + ":" + out.join("")); });
    check("Probe 0 chu ngoai cap: " + label, bad.length === 0, bad.join(" | "));
  }
  probe(NR, "Doc moi 9 bai"); probe(NL, "Nghe moi 8 bai"); probe(NS, "Noi moi 9 bai"); probe(NW, "Viet moi 15 bai"); probe(NG, "Ngu phap moi 8 tram", { "zh17g-fangwei": "活惯纲" }); /* SUA 29/12 v327: zh17g-fangwei +ruleAdd HSK 3.0 #151 (partial) dua 3 chu ngoai cap HSK1: 活/惯 (vi du 生活习惯) + 纲 (chu HSK大纲 trong ghi nguon). Deu la noi dung HSK 3.0, cho phep dung 3 chu nay; chu ngoai cap moi se FAIL. */
}
{
  const oldR = ZR.filter(x => NR.indexOf(x) < 0), oldL = ZL.filter(x => NL.indexOf(x) < 0);
  const oldS = ZS.filter(x => NS.indexOf(x) < 0), oldW = ZW.filter(x => NW.indexOf(x) < 0), oldG = ZG.filter(x => NG.indexOf(x) < 0);
  const allOld = [...oldR, ...oldL, ...oldS, ...oldW, ...oldG];
  const idOld = new Set(allOld.map(x => x.id)), tOld = new Set(allOld.map(x => x.title));
  const qOld = new Set();
  allOld.forEach(x => { (x.questions || x.quiz || []).forEach(q => qOld.add(q.q)); });
  const newAll = [...NR, ...NL, ...NS, ...NW, ...NG];
  check("0 trung id/title voi bai cu", newAll.every(x => !idOld.has(x.id) && !tOld.has(x.title)));
  const tR = new Set(oldR.map(x => x.text)), qR = new Set(oldR.flatMap(x => (x.questions || []).map(q => q.q)));
  check("Doc moi 0 trung text/q voi kho cu", NR.every(r => !tR.has(r.text) && r.questions.every(q => !qR.has(q.q))));
  const hanL = new Set(oldL.flatMap(x => (x.lines || []).map(l => l.han))), qL = new Set(oldL.flatMap(x => (x.questions || []).map(q => q.q)));
  check("Nghe moi 0 trung luot thoai/q voi kho cu", NL.every(l => l.lines.every(x => !hanL.has(x.han)) && l.questions.every(q => !qL.has(q.q))));
  const hanS = new Set(oldS.flatMap(x => (x.lines || []).map(l => l.han)));
  check("Noi moi 0 trung luot thoai voi kho cu", NS.every(s => s.lines.every(l => !hanS.has(l.han))));
  const wOld = new Set(oldW.filter(x => x.kind === "order").map(x => (x.words || []).join("")));
  const pOld = new Set(oldW.map(x => x.prompt));
  check("Viet moi 0 trung chuoi tu/prompt voi kho cu", NW.every(x => !wOld.has(x.words.join("")) && !pOld.has(x.prompt)));
  const qGOld = new Set(oldG.flatMap(x => (x.quiz || []).map(q => q.q)));
  check("Ngu phap moi 0 trung cau quiz voi kho cu", NG.every(g => g.quiz.every(q => !qGOld.has(q.q))));
  const titles = newAll.map(x => x.title), ids = newAll.map(x => x.id);
  const qs = newAll.flatMap(x => (x.questions || x.quiz || []).map(q => q.q));
  check("0 trung trong dot moi (id + title + q)", new Set(ids).size === ids.length && new Set(titles).size === titles.length && new Set(qs).size === qs.length);
}
{
  const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("ID video cam = 0 ca 2 file", BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
  check("Du 4 dong push EXPAND17",
    cnt.includes("ZH_READING.push.apply(ZH_READING, ZH_READING_EXPAND17);") &&
    cnt.includes("ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND17);") &&
    cnt.includes("ZH_SPEAK.push.apply(ZH_SPEAK, ZH_SPEAK_EXPAND17);") &&
    cnt.includes("ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND17);"));
  check("Du dong push ngu phap EXPAND17",
    cnt.includes("ZH_GRAMMAR.push.apply(ZH_GRAMMAR, ZH_GRAMMAR_EXPAND17);"));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
