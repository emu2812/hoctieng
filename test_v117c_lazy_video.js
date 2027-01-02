/* Probe v117c L1 — Lazy-render iframe trong Luyen tap ZH.
   Moc truoc: sau render ban dau, DOM Luyen tap ZH co 72 iframe YouTube
   (29 xiaoyun + 11 listenExtra + 23 Video moi + 3 janus + 1 wordorder +
   5 video giai tri); mo G3 la trinh duyet tai ~40 embed cung luc, de sap
   tab tren may yeu. Sau v117c, luc render ban dau chi con iframe cua cum
   nho (janus 3 + wordorder 1 + giai tri 5 = 9); 63 khung nang chi la khung
   cho (.vid-lazy) va iframe that chi xuat hien khi mo the chua no:
   - mo G3 mot minh KHONG chen them iframe nao (the con ben trong van dong);
   - mo the xiaoyun -> 29 iframe; mo the "Nghe chang" -> 11 iframe;
   - mo 1 the video trong Video moi -> dung 1 iframe;
   - nut "Phat video" tren khung cho chen ngay iframe cua khung do.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v117c_lazy_video.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const swSrc = fs.readFileSync(BASE + "/ielts-rebuild/sw.js", "utf8");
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

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
let fails = 0, passes = 0;
function check(name, ok, extra) {
  if (ok) { passes++; console.log("PASS " + name + (extra ? " | " + extra : "")); }
  else { fails++; console.log("FAIL " + name + (extra ? " | " + extra : "")); }
}
const d = w.document;
function q(s) { return d.querySelector(s); }
function qa(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
function ev(expr) { return w.eval(expr); }
function iframesIn(el) { return el ? el.querySelectorAll("iframe").length : 0; }
function laziesIn(el) { return el ? el.querySelectorAll(".vid-lazy").length : 0; }
function detailsBySummary(prefix) {
  return qa("#app details").filter(function (el) { var s = el.querySelector("summary"); return s && s.textContent.indexOf(prefix) === 0; })[0] || null;
}
/* SUA v304 S2: the Nghe chang / Video moi nam trong muc ky nang (#s2-zh-listen / #s2-zh-video) dong mac dinh — mo het details to tien truoc khi bam the con, khong thi toggle-fill bo qua khung cho vi con to tien dong. */
function openAncestors(el) {
  if (!el) return;
  var anc = [], e = el.parentElement;
  while (e) { if (e.tagName === "DETAILS" && !e.open) anc.push(e); e = e.parentElement; }
  anc.reverse().forEach(function (x) { x.open = true; x.dispatchEvent(new w.Event("toggle")); });
}

