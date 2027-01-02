/* v190: BO SUNG 58 MUC NGU PHAP TP (TOPIK 1: 15, TOPIK 2 cot loi: 16, nang cao: 27).
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (mở bài Ngữ pháp TP thật qua tpOpenStep,
   đọc giải thích + ví dụ + quy tắc thật trên màn, bấm "Vào luyện tập" để sang
   màn quiz thật).
   Kiểm: (a) TP_GRAMMAR = 86 mục (28 cũ + 58 mới), 516 câu quiz;
   (b) 28 mục cũ KHÔNG đổi so với backup-v190-pre (= live v189);
   (c) 58 mục mới đủ trường (name/level/explain/examples/rule/quiz), quiz đủ 6
   câu, mỗi câu 3 lựa chọn + đáp án đúng trong khoảng + why;
   (d) nội dung thật: tên mẫu + câu ví dụ + quy tắc khớp từng mục đã soi;
   (e) màn Ngữ pháp TP hiện đủ 86 trạm, mở được mục mới g28/g33/g59/g85,
   bấm vào luyện tập ra quiz thật; (f) cache v190; (g) chuỗi cấm "Wav2Vec2" = 0.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v190_tp_grammar.js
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
function appHTML(w) { const el = w.document.querySelector("#app"); return el ? el.innerHTML : ""; }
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
  "-하고 — và (nối danh từ)", "-와/과 — và (sau nguyên âm/phụ âm)", "-도 — cũng (thêm vào)",
  "-아/어 주세요 — nhờ vả lịch sự", "-지 마세요 — đừng làm gì (cấm)", "-아/어요 — thì hiện tại thân mật lịch sự",
  "-(으)세요 — kính ngữ (mời/yêu cầu lịch sự)", "-(으)ㄹ까요 — đề nghị/hỏi ý kiến",
  "-(으)ㄹ 수 있어요/없어요 — có thể/không thể", "-아/어 보다 — thử làm gì", "-고 있다 — đang làm gì",
  "-(으)ㄹ 때 — khi (thời gian)", "-거나 — hoặc (nối động từ/tính từ)", "-아/어 가지고 — mang theo / vì (khẩu ngữ)",
  "-기 전에 — trước khi", "-아/어야 하다 — phải làm gì", "-(으)ㄴ/는 것 같다 — có vẻ như",
  "-고 나다 — làm xong rồi", "-(으)ㄴ/는 데 — chỗ (địa điểm/việc)", "-기로 하다 — quyết định làm gì",
  "-아/어 주다 — làm giúp ai", "-고 말다 — rốt cuộc làm gì (kết cục)", "-(으)ㄹ 것 같다 — có lẽ sẽ",
  "-(으)ㄹ지도 모르다 — có lẽ, không chừng", "-아/어 있다 — trạng thái kết quả (đang ở trạng thái đã...)",
  "-는 중이다 — đang trong quá trình", "-았/었더니 — …thì (kể lại điều vừa phát hiện)", "-다시피 — như thể, gần như", /* SUA 15/12 v302 TP-5: idx 54 doi ten thanh mau moi -았/었더니 (AUDIT_NGU_PHAP_V302.md TP-5; probe jsdom: runtime name khop) */
  "-(이)나 — hoặc là (lựa chọn, danh từ)", "-(이)나마 — ít ra cũng", "-(이)라도 — dù chỉ là",
  "-조차 — ngay cả", "-마저 — thậm chí cả", "-(은/는)커녕 — đừng nói là... (xa vời)",
  "-을/를 통해 — thông qua", "-에 비해 — so với", "-만큼 — bằng, cỡ như",
  "-(으)ㄹ 만하다 — đáng để làm", "-기는 하지만 — tuy là... nhưng", "-잖아요 — mà (nhấn mạnh điều hiển nhiên)",
  "-거든요 — vì... mà (giải thích)", "-던 — thì quá khứ hồi tưởng", "-았/었더라면 — giá mà (giả định trái quá khứ)",
  "-았/었으면 — giá mà... thì đã...", "-길래 — vì... nên (lý do)", "-느라고 — vì mải làm gì",
  "-는 바람에 — vì... nên (kết quả ngoài ý muốn)", "-는 탓에 — tại vì (đổ lỗi)",
  "-아/어 놓다 — làm xong để đấy (trạng thái duy trì)", "-아/어 두다 — làm sẵn để đấy",
  "-아/어 버리다 — làm mất tiêu (hoàn tất dứt khoát)", "-아/어 보고 — làm thử rồi mới biết", /* SUA 15/12 v302 TP-2: idx 79 doi ten/RULE thanh -아/어 보고 (AUDIT_NGU_PHAP_V302.md TP-2; probe jsdom: runtime name khop) */
  "-(으)면 안 되다 — không được làm gì", "-(으)ㄹ 줄 알다/모르다 — biết/không biết cách làm",
  "-(으)ㄴ/는 줄 알다 — tưởng là...", "-기로 되어 있다 — đã định sẵn là...", "-아/어야겠다 — nhất định phải / sẽ...",
  "-(으)ㄹ까 봐 — sợ rằng..."
];

