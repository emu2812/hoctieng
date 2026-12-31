/* Probe v216 (2) — kiem chung ZH_STROKES SAU KHI sua 15 nhan net
   (6 -> 竖弯钩, 9 -> 竖提) tren ban SAO content-new.js.
   Chay:
     PROBE_CONTENT_NEW=<ban sao da sua> PROBE_ORIG=<ban sao pre-v216> \
     NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v216_stroke_labels.js
   Mac dinh: CONTENT_NEW = content-new.js trong thu muc nay (ban sao da sua),
   ORIG = content-new.js.pre-v216 trong thu muc nay (md5 goc cfbebfa3...).
   Harness: config.js + content.js tu ~/workspace/english-web-standalone (live),
   content-new.js + inline scripts trong index.html + g71_*.js tu ~/workspace/ielts-rebuild.
   Chi doc nhap that; khong day live. */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const BASE = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const LIVE = process.env.PROBE_LIVE || "/home/hatch/workspace/ielts-rebuild";
const CONTENT_NEW = process.env.PROBE_CONTENT_NEW || path.join(__dirname, "content-new.js");
const ORIG = process.env.PROBE_ORIG || resolveBackupPath("/home/hatch/workspace/luu-tru-web-cu/backup-v216-pre/content-new.js"); // SUA coordinator v216: goc mac dinh = backup-v216-pre (nhu test_v215_b)
const htmlSrc = fs.readFileSync(path.join(BASE, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(LIVE, "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(LIVE, "content.js"), "utf8");
const contentNewSrc = guardP(fs.readFileSync(CONTENT_NEW, "utf8"));
const origNewSrc = guardP(fs.readFileSync(ORIG, "utf8"));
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

function loadStrokes(src) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(configSrc + "\n" + contentSrc + "\n" + src + "\n" + inlines + "\n;\n" + g71 +
    "\n;window.__ZH_STROKES = (typeof ZH_STROKES!=='undefined'?ZH_STROKES:null);");
  return w.__ZH_STROKES;
}

const S = loadStrokes(contentNewSrc);
const O = loadStrokes(origNewSrc);
const byHan = (arr) => { const m = {}; arr.forEach(e => { m[e.han] = e; }); return m; };
const Sm = byHan(S), Om = byHan(O);
const stAt = (e, i) => (e && e.st ? e.st[i - 1] : undefined);

/* ---- A. Tong so + thu tu khong doi ---- */
check("ZH_STROKES.length = 3076 (SUA 18/11 v219: 370 -> 439, +69 chu HSK1; SUA 21/11 v229: 439 -> 2115, +1676 chu HSK2-6; SUA 26/12 v320 GA-fix: 2115->2120, +5 muc net moi S2-1/S2-3 26/12: 亥/凳/姻/帖/瓦; SUA 30/12 v328: 2120->3076, +956 muc net moi chang 7 HSK7)", S && S.length === 3076, "got " + (S && S.length));
check("ban goc pre-v216 van 370 muc (doi chieu)", O && O.length === 370, "got " + (O && O.length));
check("370 muc giu nguyen thu tu han", O && S && O.every((e, i) => S[i].han === e.han),
  "first diff at " + (O && S ? O.findIndex((e, i) => S[i].han !== e.han) : "?"));
check("khong trung chu", new Set(S.map(e => e.han)).size === S.length);
check("st.length == d.length o moi muc", S.every(e => (e.st || []).length === (e.d || []).length));

/* ---- B. 15 net sua dung vi tri + dung ten moi ---- */
const FIXED = [
  ["背", 5, "竖弯钩"], ["视", 8, "竖弯钩"], ["觉", 9, "竖弯钩"], ["说", 9, "竖弯钩"],
  ["远", 4, "竖弯钩"], ["饱", 8, "竖弯钩"],
  ["饱", 3, "竖提"], ["钟", 5, "竖提"], ["钢", 5, "竖提"], ["钱", 5, "竖提"],
  ["铁", 5, "竖提"], ["饭", 3, "竖提"], ["饺", 3, "竖提"], ["饿", 3, "竖提"], ["馆", 3, "竖提"],
];
FIXED.forEach(([ch, idx, name]) => {
  check(`${ch} #${idx} = ${name} (truoc: 竖折折钩)`,
    stAt(Sm[ch], idx) === name && stAt(Om[ch], idx) === "竖折折钩",
    `got ${stAt(Sm[ch], idx)} (goc ${stAt(Om[ch], idx)})`);
});
// Cac net khac trong 14 muc sua giu nguyen + duong d giu nguyen.
const FIXED_CHARS = [...new Set(FIXED.map(f => f[0]))];
check("14 muc sua: cac net khac giu nguyen ten (SUA 22/11 v232: 说 #2 横折钩->横折提 theo chuan bo 讠; SUA 31/12 v331: 饭 #6 横折->横撇 + 5 chu 饣 #2 横折->横钩)",
  FIXED_CHARS.every(ch => {
    const fixedIdx = new Set(FIXED.filter(f => f[0] === ch).map(f => f[1]));
    return Sm[ch].st.every((n, i) => fixedIdx.has(i + 1) || n === Om[ch].st[i] || (ch === "说" && i === 1 && n === "横折提") || (ch === "饭" && i === 5 && n === "横撇") || (["饭", "饱", "饺", "饿", "馆"].indexOf(ch) !== -1 && i === 1 && n === "横钩"));
  }), "bad: " + FIXED_CHARS.filter(ch => {
    const fixedIdx = new Set(FIXED.filter(f => f[0] === ch).map(f => f[1]));
    return !Sm[ch].st.every((n, i) => fixedIdx.has(i + 1) || n === Om[ch].st[i] || (ch === "说" && i === 1 && n === "横折提") || (ch === "饭" && i === 5 && n === "横撇") || (["饭", "饱", "饺", "饿", "馆"].indexOf(ch) !== -1 && i === 1 && n === "横钩"));
  }).join(","));
check("14 muc sua: duong d (d) giu nguyen",
  FIXED_CHARS.every(ch => JSON.stringify(Sm[ch].d) === JSON.stringify(Om[ch].d)));

/* ---- C. Dem chuoi trong file text doi dung so luong ---- */
const count = (src, s) => src.split(s).length - 1;
check("chuoi 竖折折钩: 23 -> 160 (SUA 21/11 v229: 8 -> 137, +129 net tu 1676 chu moi; SUA 26/12 v320 GA-fix: 137->134, -3 do 77 fix doi ten net: ST-009 纠#4 + ST-036 钩#5 竖折折钩->竖提, ST-013 纸#5 竖折折钩->斜钩; SUA 30/12 v328: 134->160, -25 do 25 chu cu 钅/饣 doi ten net 竖折折钩->竖提 +51 net tu 956 chu moi chang 7)", count(contentNewSrc, "竖折折钩") === 160 && count(origNewSrc, "竖折折钩") === 23,
  `got ${count(origNewSrc, "竖折折钩")} -> ${count(contentNewSrc, "竖折折钩")}`);
check("chuoi 竖弯钩: 37 -> 269 (SUA 18/11 v219: 43 -> 54, +11 net tu 69 chu moi; SUA 21/11 v229: 54 -> 171, +117 net tu 1676 chu moi; SUA 26/12 v320 GA-fix: 171->169, -2 do 77 fix: ST-006 滚#11 + ST-033 辉#6 竖弯钩->竖提; SUA 30/12 v328: 169->269, +100 net tu 956 chu moi chang 7)", count(contentNewSrc, "竖弯钩") === 269 && count(origNewSrc, "竖弯钩") === 37,
  `got ${count(origNewSrc, "竖弯钩")} -> ${count(contentNewSrc, "竖弯钩")}`);
check("chuoi 竖提: 5 -> 143 (SUA 18/11 v219: 14 -> 17, +3 net tu 69 chu moi; SUA 21/11 v229: 17 -> 50, +33 net tu 1676 chu moi; SUA 20/12 v308 Dot B verifier: 50 -> 54, +4 net tu 4 chu ho 长 斜钩->竖提 theo GF 0023-2020; SUA 26/12 v320 GA-fix: 54->62, +6 do 77 fix (ST-006 滚#11, ST-009 纠#4, ST-012 纸#5, ST-033 辉#6, ST-036 钩#5, ST-037 链#5 doi ten net ve 竖提) +2 do muc net moi 瓦 S2-1/S2-3 (st#2 竖提 + src trich GF 2001-2001 §7 5.6); SUA 30/12 v328: 62->143, +25 do 25 chu cu 钅/饣 doi ten net 竖折折钩->竖提 +56 net tu 956 chu moi chang 7)", count(contentNewSrc, "竖提") === 143 && count(origNewSrc, "竖提") === 5,
  `got ${count(origNewSrc, "竖提")} -> ${count(contentNewSrc, "竖提")}`);
check("chuoi 横折: 313 -> 3019 (SUA 31/12 v331: -6 do 6 chu net 反 横折->横撇, -19 do 19 chu bo 饣 横折->横钩)", count(contentNewSrc, "横折") === 3019 && count(origNewSrc, "横折") === 313,
  `got ${count(origNewSrc, "横折")} -> ${count(contentNewSrc, "横折")}`);
check("chuoi 横撇: 31 -> 362 (SUA 31/12 v331: +6 do 6 chu net 反 横折->横撇)", count(contentNewSrc, "横撇") === 362 && count(origNewSrc, "横撇") === 31,
  `got ${count(origNewSrc, "横撇")} -> ${count(contentNewSrc, "横撇")}`);
check("chuoi 横钩: 29 -> 287 (SUA 31/12 v331: +19 do 19 chu bo 饣 横折->横钩)", count(contentNewSrc, "横钩") === 287 && count(origNewSrc, "横钩") === 29,
  `got ${count(origNewSrc, "横钩")} -> ${count(contentNewSrc, "横钩")}`);

/* ---- D. Giu nguyen: 5 net 竖折折钩 that + 3 net goc (Ma) + 9 muc v215 ---- */
[["第", 9], ["考", 6], ["鸟", 4], ["鸡", 6], ["鸭", 9]].forEach(([ch, idx]) => {
  check(`that giu nguyen: ${ch} #${idx} = 竖折折钩`,
    stAt(Sm[ch], idx) === "竖折折钩" && stAt(Om[ch], idx) === "竖折折钩",
    `got ${stAt(Sm[ch], idx)}`);
});
[["马", 2], ["吗", 5], ["妈", 5]].forEach(([ch, idx]) => {
  check(`goc giu nguyen: ${ch} #${idx} = 竖折折钩 (net cua 马)`,
    stAt(Sm[ch], idx) === "竖折折钩" && stAt(Om[ch], idx) === "竖折折钩",
    `got ${stAt(Sm[ch], idx)}`);
});
[["她", 6], ["拖", 8], ["爸", 8], ["现", 8], ["笔", 10], ["电", 5], ["皂", 7], ["园", 6], ["嘴", 9]]
  .forEach(([ch, idx]) => {
    check(`v215 giu nguyen: ${ch} #${idx} = 竖弯钩`,
      stAt(Sm[ch], idx) === "竖弯钩" && stAt(Om[ch], idx) === "竖弯钩",
      `got ${stAt(Sm[ch], idx)}`);
  });

/* ---- E. Khong muc nao khac doi st ---- */
/* v228 (21/11): 日 sua so net 5 -> 4 theo chuan GF 0023-2020 (hanzi-writer-data: 4 medians) — doi co y, khong phai pin-lag. */
const V228_FIXED_STROKES = ["日"];
/* v232 (22/11): 6 chu sua st theo GF 0023-2020 (午/再/车/市/打/足) + 57 chu bo 讠 #2 横折钩->横折提 — doi co y theo chuan, khong phai pin-lag. */
const V232_FIXED_STROKES = ["午", "再", "车", "市", "打", "足", "认", "识", "试", "话", "语", "说", "请", "读", "课", "谁", "谢", "记", "诉", "计", "订", "讨", "让", "训", "议", "讯", "讲", "讶", "许", "论", "讼", "讽", "设", "访", "证", "评", "诈", "诊", "词", "译", "诗", "诚", "诞", "询", "该", "详", "误", "诵", "诸", "诺", "调", "谅", "谈", "谊", "谋", "谐", "谓", "谚", "谣", "谦", "谨", "谬", "谱"];
/* v308 Dot B verifier (20/12): 4 chu ho 长 斜钩->竖提 theo GF 0023-2020 (ma net thu 3 = 5=折, hinh dang net la 竖提; 斜钩 la net cheo dai kieu 戈) — doi co y theo chuan, khong phai pin-lag. 长 ma 3154, 怅 4423154, 胀 35113154, 账 25343154. */
const V308_FIXED_STROKES = ["长", "怅", "胀", "账"];
const V308_ST = { "长": ["撇", "横", "竖提", "捺"], "怅": ["点", "点", "竖", "撇", "横", "竖提", "捺"], "胀": ["撇", "横折钩", "横", "横", "撇", "横", "竖提", "捺"], "账": ["竖", "横折", "撇", "点", "撇", "横", "竖提", "捺"] };
check("v308: 4 chu ho 长 st dung GF 0023-2020 (net thu 3 = 竖提)",
  Object.entries(V308_ST).every(([h, st]) => JSON.stringify(Sm[h].st) === JSON.stringify(st)),
  "sai: " + Object.entries(V308_ST).filter(([h, st]) => JSON.stringify(Sm[h].st) !== JSON.stringify(st)).map(([h]) => h).join(","));
const V232_ST = { "午": ["撇", "横", "横", "竖"], "再": ["横", "竖", "横折钩", "竖", "横", "横"], "车": ["横", "撇折", "横", "竖"] /* SUA 25/12 v318 GA-fix: 竖折->撇折 theo GF 2001-2001 §7 5.7 */, "市": ["点", "横", "竖", "横折", "竖"], "打": ["横", "竖钩", "提", "横", "竖钩"], "足": ["竖", "横折", "横", "竖", "横", "撇", "捺"] };
check("v232: 6 chu st dung GF + 57 chu 讠 #2 = 横折提",
  Object.entries(V232_ST).every(([h, st]) => JSON.stringify(Sm[h].st) === JSON.stringify(st)) &&
  V232_FIXED_STROKES.filter(h => !V232_ST[h]).every(h => Sm[h].st[1] === "横折提"),
  "sai: " + V232_FIXED_STROKES.filter(h => V232_ST[h] ? JSON.stringify(Sm[h].st) !== JSON.stringify(V232_ST[h]) : Sm[h].st[1] !== "横折提").join(","));
/* v318 (25/12): 15 chu sua st dung GF — 7 chu zh-fix GF 0023-2020 (子/小/今/好/耳/竹/东: st/d doi, do bang probe_f1.js) + 8 chu patch 撇折 (么/红/给/绩/绿/裤/转/链: 竖折->撇折, 2 tu dien dong thuan — stroke-check REPORT) — doi co y theo chuan, khong phai pin-lag. */
const V318_FIXED_STROKES = ["子", "小", "今", "好", "耳", "竹", "东", "么", "红", "给", "绩", "绿", "裤", "转", "链"];
/* v331 (31/12): 6 chu sua st dung chuan dai luc (net 反 横折->横撇; 饭[2] 横钩 theo chuan bo 饣 撇、横钩、竖提) — doi co y theo chuan, khong phai pin-lag. */
const V331_FIXED_STROKES = ["板"];
const V331_ST = {"反": ["撇", "撇", "横撇", "捺"], "返": ["撇", "撇", "横撇", "捺", "点", "横折折撇", "捺"], "版": ["撇", "竖", "横", "横折", "撇", "撇", "横撇", "捺"], "板": ["横", "竖", "撇", "点", "撇", "撇", "横撇", "捺"], "饭": ["撇", "横钩", "竖提", "撇", "撇", "横撇", "捺"], "贩": ["竖", "横折", "撇", "点", "撇", "撇", "横撇", "捺"]};
check("v331: 6 chu st dung chuan dai luc (net 反 横折->横撇; 饭[2] 横钩 theo chuan bo 饣)",
  Object.entries(V331_ST).every(([h, st]) => JSON.stringify(Sm[h].st) === JSON.stringify(st)),
  "sai: " + Object.entries(V331_ST).filter(([h, st]) => JSON.stringify(Sm[h].st) !== JSON.stringify(st)).map(([h]) => h).join(","));
const V331_SHI_CHARS = ["饭", "饱", "饺", "饿", "馆", "饥", "饮", "饰", "饼", "馈", "馒", "蚀", "饪", "饲", "饵", "饶", "馁", "馅", "馋"];
check("v331: 19 chu bo 饣 st[2] = 横钩 (chuan bo 饣: 撇、横钩、竖提)",
  V331_SHI_CHARS.every(h => Sm[h].st[1] === "横钩"),
  "sai: " + V331_SHI_CHARS.filter(h => Sm[h].st[1] !== "横钩").join(","));
check("v228: 日 = 4 net (truoc 5 net, sai theo GF 0023-2020)",
  Sm["日"] && Sm["日"].st.length === 4 && Om["日"] && Om["日"].st.length === 5,
  `got ${Sm["日"] && Sm["日"].st.length} (goc ${Om["日"] && Om["日"].st.length})`);
check("356 muc cu con lai: st giu nguyen 100% (SUA 18/11 v219: bo qua 69 chu moi khong co trong ban goc pre-v216; SUA 21/11 v228: bo qua 日 — sua 5->4 net theo GF 0023-2020; SUA 22/11 v232: bo qua 63 chu sua st — 6 chu GF + 57 chu 讠; SUA 20/12 v308 Dot B verifier: bo qua 4 chu ho 长 — sua 斜钩->竖提 theo GF 0023-2020; SUA 25/12 v318 GA-fix: bo qua 15 chu sua st dung GF (7 chu zh-fix GF 0023-2020 + 8 chu patch 撇折) — xem V318_FIXED_STROKES; 车 trong V232_ST doi 竖折->撇折 theo GF 2001-2001 §7 5.7; SUA 31/12 v331: bo qua 板 — sua 横折->横撇 theo chuan dai luc)",
  S.every(e => {
    if (FIXED_CHARS.includes(e.han)) return true;
    if (V228_FIXED_STROKES.includes(e.han)) return true;
    if (V232_FIXED_STROKES.includes(e.han)) return true;
    if (V308_FIXED_STROKES.includes(e.han)) return true;
    if (V318_FIXED_STROKES.includes(e.han)) return true;
    if (V331_FIXED_STROKES.includes(e.han)) return true;
    if (!Om[e.han]) return true; // chu moi v219, khong co ban goc de doi chieu
    return JSON.stringify(e.st) === JSON.stringify(Om[e.han].st);
  }), "bad: " + S.filter(e => !FIXED_CHARS.includes(e.han) && !V228_FIXED_STROKES.includes(e.han) && !V232_FIXED_STROKES.includes(e.han) && !V308_FIXED_STROKES.includes(e.han) && !V318_FIXED_STROKES.includes(e.han) && !V331_FIXED_STROKES.includes(e.han) && Om[e.han] &&
    JSON.stringify(e.st) !== JSON.stringify(Om[e.han].st)).map(e => e.han).join(","));

/* ---- F. Ten net van thuoc tap cho phep ---- */
const ALLOWED = new Set(["横", "竖", "撇", "捺", "点", "提", "横折", "竖折", "横撇", "撇折", "撇点", "横钩", "竖钩", "竖提", "横折钩", "竖折折钩", "横折弯钩", "竖折弯钩", "横折折撇", "横折提", "斜钩", "卧钩", "弯钩", "竖弯钩", "横斜钩", "横折折折钩", "竖折撇", "横折折折", "竖折折"]); // SUA 26/12 v320 GA-fix: +3 ten chuan (横斜钩 凳/瓦/轨, 横折折折钩 绣/阵, 竖折撇 转) — deu la ten net chuan GF 2001-2001 §7, khop STROKE_ALLOW o test_p0_rule_sweep.js; SUA 30/12 v328: +2 ten chuan (横折折折 凸, 竖折折 鼎 — 2 chu moi chang 7; zhStrokeNameVi dich du ca 2)
check("ten net thuoc tap cho phep", (() => {
  const bad = [];
  S.forEach(e => e.st.forEach(n => { if (!ALLOWED.has(n)) bad.push(e.han + ":" + n); }));
  if (bad.length) console.log("  bad: " + bad.slice(0, 10).join(", "));
  return bad.length === 0;
})());

console.log(`\n== ${pass} PASS, ${fail} FAIL ==`);
if (fail) { console.log("failures: " + failures.join("; ")); process.exit(1); }
