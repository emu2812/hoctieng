/* test_v232_zh_accuracy.js — v232: vong kiem chinh xac net Han + nghia Viet.
   (1) 41 nghia Viet uncertain v229: vi trong ZH_STROKES la NGHIA CUA CHU (man viet chu
   hien "{han} {py} — {vi}"), khong phai nghia cua ca tu mau; chu bam ghi ro "(chi dung
   trong X)". Sua 13 vi + them note lam ro cho 13 chu; 15 chu giu nguyen.
   (2) Pinyin khong dau: 呀/嘛 giu khong dau (GF0025-2021: ya/ma); 匙 giu shi (yàoshi);
   似乎 giu sìhū (GF: 乎 giu thanh 1). Sua 4 cho xínglǐ→xíngli (GF: 行李 = xíngli):
   src muc 李 + 3 the tu 行李箱/托运行李/打包行李.
   (3) Net Han: 午 #3/#4 dao (GF 3112, quy tac 先横后竖); 再 #3 横→横折钩 (GF 125211);
   车 #2 撇折→竖折 (chuan quoc gia: 车独体 = 横、竖折、横、竖; GF 1512); 市 #2 横折→横
   (GF 41252); 打 #2/#5 竖→竖钩 (chuan: 横、竖钩、提、横、竖钩; GF 12112); 足 #6/#7
   横、竖→撇、捺 (GF 2512134). `d` cua ca 6 chu lay tu median hanzi-writer (medianToD).
   (4) 讠 #2 横折钩→横折提 cho 57 chu bo 讠 (median hw net #2 ket thuc hat len-phai;
   雕 KHONG phai bo 讠 — giu 横折钩); them "横折提": "ngang gập hất" vao zhStrokeNameVi.
   Kiem: (A) cache v232 + chuoi cam; (B) tong so; (C) vi/note/src/pinyin; (D) st+d 6 chu;
   (E) 57 chu 讠 + 雕 + dem 横折钩 + map; (F) khong doi ngoai y muon (doi chieu pre-v232).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v232_zh_accuracy.js
   tai ~/workspace/ielts-rebuild */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const contentNewSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }

/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (snapshot pre-v232) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu (voi ban hien tai khong co muc nao thieu nen khong doi hanh vi). */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}

function makeWindow(cnPath) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const cnSrc = guardP(fs.readFileSync(cnPath, "utf8"));
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT; window.__ZS = ZH_STROKES;");
  return w;
}

/* (A) Cache + chuoi cam. */
check("A1 sw.js CACHE_VERSION = ielts-cache-v328; SUA 11/12 v294: cache v293->v294", /var CACHE_VERSION = "ielts-cache-v328"/.test(swSrc));
check("A2 sw.js chi co 1 ten cache v269 (khong con v268); SUA 11/12 v294: cache v293->v294", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v328/g) || []).length === 1);
check("A3 khong co chuoi cam Wav2Vec2", (htmlSrc.match(/Wav2Vec2/g) || []).length === 0 && (contentNewSrc.match(/Wav2Vec2/g) || []).length === 0);

const w = makeWindow(path.join(DIR, "content-new.js"));
const zv = w.eval("__C.zhVocab");
const ZS = w.eval("__ZS");
const byHan = {}; ZS.forEach(e => { byHan[e.han] = e; });

/* (B) Tong so. */
check("B1 ZH_STROKES = 2.115 muc", ZS.length === 2115, "got " + ZS.length);
check("B2 zhVocab = 441 bo / 9.650 the; SUA 19/12 v308: 9649->9650 (+1 the 凳子, A1e); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", zv.length === 441 && zv.reduce((a, s) => a + (s.cards || []).length, 0) === 9650, /* SUA 23/11 v243: +842 the doi chieu nghia GF */
  "got " + zv.length + " bo / " + zv.reduce((a, s) => a + (s.cards || []).length, 0) + " the");

