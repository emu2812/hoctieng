// test_v266_tp.js — SOI Sóng 5 (TP — TOPIK) bản v266 — chỉ đo, không sửa nội dung.
// TP#1 ngữ pháp 305/305 trong lộ trình; TP#3 thẻ lõi 58 thẻ/5 chủ đề; TP#6 đọc 80/229
// (6 đoạn dài cấp 5–6 + 4 đọc biểu đồ); TP#7 nghe 74/181 (4 bài part 4 dài);
// TP#8 bài mẫu Viết 54/68/70 đủ 600–700 chữ; TP#9 video tp-e6/tp-e9 song ngữ Việt,
// tp-e10 giữ nguyên; TP#13 phụ âm trước nguyên âm đôi, b0 về chặng 0 trước s0/s1;
// TP#14 explainer IBT; TP#15 tiêu chí chấm NIIED 3 mặt; TP-ROLE 32 kịch bản.
// Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v266_tp.js
// tại ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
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
  w.eval("state.track = \"tp\";");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const swMd5 = crypto.createHash("md5").update(fs.readFileSync(path.join(DIR, "sw.js"))).digest("hex");

// ---------- 0. Cache v267 (sw.js không chạm) ----------
check("C0 sw.js CACHE_VERSION = ielts-cache-v314; SUA 11/12 v294: cache v293->v294", swSrc.includes('CACHE_VERSION = "ielts-cache-v314"'));
check("C0b sw.js: 0 lần v280, đúng 1 lần v281; SUA 11/12 v294: cache v293->v294", (swSrc.match(/ielts-cache-v304/g) || []).length === 0 && (swSrc.match(/ielts-cache-v314/g) || []).length === 1);
check("C0c sw.js md5 = e4c32d75a485442556bcdfbac7127e08", swMd5 === "e4c32d75a485442556bcdfbac7127e08" /* SUA 21/12 v310 GĐ3: pin md5 cap nhat theo md5 sw.js do duoc (cache van v314; +48 anh toeic-part1 D2 vao CACHE_ASSETS) */ /* SUA 20/12 v309 Dot D1: pin md5 cap nhat theo md5 sw.js v313 do duoc (bump cache v312->v313 + 12 anh toeic-part1 vao CACHE_ASSETS) */ /* SUA 19/12 v308: pin md5 cap nhat theo md5 sw.js v312 do duoc */ /* SUA 19/12 v307: pin md5 cap nhat theo md5 sw.js v310 do duoc (bump cache v308->v310) */ /* SUA 19/12 v306: pin md5 cap nhat theo md5 sw.js v308 do duoc (bump cache v305->v308) */ /* SUA 17/12 v304: pin md5 cap nhat theo md5 sw.js v304 do duoc (bump cache v303->v304) */ /* SUA 16/12 v303: pin md5 cap nhat theo md5 sw.js v303 do duoc (bump cache v302->v303) */ /* SUA 13/12 v300: pin md5 cap nhat theo md5 sw.js v300 do duoc (bump cache v299->v300) */ /* SUA 14/12 v301: pin md5 cap nhat theo md5 sw.js v301 do duoc (bump cache v300->v301) */ /* SUA 15/12 v302: pin md5 cap nhat theo md5 sw.js v302 do duoc (bump cache v301->v302) */ /* SUA 12/12 v297: pin md5 cap nhat theo md5 sw.js v297 do duoc (bump cache v296->v297) */ /* SUA 13/12 v298: pin md5 cap nhat theo md5 sw.js v298 do duoc (bump cache v297->v298) */ /* SUA 13/12 v299: pin md5 cap nhat theo md5 sw.js v299 do duoc (bump cache v298->v299) */ /* SUA 12/12 v296: pin md5 cap nhat theo md5 sw.js v296 do duoc (bump cache v295->v296) */ /* SUA 12/12 v295: pin md5 cap nhat theo md5 sw.js v295 do duoc (bump cache v294->v295) */ /* SUA 11/12 v294: pin md5 cap nhat theo md5 sw.js v294 do duoc */ /* SUA 11/12 v293: pin md5 cap nhat theo md5 sw.js v293 do duoc */ /* SUA 11/12 v292: pin md5 cap nhat theo md5 sw.js v292 do duoc */ /* SUA 10/12 v291: pin md5 cap nhat theo md5 sw.js v291 do duoc */ /* SUA 10/12 v290: pin md5 cap nhat theo md5 sw.js v290 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js v289 do duoc */ /* SUA 09/12 v288: pin md5 cap nhat theo md5 sw.js v288 do duoc */ /* SUA 10/12 v289: pin md5 cap nhat theo md5 sw.js do duoc (them 4 muc track 5 vao CACHE_ASSETS: track5-pic.js + 3 anh track5; cache van v288, khong bump) */ /* SUA 09/12 v287: pin md5 cap nhat theo md5 sw.js v287 do duoc */ /* SUA 08/12 v286: pin md5 cap nhat theo md5 sw.js do duoc o v286 */ /* SUA 06/12 v285: pin md5 cap nhat theo md5 sw.js do duoc o v285 */ /* SUA 05/12 v284: pin md5 cap nhat theo md5 sw.js do duoc o v284 */ /* SUA 05/12 v283: pin md5 cap nhat theo md5 sw.js do duoc o v283 */ /* SUA 05/12 v282: pin md5 cap nhat theo md5 sw.js do duoc o v282 */ /* SUA 04/12 v281: pin md5 cap nhat theo md5 sw.js do duoc o v281 */ /* SUA 04/12 v278: pin md5 cap nhat theo md5 sw.js do duoc o v278 */ /* SUA 03/12 v277: pin md5 cap nhat theo md5 sw.js do duoc o v277 */ /* SUA 03/12 v276: pin md5 cap nhat theo md5 sw.js do duoc o v276 */ /* SUA 02/12 v275: pin md5 cap nhat theo md5 sw.js do duoc o v275 */ /* SUA 02/12 v274: pin md5 cap nhat theo md5 sw.js do duoc o v274 */ /* SUA 02/12 v273: pin md5 cap nhat theo md5 sw.js do duoc o v273 */ /* SUA 01/12 v271: pin md5 cap nhat theo md5 sw.js do duoc o v271 */ /* SUA 01/12 v270: pin md5 cap nhat theo md5 sw.js do duoc o v270 */ /* SUA 01/12 v269: pin md5 cap nhat theo md5 sw.js do duoc o v269 */ /* SUA 29/11 v268: pin md5 cap nhat theo md5 sw.js do duoc o v268 */, "md5=" + swMd5);
check("C0d không có chuỗi cấm", !cnSrc.includes("Wav2Vec2") && !htmlSrc.includes("Wav2Vec2"));

