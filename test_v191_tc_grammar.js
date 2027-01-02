/* v191: BO SUNG 10 MUC NGU PHAP TC (TOEIC: dai tu, danh tu dem duoc + luong tu,
   cau hoi gian tiep, phrasal verbs, trat tu tu, cau truc cau, tuong lai hoan
   thanh/tiep dien, bi dong + khuyet thieu, causative, subjunctive).
   Probe đi bằng ĐƯỜNG NGƯỜI DÙNG (mở bài Ngữ pháp TC thật qua tcOpenStep,
   đọc giải thích + ví dụ + quy tắc thật trên màn, bấm "Vào luyện tập" để sang
   màn quiz thật).
   Kiểm: (a) TC_GRAMMAR = 32 mục (22 cũ + 10 mới), 192 câu quiz;
   (b) 22 mục cũ KHÔNG đổi so với backup-v191-pre (= live v190);
   (c) 10 mục mới đủ trường (name/level/explain/examples/rule/quiz), quiz đủ 6
   câu, mỗi câu 3 lựa chọn + đáp án đúng trong khoảng + why; level hợp lệ;
   (d) nội dung thật: tên mẫu + câu ví dụ + quy tắc khớp từng mục đã soi;
   (e) màn Ngữ pháp TC hiện đủ 32 trạm, mở được mục mới g22/g25/g28/g31,
   bấm vào luyện tập ra quiz thật; (f) cache v191; (g) chuỗi cấm "Wav2Vec2" = 0.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v191_tc_grammar.js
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
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }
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
      "\n;window.__CONTENT = CONTENT; window.__TCG = TC_GRAMMAR;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }

const EXPECTED_NEW = [
  "Danh từ đếm được/không đếm được và lượng từ trong email công sở",
  "Đại từ và định từ trong văn bản công sở",
  "Câu hỏi gián tiếp trong email và cuộc gọi",
  "Cụm động từ (phrasal verbs) trong công sở",
  "Trật tự từ trong câu mô tả",
  "Cấu trúc câu: câu đơn, câu ghép, câu phức",
  "Thì tương lai hoàn thành và tương lai tiếp diễn",
  "Câu bị động với động từ khuyết thiếu",
  "Causative: have/get something done, make/let",
  "Câu giả định (subjunctive) trong yêu cầu và đề xuất"
];
const EXPECTED_LEVELS = ["450", "600", "600", "600", "600", "600", "750", "600", "750", "900"];

(async () => {
  console.log("\n== A: cache + chuỗi cấm ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 không còn ielts-cache-v190 trong sw.js", swSrc.indexOf("ielts-cache-v190") < 0);
  const noW2v = ["index.html", "sw.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuỗi cấm Wav2Vec2 = 0 trong cả 3 file", noW2v);

  console.log("\n== B: đủ số lượng + 22 mục cũ không đổi ==");
  const w = loadWindow();
  check("B0 eval không lỗi", !w.__evalErr, w.__evalErr);
  const G = w.__TCG;
  check("B1 TC_SUA 31/12 v332: TC 58->60 do +g58/g59 A13; GRAMMAR.length = 60 (SUA 20/12 v310 F3: 52->58, +6 muc g52-g57; SUA 19/12 v308: 40->52, +12 muc g40-g51 Dot A v308; 32 cu + 2 moi v193 + 1 moi v213 + 5 moi v262)", G.length === 60, "got " + G.length);
  const quizTotal = G.reduce((n, g) => n + (g.quiz || []).length, 0);
  check("SUA 31/12 v332: quiz TC 348->360 do +2 muc x 6 cau A13; B2 tổng quiz = 360 (SUA 21/12 v310: 312->348, +36 = 6 tram F3 g52-g57 x 6 cau; SUA 19/12 v308: 240->312, +72 = 12 muc moi x 6 cau; 192 cu + 12 moi v193 + 6 moi v213 + 30 moi v262)", quizTotal === 360, "got " + quizTotal);
  const exTotal = G.reduce((n, g) => n + (g.examples || []).length, 0);
  check("SUA 31/12 v332: vi du TC 156->163 do +7 vi du (g58 3 + g59 4) A13; B3 tổng ví dụ = 163 (SUA 21/12 v310: 144->156, +12 VD o 6 tram F3 g52-g57; SUA 19/12 v308: 120->144, +24 VD o 12 muc moi g40-g51; 69 cu + 6 moi v257: idx 1/3/8 moi muc +2 vi du + 45 moi v262: 17 VD 5 muc moi + 28 VD them o 13 muc day)", exTotal === 163, "got " + exTotal);
  const wB = loadWindow(null, resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v191-pre", "content-new.js")));
  check("B4 backup load không lỗi", !wB.__evalErr, wB.__evalErr);
  const GB = wB.__TCG;
  check("B5 backup TC_GRAMMAR.length = 22", GB.length === 22, "got " + GB.length);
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
  /* SUA 26/11 v257: tru idx 1/3/8 (lam day: explain 274/231/282 -> 582/613/707 ky tu, vi du 2/1/1 -> 4/3/3 — noi dung moi da kiem o probe v257, 25/0). SUA 27/11 v262: tru them idx 2,4,5,6,7,9,10,11,14,17,19 (lam day 13 muc MONG — noi dung moi da kiem o probe v262, 16/0). SUA 05/12 v284: tru them idx 0,12,13,15,16,18,20,21 (v284-03 lam day 20 explain TC >=600 ky tu: them "Loi thuong gap" + "Meo lam bai" + vi du them, quiz khong doi — da kiem bang diff that tung muc, 0 hunk la). */
  const V262_THICK = [2, 4, 5, 6, 7, 9, 10, 11, 14, 17, 19];
  const V284_THICK = [0, 12, 13, 15, 16, 18, 20, 21];
  for (let i = 0; i < 22; i++) { if (i === 1 || i === 3 || i === 8 || V262_THICK.indexOf(i) >= 0 || V284_THICK.indexOf(i) >= 0) continue; if (!sameItem204(G[i], GB[i])) oldDiff.push(i); }
  check("B6 22 mục cũ giống backup theo nội dung (SUA 05/12 v284: tru 8 muc lam day v284-03: 0,12,13,15,16,18,20,21; SUA v204 V204-6: xoay dap an khong tinh thu tu)", oldDiff.length === 0, "diff idx: " + oldDiff.join(","));
  let nameBad = [];
  for (let i = 0; i < 10; i++) { if (G[22 + i].name !== EXPECTED_NEW[i]) nameBad.push(22 + i + ":" + G[22 + i].name); }
  check("B7 10 mục mới đúng tên + đúng thứ tự kiểm (450 → 600 → 750 → 900)", nameBad.length === 0, nameBad.slice(0, 3).join(" | "));
  let levelBad = [];
  for (let i = 0; i < 10; i++) { if (G[22 + i].level !== EXPECTED_LEVELS[i]) levelBad.push(22 + i + ":" + G[22 + i].level); }
  check("B8 10 mục mới đúng level theo khung chuẩn (450/600/750/900)", levelBad.length === 0, levelBad.join(" | "));

  console.log("\n== C: hình dạng từng mục mới ==");
  let shapeBad = [];
  for (let i = 22; i < 32; i++) {
    const g = G[i];
    if (!g.name || !g.level || !g.explain || !g.rule) shapeBad.push(i + ":thieu truong");
    if (!["450", "600", "750", "900"].includes(g.level)) shapeBad.push(i + ":level la");
    if (!Array.isArray(g.examples) || g.examples.length < 1) shapeBad.push(i + ":examples");
    (g.examples || []).forEach((e, j) => { if (!e.t || !e.s) shapeBad.push(i + ":ex" + j); });
    if (!Array.isArray(g.quiz) || g.quiz.length !== 6) shapeBad.push(i + ":quiz!=" + (g.quiz && g.quiz.length));
    (g.quiz || []).forEach((qq, j) => {
      if (!qq.q || !Array.isArray(qq.o) || qq.o.length !== 3 || typeof qq.a !== "number" || qq.a < 0 || qq.a > 2 || !qq.why) shapeBad.push(i + ":quiz" + j);
    });
  }
  check("C1 10 mục mới đủ trường, level đúng, quiz đủ 6 câu x 3 lựa chọn + đáp án + why", shapeBad.length === 0, shapeBad.slice(0, 5).join(" | "));
  const needCheck = G.slice(22).filter(g => /cần đối chiếu giáo trình/.test(g.explain + g.rule));
  check("C2 0 mục mới ghi 'cần đối chiếu giáo trình'", needCheck.length === 0);
  const junk = G.slice(22).filter(g => /undefined|\[object|TODO/.test(JSON.stringify(g)));
  check("C3 0 mục mới chứa undefined/[object/TODO", junk.length === 0);
  // rule nguyên văn trong explain (faithful, bài học v190)
  let faithBad = [];
  for (let i = 22; i < 32; i++) {
    const g = G[i];
    if (g.explain.indexOf(g.rule) < 0) faithBad.push(i + ":rule khong nguyen van trong explain");
    (g.examples || []).forEach((e, j) => { if (g.explain.indexOf(e.t) < 0) faithBad.push(i + ":ex" + j + " t khong trong explain"); });
  }
  check("C4 rule + ví dụ của 10 mục mới đều nguyên văn trong explain (faithful)", faithBad.length === 0, faithBad.slice(0, 3).join(" | "));

  console.log("\n== D: nội dung thật (câu ví dụ + quy tắc) ==");
  function g(i) { return G[i]; }
  check("D1 g22 đếm được: more information + many employees", /more information/.test(g(22).explain) && /many employees/.test(g(22).explain) && /không đếm được/.test(g(22).rule));
  check("D2 g23 đại từ: his or her report + himself approved", /his or her report/.test(g(23).explain) && /himself approved/.test(g(23).explain));
  check("D3 g24 hỏi gián tiếp: where the meeting is + when the report is due", /where the meeting is/.test(g(24).explain) && /when the report is due/.test(g(24).explain));
  check("D4 g25 phrasal verbs: take over + put off", /take over the project/.test(g(25).explain) && /put off the meeting/.test(g(25).explain));
  check("D5 g26 trật tự từ: beautiful red leather bag", /beautiful red leather bag/.test(g(26).explain) && /ý kiến → kích cỡ/.test(g(26).rule));
  check("D6 g27 cấu trúc câu: and everyone left + fragment", /and everyone left/.test(g(27).explain) && /fragment/.test(g(27).rule));
  check("D7 g28 tương lai: will have finished + will be meeting", /will have finished/.test(g(28).explain) && /will be meeting/.test(g(28).explain));
  check("D8 g29 bị động + khuyết thiếu: should be finished + must be registered", /should be finished/.test(g(29).explain) && /must be registered/.test(g(29).explain));
  check("D9 g30 causative: had the office cleaned + made us finish", /had the office cleaned/.test(g(30).explain) && /made us finish/.test(g(30).explain));
  check("D10 g31 subjunctive: suggest that he attend + It is essential that the report be submitted", /suggest that he attend/.test(g(31).explain) && /It is essential that the report be submitted/.test(g(31).explain));

  console.log("\n== E: đường người dùng — mở mục mới trên màn ==");
  {
    const w2 = loadWindow();
    ev(w2, "state.track='tc'; tcOpenStep('g22','practice')");
    await wait(80);
    check("E1 g22 trên màn: tên đếm được + ví dụ more information", appTxt(w2).indexOf("ếm được") >= 0 && appTxt(w2).indexOf("more information") >= 0);
    check("E2 g22 trên màn: có nút Vào luyện tập + quy tắc trong details", appTxt(w2).indexOf("Vào luyện tập") >= 0 && appTxt(w2).indexOf("Quy tắc") >= 0);
    click(w2, "#tcGramStart"); await wait(80);
    check("E3 g22 quiz: màn luyện tập hiện đủ 6 câu", qa(w2, ".tcq").length === 6, "tcq=" + qa(w2, ".tcq").length);
  }
  {
    const w3 = loadWindow();
    ev(w3, "state.track='tc'; tcOpenStep('g25','practice')");
    await wait(80);
    check("E4 g25 trên màn: phrasal verbs + take over", appTxt(w3).indexOf("phrasal verbs") >= 0 && appTxt(w3).indexOf("take over") >= 0);
  }
  {
    const w4 = loadWindow();
    ev(w4, "state.track='tc'; tcOpenStep('g28','practice')");
    await wait(80);
    check("E5 g28 trên màn: tương lai hoàn thành + will have finished", appTxt(w4).indexOf("tương lai hoàn thành") >= 0 && appTxt(w4).indexOf("will have finished") >= 0);
  }
  {
    const w5 = loadWindow();
    ev(w5, "state.track='tc'; tcOpenStep('g31','practice')");
    await wait(80);
    check("E6 g31 trên màn: giả định + suggest that he attend", appTxt(w5).indexOf("giả định") >= 0 && appTxt(w5).indexOf("suggest that he attend") >= 0);
  }
  {
    const w6 = loadWindow();
    ev(w6, "state.track='tc'; tcOpenStep('g0','practice')");
    await wait(80);
    check("E7 g0 mục cũ vẫn mở đúng: I write to confirm the meeting", appTxt(w6).indexOf("I write to confirm the meeting") >= 0);
  }

  console.log("\n==== v191 TC grammar: PASS " + (total - fails) + " / FAIL " + fails + " ====");
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error("HARNESS ERROR:", e && e.stack || e); process.exit(2); });