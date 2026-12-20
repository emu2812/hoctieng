// Test dot bo sung 15 VIEC 3 (31/10/2026): boi cho mong band/cap thap.
// Assert: (1) so bai sau: IELTS Doc moi band 2,0/2,5/3,0/3,5/4,0/4,5 = 10;
// Noi Band 0 = 10; Viet Band 0 = 10 bai moi (SUA 31/10 dot expand16: Bui chot dang Viet
// Band 0 "Chep + Dien cau mau", thay quyet cu giu 0 — quyet cu chi ap dung khi chua co
// dang bai rieng cho Band 0, nay da co dang rieng nen khong con giu 0 nua);
// HSK Doc cap 4/5 = 10; HSK Noi cap 1 = 10; HSK Viet cap 1 = 10.
// (2) mang moi: Doc 18 (3/2/2/3/4/4), Noi 8, HSK Doc 6, HSK Noi 9, HSK Viet 9;
// du truong, dap an hop le, why khong rong (mau cu deu co why).
// (3) 0 trung TRUC TIEP moi-vs-cu (title/text/q/han) theo dung lat cat; 0 trung trong dot moi.
// (4) ID video cam = 0 ca 2 file; du dong push viec 1, viec 2 va viec 3.
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_expand15_thin.js
// KHONG chay full suite (parent chay cuoi dot); KHONG sua pin test cu.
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
  ";window.__R=CONTENT.reading;window.__S=CONTENT.speaking;window.__W=CONTENT.writing;" +
  "window.__ZR=ZH_READING;window.__ZS=ZH_SPEAK;window.__ZW=ZH_WRITE;" +
  "window.__NR=IELTS_READ_EXPAND15_THIN;window.__NS=IELTS_SPEAK_EXPAND15_THIN;" +
  "window.__ZRR=ZH_READ_EXPAND15_THIN;window.__ZSS=ZH_SPEAK_EXPAND15_THIN;window.__ZWW=ZH_WRITE_EXPAND15_THIN;");
