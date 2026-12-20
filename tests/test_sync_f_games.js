/* Probe dong bo cuc ky F — mo game that voi canvas that (duong nguoi dung).
   Can goi canvas: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules:/home/hatch/workspace/tools/canvas-check/node_modules
   Moi track: tab Tro choi -> bam Giai Do -> ghi cau hoi dau (ngon ngu nao?) +
   tra loi dung 1 cau; bam Luyen Go -> ghi man hinh co mo khong; bam Rong Lua
   -> ghi man hinh co mo khong (chi ghi nhan, khong choi sau).
   Chay: NODE_PATH=... node test_sync_f_games.js tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
let evalErr = "";
try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71Src.join("\n")); }
catch (e) { evalErr = e.message; }
console.log("EVAL_OK=" + (evalErr === "") + (evalErr ? " ERR=" + evalErr : ""));
console.log("CANVAS_OK=" + (function () { try { const c = w.document.createElement("canvas"); return !!c.getContext("2d"); } catch (e) { return "ERR " + e.message; } })());

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
const app = d.querySelector("#app");
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(x) { return w.eval(x); }
async function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (b) b.click(); await sleep(80); return !!b; }
/* Stage game mo ra la overlay #g71Stage gan vao body (khong nam trong #app) —
   phai doc #g71Stage/#g71Canvas/#g71Hud, va thoat bang nut ✕ Thoat that. */
function stageInfo() {
  const st = q("#g71Stage");
  if (!st) return { open: false };
  return { open: true, canvas: !!q("#g71Canvas"), hud: q("#g71Hud") ? norm(q("#g71Hud").textContent).slice(0, 120) : "" };
}
async function closeStage() { const x = q("#g71Exit"); if (x) x.click(); await sleep(80); return !q("#g71Stage"); }

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  for (const t of ["en", "zh", "tc", "tp"]) {
    const sw = d.querySelector('[data-track-switch="' + t + '"]');
    if (sw) sw.click();
    await sleep(80);
    const r = { giaido: {}, luyengo: {}, ronglua: {} };
    await clickTab("games");
    // --- Giải Đố ---
    const gd = q('[data-g71game="giaido"]');
    if (gd) {
      gd.click(); await sleep(400);
      const sg = stageInfo();
      r.giaido.stage = sg.open; r.giaido.canvas = sg.canvas; r.giaido.hud = sg.hud;
      r.giaido.card = !!q("#gdCard");
      r.giaido.prompt = q("#gdPrompt") ? norm(q("#gdPrompt").textContent).slice(0, 120) : null;
      r.giaido.hint = q("#gdHint") ? norm(q("#gdHint").textContent).slice(0, 80) : null;
      r.giaido.inputLang = q("#gdAnswer") ? q("#gdAnswer").getAttribute("lang") : null;
      r.giaido.tpChips = qa("#gdChips [data-gd-chip]").map(function (b) { return b.textContent; });
      try { r.giaido.state = JSON.stringify(ev("G71GiaiDo._st")).slice(0, 300); } catch (e) { r.giaido.state = "ERR " + e.message; }
      check("f-giaido-open-" + t, r.giaido.stage && r.giaido.card && r.giaido.canvas, "hud=" + sg.hud + " prompt=" + r.giaido.prompt);
      // Trả lời đúng 1 câu: lấy đáp án từ state rồi gõ/bấm bằng nút thật.
      try {
        const ans = ev("(function(){var st=G71GiaiDo._st; if(!st) return null; var qq=st.q||st.qs&&st.qs[st.i||0]; return qq? (qq.a||qq.answer||qq.word||null):null;})()");
        r.giaido.answer = ans;
        if (ans && q("#gdAnswer")) {
          q("#gdAnswer").value = ans;
          const sub = q("#gdSubmit");
          if (sub) sub.click(); else { const ev2 = new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }); q("#gdAnswer").dispatchEvent(ev2); }
          await sleep(150);
          const fb = q("#gdFeedback") ? norm(q("#gdFeedback").textContent).slice(0, 100) : "";
          r.giaido.feedback = fb;
          r.giaido.answeredRight = /Đúng|\+10|\+15/.test(fb);
          check("f-giaido-answer-" + t, r.giaido.answeredRight, "ans=" + ans + " fb=" + fb);
        } else if (t === "tp" && ans && r.giaido.tpChips.length) {
          // TP: bấm từng chip âm tiết theo thứ tự đáp án rồi bấm Trả lời.
          const syll = Array.from(ans);
          let okChips = true;
          for (const s of syll) {
            const chip = qa("#gdChips [data-gd-chip]").find(function (b) { return b.textContent === s && !b.disabled; });
            if (!chip) { okChips = false; break; }
            chip.click(); await sleep(30);
          }
          r.giaido.chipsClicked = okChips;
          const sub = q("#gdSubmit");
          if (okChips && sub && !sub.disabled) sub.click();
          await sleep(150);
          const fb = q("#gdFeedback") ? norm(q("#gdFeedback").textContent).slice(0, 100) : "";
          r.giaido.feedback = fb;
          r.giaido.answeredRight = /Đúng|\+10|\+15/.test(fb);
          check("f-giaido-answer-" + t, r.giaido.answeredRight, "ans=" + ans + " chips=" + r.giaido.tpChips.join("/") + " fb=" + fb);
        } else { check("f-giaido-answer-" + t, false, "khong lay duoc dap an"); }
      } catch (e) { r.giaido.answerErr = e.message; check("f-giaido-answer-" + t, false, e.message); }
      await closeStage();
    } else { check("f-giaido-open-" + t, false, "khong co nut"); check("f-giaido-answer-" + t, false, "khong co nut"); }
    // --- Luyện Gõ ---
    const go = q('[data-g71game="go"]');
    if (go) {
      go.click(); await sleep(500);
      const sg = stageInfo();
      r.luyengo.stage = sg.open; r.luyengo.canvas = sg.canvas; r.luyengo.hud = sg.hud;
      try { r.luyengo.state = JSON.stringify(ev("window.G71LuyenGo && G71LuyenGo._st")).slice(0, 200); } catch (e) { r.luyengo.state = "ERR"; }
      check("f-luyengo-open-" + t, r.luyengo.stage && r.luyengo.canvas, "hud=" + sg.hud);
      await closeStage();
    } else check("f-luyengo-open-" + t, false, "khong co nut");
    // --- Rồng Lửa (chỉ mở màn, ghi nhận) ---
    const rl = q('[data-g71game="ronglua"]');
    if (rl) {
      rl.click(); await sleep(800);
      const sg = stageInfo();
      r.ronglua.stage = sg.open; r.ronglua.canvas = sg.canvas; r.ronglua.hud = sg.hud;
      console.log("SYNC_F_RONGLUA " + t + " stage=" + sg.open + " canvas=" + sg.canvas + " hud=" + sg.hud);
      await closeStage();
    }
    console.log("SYNC_F_TRACK " + t + " " + JSON.stringify(r));
  }

  console.log("SYNC_F_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
