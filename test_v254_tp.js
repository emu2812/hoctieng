/* v254: SOI LAI TRACK TOPIK (TP) — CHI DO, KHONG SUA.
   So lieu do that 25/11/2026 tren nhap = live v253 (md5 index f41f6d52,
   sw cf18a5dc, content-new 33251c4d, content.js 28f38ada, g71 5632c243).
   Tai dung loader gop config.js + content.js (standalone) + content-new.js
   + inline scripts + g71_*.js, eval qua jsdom (xem scratch-v254/measure_tp.js).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v254_tp.js
   tai ~/workspace/ielts-rebuild/ — ky vong 0 FAIL. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = []; const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort().map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines.join("\n") + "\n" + g71Src);
function get(n) { try { return w.eval("typeof " + n + " !== 'undefined' ? " + n + " : null"); } catch (e) { return null; } }
function ev(code) { try { return w.eval(code); } catch (e) { return "ERR:" + e.message; } }

// ---------- 1. Tu vung ----------
const tv = get("TP_VOCAB");
const allCards = []; tv.forEach(s => (s.cards || []).forEach(c => allCards.push(c)));
check("SUA 29/12 v324: 460->539 bo do +79 bo NIKL moi vao lo trinh; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TP_VOCAB 460 bo; SUA 19/12 v308: 324->427 (A1e +3 bo, A2 +100 bo)", tv.length === 539, tv.length);
check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 31/12 v332: 14263->14268 do +5 the moi A12 (TP); SUA 29/12 v324: TP 10373->14263 the do +3890 the NIKL moi; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TP_VOCAB 10373 the; SUA 19/12 v308: 4865->8807 (A1e +3 bo, A2 +100 bo) (SUA 08/12 v287 F-D B16: 4848->4865 (+17 the bo 319-323); SUA 08/12 v287: 4854->4848 do L14 drop 6 the TP trung khoang trang; SUA 05/12 v284: 4843->4854 do bo So dem va thoi gian +11 the)", allCards.length === 14270, allCards.length);
check("SUA 01/01 v337: 14268->14270 do +2 the 고/로맨틱하다; SUA 31/12 v332: TP 13780->13784 tu rieng do +5 the A12 (1 tu trung 기르다); SUA 29/12 v324: TP 9890->13780 tu rieng do +3890 tu moi NIKL; SUA 23/12 v315 F4: 429/8.916->460/10.373 do +31 bo/+1.457 the NIKL; SUA 21/12 v311 run13-fix: 428->429 bo, 8896->8916 the (bo moi v428 'Chao hoi va gioi thieu' 20 the, L-08 GĐ2); SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TP_VOCAB 9890 tu rieng; SUA 19/12 v308: 4857->8343 (+3486 tu moi A2/A1e) (5 tu dong hinh co 2 nghia) (SUA 08/12 v287 F-D B16: 4843->4857 (+14 tu moi, 3 tu 백/천/만 da co o bo 8); SUA 08/12 v287: 4849->4843 do L14 drop 6 the TP, deu la tu rieng; SUA 05/12 v284: 4838->4849 do +11 the moi deu la tu moi)", new Set(allCards.map(c => c.w)).size === 13786);
check("SUA 20/12 V-BB-3: 427->428 bo, 8807->8896 the; TP the co use/err/col: use 10.373, err 10.373, col 10.373 / 10373 the (SUA 23/12 v315 F4: use 4.965->4.968 do +3 the NIKL co use, tong 8.916->10.373); SUA 19/12 v308: use 1612->4957, err 1311->4639, col 311->3639 (the A2 moi co use/err/col) (SUA 08/12 v287 F-D B16: use 609->612 do +3 the bo 320 co use; SUA 08/12 v287: use 311->609 do L14 them ghi chu 'Phân biệt: ' cho 298 the TP chua co use; err/col giu nguyen 311; SUA 05/12 v284: 300->311 do 11 the moi deu co use+err+col); SUA 14/12 v301 WR-TP: use 612->1612, err 311->1311, col giu 311 (do that bang probe /tmp/probe_use_c.js, load content.js STANDALONE + content-new.js NHAP); SUA 24/12 v316: use 4.968 -> 10.373, err 4.639 -> 10.373, col 3.639 -> 10.373 do WR-TP dien use/err/col cho 6.734 the (sau TP 10.373/10.373); GA got [10373, 10373, 10373]; do lai bang probe_fixD_counts.js, khop GA run 51508606514",
  allCards.filter(c => c.use).length === 10378 && allCards.filter(c => c.err).length === 10378 && allCards.filter(c => c.col).length === 10378,
  [allCards.filter(c => c.use).length, allCards.filter(c => c.err).length, allCards.filter(c => c.col).length]);
check("TP thanh ngu: 2 bo rieng x 15 the",
  tv.filter(s => /thành ngữ/i.test(s.topic || "")).length === 2 &&
  tv.filter(s => /thành ngữ/i.test(s.topic || "")).every(s => (s.cards || []).length === 15));

// ---------- 2. Ngu phap ----------
const tg = get("TP_GRAMMAR");
let gQuiz = 0; tg.forEach(g => { gQuiz += (((g.quiz || g.q || g.questions) || []).length); });
check("SUA 31/12 v332: TP_GRAMMAR 325->327 do +2 muc g325/g326 A13; TP_GRAMMAR 327 muc (SUA 27/11 v263: 203->305)", tg.length === 327, tg.length);
check("SUA 31/12 v332: quiz TP 1950->1962 do +2 muc x 6 cau A13; TP_GRAMMAR 1962 cau quiz (SUA 27/11 v263: 1218->1830)", gQuiz === 1962, gQuiz);
check("SUA 31/12 v332: TOPIK I 107->109 do +g325/g326 A13 (ca 2 TOPIK I); TP_GRAMMAR theo cap: I 109 / I-II 4 / II 214 (SUA 22/12 W1-A: 194->214 do +20 muc TOPIK II; SUA 27/11 v263: 65/4/134->107/4/194)",
  tg.filter(g => g.level === "TOPIK I").length === 109 &&
  tg.filter(g => g.level === "TOPIK I–II").length === 4 &&
  tg.filter(g => g.level === "TOPIK II").length === 214,
  JSON.stringify(tg.reduce((o, g) => { o[g.level] = (o[g.level] || 0) + 1; return o; }, {})));
const gByName = n => tg.find(g => (g.name || "").indexOf(n) >= 0);
check("TP ngu phap: 아/어서 co muc rieng, explain dung (khong dung truoc menh lenh)",
  !!gByName("아/어서") && /không dùng|Không dùng/.test(gByName("아/어서").explain || "") && /mệnh lệnh/.test(gByName("아/어서").explain || ""));
check("TP ngu phap: (으)니까 co muc rieng, explain dung (DUOC dung truoc menh lenh)",
  !!gByName("(으)니까") && /ĐƯỢC dùng|được dùng/.test(gByName("(으)니까").explain || "") && /mệnh lệnh/.test(gByName("(으)니까").explain || ""));
const hon6 = gByName("6 cách nói");
check("TP kinh ngu: muc 6 cach noi day du 6 muc (합쇼체/해요체/해체/하오체/하게체/해라체)",
  !!hon6 && ["합쇼체", "해요체", "해체", "하오체", "하게체", "해라체"].every(x => (hon6.explain || "").indexOf(x) >= 0));
check("TP kinh ngu: 16 muc rieng (SUA 22/12 W1-A: 14->16 do +2 muc khop mau: -op-/-sap-/-jaop- kinh ngu co (g315), Dien van nghi le (g318, explain co Kinh ngu); SUA 27/11 v263: 9 -> 14 do +5 muc moi khop mau: Kính ngữ công sở cơ bản, Đơn vị đếm người, So sánh hơn/kém, Ngôi thứ ba, Phương ngữ nâng cao; SUA v259: 7 -> 9 do +2 muc khop mau: -에게/한테/께, 께서/께서는)",
  tg.filter(g => /kính ngữ|존댓말|6 mức|mức nói/i.test((g.name || "") + " " + (g.explain || ""))).length === 16);

// ---------- 3. Phat am: Hangul + Sandhi ----------
const th = get("TP_HANGUL");
const hangulItems = th.flatMap(g => g.items || []);
check("TP_HANGUL 51 am / 5 nhom (10+14+5+11+11) (SUA 29/11 v266 W5: phu am truoc nguyen am doi)",
  hangulItems.length === 51 && th.length === 5 &&
  th.map(g => g.items.length).join(",") === "10,14,5,11,11",
  th.map(g => g.items.length).join(","));
check("TP_SANDHI 7 bai", get("TP_SANDHI").length === 7);
const sandhi = get("TP_SANDHI");
check("TP_SANDHI mui hoa: quy tac dung (ㄱ→ㅇ, ㄷ→ㄴ, ㅂ→ㅁ truoc ㄴ/ㅁ)",
  /ㄱ thành ㅇ/.test(sandhi[1].rule) && /ㄷ thành ㄴ/.test(sandhi[1].rule) && /ㅂ thành ㅁ/.test(sandhi[1].rule));
check("TP chan doan PRON_DIAG_SETS.tp 25 mau", (get("PRON_DIAG_SETS") || {}).tp && get("PRON_DIAG_SETS").tp.length === 25);
check("TP khoa tuan tu phat am v211 con chay (trackPronTryOpen + tpPronNextSym)",
  (htmlSrc.match(/trackPronTryOpen/g) || []).length >= 1 && (htmlSrc.match(/tpPronNextSym/g) || []).length >= 1);

// ---------- 4. Video tung am (v247) ----------
const withVid = hangulItems.filter(i => i.vid);
check("TP video tung am: 51/51 co vid", withVid.length === 51, withVid.length);
check("TP video tung am: 19 video rieng biet (khop evidence v247)",
  new Set(withVid.map(i => i.vid)).size === 19, new Set(withVid.map(i => i.vid)).size);
check("TP video tung am: moi vid dung dinh dang 11 ky tu",
  withVid.every(i => /^[A-Za-z0-9_-]{11}$/.test(i.vid)));
check("TP video tung am: 0/51 co seg (khong doan moc — caption phai noi video nhom)",
  hangulItems.filter(i => i.seg).length === 0);
check("TP video tung am: chi 1 video rieng that (ㅏ jkhLt7dBAs8); 8 muc co vid khong chia se voi muc khac",
  hangulItems.find(i => i.k === "ㅏ").vid === "jkhLt7dBAs8" &&
  hangulItems.filter(i => withVid.filter(j => j.vid === i.vid).length === 1).length === 8);
check("TP tpPronSounds passthrough vid/vch (49 am + 2 bai ghep; SUA v287 D-tp-49sounds)",
  ev("typeof tpPronSounds === 'function' ? tpPronSounds().length : 0") === 49 &&
  ev("typeof tpPronAllSounds === 'function' ? tpPronAllSounds().length : 0") === 51 &&
  ev("typeof tpPronSounds === 'function' ? tpPronSounds().every(function(e){return !!e.vid && !!e.vch;}) : false") === true);
check("TP caption video phat am trung thuc: khong seg -> 'Video nay day ca nhom'",
  htmlSrc.indexOf("Video này dạy cả nhóm") >= 0);

// ---------- 5. Viet chu Hangul + video net chu (v248) ----------
const tst = get("TP_STROKES");
check("TP_STROKES 65 muc", tst.length === 65, tst.length);
const twv = get("TP_WRITE_VIDEOS");
const wvKeys = Object.keys(twv);
check("TP_WRITE_VIDEOS 49/65 muc (SUA 29/11 v268 V21: +15 video ca bai; SUA 26/12 v320 GĐ4-C: +2 국/잎; SUA 01/01 v334 audit de-thi-that: +2 — 밖/읊)", wvKeys.length === 49, wvKeys.length);
const missing = tst.map(s => s.han).filter(k => !twv[k]);
check("TP_WRITE_VIDEOS thieu 16 muc, ghi ro: 16 am tiet (SUA 29/11 v268 V21: 11 nguyen am doi + 한/산/옷/밥 da co video ca bai; SUA 26/12 v320 GĐ4-C: 국/잎 da co video; SUA 01/01 v334 audit de-thi-that: 밖/읊 da co video)",
  JSON.stringify(missing) === JSON.stringify(["어", "학", "말", "집", "박", "눈", "꽃", "물", "달", "밤", "봄", "방", "강", "값", "읽", "삶"]),
  missing.join(" "));
const isLetterStroke = s => !/Batchim|Âm tiết/.test(s.g || "");
const letterStrokes = tst.filter(isLetterStroke), syllStrokes = tst.filter(s => !isLetterStroke(s));
check("TP_WRITE_VIDEOS: chu cai 40/40 + am tiet 9/25 (가 한 산 옷 밥 국 잎 밖 읊) (SUA 29/11 v268 V21; SUA 26/12 v320 GĐ4-C: +국/잎; SUA 01/01 v334 audit de-thi-that: +밖/읊) — phan loai theo nhom TP_STROKES",
  letterStrokes.filter(s => twv[s.han]).length === 40 && syllStrokes.filter(s => twv[s.han]).length === 9 &&
  twv["가"] && twv["가"].start === 23 &&
  letterStrokes.filter(s => !twv[s.han]).length === 0 &&
  syllStrokes.filter(s => twv[s.han]).map(s => s.han).join(" ") === "가 한 국 밖 산 옷 밥 잎 읊", /* thu tu TP_STROKES: 국 la am tiet mau, dung truoc 산; 밖 dung sau 국, 읊 dung cuoi */
  "letters covered " + letterStrokes.filter(s => twv[s.han]).length + "/40, sylls " + syllStrokes.filter(s => twv[s.han]).length + "/25");
