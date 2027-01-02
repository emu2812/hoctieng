/* v139 (M7): HANG "VIDEO CO PHU DE THAT" MO SAI TRACK + BREADCRUMB TP SAI.
   - Truoc: listenHubGo(track,"video") mo thang {type:"workspace"} = VOA tieng Anh
     o ca 4 track; breadcrumb "IELTS > Video giải trí > VOA..." ca khi dang o TP.
     LISTEN_HUB_NOTE.zh tu thua nhan hang video van mo VOA.
   - Sau: LISTEN_VIDEO_KEY = {en:"voa-break-the-news", zh:"zh-e10", tc:"tc-e5"}; hang
     video mo workspace voi wsVideoKey cua chinh track do (breadcrumb lay theo track
     cua video: HSK/TOEIC/TOPIK); TP chua co video that -> an han video, bam
     (neu goi thang) chi toast "chưa có video có phụ đề thật", khong mo VOA.
     tc-e5 = BBC Learning English "How to offer help" (NzYxS_Xy0oM), kich ban chinh
     thuc trong mo ta video, 30 cau — xem VIDEO_TC_E5_NGUON.md.
     tp-e10 = akapinn "Korean Short Story: Phone conversation" (O8cvIyMcBUY),
     transcript day du tren website chinh thuc akapinn.com, 11 cau — xem
     VIDEO_TP_E10_NGUON.md. Ca 4 track deu co video phu de that; khong con
     hang an / toast "chưa có video có phụ đề thật" o track nao.
   - Workspace noi dung ngon ngu: TTS dung giong zh-CN/ko-KR/en-US theo track cua
     video (truoc: speak() cung en-GB); tpSpeak them onend; wsScaffold/wsChips
     xu ly cau tieng Trung theo tung ky tu (chip 1 cau = lo dap an; scaffold
     hien ca cau o muc medium).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v139_subtitle_row.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function cnt(s, sub) { return s.split(sub).length - 1; }

const idx = fs.readFileSync(DIR + "/index.html", "utf8");
const cn = fs.readFileSync(DIR + "/content-new.js", "utf8");
const sw = fs.readFileSync(DIR + "/sw.js", "utf8");

// ---------- A. Tinh: cache + map video + ghi chu ----------
check("A1-cache sw.js 'ielts-cache-v333'; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", sw.indexOf('CACHE_VERSION = "ielts-cache-v359"') >= 0);
check("A2-khong con 'ielts-cache-v138' o 3 file", cnt(idx, "ielts-cache-v138") === 0 && cnt(cn, "ielts-cache-v138") === 0 && cnt(sw, "ielts-cache-v138") === 0);
check("A3-LISTEN_VIDEO_KEY co en + zh + tc + tp", idx.indexOf('LISTEN_VIDEO_KEY = { en: "voa-break-the-news", zh: "zh-e10", tc: "tc-e5", tp: "tp-e10" }') >= 0);
check("A4-zh-e10/tc-e5/tp-e10 moi key 1 lan, dung id (SUA 29/11 v266 W4 TC#13: tc-e5 BBC NzYxS_Xy0oM -> Friends S8SfNWz4LPg)", cnt(cn, 'key: "zh-e10"') === 1 && cn.indexOf('id: "5IgodoE6WUk"') >= 0 && cnt(cn, 'key: "tc-e5"') === 1 && cn.indexOf('id: "S8SfNWz4LPg"') >= 0 && cnt(cn, 'key: "tp-e10"') === 1 && cn.indexOf('id: "O8cvIyMcBUY"') >= 0);
check("A5-LISTEN_HUB_NOTE.zh da het (v246: Shadowing 10 buoc da co o ZH, note = \"\" va khong con VOA)", (function () { const m = idx.match(/var LISTEN_HUB_NOTE = \{[^}]*\}/); return m && m[0].indexOf('zh: ""') >= 0 && m[0].indexOf("VOA") < 0; })());
check("A6-khong con cau 'hang video dang an' o bat ky track nao", idx.indexOf('đang ẩn vì chưa có video công sở nào') < 0 && idx.indexOf('đang ẩn vì chưa có video tiếng Hàn nào') < 0);
check("A7-workspaceData tra them track", idx.indexOf("key: key, track: track, trackName: trackName") >= 0);
check("A8-khong con listenHubGo mo workspace khong key", idx.indexOf('openLesson({ type: "workspace" });\n    return;\n  }\n  if (key === "link")') < 0);

// ---------- B. Nap web vao jsdom ----------
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = cn;
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(idx))) inlines.push(mm[1]);

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }

function makeDom() {
  const dom = new JSDOM(idx, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  const saidLangs = [];
  w.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ""; this.rate = 1; };
  w.speechSynthesis = { cancel() {}, speak(u) { saidLangs.push(u.lang); if (u.onend) { try { u.onend(); } catch (e) {} } }, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }), enumerateDevices: () => Promise.resolve([]) }, configurable: true }); } catch (e) {}
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  let evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
  catch (e) { evalErr = e.message; }
  return { w: w, d: w.document, saidLangs: saidLangs, evalErr: evalErr };
}
function evOf(w, x) { try { return w.eval(x); } catch (e) { return "EV_ERR:" + e.message; } }
async function landAsGuest(w, d, landId) {
  /* PIN-B3 v304 S1: #land* da bo, onboarding 1 man chan tab — dat state truc tiep
     (track theo landId) roi go('practice'). */
  const tr = landId.replace("land", "").toLowerCase();
  w.eval("state.track='" + tr + "'; state.trackChosen=true; state.onboardingDone=true; try{saveState();}catch(e){} go('practice');");
  await sleep(150);
  /* SUA 13/12 v300 N4: hang video o cum G3 bi park luc mo tab — mo cum truoc roi moi tim nut. */
  (function () { var c = d.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
}

(async function () {
  // ---------- B. Ham dung chung ----------
  const z0 = makeDom();
  check("B0-web nap khong loi eval", z0.evalErr === "", z0.evalErr);
  const w0 = z0.w;
  check("B1-listenHubHTML('zh') co hang video rieng", String(evOf(w0, "listenHubHTML('zh')")).indexOf('id="listenVideoRow"') >= 0);
  check("B2-listenHubHTML('en') co hang video rieng", String(evOf(w0, "listenHubHTML('en')")).indexOf('id="listenVideoRow"') >= 0);
  check("B3-listenHubHTML('tc') CO hang video rieng", String(evOf(w0, "listenHubHTML('tc')")).indexOf('id="listenVideoRow"') >= 0);
  check("B4-listenHubHTML('tp') CO hang video rieng", String(evOf(w0, "listenHubHTML('tp')")).indexOf('id="listenVideoRow"') >= 0);
  check("B5-VIDEO_LINES['zh-e10'] du 24 cau", evOf(w0, "VIDEO_LINES['zh-e10'].length") === 24);
  check("B5b-VIDEO_NEW 91 -> 92 -> 93 -> 92 -> 94 -> 95 video (SUA 19/12 v308 Dot A: 92->94 do khoi phuc tp-w12/tp-w18; SUA 10/12 v290 W2 DU-C-09: 93->92 do xoa en-e1 video chet oEmbed 404; zh-e7 bi go o Song 2; SUA 29/11 v266 W4: so dung moi la 92; SUA 01/12 v271: 92->93, tp-w10/tp-w12/tp-w17/tp-w18 thay bang tp-w10a/b/c + tp-w17a/b; SUA 26/12 v319: 94->95 do thêm tc-w17 (oEmzTPz4wfQ, IIG, cấu trúc đề thi TOEIC); tp-w3 vẫn 1 mục, nay có 2 video con (3H4xg_0nPQ4 + VL5KW1WO0uM))", evOf(w0, "VIDEO_NEW.length") === 95, String(evOf(w0, "VIDEO_NEW.length")));
  check("B5e-VIDEO_LINES['tp-e10'] du 11 cau", evOf(w0, "VIDEO_LINES['tp-e10'].length") === 11);
  check("B5f-VIDEO_LINES['tp-e10'] cau 1 dung nguyen van akapinn", evOf(w0, "VIDEO_LINES['tp-e10'][0].en") === "여보세요?" && evOf(w0, "VIDEO_LINES['tp-e10'][0].who") === "자피" && evOf(w0, "VIDEO_LINES['tp-e10'][0].py") === "Yeoboseyo?");
  check("B5c-VIDEO_LINES['tc-e5'] du 5 cum (SUA 29/11 v266 W4 TC#13: 30 cau BBC -> 5 cum Friends da kiem chung)", evOf(w0, "VIDEO_LINES['tc-e5'].length") === 5);
  check("B5d-VIDEO_LINES['tc-e5'] cau 1 la cum Friends 'be ourselves' (SUA 29/11 v266 W4 TC#13)", evOf(w0, "VIDEO_LINES['tc-e5'][0].en") === "be ourselves" && evOf(w0, "VIDEO_LINES['tc-e5'][0].who") === "Friends");
  check("B6-wsScaffold tieng Trung: easy goi y 2 ky tu dau + gach", (function () { const s = String(evOf(w0, "wsScaffold('嗨，小爱，最近怎么样？','easy')")); return s.indexOf("嗨，") === 0 && s.indexOf("_") > 0; })(), evOf(w0, "wsScaffold('嗨，小爱，最近怎么样？','easy')"));
  check("B7-wsScaffold tieng Trung: medium chi 1 ky tu dau + gach", (function () { const s = String(evOf(w0, "wsScaffold('嗨，小爱，最近怎么样？','medium')")); return s.indexOf("嗨") === 0 && s.indexOf("小") < 0 && s.indexOf("_") > 0; })(), evOf(w0, "wsScaffold('嗨，小爱，最近怎么样？','medium')"));
  check("B8-wsChips tieng Trung = rong (khong lo dap an)", JSON.stringify(evOf(w0, "wsChips('嗨，小爱，最近怎么样？','easy')")) === "[]");
  check("B9-wsChips tieng Anh van co chip tu", evOf(w0, "wsChips('Welcome to English in a minute','easy').length") > 0);
  check("B10-tpSpeak nhan onend (ghi am ko-KR + goi onend)", (function () { let called = false; z0.w.eval("tpSpeak('안녕하세요', null, function(){ window.__tpOnendCalled = true; })"); return z0.w.__tpOnendCalled === true && z0.saidLangs[z0.saidLangs.length - 1] === "ko-KR"; })());

  // ---------- C. Duong nguoi dung ZH: hang video -> workspace zh-e10 ----------
  const z = makeDom();
  const wz = z.w, dz = z.d;
  await landAsGuest(wz, dz, "landZh");
  const rowZh = dz.querySelector('#listenVideoRow [data-lhub="video"]');
  check("C1-man Luyen tap ZH co nut hang video that", !!rowZh);
  if (rowZh) { rowZh.click(); await sleep(150); }
  check("C2-bam hang video ZH mo workspace wsVideoKey='zh-e10'", evOf(wz, "curLesson && curLesson.type") === "workspace" && evOf(wz, "curLesson && curLesson.wsVideoKey") === "zh-e10", evOf(wz, "curLesson && curLesson.type") + "/" + evOf(wz, "curLesson && curLesson.wsVideoKey"));
  const bcZh = dz.querySelector("#wsBreadcrumb");
  check("C3-breadcrumb ZH 'HSK > Video giải trí > Video Call with a friend'", !!bcZh && norm(bcZh.textContent).indexOf("HSK > Video giải trí > Video Call with a friend") === 0, bcZh ? norm(bcZh.textContent) : "khong co breadcrumb");
  check("C4-breadcrumb ZH khong co chu IELTS", !bcZh || bcZh.textContent.indexOf("IELTS") < 0);
  check("C5-ban chep workspace ZH du 24 cau, cau 1 tieng Trung", dz.querySelectorAll("#wsTransCol ol li").length === 24 && norm(dz.querySelector("#wsTransCol ol li").textContent).indexOf("嗨，小爱，最近怎么样？") >= 0);
  const inpZh = dz.querySelector("#wsInp");
  if (inpZh) { inpZh.value = "嗨，小爱，最近怎么样？"; const ck = dz.querySelector("#wsCheck"); if (ck) { ck.click(); await sleep(120); } }
  check("C6-go dung cau 1 tieng Trung -> 'Đúng ngay lần đầu'", !!dz.querySelector("#wsResult") && norm(dz.querySelector("#wsResult").textContent).indexOf("Đúng ngay lần đầu") >= 0, dz.querySelector("#wsResult") ? norm(dz.querySelector("#wsResult").textContent) : "khong co wsResult");
  const stZh = dz.querySelector("#wsStart");
  if (stZh) { z.saidLangs.length = 0; stZh.click(); await sleep(120); }
  check("C7-nut 'Bắt đầu' workspace ZH doc bang zh-CN", z.saidLangs[0] === "zh-CN", JSON.stringify(z.saidLangs));

  // ---------- D. Duong nguoi dung EN: hang video -> workspace VOA ----------
  const e = makeDom();
  const we = e.w, de = e.d;
  await landAsGuest(we, de, "landEn");
  const rowEn = de.querySelector('#listenVideoRow [data-lhub="video"]');
  check("D1-man Luyen tap EN co nut hang video that", !!rowEn);
  if (rowEn) { rowEn.click(); await sleep(150); }
  check("D2-bam hang video EN mo workspace VOA (khong doi key mac dinh)", evOf(we, "curLesson && curLesson.type") === "workspace" && (evOf(we, "curLesson && curLesson.wsVideoKey") === undefined || evOf(we, "curLesson && curLesson.wsVideoKey") === "voa-break-the-news"), evOf(we, "curLesson && curLesson.wsVideoKey"));
  const bcEn = de.querySelector("#wsBreadcrumb");
  check("D3-breadcrumb EN 'IELTS > Video giải trí > VOA: Break the News'", !!bcEn && norm(bcEn.textContent).indexOf("IELTS > Video giải trí > VOA: Break the News") === 0, bcEn ? norm(bcEn.textContent) : "khong co breadcrumb");
  const stEn = de.querySelector("#wsStart");
  if (stEn) { e.saidLangs.length = 0; stEn.click(); await sleep(120); }
  check("D4-nut 'Bắt đầu' workspace EN doc bang en-US", e.saidLangs[0] === "en-US", JSON.stringify(e.saidLangs));

  // ---------- G. Duong nguoi dung TP: hang video -> workspace tp-e10 ----------
  const tp = makeDom();
  const wtp = tp.w, dtp = tp.d;
  await landAsGuest(wtp, dtp, "landTp");
  const rowTp = dtp.querySelector('#listenVideoRow [data-lhub="video"]');
  check("G1-man Luyen tap TP co nut hang video that", !!rowTp);
  if (rowTp) { rowTp.click(); await sleep(150); }
  check("G2-bam hang video TP mo workspace wsVideoKey='tp-e10'", evOf(wtp, "curLesson && curLesson.type") === "workspace" && evOf(wtp, "curLesson && curLesson.wsVideoKey") === "tp-e10", evOf(wtp, "curLesson && curLesson.type") + "/" + evOf(wtp, "curLesson && curLesson.wsVideoKey"));
  const bcTp = dtp.querySelector("#wsBreadcrumb");
  check("G3-breadcrumb TP 'TOPIK > Video giải trí > Korean Short Story for Real Beginners [ 통화 : Phone conversation ]' (SUA 26/12 v320: title cu 'Gọi điện rủ đi ăn thịt nướng' da doi thanh title YouTube that cua video tp-e10 tu v201, do bang content-new.js:212256)", !!bcTp && norm(bcTp.textContent).indexOf("TOPIK > Video giải trí > Korean Short Story for Real Beginners [ 통화 : Phone conversation ]") === 0, bcTp ? norm(bcTp.textContent) : "khong co breadcrumb");
  check("G4-breadcrumb TP khong co chu IELTS/HSK/TOEIC", !bcTp || (bcTp.textContent.indexOf("IELTS") < 0 && bcTp.textContent.indexOf("HSK") < 0 && bcTp.textContent.indexOf("TOEIC") < 0));
  check("G5-ban chep workspace TP du 11 cau, cau 1 tieng Han", dtp.querySelectorAll("#wsTransCol ol li").length === 11 && norm(dtp.querySelector("#wsTransCol ol li").textContent).indexOf("여보세요?") >= 0);
  const inpTp = dtp.querySelector("#wsInp");
  if (inpTp) { inpTp.value = "여보세요?"; const ck = dtp.querySelector("#wsCheck"); if (ck) { ck.click(); await sleep(120); } }
  check("G6-go dung cau 1 tieng Han -> 'Đúng ngay lần đầu'", !!dtp.querySelector("#wsResult") && norm(dtp.querySelector("#wsResult").textContent).indexOf("Đúng ngay lần đầu") >= 0, dtp.querySelector("#wsResult") ? norm(dtp.querySelector("#wsResult").textContent) : "khong co wsResult");
  const stTp = dtp.querySelector("#wsStart");
  if (stTp) { tp.saidLangs.length = 0; stTp.click(); await sleep(120); }
  check("G7-nut 'Bắt đầu' workspace TP doc bang ko-KR", tp.saidLangs[0] === "ko-KR", JSON.stringify(tp.saidLangs));

  // ---------- F. Duong nguoi dung TC: hang video -> workspace tc-e5 ----------
  const tc = makeDom();
  const wtc = tc.w, dtc = tc.d;
  await landAsGuest(wtc, dtc, "landTc");
  const rowTc = dtc.querySelector('#listenVideoRow [data-lhub="video"]');
  check("F1-man Luyen tap TC co nut hang video that", !!rowTc);
  if (rowTc) { rowTc.click(); await sleep(150); }
  check("F2-bam hang video TC mo workspace wsVideoKey='tc-e5'", evOf(wtc, "curLesson && curLesson.type") === "workspace" && evOf(wtc, "curLesson && curLesson.wsVideoKey") === "tc-e5", evOf(wtc, "curLesson && curLesson.type") + "/" + evOf(wtc, "curLesson && curLesson.wsVideoKey"));
  const bcTc = dtc.querySelector("#wsBreadcrumb");
  check("F3-breadcrumb TC 'TOEIC > Video giải trí > Học tiếng Anh qua phim Friends...' (SUA 29/11 v266 W4 TC#13)", !!bcTc && norm(bcTc.textContent).indexOf("TOEIC > Video giải trí > Học tiếng Anh qua phim Friends") === 0, bcTc ? norm(bcTc.textContent) : "khong co breadcrumb");
  check("F4-breadcrumb TC khong co chu IELTS/HSK/TOPIK", !bcTc || (bcTc.textContent.indexOf("IELTS") < 0 && bcTc.textContent.indexOf("HSK") < 0 && bcTc.textContent.indexOf("TOPIK") < 0));
  check("F5-ban chep workspace TC du 5 cum, cum 1 tieng Anh 'be ourselves' (SUA 29/11 v266 W4 TC#13)", dtc.querySelectorAll("#wsTransCol ol li").length === 5 && norm(dtc.querySelector("#wsTransCol ol li").textContent).indexOf("be ourselves") >= 0);
  const inpTc = dtc.querySelector("#wsInp");
  if (inpTc) { inpTc.value = "be ourselves"; const ck = dtc.querySelector("#wsCheck"); if (ck) { ck.click(); await sleep(120); } }
  check("F6-go dung cum 1 tieng Anh 'be ourselves' -> 'Đúng ngay lần đầu' (SUA 29/11 v266 W4 TC#13)", !!dtc.querySelector("#wsResult") && norm(dtc.querySelector("#wsResult").textContent).indexOf("Đúng ngay lần đầu") >= 0, dtc.querySelector("#wsResult") ? norm(dtc.querySelector("#wsResult").textContent) : "khong co wsResult");
  const stTc = dtc.querySelector("#wsStart");
  if (stTc) { tc.saidLangs.length = 0; stTc.click(); await sleep(120); }
  check("F7-nut 'Bắt đầu' workspace TC doc bang en-US (SUA W1-B3 S1-5: TC giong My)", tc.saidLangs[0] === "en-US", JSON.stringify(tc.saidLangs));

  console.log("\nTONG V139 SUBTITLE ROW: " + (total - fails) + " PASS, " + fails + " FAIL / " + total);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("CRASH:", e.message); process.exit(1); });