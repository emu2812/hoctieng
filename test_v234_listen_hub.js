/* test_v234_listen_hub.js — v234: hub nghe TC/TP + comment v71/v139.
   SUA 23/11 v246: hub ca 4 track 8 hang (compre, dict, shadowView,
   shadowSteps, podcast, passive, video, link); LISTEN_HUB_NOTE ca 4 "";
   listenHubGo tp dict/shadowView qua TP_LISTEN (khong mo video tp-e10 nua);
   Shadowing 10 buoc co o ca 4 track; muc thu dong EN 4 / TC 5 / TP 10 video.
   (1) goc v234: Hub nghe: TC/TP tu 3 hang len 6 hang (compre, dict, shadowView,
   podcast, video, link) theo mau ZH (v126); listenHubGo mo rong nhánh
   (zh||tc||tp) lay key tu LISTEN_VIDEO_KEY[track] (tc-e5/tp-e10);
   LISTEN_HUB_NOTE TC/TP bo cau "dang cho phu de that" (da loi thoi).
   (2) Comment: "dung 3 game" (dong 5367) -> 5 game; comment v139
   (19917-19919) "TC/TP chua co video that" -> ca 4 track deu co.
   Kiem: (A) cache v234 + chuoi cam; (B) hang hub + ghi chu; (C) listenHubGo
   dinh tuyen dung key; (D) comment; (E) tong so khong doi.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v234_listen_hub.js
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

/* (A) Cache + chuoi cam. */
check("A1 sw.js CACHE_VERSION = ielts-cache-v359; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai (v349 tu v335, khong phai do v336); SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", /var CACHE_VERSION = "ielts-cache-v359"/.test(swSrc));
check("A2 sw.js v340===0 && v359===1; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328 (P1): v340->v341 theo sw.js hien tai; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (swSrc.match(/ielts-cache-v340/g) || []).length === 0 && (swSrc.match(/ielts-cache-v359/g) || []).length === 1);
check("A3 khong co chuoi cam Wav2Vec2", (htmlSrc.match(/Wav2Vec2/g) || []).length === 0 && (contentNewSrc.match(/Wav2Vec2/g) || []).length === 0);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src + "\n;window.__C = CONTENT;");
const rows = w.eval("LISTEN_HUB_ROWS");
const note = w.eval("LISTEN_HUB_NOTE");
const vkey = w.eval("LISTEN_VIDEO_KEY");

/* (B) Hang hub + ghi chu. */
check("B1 hub TC 8 hang, dung thu tu (SUA v246: 6 -> 8)", rows.tc && rows.tc.length === 8 && JSON.stringify(rows.tc.map(r => r.k)) === JSON.stringify(["compre", "dict", "shadowView", "shadowSteps", "podcast", "passive", "video", "link"]),
  rows.tc ? JSON.stringify(rows.tc.map(r => r.k)) : "MISSING");
check("B2 hub TP 8 hang, dung thu tu (SUA v246: 6 -> 8)", rows.tp && rows.tp.length === 8 && JSON.stringify(rows.tp.map(r => r.k)) === JSON.stringify(["compre", "dict", "shadowView", "shadowSteps", "podcast", "passive", "video", "link"]),
  rows.tp ? JSON.stringify(rows.tp.map(r => r.k)) : "MISSING");
check("B3 hub EN 9 hang (SUA v246: 7 -> 8; SUA 24/11 v252: 8 -> 9, them hang VOA giong that)", rows.en && rows.en.length === 9, rows.en ? "" + rows.en.length : "MISSING");
check("B4 hub ZH 8 hang (SUA v246: 7 -> 8)", rows.zh && rows.zh.length === 8, rows.zh ? "" + rows.zh.length : "MISSING");
check("B5 note TC rong (SUA v246: du 8 hang, khong con ghi chu thieu)", note.tc === "", note.tc);
check("B6 note TP rong (SUA v246: du 8 hang, khong con ghi chu thieu)", note.tp === "", note.tp);
check("B7 VIDEO_KEY du 4 track", vkey.en === "voa-break-the-news" && vkey.zh === "zh-e10" && vkey.tc === "tc-e5" && vkey.tp === "tp-e10", JSON.stringify(vkey));

