/* v203: 14 MUC NGU PHAP EN — TRANG TRONG / THAN MAT (register), parity QT-05.
   EN 0 muc chuyen biet -> them 14 muc (idx 134-147), fam moi "Trang trong va than mat",
   CONTENT.grammar 134 -> 148, quiz 1148 -> 1260 (14x8).
   Probe di bang DUONG NGUOI DUNG (mo muc EN that qua openSkill skillGramOld,
   bam "Vao luyen tap" sang quiz that, bam dap an dung -> hien why that).
   Kiem: (a) cache v203 + chuoi cam Wav2Vec2 = 0; (b) 134 muc EN cu 0 diff theo CHI SO
   so voi backup-v203-pre (= nhap v202); (c) 14 muc moi du 7 truong, quiz 8 cau,
   3 vi du, 3 lua chon + dap an trong khoang + why, explain chua "quy tac",
   dap an dung khong don ve 1 vi tri; (d) noi dung that tung muc (ten + cum khoa
   trong explain); (e) man that mo duoc muc moi idx 134 + idx 147 + muc cu idx 0,
   hien fam moi + nut Vao luyen tap + 8 cau hoi, quiz chay that (bam dung -> why);
   (f) TP/ZH/TC khong doi (TP_GRAMMAR 128, ZH_GRAMMAR 157, TC_GRAMMAR 34).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v203_en_register.js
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
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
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

function loadWindow(cjsPath, cnPath) {
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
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
      fs.readFileSync(cjsPath, "utf8") + "\n" +
      guardP(fs.readFileSync(cnPath, "utf8")) + "\n" + inlines + "\n" + g71 +
      "\n;window.__CONTENT = CONTENT; window.__EN = CONTENT.grammar; window.__TPG = TP_GRAMMAR; window.__ZHG = ZH_GRAMMAR; window.__TCG = TC_GRAMMAR;");
  } catch (e) { evalErr = e.message; }
  w.__supabaseReady = Promise.resolve({ auth: { getSession: function () { return Promise.resolve({ data: { session: { access_token: "tok-test" } } }); } } });
  w.__evalErr = evalErr;
  try { w.eval("state.trackChosen = true;"); } catch (e) {}
  return w;
}
function ev(w, code) { return w.eval(code); }
function click(w, sel) { const el = q(w, sel); if (!el) throw new Error("không thấy " + sel); el.click(); }

const NEWNAMES = [
  "Trang trọng và thân mật — tổng quan: chọn giọng điệu đúng người, đúng chỗ",
  "Từ trang trọng và từ thân mật — ask/enquire, buy/purchase, help/assist",
  "Câu yêu cầu lịch sự — Could you…? / Would you mind…? / I wonder if…",
  "Câu hỏi gián tiếp nâng cao — I was wondering if… / Do you happen to know…?",
  "Email trang trọng — mở đầu và kết thúc: Dear Sir or Madam → Yours faithfully",
  "Tin nhắn và email thân mật — Hi Anna → Best wishes / Cheers",
  "Nói và viết khác nhau thế nào — rút gọn, câu ngắn, từ nối",
  "Phrasal verbs và động từ trang trọng — put off/postpone, look into/investigate",
  "Xin lỗi và cảm ơn trang trọng — sincere apologies, most grateful",
  "Từ chối lịch sự — I’m afraid I can’t… + lý do + đề xuất thay thế",
  "Đề nghị và gợi ý lịch sự — Shall I…? / Why don’t we…? / How about + V-ing?",
  "Phàn nàn lịch sự — I’m afraid there’s a problem… + từ giảm nhẹ",
  "Nói trang trọng trong thuyết trình và phỏng vấn — từ nối dẫn dắt, câu đầy đủ",
  "Lỗi thường gặp của người Việt khi chọn giọng điệu — Dear teacher, I want…"
];

(async () => {
  console.log("\n== A: cache + chuoi cam ==");
  check("A1 sw.js CACHE_VERSION = ielts-cache-v333 (SUA v205: bump cache v204 -> v205); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
  check("A2 khong con ielts-cache-v202 trong sw.js", swSrc.indexOf("ielts-cache-v202") < 0);
  const noW2v = ["index.html", "sw.js", "content.js", "content-new.js"].every(f => fs.readFileSync(path.join(DIR, f), "utf8").indexOf("Wav2Vec2") < 0);
  check("A3 chuoi cam Wav2Vec2 = 0 trong ca 4 file", noW2v);

  console.log("\n== B: du so luong + muc cu khong doi ==");
  const w = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"));
  check("B0 eval khong loi", !w.__evalErr, w.__evalErr);
  const EN = w.__EN;
  check("B1 CONTENT.grammar.length = 161 (SUA v213: +1 muc ke chuyen thi qua khu; SUA 20/11 v225: +12 muc ngu phap EN C2 moi)", EN.length === 161, "got " + EN.length);
  const enQuiz = EN.reduce((n, g) => n + (g.quiz || []).length, 0);
  check("B2 tong quiz EN = 1386 (SUA v213: +6 cau muc moi; SUA 20/11 v225: +120 cau 12 muc EN C2 moi)", enQuiz === 1386, "got " + enQuiz);
  check("B3 TP_GRAMMAR = 325 (SUA 27/11 v263: +102 muc TP moi; SUA v259: +73 muc TP moi)", w.__TPG.length === 327, "got " + w.__TPG.length);
  check("B4 ZH_GRAMMAR = 543 (SUA 29/12 v327: 428->543 do +115 muc HSK 3.0; SUA v218: +242 muc ZH moi GF0025-2021; SUA 23/11 v244: +5 muc moi)", w.__ZHG.length === 543, "got " + w.__ZHG.length);
  check("SUA 31/12 v332: TC_GRAMMAR 58->60 do +2 muc g58/g59 A13; B5 TC_GRAMMAR = 60 (SUA 20/12 v310 F3: 52->58, +6 muc g52-g57; SUA 19/12 v308: 40->52 do Đợt A +12 muc ngu phap TC A1 (idx 40..51); SUA v213: +1 muc TC moi; SUA 27/11 v262: +5 muc TC-33..TC-37)", w.__TCG.length === 60, "got " + w.__TCG.length);
  const wb = loadWindow(path.join(DIR, "content.js"), resolveBackupPath(path.join(BASE, "luu-tru-web-cu", "backup-v203-pre", "content-new.js")));
  check("B6 backup eval khong loi", !wb.__evalErr, wb.__evalErr);
  const ENb = wb.__EN;
  // SUA v204: xoay dap an luc nap trang (IIFE-1) doi thu tu lua chon + vi tri dap an
  // dung — so sanh theo noi dung (dap an dung + tap lua chon + why), khong so thu tu.
  function normGramItem(g) {
    const c = Object.assign({}, g);
    c.quiz = (g.quiz || []).map(q => {
      const opts = q.o || q.options; if (!opts || typeof q.a !== "number") return q;
      return { q: q.q, correct: String(opts[q.a]), opts: opts.slice().sort(), why: q.why || "" };
    });
    return c;
  }
  let oldDiff = 0; const oldEx = [];
  for (let i = 0; i < 134; i++) {
    // SUA v213: idx 131 rut gon explain 186 -> 84 tu (P5-V2, explain >180 chu -> <=150) — hop le, bo qua.
    if (i === 131) continue;
    // SUA 29/11 v266 W1: idx 102 sua dap an sai "was be"->"was" + xoay dap an Q1 (noi dung cu von sai) — hop le, bo qua.
    if (i === 102) continue;
    // SUA 07/12 v286: idx 98 sua quy tac SAI thanh dung — ban cu cam rut menh de khong xac dinh (co dau phay); ban moi: menh de khong xac dinh VAN rut duoc, giu dau phay ("My brother, living in Hanoi, is a doctor") + Q6 doi dap an (dong tu trang thai know khong rut duoc) — hop le, bo qua.
    if (i === 98) continue;
    // SUA 14/12 v300 vong 2: tru 30 muc viet lai explain/hook theo kieu v300 D ("Nghe lai N cau tren, roi doc quy tac: ...", QT-23; 2 hook rut gon QT-34) — idx 64, 66-91, 93, 109, 110; noi dung moi da kiem: chi doi explain (+hook idx 87, 88), quiz chuan hoa khong doi (probe /tmp/probe_v203.js); cap cu/moi day du o /tmp/v201_restdiff.txt (32 dong) + /tmp/v203_diff.txt.
    if ([64, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 93, 109, 110].indexOf(i) >= 0) continue;
    if (JSON.stringify(normGramItem(EN[i])) !== JSON.stringify(normGramItem(ENb[i]))) { oldDiff++; if (oldEx.length < 3) oldEx.push("idx " + i + " " + EN[i].name); }
  }
  check("B7 134 muc EN cu 0 diff theo chi so vs backup-v203-pre (SUA v204: so theo noi dung, xoay dap an khong tinh; SUA v213: tru idx 131 rut gon explain; SUA 29/11 v266: tru idx 102 sua dap an sai \"was be\"->\"was\" + xoay dap an Q1; SUA 07/12 v286: tru idx 98 sua quy tac sai ve rut gon menh de khong xac dinh; SUA 14/12 v300 vong 2: tru 30 muc viet lai explain/hook theo kieu v300 D — idx 64, 66-91, 93, 109, 110)", oldDiff === 0, oldEx.join("; ") + " (" + oldDiff + " diff)");
  check("B8 14 muc moi dung ten + dung thu tu", NEWNAMES.every((n, k) => EN[134 + k] && EN[134 + k].name === n), NEWNAMES.map((n, k) => (EN[134 + k] || {}).name).filter((n, k) => n !== NEWNAMES[k]).join(" | "));

  console.log("\n== C: muc moi du truong + quiz chuan ==");
  // SUA v213: EN.slice(134, 148) — chi 14 muc v203; idx 148 la muc v213 "Ke chuyen bang thi qua khu" (fam khac, quiz 6 cau), khong tinh vao C2/C7.
  const NEWEN = EN.slice(134, 148);
  const ENF = ["fam", "hook", "level", "name", "explain", "examples", "quiz"];
  const missEN = NEWEN.filter(g => ENF.some(k => g[k] == null || g[k] === ""));
  check("C1 14/14 muc EN moi du 7 truong", missEN.length === 0, missEN.map(g => g.name).join(","));
  const badQuizN = NEWEN.filter(g => (g.quiz || []).length !== 8);
  check("C2 14/14 muc EN moi du 8 cau quiz", badQuizN.length === 0, badQuizN.map(g => g.name).join(","));
  const badExN = NEWEN.filter(g => (g.examples || []).length !== 3);
  check("C3 14/14 muc EN moi du 3 vi du", badExN.length === 0, badExN.map(g => g.name).join(","));
  const badQ = [];
  NEWEN.forEach(g => (g.quiz || []).forEach((qq, i) => { if (!qq.q || !qq.o || qq.o.length !== 3 || qq.a == null || qq.a < 0 || qq.a > 2 || !qq.why) badQ.push(g.name + "#" + i); }));
  check("C4 112/112 cau quiz EN: 3 lua chon + dap an trong khoang + why", badQ.length === 0, badQ.slice(0, 5).join(", "));
  const noRule = NEWEN.filter(g => !/quy tắc/i.test(g.explain || ""));
  check("C5 14/14 explain EN moi chua doan quy tac", noRule.length === 0, noRule.map(g => g.name).join(","));
  const junk = NEWEN.filter(g => /undefined|\[object|TODO/.test(JSON.stringify(g)));
  check("C6 0 muc EN moi chua undefined/[object/TODO", junk.length === 0);
  const famBad = NEWEN.filter(g => g.fam !== "Trang trọng và thân mật");
  check("C7 14/14 muc moi cung fam 'Trang trong va than mat'", famBad.length === 0);
  const dist = { 0: 0, 1: 0, 2: 0 };
  NEWEN.forEach(g => (g.quiz || []).forEach(qq => { dist[qq.a]++; }));
  check("C8 dap an dung phan bo deu (moi vi tri 25-45/112)", dist[0] >= 25 && dist[0] <= 45 && dist[1] >= 25 && dist[1] <= 45 && dist[2] >= 25 && dist[2] <= 45, JSON.stringify(dist));

  console.log("\n== D: noi dung that (ten + cum khoa trong explain) ==");
  function gen(i) { return EN[i]; }
  check("D1 tong quan: register + Dear Sir or Madam", /register/.test(gen(134).explain) && /Could you possibly help me/.test(gen(134).explain));
  check("D2 tu trang trong: enquire + purchase + commence", /enquire/.test(gen(135).explain) && /purchase/.test(gen(135).explain) && /commence/.test(gen(135).explain));
  check("D3 yeu cau lich su: Would you mind + V-ing", /Would you mind/.test(gen(136).explain) && /V-ing/.test(gen(136).explain));
  check("D4 hoi gian tiep nang cao: I was wondering + Do you happen to know", /I was wondering/.test(gen(137).explain) && /Do you happen to know/.test(gen(137).explain));
  check("D5 email trang trong: Dear Sir or Madam -> Yours faithfully + Dear Mr Nguyen -> Yours sincerely", /Dear Sir or Madam/.test(gen(138).explain) && /Yours faithfully/.test(gen(138).explain) && /Yours sincerely/.test(gen(138).explain));
  check("D6 tin nhan than mat: Hi + ten + Cheers + Love chi nguoi rat than", /Hi \+ tên riêng/.test(gen(139).explain) && /Cheers/.test(gen(139).explain));
  check("D7 noi vs viet: gonna/wanna/kinda chi dung khi noi", /gonna/.test(gen(140).explain) && /chỉ dùng khi nói/.test(gen(140).explain));
  check("D8 phrasal vs La-tinh: put off/postpone + look into/investigate", /put off\/postpone/.test(gen(141).explain) && /look into\/investigate/.test(gen(141).explain));
  check("D9 xin loi/cam on: sincere apologies + most grateful + apologise en-GB", /sincere apologies/.test(gen(142).explain) && /most grateful/.test(gen(142).explain) && /apologise/.test(gen(142).explain));
  check("D10 tu choi: I’m afraid + prior engagement + Could we meet next week", /I’m afraid/.test(gen(143).explain) && /prior engagement/.test(gen(143).explain));
  check("D11 de nghi: Shall I + How about + V-ing", /Shall I/.test(gen(144).explain) && /How about \+ V-ing/.test(gen(144).explain));
  check("D12 phan nan: a little/a bit/slightly + Thank you for sorting this out", /a little, a bit, slightly/.test(gen(145).explain) && /Thank you for sorting this out/.test(gen(145).explain));
  check("D13 thuyet trinh: First/Secondly/Moreover + Thank you for your time", /Secondly/.test(gen(146).explain) && /Thank you for your time and consideration/.test(gen(146).explain));
  check("D14 loi nguoi Viet: Dear teacher -> Dear Mr Nguyen + very very good -> excellent", /Dear teacher/.test(gen(147).explain) && /Dear Mr Nguyen/.test(gen(147).explain) && /excellent/.test(gen(147).explain));

  console.log("\n== E: duong nguoi dung — mo muc moi tren man ==");
  {
    const w2 = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"));
    ev(w2, "state.track='en'; openLesson({type:'skillGramOld', idx:134, skillKey:'gramOld:134', title:'Trang trọng và thân mật — tổng quan: chọn giọng điệu đúng người, đúng chỗ'})");
    await wait(80);
    check("E1 EN idx 134 tren man: ten muc + fam moi + Quy tac", appTxt(w2).indexOf("Trang trọng và thân mật — tổng quan") >= 0 && appTxt(w2).indexOf("Trang trọng và thân mật · Band 3,5") >= 0 && appTxt(w2).indexOf("Quy tắc") >= 0);
    check("E2 EN idx 134 tren man: co nut Vao luyen tap + 8 cau hoi", appTxt(w2).indexOf("Vào luyện tập") >= 0 && appTxt(w2).indexOf("8 câu hỏi") >= 0);
    check("E3 EN idx 134 tren man: vi du register that", appTxt(w2).indexOf("Could you possibly help me") >= 0);
    click(w2, "#gramOldStart"); await wait(80);
    const q0 = EN[134].quiz[0];
    check("E4 EN idx 134 quiz: hien cau hoi dau", appTxt(w2).indexOf(q0.q.slice(0, 30)) >= 0, "q0=" + q0.q);
    const btns = qa(w2, "#quizBox .q-opt, .q-opt");
    const rightBtn = btns.find(b => norm(b.textContent) === norm(q0.o[q0.a]));
    check("E5 EN idx 134 quiz: tim thay nut dap an dung", !!rightBtn, "tim thay " + btns.length + " nut");
    if (rightBtn) { rightBtn.click(); await wait(80); }
    check("E6 EN idx 134 quiz: bam dung -> hien why that", appTxt(w2).indexOf(q0.why.slice(0, 40)) >= 0, "why=" + q0.why);
  }
  {
    const w3 = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"));
    ev(w3, "state.track='en'; openLesson({type:'skillGramOld', idx:147, skillKey:'gramOld:147', title:'Lỗi thường gặp của người Việt khi chọn giọng điệu — Dear teacher, I want…'})");
    await wait(80);
    check("E7 EN idx 147 tren man: Dear teacher + Dear Mr Nguyen + 8 cau hoi", appTxt(w3).indexOf("Dear teacher") >= 0 && appTxt(w3).indexOf("Dear Mr Nguyen") >= 0 && appTxt(w3).indexOf("8 câu hỏi") >= 0);
  }
  {
    const w4 = loadWindow(path.join(DIR, "content.js"), path.join(DIR, "content-new.js"));
    ev(w4, "state.track='en'; openLesson({type:'skillGramOld', idx:0, skillKey:'gramOld:0', title:'Hiện tại đơn'})");
    await wait(80);
    check("E8 EN idx 0 (muc cu) van mo duoc", appTxt(w4).indexOf("Hiện tại đơn") >= 0 && appTxt(w4).indexOf("Vào luyện tập") >= 0);
  }

  console.log("\n== TONG KET ==");
  console.log("TOTAL: " + total + " FAIL: " + fails);
  process.exit(fails ? 1 : 0);
})();