/* v194: BO SUNG 18 MUC NGU PHAP ZH CON THIEU (15 diem "chua" + 4 diem "mot phan"
   tu v192: HSK1 5, HSK2 6, HSK3 1, HSK4 2, HSK5 2, HSK6 2 — de ZH du 100%
   danh sach chuan kiem do phu 15/11).
   Probe di bang DUONG NGUOI DUNG (mo bai Ngu phap ZH that qua openLesson
   {type:'zhGram', idx}, doc hook + vi du + quy tac that tren man, bam
   "Vao luyen tap" de sang man quiz that).
   Kiem: (a) ZH_GRAMMAR = 157 muc (139 cu + 18 moi), 942 cau quiz, 629 vi du;
   (b) 139 muc cu KHONG doi so voi backup-v194-pre (= live v193), so theo CHI SO;
   (c) 18 muc moi du truong (id/stage/title/hook/examples/speak/rule/tip/note/quiz),
   quiz du 6 cau, moi cau >=3 lua chon + dap an dung trong khoang + why; stage 1-6;
   moi stage du so muc moi (1:5, 2:6, 3:1, 4:2, 5:2, 6:2); khong trung id;
   khong chua undefined/[object/TODO; (d) noi dung that: ten mau + cau vi du +
   quy tac khop tung muc da soi; (e) man Ngu phap ZH mo duoc muc moi idx 139
   (HSK1) + idx 156 (HSK6, muc cuoi) + muc cu idx 0, bam vao luyen tap ra quiz
   that; (f) cache v194; (g) chuoi cam "Wav2Vec2" = 0.
   Luu y: muc ZH khong co truong 'explain' nhu TC/TP — rule la truong doc lap
   (nhu 65 muc cu); kiem faithful = rule day du, hien dung tren man sau nhan
   "Quy tac:" (muc E), khong doi chieu explain.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v194_zh_grammar2.js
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
  check("A2 không còn ielts-cache-v193 trong sw.js", swSrc.indexOf("ielts-cache-v193") < 0);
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
  const wB = loadWindow(null, resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v194-pre", "content-new.js")));
  check("B4 backup load không lỗi", !wB.__evalErr, wB.__evalErr);
  const GB = wB.__ZHG;
  check("B5 backup ZH_GRAMMAR.length = 139", GB.length === 139, "got " + GB.length);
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
     (idx 18-29 trong 139 muc cu) — chi chap nhan khi note goc dung cau boilerplate nay va
     ban hien tai khong con truong note; cac truong khac van so khop tuyet doi. */
  const U1B_NOTE301 = "Nhãn HSK là mức đặt theo chủ đề/trình độ. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách.";
  const dropNote301 = (x, y) => x.note == null && y.note === U1B_NOTE301;
  const ka = Object.keys(a).filter(k => k !== "quiz" && k !== "gf" && !(k === "note" && dropNote301(a, b))).sort(); /* SUA 06/12 v285: loai field gf moi (v285-015 them gf cho 428/428 muc ZH_GRAMMAR) */
  const kb = Object.keys(b).filter(k => k !== "quiz" && k !== "gf" && !(k === "note" && dropNote301(a, b))).sort();
  if (JSON.stringify(ka) !== JSON.stringify(kb)) return false;
  for (const k of ka) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) return false;
  const qa = (a.quiz || []).map(quizKey204), qb = (b.quiz || []).map(quizKey204);
  return qa.length === qb.length && qa.every((x, i) => x === qb[i]);
}
  let oldDiff = [];
  /* SUA v204: tru cac muc v204 sua co chu dich (V204-1/4/5/11/12: idx 13, 90, 107, 118, 122, 131, 132; probe v204 kiem truc tiep). */
  /* SUA v213: tru idx 112 (zh18g-jieguo-buyu-gaoji) — muc cu duoc viet lai: title/examples/speak/rule + quiz 6 -> 7 cau. */
  const SKIP194 = new Set([13, 90, 107, 112, 118, 122, 131, 132, 2, 5, 6, 7, 18, 41, 50, 57, 58, 65, 67, 68, 70, 74, 79, 81, 82, 83, 87, 88, 89, 92, 101, 124, 130, 138, 15, 36, 99, 113, 12, 66, 72, 75, 77, 80, 85, 97, 98, 100, 103, 104, 105, 106, 110, 111, 115, 117, 119, 121, 126, 128, 129, 133, 134, 135, 136, 137, 38, 42, 60, 69, 93, 96, 116, 123, 127, 44, 59, 94, 73, 84, 24, 28, 109]); /* SUA 31/12 v332: +109 (A7-141: ZHg[109] q5 cau chu de-binh luan viet lai) */ /* SUA 31/12 v331: +24/28 — diem 1/2: vi du shì yī shì -> shì yi shì (s6-jinguan idx 24, s6-bufang idx 28); chi lech 1 ky tu pinyin/truong examples, quiz giong het — do bang probe v204 (diff meta dung 1 cho/muc) */ /* SUA 29/12 v327: tru idx 84 (zh18g-dagai-kongpa-dangran-qishi) — partial them 终于 vao rule + quiz 6->8 cau theo HSK大纲 2025 #170 */ /* SUA 26/12 v320 GA-fix: +73 — muc zh18g-wang-xiang-cong: vi du [2] pinyin jiālǐ->jiāli (PY-010, GF 0025-2021 thanh nhe); chi doi 1 truong examples, quiz giong het — do bang probe jsdom probe_idx73.js */ /* SUA 15/12 v302: +59 ZH-2 (RULE vi tri 没/不) +94 ZH-6 (Q4 lua chon sai moi dung sai gioi tu ro rang) */ /* SUA 07/12 v286: +44 — viet lai rule 太 + tinh tu + 了 theo read_B7.md:132-133 (quy tac cu dat cau hoi giua quy tac + vi du lech; quy tac moi: nhan manh muc do, dung duoc ca tich cuc lan tieu cuc: 太好了/太贵了/太累了). Probe jsdom: chi khac rule (+ field gf moi da loai); quiz 0/1/2/3/5 chi xoay dap an v204, dap an dung khong doi — KHONG phai why-strip nhu T1 §3.8 ghi. */ /* SUA 06/12 v285: +38/42/60/69/93/96/116/123/127 — v285-017 quet dau cau why quiz ("."->"。", ":"->"："); probe doi chieu: chi doi dau cau. LUU Y idx 42: "是...吗:" -> "是。.。吗：" — "..." bi quet thanh ".。" (le ra "……"), can doi noi dung xem lai. */ /* SUA v268 V12+L10: +28 muc — V12 them "Chu thich bien dieu" vao note (27 muc) + L10 sua quiz s4-suiran idx 12 */ /* SUA 23/11 v244: +26 muc FIX doi chieu GF; SUA 25/11 v255: +4 muc FIX (s4-ba 15, p3-s4-g-jiyou 36, zh18g-jieliangle 99, zh18g-shi-rang-jiao 113 — noi dung da kiem o probe v255) */
  for (let i = 0; i < 139; i++) { if (SKIP194.has(i)) continue; if (!sameItem204(G[i], GB[i])) oldDiff.push(i); }
  check("SUA 31/12 v332: tru idx 109 (A7-141 viet lai q5); B6 139 mục cũ giống backup theo nội dung (SUA 29/12 v327: tru idx 84 zh18g-dagai-kongpa-dangran-qishi — partial #170 them 终于 + quiz 6->8; SUA v204 V204-6: xoay dap an khong tinh thu tu; tru 7 muc v204 sua; SUA v213: tru idx 112 viet lai; SUA 23/11 v244: tru 26 muc FIX doi chieu GF); SUA 06/12 v285: tru idx 38/42/60/69/93/96/116/123/127 (v285-017 dau cau) + loai field gf (v285-015); SUA 07/12 v286: tru idx 44 viet lai rule 太 + tinh tu + 了 theo read_B7; SUA 14/12 v301 U1b: bo note boilerplate ZH_S5/ZH_S6 khoi 12 muc idx 18-29, chi truong note, cac truong khac van so; SUA 15/12 v302: tru idx 59 (ZH-2 RULE vi tri 没/不) + idx 94 (ZH-6 Q4 lua chon sai moi); SUA 26/12 v320 GA-fix: tru idx 73 (ZH-18g wang-xiang-cong, vi du jiālǐ->jiāli PY-010); SUA 31/12 v331: tru idx 24/28 (diem 1/2: vi du shì yī shì -> shì yi shì)", oldDiff.length === 0, "diff idx: " + oldDiff.join(","));
  const NEW = G.filter(g => String(g.id || "").startsWith("zh19g-"));
  check("B7 đúng 42 mục mới zh19g- (SUA v213: 18 -> 42 do +24 muc moi)", NEW.length === 42, "got " + NEW.length);
  check("B8 42 mục mới ở cuối (idx 139..180) (SUA v218: slice(139) -> slice(139,181) do 242 muc v218- o idx 181..422)", G.slice(139, 181).every(g => String(g.id || "").startsWith("zh19g-")) && G.slice(0, 139).every(g => !String(g.id || "").startsWith("zh19g-")));
  const ids = G.map(g => g.id);
  check("B9 không trùng id", ids.length === new Set(ids).size);

  console.log("\n== C: mục mới đủ trường + quiz chuẩn ==");
  const NEED = ["id", "stage", "title", "hook", "examples", "speak", "rule", "tip", "note", "quiz"];
  const missField = NEW.filter(g => NEED.some(k => g[k] == null || g[k] === ""));
  check("C1 42/42 mục mới đủ 10 trường (SUA v213: 18 -> 42)", missField.length === 0, missField.map(g => g.id).join(","));
  /* SUA 23/11 v244: tru 8 muc FIX doi chieu GF them quiz (7-9 cau, hop le, kiem o probe v244). */
  const V244_QUIZ_MORE = new Set(["zh19g-hen-feichang", "zh19g-duo-duome", "zh19g-fuci-shijian", "zh19g-yiqian-yihou-dang", "zh19g-gengjia-ji", "zh19g-zaiye-bu-zenme-dou", "zh19g-shi-de", "zh19g-keneng-buyu"]);
  /* SUA 29/12 v327: tru 5 muc partial them quiz (bu-mei/liangci-2/zhe-na/lianci-wen 6->8 cau, zhuci-wen 6->12 cau do gop title; hop le, C3 PASS). */
  const V327_QUIZ_MORE = new Set(["zh19g-bu-mei", "zh19g-liangci-2", "zh19g-zhe-na", "zh19g-lianci-wen", "zh19g-zhuci-wen"]);
  const badQuizN = NEW.filter(g => (g.quiz || []).length !== 6 && !V244_QUIZ_MORE.has(g.id) && !V327_QUIZ_MORE.has(g.id));
  check("C2 42/42 mục mới đủ 6 câu quiz (SUA v213: 18 -> 42; SUA 23/11 v244: tru 8 muc FIX them quiz; SUA 29/12 v327: tru 5 muc partial them quiz)", badQuizN.length === 0, badQuizN.map(g => g.id).join(","));
  const badQ = [];
  NEW.forEach(g => (g.quiz || []).forEach((qq, i) => { if (!qq.q || !qq.o || qq.o.length < 3 || qq.a == null || qq.a < 0 || qq.a >= qq.o.length || !qq.why) badQ.push(g.id + "#" + i); }));
  check("C3 252/252 câu quiz: >=3 lựa chọn + đáp án trong khoảng + why (SUA v213: 108 -> 252)", badQ.length === 0, badQ.slice(0, 5).join(","));
  const badStage = NEW.filter(g => !(g.stage >= 1 && g.stage <= 6));
  check("C4 stage 1-6 hợp lệ", badStage.length === 0);
  const perStage = [1, 2, 3, 4, 5, 6].map(s => NEW.filter(g => g.stage === s).length);
  check("C5 mục mới theo stage = 5/11/8/6/5/7 (SUA v213: 5/6/1/2/2/2 -> 5/11/8/6/5/7)", JSON.stringify(perStage) === "[5,11,8,6,5,7]", "got " + JSON.stringify(perStage));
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
  check("D1 hen-feichang: 他很高 + 非常: vô cùng", ex("zh19g-hen-feichang").includes("他很高") && ru("zh19g-hen-feichang").includes("非常: vô cùng"));
  check("D2 bu-mei: 我没有钱 + 没 + 有 = không có", ex("zh19g-bu-mei").includes("我没有钱") && ru("zh19g-bu-mei").includes("没 + 有 = không có"));
  check("D3 xingrong-weiyu: 天气很好 + KHÔNG dùng 是", ex("zh19g-xingrong-weiyu").includes("天气很好") && ru("zh19g-xingrong-weiyu").includes("KHÔNG dùng 是"));
  check("D4 neng: 我能游泳 + 会 = biết làm vì đã học", ex("zh19g-neng").includes("我能游泳") && ru("zh19g-neng").includes("会 = biết làm vì đã học"));
  check("D5 zhengzai-ne: 他正在看书呢 + 正在 + động từ", ex("zh19g-zhengzai-ne").includes("他正在看书呢") && ru("zh19g-zhengzai-ne").includes("正在 + động từ"));
  check("D6 liangci-2: 我收到一封信 + 封: bức thư", ex("zh19g-liangci-2").includes("我收到一封信") && ru("zh19g-liangci-2").includes("封: bức thư"));
  check("D7 shuang-binyu: 我给他一本书 + 给/送 + người + vật", ex("zh19g-shuang-binyu").includes("我给他一本书") && ru("zh19g-shuang-binyu").includes("给/送 + người + vật"));
  check("D8 keneng-keyi: 明天可能下雨 + 可能: có thể, có lẽ", ex("zh19g-keneng-keyi").includes("明天可能下雨") && ru("zh19g-keneng-keyi").includes("可能: có thể, có lẽ"));
  check("D9 liandong: 他去商店买东西 + hai việc làm liên tiếp", ex("zh19g-liandong").includes("他去商店买东西") && ru("zh19g-liandong").includes("hai việc làm liên tiếp"));
  check("D10 jieguo-buyu-2: 他写错了一个字 + 错 = sai", ex("zh19g-jieguo-buyu-2").includes("他写错了一个字") && ru("zh19g-jieguo-buyu-2").includes("错 = sai"));
  check("D11 chengdu-buyu: 我累极了 + 极了 = cực kỳ", ex("zh19g-chengdu-buyu").includes("我累极了") && ru("zh19g-chengdu-buyu").includes("极了 = cực kỳ"));
  check("D12 que-dao: 他说他不来，却来了 + 却: vậy mà", ex("zh19g-que-dao").includes("他说他不来，却来了") && ru("zh19g-que-dao").includes("却: vậy mà"));
  check("D13 jinlai-chuqu: 请进来 + 进来 = vào đây", ex("zh19g-jinlai-chuqu").includes("请进来") && ru("zh19g-jinlai-chuqu").includes("进来 = vào đây"));
  check("D14 zhe-na: 这是我的书 + 这 = đây, này", ex("zh19g-zhe-na").includes("这是我的书") && ru("zh19g-zhe-na").includes("这 = đây, này"));
  check("D15 binyu-yuyi-5: 桌子上放着一本书 + Tân ngữ tồn tại", ex("zh19g-binyu-yuyi-5").includes("桌子上放着一本书") && ru("zh19g-binyu-yuyi-5").includes("Tân ngữ tồn tại"));
  check("D16 binyu-yuyi-6: 他住在宿舍里 + Tân ngữ nơi chốn", ex("zh19g-binyu-yuyi-6").includes("他住在宿舍里") && ru("zh19g-binyu-yuyi-6").includes("Tân ngữ nơi chốn"));
  check("D17 duoceng-fuhe: 他不但学习好 + tầng ngoài: 不但", ex("zh19g-duoceng-fuhe").includes("他不但学习好") && ru("zh19g-duoceng-fuhe").includes("tầng ngoài: 不但"));

  console.log("\n== E: đường người dùng — mở mục mới trên màn ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='zh'; openLesson({type:'zhGram', idx:139})");
    await wait(80);
    check("E1 idx 139 trên màn: 很/非常 + 他很高", appTxt(w2).indexOf("很/非常") >= 0 && appTxt(w2).indexOf("他很高") >= 0);
    check("E2 idx 139 trên màn: có nút Vào luyện tập", appTxt(w2).indexOf("Vào luyện tập") >= 0);
    check("E3 idx 139 trên màn: có Quy tắc + 非常: vô cùng", appTxt(w2).indexOf("Quy tắc") >= 0 && appTxt(w2).indexOf("非常: vô cùng") >= 0);
    click(w2, "#zhGramStart"); await wait(80);
    check("E4 idx 139 quiz: màn luyện tập hiện câu hỏi đầu", appTxt(w2).indexOf("他很高") >= 0 && appTxt(w2).indexOf("nghĩa là gì") >= 0);
  }
  {
    const w3 = loadWindow();
    ev(w3, "state.track='zh'; openLesson({type:'zhGram', idx:156})");
    await wait(80);
    check("E5 idx 156 (HSK6, mục cuối) trên màn: Câu phức nhiều tầng + 他不但学习好", appTxt(w3).indexOf("Câu phức nhiều tầng") >= 0 && appTxt(w3).indexOf("他不但学习好") >= 0);
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='zh'; openLesson({type:'zhGram', idx:0})");
    await wait(80);
    check("E6 idx 0 mục cũ vẫn mở đúng: 了 + 我昨天买了一本书", appTxt(w4).indexOf("我昨天买了一本书") >= 0);
  }

  console.log("\n==== v194 ZH grammar2: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})();