check("TP_WRITE_VIDEOS: 32 muc co start/end (30 moc chapter + 2 video rieng FIX-4 v334: 밖/읊, da xem khung hinh that 27/12) + 17 muc ID tran video ca bai (khong seg — SUA 29/11 v268 V21; SUA 26/12 v320 GĐ4-C: +2 국/잎; SUA 01/01 v334 audit de-thi-that: +2 밖/읊), id 11 ky tu",
  wvKeys.every(k => (typeof twv[k] === "string" && /^[A-Za-z0-9_-]{11}$/.test(twv[k])) || (twv[k] && /^[A-Za-z0-9_-]{11}$/.test(twv[k].id) && typeof twv[k].start === "number" && typeof twv[k].end === "number" && twv[k].end > twv[k].start)) && wvKeys.filter(k => typeof twv[k] === "string").length === 17 && wvKeys.filter(k => typeof twv[k] === "object").length === 32);
check("TP render net chu: co seg -> nhung start/end + caption 'Video nhom'",
  htmlSrc.indexOf("Video nhóm — chương viết chữ") >= 0 && htmlSrc.indexOf("&start=") >= 0);
check("TP render net chu: thieu video -> cau 'Chua co video mau' trung thuc",
  htmlSrc.indexOf("Chưa có video mẫu cho chữ") >= 0);
