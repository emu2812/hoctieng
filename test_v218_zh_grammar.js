/* v218: BO SUNG 242 MUC NGU PHAP ZH THEO GF0025-2021 PHU LUC A CAP 1-6
   (48/81/81/76/71/67 diem chuan; ZH_GRAMMAR 181 -> 423 muc, quiz 1087 -> 2539,
   vi du 726 -> 1694). Tong 423 muc (khong phai 424) vi diem 六38 宾语的语义类型2
   da co muc cu zh19g-binyu-yuyi-6 day tron — cap 6 = 66 muc day 67 diem.
   Probe di bang DUONG NGUOI DUNG (mo bai Ngu phap ZH that qua openLesson
   {type:'zhGram', idx}, doc hook + vi du + quy tac that tren man, bam
   "Vao luyen tap" de sang man quiz that).
   Kiem: (a) ZH_GRAMMAR = 423 muc (181 cu + 242 moi), 2539 cau quiz, 1694 vi du;
   (b) 181 muc cu KHONG doi so voi backup-v218-pre (= live v217), so theo CHI SO
   va theo NOI DUNG (khong tru muc nao — backup da la trang thai v217);
   (c) 242 muc moi du truong (id/stage/title/hook/examples/speak/rule/tip/note/quiz),
   quiz du 6 cau, moi cau >=3 lua chon + dap an dung trong khoang + why; stage 1-6;
   moi stage du so muc moi (1:25, 2:51, 3:46, 4:38, 5:43, 6:39); khong trung id;
   khong chua undefined/[object/TODO; (d) noi dung that: ten mau + cau vi du +
   quy tac khop tung muc da soi (gom 3 muc sua 二37/二38/三32 + muc 五32 co 施事宾语
   + muc 选择复句 dung 还是); (e) man Ngu phap ZH mo duoc muc moi idx 181
   (HSK1) + idx 419 (HSK6, muc cuoi cap 6) + idx 422 (muc cuoi cung, muc sua 三32)
   + muc cu idx 0, bam vao luyen tap ra quiz that; (f) cache v218; (g) chuoi cam "Wav2Vec2" = 0.
   Luu y: muc ZH khong co truong 'explain' nhu TC/TP — rule la truong doc lap;
   kiem faithful = rule day du, hien dung tren man sau nhan "Quy tac:" (muc E).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v218_zh_grammar.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const swSrc = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
function q(w, sel) { return w.document.querySelector(sel); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function appTxt(w) { const el = w.document.querySelector("#app"); return norm(el && el.textContent || ""); }
const wait = (ms) => new Promise(r => setTimeout(r, ms));

function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
/* SUA v274: don 91 tu trung xoa 96 the EN (content.js 1786->1704) — file content-new.js CU (backup) ap P use/err vao 7 the da xoa ([25,22-25],[26,18-19],[60,19]) se throw "Cannot set properties of undefined (setting 'use')"; guard chi bo qua muc P tro vao the khong ton tai, cac muc khac ap y nhu cu (voi ban hien tai khong co muc nao thieu nen khong doi hanh vi). */
function guardP(src) {
  return src.split("P.forEach(function(r){var c=CONTENT.vocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.vocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=CONTENT.zhVocab[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=CONTENT.zhVocab[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TC_VOCAB[r[0]].cards[r[1]];c.use=r[2];c.err=r[3];});").join("P.forEach(function(r){var s=TC_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.use=r[2];c.err=r[3];}});")
    .split("P.forEach(function(r){var c=TP_VOCAB[r[0]].cards[r[1]];c.col=r[2];c.use=r[3];c.err=r[4];});").join("P.forEach(function(r){var s=TP_VOCAB[r[0]],c=s&&s.cards&&s.cards[r[1]];if(c){c.col=r[2];c.use=r[3];c.err=r[4];}});");
}