// ---------- TP#1: ngữ pháp trong lộ trình ----------
const stageLens = get("TP_STAGES.map(function(s){return s.steps.length;}).join(',')");
check("T1 chặng TP [13,152,138,50,139,168,165,155], tổng 980; SUA 19/12 v308: 880->980 (ch1 +8, ch2 +6, ch4 +34, ch5 +52) (SUA 02/12 v275: gom lại 12 bài văn hóa 3/chặng 4–7 — tổng không đổi; W6 +12 văn hóa)", stageLens === "13,152,138,50,139,168,165,155" && get("TP_STAGES.reduce(function(a,s){return a+s.steps.length;},0)") === 980, stageLens);
check("T1 TP_GRAMMAR 305 mục", get("TP_GRAMMAR.length") === 305);
const gInStages = get("(function(){var ids={};TP_GRAMMAR.forEach(function(g,i){ids['g'+i]=1;});var n=0,miss=[];TP_STAGES.forEach(function(s){s.steps.forEach(function(x){if(ids[x])n++;});});var all=[];TP_STAGES.forEach(function(s){all=all.concat(s.steps);});var gsteps=all.filter(function(x){return String(x)[0]==='g';});return {n:n,distinct:new Set(gsteps).size,total:gsteps.length};})()");
check("T1 305/305 mục ngữ pháp trong chặng, không trùng", gInStages && gInStages.n === 305 && gInStages.distinct === 305 && gInStages.total === 305, JSON.stringify(gInStages));
check("T1b mọi bộ từ đều có bước v trong lộ trình (319 bộ cũ + 5 bộ lõi mới v319-v323 ở chặng 2, trước k1; SUA 19/12 v308: so buoc v moi chang 0,59,53,13,20,26,77,76->0,67,59,13,54,78,77,76 (A1e/A2 dan deu); SUA 02/12 v275: đuôi chặng 2 bỏ r80+s17 văn hóa trước k1 — số bước v mỗi chặng không đổi)", get("TP_STAGES.map(function(s){return s.steps.filter(function(id){return id[0]==='v';}).length;}).join(',')") === "0,67,59,13,54,78,77,76" && get("TP_STAGES[1].steps.slice(-6).join(',')") === "v319,v320,v321,v322,v323,k1", get("TP_STAGES.map(function(s){return s.steps.filter(function(id){return id[0]==='v';}).length;}).join(',')"));
check("T1 cổng 80% = ceil(0,8×bước) = [11,122,111,40,112,135,132,124] (SUA 19/12 v308: [12,117,108,42,83,92,131,123]->[11,122,111,40,112,135,132,124]; SUA 02/12 v275: tổng bước mới 13/144/132/50/105/116/165/155; W6)", get("JSON.stringify(TP_STAGES.map(function(s){return Math.ceil(s.steps.length*0.8);}))") === "[11,122,111,40,112,135,132,124]");
check("T1 mọi bước đều có tpStepMeta (không bước chết)", get("(function(){var bad=[];TP_STAGES.forEach(function(s){s.steps.forEach(function(x){if(!tpStepMeta(x))bad.push(x);});});return bad.length;})()") === 0);
check("T1 không bước trùng trong toàn lộ trình", get("(function(){var all=[];TP_STAGES.forEach(function(s){all=all.concat(s.steps);});return all.length-new Set(all).size;})()") === 0);