const R = w.__R, S = w.__S, W = w.__W, ZR = w.__ZR, ZS = w.__ZS, ZW = w.__ZW;
const NR = w.__NR, NS = w.__NS, ZRR = w.__ZRR, ZSS = w.__ZSS, ZWW = w.__ZWW;
function cnt(arr, key, val) { return arr.filter(x => String(x[key]) === String(val)).length; }
{
  const exp = { "Band 2,0": 10, "Band 2,5": 10, "Band 3,0": 11, "Band 3,5": 10, "Band 4,0": 11, "Band 4,5": 11 };
  const got = {}; Object.keys(exp).forEach(b => got[b] = cnt(R, "level", b));
  check("Viec 3: IELTS Doc moi band 2,0-4,5 = 10 (truoc 7/8/8/7/6/6); SUA 06/12 v285: 3,0/4,0/4,5: 10->11 do +4 bai Doc van hoa v285-012 (moi bai vao 1 band 3,0/4,0/4,5/7,0)",
    Object.keys(exp).every(b => got[b] === exp[b]), JSON.stringify(got));
  check("Viec 3: IELTS Noi Band 0 = 10 (truoc 2)", cnt(S, "band", "Band 0") === 10, String(cnt(S, "band", "Band 0")));
  check("Viec 3: IELTS Viet Band 0 = 10 bai moi Chep + Dien (SUA 31/10 dot expand16: Bui chot dang moi, thay quyet cu giu 0)",
    cnt(W, "band", "Band 0") === 10, String(cnt(W, "band", "Band 0")));
  check("Viec 3: HSK Doc cap 4 = 16, cap 5 = 19 (truoc 7/7; SUA 05/12 v283: cap 4 14->16 do +1 bai Doc V13 HSK4 P3 +1 bai Doc van hoa S4; SUA 01/12 v270 V13: cap 5 17->19 do +2 bai HSK5 P1; SUA 29/11 v268: cap4 +2 paixu, cap5 +5 duanwen V13; SUA 29/11 v266 W1: +1 bai doc tiankong moi cap; SUA 29/11 v266 W6: +1 bai doc van hoa moi cap)",
    cnt(ZR, "stage", 4) === 16 && cnt(ZR, "stage", 5) === 19, cnt(ZR, "stage", 4) + "/" + cnt(ZR, "stage", 5));
  check("Viec 3: HSK Noi cap 1 = 12 (truoc 1), HSK Viet cap 1 = 11 (truoc 1) (SUA 29/11 v268: Noi cap1 +s1-cha van hoa L11) (SUA 01/11 dot noi-dung-giai-tri: +cum 7 chang 1)",
    cnt(ZS, "stage", 1) === 12 && cnt(ZW, "stage", 1) === 11, cnt(ZS, "stage", 1) + "/" + cnt(ZW, "stage", 1));
}
{
  check("Viec 3: mang moi Doc 18 bai", NR.length === 18, String(NR.length));
  const brk = { "Band 2,0": 3, "Band 2,5": 2, "Band 3,0": 2, "Band 3,5": 3, "Band 4,0": 4, "Band 4,5": 4 };
  const ok = Object.keys(brk).every(b => NR.filter(x => x.level === b).length === brk[b]);
  check("Viec 3: mang moi Doc chia band 3/2/2/3/4/4", ok, JSON.stringify(Object.keys(brk).map(b => NR.filter(x => x.level === b).length)));
  check("Viec 3: mang moi Noi Band 0 = 8 bai", NS.length === 8, String(NS.length));
  check("Viec 3: mang moi HSK Doc 6 (cap 4: 3, cap 5: 3), Noi 9, Viet 9",
    ZRR.length === 6 && ZRR.filter(x => x.stage === 4).length === 3 && ZRR.filter(x => x.stage === 5).length === 3 &&
    ZSS.length === 9 && ZWW.length === 9, [ZRR.length, ZSS.length, ZWW.length].join("/"));
}
function qsValid(qs, minOpts) {
  // Doc dung truong "options", cac loai khac dung "o" — chap ca hai, nhu mau cu.
  return qs && qs.length > 0 && qs.every(q => {
    const o = q.options || q.o;
    return q.q && o && o.length >= minOpts &&
      Number.isInteger(q.a) && q.a >= 0 && q.a < o.length && q.why &&
      new Set(o).size === o.length;
  });
}
{
  check("Viec 3: Doc moi du truong, moi bai 5 cau, dap an hop le, why khong rong",
    NR.every(r => r.level && r.title && r.topic && r.text && r.translation && (r.phrases || []).length >= 4 &&
      r.questions.length === 5 && qsValid(r.questions, 3)));
  check("Viec 3: Noi moi du truong, Part 1, >=5 luot hoi thoai kem dich, quiz 3 cau",
    NS.every(s => s.partNum === 1 && s.part === "Part 1" && s.band === "Band 0" && s.topic && s.topicStd &&
      s.lines.length >= 5 && s.lines.every(l => l.who && l.en && l.vi) && s.quiz.length === 3 && qsValid(s.quiz, 3)));
  check("Viec 3: HSK Doc moi du truong, moi bai 5 cau, dap an hop le, why khong rong",
    ZRR.every(r => r.id && r.stage && r.title && r.topic && r.text && r.pinyin && r.vi &&
      r.questions.length === 5 && qsValid(r.questions, 4)));
  check("Viec 3: HSK Noi moi du truong, moi bai 5 luot, han/pinyin/dich du",
    ZSS.every(s => s.id && s.stage === 1 && s.title && s.topic && s.hook &&
      s.lines.length === 5 && s.lines.every(l => l.sp && l.han && l.py && l.vi)));
  check("Viec 3: HSK Viet moi du truong, kind fill, moi bai 4 cau, dap an hop le, why khong rong",
    ZWW.every(x => x.id && x.stage === 1 && x.title && x.kind === "fill" && x.prompt &&
      x.questions.length === 4 && qsValid(x.questions, 4)));
}
{
  // 0 trung TRUC TIEP moi-vs-cu: cu = toan bo kho tru cac object moi (so theo tham chieu).
  const oldR = R.filter(x => NR.indexOf(x) < 0), oldS = S.filter(x => NS.indexOf(x) < 0);
  const oldZR = ZR.filter(x => ZRR.indexOf(x) < 0), oldZS = ZS.filter(x => ZSS.indexOf(x) < 0), oldZW = ZW.filter(x => ZWW.indexOf(x) < 0);
  const tR = new Set(oldR.map(x => x.title)), txR = new Set(oldR.map(x => x.text)), qR = new Set(oldR.flatMap(x => (x.questions || []).map(q => q.q)));
  const dupR = NR.filter(r => tR.has(r.title) || txR.has(r.text) || r.questions.some(q => qR.has(q.q)));
  check("Viec 3: Doc moi 0 trung title/text/q voi kho cu", dupR.length === 0, dupR.map(r => r.title).join(","));
  const tS = new Set(oldS.map(x => x.topic)), enS = new Set(oldS.flatMap(x => (x.lines || []).map(l => l.en)));
  const dupS = NS.filter(s => tS.has(s.topic) || s.lines.some(l => enS.has(l.en)));
  check("Viec 3: Noi moi 0 trung topic/luot thoai voi kho cu", dupS.length === 0, dupS.map(s => s.topic).join(","));
  const tZR = new Set(oldZR.map(x => x.title)), txZR = new Set(oldZR.map(x => x.text)), qZR = new Set(oldZR.flatMap(x => (x.questions || []).map(q => q.q)));
  const dupZR = ZRR.filter(r => tZR.has(r.title) || txZR.has(r.text) || r.questions.some(q => qZR.has(q.q)));
  check("Viec 3: HSK Doc moi 0 trung title/text/q voi kho cu", dupZR.length === 0, dupZR.map(r => r.title).join(","));
  const idZS = new Set(oldZS.map(x => x.id)), tZS = new Set(oldZS.map(x => x.title)), hanZS = new Set(oldZS.flatMap(x => (x.lines || []).map(l => l.han)));
  const dupZS = ZSS.filter(s => idZS.has(s.id) || tZS.has(s.title) || s.lines.some(l => hanZS.has(l.han)));
  check("Viec 3: HSK Noi moi 0 trung id/title/luot thoai voi kho cu", dupZS.length === 0, dupZS.map(s => s.title).join(","));
  const idZW = new Set(oldZW.map(x => x.id)), tZW = new Set(oldZW.map(x => x.title)), qZW = new Set(oldZW.flatMap(x => (x.questions || []).map(q => q.q)));
  const dupZW = ZWW.filter(x => idZW.has(x.id) || tZW.has(x.title) || x.questions.some(q => qZW.has(q.q)));
  check("Viec 3: HSK Viet moi 0 trung id/title/q voi kho cu", dupZW.length === 0, dupZW.map(x => x.title).join(","));
  const titles = NR.map(r => r.title).concat(ZRR.map(r => r.title), ZSS.map(r => r.title), ZWW.map(r => r.title));
  const qs = NR.flatMap(r => r.questions.map(q => q.q)).concat(ZRR.flatMap(r => r.questions.map(q => q.q)), ZWW.flatMap(x => x.questions.map(q => q.q)));
  check("Viec 3: 0 trung trong dot moi (title + q)", new Set(titles).size === titles.length && new Set(qs).size === qs.length);
}
{
  const BANNED = ["VJsg658r_rw", "lOQZo57VCtg", "UKAd3wGYY1Q", "ju7JtM8Kugc", "quIMChzYwWY", "UGs850ewUdk", "fw3GO01-YMA"];
  const idx = fs.readFileSync(DIR + "/index.html", "utf8");
  const cnt = fs.readFileSync(DIR + "/content-new.js", "utf8");
  check("Viec 3: ID video cam = 0 ca 2 file (gom 2 ID khong dung lai)",
    BANNED.every(id => !idx.includes(id) && !cnt.includes(id)));
  check("Viec 3: du dong push viec 1 (TC_LISTEN/TC_READ EXPAND15)",
    cnt.includes("TC_LISTEN.push.apply(TC_LISTEN, TC_LISTEN_EXPAND15);") && cnt.includes("TC_READ.push.apply(TC_READ, TC_READ_EXPAND15);"));
  check("Viec 3: du dong push viec 2 (ngu phap + Nghe dai Band 0)",
    cnt.includes("Mai đi chợ mua đồ") && cnt.includes("Chào hỏi + to be: I am / You are / He is / She is"));
  check("Viec 3: du dong push viec 3, va push ZH moi nam TRUOC IIFE xoay dap an",
    cnt.includes("CONTENT.reading.push.apply(CONTENT.reading, IELTS_READ_EXPAND15_THIN);") &&
    cnt.includes("CONTENT.speaking.push.apply(CONTENT.speaking, IELTS_SPEAK_EXPAND15_THIN);") &&
    cnt.includes("ZH_READING.push.apply(ZH_READING, ZH_READ_EXPAND15_THIN);") &&
    cnt.includes("ZH_SPEAK.push.apply(ZH_SPEAK, ZH_SPEAK_EXPAND15_THIN);") &&
    cnt.includes("ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND15_THIN);") &&
    cnt.indexOf("ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND15_THIN);") < cnt.indexOf("ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND3);"));
}
console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
if (fail) process.exitCode = 1;