/* (C) Nghia Viet + pinyin. */
const VI_EXP = { "故": "cũ; sự cố; vì vậy", "际": "ranh giới; lúc; thực tế", "士": "người làm nghề; học giả", "额": "trán; mức, số tiền", "乎": "tiểu từ (chỉ dùng trong 似乎)", "津": "bến đò; phụ cấp (trong 津贴)", "慕": "ngưỡng mộ", "征": "chinh phạt; tượng trưng", "辑": "biên tập; sưu tập", "逻": "tuần tra", "舆": "công chúng; xe", "丁": "đinh; miếng vá (trong 补丁)", "巴": "mong ngóng; hậu tố (trong 嘴巴)" };
for (const [h, v] of Object.entries(VI_EXP)) check("C-vi " + h, byHan[h] && byHan[h].vi === v, byHan[h] ? byHan[h].vi : "MISSING");
const NOTE_EXP = { "匙": "còn đọc chí", "相": "còn đọc xiāng", "姑": "cô bên nội", "航": "đi tàu", "临": "có mặt tại chỗ", "慕": "âm dịch", "辑": "âm dịch", "逻": "âm dịch", "舆": "công chúng", "仔": "cao bồi", "糕": "không mang nghĩa 'bánh'", "蓬": "cỏ bồng", "痧": "Đông y" };
const noteBad = Object.entries(NOTE_EXP).filter(([h, sub]) => !(byHan[h] && (byHan[h].note || "").includes(sub))).map(([h]) => h);
check("C-note 13 chu co note lam ro", noteBad.length === 0, "thieu: " + noteBad.join(","));
check("C-src 李 xíngli (khong con xínglǐ)", byHan["李"] && byHan["李"].src.includes("xíngli") && !byHan["李"].src.includes("xínglǐ"), byHan["李"] ? byHan["李"].src : "MISSING");
let cardPyBad = [];
zv.forEach(s => (s.cards || []).forEach(c => {
  if (c.han === "行李箱" && c.pinyin !== "xínglixiāng") cardPyBad.push("行李箱:" + c.pinyin);
  if (c.han === "托运行李" && c.pinyin !== "tuōyùn xíngli") cardPyBad.push("托运行李:" + c.pinyin);
  if (c.han === "打包行李" && c.pinyin !== "dǎbāo xíngli") cardPyBad.push("打包行李:" + c.pinyin);
  if ((c.pinyin || "").includes("xínglǐ")) cardPyBad.push(c.han + ":" + c.pinyin);
}));
check("C-py 3 the 行李 dung xíngli, khong the nao con xínglǐ", cardPyBad.length === 0, cardPyBad.join("; "));
check("C-py 匙 shi / 呀 ya / 嘛 ma (khong dau)", byHan["匙"].py === "shi" && byHan["呀"].py === "ya" && byHan["嘛"].py === "ma",
  [byHan["匙"].py, byHan["呀"].py, byHan["嘛"].py].join("/"));

/* (D) 6 chu net: st + d (d = median hanzi-writer qua medianToD). */
const ST_EXP = { "午": ["撇", "横", "横", "竖"], "再": ["横", "竖", "横折钩", "竖", "横", "横"], "车": ["横", "竖折", "横", "竖"], "市": ["点", "横", "竖", "横折", "竖"], "打": ["横", "竖钩", "提", "横", "竖钩"], "足": ["竖", "横折", "横", "竖", "横", "撇", "捺"] };
for (const [h, st] of Object.entries(ST_EXP)) check("D-st " + h, JSON.stringify(byHan[h].st) === JSON.stringify(st), JSON.stringify(byHan[h].st));
const D_EXP = {
  "午": ["M38,21 L41,25 L37,33 L23,50", "M38,38 L72,34", "M11,65 L82,59 L92,61", "M48,41 L52,46 L51,100"],
  "再": ["M26,28 L75,23", "M30,43 L34,48 L34,57 L30,96", "M36,44 L62,40 L69,44 L69,92 L68,95 L57,92", "M47,29 L50,32 L48,68", "M40,57 L60,55", "M10,73 L16,75 L83,67 L91,70"],
  "车": ["M27,38 L72,34", "M46,19 L49,24 L31,62 L73,59", "M11,79 L18,81 L78,75 L89,78", "M47,49 L50,53 L51,100"],
  "市": ["M42,18 L54,27", "M12,39 L19,41 L78,32 L89,34", "M27,52 L30,57 L29,81", "M33,53 L70,50 L70,75 L58,73", "M46,39 L50,42 L50,100"],
  "打": ["M14,49 L44,44", "M29,21 L34,25 L33,89 L31,93 L21,90", "M6,77 L11,78 L42,58", "M47,50 L82,45 L90,47", "M65,51 L69,54 L69,94 L67,99 L55,94"],
  "足": ["M31,26 L35,31 L40,49", "M38,26 L62,25 L65,28 L58,41", "M42,47 L64,44", "M47,47 L50,50 L52,78", "M53,63 L71,60", "M29,58 L32,62 L26,76 L10,95", "M34,67 L45,77 L67,91 L92,92"]
};
const dBad = Object.entries(D_EXP).filter(([h, d]) => JSON.stringify(byHan[h].d) !== JSON.stringify(d)).map(([h]) => h);
check("D-d 6 chu dung median hw", dBad.length === 0, "sai: " + dBad.join(","));
check("D-src 足 la 足球", byHan["足"] && byHan["足"].src.includes("足球"), byHan["足"] ? byHan["足"].src : "MISSING");