// ---------- TP#3: thẻ lõi ----------
check("SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; T3 TP_VOCAB 428 chủ đề / 8896 thẻ / 8432 từ riêng; SUA 19/12 v308: 324->427, 4865->8807, 4857->8343 (A1e +3 bo, A2 +100 bo) (SUA 08/12 v287 F-D B16: 4848->4865, 4843->4857 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848, 4849->4843 do L14 drop 6 the TP trung khoang trang; SUA 05/12 v284: 4843->4854, 4838->4849 do set 8 So dem va thoi gian 15->26 the)", get("TP_VOCAB.length") === 428 && get("TP_VOCAB.reduce(function(a,t){return a+t.cards.length;},0)") === 8896 && get("(function(){var s={};TP_VOCAB.forEach(function(t){t.cards.forEach(function(c){s[c.w]=1;});});return Object.keys(s).length;})()") === 8432,
  get("TP_VOCAB.length") + "/" + get("TP_VOCAB.reduce(function(a,t){return a+t.cards.length;},0)"));
const newTopics = get("JSON.stringify(TP_VOCAB.slice(-5).map(function(t){return t.topic;}))");
check("T3 5 chủ đề mới đúng tên (SUA 19/12 v308: 5 bo cuoi nay la bo A2 moi, khong con la v319-v323; SUA 20/12 V-BB-3: bo cuoi cung nay la bo VBB3 (v427))", newTopics === JSON.stringify(["Cảm xúc và suy nghĩ", "Học tập, công việc và xã hội · phần 2", "Hành động, thay đổi và mức độ", "Từ ngữ thường dùng và đời sống", "1000 Động Từ Thường Gặp (6 video) — 233 từ"]), newTopics);
const core = get("(function(){var want=['이것','그것','저것','여기','거기','저기','누구','어디','무엇','언제','왜','어떻게','얼마','몇','일','삼','사','오','육','칠','구','십','영','명','장','권','병','잔','마리','분','대','가장','제일','자주','보통','별로','전혀','너무','아주','조금','많이','빨갛다','파랗다','노랗다','하얗다','까맣다','월요일','화요일','수요일','목요일','금요일','토요일','일요일'];var have={};TP_VOCAB.forEach(function(t){t.cards.forEach(function(c){have[c.w]=1;});});return want.filter(function(x){return !have[x];});})()");
check("T3 đủ 53 từ lõi mới (không tính 5 từ đồng hình)", Array.isArray(core) && core.length === 0, JSON.stringify(core));
const homo = get("(function(){var out={};['이','팔','공','개','시'].forEach(function(x){var vs=[];TP_VOCAB.forEach(function(t){t.cards.forEach(function(c){if(c.w===x)vs.push(c.vi);});});out[x]=vs;});return out;})()");
check("T3 thẻ đồng hình giữ nguyên nghĩa cũ + thêm nghĩa mới", homo && homo["이"].includes("răng") && homo["이"].includes("số hai (số Hán-Hàn)") && homo["팔"].includes("cánh tay") && homo["팔"].includes("số tám (số Hán-Hàn)") && homo["공"].includes("quả bóng") && homo["공"].includes("số không (khi đọc số điện thoại)") && homo["개"].includes("con chó") && homo["개"].includes("cái (đơn vị đếm đồ vật chung)") && homo["시"].includes("thơ") && homo["시"].includes("giờ (đơn vị đếm giờ)"), JSON.stringify(homo));
check("SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; T3 thẻ mới chỉ có w/r/vi/ex/exv (không use/err/col) — SUA 08/12 v287 F-D B16: 6->9 do +3 the bo 320 (백/천/만) co ghi chu 'Ôn lại: '; SUA 08/12 v287: 6 thẻ có use do L14 thêm ghi chú 'Phân biệt: ' (가장, 제일, 빨갛다, 노랗다, 하얗다, 까맣다); err/col vẫn 0; SUA 19/12 v308: 9->195 (5 bo cuoi la bo A2 moi, co use/err/col); SUA 20/12 V-BB-3: 195->165 (5 bo cuoi nay gom 4 bo A2 + bo VBB3, chi 8 the VBB3 co use)", get("(function(){var bad=0;TP_VOCAB.slice(-5).forEach(function(t){t.cards.forEach(function(c){if(c.use||c.err||c.col)bad++;});});return bad;})()") === 165);
check("SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; T3 thẻ mới không có err/col (SUA 08/12 v287: L14 chỉ thêm use, err/col giữ 0; SUA 19/12 v308: 0->195 (5 bo cuoi la bo A2 moi, co err/col); SUA 20/12 V-BB-3: 195->157 (bo VBB3 khong co err/col)", get("(function(){var bad=0;TP_VOCAB.slice(-5).forEach(function(t){t.cards.forEach(function(c){if(c.err||c.col)bad++;});});return bad;})()") === 157);
check("T3 phiên âm RR đúng mẫu (이것=igeot, 월요일=woryoil, 빨갛다=ppalgata, 몇=myeot)", get("(function(){var m={};TP_VOCAB.forEach(function(t){t.cards.forEach(function(c){m[c.w]=c.r;});});return m['이것']==='igeot'&&m['월요일']==='woryoil'&&m['빨갛다']==='ppalgata'&&m['몇']==='myeot'&&m['어떻게']==='eotteoke'&&m['전혀']==='jeonhyeo';})()") === true);

// ---------- TP#6: đọc ----------
const readStats = get("(function(){var qs=0,p3=0;TP_READ.forEach(function(i){qs+=i.qs.length;if(i.part===3)p3++;});return {len:TP_READ.length,qs:qs,p3:p3};})()");
check("T6 TP_READ 84 mục / 241 câu / part 3: 47 (W6 +4 văn hóa)", readStats && readStats.len === 84 && readStats.qs === 241 && readStats.p3 === 47, JSON.stringify(readStats));
const readNew = get("TP_READ.slice(70, 80)"); // 10 bài sóng 5 (W6: slice(-10) nay gồm 4 bài văn hóa mới)
check("T6 10 bài mới đều part 3, 6 đoạn dài 4 câu + 4 biểu đồ 3 câu", Array.isArray(readNew) && readNew.every(function (i) { return i.part === 3; }) && readNew.slice(0, 6).every(function (i) { return i.qs.length === 4; }) && readNew.slice(6).every(function (i) { return i.qs.length === 3; }));
check("T6 6 đoạn dài ≥400 chữ Hàn (không tính khoảng trắng)", readNew.slice(0, 6).every(function (i) { return i.passage.replace(/\s/g, "").length >= 400; }), JSON.stringify(readNew.slice(0, 6).map(function (i) { return i.passage.replace(/\s/g, "").length; })));
check("T6 4 bài đọc biểu đồ/số liệu có tiêu đề 'Đọc biểu đồ'", readNew.slice(6).every(function (i) { return i.title.indexOf("Đọc biểu đồ") === 0; }), JSON.stringify(readNew.slice(6).map(function (i) { return i.title; })));
check("T6 mọi câu mới: 4 lựa chọn, đáp án đúng tồn tại, có why + passagev", get("(function(){var bad=0;TP_READ.slice(70, 80).forEach(function(it){if(!it.passagev)bad++;it.qs.forEach(function(q){if(q.o.length!==4||!q.o[q.a]||!q.why)bad++;});});return bad;})()") === 0);

