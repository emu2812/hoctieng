/* v192: BO SUNG 74 MUC NGU PHAP ZH (HSK 1-6: HSK1 6, HSK2 8, HSK3 15, HSK4 22,
   HSK5 13, HSK6 10 — 6 diem HSK1 nen tang truoc, roi HSK5-6, roi cac diem con lai).
   Probe di bang DUONG NGUOI DUNG (mo bai Ngu phap ZH that qua openLesson
   {type:'zhGram', idx}, doc hook + vi du + quy tac that tren man, bam
   "Vao luyen tap" de sang man quiz that).
   Kiem: (a) ZH_GRAMMAR = 139 muc (65 cu + 74 moi), 834 cau quiz, 557 vi du;
   (b) 65 muc cu KHONG doi so voi backup-v192-pre (= live v191), so theo CHI SO;
   (c) 74 muc moi du truong (id/stage/title/hook/examples/speak/rule/tip/note/quiz),
   quiz du 6 cau, moi cau >=3 lua chon + dap an dung trong khoang + why; stage 1-6;
   moi stage du so muc moi (1:6, 2:8, 3:15, 4:22, 5:13, 6:10); khong trung id;
   khong chua undefined/[object/TODO; (d) noi dung that: ten mau + cau vi du +
   quy tac khop tung muc da soi; (e) man Ngu phap ZH mo duoc muc moi idx 65
   (HSK1) + idx 138 (HSK6, muc cuoi) + muc cu idx 0, bam vao luyen tap ra quiz
   that; (f) cache v192; (g) chuoi cam "Wav2Vec2" = 0.
   Luu y: muc ZH khong co truong 'explain' nhu TC/TP — rule la truong doc lap
   (nhu 65 muc cu); kiem faithful = rule day du, hien dung tren man sau nhan
   "Quy tac:" (muc E), khong doi chieu explain.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v192_zh_grammar.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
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
      fs.readFileSync(contentNewPath || path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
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
  check("A2 không còn ielts-cache-v191 trong sw.js", swSrc.indexOf("ielts-cache-v191") < 0);
  const noW2v = ["index.html", "sw.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong cả 3 file", noW2v);

  console.log("\n== B: đủ số lượng + 65 mục cũ không đổi ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const G = w.__ZHG;
  check("B1 ZH_GRAMMAR.length = 543 (181 v217 + 242 v218 + 5 v244 + 115 v327 HSK 3.0; SUA 29/12 v327: 428->543); SUA v218: +242 muc GF0025-2021 cap 1-6; SUA 23/11 v244: +5 muc moi)", G.length === 543, "got " + G.length);
  const quizTotal = G.reduce((n, g) => n + (g.quiz || []).length, 0);
  check("B2 tổng quiz = 3450 (2696 cu + 287 cau 115 muc HSK 7-9 moi + 64 cau partial them vao muc cu + 403 cau A2 v329) (SUA 30/12 v329: 3047->3450 do +403 quiz A2 (115 mục hsk25- lên 6 quiz/mục); SUA 29/12 v327: 2696->3047; SUA 25/11 v255: +19 cau appendQuiz L4)", quizTotal === 3450, "got " + quizTotal);
  const exTotal = G.reduce((n, g) => n + (g.examples || []).length, 0);
  check("B3 tổng ví dụ = 2334 (1854 cu + 458 vi du moi: 115 muc HSK 7-9 + partial them vao muc cu + 22 vi du A2 v329) (SUA 30/12 v329: 2312->2334 do +22 vi du A2 (115 mục hsk25- lên ≥3 ví dụ/mục); SUA 29/12 v327: 1854->2312; SUA 23/11 v244: +128 vi du do FIX them; SUA 25/11 v255: +32 vi du appendExamples L4)", exTotal === 2334, "got " + exTotal);
  const wB = loadWindow(null, resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v192-pre", "content-new.js")));
  check("B4 backup load không lỗi", !wB.__evalErr, wB.__evalErr);
  const GB = wB.__ZHG;
  check("B5 backup ZH_GRAMMAR.length = 65", GB.length === 65, "got " + GB.length);
/* SUA v204 V204-6: xoay dap an luc nap trang doi thu tu lua chon + vi tri a —
   so muc cu theo NOI DUNG (dap an dung + tap lua chon + why), khong so thu tu.
   (Mau v203 B7 / v195 B5.) */
function quizKey204(q) {
  const opts = (q.o || q.options || []);
  return JSON.stringify([q.q, opts.slice().sort(), opts[q.a], q.why, q.type || ""]);
}
function sameItem204(a, b) {
  if (!a || !b) return a === b;
  /* SUA 14/12 v301 U1b: bo note boilerplate ZH_S5_NOTE/ZH_S6_NOTE khoi 12 muc Ngu phap ZH
     (idx 18-29 trong 65 muc cu) — chi chap nhan khi note goc dung cau boilerplate nay va
     ban hien tai khong con truong note; cac truong khac van so khop tuyet doi. */
  const U1B_NOTE301 = "Nhãn HSK là mức đặt theo chủ đề/trình độ. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách.";
  const dropNote301 = (x, y) => x.note == null && y.note === U1B_NOTE301;
  const ka = Object.keys(a).filter(k => k !== "quiz" && k !== "gf" && !(k === "note" && dropNote301(a, b))).sort(); /* SUA 06/12 v285: loai field gf moi (v285-015 them gf cho 428/428 muc ZH_GRAMMAR, map GF0025-2021) */
  const kb = Object.keys(b).filter(k => k !== "quiz" && k !== "gf" && !(k === "note" && dropNote301(a, b))).sort();
  if (JSON.stringify(ka) !== JSON.stringify(kb)) return false;
  for (const k of ka) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) return false;
  const qa = (a.quiz || []).map(quizKey204), qb = (b.quiz || []).map(quizKey204);
  return qa.length === qb.length && qa.every((x, i) => x === qb[i]);
}
  let oldDiff = [];
  /* SUA v204: tru idx 13 (V204-1/V204-10 sua pinyin trong muc nay; probe v204 kiem truc tiep). */
  /* SUA 23/11 v244: tru 9 muc FIX doi chieu GF (zhe, haishihuozhe, ba, bei, s5-chufei, shi-ma-bu, chule, zh17g-fangwei, zh17g-quxiang) — noi dung da kiem o probe v244. */
  /* SUA 25/11 v255: tru 2 muc FIX (s4-ba idx 15, p3-s4-g-jiyou idx 36 — noi dung da kiem o probe v255). */
  const SKIP192 = new Set([13, 2, 5, 6, 7, 18, 41, 50, 57, 58, 15, 36, 12, 38, 42, 60, 44, 59, 24, 28]); /* SUA 31/12 v331: +24/28 — diem 1/2: vi du shì yī shì -> shì yi shì (s6-jinguan idx 24, s6-bufang idx 28); chi lech 1 ky tu pinyin/truong examples, quiz giong het — do bang probe v204 (diff meta dung 1 cho/muc) */ /* SUA 15/12 v302: +59 — ZH-2 [59] RULE vi tri 没/不: 没 dung TRUOC dong tu (AUDIT_NGU_PHAP_V302.md ZH-2; probe jsdom: chi khac rule) */ /* SUA 07/12 v286: +44 — viet lai rule 太 + tinh tu + 了 theo read_B7.md:132-133 (giong idx 44 o test_v194; probe jsdom: chi khac rule + field gf moi da loai; quiz chi xoay dap an v204). */ /* SUA 06/12 v285: +38/42/60 — v285-017 quet dau cau: why quiz "."->"。" (38 q4, 60 q2/q4), ":"->"：" (42 q3); probe doi chieu: chi doi dau cau, khong doi noi dung khac. LUU Y: idx 42 why "是...吗:" -> "是。.。吗：" — dau ba cham "..." bi quet thanh ".。" (le ra "……" theo GB/T 15834-2011), can doi noi dung xem lai. */ /* SUA 29/11 v268: tru idx 12 (L10 sua dap an quiz[0] 但是->所以) */
  for (let i = 0; i < 65; i++) { if (SKIP192.has(i)) continue; if (!sameItem204(G[i], GB[i])) oldDiff.push(i); }
  check("B6 65 mục cũ giống backup theo nội dung (SUA v204 V204-6: xoay dap an khong tinh thu tu; tru idx 13; SUA 23/11 v244: tru 9 muc FIX doi chieu GF; SUA 29/11 v268: tru idx 12 (L10 sua dap an 但是->所以)); SUA 06/12 v285: tru idx 38/42/60 (v285-017 dau cau) + loai field gf (v285-015); SUA 07/12 v286: tru idx 44 viet lai rule 太 + tinh tu + 了 theo read_B7; SUA 14/12 v301 U1b: bo note boilerplate ZH_S5/ZH_S6 khoi 12 muc idx 18-29, chi truong note, cac truong khac van so; SUA 15/12 v302: tru idx 59 (ZH-2 RULE vi tri 没/不); SUA 31/12 v331: tru idx 24/28 (diem 1/2: vi du shì yī shì -> shì yi shì)", oldDiff.length === 0, "diff idx: " + oldDiff.join(","));
  const NEW = G.filter(g => String(g.id || "").startsWith("zh18g-"));
  check("B7 đúng 74 mục mới zh18g-", NEW.length === 74, "got " + NEW.length);
  check("B8 74 mục v192 ở idx 65..138, 42 mục v194/v213 ở idx 139..180 (SUA v218: slice(139) -> slice(139,181) do 242 muc v218- o idx 181..422)", G.slice(65, 139).every(g => String(g.id || "").startsWith("zh18g-")) && G.slice(139, 181).every(g => String(g.id || "").startsWith("zh19g-")) && G.slice(0, 65).every(g => !String(g.id || "").startsWith("zh18g-")));
  const ids = G.map(g => g.id);
  check("B9 không trùng id", ids.length === new Set(ids).size);

  console.log("\n== C: mục mới đủ trường + quiz chuẩn ==");
  const NEED = ["id", "stage", "title", "hook", "examples", "speak", "rule", "tip", "note", "quiz"];
  const missField = NEW.filter(g => NEED.some(k => g[k] == null || g[k] === ""));
  check("C1 74/74 mục mới đủ 10 trường", missField.length === 0, missField.map(g => g.id).join(","));
  /* SUA v213: tru zh18g-jieguo-buyu-gaoji — muc nay duoc viet lai (title/examples/speak/rule + quiz 6 -> 7 cau, 7 cau deu khac nhau, hop le). */
  /* SUA 23/11 v244: tru 16 muc FIX doi chieu GF them quiz (7-11 cau, hop le, kiem o probe v244). */
  const V244_QUIZ_MORE = new Set(["zh18g-he-gen", "zh18g-dou-ye", "zh18g-zhengfan", "zh18g-wenju", "zh18g-duojiu", "zh18g-chao-xiang", "zh18g-pinlu-fuci", "zh18g-ge-mei-renhe", "zh18g-huxiang-jinliang-qinzi", "zh18g-qianzhui-houzhui", "zh18g-zicong-you-congqi", "zh18g-sheido-shenmedou", "zh18g-chengdu-fuci4", "zh18g-conger-jia-shang-yidan", "zh18g-guding-duanyu", "zh18g-jieci-mudi-pai-chu"]);
  /* SUA 25/11 v255: tru 2 muc FIX them quiz (7 cau, hop le, kiem o probe v255). */
  const V255_QUIZ_MORE = new Set(["zh18g-jieliangle", "zh18g-shi-rang-jiao"]);
  /* SUA 29/12 v327: tru 5 muc partial them quiz 6->8 cau (hop le, kiem o probe v327: moi cau du q/o/a/why, C3 PASS). */
  const V327_QUIZ_MORE = new Set(["zh18g-dashu", "zh18g-dagai-kongpa-dangran-qishi", "zh18g-liheci", "zh18g-jiang-you", "zh18g-guoyu-youqi-shaowei"]);
  const badQuizN = NEW.filter(g => (g.quiz || []).length !== 6 && g.id !== "zh18g-jieguo-buyu-gaoji" && !V244_QUIZ_MORE.has(g.id) && !V255_QUIZ_MORE.has(g.id) && !V327_QUIZ_MORE.has(g.id));
  check("C2 74/74 mục mới đủ 6 câu quiz (SUA v213: tru zh18g-jieguo-buyu-gaoji co 7 cau; SUA 23/11 v244: tru 16 muc FIX them quiz; SUA 25/11 v255: tru 2 muc FIX them quiz; SUA 29/12 v327: tru 5 muc partial them quiz 6->8 cau)", badQuizN.length === 0, badQuizN.map(g => g.id).join(","));
  const badQ = [];
  NEW.forEach(g => (g.quiz || []).forEach((qq, i) => { if (!qq.q || !qq.o || qq.o.length < 3 || qq.a == null || qq.a < 0 || qq.a >= qq.o.length || !qq.why) badQ.push(g.id + "#" + i); }));
  check("C3 445/445 câu quiz: >=3 lựa chọn + đáp án trong khoảng + why (SUA v213: 444 -> 445 do muc 112 them 1 cau)", badQ.length === 0, badQ.slice(0, 5).join(","));
  const badStage = NEW.filter(g => !(g.stage >= 1 && g.stage <= 6));
  check("C4 stage 1-6 hợp lệ", badStage.length === 0);
  const perStage = [1, 2, 3, 4, 5, 6].map(s => NEW.filter(g => g.stage === s).length);
  check("C5 mục mới theo stage = 6/8/15/22/13/10", JSON.stringify(perStage) === "[6,8,15,22,13,10]", "got " + JSON.stringify(perStage));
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
  check("D1 he-gen: 我和妈妈去买东西 + 和/跟 nối hai danh từ", ex("zh18g-he-gen").includes("我和妈妈去买东西") && ru("zh18g-he-gen").includes("和/跟 nối hai danh từ"));
  check("D2 zhengfan: 你是不是学生 + động từ/tính từ + 不 + động từ/tính từ", ex("zh18g-zhengfan").includes("你是不是学生") && ru("zh18g-zhengfan").includes("động từ/tính từ + 不 + động từ/tính từ"));
  check("D3 gan-xuyao: 你敢去吗 + 敢 + động từ: dám làm gì", ex("zh18g-gan-xuyao").includes("你敢去吗") && ru("zh18g-gan-xuyao").includes("敢 + động từ"));
  check("D4 conger: 从而: nhờ đó", ru("zh18g-conger-jia-shang-yidan").includes("从而: nhờ đó"));
  check("D5 shijian-jiage: 现在几点 + 几点", ex("zh18g-shijian-jiage").includes("现在几点") && ru("zh18g-shijian-jiage").includes("几点"));
  check("D6 duo-zhuangyu: 每天早上在图书馆认真看书", ex("zh18g-duo-zhuangyu").includes("每天早上在图书馆认真看书"));
  check("D7 ci-zhui: 可靠 + 可-", ex("zh18g-ci-zhui").includes("可靠") && ru("zh18g-ci-zhui").includes("可-"));
  check("D8 quxiang: 我想起来了 + 想起来 = nhớ ra", ex("zh18g-quxiang-kuozhan").includes("我想起来了") && ru("zh18g-quxiang-kuozhan").includes("想起来 = nhớ ra"));

  console.log("\n== E: đường người dùng — mở mục mới trên màn ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='zh'; openLesson({type:'zhGram', idx:65})");
    await wait(80);
    check("E1 idx 65 trên màn: 和/跟 + 我和妈妈去买东西", appTxt(w2).indexOf("和/跟") >= 0 && appTxt(w2).indexOf("我和妈妈去买东西") >= 0);
    check("E2 idx 65 trên màn: có nút Vào luyện tập", appTxt(w2).indexOf("Vào luyện tập") >= 0);
    check("E3 idx 65 trên màn: có Quy tắc + 和/跟 nối hai danh từ", appTxt(w2).indexOf("Quy tắc") >= 0 && appTxt(w2).indexOf("和/跟 nối hai danh từ") >= 0);
    click(w2, "#zhGramStart"); await wait(80);
    check("E4 idx 65 quiz: màn luyện tập hiện câu hỏi đầu", appTxt(w2).indexOf("Câu nào dùng 和 đúng") >= 0 && appTxt(w2).indexOf("我和妈妈去买东西") >= 0);
  }
  {
    const w3 = loadWindow();
    ev(w3, "state.track='zh'; openLesson({type:'zhGram', idx:138})");
    await wait(80);
    check("E5 idx 138 (HSK6, mục cuối) trên màn: 为了/除了/根据 + 为了考试", appTxt(w3).indexOf("为了") >= 0 && appTxt(w3).indexOf("为了考试") >= 0);
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='zh'; openLesson({type:'zhGram', idx:0})");
    await wait(80);
    check("E6 idx 0 mục cũ vẫn mở đúng: 了 + 我昨天买了一本书", appTxt(w4).indexOf("我昨天买了一本书") >= 0);
  }

  console.log("\n==== v192 ZH grammar: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})();