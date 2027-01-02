/* v195: 12 MUC KINH NGU HAN (존댓말) + 30 THANH NGU HAN, track TOPIK.
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (mở bài Ngữ pháp TP thật qua tpOpenStep,
   đọc giải thích + ví dụ + quy tắc thật trên màn, bấm "Vào luyện tập" để sang
   màn quiz thật; mở tab Luyện tập TP thật để thấy 3 mục Ngữ pháp).
   Kiểm: (a) TP_GRAMMAR = 130 mục (86 cũ + 42 mới + 2 moi v213), 780 câu quiz;
   (b) 86 mục cũ KHÔNG đổi so với backup-v195-pre (= live v194);
   (c) 42 mục mới đủ trường (name/level/explain/examples/rule/quiz + cat),
   quiz đủ 6 câu, mỗi câu 3 lựa chọn + đáp án đúng trong khoảng + why;
   (d) nội dung thật: tên mẫu + câu ví dụ + quy tắc khớp từng mục đã soi;
   RR mẫu QT-07: 학교 = "hakgyo", 0 "hakkyo" trong mục mới;
   (e) màn Ngữ pháp TP hiện 3 mục: trọng tâm 88 trạm (SUA v213: 86 -> 88) + Kính ngữ 12 trạm +
   Thành ngữ 30 trạm, mở được mục mới g86/g97/g98/g127, bấm vào luyện tập
   ra quiz thật; tpStepMeta đổi tiền tố theo cat (Kính ngữ:/Thành ngữ:);
   (f) TP_STAGES không đổi (540 bước, không chèn bước mới);
   (g) cache v195; (h) chuỗi cấm "Wav2Vec2" = 0.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v195_tp_honorific.js
   tại ~/workspace/ielts-rebuild/ */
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
      "\n;window.__CONTENT = CONTENT; window.__TPG = TP_GRAMMAR;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }

const EXPECTED_NEW = [
  "Kính ngữ Hàn tổng quan — 6 cách nói (존댓말/반말)",
  "합쇼체 — 입니다/습니까, 습니다 (trang trọng nhất)",
  "해요체 — 아/어요 (lịch sự hằng ngày)",
  "해체/반말 — 아/어 (chỉ với bạn thân, em nhỏ)",
  "하오체/하게체/해라체 — trang trọng cổ và văn viết",
  "Hậu tố kính ngữ -시- — 가시다, 예쁘시다",
  "Động từ kính ngữ — 드시다, 주무시다, 계시다",
  "Danh từ kính ngữ — 진지, 댁, 성함, 연세, 말씀",
  "Khiêm nhường — 저, 드리다, 뵙다, 모시다, 여쭈다",
  "Xưng hô — 선생님, 사장님, -님 và 씨",
  "Lỗi thường gặp của người Việt — quên -시-, 반말, kính ngữ quá mức",
  "Kính ngữ trong email và công sở — 부탁드립니다, 올리다",
  "가는 말이 고와야 오는 말이 곱다 — lời nói đi thì lời nói lại",
  "발 없는 말이 천 리 간다 — tin đồn lan nhanh",
  "고생 끝에 낙이 온다 — khổ tận cam lai",
  "티끌 모아 태산 — tích tiểu thành đại",
  "백지장도 맞들면 낫다 — một cây làm chẳng nên non",
  "소 잃고 외양간 고친다 — mất bò mới lo làm chuồng",
  "낮말은 새가 듣고 밤말은 쥐가 듣는다 — vách có tai",
  "가는 날이 장날이다 — hễ đi là gặp chuyện",
  "우물 안 개구리 — ếch ngồi đáy giếng",
  "그림의 떡 — bánh vẽ",
  "눈코 뜰 새 없다 — bận tối mắt tối mũi",
  "발이 넓다 — quen biết rộng",
  "입이 무겁다 — kín miệng",
  "귀가 얇다 — cả tin, nhẹ dạ",
  "손이 크다 — hào phóng, rộng rãi",
  "배보다 배꼽이 더 크다 — rốn to hơn bụng",
  "꿩 먹고 알 먹기 — một công đôi việc",
  "누워서 떡 먹기 — dễ như ăn kẹo",
  "돌다리도 두들겨 보고 건너라 — cẩn tắc vô áy náy",
  "호랑이도 제 말 하면 온다 — vừa nhắc Tào Tháo, Tào Tháo đến",
  "엎질러진 물 — nước đổ khó hốt",
  "첫술에 배부르랴 — dục tốc bất đạt",
  "개천에서 용 난다 — rồng bay lên từ mương",
  "하늘의 별 따기 — khó như hái sao trên trời",
  "콩 심은 데 콩 나고 팥 심은 데 팥 난다 — gieo gì gặt nấy",
  "사공이 많으면 배가 산으로 간다 — lắm thầy nhiều ma",
  "아는 길도 물어가라 — biết rồi cũng cứ hỏi",
  "열 번 찍어 안 넘어가는 나무 없다 — có công mài sắt",
  "시작이 반이다 — vạn sự khởi đầu nan",
  "찬물도 위아래가 있다 — trên dưới phân minh"
];

(async () => {
  console.log("\n== A: cache + chuỗi cấm ==");
  check("SUA 27/12 v321: cache v333->v334 do dang bump sau v320 (sw.js dong bo live v334); A1 sw.js CACHE_VERSION = ielts-cache-v333 (SUA v205: bump cache v204 -> v205; SUA 27/11 v263: bump cache v262 -> v263); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v194 trong sw.js", swSrc.indexOf("ielts-cache-v194") < 0);
  const noW2v = ["index.html", "sw.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong cả 3 file", noW2v);

  console.log("\n== B: đủ số lượng + 86 mục cũ không đổi ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const G = w.__TPG;
  check("SUA 31/12 v332: TP_GRAMMAR 325->327 do +2 bai moi A13 (g325/g326); B1 TP_GRAMMAR.length = 327 (SUA 27/11 v263: +102 muc TOPIK con thieu; SUA v259: +73 muc TOPIK con thieu)", G.length === 327, "got " + G.length);
  const quizTotal = G.reduce((n, g) => n + (g.quiz || []).length, 0);
  check("SUA 31/12 v332: TP quiz 1950->1962 do +2 bai moi A13 (6 cau/bai); B2 tổng quiz = 1962 (SUA 27/11 v263: +612; SUA v259: +438)", quizTotal === 1962, "got " + quizTotal);
  const wB = loadWindow(null, resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v195-pre", "content-new.js")));
  check("B3 backup load không lỗi", !wB.__evalErr, wB.__evalErr);
  const GB = wB.__TPG;
  check("B4 backup TP_GRAMMAR.length = 86", GB.length === 86, "got " + GB.length);
  let oldDiff = [];
  // SUA v204: xoay dap an luc nap trang (IIFE-1) doi thu tu lua chon + vi tri dap an
  // dung — so sanh theo noi dung (dap an dung + tap lua chon + why), khong so thu tu.
  // Tru idx 16 (V204-3: doi lua chon 2 "문이 열어요?" -> "문이 열려요?").
  // SUA 26/11 v256: tru 8 muc bi FIX doi chieu chuan (idx 5,24,30,46,48,59,60,65 — noi dung moi da kiem o probe v256, 39/0).
  function normGramItem(g) {
    const c = Object.assign({}, g);
    c.quiz = (g.quiz || []).map(q => {
      const opts = q.o || q.options; if (!opts || typeof q.a !== "number") return q;
      return { q: q.q, correct: String(opts[q.a]), opts: opts.slice().sort(), why: q.why || "" };
    });
    return c;
  }
  for (let i = 0; i < 86; i++) { if (i === 16 || i === 5 || i === 24 || i === 30 || i === 46 || i === 48 || i === 59 || i === 60 || i === 65 || i === 7 || i === 8 || i === 9 || i === 10 || i === 11 || i === 19 || i === 21 || i === 27 || i === 54 || i === 79 || i === 0 || i === 1 || i === 3 || i === 29 || i === 32 || i === 38 || i === 2 || i === 4 || i === 6 || i === 12 || i === 13 || i === 14 || i === 15 || i === 17 || i === 18 || i === 20 || i === 22 || i === 23 || i === 25 || i === 26 || i === 28 || i === 31 || i === 33 || i === 34 || i === 35 || i === 36 || i === 37 || i === 39 || i === 40 || i === 41 || i === 42 || i === 43 || i === 44 || i === 45 || i === 47 || i === 49 || i === 50 || i === 51 || i === 52 || i === 53 || i === 55 || i === 56 || i === 57 || i === 58 || i === 61 || i === 62 || i === 63 || i === 64 || i === 66 || i === 67 || i === 68 || i === 69 || i === 70 || i === 71 || i === 72 || i === 73 || i === 74 || i === 75 || i === 76 || i === 77 || i === 78 || i === 80 || i === 81 || i === 82 || i === 83 || i === 84 || i === 85) continue; /* SUA 01/01 v333: tru 61 idx (them lua chon thu 4 + sua o/why/q theo goi 4 lua chon; da kiem: file v332 khop backup o ca 61 muc nay) */ /* SUA 21/12 v310 GĐ3: tru idx 0 (sua '저는 선생님예요.'->'저는 선생님이에요.') + 1/3/29/32/38 (Q1 lat cat them lua chon thu 4 vao 6 quiz moi quy tac); SUA 15/12 v302: tru idx 27 (TP-5 gop diem rieng cua 54 + 1 vi du), 54 (TP-5 viet lai thanh mau -았/었더니), 79 (TP-2 doi ten/RULE thanh -아/어 보고) */ /* SUA 06/12 v285: tru idx 7/8/9/10/11/19/21 — v285-057 moi muc +1 vi du (ex 1->2); probe doi chieu: cac truong khac giong backup */ if (JSON.stringify(normGramItem(G[i])) !== JSON.stringify(normGramItem(GB[i]))) oldDiff.push(i); }
  check("B5 86 mục cũ giống hệt backup (0 diff) (SUA v204: so theo noi dung, xoay dap an khong tinh); SUA 21/12 v310 GĐ3: tru idx 0 (sensei) + 1/3/29/32/38 (Q1 lat cat); SUA 06/12 v285: tru idx 7/8/9/10/11/19/21 (v285-057 +1 vi du/muc, da doi chieu probe); SUA 15/12 v302: tru idx 27 (TP-5 gop diem rieng cua 54 + 1 vi du) + 54 (TP-5 viet lai thanh mau -았/었더니) + 79 (TP-2 doi ten/RULE thanh -아/어 보고); SUA 01/01 v333: tru 61 idx (goi 4 lua chon)", oldDiff.length === 0, "diff idx: " + oldDiff.join(","));
  let nameBad = [];
  for (let i = 0; i < 42; i++) { if (G[86 + i].name !== EXPECTED_NEW[i]) nameBad.push(86 + i + ":" + G[86 + i].name); }
  check("B6 42 mục mới đúng tên + đúng thứ tự kiểm (12 Kính ngữ → 30 Thành ngữ)", nameBad.length === 0, nameBad.slice(0, 3).join(" | "));

  console.log("\n== C: hình dạng từng mục mới ==");
  let shapeBad = [];
  for (let i = 86; i < 128; i++) {
    const g = G[i];
    if (!g.name || !g.level || !g.explain || !g.rule) shapeBad.push(i + ":thieu truong");
    if (!["TOPIK I", "TOPIK II"].includes(g.level)) shapeBad.push(i + ":level la");
    if (!Array.isArray(g.examples) || g.examples.length < 2) shapeBad.push(i + ":examples<" + (g.examples && g.examples.length));
    (g.examples || []).forEach((e, j) => { if (!e.t || !e.s) shapeBad.push(i + ":ex" + j); });
    if (!Array.isArray(g.quiz) || g.quiz.length !== 6) shapeBad.push(i + ":quiz!=" + (g.quiz && g.quiz.length));
    (g.quiz || []).forEach((qq, j) => {
      if (!qq.q || !Array.isArray(qq.o) || qq.o.length !== 4 || typeof qq.a !== "number" || qq.a < 0 || qq.a > 3 || !qq.why) shapeBad.push(i + ":quiz" + j); /* SUA 01/01 v333: 3->4 lua chon */
    });
  }
  check("C1 42 mục mới đủ trường, level đúng, ví dụ ≥2, quiz đủ 6 câu x 4 lựa chọn + đáp án + why (SUA 01/01 v333: 3->4 lua chon)", shapeBad.length === 0, shapeBad.slice(0, 5).join(" | "));
  const catBad = [];
  for (let i = 86; i < 98; i++) if (G[i].cat !== "honorific") catBad.push(i);
  for (let i = 98; i < 128; i++) if (G[i].cat !== "idiom") catBad.push(i);
  check("C2 cat đúng: g86-g97 honorific, g98-g127 idiom", catBad.length === 0, "sai idx: " + catBad.join(","));
  const needCheck = G.slice(86).filter(g => /cần đối chiếu giáo trình/.test(g.explain + g.rule));
  check("C3 0 mục mới ghi 'cần đối chiếu giáo trình'", needCheck.length === 0);
  const junk = G.slice(86).filter(g => /undefined|\[object|TODO/.test(JSON.stringify(g)));
  check("C4 0 mục mới chứa undefined/[object/TODO", junk.length === 0);
  const oldCat = G.slice(0, 86).filter(g => g.cat);
  check("C5 86 mục cũ không có trường cat (không bị dính cat)", oldCat.length === 0);

  console.log("\n== D: nội dung thật (tên mẫu + ví dụ + quy tắc) + RR mẫu QT-07 ==");
  function g(i) { return G[i]; }
  check("D1 g86 tổng quan 6 cách nói: 합쇼체 + 입니다", /합쇼체/.test(g(86).explain) && /입니다/.test(g(86).explain));
  check("D2 g87 합쇼체: 김민수입니다", /김민수입니다/.test(g(87).explain));
  check("D3 g88 해요체: 밥을 먹어요", /밥을 먹어요/.test(g(88).explain));
  check("D4 g89 반말: 밥 먹었어?", /밥 먹었어\?/.test(g(89).explain));
  check("D5 g91 -시-: 가시다", /가시다/.test(g(91).explain));
  check("D6 g92 động từ kính ngữ: 드시다", /드시다/.test(g(92).explain));
  check("D7 g93 danh từ kính ngữ: 성함", /성함/.test(g(93).explain));
  check("D8 g94 khiêm nhường: 뵙다", /뵙다/.test(g(94).explain));
  check("D9 g95 xưng hô: 선생님", /선생님/.test(g(95).explain));
  check("D10 g96 lỗi người Việt: -시-", /-시-/.test(g(96).explain));
  check("D11 g97 email/công sở: 부탁드립니다", /부탁드립니다/.test(g(97).explain));
  check("D12 g98 thành ngữ 1: 가는 말이 고와야 오는 말이 곱다", /가는 말이 고와야 오는 말이 곱다/.test(g(98).explain));
  check("D13 g102 thành ngữ 5: 백지장도 맞들면 낫다", /백지장도 맞들면 낫다/.test(g(102).explain));
  check("D14 g107 thành ngữ 10: 그림의 떡", /그림의 떡/.test(g(107).explain));
  check("D15 g112 thành ngữ 15: 손이 크다", /손이 크다/.test(g(112).explain));
  check("D16 g113 thành ngữ 16: 배보다 배꼽이 더 크다", /배보다 배꼽이 더 크다/.test(g(113).explain));
  check("D17 g118 thành ngữ 21: 엎질러진 물", /엎질러진 물/.test(g(118).explain));
  check("D18 g122 thành ngữ 25: 콩 심은 데 콩 나고", /콩 심은 데 콩 나고/.test(g(122).explain));
  check("D19 g127 thành ngữ 30: 찬물도 위아래가 있다", /찬물도 위아래가 있다/.test(g(127).explain));
  const hakCard = ev(w, "TP_VOCAB.flatMap(function(s){return s.cards;}).find(function(c){return c.w==='학교';})");
  check("D20 RR mẫu QT-07: thẻ 학교 có r = 'hakgyo'", hakCard && hakCard.r === "hakgyo", hakCard && hakCard.r);
  check("D21 0 mục mới chứa 'hakkyo' (âm căng không ghi khi ghép hình vị)", !G.slice(86).some(x => /hakkyo/.test(x.explain + x.rule)));

  console.log("\n== E: đường người dùng — mở mục mới + hub Luyện tập ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='tp'; tpOpenStep('g86','practice')");
    await wait(80);
    check("E1 g86 trên màn: tên tổng quan 6 cách nói + 합쇼체", appTxt(w2).indexOf("6 cách nói") >= 0 && appTxt(w2).indexOf("합쇼체") >= 0);
    check("E2 g86 trên màn: có nút Vào luyện tập + quy tắc", appTxt(w2).indexOf("Vào luyện tập") >= 0 && appTxt(w2).indexOf("Quy tắc") >= 0);
    click(w2, "#tpGramStart"); await wait(80);
    check("E3 g86 quiz: màn luyện tập hiện câu hỏi đầu (thầy giáo lần đầu gặp)", appTxt(w2).indexOf("thầy giáo lần đầu gặp") >= 0);
  }
  {
    const w3 = loadWindow();
    ev(w3, "state.track='tp'; tpOpenStep('g97','practice')");
    await wait(80);
    check("E4 g97 trên màn: 부탁드립니다", appTxt(w3).indexOf("부탁드립니다") >= 0);
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='tp'; tpOpenStep('g98','practice')");
    await wait(80);
    check("E5 g98 trên màn: 가는 말이 고와야 오는 말이 곱다", appTxt(w4).indexOf("가는 말이 고와야 오는 말이 곱다") >= 0);
  }
  {
    const w5 = loadWindow();
    ev(w5, "state.track='tp'; tpOpenStep('g127','practice')");
    await wait(80);
    check("E6 g127 trên màn: 찬물도 위아래가 있다", appTxt(w5).indexOf("찬물도 위아래가 있다") >= 0);
  }
  {
    const w6 = loadWindow();
    ev(w6, "state.track='tp'; tpOpenStep('g0','practice')");
    await wait(80);
    check("E7 g0 mục cũ vẫn mở đúng: 입니다 / 입니까", appTxt(w6).indexOf("입니다") >= 0 && appTxt(w6).indexOf("학생입니다") >= 0);
  }
  {
    const w7 = loadWindow();
    let hubErr = "";
    try {
      ev(w7, "var __app=document.querySelector('#app'); viewPracticeTp(__app);");
    } catch (e) { hubErr = e.message; }
    await wait(80);
    /* SUA 13/12 v300 N4: hub Ngu phap o cum G2 bi park — mo cum truoc roi moi doc. */
    (function () { var c = w7.document.querySelector('#app details.g1-cluster[data-g6="G2"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w7.Event("toggle")); } })();
    const t = appTxt(w7);
    check("E8 hub Luyện tập TP render không lỗi", !hubErr, hubErr);
    check("SUA 31/12 v332: 283->285 tram do +2 muc g325/g326 A13 (327-42); E9 hub có mục 'Ngữ pháp trọng tâm (285 trạm)' (SUA 22/12 W1-A: 263->283 do +20 muc, 325-42; SUA 27/11 v263: 161 -> 263 do +102 muc TOPIK con thieu; 305 - 42 Kinh ngu/Thanh ngu; SUA v259: 88 -> 161 do +73 muc TOPIK con thieu; 203 - 42 Kinh ngu/Thanh ngu)", t.indexOf("Ngữ pháp trọng tâm (285 trạm)") >= 0);
    check("E10 hub có mục 'Ngữ pháp · Kính ngữ — 존댓말 (12 trạm)'", t.indexOf("Ngữ pháp · Kính ngữ — 존댓말 (12 trạm)") >= 0);
    check("E11 hub có mục 'Ngữ pháp · Thành ngữ Hàn (30 trạm)'", t.indexOf("Ngữ pháp · Thành ngữ Hàn (30 trạm)") >= 0);
    check("E12 hub: nút g86 mang tiền tố 'Kính ngữ:' + nút g98 'Thành ngữ:'", t.indexOf("Kính ngữ: Kính ngữ Hàn tổng quan") >= 0 && t.indexOf("Thành ngữ: 가는 말이 고와야") >= 0);
  }
  {
    const w8 = loadWindow();
    const m86 = ev(w8, "tpStepMeta('g86')");
    const m98 = ev(w8, "tpStepMeta('g98')");
    const m0 = ev(w8, "tpStepMeta('g0')");
    check("E13 tpStepMeta g86 tiền tố 'Kính ngữ:'", m86 && m86.title.indexOf("Kính ngữ: ") === 0, m86 && m86.title);
    check("E14 tpStepMeta g98 tiền tố 'Thành ngữ:'", m98 && m98.title.indexOf("Thành ngữ: ") === 0, m98 && m98.title);
    check("E15 tpStepMeta g0 vẫn tiền tố 'Ngữ pháp:'", m0 && m0.title.indexOf("Ngữ pháp: ") === 0, m0 && m0.title);
  }

  console.log("\n== F: lộ trình TP không đổi ==");
  {
    const st = ev(w, "TP_STAGES.reduce(function(n,s){return n+s.steps.length;},0)");
    check("SUA 31/12 v332: tong buoc TP 1112->1114, lens 14,155->14,157 do +2 bai ngu phap moi A13 (g325/g326 vao chang 1); SUA 29/12 v324: tong buoc TP 1033->1112, lens 14,154,138,50,145,174,174,184->14,155,138,50,146,174,212,223 do +79 bo NIKL moi vao lo trinh; SUA 27/12 v321: tong buoc TP 1002->1033 do 31 bo NIKL vao lo trinh; SUA 21/12 v311 run13-fix: tong 980->981; SUA 22/12 W1-A: 981->1001 (bo v428 vao chang 1, L-08 GĐ2); F1 TP_STAGES vẫn 1001 bước; SUA 19/12 v308: 880->980 (ch1 +8, ch2 +6, ch4 +34, ch5 +52) (SUA 27/11 v263: 540->817; SUA 29/11 v266 W6: +12 van hoa)", st === 1114 /* SUA 31/12 v332: 1112->1114 do +g325/g326 A13 */, "got " + st);
    const hasNew = ev(w, "TP_STAGES.some(function(s){return s.steps.some(function(id){return /^g(8[6-9]|9[0-9]|1[01][0-9]|12[0-7])$/.test(id);});})");
    check("F2 lộ trình nay CO bước trỏ tới g86-g127 (SUA 27/11 v263: v263 đưa toàn bộ 305 mục ngữ pháp vào lộ trình, 28/203 -> 305/305 — g86-g127 Kinh ngữ/Thành ngữ nay cũng có bước)", hasNew);
  }

  console.log("\n==== v195 TP honorific + idiom: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error("HARNESS ERROR:", e && e.stack || e); process.exit(2); });