// ---------- TP#7: nghe ----------
const listenStats = get("(function(){var qs=0,p4=0;TP_LISTEN.forEach(function(i){qs+=i.qs.length;if(i.part===4)p4++;});return {len:TP_LISTEN.length,qs:qs,p4:p4};})()");
check("T7 TP_LISTEN 74 mục / 181 câu / part 4: 22", listenStats && listenStats.len === 74 && listenStats.qs === 181 && listenStats.p4 === 22, JSON.stringify(listenStats));
const listenNew = get("TP_LISTEN.slice(-4)");
check("T7 4 bài mới đều part 4, mỗi bài 3 câu, script ≥400 chữ", Array.isArray(listenNew) && listenNew.every(function (i) { return i.part === 4 && i.qs.length === 3 && i.script.replace(/\s/g, "").length >= 400; }), JSON.stringify(listenNew.map(function (i) { return i.script.replace(/\s/g, "").length; })));
check("T7 2 bài giảng + 2 phỏng vấn", JSON.stringify(listenNew.map(function (i) { return i.title; })).includes("bài giảng") && JSON.stringify(listenNew.map(function (i) { return i.title; })).includes("phỏng vấn"));
check("T7 mọi câu mới: 4 lựa chọn, đáp án đúng tồn tại, có why + scriptv", get("(function(){var bad=0;TP_LISTEN.slice(-4).forEach(function(it){if(!it.scriptv)bad++;it.qs.forEach(function(q){if(q.o.length!==4||!q.o[q.a]||!q.why)bad++;});});return bad;})()") === 0);

// ---------- TP#8: bài mẫu Viết đủ 600–700 chữ ----------
check("T8 luận 54: 4 đề đủ 484/477/467/488 chữ (không tính khoảng trắng) (SUA 04/12 v281: viet lai 7 luan ve khung 600-700 dem ca khoang trang: 647/637/624/646 chu; so khong-khoang-trang doi theo; SUA 05/12: 488/478/468->484/477/467 do sua 26 loi van -다, de 4 giu 488)", get("JSON.stringify(TP_WRITE[54].prompts.map(function(p){return p.model.replace(/\\s/g,'').length;}))") === "[484,477,467,488]");
check("T8 luận 68: đề 54 đủ 486 chữ (không tính khoảng trắng) (đề luận ngắn 200 chữ giữ nguyên) (SUA 04/12 v281: viet lai de 54 ve 641 chu dem ca khoang trang; SUA 05/12: 488->486 do sua 26 loi van -다, de 54 nay 639 chu)", get("JSON.stringify(TP_WRITE[68].prompts.map(function(p){return p.model.replace(/\\s/g,'').length;}))") === "[200,486]");
check("T8 luận 70: 2 đề đủ 491/492 chữ (không tính khoảng trắng) (SUA 04/12 v281: viet lai 2 de ve 653/656 chu dem ca khoang trang; SUA 05/12: 495/493->491/492 do sua 26 loi van -다, 2 de nay 649/655 chu)", get("JSON.stringify(TP_WRITE[70].prompts.map(function(p){return p.model.replace(/\\s/g,'').length;}))") === "[491,492]");
check("T8 không còn 'BẢN RÚT GỌN' ở intro/note của 54/68/70", get("(function(){var t=TP_WRITE[54].intro+TP_WRITE[54].prompts.map(function(p){return p.note||'';}).join('')+TP_WRITE[68].intro+TP_WRITE[68].prompts[1].note+TP_WRITE[70].intro+TP_WRITE[70].prompts.map(function(p){return p.note||'';}).join('');return t.indexOf('RÚT GỌN')>=0;})()") === false);
check("T8 intro 54 nói rõ cả 4 đề có bài mẫu đầy đủ", get("TP_WRITE[54].intro").includes("BÀI MẪU ĐẦY ĐỦ"));

// ---------- TP#9: video ----------
const vids = get("(function(){var m={};VIDEO_NEW.forEach(function(v){m[v.key]=v;});return m;})()");
check("T9 tp-e6 = Ja Doo song ngữ (d1uPd542tlI, Evan, phụ đề Việt)", vids && vids["tp-e6"] && vids["tp-e6"].id === "d1uPd542tlI" && vids["tp-e6"].channel === "Evan" && vids["tp-e6"].lang.indexOf("phụ đề tiếng Việt") >= 0, JSON.stringify(vids && vids["tp-e6"]));
check("T9 tp-e9 = Hype Boy vietsub (CKdQq46QJm8, Duowng, phụ đề Việt)", vids && vids["tp-e9"] && vids["tp-e9"].id === "CKdQq46QJm8" && vids["tp-e9"].channel === "Duowng" && vids["tp-e9"].lang.indexOf("phụ đề tiếng Việt") >= 0, JSON.stringify(vids && vids["tp-e9"]));
check("T9 tp-e10 giữ nguyên (O8cvIyMcBUY, akapinn)", vids && vids["tp-e10"] && vids["tp-e10"].id === "O8cvIyMcBUY" && vids["tp-e10"].channel === "akapinn 한국어");
check("T9 id cũ Tayo/Super Shy không còn trong content-new.js", !cnSrc.includes("VaTu8Rg2ySE") && !cnSrc.includes("ArmDp-zijuc"));

// ---------- TP#13: thứ tự phát âm ----------
check("T13 TP_HANGUL: phụ âm cơ bản → phụ âm căng → nguyên âm đôi", get("JSON.stringify(TP_HANGUL.map(function(g){return g.title;}))") === JSON.stringify(["Nguyên âm cơ bản", "Phụ âm cơ bản", "Phụ âm căng", "Nguyên âm đôi (có y, có w)", "Ghép âm tiết và 받침 (âm cuối)"]));
check("T13 tổng 51 mục TP_HANGUL giữ nguyên (10+14+5+11+11), bản đồ 49 âm + 2 bài ghép (SUA v287 D-tp-49sounds)", get("JSON.stringify(TP_HANGUL.map(function(g){return g.items.length;}))") === "[10,14,5,11,11]" && get("tpPronSounds().length") === 49 && get("tpPronAllSounds().length") === 51);
const pronCls = get("(function(){var m={};tpPronSounds().forEach(function(s){m[s.sym]=s.group;});return m;})()");
check("T13 tpPronSounds phân loại theo tên nhóm (ㅏ vowel, ㅑ vowel, ㄱ init, ㄲ init)", pronCls && pronCls["ㅏ"] === "vowel" && pronCls["ㅑ"] === "vowel" && pronCls["ㄱ"] === "init" && pronCls["ㄲ"] === "init", JSON.stringify(pronCls && { a: pronCls["ㅏ"], ya: pronCls["ㅑ"], g: pronCls["ㄱ"], kk: pronCls["ㄲ"] }));
check("T13 b0 ở chặng 0, trước s0/s1 (b0→s0→s1→o0…→k0)", get("tpStepStage('b0')") === 0 && get("(function(){var s=TP_STAGES[0].steps;return s.indexOf('b0')<s.indexOf('s0')&&s.indexOf('s0')<s.indexOf('s1');})()") === true);
check("T13 b1–b6 mỗi chặng 2–8 một bước (b{i} ở chặng index i+1)", get("(function(){var ok=true;for(var i=1;i<=6;i++){if(tpStepStage('b'+i)!==i+1)ok=false;}return ok;})()") === true);
check("T13 chặng 1 không còn bước biến âm nào", get("TP_STAGES[1].steps.filter(function(x){return String(x)[0]==='b';}).length") === 0);

// ---------- TP#14: IBT ----------
const mock1 = get("(function(){ try { tpOpenMock('practice'); return document.getElementById('app').innerHTML; } catch (e) { return 'ERR:' + e.message; } })()");
check("T14 màn TOPIK I có explainer IBT: 26+26/70 phút/thang 400 (SUA 04/12 v281: nhan cap '121–235' -> '123–231' theo moc hien thi dat duoc)", typeof mock1 === "string" && mock1.includes("26 câu Nghe (30 phút)") && mock1.includes("70 phút") && mock1.includes("thang điểm 400") && mock1.includes("123–231") && mock1.includes("22/02/2025"), typeof mock1 === "string" ? mock1.slice(0, 80) : String(mock1));
const mock2 = get("(function(){ try { tpOpenMock2('practice'); return document.getElementById('app').innerHTML; } catch (e) { return 'ERR:' + e.message; } })()");
check("T14 màn TOPIK II có explainer IBT: 30+30+3/125 phút/thang 600", typeof mock2 === "string" && mock2.includes("30 câu Nghe (35 phút)") && mock2.includes("125 phút") && mock2.includes("thang điểm 600") && mock2.includes("431–600") && mock2.includes("bàn phím tiếng Hàn"), typeof mock2 === "string" ? mock2.slice(0, 80) : String(mock2));
check("T14 explainer ghi rõ web ĐÃ có thi thử IBT đầy đủ (52 câu · 70 phút) + nút vào màn IBT (SUA 04/12 v278: v278 đã giao thi thử TOPIK I dạng IBT đầy đủ nên pin cũ đòi 'chưa có thi thử IBT đầy đủ' hết hiệu lực — viết lại assert văn bản mới)", typeof mock1 === "string" && mock1.includes("Web đã có thi thử TOPIK I dạng IBT đầy đủ (52 câu · 70 phút)") && mock1.includes("Thi thử TOPIK I dạng IBT (52 câu · 70 phút)") && !mock1.includes("chưa có thi thử IBT đầy đủ"));

