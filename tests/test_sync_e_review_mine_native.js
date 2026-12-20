/* Probe dong bo cuc ky E — On tap / Cua toi / Ban dia / Lo trinh rieng / Huong dan
   + phat am tren ban do + cot moc cuoi lo trinh (duong nguoi dung).
   Moi track: bam tung tab that, ghi noi dung thay duoc; ban do: liet ke nut phat am;
   bam nut cup -> danh sach cot moc: co bao nhieu nhiem vu Noi/Viet.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_sync_e_review_mine_native.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const contentNewSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const g71Src = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(DIR + "/" + f, "utf8"); });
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
async function clickTab(tab) { const b = d.querySelector('[data-tab="' + tab + '"]'); if (b) b.click(); await sleep(70); return !!b; }

(async function () {
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);

  // So lieu cot moc theo du lieu that (lam co so, doi chieu voi render).
  const msData = ev("(function(){var o={};['en','zh','tc','tp'].forEach(function(t){var ms=MILESTONES[t]||{};var ks=Object.keys(ms);var kinds={};ks.forEach(function(k){var kd=ms[k].kind||'';kinds[kd]=(kinds[kd]||0)+1;});o[t]={total:ks.length,speak:kinds.speak||0,write:kinds.write||0,kinds:kinds};});return o;})()");
  console.log("SYNC_E_MILESTONES_DATA " + JSON.stringify(msData));

  for (const t of ["en", "zh", "tc", "tp"]) {
    const sw = d.querySelector('[data-track-switch="' + t + '"]');
    if (sw) sw.click();
    await sleep(80);
    const r = {};
    // Ôn tập.
    await clickTab("review");
    let txt = norm(app.textContent);
    r.review = { len: txt.length, head: txt.slice(0, 150), hasDue: /đến hạn|Ôn.*mục|hẹn ôn/i.test(txt), hasSRS: /SRS|nấc|1-3-7/i.test(txt) };
    // Của tôi.
    await clickTab("mine");
    txt = norm(app.textContent);
    r.mine = { len: txt.length, head: txt.slice(0, 150), hasVip: /VIP/.test(txt), trackLabel: (txt.match(/Band|HSK|TOEIC|TOPIK/g) || []).slice(0, 4) };
    // Giao tiếp bản địa.
    await clickTab("native");
    txt = norm(app.textContent);
    r.native = { len: txt.length, head: txt.slice(0, 200) };
    // Lộ trình riêng (SUA v304 S1: tab riêng đã gộp vào Bản đồ — nội dung nằm
    // trong <details id="myPathMerge"> nạp lười; khách mở ra thấy lời mời đăng nhập).
    await clickTab("roadmap");
    const mg = q("#myPathMerge");
    if (mg) { mg.open = true; mg.dispatchEvent(new w.Event("toggle")); await sleep(50); }
    txt = norm(app.textContent);
    r.mypath = { len: txt.length, head: txt.slice(0, 150), hasMerge: !!mg, vipGate: /VIP|Yêu cầu VIP|nâng cấp/i.test(txt) };
    // Hướng dẫn.
    await clickTab("guide");
    txt = norm(app.textContent);
    r.guide = { len: txt.length, head: txt.slice(0, 120) };
    // Bản đồ: nút phát âm + nút cúp.
    await clickTab("roadmap");
    const nodes = qa("#app .path-node");
    const pronTitles = nodes.filter(function (el) { const ty = el.querySelector(".pn-type"); return ty && /Phát âm|Pinyin/i.test(ty.textContent); }).map(function (el) { return norm(el.querySelector(".pn-title").textContent).slice(0, 50); });
    const hangulTitles = nodes.filter(function (el) { const ty = el.querySelector(".pn-type"); return ty && /Hangul/i.test(ty.textContent); }).map(function (el) { return norm(el.querySelector(".pn-title").textContent).slice(0, 50); });
    const cup = q("#mapCupBtn, #zhMapCupBtn, #tcMapCupBtn, #tpMapCupBtn");
    r.pron = { count: pronTitles.length, sample: pronTitles.slice(0, 5) };
    r.hangul = { count: hangulTitles.length, sample: hangulTitles.slice(0, 3) };
    r.cup = { present: !!cup, text: cup ? norm(cup.textContent).slice(0, 100) : null };
    if (cup) {
      cup.click(); await sleep(120);
      const mt = norm(app.textContent);
      r.cup.afterClickLen = mt.length;
      r.cup.afterClickHead = mt.slice(0, 200);
      r.cup.lessonType = ev("curLesson && curLesson.type");
      // Đếm nhiệm vụ Nói/Viết trong khung cột mốc nếu có.
      const mArea = q("#milestoneList, #msList, .milestone-list") || app;
      const mTxt = norm(mArea.textContent);
      r.cup.speakMentions = (mTxt.match(/Bài Nói|Nhiệm vụ nói|Nói /g) || []).length;
      r.cup.writeMentions = (mTxt.match(/Bài Viết|Nhiệm vụ viết|Viết /g) || []).length;
      await clickTab("roadmap");
    }
    console.log("SYNC_E_TRACK " + t + " " + JSON.stringify(r));
    check("e-review-" + t, r.review.len > 200, "len=" + r.review.len);
    check("e-mine-" + t, r.mine.len > 200, "len=" + r.mine.len);
    check("e-native-" + t, r.native.len > 200, "len=" + r.native.len);
    check("e-mypath-" + t, r.mypath.len > 100 && r.mypath.hasMerge, "len=" + r.mypath.len);
    check("e-guide-" + t, r.guide.len > 200, "len=" + r.guide.len);
  }

  console.log("SYNC_E_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });
