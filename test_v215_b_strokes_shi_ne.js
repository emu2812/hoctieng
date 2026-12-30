/* Probe v215 (b) — kiem chung ZH_STROKES SAU KHI chen 2 muc 是 + 呢 (368 -> 370).
   Chay (tren ban sao da ap, mac dinh):
     NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v215_b_strokes_shi_ne.js
   Mac dinh: BASE = thu muc nay (nhap da ap); ORIG = ~/workspace/backup-v215-pre
   (nhap v214 that, 368 muc, de doi chieu append-only: 368 muc cu khong doi thu tu).
   PROBE_ORIG van ghi de duoc khi can doi chieu voi goc khac.
   Harness: config.js + content.js tu ~/workspace/english-web-standalone (live),
   content-new.js + inline scripts trong index.html + g71_*.js tu BASE.
   Khong day live. */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || __dirname;
const ORIG = process.env.PROBE_ORIG || resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v215-pre"); // SUA v215 4b: goc mac dinh = backup-v215-pre (v214 that, 368 muc); truoc day ORIG mac dinh = chinh nhap nen chay tren nhap da ap ra 17/18 (artifact harness, khong phai loi that).
const LIVE = process.env.PROBE_LIVE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(path.join(BASE, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(LIVE, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(LIVE, "content.js"), "utf8");
const contentNewSrc = guardP(fs.readFileSync(path.join(BASE, "content-new.js"), "utf8"));
const origNewSrc = guardP(fs.readFileSync(path.join(ORIG, "content-new.js"), "utf8"));
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71 = fs.readdirSync(BASE).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(BASE, f), "utf8")).join("\n;\n");

let pass = 0, fail = 0; const failures = [];
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (backup) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu (voi ban hien tai khong co muc nao thieu nen khong doi hanh vi). */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}

function loadStrokes(src, tag) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + src + "\n" + inlines + "\n;\n" + g71 +
    "\n;window.__ZH_STROKES = (typeof ZH_STROKES!=='undefined'?ZH_STROKES:null); window.__ZH_WRITE_VIDEOS = (typeof ZH_WRITE_VIDEOS!=='undefined'?ZH_WRITE_VIDEOS:null); window.__LIST = (typeof zhStrokesList==='function'?zhStrokesList():null);");
  return { S: w.__ZH_STROKES, V: w.__ZH_WRITE_VIDEOS, LIST: w.__LIST };
}

const { S, V, LIST } = loadStrokes(contentNewSrc, "new");
const orig = loadStrokes(origNewSrc, "orig");
const O = orig.S;

/* ---- A. Tong so + 2 muc moi o cuoi (append-only) ---- */
check("SUA 30/12 v328: 2120->3076 (+956 so do net); ZH_STROKES.length = 2120 (439 cu + 1676 moi + 5 moi S2-1/S2-3 26/12) (SUA 18/11 v219: 370 -> 439, +69 chu HSK1; SUA 21/11 v229: 439 -> 2115, +1676 chu HSK2-6; SUA 26/12: 2115 -> 2120)", S && S.length === 3076, "got " + (S && S.length));
check("nhap goc v214 van 368 muc (doi chieu)", O && O.length === 368, "got " + (O && O.length));
check("368 muc cu giu nguyen thu tu han (append-only)",
  O && S && O.every((e, i) => S[i].han === e.han),
  "first diff at " + (O && S ? O.findIndex((e, i) => S[i].han !== e.han) : "?"));
check("2 muc moi nam cuoi, dung thu tu 是 roi 呢",
  S && S[368].han === "是" && S[369].han === "呢",
  "got " + (S && S[368].han + "/" + S[369].han));
check("khong trung chu", new Set(S.map(e => e.han)).size === S.length);

/* ---- B. 2 muc moi du 7 truong + noi dung dung SPEC ---- */
const FIELDS = ["han", "py", "vi", "src", "note", "st", "d"];
const shi = S.find(e => e.han === "是"), ne = S.find(e => e.han === "呢");
check("是 + 呢 moi muc du dung 7 truong han,py,vi,src,note,st,d",
  [shi, ne].every(e => e && Object.keys(e).length === 7 && FIELDS.every(f => f in e)));
check("是: py=shì, vi=là, src dung mau HSK1",
  shi && shi.py === "shì" && shi.vi === "là" && shi.src === "Từ HSK1: 是 (shì — là)" && shi.note === "",
  "got " + JSON.stringify(shi && { py: shi.py, vi: shi.vi, src: shi.src, note: shi.note }));