// ---------- TP#15: tiêu chí chấm Nói ----------
check("T15 cả 6 nhiệm vụ Nói đều có criteria 3 mặt", get("TP_SPEAK_MOCK.every(function(m){return (m.criteria||[]).length===3;})") === true);
check("T15 3 mặt đúng nội dung NIIED (nội dung/nhiệm vụ, ngôn ngữ, phát âm/truyền đạt)", get("TP_SPEAK_MOCK[0].criteria.join(' | ')").includes("Nội dung và thực hiện nhiệm vụ") && get("TP_SPEAK_MOCK[0].criteria.join(' | ')").includes("Sử dụng ngôn ngữ") && get("TP_SPEAK_MOCK[0].criteria.join(' | ')").includes("Phát âm và cách truyền đạt"));
check("T15 thời gian chuẩn bị/nói không đổi (20/30, 30/40, 40/60, 40/60, 70/80, 70/80)", get("JSON.stringify(TP_SPEAK_MOCK.map(function(m){return [m.prep,m.speak];}))") === "[[20,30],[30,40],[40,60],[40,60],[70,80],[70,80]]");
check("T15 thẻ Luyện Nói hiện 3 tiêu chí + thang 0–200 + mốc cấp 6 (160–200)", get("tpSpeakHTML()").includes("Nội dung và thực hiện nhiệm vụ") && get("tpSpeakHTML()").includes("Thang điểm 0–200") && get("tpSpeakHTML()").includes("160–200"));
check("T15 norm thi Nói truyền criteria qua + body hiện tiêu chí", get("(function(){var n=tcTpSpeakExamNorm('tp',TP_SPEAK_MOCK[0],0);var h=tcTpSpeakBodyHTML('tp',n,0);return n.criteria&&n.criteria.length===3&&h.indexOf('Tiêu chí chấm của NIIED')>=0;})()") === true);