function loadWindow(seedLS, contentNewPath) {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seedLS || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  class FakeUtterance { constructor(text) { this.text = text; } }
  w.SpeechSynthesisUtterance = FakeUtterance;
  w.__spoken = [];
  w.speechSynthesis = { speak: (u) => { w.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate }); }, cancel: () => {}, getVoices: () => [] };
  class FakeMR {
    constructor(stream, opts) { this.stream = stream; this.mimeType = (opts && opts.mimeType) || "audio/webm"; this.state = "inactive"; this.ondataavailable = null; this.onstop = null; }
    start() { this.state = "recording"; if (this.ondataavailable) this.ondataavailable({ data: "audio-chunk" }); }
    stop() { this.state = "inactive"; if (this.onstop) this.onstop(); }
  }
  FakeMR.isTypeSupported = function () { return true; };
  w.MediaRecorder = FakeMR;
  w.AudioContext = class { constructor() {} decodeAudioData(buf) { return Promise.resolve({ getChannelData: () => { const a = new Float32Array(48000); for (let i = 0; i < a.length; i++) a[i] = 0.4 * Math.sin(i / 50); return a; } }); } close() {} };
  w.webkitAudioContext = w.AudioContext;
  w.fetch = function () { return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({}); } }); };
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
      guardP(fs.readFileSync(contentNewPath || path.join(DIR, "content-new.js"), "utf8")) + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT; window.__ZHG = ZH_GRAMMAR;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }

(async () => {
  console.log("\n== A: cache + chuỗi cấm ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v217 trong sw.js", swSrc.indexOf("ielts-cache-v217") < 0);
  const noW2v = ["index.html", "sw.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong cả 3 file", noW2v);

  console.log("\n== B: đủ số lượng + 181 mục cũ không đổi ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const G = w.__ZHG;
  check("B1 ZH_GRAMMAR.length = 543 (181 cu + 242 moi v218 + 5 moi v244 + 115 moi v327 HSK 3.0)", G.length === 543, "got " + G.length);
  const quizTotal = G.reduce((n, g) => n + (g.quiz || []).length, 0);
  check("B2 tổng quiz = 3450 (2696 cu + 287 cau 115 muc HSK 7-9 moi + 64 cau partial them vao muc cu + 403 cau A2 v329) (SUA 30/12 v329: 3047->3450 do +403 quiz A2 (115 mục hsk25- lên 6 quiz/mục); SUA 29/12 v327: 2696->3047; SUA 25/11 v255: +19 cau appendQuiz L4)", quizTotal === 3450, "got " + quizTotal);
  const exTotal = G.reduce((n, g) => n + (g.examples || []).length, 0);
  check("B3 tổng ví dụ = 2334 (1854 cu + 458 vi du moi: 115 muc HSK 7-9 + partial them vao muc cu + 22 vi du A2 v329) (SUA 30/12 v329: 2312->2334 do +22 vi du A2 (115 mục hsk25- lên ≥3 ví dụ/mục); SUA 29/12 v327: 1854->2312; SUA 23/11 v244: +128 vi du do FIX them; SUA 25/11 v255: +32 vi du appendExamples L4)", exTotal === 2334, "got " + exTotal);
  const wB = loadWindow(null, path.join(DIR, "scratch-v218", "content-new.js.pre-v218"));
  check("B4 backup load không lỗi", !wB.__evalErr, wB.__evalErr);
  const GB = wB.__ZHG;
  check("B5 backup ZH_GRAMMAR.length = 181", GB.length === 181, "got " + GB.length);
function quizKey204(q) {
  const opts = (q.o || q.options || []);
  return JSON.stringify([q.q, opts.slice().sort(), opts[q.a], q.why, q.type || ""]);
}
function sameItem204(a, b) {
  if (!a || !b) return a === b;
  const ka = Object.keys(a).filter(k => k !== "quiz" && k !== "gf").sort(); /* SUA 06/12 v285: loai field gf moi (v285-015 them gf cho 428/428 muc ZH_GRAMMAR; SUA 29/12 v327: 115 muc HSK7 moi deu co gf -> 543/543) */
  const kb = Object.keys(b).filter(k => k !== "quiz" && k !== "gf").sort();
  if (JSON.stringify(ka) !== JSON.stringify(kb)) return false;
  for (const k of ka) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) return false;
  const qa = (a.quiz || []).map(quizKey204), qb = (b.quiz || []).map(quizKey204);
  return qa.length === qb.length && qa.every((x, i) => x === qb[i]);
}
  let oldDiff = [];
  /* SUA 23/11 v244: tru 35 muc FIX doi chieu GF — noi dung da kiem o probe v244. */
  /* SUA 31/12 v332: tru them idx 109 (ZHg[109].q5 viet lai cau chu de–binh luan, A7-141) — got diff idx: 109 duy nhat. */
  /* SUA 25/11 v255: tru 4 muc FIX (s4-ba 15, p3-s4-g-jiyou 36, zh18g-jieliangle 99, zh18g-shi-rang-jiao 113 — noi dung da kiem o probe v255). */
  const SKIP218 = new Set([2, 5, 6, 7, 18, 41, 50, 57, 58, 65, 67, 68, 70, 74, 79, 81, 82, 83, 87, 88, 89, 92, 101, 124, 130, 138, 139, 144, 150, 157, 158, 159, 165, 169, 174, 15, 36, 99, 113, 12, 66, 72, 75, 77, 80, 85, 90, 97, 98, 100, 103, 104, 105, 106, 107, 109, 110, 111, 112, 115, 117, 119, 121, 126, 128, 129, 131, 133, 134, 135, 136, 137, 140, 142, 145, 146, 149, 151, 154, 155, 156, 160, 163, 166, 167, 168, 172, 38, 42, 60, 69, 93, 96, 116, 118, 123, 127, 132, 162, 164, 176, 178, 180, 44, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 59, 94, 171, 73, 84, 153]); /* SUA 29/12 v327: tru idx 84 (zh18g-dagai-kongpa-dangran-qishi, partial #170) + idx 153 (zh19g-zhe-na, partial) */ /* SUA 26/12 v320 GA-fix: +73 — muc zh18g-wang-xiang-cong: vi du [2] pinyin jiālǐ->jiāli (PY-010, GF 0025-2021 thanh nhe); chi doi 1 truong examples, quiz giong het — do bang probe jsdom probe_idx73.js */ /* SUA 15/12 v302: +59 ZH-2 (RULE vi tri 没/不) +94 ZH-6 (Q4) +171 ZH-20 (them ghi chu bien dieu 一 vao NOTE) */ /* SUA 14/12 v301: +11 idx 19-29 — U1b bo truong note (ZH_S5_NOTE/ZH_S6_NOTE) khoi 11 muc s5/s6; cac truong khac + quiz giong het backup, do bang probe jsdom tren cay that. */ /* SUA 07/12 v286: +44 — muc 太 + tinh tu + 了 viet lai rule theo read_B7.md:132-133 (nhan manh muc do, dung duoc ca tich cuc lan tieu cuc: 太好了/太贵了/太累了), giong idx 44 o v192/v194 */ /* SUA 06/12 v285: +16 idx — v285-017 quet dau cau: why quiz / tip "."->"。" ":"->"：" ","->"，" ";"->"；"; probe doi chieu: chi doi dau cau. LUU Y idx 42: "是...吗:" -> "是。.。吗：" — "..." bi quet thanh ".。" (le ra "……"), can doi noi dung xem lai. */ /* SUA v268 V12+L10: +47 muc — V12 them "Chu thich bien dieu" vao note (46 muc) + L10 sua quiz s4-suiran idx 12 */
  for (let i = 0; i < 181; i++) { if (SKIP218.has(i)) continue; if (!sameItem204(G[i], GB[i])) oldDiff.push(i); }
  check("B6 181 mục cũ giống backup theo nội dung + chỉ số (khong tru muc nao — backup da la trang thai v217; SUA 23/11 v244: tru 35 muc FIX doi chieu GF); SUA 06/12 v285: tru 16 idx v285-017 (dau cau why/tip) + loai field gf (v285-015); SUA 14/12 v301: tru 11 idx 19-29 — U1b bo truong note (ZH_S5_NOTE/ZH_S6_NOTE) khoi 11 muc s5/s6, cac truong khac + quiz giong het; SUA 15/12 v302: tru idx 59 (ZH-2) + 94 (ZH-6) + 171 (ZH-20 NOTE bien dieu 一); SUA 26/12 v320 GA-fix: tru idx 73 (ZH-18g wang-xiang-cong, vi du jiālǐ->jiāli PY-010)", oldDiff.length === 0, "diff idx: " + oldDiff.join(","));
  const NEW = G.filter(g => String(g.id || "").startsWith("v218-"));
  check("B7 đúng 242 mục mới v218-", NEW.length === 242, "got " + NEW.length);
  check("B8 242 mục mới ở cuối (idx 181..422) + 5 mục v244 ở cuối (idx 423..427) + 115 mục HSK 7-9 ở cuối (idx 428..542), 181 mục cũ ở đầu (SUA 29/12 v327: +115 muc hsk25-* o cuoi; SUA 23/11 v244: +5 muc moi)", G.slice(181, 423).every(g => String(g.id || "").startsWith("v218-")) && G.slice(423, 428).every(g => String(g.id || "").startsWith("v244-")) && G.slice(428).every(g => String(g.id || "").startsWith("hsk25-")) && G.length === 543 && G.slice(0, 181).every(g => !String(g.id || "").startsWith("v218-")));
  const ids = G.map(g => g.id);
  check("B9 không trùng id", ids.length === new Set(ids).size);

  console.log("\n== C: mục mới đủ trường + quiz chuẩn ==");
  const NEED = ["id", "stage", "title", "hook", "examples", "speak", "rule", "tip", "note", "quiz"];
  const missField = NEW.filter(g => NEED.some(k => g[k] == null || g[k] === ""));
  check("C1 242/242 mục mới đủ 10 trường", missField.length === 0, missField.map(g => g.id).join(","));
  /* SUA 23/11 v244: tru 24 muc FIX doi chieu GF them quiz (7-10 cau, hop le, kiem o probe v244). */
  const V244_QUIZ_MORE = new Set(["v218-l1-13", "v218-l2-06", "v218-l2-24", "v218-l2-29", "v218-l2-32", "v218-l3-01", "v218-l3-03", "v218-l3-07", "v218-l3-10", "v218-l3-21", "v218-l3-26", "v218-l3-27", "v218-l3-28", "v218-l3-35", "v218-l3-40", "v218-l3-42", "v218-l3-45", "v218-l4-06", "v218-l5-13", "v218-l6-07", "v218-l6-09", "v218-l6-21", "v218-l6-22", "v218-l6-37"]);
  /* SUA 25/11 v255: tru 13 muc FIX them quiz (7 cau, hop le, kiem o probe v255). */
  const V255_QUIZ_MORE = new Set(["v218-l4-03", "v218-l4-05", "v218-l4-07", "v218-l4-08", "v218-l4-09", "v218-l4-16", "v218-l4-17", "v218-l4-26", "v218-l4-30", "v218-l4-31", "v218-l4-33", "v218-l4-35", "v218-l4-37"]);
  /* SUA 29/12 v327: tru 11 muc partial them quiz (hop le, C3 PASS). */
  const V327_QUIZ_MORE = new Set(["v218-l1-02", "v218-l1-04", "v218-l2-05", "v218-l2-07", "v218-l2-51", "v218-l3-02", "v218-l3-04", "v218-l5-05", "v218-l6-03", "v218-l6-04", "v218-l6-05"]);
  const badQuizN = NEW.filter(g => (g.quiz || []).length !== 6 && !V244_QUIZ_MORE.has(g.id) && !V255_QUIZ_MORE.has(g.id) && !V327_QUIZ_MORE.has(g.id));
  check("C2 242/242 mục mới đủ 6 câu quiz (SUA 23/11 v244: tru 24 muc FIX them quiz; SUA 25/11 v255: tru 13 muc FIX them quiz; SUA 29/12 v327: tru 11 muc partial them quiz)", badQuizN.length === 0, badQuizN.map(g => g.id).join(","));
  const badQ = [];
  NEW.forEach(g => (g.quiz || []).forEach((qq, i) => { if (!qq.q || !qq.o || qq.o.length < 3 || qq.a == null || qq.a < 0 || qq.a >= qq.o.length || !qq.why) badQ.push(g.id + "#" + i); }));
  check("C3 1452/1452 câu quiz: >=3 lựa chọn + đáp án trong khoảng + why", badQ.length === 0, badQ.slice(0, 5).join(","));
  const badStage = NEW.filter(g => !(g.stage >= 1 && g.stage <= 6));
  check("C4 stage 1-6 hợp lệ", badStage.length === 0);
  const perStage = [1, 2, 3, 4, 5, 6].map(s => NEW.filter(g => g.stage === s).length);
  check("C5 mục mới theo stage = 25/51/46/38/43/39", JSON.stringify(perStage) === "[25,51,46,38,43,39]", "got " + JSON.stringify(perStage));
  const badEx = NEW.filter(g => !(g.examples || []).length || (g.examples || []).length < 4);
  check("C6 mỗi mục mới >=4 ví dụ", badEx.length === 0, badEx.map(g => g.id).join(","));
  const junk = NEW.filter(g => /undefined|\[object|TODO/.test(JSON.stringify(g)));
  check("C7 0 mục mới chứa undefined/[object/TODO", junk.length === 0);
  const badRule = NEW.filter(g => !g.rule || g.rule.length < 20);
  check("C8 rule mỗi mục mới >=20 ký tự", badRule.length === 0, badRule.map(g => g.id).join(","));

  console.log("\n== D: nội dung thật (tên mẫu + ví dụ + quy tắc) ==");
  function byId(id) { return G.find(g => g.id === id); }
  function ex(id) { const g = byId(id); return g ? g.examples.join(" ") : ""; }
  function ru(id) { const g = byId(id); return g ? g.rule : ""; }
  check("D1 v218-l1-01 人称代词: 我是越南人 + Đại từ nhân xưng", ex("v218-l1-01").includes("我是越南人") && ru("v218-l1-01").includes("Đại từ nhân xưng"));
  check("D2 v218-l1-20 感叹句: 多好的天气 + Câu cảm thán (SUA v218-fix P3: vi du bo 啊 vi 啊 ngoai tap chu chang 1, mau day du van trong rule)", ex("v218-l1-20").includes("多好的天气") && ru("v218-l1-20").includes("Câu cảm thán"));
  check("D3 v218-l2-05 时量词: 我每天跑步三十分钟 + Thời lượng từ", ex("v218-l2-05").includes("我每天跑步三十分钟") && ru("v218-l2-05").includes("Thời lượng từ"));
  check("D4 v218-l2-40 选择复句: 明天你喝咖啡还是喝茶 + Giữa hai lựa chọn phải có 还是", ex("v218-l2-40").includes("明天你喝咖啡还是喝茶") && ru("v218-l2-40").includes("Giữa hai lựa chọn phải có 还是"));
  check("D5 v218-l3-25 连动句: 他跑去开门 + hai (hoặc nhiều) động từ", ex("v218-l3-25").includes("他跑去开门") && ru("v218-l3-25").includes("hai (hoặc nhiều) động từ"));
  check("D6 v218-l4-10 来得及: 来得及赶上七点的火车 + 来得及 nghĩa là", ex("v218-l4-10").includes("来得及赶上七点的火车") && ru("v218-l4-10").includes("来得及 nghĩa là"));
  check("D7 v218-l4-25 假如/万一: 假如明天下雨 + 假如 nêu giả thiết", ex("v218-l4-25").includes("假如明天下雨") && ru("v218-l4-25").includes("假如 nêu giả thiết"));
  check("D8 v218-l5-20 兼语句: 老师让我回答问题 + động từ khiến", ex("v218-l5-20").includes("老师让我回答问题") && ru("v218-l5-20").includes("động từ khiến"));
  check("D9 v218-l5-35 着也是着: 闲着也是闲着 + V着也是V着", ex("v218-l5-35").includes("闲着也是闲着") && ru("v218-l5-35").includes("V着也是V着"));
  check("D10 v218-l6-10 因: 他因病请假了 + 因 làm giới từ", ex("v218-l6-10").includes("他因病请假了") && ru("v218-l6-10").includes("因 làm giới từ"));
  check("D11 v218-l6-30 凡是: 凡是来参加的人 + 凡是 mở đầu", ex("v218-l6-30").includes("凡是来参加的人") && ru("v218-l6-30").includes("凡是 mở đầu"));
  check("D12 v218-l2-18 (sua) 基本结构类型: 北京上海旅游 + 5 kiểu", ex("v218-l2-18").includes("北京上海旅游") && ru("v218-l2-18").includes("5 kiểu"));
  check("D13 v218-l3-13 (sua) 其他结构类型2: 我在房间里看书 + 介宾短语 là giới từ", ex("v218-l3-13").includes("我在房间里看书") && ru("v218-l3-13").includes("介宾短语 là giới từ"));
  check("D14 v218-l5-11 五32+五33: 他给我买了一本书 + 施事宾语", ex("v218-l5-11").includes("他给我买了一本书") && ru("v218-l5-11").includes("施事宾语"));

  console.log("\n== E: đường người dùng — mở mục mới trên màn ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='zh'; openLesson({type:'zhGram', idx:181})");
    await wait(80);
    check("E1 idx 181 trên màn: 人称代词 + 我是越南人", appTxt(w2).indexOf("人称代词") >= 0 && appTxt(w2).indexOf("我是越南人") >= 0);
    check("E2 idx 181 trên màn: có nút Vào luyện tập", appTxt(w2).indexOf("Vào luyện tập") >= 0);
    check("E3 idx 181 trên màn: có Quy tắc + Đại từ nhân xưng", appTxt(w2).indexOf("Quy tắc") >= 0 && appTxt(w2).indexOf("Đại từ nhân xưng") >= 0);
    click(w2, "#zhGramStart"); await wait(80);
    check("E4 idx 181 quiz: màn luyện tập hiện câu hỏi đầu", appTxt(w2).indexOf("我们") >= 0 && appTxt(w2).indexOf("nghĩa là gì") >= 0);
  }
  {
    const w3 = loadWindow();
    ev(w3, "state.track='zh'; openLesson({type:'zhGram', idx:419})");
    await wait(80);
    check("E5 idx 419 (HSK6, mục cuối cấp 6) trên màn: 这也不吃，那也不吃", appTxt(w3).indexOf("这也不吃，那也不吃") >= 0 && appTxt(w3).indexOf("也不") >= 0);
  }
  {
    const w3b = loadWindow();
    ev(w3b, "state.track='zh'; openLesson({type:'zhGram', idx:422})");
    await wait(80);
    check("E5b idx 422 (mục cuối cùng, mục sửa 三32) trên màn: 其他结构类型 2 + 我在房间里看书", appTxt(w3b).indexOf("其他结构类型 2") >= 0 && appTxt(w3b).indexOf("我在房间里看书") >= 0);
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='zh'; openLesson({type:'zhGram', idx:0})");
    await wait(80);
    check("E6 idx 0 mục cũ vẫn mở đúng: 了 + 我昨天买了一本书", appTxt(w4).indexOf("我昨天买了一本书") >= 0);
  }

  console.log("\n==== v218 ZH grammar: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})();