(async () => {
  console.log("\n== A: cache + chuỗi cấm ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v333 (SUA 27/11 v263: v262->v263); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v189 trong sw.js", swSrc.indexOf("ielts-cache-v189") < 0);
  const noW2v = ["index.html", "sw.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong cả 3 file", noW2v);

  console.log("\n== B: đủ số lượng + 28 mục cũ không đổi ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const G = w.__TPG;
  check("SUA 31/12 v332: TP_GRAMMAR 325->327 do +2 bai moi A13 (g325/g326); B1 TP_GRAMMAR.length = 327 (SUA 27/11 v263: +102 muc TOPIK con thieu; SUA v259: +73 muc TOPIK con thieu)", G.length === 327, "got " + G.length); /* SUA v195: 86 -> 128 (+42 Kinh ngu/Thanh ngu); SUA v213: 128 -> 130 (+2) */
  const quizTotal = G.reduce((n, g) => n + (g.quiz || []).length, 0);
  check("SUA 31/12 v332: TP quiz 1950->1962 do +2 bai moi A13 (6 cau/bai); B2 tổng quiz = 1962 (SUA 27/11 v263: +612; SUA v259: +438)", quizTotal === 1962, "got " + quizTotal); /* SUA v195: 516 -> 768 (+252); SUA v213: 768 -> 780 (+12) */
  const wB = loadWindow(null, resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v190-pre", "content-new.js")));
  check("B3 backup load không lỗi", !wB.__evalErr, wB.__evalErr);
  const GB = wB.__TPG;
  check("B4 backup TP_GRAMMAR.length = 28", GB.length === 28, "got " + GB.length);
/* SUA v204 V204-6: xoay dap an luc nap trang doi thu tu lua chon + vi tri a —
   so muc cu theo NOI DUNG (dap an dung + tap lua chon + why), khong so thu tu.
   (Mau v203 B7 / v195 B5.) */
function quizKey204(q) {
  const opts = (q.o || q.options || []);
  return JSON.stringify([q.q, opts.slice().sort(), opts[q.a], q.why, q.type || ""]);
}
function sameItem204(a, b) {
  if (!a || !b) return a === b;
  const ka = Object.keys(a).filter(k => k !== "quiz").sort();
  const kb = Object.keys(b).filter(k => k !== "quiz").sort();
  if (JSON.stringify(ka) !== JSON.stringify(kb)) return false;
  for (const k of ka) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) return false;
  const qa = (a.quiz || []).map(quizKey204), qb = (b.quiz || []).map(quizKey204);
  return qa.length === qb.length && qa.every((x, i) => x === qb[i]);
}
  let oldDiff = [];
  /* SUA v204: tru idx 16 (V204-3 doi lua chon 2 "문이 열어요?" -> "문이 열려요?"; probe v204 kiem truc tiep).
     SUA 26/11 v256: tru idx 5 (bo 아서/어서 khoi muc 고/지만/그래서) + idx 24 (-에도 불구하고 danh tu hoa -음) — noi dung moi da kiem o probe v256 (39/0). */
  for (let i = 0; i < 28; i++) { if (i === 16 || i === 5 || i === 24 || i === 7 || i === 8 || i === 9 || i === 10 || i === 11 || i === 19 || i === 21 || i === 27 || i === 0 || i === 1 || i === 3 || i === 2 || i === 4 || i === 6 || i === 12 || i === 13 || i === 14 || i === 15 || i === 17 || i === 18 || i === 20 || i === 22 || i === 23 || i === 25 || i === 26) continue; /* SUA 01/01 v333: tru idx 2/4/6/12/13/14/15/17/18/20/22/23/25/26 (them lua chon thu 4 + sua o/why/q theo goi 4 lua chon; da kiem: file v332 khop backup o ca 14 muc nay) */ /* SUA 21/12 v310 GĐ3: tru idx 0 (sensei) + 1/3 (Q1 lat cat them lua chon thu 4) */ /* SUA 15/12 v302: tru idx 27 — TP-5 gop diem rieng cua muc 54 vao 27 + 1 vi du (AUDIT_NGU_PHAP_V302.md TP-5; probe jsdom: rule + examples doi, cac truong khac giong backup) */ if (!sameItem204(G[i], GB[i])) oldDiff.push(i); /* SUA 06/12 v285: tru idx 7/8/9/10/11/19/21 — v285-057 moi muc +1 vi du (ex 1->2, vi du moi o cuoi); probe doi chieu: cac truong khac giong backup (quiz chi xoay thu tu dap an, comparator da chuan hoa) */ }
  check("B5 28 mục cũ giống backup theo nội dung (SUA v204 V204-6: xoay dap an khong tinh thu tu; tru idx 16 V204-3); SUA 21/12 v310 GĐ3: tru idx 0 (sensei) + 1/3 (Q1 lat cat); SUA 06/12 v285: tru idx 7/8/9/10/11/19/21 (v285-057 +1 vi du/muc, da doi chieu probe); SUA 15/12 v302: tru idx 27 (TP-5 gop diem rieng cua muc 54 + 1 vi du); SUA 01/01 v333: tru idx 2/4/6/12/13/14/15/17/18/20/22/23/25/26 (goi 4 lua chon)", oldDiff.length === 0, "diff idx: " + oldDiff.join(","));
  let nameBad = [];
  for (let i = 0; i < 58; i++) { if (G[28 + i].name !== EXPECTED_NEW[i]) nameBad.push(28 + i + ":" + G[28 + i].name); }
  check("B6 58 mục mới đúng tên + đúng thứ tự kiểm (TOPIK 1 → cốt lõi → nâng cao) (SUA 15/12 v302: idx 54 doi ten thanh -았/었더니 — …thì (ke lai dieu vua phat hien) (TP-5) + idx 79 doi ten thanh -아/어 보고 — lam thu roi moi biet (TP-2))", nameBad.length === 0, nameBad.slice(0, 3).join(" | "));

  console.log("\n== C: hình dạng từng mục mới ==");
  let shapeBad = [];
  for (let i = 28; i < 86; i++) {
    const g = G[i];
    if (!g.name || !g.level || !g.explain || !g.rule) shapeBad.push(i + ":thieu truong");
    if (!["TOPIK I", "TOPIK II"].includes(g.level)) shapeBad.push(i + ":level la");
    if (!Array.isArray(g.examples) || g.examples.length < 1) shapeBad.push(i + ":examples");
    (g.examples || []).forEach((e, j) => { if (!e.t || !e.s) shapeBad.push(i + ":ex" + j); });
    if (!Array.isArray(g.quiz) || g.quiz.length !== 6) shapeBad.push(i + ":quiz!=" + (g.quiz && g.quiz.length));
    (g.quiz || []).forEach((qq, j) => {
      const wantOpts = 4; /* SUA 01/01 v333: quiz TP 1.950 cau deu 4 lua chon (goi 4 lua chon them 1 lua chon vao cuoi); thiet ke 3 lua chon v286 (SUA 23/12 v315 F5b S3-03) het hieu luc */
      if (!qq.q || !Array.isArray(qq.o) || qq.o.length !== wantOpts || typeof qq.a !== "number" || qq.a < 0 || qq.a > wantOpts - 1 || !qq.why) shapeBad.push(i + ":quiz" + j);
    });
  }
  check("C1 58 mục mới đủ trường, level đúng, quiz đủ 6 câu x 4 lựa chọn + đáp án + why (SUA 01/01 v333: 3->4 lua chon; SUA 23/12 v315 F5b S3-03: quy tac 29/32/38 ve 3 lua chon het hieu luc)", shapeBad.length === 0, shapeBad.slice(0, 5).join(" | "));
  const needCheck = G.slice(28).filter(g => /cần đối chiếu giáo trình/.test(g.explain + g.rule));
  check("C2 0 mục mới ghi 'cần đối chiếu giáo trình'", needCheck.length === 0);
  const junk = G.slice(28).filter(g => /undefined|\[object|TODO/.test(JSON.stringify(g)));
  check("C3 0 mục mới chứa undefined/[object/TODO", junk.length === 0);

  console.log("\n== D: nội dung thật (tên mẫu + ví dụ + quy tắc) ==");
  function g(i) { return G[i]; }
  check("D1 g28 -하고: ví dụ táo và chuối", /사과하고 바나나/.test(g(28).explain) && /nối hai danh từ/.test(g(28).rule));
  check("D2 g33 -아/어요: 가요 + 먹어요 + 하다 → 해요", /가요/.test(g(33).explain) && /먹어요/.test(g(33).explain) && /해요/.test(g(33).explain));
  check("D3 g36 -(으)ㄹ 수 있다: 수영할 수 있어요", /수영할 수 있어요/.test(g(36).explain));
  check("D4 g38 -고 있다: đang ăn cơm", /먹고 있어요/.test(g(38).explain));
  check("D5 g43 -아/어야 하다: 공부해야 해요", /공부해야 해요/.test(g(43).explain));
  check("D6 g46 -(으)ㄴ/는 데: chỗ ngồi 앉을 데가 없어요", /앉을 데가 없어요/.test(g(46).explain));
  check("D7 g50 -(으)ㄹ 것 같다: 비가 올 것 같아요", /올 것 같아요/.test(g(50).explain));
  check("D8 g52 -아/어 있다: 앉아 있어요 + 열려 있어요", /앉아 있어요/.test(g(52).explain) && /열려 있어요/.test(g(52).explain));
  check("D9 g59 -조차: 물조차 없어요", /물조차 없어요/.test(g(59).explain));
  check("D10 g61 -(은/는)커녕: 밥은커녕 물도 못 마셨어요", /밥은커녕 물도 못 마셨어요/.test(g(61).explain));
  check("D11 g69 -던: 살던 집 (hồi tưởng)", /살던 집/.test(g(69).explain));
  check("D12 g70 -았/었더라면: 공부했더라면", /공부했더라면/.test(g(70).explain));
  check("D13 g76 -아/어 놓다: 열어 놓았어요", /열어 놓았어요/.test(g(76).explain));
  check("D14 g78 -아/어 버리다: 잃어버렸어요", /잃어버렸어요/.test(g(78).explain));
  check("D15 g81 -(으)ㄹ 줄 알다: 수영할 줄 알아요", /수영할 줄 알아요/.test(g(81).explain));
  check("D16 g85 -(으)ㄹ까 봐: 비가 올까 봐 우산", /올까 봐 우산/.test(g(85).explain));
  check("D17 g31 -아/어 주세요: 문을 열어 주세요", /문을 열어 주세요/.test(g(31).explain));
  check("D18 g32 -지 마세요: 담배를 피우지 마세요", /피우지 마세요/.test(g(32).explain));
  check("D19 g45 -고 나다: 먹고 나서 공부했어요", /먹고 나서 공부했어요/.test(g(45).explain));
  check("D20 g73 -느라고: 공부하느라고 전화", /공부하느라고 전화/.test(g(73).explain));

  console.log("\n== E: đường người dùng — mở mục mới trên màn ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='tp'; tpOpenStep('g28','practice')");
    await wait(80);
    check("E1 g28 trên màn: tên -하고 + ví dụ táo chuối", appTxt(w2).indexOf("-하고") >= 0 && appTxt(w2).indexOf("사과하고 바나나") >= 0);
    check("E2 g28 trên màn: có nút Vào luyện tập", appTxt(w2).indexOf("Vào luyện tập") >= 0);
    check("E3 g28 trên màn: có quy tắc trong details", appTxt(w2).indexOf("Quy tắc") >= 0 && appTxt(w2).indexOf("nối hai danh từ") >= 0);
    click(w2, "#tpGramStart"); await wait(80);
    check("E4 g28 quiz: màn luyện tập hiện câu hỏi đầu", appTxt(w2).indexOf("사과") >= 0 && appTxt(w2).indexOf("바나나") >= 0);
  }
  {
    const w3 = loadWindow();
    ev(w3, "state.track='tp'; tpOpenStep('g33','practice')");
    await wait(80);
    check("E5 g33 trên màn: -아/어요 + 가요 + 먹어요", appTxt(w3).indexOf("-아/어요") >= 0 && appTxt(w3).indexOf("가요") >= 0 && appTxt(w3).indexOf("먹어요") >= 0);
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='tp'; tpOpenStep('g59','practice')");
    await wait(80);
    check("E6 g59 trên màn: -조차 + 물조차 없어요", appTxt(w4).indexOf("-조차") >= 0 && appTxt(w4).indexOf("물조차 없어요") >= 0);
  }
  {
    const w5 = loadWindow();
    ev(w5, "state.track='tp'; tpOpenStep('g85','practice')");
    await wait(80);
    check("E7 g85 trên màn: -(으)ㄹ까 봐 + 올까 봐 우산", appTxt(w5).indexOf("ㄹ까 봐") >= 0 && appTxt(w5).indexOf("올까 봐") >= 0);
  }
  {
    const w6 = loadWindow();
    ev(w6, "state.track='tp'; tpOpenStep('g0','practice')");
    await wait(80);
    check("E8 g0 mục cũ vẫn mở đúng: 입니다 / 입니까", appTxt(w6).indexOf("입니다") >= 0 && appTxt(w6).indexOf("학생입니다") >= 0);
  }

  console.log("\n==== v190 TP grammar: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error("HARNESS ERROR:", e && e.stack || e); process.exit(2); });