/* (E) 57 chu 讠. */
const YAN = "认识试话语说请读课谁谢记诉计订讨让训议讯讲讶许论讼讽设访证评诈诊词译诗诚诞询该详误诵诸诺调谅谈谊谋谐谓谚谣谦谨谬谱".split("");
const yanBad = YAN.filter(h => !(byHan[h] && byHan[h].st[1] === "横折提"));
check("E1 57 chu 讠 st[1]==横折提", yanBad.length === 0, "sai: " + yanBad.join(","));
check("E2 雕 KHONG phai bo 讠, giu st[1]==横折钩", byHan["雕"] && byHan["雕"].st[1] === "横折钩", byHan["雕"] ? byHan["雕"].st[1] : "MISSING");
const restHook = ZS.filter(e => e.st && e.st[1] === "横折钩").length;
check("E3 st[1]==横折钩 con dung 66 chu", restHook === 66, "got " + restHook);
check("E4 zhStrokeNameVi('横折提') = 'ngang gập hất'", w.eval("zhStrokeNameVi('横折提')") === "ngang gập hất", w.eval("zhStrokeNameVi('横折提')"));

/* (F) Khong doi ngoai y muon (doi chieu pre-v232). */
const wPre = makeWindow(path.join(DIR, "scratch-v232", "content-new.js.pre-v232"));
const preZS = wPre.eval("__ZS"), preZv = wPre.eval("__C.zhVocab");
const preMap = {}; preZS.forEach(e => { preMap[e.han] = e; });
const EXPECTED = new Set("午车打市再足认识试话语说请读课谁谢记诉丁临乎仔匙士姑巴征慕故李津痧相糕舆航蓬计订讨让训议讯讲讶许论讼讽设访证评诈诊词译诗诚诞询该详误诵诸诺调谅谈谊谋谐谓谚谣谦谨谬谱辑逻际额般对起好杀姓长怅胀账".split("")); /* SUA v268 V12: +般; SUA 01/12 v270: +对/起 — src 对不起 duìbuqǐ -> duìbùqǐ; SUA 07/12 v286: +杀 — GIU 杀, duoc day (the rieng [373][0] + 病毒查杀/剧本杀/杀毒/自杀), doi duy nhat la sua S1 dung chā->chá trong src (read_B4b S1-1 + fix_ZHTP.md:24), QĐ-0612-23(5); SUA 07/12 v286 (4e): +姓 — v284 (QĐ-0612-25(5)) doi vi 'họ'->'họ; họ (tên họ)', st/src/note giong het */
const changed = ZS.filter(e => JSON.stringify(preMap[e.han]) !== JSON.stringify(e)).map(e => e.han);
const unexpected = changed.filter(h => !EXPECTED.has(h));
const missing = [...EXPECTED].filter(h => !changed.includes(h));
check("F1 ZH_STROKES doi dung 96 muc (khong thua/khong thieu) (SUA v268 V12: +般; SUA 01/12 v270: +对/起; SUA 06/12 v285: 89->90 do them 好; SUA 07/12 v286: 90->91 do GIU 杀; SUA 07/12 v286 (4e): 91->92 do +姓; SUA 20/12 v308 Dot B verifier: 92->96 do 4 chu ho 长 斜钩->竖提 theo GF 0023-2020)", changed.length === 96 && unexpected.length === 0 && missing.length === 0,
  "doi " + changed.length + " | thua: " + unexpected.join(",") + " | thieu: " + missing.join(","));
/* SUA 23/11 v243: the v243 chen cuoi file lam the N append-luc-load dich vi tri — loai lat the
   v243 khoi mang runtime truoc khi so theo vi tri (lat the v243 = [fileCount, fileCount+v243n),
   fileCount = runtime - so the N - v243n; the trong file + the N giu nguyen 100%). */