check("TP_WRITE 14 khoa (51-54 + 61-70)",
  Object.keys(get("TP_WRITE")).length === 14);
check("TP_WRITE: TOPIK II du 4 dang 51/52/53/54 trong MOCK2_W",
  get("TP_MOCK2_W").map(x => x.task).sort().join(",") === "51,52,53,54");

// ---------- 6. Doc / Nghe ----------
const tr = get("TP_READ");
check("TP_READ 84 muc / 241 cau (SUA 29/11 v266 W6: +4 bai Doc van hoa r80-r83, 229->241 cau)",
  tr.length === 84 && tr.reduce((a, r) => a + (r.qs || []).length, 0) === 241);
const tl = get("TP_LISTEN");
check("TP_LISTEN 74 muc / 181 cau",
  tl.length === 74 && tl.reduce((a, r) => a + (r.qs || []).length, 0) === 181);

// ---------- 7. Nghe chep + Shadowing gan TP_LISTEN (v246) ----------
check("TP tpListenItem ton tai va map dung item 0 sang shape listeningPlus",
  ev("typeof tpListenItem === 'function'") === true &&
  JSON.stringify(ev("tpListenItem(0)")) .indexOf("Nghe câu ngắn 1") >= 0 &&
  ev("tpListenItem(0).section") === "TOPIK — Nghe" &&
  ev("tpListenItem(0).band") === "TOPIK Part 1" &&
  Array.isArray(ev("tpListenItem(0).questions")) && ev("tpListenItem(0).questions").length >= 1 &&
  ev("tpListenItem(0).text") === "이것은 사과입니다.");
