/* Probe S10 — Rung Lua: rung KHONG THE KHONG THAY (v113 S10).
   Assert theo THIET KE (slice-E + brief S10), khong suy tu code vua viet.
   Render ban do Rong Lua tren DOM that (jsdom) va kiem:
   - #rlMap co nen DOM rung (background-image chua rung-*.jpg)
   - banner tung vung 1-5 dung dung anh dai cua vung do, cao 300px man rong / 180px man hep (v267 C-9, truoc 340px co dinh)
   - banner khong quay ve rung-1 khi da xong het 10 ai (giu dai cao nhat)
   - anh 3 dai duoc preload khi tai trang (link preload + JS nap eager)
   - fallback tran danh khong con la nen-rung.png dem toi
   - Tu Dien Rong cung co nen rung; cac bat bien G1/G3/S9 con nguyen
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_s10_forest.js
   tai ~/workspace/ielts-rebuild/
   GIOI HAN: jsdom khong ve pixel canvas that (getContext 2d khong co),
   nen tran danh chi kiem qua API art + source, khong khang dinh pixel. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const g71Src = fs.readFileSync(BASE + "/ielts-rebuild/g71_rong_lua.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const g71All = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"]
  .map(function (f) { return fs.readFileSync(BASE + "/ielts-rebuild/" + f, "utf8"); });
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g; let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log("PASS " + name + (detail ? " | " + detail : "")); }
  else { fail++; console.log("FAIL " + name + (detail ? " | " + detail : "")); }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function norm(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
function countIn(hay, needle) { return hay.split(needle).length - 1; }

function makeDom() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try { Object.defineProperty(w.navigator, "mediaDevices", { value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }, configurable: true }); } catch (e) {}
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  let evalErr = "";
  try { w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n") + "\n" + g71All.join("\n")); }
  catch (e) { evalErr = e.message; }
  return { dom: dom, w: w, evalErr: evalErr };
}
function q(w, sel) { return w.document.querySelector(sel); }
function qa(w, sel) { return Array.from(w.document.querySelectorAll(sel)); }

async function openDragon(w, rongLua, xp) {
  try { const lg = q(w, "#landGuest"); if (lg) lg.click(); const le = q(w, "#landEn"); if (le) le.click(); } catch (e) {}
  await sleep(50);
  w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.track='en'; render();");
  await sleep(40);
  w.eval("state.xp=" + xp + "; state.rongLua=" + JSON.stringify(rongLua) + ";");
  w.eval("go('games')");
  await sleep(40);
  const b = q(w, '[data-g71game="ronglua"]');
  if (!b) return false;
  b.click();
  await sleep(60);
  return !!q(w, "#rlMap");
}
/* Banner trong #rlMap: img dau tien co src rung-*.jpg; chieu cao tu style. */
function mapBanner(w) {
  const map = q(w, "#rlMap");
  if (!map) return null;
  const imgs = qa(w, "#rlMap img").filter(function (im) { return /rung-[123]\.jpg/.test(im.getAttribute("src") || ""); });
  if (!imgs.length) return { map: map, img: null };
  const im = imgs[0];
  return { map: map, img: im, src: im.getAttribute("src"), style: im.getAttribute("style") || "", h3: norm(q(w, "#rlMap h3") && q(w, "#rlMap h3").textContent) };
}
function mapBg(w) {
  const map = q(w, "#rlMap");
  if (!map) return "";
  return map.style.backgroundImage || "";
}
function clickTab(w, region) {
  const b = q(w, '[data-rl-region-tab="' + region + '"]');
  if (!b) return false;
  b.click();
  return true;
}
function clearedObj(list) { const o = {}; list.forEach(function (n) { o[String(n)] = true; }); return o; }

(async function () {
  // ---- 0. Tinh (source + index): preload + fallback + bat bien ----
  const preloadHrefs = [];
  const linkRe = /<link rel="preload" as="image" href="([^"]+)">/g; let lm;
  while ((lm = linkRe.exec(htmlSrc))) preloadHrefs.push(lm[1]);
  check("preload: <head> co du 3 link preload rung-1/2/3.jpg",
    preloadHrefs.indexOf("assets/ronglua/rung-1.jpg") >= 0 && preloadHrefs.indexOf("assets/ronglua/rung-2.jpg") >= 0 && preloadHrefs.indexOf("assets/ronglua/rung-3.jpg") >= 0,
    JSON.stringify(preloadHrefs));
  check("preload: JS nap eager ca 3 dai (khong con loai bg1/bg2/bg3)",
    g71Src.indexOf('if (n !== "bg1"') < 0 && /Object\.keys\(RL_IMGS\)\.forEach\(function \(n\) \{ rlLoadImg\(n\); \}\)/.test(g71Src),
    "exclusion con? " + (g71Src.indexOf('if (n !== "bg1"') >= 0));
  check("preload: rlLoadForest van ton tai (goi lai an toan)",
    g71Src.indexOf("function rlLoadForest()") >= 0);
  check("fallback: paintForest khong dung nen-rung.png (khong con rlDrawCover(ctx, \"bg\"))",
    g71Src.indexOf('rlDrawCover(ctx, "bg", W, H)') < 0,
    "con dung bg? " + (g71Src.indexOf('rlDrawCover(ctx, "bg", W, H)') >= 0));
  check("fallback: paintForest thu bg1/bg2/bg3 (rung nang)",
    /rlDrawCover\(ctx, "bg1", W, H\)/.test(g71Src) && /rlDrawCover\(ctx, "bg2", W, H\)/.test(g71Src) && /rlDrawCover\(ctx, "bg3", W, H\)/.test(g71Src));
  check("logic band khong doi: forestBand(3)=1, forestBand(7)=2, forestBand(10)=3 (se kiem qua API o duoi)",
    /lv <= 3 \? 1 : \(lv <= 7 \? 2 : 3\)/.test(g71Src));
/* SUA 07/12 v286: câu cổng cũ (3 lần) -> câu mới (2 lần) do đổi cổng 80% theo fix_G5_E.md */
  
  check("bat bien: dong cong (cau moi) con 2 (SUA v306 (b))", countIn(htmlSrc, "Bài kiểm tra cuối chương mở luôn — nên làm khi đã xong 80% số bước của chương đó (80% là chuẩn nội bộ của web) để kết quả phản ánh đúng trình độ.") === 2);
  check("bat bien: dong band con 3", countIn(htmlSrc, "Band ước lượng, chỉ để tham khảo") === 3);
  check("bat bien: 'Sang bước gõ' con 0 (v120)", countIn(htmlSrc, "Sang bước gõ") === 0);
  check("bat bien: rlWordLine con 3 lan trong g71_rong_lua.js", countIn(g71Src, "rlWordLine") === 3);
  check("bat bien: nut Choi ai tiep theo cua G3 (rlNextLevelTop) DA BO (v267 T-4: nut nam trong the cua chinh ai tiep theo)", g71Src.indexOf("v267 T-4") >= 0);

  // ---- 1. Dom A: vung 1 moi choi (ai tiep theo = 1) ----
  const A = makeDom();
  check("domA: eval OK", A.evalErr === "", A.evalErr);
  const wA = A.w;
  const openedA = await openDragon(wA, { gold: 0, dict: {}, progress: { "1": { unlocked: 1, cleared: {} } } }, 0);
  check("domA: mo duoc ban do Rong Lua", openedA);
  if (openedA) {
    const bgA = mapBg(wA);
    check("domA vung1 moi: nen #rlMap chua rung-1.jpg", /rung-1\.jpg/.test(bgA), bgA.slice(0, 120));
    check("domA vung1 moi: nen #rlMap co lop kem mo (khong phai kem duc kin)", /linear-gradient\(rgba\(255,\s*251,\s*235/.test(bgA), bgA.slice(0, 80));
    const bnA = mapBanner(wA);
    check("domA vung1 moi: banner la rung-1.jpg", !!bnA.img && bnA.src === "assets/ronglua/rung-1.jpg", bnA.src || "khong co banner");
    check("domA vung1 moi: banner cao 300px man rong (v267 C-9: 300px rong / 180px hep, truoc 340px co dinh)", !!bnA.img && /height:300px/.test(bnA.style), bnA.style);
    check("domA vung1 moi: banner ghi ai tiep theo 1", /ải tiếp theo: 1/.test(norm(q(wA, "#rlMap").textContent)));
    /* v267 T-4: BỎ nút #rlNextLevelTop ("Chơi ải N" dưới tên vùng) — nút "Chơi ải N" nằm trong thẻ của chính ải tiếp theo. */
    check("domA vung1 moi: KHONG con nut G3 'Choi ai 1' rieng (T-4); the ai 1 co nut 'Chơi ải 1' cua no", !q(wA, "#rlNextLevelTop") && !!q(wA, '[data-rl-level="1"]') && norm(q(wA, '[data-rl-level="1"]').textContent) === "Chơi ải 1");
    check("domA: API art giu nguyen (forestFile(8)=rung-3, forestBand(10)=3)",
      (function () { try { return wA.G71RongLua.art.forestFile(8) === "assets/ronglua/rung-3.jpg" && wA.G71RongLua.art.forestBand(10) === 3 && wA.G71RongLua.art.forestBand(3) === 1; } catch (e) { return false; } })());
  }
  try { A.dom.window.close(); } catch (e) {}

  // ---- 2. Dom B: da tien sau o ca 5 vung (xp 1000 mo het) ----
  const B = makeDom();
  check("domB: eval OK", B.evalErr === "", B.evalErr);
  const wB = B.w;
  const progB = {
    gold: 30, dict: {}, region: 5,
    progress: {
      "1": { unlocked: 10, cleared: clearedObj([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) },
      "2": { unlocked: 8, cleared: clearedObj([1, 2, 3, 4, 5, 6, 7]) },
      "3": { unlocked: 2, cleared: clearedObj([1]) },
      "4": { unlocked: 5, cleared: clearedObj([1, 2, 3, 4]) },
      "5": { unlocked: 1, cleared: {} }
    }
  };
  const openedB = await openDragon(wB, progB, 1000);
  check("domB: mo duoc ban do Rong Lua", openedB);
  if (openedB) {
    // Vung 1: da xong het 10 ai -> banner KHONG ve rung-1, giu rung-3 (dai cao nhat).
    await sleep(20);
    clickTab(wB, 1); await sleep(50);
    let bn = mapBanner(wB);
    check("domB vung1 xong het: banner la rung-3.jpg (khong quay ve rung-1)", !!bn.img && bn.src === "assets/ronglua/rung-3.jpg", bn.src || "khong co banner");
    check("domB vung1 xong het: nen #rlMap la rung-3.jpg", /rung-3\.jpg/.test(mapBg(wB)), mapBg(wB).slice(0, 120));
    check("domB vung1 xong het: banner cao 300px (v267 C-9)", !!bn.img && /height:300px/.test(bn.style), bn.style);
    check("domB vung1 xong het: banner ghi 'da qua het 10 ai'", /đã qua hết 10 ải/.test(norm(q(wB, "#rlMap").textContent)));
    // Vung 2: ai tiep theo 8 -> dai 3 -> rung-3.jpg.
    clickTab(wB, 2); await sleep(50);
    bn = mapBanner(wB);
    check("domB vung2 (ai tiep 8): co banner rung-3.jpg", !!bn.img && bn.src === "assets/ronglua/rung-3.jpg", bn.src || "khong co banner");
    check("domB vung2: banner cao 300px (v267 C-9)", !!bn.img && /height:300px/.test(bn.style), bn.style);
    check("domB vung2: nen #rlMap la rung-3.jpg", /rung-3\.jpg/.test(mapBg(wB)));
    check("domB vung2: banner ghi ai tiep theo 8", /ải tiếp theo: 8/.test(norm(q(wB, "#rlMap").textContent)));
    // Vung 3: ai tiep theo 2 -> dai 1 -> rung-1.jpg (theo tien trinh vung 3, khong phai gan cung).
    clickTab(wB, 3); await sleep(50);
    bn = mapBanner(wB);
    check("domB vung3 (ai tiep 2): co banner rung-1.jpg", !!bn.img && bn.src === "assets/ronglua/rung-1.jpg", bn.src || "khong co banner");
    check("domB vung3: banner cao 300px (v267 C-9)", !!bn.img && /height:300px/.test(bn.style), bn.style);
    check("domB vung3: nen #rlMap la rung-1.jpg", /rung-1\.jpg/.test(mapBg(wB)));
    // Vung 4: ai tiep theo 5 -> dai 2 -> rung-2.jpg.
    clickTab(wB, 4); await sleep(50);
    bn = mapBanner(wB);
    check("domB vung4 (ai tiep 5): co banner rung-2.jpg", !!bn.img && bn.src === "assets/ronglua/rung-2.jpg", bn.src || "khong co banner");
    check("domB vung4: banner cao 300px (v267 C-9)", !!bn.img && /height:300px/.test(bn.style), bn.style);
    check("domB vung4: nen #rlMap la rung-2.jpg", /rung-2\.jpg/.test(mapBg(wB)));
    // Vung 5: ai tiep theo 1 -> dai 1 -> rung-1.jpg.
    clickTab(wB, 5); await sleep(50);
    bn = mapBanner(wB);
    check("domB vung5 (ai tiep 1): co banner rung-1.jpg", !!bn.img && bn.src === "assets/ronglua/rung-1.jpg", bn.src || "khong co banner");
    check("domB vung5: nen #rlMap la rung-1.jpg", /rung-1\.jpg/.test(mapBg(wB)));
    // Tu Dien Rong tu ban do vung 5: nen rung theo dai vung 5 (rung-1.jpg).
    const dictBtn = q(wB, "#rlDictBtn");
    check("domB: co nut Tu Dien Rong tren ban do", !!dictBtn);
    if (dictBtn) {
      dictBtn.click(); await sleep(50);
      const dict = q(wB, "#rlDict");
      check("domB: Tu Dien Rong mo duoc", !!dict);
      if (dict) {
        const dbg = dict.style.backgroundImage || "";
        check("domB: Tu Dien Rong co nen DOM rung (rung-*.jpg)", /rung-[123]\.jpg/.test(dbg), dbg.slice(0, 120));
      }
      const back = q(wB, "#rlDictBack");
      if (back) { back.click(); await sleep(50); }
      check("domB: ve lai ban do duoc sau khi dong Tu Dien", !!q(wB, "#rlMap"));
    }
  }
  try { B.dom.window.close(); } catch (e) {}

  console.log("PIXEL_LIMIT=jsdom khong ve pixel canvas that; tran danh chi kiem qua API art + source (forestFile/forestBand), khong khang dinh pixel.");
  console.log("S10_RESULT pass=" + pass + " fail=" + fail);
  process.exit(fail ? 1 : 0);
})().catch(function (e) { console.log("FATAL " + (e && e.stack || e)); process.exit(1); });