/* SUA 05/12 v284 L14: gop vi the trung lap — 727 the chi doi vi do gop vi; chuan hoa vi hien tai ve vi cu (theo bang L14) truoc khi so, de check van bat duoc moi doi khac ngoai L14 (pin 37 the + danh sach giu nguyen). */
/* SUA 06/12 v285: chuan hoa dau cau toan giac -> nua giac + bo field note truoc khi so (v285-017 quet dau cau 137 the .exv/.ex/.use chi doi 。->.; v285-051 them note cho 3 the 婚姻/亲戚/婚礼) */
const PUNCT_MAP = { "，": ",", "。": ".", "、": ",", "？": "?", "！": "!", "；": ";", "：": ":", "“": '"', "”": '"', "‘": "'", "’": "'", "（": "(", "）": ")", "《": "<", "》": ">" };
function normPunctCard(c) { if (!c) return c; const o = {}; Object.keys(c).forEach(function (k) { if (k === "note") return; o[k] = (typeof c[k] === "string") ? c[k].replace(/[，。、？！；：""''（）《》]/g, function (m) { return PUNCT_MAP[m] || m; }) : c[k]; }); return o; }
const L14_VI = {};
JSON.parse(fs.readFileSync(path.join(DIR, "scratch-fix20261202", "v284", "l14_edits.json"), "utf8")).edits.forEach(function (e) { if (e.track === "ZH") L14_VI[e.word + "\0" + e.oldVi] = e.newVi; });
const V243N = {}; fs.readdirSync(path.join(DIR, "scratch-v243")).filter(f => /^cards243_.*\.json$/.test(f)).forEach(f => JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v243", f), "utf8")).forEach(c => { V243N[c.set] = (V243N[c.set] || 0) + 1; }));
const APPEND_N = JSON.parse(fs.readFileSync(path.join(DIR, "scratch-v243", "append_map.json"), "utf8"));
/* SUA 14/12 v301 WR-ZH: + V301_FIX_V232 (v301_fix_v232.json, 2.000 gia tri use/err cua 1.000 the WR-ZH, key set:card:field theo worklist_zh.json/wr_zh_all.json; toa do doi chieu cay live 1.000/1.000) — chi chap nhan lech use/err dung gia tri bang. */
/* SUA 24/12 v316: + V316_FIX_V232 (v316_fix_v232.json, 6.695 gia tri use/err cua 2.656 the WR-ZH dien moi — the dem F2 tang 1565->4221 (+2.656), tat ca chi lech use/err; doi chieu tung gia tri voi edits_wr_zh.jsonl qua wl_zh_full.json: 6.695/6.695 khop y het, 0 mo ho; 1.141 field khac khong khop deu la gia tri cu (ghi chu "Phân biệt:" L14 220 + "Ôn xoắn ốc" 365 + use/err cu khac), khong co edit writer — giu nguyen trong tap dem; mo phong ap fixture: 2.656 the roi khoi tap dem, con dung 1.565 the + danh sach cu; dump scratch-v316/gd3-fix/v232_f2_dump.json, verify scratch-v316/gd3-fix/probe_fixE_v232_verify.js) — chi chap nhan lech use/err dung gia tri bang. */
const V301_FIX_V232 = JSON.parse(fs.readFileSync(path.join(DIR, "v301_fix_v232.json"), "utf8"));
const V316_FIX_V232 = JSON.parse(fs.readFileSync(path.join(DIR, "v316_fix_v232.json"), "utf8"));
function normPunctStr232(v) { return (typeof v === "string") ? v.replace(/[，。、？！；：""''（）《》]/g, function (m) { return PUNCT_MAP[m] || m; }) : v; }
let cardChanged = 0; const cardNames = [];
preZv.forEach((s, si) => s.cards.forEach((c, ci) => {
  const cur = zv[si].cards || [];
  const v243n = V243N[si] || 0;
  const nN = (APPEND_N[String(si)] || {}).n || 0;
  const fileCount = cur.length - nN - v243n;
  const stripped0 = cur.slice(0, fileCount).concat(cur.slice(fileCount + v243n));
  const curIdx = ci < fileCount ? ci : ci + v243n;
  let stripped = stripped0;
  if (si === 19 && stripped[13] && stripped[13].han === "一千") stripped = stripped.slice(0, 13).concat(stripped.slice(14)); /* SUA 14/12 v301 DU-C-13: loai the chen 一千 truoc khi so theo vi tri */
  if (si === 281 && stripped[1] && stripped[1].han === "一万") stripped = stripped.slice(0, 1).concat(stripped.slice(2)); /* SUA 14/12 v301 DU-C-13: loai the chen 一万 truoc khi so theo vi tri */
  const g0 = stripped[ci];
  const gNorm = (g0 && L14_VI[c.han + "\0" + c.vi] === g0.vi) ? Object.assign({}, g0, { vi: c.vi }) : g0; /* SUA 05/12 v284 L14 */
  const nc = normPunctCard(c), ng = normPunctCard(gNorm);
  if (JSON.stringify(nc) !== JSON.stringify(ng)) {
    const keys = new Set([...Object.keys(nc), ...Object.keys(ng || {})]);
    let onlyWR = true;
    keys.forEach(k => {
      if (JSON.stringify(nc[k]) !== JSON.stringify(ng ? ng[k] : undefined)) {
        if ((k === "use" || k === "err") && normPunctStr232(V301_FIX_V232[si + ":" + curIdx + ":" + k]) === (ng ? ng[k] : undefined)) return;
        if ((k === "use" || k === "err") && normPunctStr232(V316_FIX_V232[si + ":" + curIdx + ":" + k]) === (ng ? ng[k] : undefined)) return; /* SUA 24/12 v316 WR-ZH: chi chap nhan use/err dung gia tri writer jsonl (V316_FIX_V232, 6.695 gia tri) */
        onlyWR = false;
      }
    });
    if (!onlyWR) { cardChanged++; cardNames.push(c.han); }
  }
}));
check("F2 the tu doi dung 1565 the (SUA 07/12 v286: 38 ky vong cu deu co du; 1.162 thua deu la sua buoc 3 co can cu — noi pinyin 415, ghi chu xoan oc use 582, err 166, exv 129, ex 119, vi 118, col 51; dich vi v280; 表示 da khoi phuc dung vao HSK2 [273][30]; 0 truong nao bi xoa trang — AGENT_4b_D_STATUS nhom 2(i)) (24 the cu + 13 the lech vi tri do 迟到 chuyen bo v280: 11 the sau 迟到 o bo 122 + 迟到/抄写 o bo 147 — cac the giong het, chi dich vi tri -1; SUA 04/12 v280) (4 the goc + 86 the V12 bien dieu + 9 the V12 §2/§3: 背水一战 use, 一会儿/一下儿/不一会儿 yīhuìr, 再三/没想到/无所谓/固定/一番 err) (SUA v268 V12; SUA 01/12 v270: +对不起 pinyin duìbuqǐ -> duìbùqǐ) (SUA 05/12 v284 L14: +727 the chi doi vi do gop vi — chuan hoa vi truoc khi so, pin 37 the giu nguyen); SUA 06/12 v285: 37->38: them 采访 do v285-045 gop vi “phỏng vấn; phỏng vấn (báo chí)” -> “phỏng vấn (báo chí)”; 137 the chi doi dau cau v285-017 + 3 the them note v285-051 da chuan hoa truoc khi so (SUA 09/12 v287 F-C L14: +365 the gan ghi chu \"Phân biệt: \" vao use — 201 note-only + 160 append + 4 artefact toa do/dau cau da xac minh la L14 (游@36[18], 泳@36[19], 辩@185[6], 比如@291[16]); pin 1200->1565, EXTRA 365 / GONE 0 — kiem chung bang probe jsdom tren cay nhap, doi chieu multiset theo gia tri) (SUA 14/12 v301: +strip 2 the chen DU-C-13 (一千 19:13, 一万 281:1) truoc khi so theo vi tri + chap nhan 920 the chi doi use/err dung gia tri writer jsonl (V301_FIX_V232, doi chieu toa do set:card 920 the)  — pin 1565 + danh sach giu nguyen, GONE 0 / NEW 0) (SUA 24/12 v316: + V316_FIX_V232, 6.695 gia tri use/err cua 2.656 the WR-ZH dien moi — F2 do duoc 4221 truoc khi ap fixture (+2.656 so voi pin 1565), ap xong tro ve dung 1565 the + danh sach cu; doi chieu 6.695/6.695 khop edits writer, khop GA run 51525169044 dem duoc 4221)", cardChanged === 1565 && cardNames.sort().join(",") === "一下儿,一会儿,一再,一块儿,一带一路,一样,一模一样,一点儿,一番,一百,一般来说,一行,一起,一边,一部分,七天无理由,丈夫,上下班高峰,上传照片,上午,上午,上班,上课,下棋,下班,下课,下载文件,下边,下雨,下雨,下雪,下雪,不一会儿,不一定,不仅,不仅仅,不但,不光,不料,不良反应,专注工作,业主委员会,丝绸之路,严厉,严寒天气,严格,中文,临床试验,临时任务,为自己辩护,主人公,主动打招呼,主持会议,主编,主角,举报,举报不良,久别重逢,乐观,乐观面对,习俗,习惯,习惯,习惯,乡,书架分类,争吵,争端,亏损,互相信任,互相原谅,五,交朋友,交物业费,交货,交通事故,交通堵塞,交通拥堵,交通违章,产生误会,产量,亲子活动,亲戚,人口,人口,人口,人口密集,人工智能,人工智能,人行横道,介绍,介绍,从,付款,付钱,代,代替,以事实说话,以理服人,仲裁,价值,任,仿冒产品,企业,休息,优先处理,优惠,会员积分,会议,会议纪要,会议议程,会议记录,传媒,传播,传统,传言,传闻,伦理,似乎,位置,低,住院,体力,体力,体能,体验,作业,作业,作业,作者,佩服对手,使馆,例如,供给关系,便,促销手段,保,保价服务,保持联系,保险,信仰,信任,信任,信号不好,信用卡账单,修改密码,修理,借书还书,借阅,债务危机,值机柜台,假冒伪劣,做作业,做出让步,做饭,停火,停电停水,停车,停车位,健康,健康,健康,健康,健身,偶像明星,储蓄,储蓄,储蓄习惯,儿子,充电,光合作用,免赔额,全职工作,公共卫生,公共汽车,公共汽车,公共汽车,公共汽车,公共设施,公司,公司,公园,公园,公园,公园,公平,公斤,公民,公证材料,共享单车,共享单车,关心,关心,关心,兴奋,养成习惯,养老,兼职工作,内,内容摘要,再三,再见,写作,写作,军队,农业,农民,农贸市场,冠军,冠军,冬天,冬天,冬天,冬季,冰箱,冲动购物,冷静下来,凉快,凉快,凉快,凉爽,减肥,出发,出发,出发,出名,出差,出差,分,分享玩具,分拣,分期付款,分类,分类,切,刊物,创业,创新,创新,初,判断,判断,利润,利率市场化,刮风,刮风,到达,到达,到达,制定计划,制度,制裁,刷牙,刷牙,刻板印象,前边,前面,剩,剩下,力,办事流程,办公室,办公室,办理入职,办理证件,加以批评,加工,加强,加班加点,助产士,劳逸结合,勇气,包,化解矛盾,北,医保,医保,医疗体系,医疗保险,医疗险,十字路口,十字路口,千克,升职,午睡,午餐,午饭,半决赛,半决赛,协商解决,单,博物馆,博物馆,博物馆,卧室,卧室,卫生,卫生,卫生间,厂,压力,压力,压力,压力大,厕所,原则,原因,厨房,厨房,厨房用具,参与,参加,参加,参加面试,参考书目,参观,参观,及格,双赢局面,反驳对方,发射,发展,发明,发明,发现,发现,发现,发短信,发脾气,发表,发表意见,发货,取号办事,取款机,受灾群众,变为,变化,变化,变成,叙事,叙述,古,古迹,句,句子,可持续,可持续,可能,可重复性,台风,台风,台风登陆,吃早饭,各执一词,合作,合作,合同,合同,合同,合同,合同,合法,合理安排,合租室友,合约,同事,同事,同事,同情,同样,同行评审,同行评议,听到,听见,听音乐,启蒙教育,吵架,员,员工,员工,员工,周,味道,和解,咖啡,咖啡,品牌,品牌形象,响声,哥,哥哥,哥哥,哪,哪儿,哪里,唱歌,商品,商店,商店,商店,商量,啊,善良热心,噪音扰民,回复邮件,回收,回收,回收,团购优惠,围,围绕,固定,国内生产总值,图,图书目录,图书馆,土,土壤,土壤,在线课程,地,地下通道,地段,地震,地震逃生,垃圾分类,垄断,城,城乡差距,城市,城市,城市,城市化,城市化进程,城镇化,城镇化,基因,基因治疗,填写表格,增长,壮观,处,处方,复习,复习,复印资料,复印身份证,夏天,夏天,夏天,夏季,外卖,外来人口,外边,外面,多少钱,多数同意,多穿衣服,大使馆,大洋,大流行,大雨,天人合一,天气,天气预报,天然,失业,失业率,失望,失败,头疼,奔跑,奖学金,奖金收入,女子,女性,奶,好似,如何,妈,妈妈,妈妈,妹,妹妹,妹妹,妻子,姐,姐姐,姐姐,婚姻,媒体,媒体,字典,存在分歧,存钱买房,孝顺,孝顺父母,季节,孤独,学习榜样,学术期刊,学生社团,学生食堂,宇航员,安全,安全,安全,安全检查,安检,安静,安静,宏观经济,宗教,官,实习,实习单位,实习报告,实验,实验,实验,实验室,审核通过,客厅,客厅,客户,客户,客户,客户,宣传,室,宫,宫殿,害羞内向,家乡,家庭作业,家庭预算,容易分心,宽,宽容大度,宾馆,寓教于乐,对不起,寻找,导游,封面设计,尊老爱幼,尊重长辈,小区保安,小时,小组,小说,小说,少数反对,就业,展览,属,岁,岁数,工作,工作,工作效率,工作机会,工作表现,工作证明,工艺,工艺,工资,工资,工资到账,已,市,市场,市场,带好雨具,带货,帮助,帮助,帮助,帮助,帮忙,干旱缺水,平天下,平等,年,幸福,幸福,幸福,幸运,广,广告,广告,广告代言,广场,庆祝,库存,应,底下,店铺,座位,延时退房,建议,开会,开发票,开支,开车,式样,引用名言,弟,弟弟,弟弟,弹吉他,弹钢琴,强化,强调,录,录用,录用,形影不离,影响,影响,待办事项,律师,心中,心情,心情不好,心理健康,心里,必,忍不住,志愿服务,志愿者,忘,忘记,快递,态度,态度,怎样,思想,思考,思考,急救,急诊,急诊,急诊,性,总结发言,患者,悲观情绪,情绪稳定,惩罚,想不到,意义,意见不合,感人,感到孤独,感动,感谢,感谢,懒,懒惰,戏剧,戏剧,成本,成本,成本,成本,成绩,成绩,成绩,战略,截止日期,房东房客,房价高涨,房租水电,房间,房间,所,所长,手术,手术,手术,才,打乒乓球,打包行李,打印,打电话,打篮球,打羽毛球,托运行李,扫描文件,批准,找钱,找零,技术,抄写,抄写,抑郁,抑郁,抑郁症,投票表决,投稿,投诉渠道,投资,投递简历,折扣,护照,护照,护照,护照,护理,护理,报,报纸,报纸,报道,报销,报销车费,抱歉,抵达,拆迁安置,拍照,拒绝,拖延习惯,招牌菜,招聘,招聘,招聘,招聘,持续,持续高温,指导老师,指纹解锁,换乘地铁,换门锁,据理力争,排放,排队等候,探测,控制情绪,控告,推荐,推论,推论,推迟交稿,描写,描述,提出建议,提出质疑,提出辞职,提前完成,提高效率,插图精美,搜索,搜索,搬家公司,摆动,支付,支付,支出,支出,支出,收入,收入,收入,收入证明,收割,收成,收获,收获,攻击,放松心情,故乡,效率,效率,救援队伍,教室,教室,教授,教育,教育,教育,散,数字,数字货币,数据,数据,文化,文学,文学,文学,文明,文明礼貌,文物,斑马线,新同事,新闻,新鲜,新鲜,方便,方便,方法,方法,旅游,旅游,旅游,旅游,旅游,旅游,旅游团,旅行,旅行,旅行,旅行,旅行,旅行团,旅行社,无,无所谓,无犯罪记录,无线网络,旧城改造,早上,早上,早餐,早餐,早饭,时间管理,星期,星期,星期天,星期日,星球,春天,春天,春天,春季,显然,晋升,景点,暖和,暴雨,暴雨预警,暴雪封路,更改,替代,最后一公里,月亮,月球,有一点儿,有名,有时,有时候,有点儿,服务,服装,服饰,期刊,未必,本地居民,机会,机会,机会,机器,机器学习,机场,机场,机场,机械,机票,机遇,杂志,杂志,村,村庄,板,极,极其,查询,查阅资料,校园,核磁共振,桥,桥梁,桥梁,检查,检查,检查,检票进站,森林,楼上楼下,楼房,概念,概念,款式,正常,正式录用,正版保证,此,步行,死亡率,殖民,殖民地,段落大意,母,每月开支,毒,比如,比赛,毕业论文,毛毛雨,民间,气温,气温,水管漏水,求同存异,汇报,汇款,汇率,汇率,汉语,污染,汽油,沙滩,沙漠化,沟通,没关系,没想到,治理,治理,治理,治疗,治疗,治疗,法,法庭,法庭,法律,法院,法院,注册商标,注意保暖,泳,洗手间,洗脸,洗脸,洗衣服,洪水泛滥,活动,流动人口,测验,浪费,浪费,海关,海关,海平面,海洋,海洋,海滩,消费,消费升级,消费者权益,深呼吸,深度学习,清楚,渐渐,温室效应,温度,温暖,游,游客,游客,游客,游泳,游泳,游泳,游泳,满减活动,演唱会,灌溉,点菜,热身,焦虑,煤,煤炭,照片,照相,爬山,父母,爸,爸爸,爸爸,版面,牙,牙齿,物业管理,物价上涨,特,独家,独生子女,独立自主,玩手机,玩游戏,环境,环境绿化,现象,现象,现金,理性消费,理论,理论,理财观念,瑜伽,甜,生态系统,生活节奏,生活费用,申请加薪,电子签名,电影,电影,电影,电梯,电脑,电脑,男子,男性,画儿,留守儿童,番茄,疫苗,疾病,病人,病人,病毒查杀,症状,症状,登山,登录账号,登机,百,皮,监控,监测,监督,监督,目标,直播,直播带货,看书,看电视,看电视,眼,睡,睡前故事,睡觉,睡觉,知情同意,知识,知识,矮,砍价,砍价还价,研究,破纪录,破镜重圆,碳中和,碳排放,磋商,礼,礼仪,礼貌,礼貌待人,社会,社会主义,社区服务,祝贺,票价调整,福,福利,福利,离职,离职,秋天,秋天,秋天,秋季,种子,种植,种草拔草,科学,科学假说,租房市场,租房押金,积雪融化,程序,稍,税,税收,税收,空气潮湿,窗口服务,窗子,窗户,立,立即,竞争,章节标题,端午节,笔记,答,答辩,策划,策略,签名,签字,签收,签约,签署,签证,签证,签证,管理,管理,管理,篮球,篮球,篮球,米饭,米饭,米饭,米饭,粉刷墙壁,粮食,糖,糖,系好安全带,紧张,紧张,紧急会议,纠纷,红灯停绿灯行,红绿灯,纸箱,练,练习,练习,经理,经营,经营,结婚,结果,结果,结论,结账,绕行,绕路,绘画,给手机充电,统一,续借图书,续租合同,维修,维生素,绿色,绿色,绿色,缓解压力,缴费账单,缺少材料,网上朋友,网上预约,网友,网站,网红推荐,网络,网课,网页,罚款通知,罪恶,罪行,羞愧,羞耻,羡慕别人,老板,老板,老虎,老邻居,考勤记录,者,耐心等待,职业,肚子疼,肥,背水一战,胖,能力,能够,能源,能源,能源,能量,自,自主学习,自习,自信,自信满满,自然,自然,自然,自由,自由职业,自豪,舞蹈,航天员,色,艺术,艺术,艺术,节假日,节奏,节日,节日,节日,节省,节约,节约,节约,节约,节约,节能,花费,苹果,茶,茶,茶,茶,荒漠化,药,药,药品,药物,药物,获得升职,著名,蓝,蓝色,虎,行为,行为艺术,行人,行人,行星,行李,行李,行李箱,行程,补交材料,补充说明,补考,表,表扬,表示,表示反对,表示赞同,表示赞成,衬衣,衬衫,袋子,裁判,裁判,裁判,装修房子,西红柿,观众,观念,观点,观点,觉,计划,计划,计划,计算机,订单,认真听取,讨价还价,讨论,讨论,讨论议题,让步妥协,训练,训练,议价,记者,讲价,讲座,讲座,讲座,讲座,讲故事,论据充足,论文答辩,论点明确,论证过程,设计,证,证据,证明,证明,评价,评价,评估,诉讼,词,词典,词典,词典编纂,译者序言,试卷,试卷,试用期,诗歌,诚信,说不定,请假,请电工,请病假,读书,读者,课后作业,课堂,课堂,课堂,课外活动,课文,调,调整,调整心态,调查,调节,调节,调解,谈判,谈判,谈判代表,谣言,谣言,谦虚好学,财产,责任,责任,货比三家,货物,货真价实,贫困,贫富差距,贵,贷款,贸易,资产,资本主义,资源,资源,资金,资金,赞扬,赤字,走,走路,走进,超,超出,足球,足球,足球,跑,跑步,路,路,路线,路面结冰,跳舞,踢毽子,踢足球,身份证,身份证件,身心疲惫,车位,车票,车票,车站,车站,转动,转动,转发邮件,转正,转账,转账,转账,转账汇款,轮流发言,较,辅导功课,辞典,辩,辩论,达成一致,达成共识,过马路,运动,运动,运动,运动,运输,返乡创业,返现,还价,这儿,这里,进一步,进入,进口,进攻,违法,违章,违章,迟到,迟到,迟到早退,退休,退休,退换货,退款,退款,退票,退票,退票,送货,逆向物流,选修,选择,逐渐,通,通讯,通货膨胀,通货膨胀,逾期罚款,道,道歉,道歉,遗产,遵守交规,遵守规则,避难场所,邀请,那儿,那里,邮件主题,邻居,邻居,邻居,邻里,邻里关系,郊区发展,部长,部门,部门,配送,配送,配送,酒店,酒店,酒店,酒店,采访,采访,里边,里面,重考,量,量化宽松,针锋相对,银,银行,销售,长久,长远,阅读,阅读,阅读,阔,防,防守,防御,防暑降温,防治,防范,阳台晾衣,降雨,降雪,限速标志,院,陪孩子玩,随身物品,隔代教育,隔壁邻居,雄伟,雨,零,零食,雾霾天气,需求,需求,震惊,面条,面条,面条,面条儿,面试,鞋,鞋,鞋子,音乐,音乐,音乐,音乐会,韵律,页码标注,项目,顾客,顾客,预订,预防,预防,预防,领,领导,领导,领导,颜色,颜色,颜色,风俗,风景,风险,风险,饮食,饱,饺子,香蕉,马上,驾驶,骄傲自满,骑自行车,骨头,骨骼,高楼,高速,高铁,麻醉师,黄,黄色,黑,黑板,鼓励,鼓励", "doi " + cardChanged + ": " + cardNames.join(","));
check("F3 khong con chuoi xínglǐ trong content-new.js", (contentNewSrc.match(/xínglǐ/g) || []).length === 0);

console.log("TONG: " + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);