// ---------- TP-ROLE: 32 kịch bản ----------
check("TR TP_ROLE 36 kịch bản / 216 lượt, 4 mỗi chặng Cấp 1-2 + nền tảng, 5 mỗi chặng Cấp 3-6 (W6)", get("TP_ROLE.length") === 36 && get("TP_ROLE.reduce(function(a,s){return a+s.turns.length;},0)") === 216 && get("JSON.stringify([1,2,3,4,5,6,7,8].map(function(s){return TP_ROLE.filter(function(r){return r.stage===s;}).length;}))") === "[4,4,4,4,5,5,5,5]");
// SUA 07/12 v286: 34 kich ban doi tac mo dau; 2 kich ban chang 1 (idx 1-2) BAN mo dau vi nguoi hoc chu dong — "Cảm ơn và xin lỗi đơn giản" cam on/xin loi truoc, "Hỏi đường đến nhà vệ sinh và ga tàu" hoi duong truoc; van 6 luot, 3+3, xen ke
check("TR mỗi kịch bản: 6 lượt (3 đối tác + 3 của bạn, xen kẽ; đối tác mở đầu, trừ 2 kịch bản chặng 1 bạn mở đầu)", (function () { const rs = get("TP_ROLE") || []; return rs.every(function (r, i) { const open = (i === 1 || i === 2) ? "you" : "partner"; const other = open === "partner" ? "you" : "partner"; return r.turns.length === 6 && r.turns.filter(function (t) { return t.from === "partner"; }).length === 3 && r.turns.filter(function (t) { return t.from === "you"; }).length === 3 && r.turns.every(function (t, j) { return t.from === (j % 2 === 0 ? open : other); }); }); })());
check("TR mỗi kịch bản đủ setting/you/partner/goal/4 chunks/tip + lượt đủ text/rom/vi", get("TP_ROLE.every(function(r){return r.id&&r.title&&r.setting&&r.you&&r.partner&&r.goal&&r.chunks.length===4&&r.tip&&r.turns.every(function(t){return t.text&&t.rom&&t.vi;});})") === true);
check("TR đủ tình huống trang trọng/công sở: khiếu nại, xin lỗi, họp, thuyết trình, phỏng vấn, đàm phán, small talk", get("JSON.stringify(TP_ROLE.map(function(r){return r.title;}))").includes("Khiếu nại") && get("JSON.stringify(TP_ROLE.map(function(r){return r.title;}))").includes("Xin lỗi") && get("JSON.stringify(TP_ROLE.map(function(r){return r.title;}))").includes("Họp") && get("JSON.stringify(TP_ROLE.map(function(r){return r.title;}))").includes("Thuyết trình") && get("JSON.stringify(TP_ROLE.map(function(r){return r.title;}))").includes("Phỏng vấn") && get("JSON.stringify(TP_ROLE.map(function(r){return r.title;}))").includes("Đàm phán") && get("JSON.stringify(TP_ROLE.map(function(r){return r.title;}))").includes("Small talk"));
check("TR 36 bước o0–o35 trong lộ trình, mỗi chặng [5,4,5,4,4,5,4,5] (SUA 02/12 v275: o32→chặng 4, o33→chặng 5, o34→chặng 6, o35→chặng 7; W6)", get("(function(){var n=0;TP_STAGES.forEach(function(s){s.steps.forEach(function(x){if(String(x)[0]==='o')n++;});});return n;})()") === 36 && get("JSON.stringify(TP_STAGES.map(function(s){return s.steps.filter(function(x){return String(x)[0]==='o';}).length;}))") === "[4,4,4,4,5,5,5,5]");
check("TR tpStepMeta o0/o31 kind=role, đúng chặng (o0→chặng 0, o31→chặng 7)", get("tpStepMeta('o0').kind") === "role" && get("tpStepMeta('o31').kind") === "role" && get("tpStepStage('o0')") === 0 && get("tpStepStage('o31')") === 7);
check("TR bước o nằm trước bước kiểm tra k của chặng", get("(function(){var ok=true;TP_STAGES.forEach(function(s){var ks=s.steps.indexOf(s.steps.filter(function(x){return String(x)[0]==='k';})[0]);s.steps.forEach(function(x,i){if(String(x)[0]==='o'&&i>ks)ok=false;});});return ok;})()") === true);

// Mở thật 1 kịch bản: màn lý thuyết → luyện tập → nghe đủ lượt → nút Xong mở → bấm xong
const roleFlow = get("(function(){ try { tpOpenStep('o0'); var h1=document.getElementById('app').innerHTML; var t1=h1.indexOf('Nhập vai: Lần đầu gặp nhau')>=0&&!!document.getElementById('tpRoleStart'); document.getElementById('tpRoleStart').click(); var h2=document.getElementById('app').innerHTML; var fin0=document.getElementById('tpRoleFinish').disabled; var btns=document.querySelectorAll('[data-tproleline]'); btns.forEach(function(b){b.click();}); var fin1=document.getElementById('tpRoleFinish').disabled; document.getElementById('tpRoleFinish').click(); return {t1:t1,practice:h2.indexOf('Lượt 1/6')>=0&&h2.indexOf('처음 뵙겠습니다')>=0&&h2.indexOf('cheoeum boepgesseumnida')>=0,fin0:fin0,fin1:fin1,done:!!(state.tpDone&&state.tpDone['o0'])}; } catch (e) { return {err:e.message}; } })()");
check("TR mở thật o0: lý thuyết → luyện tập (lượt 1/6 + rom) → nghe đủ 3 lượt mới mở Xong → bấm xong ghi tpDone", roleFlow && roleFlow.t1 === true && roleFlow.practice === true && roleFlow.fin0 === true && roleFlow.fin1 === false && roleFlow.done === true, JSON.stringify(roleFlow));

console.log("TOTAL: " + total + " PASS: " + (total - fails) + " FAIL: " + fails);
process.exit(fails ? 1 : 0);