/* (C) listenHubGo dinh tuyen. */
function go(track, key) { w.eval("listenHubGo('" + track + "','" + key + "')"); return w.eval("curLesson"); }
let l = go("tc", "dict");
check("C1 listenHubGo tc dict -> dictation", l && l.type === "dictation", l ? l.type : "null");
check("C2 listenHubGo tc dict key tc-e5", w.eval("u9VideoKeyOf(curLesson)") === "tc-e5", "got " + w.eval("u9VideoKeyOf(curLesson)"));
l = go("tp", "dict");
check("C3 listenHubGo tp dict -> dictation", l && l.type === "dictation", l ? l.type : "null");
check("C4 listenHubGo tp dict qua TP_LISTEN (SUA v246: khong mo video tp-e10 nua)", l && l.src === "tpListen" && l.skillKey === "dictationTp:0", "got src=" + (l && l.src) + " skillKey=" + (l && l.skillKey));
l = go("tc", "shadowView");
check("C5 listenHubGo tc shadow -> skillSpeak", l && (l.type === "skillSpeak" || l.type === "speaking"), l ? l.type : "null");
l = go("tp", "shadowView");
check("C6 listenHubGo tp shadow -> skillListenLong view qua TP_LISTEN (SUA v246: khong mo skillSpeak video tp-e10 nua)", l && l.type === "skillListenLong" && l.shadowMode === "view" && l.src === "tpListen", l ? JSON.stringify({ type: l.type, mode: l.shadowMode, src: l.src }) : "null");
l = go("tc", "podcast");
check("C7 listenHubGo tc podcast -> podcast", l && l.type === "podcast", l ? l.type : "null");
l = go("zh", "dict");
check("C8 listenHubGo zh dict van chay", l && l.type === "dictation", l ? l.type : "null");

/* (D) Comment. */
check("D1 'dung 3 game' = 0 lan", (htmlSrc.match(/đúng 3 game/g) || []).length === 0);
check("D2 'Khu Tro choi moi: 5 game' = 1 lan", (htmlSrc.match(/Khu Trò chơi mới: 5 game/g) || []).length === 1);
check("D3 comment v139 khong con 'TC\/TP chua co'", htmlSrc.indexOf("TC/TP chưa có — hàng video an han") < 0);

/* (E) Tong so khong doi. */
const zv = w.eval("__C.zhVocab");
const ZS = w.eval("ZH_STROKES");
check("SUA 30/12 v328: 2120->3076 (+956 so do net); SUA 26/12 v320: 2115->2120 do +5 muc net S2-1/S2-3; E1 ZH_STROKES = 2.120 muc", ZS.length === 3076, "got " + ZS.length);
check("SUA 31/12 v332: 14355->14400 do +45 the moi A12 (ZH); SUA 31/12 v331: 14351->14355 (+4 the moi); SUA 30/12 v328: 14346->14351 (+5 the moi); E2 zhVocab = 561 bo / 14.346 the (SUA 19/12 v308 Dot A: 9649->14346 do +1 the ZH moi; SUA 23/11 v243: +842 the GF moi, 8802 -> 9644); SUA 04/12 v280: ZH 9644->9646 (+美国/美国人; 迟到 HSK4->HSK3); SUA 06/12 v285: 9646->9647 do +1 the 第一 HSK2 (v285-044); SUA 14/12 v301 DU-C-13: +2 the 一千 HSK1 / 一万 HSK2 (9647->9649)", zv.length === 561 && zv.reduce((a, s) => a + (s.cards || []).length, 0) === 14400, /* SUA 29/12 v327: HSK7 */
  "got " + zv.length + " bo / " + zv.reduce((a, s) => a + (s.cards || []).length, 0) + " the");

console.log("TONG: " + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);