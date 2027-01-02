/* Probe v116 — Giải Đố (thay Đấu Bài, Bùi 16:50 08/11):
   (a) Tĩnh: g71_giai_do.js tồn tại; g71_dau_bai.js + test_card_battle_v85.js
       đã gỡ; index.html + sw.js + mọi g71_*.js KHÔNG còn g71_dau_bai.js /
       dauBai / G71DauBai; "Đấu Bài" trong index.html chỉ còn 2 lần ở dòng
       lịch sử v85/v116; sw.js CACHE_VERSION v116 + precache g71_giai_do.js.
   (b) LOGIC thuần: đúng +10, combo 3 trở lên +15, sai mất 1 tim, hết tim
       thua, thắng sau 10 câu đúng, next() chặn khi chưa trả lời/khi over;
       ZH gõ pinyin không dấu khớp đáp án có dấu.
   (c) DOM EN: bấm thẻ hub → #gdCard hiện, câu hỏi từ kho thật; gõ đúng
       +10/combo 1 + tự sang câu sau; gõ sai mất tim + hiện đáp án đúng.
   (d) DOM thua + chơi lại: 3 câu sai → màn "Hết tim rồi!" + nút Chơi lại;
       bấm chơi lại → trận mới.
   (e) DOM thắng: 10 câu đúng → màn "🎉 Thắng rồi!" + XP +10.
   (f) TP chip: bấm các âm tiết Hangul đúng thứ tự → ghép đúng → +10.
   (g) Guard state cũ: seed dauBai + gold 50 + xp 100 → không lỗi, vàng/XP
       nguyên sau khi mở hub + chơi 1 câu đúng.
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v116_giai_do.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fail++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.prototype.slice.call(w.document.querySelectorAll(sel)); }

/* ---- (a) tĩnh ---- */
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
check("file g71_giai_do.js tồn tại", fs.existsSync(DIR + "/g71_giai_do.js"));
check("file g71_dau_bai.js ĐÃ GỠ", !fs.existsSync(DIR + "/g71_dau_bai.js"));
check("probe test_card_battle_v85.js ĐÃ GỠ", !fs.existsSync(DIR + "/test_card_battle_v85.js"));
check("sw.js CACHE_VERSION = ielts-cache-v333; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf('"ielts-cache-v359"') >= 0);
check("sw.js precache g71_giai_do.js", swSrc.indexOf("g71_giai_do.js") >= 0);
check("sw.js KHÔNG còn g71_dau_bai.js", swSrc.indexOf("g71_dau_bai.js") < 0);
check("index.html nạp g71_giai_do.js", htmlSrc.indexOf("g71_giai_do.js") >= 0);
check("index.html KHÔNG còn g71_dau_bai.js", htmlSrc.indexOf("g71_dau_bai.js") < 0);
check('index.html KHÔNG còn key "daubai" / G71DauBai',
  htmlSrc.indexOf('"daubai"') < 0 && htmlSrc.indexOf("G71DauBai") < 0 && htmlSrc.indexOf("dauBai") < 0);
check('"Đấu Bài" trong index.html chỉ còn 2 lần (dòng lịch sử v85/v116)',
  (htmlSrc.split("Đấu Bài").length - 1) === 2, "n=" + (htmlSrc.split("Đấu Bài").length - 1));
fs.readdirSync(DIR).filter(function (f) { return /^g71_.*\.js$/.test(f); }).forEach(function (f) {
  const s = fs.readFileSync(DIR + "/" + f, "utf8");
  check("g71 " + f + " KHÔNG còn dauBai/G71DauBai/g71_dau_bai",
    s.indexOf("dauBai") < 0 && s.indexOf("G71DauBai") < 0 && s.indexOf("g71_dau_bai") < 0);
});

/* ---- harness jsdom (theo mẫu S12/v115) ---- */
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function makeStubCtx() {
  const calls = [];
  const props = { fillStyle: "", strokeStyle: "", globalAlpha: 1, lineWidth: 1,
    font: "", textAlign: "left", lineCap: "butt", lineJoin: "miter" };
  function fontSize() {
    const m = /(\d+(?:\.\d+)?)px/.exec(props.font || "");
    return m ? parseFloat(m[1]) : 10;
  }
  function grad() { return { stops: [], addColorStop: function (o, c) { this.stops.push([o, c]); } }; }
  const ctx = new Proxy({}, {
    get: function (t, p) {
      if (p === "calls") return calls;
      if (typeof p === "string" && Object.prototype.hasOwnProperty.call(props, p)) return props[p];
      if (p === "measureText") return function (s) { return { width: String(s).length * fontSize() * 0.5 }; };
      if (p === "createLinearGradient" || p === "createRadialGradient") return grad;
      if (p === "drawImage") return function (img, x, y, w, h) {
        calls.push({ op: "drawImage", src: img && img.src || "", x: x, y: y, w: w, h: h });
      };
      if (p === "fillText") return function (text, x, y) { calls.push({ op: "fillText", text: String(text), x: x, y: y }); };
      if (p === "strokeText") return function (text, x, y) { calls.push({ op: "strokeText", text: String(text), x: x, y: y }); };
      if (typeof p === "string") return function () {};
      return undefined;
    },
    set: function (t, p, v) { props[p] = v; return true; }
  });
  return ctx;
}
function makeDom(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  const stub = makeStubCtx();
  w.HTMLCanvasElement.prototype.getContext = function (kind) { return kind === "2d" ? stub : null; };
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(seed || { xp: 0, track: "en", trackChosen: true }));
  let evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
  catch (e) { evalErr = e.message; }
  return { dom: dom, w: w, evalErr: evalErr, stub: stub };
}