check("呢: py=ne (thanh nhe la dang goc), vi dung the tu HSK1",
  ne && ne.py === "ne" && ne.vi === "trợ từ (còn… thì sao)" && ne.src === "Từ HSK1: 呢 (ne — trợ từ (còn… thì sao))" && ne.note === "",
  "got " + JSON.stringify(ne && { py: ne.py, vi: ne.vi, src: ne.src, note: ne.note }));
check("是: 9 net theo GF 0023-2020 (251112134)",
  shi && JSON.stringify(shi.st) === JSON.stringify(["竖", "横折", "横", "横", "横", "竖", "横", "撇", "捺"]),
  "got " + JSON.stringify(shi && shi.st));
check("呢: 8 net theo GF 0023-2020 (25151335), net cuoi 竖弯钩 (xem SPEC §3b)",
  ne && JSON.stringify(ne.st) === JSON.stringify(["竖", "横折", "横", "横折", "横", "撇", "撇", "竖弯钩"]),
  "got " + JSON.stringify(ne && ne.st));
check("st.length == d.length o 2 muc moi",
  [shi, ne].every(e => e && e.st.length === e.d.length));
check("duong d 2 muc moi chi dung M/L/Q, toa do 0..100",
  [shi, ne].every(e => e && e.d.every(p => !/[CAZ]/.test(p) &&
    p.split(/[\s,]+/).filter(t => /^-?\d+$/.test(t)).every(n => { const v = +n; return v >= 0 && v <= 100; }))));
check("ten net 2 muc moi deu da co trong 368 muc cu (khong them ten net moi)",
  (() => {
    const old = new Set(); O.forEach(e => e.st.forEach(n => old.add(n)));
    return [shi, ne].every(e => e.st.every(n => old.has(n)));
  })());

/* ---- C. Text "370 chu" o ca 3 cho trong index.html ---- */
check('index.html: "3.077 chữ" dung 3 cho + "3.076 chữ" dung 3 cho (trong nhan moi), khong con "370 chữ" (SUA 30/12 v328: 2.121->3.077, 2.120->3.076) (SUA 05/12 v284 v284-18: 2.115->2.117 chu Han rieng biet, them chu 〇 + 姻; SUA 18/11 v219: 370 -> 439; SUA v304 S2: +1 "2.115 chữ" o tieu de nhom Viet Luyen tap "Viết — 77 bài + 2.115 chữ"; SUA 26/12: 2117->2121, 2115->2120)',
  (htmlSrc.match(/3.077 chữ/g) || []).length === 3 && (htmlSrc.match(/3.076 chữ/g) || []).length === 3 && (htmlSrc.match(/370 chữ/g) || []).length === 0,
  "3077x" + (htmlSrc.match(/3.077 chữ/g) || []).length + " 3076x" + (htmlSrc.match(/3.076 chữ/g) || []).length + " 370x" + (htmlSrc.match(/370 chữ/g) || []).length);
check("SUA 30/12 v328: 2120->3076 (+956 so do net); zhStrokesList().length = 2120 (duong render) (SUA 18/11 v219: 370 -> 439; SUA 21/11 v229: 439 -> 2115; SUA 26/12: 2115 -> 2120)", LIST && LIST.length === 3076, "got " + (LIST && LIST.length));

/* ---- D. Video (khong doi, khong bia) ---- */check("khong muc moi nao co truong video",
  [shi, ne].every(e => e && !("video" in e) && !("videoId" in e) && !("vid" in e)));
check("ZH_WRITE_VIDEOS 2119 muc, 是/呢 DA co video (SUA 24/11 v248; SUA 26/12: 2109->2119)",
  V && Object.keys(V).length === 2119 && V["是"] && V["呢"],
  "count=" + (V && Object.keys(V).length));
// Chuoi cam QT-09: kiem su hien dien ma khong viet literal vao file nay.
const banned = ["W", "av2", "Vec2"].join("");
check("chuoi cam QT-09 = 0 trong content-new.js + index.html (ban sao)",
  !contentNewSrc.includes(banned) && !htmlSrc.includes(banned));

console.log(`\n${pass} PASS, ${fail} FAIL` + (failures.length ? " :: " + failures.join("; ") : ""));
process.exit(fail ? 1 : 0);