(async function () {
  check("sw.js CACHE_VERSION len v117c; SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", swSrc.indexOf("ielts-cache-v359") >= 0);
  try { const lg = d.querySelector("#landGuest"); if (lg) lg.click(); const le = d.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; render();"); } catch (e) { console.log("LAND_ERR " + e.message); }
  await sleep(50);
  try { w.eval("state.track='zh'; go('practice')"); } catch (e) { console.log("GO_ERR " + e.message); }
  await sleep(150); // cho practiceEntLazy setTimeout(0) chen xong video giai tri

  /* SUA 13/12 v300 N4: tab Luyen tap park toan bo cum luc mo — luc mo chi co
     0 iframe + 0 khung cho. So "ban dau" 12 iframe + 63 khung cho chi co sau
     khi mo G5 (Video on them + giai tri) + G3 (janus + khung cho video). */
  var nFrame0 = qa("#app iframe").length;
  var nLazy0 = qa("#app .vid-lazy").length;
  console.log("ZH_IFRAMES_INITIAL=" + nFrame0 + " ZH_LAZY_INITIAL=" + nLazy0);
  check("zh-iframe-ban-dau-parked (SUA 13/12 v300 N4: luc mo 0 iframe + 0 khung cho — cum park)", nFrame0 === 0 && nLazy0 === 0, "iframe=" + nFrame0 + " lazy=" + nLazy0);
  check("zh-iframe-ban-dau-giam-manh", nFrame0 < 20, "iframe=" + nFrame0 + " (moc cu 72)");
  var g5 = d.querySelector('[data-g6="G5"]');
  check("zh-G5-dong-ban-dau", !!g5 && !g5.open, g5 ? "open=" + g5.open : "thieu G5");
  if (g5) { g5.querySelector("summary").click(); await sleep(150); /* cho practiceEntLazy chen video giai tri */ }
  check("zh-mo-G5-9-iframe (Video on them 4 + giai tri 5)", qa("#app iframe").length === 9, "iframe=" + qa("#app iframe").length);
  // Mo G3: +3 iframe janus, khung cho video xuat hien — tong 12 iframe + 63 khung cho (so ban dau cu).
  var g3 = d.querySelector('[data-g6="G3"]');
  check("zh-G3-dong-ban-dau", !!g3 && !g3.open, g3 ? "open=" + g3.open : "thieu G3");
  if (g3) {
    g3.querySelector("summary").click();
    await sleep(80);
    nFrame0 = qa("#app iframe").length;
    nLazy0 = qa("#app .vid-lazy").length;
    check("zh-mo-G3-chen-dung-3-iframe-janus", g3.open && nFrame0 === 12, "open=" + g3.open + " iframe=" + nFrame0 + " (9 G5 + 3 janus G3)");
    check("zh-mo-G3-khung-cho-van-nguyen", nLazy0 === 63, "vid-lazy=" + nLazy0 + " (mo cum khong chen iframe cho the con dong)");
  } else { check("zh-mo-G3-chen-dung-3-iframe-janus", false, "thieu G3"); check("zh-mo-G3-khung-cho-van-nguyen", false, "thieu G3"); }
  check("zh-iframe-ban-dau-dung-12", nFrame0 === 12, "iframe=" + nFrame0 + " (janus 3 + Video ôn thêm 4 (v118) + giai tri 5; SUA 29/11 v268: 8->12 do 4 iframe Video ôn thêm HSK1+HSK3 o G5; SUA 29/11 v267 WB T10: video Trật tự từ doi sang bai ngu phap v218-l1-14, khong con iframe wordorder o tab Luyen tap)");
  check("zh-khung-cho-64", nLazy0 === 63, "vid-lazy=" + nLazy0 + " (29 xiaoyun + 11 listenExtra + 23 Video moi)"); /* SUA 28/11 v266 W2: zh-e7 bi go (private), 64->63; v126: +zh-e10 */
  check("zh-khung-cho-co-anh-dai-dien", qa("#app .vid-lazy img").length === nLazy0 && nLazy0 > 0, "img=" + qa("#app .vid-lazy img").length);
  check("zh-khung-cho-co-nut-phat", qa("#app .vid-lazy-play").length === nLazy0, "nut=" + qa("#app .vid-lazy-play").length);

  // Mo the xiaoyun: 29 iframe xuat hien, chi trong the do.
  var xia = detailsBySummary("Luyện nghe và đọc HSK1");
  check("zh-tim-the-xiaoyun", !!xia, xia ? "co" : "thieu the xiaoyun");
  if (xia) {
    openAncestors(xia); /* SUA 22/12 v313 GD3 (muc 5): the nay nam trong #s2SkillFold (dong mac dinh) — mo het to tien truoc khi bam, khong thi toggle-fill bo qua khung cho (dung mau v304 S2 o the Nghe chang ben duoi). */
    xia.querySelector("summary").click();
    await sleep(80);
    check("zh-xiaoyun-29-iframe", iframesIn(xia) === 29, "iframe trong the=" + iframesIn(xia));
    check("zh-xiaoyun-het-khung-cho", laziesIn(xia) === 0, "vid-lazy trong the=" + laziesIn(xia));
    check("zh-xiaoyun-tong-41", qa("#app iframe").length === 41, "tong iframe=" + qa("#app iframe").length + " (SUA 29/11 v267 WB T10: 38 -> 37 do wordorder doi di)");
    var nghe = detailsBySummary("Nghe chặng");
    check("zh-listenExtra-chua-chen", !!nghe && iframesIn(nghe) === 0 && laziesIn(nghe) === 11, nghe ? "iframe=" + iframesIn(nghe) + " lazy=" + laziesIn(nghe) : "thieu the Nghe chang");
  } else { check("zh-xiaoyun-29-iframe", false, "thieu the"); check("zh-xiaoyun-het-khung-cho", false, "thieu the"); check("zh-xiaoyun-tong-38", false, "thieu the"); check("zh-listenExtra-chua-chen", false, "thieu the"); }

  // Mo the "Nghe chang": 11 iframe xuat hien.
  var nghe2 = detailsBySummary("Nghe chặng");
  if (nghe2) {
    openAncestors(nghe2); /* SUA v304 S2: mo #s2-zh-listen truoc */
    nghe2.querySelector("summary").click();
    await sleep(80);
    check("zh-listenExtra-11-iframe", iframesIn(nghe2) === 11, "iframe trong the=" + iframesIn(nghe2));
    check("zh-listenExtra-het-khung-cho", laziesIn(nghe2) === 0, "vid-lazy trong the=" + laziesIn(nghe2));
    check("zh-tong-52", qa("#app iframe").length === 52, "tong iframe=" + qa("#app iframe").length + " (SUA 29/11 v267 WB T10: 49 -> 48 do wordorder doi di)");
  } else { check("zh-listenExtra-11-iframe", false, "thieu the"); check("zh-listenExtra-het-khung-cho", false, "thieu the"); check("zh-tong-48", false, "thieu the"); }

  // Mo 1 the video trong Video moi: dung 1 iframe.
  var vrow = q("#videoNewCardzh details.vrow");
  check("zh-tim-the-video-moi", !!vrow, vrow ? "co" : "thieu #videoNewCardzh details.vrow");
  if (vrow) {
    openAncestors(vrow); /* SUA v304 S2: mo #s2-zh-video truoc */
    var before = qa("#app iframe").length;
    vrow.querySelector("summary").click();
    await sleep(80);
    check("zh-video-moi-1-iframe", iframesIn(vrow) === 1, "iframe trong the=" + iframesIn(vrow));
    check("zh-video-moi-tong-tang-1", qa("#app iframe").length === before + 1, "truoc=" + before + " sau=" + qa("#app iframe").length);
  } else { check("zh-video-moi-1-iframe", false, "thieu the"); check("zh-video-moi-tong-tang-1", false, "thieu the"); }

  // Nut "Phat video" tren khung cho: bam la chen ngay iframe cua khung do.
  // Dung hop tong hop: tao khung cho bang chinh ham vidLazyHTML cua trang roi
  // bam nut phat (duong toggle thuong da chen truoc nen khong do duoc rieng).
  var vrow2 = qa("#videoNewCardzh details.vrow")[1];
  if (vrow2 && laziesIn(vrow2) === 1) {
    var playBtn = vrow2.querySelector(".vid-lazy-play");
    var beforeClick = qa("#app iframe").length;
    playBtn.click();
    await sleep(60);
    check("zh-nut-phat-chen-iframe", iframesIn(vrow2) === 1 && qa("#app iframe").length === beforeClick + 1, "iframe trong the=" + iframesIn(vrow2) + " tong=" + qa("#app iframe").length);
  } else {
    // Du phong: dung ham that cua trang tao 1 khung cho roi bam nut.
    var made = ev("(function(){ var t=document.createElement('div'); t.innerHTML=vidLazyHTML({id:'BKNJxpdNAtY',title:'Test',channel:'Test',note:'n'}); document.getElementById('app').appendChild(t.firstChild); return !!document.querySelector('#app .vid-lazy[data-vid=\"BKNJxpdNAtY\"]'); })()");
    var synBtn = q('#app .vid-lazy[data-vid="BKNJxpdNAtY"] .vid-lazy-play');
    if (made && synBtn) {
      synBtn.click();
      await sleep(60);
      check("zh-nut-phat-chen-iframe", !!q('#app iframe[src*="BKNJxpdNAtY"]'), "iframe xuat hien sau khi bam nut phat");
    } else check("zh-nut-phat-chen-iframe", false, "khong tao duoc khung cho tong hop");
  }

  console.log("V117C_LAZY_VIDEO_SUMMARY pass=" + passes + " fail=" + fails);
  process.exit(fails ? 1 : 0);
})().catch(function (e) { console.log("PROBE_ERR " + (e && e.stack || e)); process.exit(2); });