check("TP tpListenItem(69) dung muc cuoi, tpListenItem(999) tra null",
  ev("tpListenItem(69) && tpListenItem(69).topic") === "Nghe: chọn quà sinh nhật" &&
  ev("tpListenItem(999)") === null);
const hub = get("LISTEN_HUB_ROWS");
check("TP hub nghe 8 hang, cung thu tu voi ZH/TC (compre/dict/shadowView/shadowSteps/podcast/passive/video/link)",
  hub.tp.length === 8 && hub.zh.length === 8 && hub.tc.length === 8 &&
  hub.tp.map(r => r.k).join(",") === hub.zh.map(r => r.k).join(",") &&
  hub.tp.map(r => r.k).join(",") === "compre,dict,shadowView,shadowSteps,podcast,passive,video,link",
  hub.tp.map(r => r.k).join(","));
check("TP hub co hang Nghe chep + Shadowing Xem/Luyen + Shadowing 10 buoc",
  hub.tp.some(r => r.k === "dict") && hub.tp.some(r => r.k === "shadowView") && hub.tp.some(r => r.k === "shadowSteps"));
check("TP Shadowing 10 buoc: listenHubGo tp shadowSteps mo skillListenLong src tpListen",
  htmlSrc.indexOf('key === "shadowSteps" && (track === "zh" || track === "tc" || track === "tp")') >= 0 &&
  htmlSrc.indexOf('src: "tpListen", shadow: true') >= 0);