(async function () {
  /* ---- (b) LOGIC thuần ---- */
  const d = makeDom({ xp: 0, track: "en", trackChosen: true });
  check("app + g71 nạp được (eval sạch)", !d.evalErr, d.evalErr);
  const L = d.w.G71GiaiDo.logic;
  function fakeQs(n) {
    const a = [];
    for (let i = 0; i < n; i++) a.push({ w: "w" + i, answer: "word" + i, display: "word" + i, vi: "nghĩa " + i, kind: "mean" });
    return a;
  }
  if (!d.evalErr) {
    const st = L.createState(fakeQs(10));
    check("logic: khởi tạo 3 tim, 0 điểm, 10 câu, phase ask",
      st.hearts === 3 && st.score === 0 && st.qs.length === 10 && st.phase === "ask");
    check("logic: next() chặn khi chưa trả lời (phase ask)", L.next(st) === false);
    const r0 = L.submit(st, "word0", "en");
    check("logic: đúng +10, combo 1", r0.correct && st.score === 10 && st.combo === 1);
    L.next(st);
    L.submit(st, "word1", "en"); L.next(st);
    L.submit(st, "word2", "en");
    check("logic: combo 3 → câu thứ 3 +15 (tổng 35)", st.score === 35 && st.bestCombo === 3, "score=" + st.score);
    L.next(st);
    const rw = L.submit(st, "sai", "en");
    check("logic: sai mất 1 tim, combo reset", !rw.correct && st.hearts === 2 && st.combo === 0);
    check("logic: sai lưu từ vào missed (vào Sổ lỗi sai)", st.missed.length === 1 && st.missed[0] === "w3");
    L.next(st);
    L.submit(st, "sai", "en"); L.next(st);
    L.submit(st, "sai", "en");
    check("logic: hết 3 tim → thua (over=lose)", st.over === "lose" && st.hearts === 0);
    check("logic: next() chặn khi trận đã kết thúc", L.next(st) === false);
    const st2 = L.createState(fakeQs(10));
    for (let i = 0; i < 10; i++) { L.submit(st2, "word" + i, "en"); if (i < 9) L.next(st2); }
    check("logic: 10 câu đúng → 140 điểm (10+10+15×8)", st2.score === 140, "score=" + st2.score);
    L.next(st2);
    check("logic: hết 10 câu còn tim → thắng (over=win)", st2.over === "win");
    const stZh = L.createState([{ w: "女", answer: "nǚ", display: "女 (nǚ)", vi: "nữ", kind: "mean" }]);
    check("logic ZH: gõ pinyin không dấu 'nv' KHÔNG khớp đáp án có dấu 'nǚ' (SUA 28/11 v266 Z2: sai thanh = sai)", L.submit(stZh, "nv", "zh").correct === false);
    const stZh3 = L.createState([{ w: "女", answer: "nǚ", display: "女 (nǚ)", vi: "nữ", kind: "mean" }]);
    check("logic ZH: gõ pinyin kèm số thanh 'nv3' khớp đáp án có dấu 'nǚ'", L.submit(stZh3, "nv3", "zh").correct);
    const stZh2 = L.createState([{ w: "女", answer: "nǚ", display: "女 (nǚ)", vi: "nữ", kind: "mean" }]);
    check("logic ZH: gõ đúng pinyin có dấu 'nǚ' cũng khớp", L.submit(stZh2, "nǚ", "zh").correct);
    const bq = d.w.G71GiaiDo.buildQuestions();
    check("buildQuestions: đủ 10 câu từ kho thật", bq.length === 10, "n=" + bq.length);
    check("buildQuestions: mọi câu có đáp án + nghĩa Việt",
      bq.every(function (x) { return x.answer && x.vi; }));
    const allSrc = contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n");
    check("buildQuestions: mọi từ đều có trong kho thật (content/index)",
      bq.every(function (x) { return allSrc.indexOf(x.w) >= 0; }),
      bq.map(function (x) { return x.w; }).join(","));
    check("buildQuestions: có cả 2 loại câu (nghĩa + câu thiếu từ)",
      bq.some(function (x) { return x.kind === "meaning"; }) && bq.some(function (x) { return x.kind === "gap"; }),
      "kinds=" + bq.map(function (x) { return x.kind; }).join(","));
  }

  /* ---- (c) DOM EN: hub → chơi ---- */
  const d2 = makeDom({ xp: 0, track: "en", trackChosen: true });
  check("DOM EN: app + g71 nạp được (eval sạch)", !d2.evalErr, d2.evalErr);
  if (!d2.evalErr) {
    d2.w.eval("go('games')"); await sleep(50);
    const hubKeys = qa(d2.w, '[data-g71game]').map(function (el) { return el.getAttribute("data-g71game"); });
    const uniqKeys = hubKeys.filter(function (k, i) { return hubKeys.indexOf(k) === i; }).sort().join(",");
    check("hub Trò chơi: đủ 5 key duy nhất (go/dragon/bubble/ronglua/giaido), không daubai (byKey nhân bản thẻ Rồng Lửa vào G1 nên tổng 6 phần tử)",
      uniqKeys === "bubble,dragon,giaido,go,ronglua" && !q(d2.w, '[data-g71game="daubai"]'),
      "keys=" + hubKeys.join(","));
    check("G1 'Chơi sâu' chứa đúng 1 thẻ: Giải Đố (SUA 13/12 v299 E3 QT-34: Rong Lua trung da bo khoi G1, chi con o hero G0)",
      (function () {
        const g1 = q(d2.w, "#gamesG1 .g91-games-grid");
        if (!g1) return false;
        const ks = Array.prototype.slice.call(g1.children).map(function (el) {
          const c = el.querySelector("[data-g71game]");
          return c ? c.getAttribute("data-g71game") : "?";
        }).join(",");
        return ks === "giaido";
      })());
    check("G1 'Chơi sâu' đúng tiêu đề 'Chơi sâu — Giải Đố' (SUA 13/12 v299 E3)",
      (q(d2.w, "#gamesG1 summary") || { textContent: "" }).textContent === "Chơi sâu — Giải Đố");
    check("nội dung hiển thị (trừ mã nguồn script) không còn 'Đấu Bài'",
      (function () {
        const clone = d2.w.document.body.cloneNode(true);
        clone.querySelectorAll("script").forEach(function (s) { s.remove(); });
        return clone.textContent.indexOf("Đấu Bài") < 0;
      })());
    q(d2.w, '[data-g71game="giaido"]').click(); await sleep(50);
    check("bấm thẻ Giải Đố → #gdCard hiện", !!q(d2.w, "#gdCard"));
    check("câu hỏi hiện: prompt + ô nhập thật #gdAnswer + nút Trả lời",
      !!q(d2.w, "#gdPrompt") && !!q(d2.w, "#gdAnswer") && !!q(d2.w, "#gdSubmit"));
    const st = d2.w.G71GiaiDo._st;
    check("trận mới: 3 tim, 0 điểm, câu 1/10",
      !!st && st.hearts === 3 && st.score === 0 && st.idx === 0);
    check("câu 1 là từ kho thật (có trong content/index)",
      !!st && (contentSrc + contentNewSrc + inlines.join("\n")).indexOf(st.qs[0].w) >= 0, st ? st.qs[0].w : "no st");
    const ans0 = st.qs[0].answer;
    q(d2.w, "#gdAnswer").value = ans0;
    q(d2.w, "#gdSubmit").click(); await sleep(60);
    check("gõ đúng → +10 điểm, combo 1", st.score === 10 && st.combo === 1, "score=" + st.score);
    check("gõ đúng → hiện 'Đúng rồi!'",
      (q(d2.w, "#gdFeedback") || { textContent: "" }).textContent.indexOf("Đúng rồi!") >= 0);
    await sleep(2800);
    check("đúng → tự sang câu 2 sau 2,5 giây (v267 S-9: trước đây 900ms)", st.idx === 1 && st.phase === "ask", "idx=" + st.idx);
    const ans1 = st.qs[1].answer;
    q(d2.w, "#gdAnswer").value = "zzzzqqq";
    q(d2.w, "#gdSubmit").click(); await sleep(60);
    check("gõ sai → mất 1 tim (3→2), combo 0", st.hearts === 2 && st.combo === 0, "hearts=" + st.hearts);
    check("gõ sai → hiện đáp án đúng",
      (q(d2.w, "#gdFeedback") || { textContent: "" }).textContent.indexOf(ans1) >= 0, "ans=" + ans1);
    check("gõ sai → nút 'Câu tiếp →'",
      (q(d2.w, "#gdNext") || { textContent: "" }).textContent === "Câu tiếp →");
    q(d2.w, "#gdNext").click(); await sleep(60);
    check("bấm 'Câu tiếp →' → sang câu 3", st.idx === 2, "idx=" + st.idx);

    /* ---- (d) DOM thua + chơi lại (tiếp trận này: sai 2 câu nữa) ---- */
    for (let k = 0; k < 2; k++) {
      q(d2.w, "#gdAnswer").value = "zzzzqqq";
      q(d2.w, "#gdSubmit").click(); await sleep(60);
      const nb = q(d2.w, "#gdNext");
      if (nb) { nb.click(); await sleep(60); }
    }
    check("3 câu sai → hết tim, màn 'Hết tim rồi!'",
      d2.w.document.body.innerHTML.indexOf("Hết tim rồi!") >= 0 && st.over === "lose", "over=" + st.over);
    check("màn thua có nút 'Chơi lại'", !!q(d2.w, "#g71Replay"));
    check("thua không cộng XP (xp vẫn 0)", d2.w.eval("state.xp") === 0, "xp=" + d2.w.eval("state.xp"));
    q(d2.w, "#g71Replay").click(); await sleep(60);
    const stNew = d2.w.G71GiaiDo._st;
    check("bấm 'Chơi lại' → trận mới (3 tim, 0 điểm, câu 1)",
      !!stNew && stNew !== st && stNew.hearts === 3 && stNew.score === 0 && stNew.idx === 0);
    check("trận mới hiện lại #gdCard", !!q(d2.w, "#gdCard"));

    /* ---- (e) DOM thắng: 10 câu đúng ---- */
    const xpBefore = d2.w.eval("state.xp");
    for (let i = 0; i < 10; i++) {
      const s = d2.w.G71GiaiDo._st;
      q(d2.w, "#gdAnswer").value = s.qs[s.idx].answer;
      q(d2.w, "#gdSubmit").click();
      await sleep(2800); /* v267 S-9: tự sang câu sau 2,5 giây */
    }
    const stWin = d2.w.G71GiaiDo._st;
    check("10 câu đúng → màn 'Thắng rồi!'",
      d2.w.document.body.innerHTML.indexOf("Thắng rồi!") >= 0 && stWin.over === "win", "over=" + stWin.over);
    check("thắng 10 câu → 140 điểm", stWin.score === 140, "score=" + stWin.score);
    check("thắng → XP +10", d2.w.eval("state.xp") === xpBefore + 10, "xp=" + d2.w.eval("state.xp"));
  }

  /* ---- (f) TP chip ---- */
  const d3 = makeDom({ xp: 0, track: "tp", trackChosen: true });
  check("DOM TP: app + g71 nạp được (eval sạch)", !d3.evalErr, d3.evalErr);
  if (!d3.evalErr) {
    d3.w.eval("go('games')"); await sleep(50);
    q(d3.w, '[data-g71game="giaido"]').click(); await sleep(50);
    const stTp = d3.w.G71GiaiDo._st;
    const syls = stTp ? stTp.qs[0].answer.split("") : [];
    check("TP: chip âm tiết hiện (#gdChips)", qa(d3.w, "#gdChips [data-gd-chip]").length > 0);
    check("TP: đủ chip đúng số âm tiết đáp án",
      qa(d3.w, "#gdChips [data-gd-chip]").length === syls.length,
      "chips=" + qa(d3.w, "#gdChips [data-gd-chip]").length + " syls=" + syls.length + " ans=" + (stTp ? stTp.qs[0].answer : "?"));
    let okClick = true;
    syls.forEach(function (sy) {
      const btn = qa(d3.w, "#gdChips [data-gd-chip]").find(function (b) { return !b.disabled && b.textContent === sy; });
      if (!btn) { okClick = false; return; }
      btn.click();
    });
    check("TP: bấm đủ âm tiết theo thứ tự → ghép đúng đáp án",
      okClick && q(d3.w, "#gdAssembled").textContent === stTp.qs[0].answer,
      "assembled=" + (q(d3.w, "#gdAssembled") || { textContent: "?" }).textContent);
    check("TP: nút Trả lời bật khi ghép đủ", q(d3.w, "#gdSubmit").disabled === false);
    q(d3.w, "#gdSubmit").click(); await sleep(60);
    check("TP: ghép đúng → +10 điểm", stTp.score === 10, "score=" + stTp.score);
  }

  /* ---- (g) guard state cũ ---- */
  const d4 = makeDom({ xp: 100, track: "en", trackChosen: true,
    rongLua: { gold: 50, shield: 0, dict: {}, region: 1, progress: {} },
    dauBai: { cards: { a: 1 }, wins: 5, losses: 2, deck: ["a"], upgrades: {} } });
  check("guard: app + g71 nạp được với state cũ (eval sạch)", !d4.evalErr, d4.evalErr);
  if (!d4.evalErr) {
    check("guard: state.dauBai cũ còn nguyên sau khi nạp", d4.w.eval("state.dauBai && state.dauBai.wins") === 5);
    check("guard: vàng cũ 50 còn nguyên", d4.w.eval("state.rongLua && state.rongLua.gold") === 50);
    check("guard: XP cũ 100 còn nguyên", d4.w.eval("state.xp") === 100);
    d4.w.eval("go('games')"); await sleep(50);
    q(d4.w, '[data-g71game="giaido"]').click(); await sleep(50);
    check("guard: mở Giải Đố với state cũ không lỗi", !!q(d4.w, "#gdCard"));
    const stG = d4.w.G71GiaiDo._st;
    q(d4.w, "#gdAnswer").value = stG.qs[0].answer;
    q(d4.w, "#gdSubmit").click(); await sleep(60);
    check("guard: chơi 1 câu đúng, vàng vẫn 50, XP vẫn 100",
      d4.w.eval("state.rongLua.gold") === 50 && d4.w.eval("state.xp") === 100,
      "gold=" + d4.w.eval("state.rongLua.gold") + " xp=" + d4.w.eval("state.xp"));
    check("guard: state.dauBai cũ vẫn còn sau khi chơi", d4.w.eval("state.dauBai && state.dauBai.wins") === 5);
  }

  console.log("----");
  console.log("V116-GIAIDO: " + pass + " PASS, " + fail + " FAIL");
  process.exit(fail ? 1 : 0);
})();