// ---------- 8. Thi thu / Speaking / Entry ----------
check("TP thi thu TOPIK I: 30 Nghe + 40 Doc = 70 (SUA 28/11 v265: TOPIK I theo de that)",
  get("TP_MOCK_L").length === 30 && get("TP_MOCK_R").length === 40);
check("TP thi thu TOPIK II: 50 + 50 + 4 = 104 (SUA 02/12 v272 R: Doc 52->50)",
  get("TP_MOCK2_L").length === 50 && get("TP_MOCK2_R").length === 50 && get("TP_MOCK2_W").length === 4);
check("TP_MOCK3 khong phai mock rieng (chi la nguon push vao MOCK2)",
  (htmlSrc.match(/TP_MOCK3/g) || []).length === 0 || (cnSrc.match(/TP_MOCK3/g) || []).length >= 1);
check("TP_SPEAK_MOCK 6 nhiem vu TOPIK Speaking",
  get("TP_SPEAK_MOCK").length === 6);
check("TP kiem tra dau vao 4 mat: renderTpEntryFour ton tai",
  ev("typeof renderTpEntryFour") === "function");
check("TP_CHECK 8 bai kiem tra cuoi chang",
  get("TP_CHECK").length === 8);

// ---------- 9. Thu tu hoc + chặng ----------
const stages = get("TP_STAGES");
check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; SUA 21/12 v311 run13-fix: ch1 152->153, tong 980->981; SUA 22/12 W1-A: 981->1001 (bo v428 vao chang 1, L-08 GĐ2); TP_STAGES 8 chang / 1001 buoc; SUA 19/12 v308: 880->980 (ch1 +8, ch2 +6, ch4 +34, ch5 +52) (SUA 29/11 v266 W6: +12 van hoa, 868->880; SUA 29/11 v266 W5: 817->863; SUA 29/11 v266 W5: +5 v-step the loi v319-v323, 863->868)",
  stages.length === 8 && stages.reduce((a, s) => a + s.steps.length, 0) === 1114 /* SUA 31/12 v332: 1112->1114 do +g325/g326 A13 */);
check("TP thu tu: chang 1 la Hangul (am truoc, tu/cau sau)",
  stages[0].title.indexOf("Hangul") >= 0 && stages[0].steps[0] === "h0");
check("TP thu tu: bai kiem tra (k) la buoc cuoi cung truoc thi thu; chang 0-2 ket bang k, chang 3-7 ket bang k roi mock (m)",
  stages.every(s => { const nonM = s.steps.filter(id => !/^m[0-9]+$/.test(String(id))); return /^k[0-9]+$/.test(nonM[nonM.length - 1]); }) &&
  stages.slice(0, 3).every(s => /^k[0-9]+$/.test(s.steps[s.steps.length - 1])) &&
  stages.slice(3).every(s => /^m[0-9]+$/.test(s.steps[s.steps.length - 1]) && /^k[0-9]+$/.test(s.steps[s.steps.length - 2])));
check("TP tap viet chu Hangul: chang 0 co 5 buoc h + st0 Viet chu (sau h4, truoc b0) + b0 bien am truoc s0/s1 + 4 buoc nhap vai o0-o3 + 1 kiem tra — 14 buoc (SUA 25/12 GĐ2 B-S3-03: +st0 Viet chu Hangul chang 0, 13->14 buoc; SUA 29/11 v266 W5: b0 doi ve chang 0, +o0-o3; SUA 02/12 v275: -s16, -o32, 15->13 buoc)",
  stages[0].steps.join(",") === "h0,h1,h2,h3,h4,st0,b0,s0,s1,o0,o1,o2,o3,k0");

// ---------- 10. CEFR (K05) — SUA 26/11 v258: gan CEFR theo NIIED 12/2023 ----------
check("TP CEFR: TP_STAGES CO truong cefr du 8 chang: Dưới A1, A1, A2, B1, B1, B2, C1, C2 (SUA 08/12 v287 F-D B14: truong cefr luu doi theo ham tpStageCefr (Pre-A1->Dưới A1, A2–B1->B1); lech S3 theo QD-0612-24(5) da dong; SUA 07/12 v286: GIU truong cefr theo QD-0612-24)",
  stages.map(s => s.cefr).join(",") === "Dưới A1,A1,A2,B1,B1,B2,C1,C2");
check("TP CEFR: khong con CEFR_TBD_TXT o cho hien thi TP — chi con dinh nghia (1 lan) + tpStageCefr ton tai (SUA 26/11 v258: NIIED 12/2023)",
  htmlSrc.indexOf('CEFR_TBD_TXT = "cần đối chiếu giáo trình"') >= 0 &&
  (htmlSrc.match(/CEFR_TBD_TXT/g) || []).length === 1 &&
  ev("typeof tpStageCefr") === "function" &&
  ev("[0,1,2,3,4,5,6,7].map(function(s){return tpStageCefr(s).label}).join(',')") === "Dưới A1,A1,A2,B1,B1,B2,C1,C2");

// ---------- 11. Loi da sua xong o TP ----------
check("TP 'Loi da sua xong' hien so that (SUA 29/11 v266 W6 TC#8/TP#11: dem ben vung tpFixedKeys, known:true thay cho '—' cu)",
  htmlSrc.indexOf('if (t === "tp") { return { count: Object.keys(state.tpFixedKeys') >= 0);

// ---------- 12. RR spot ----------
const byW = w0 => allCards.find(c => c.w === w0);
check("TP RR: 티켓예매 -> tikennyemae; 코코넛워터 -> kokoneoswoteo (khop quy tac NIKL, ? CD tu dien)",
  byW("티켓예매") && byW("티켓예매").r === "tikennyemae" &&
  byW("코코넛워터") && byW("코코넛워터").r === "kokoneoswoteo");
check("SUA 20/12 V-BB-3: tong 8807->8896 the; TP RR: 8/8896 the dung gach noi trong truong r — ngoai le duoc phep: 제2외국어 'jei-oegugeo' (SYS-8) + 7 the tien/hau to rang buoc '-간/-자/-질/-째, 당분간, 대-, 신-' (SUA 19/12 v308: 1->8 ngoai le do the A2 moi co gach noi dung quy tac RR cho hinh vi rang buoc; SUA 08/12 v287 F-D B16: tong 4848->4865; SUA 08/12 v287: tong 4854->4848 do L14 drop 6 the; SUA 07/12 v286: 0->1 ngoai le; SUA 05/12 v284: 4843->4854)",
  (function () { const h = allCards.filter(c => (c.r || "").indexOf("-") >= 0); const ok = ["제2외국어", "-간", "-자", "-질", "-째", "당분간", "대-", "신-"]; return h.length === 8 && h.every(function (c) { return ok.indexOf(c.w) >= 0; }); })());

console.log("\n==== v254 TP: PASS " + (total - fails) + " / FAIL " + fails + " (total " + total + ") ====");
process.exit(fails ? 1 : 0);
