// Fix dot 01/11/2026 (scratch): rai deu cac buoc ky nang trong 6 chang
// TOEIC (4 chang) + TOPIK Cap 1-2, theo dung luat Bui dan (08:09 01/11):
// "vai bo tu -> 1 tram ngu phap -> 1 bai nghe -> 1 bai doc -> lap lai".
// Thuc te kho: chang TOEIC 450 co 107 tu nhung chi 6 ngu phap + 5 doc,
// nen khong the moi vong du ca G+L+R. Dang trung thuc nhat dat duoc:
// rai deu cac buoc ky nang (deficit merge) de doan tu vung chi con vai bo
// (<=5), cu vai bo tu lai co 1 bai ky nang, cac loai ky nang luan phien
// theo dung thu tu goc. Bat bien: tap buoc khop 100%, thu tu trong tung
// loai giu nguyen, kiem tra cuoi chang (C) cuoi cung, thi thu (M) sau C.
// Chang Hangul, TOPIK nen tang + Cap 3-6 da dung luat (Vx2) -> khong dung.
// Chay: NODE_PATH=... node fix_interleave_tc_tp_20261101.js
// -> ghi ~/workspace/ielts-push-check/interleave-fix-20261101.json
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

function loadStages() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  return { TC: w.eval("TC_STAGES"), TP: w.eval("TP_STAGES") };
}

// Rai deu: body = tat ca buoc tru C (kiem tra cuoi) va M (thi thu) o cuoi.
// 3 buoc tu vung dau tien bat buoc (chang bat dau bang tu vung), sau do
// moi vi tri chon loai co deficit lon nhat (ideal - actual); hoa thi uu
// tien loai ky nang (G, L, R, W) truoc V de khong doi cho ky nang.
function evenMerge(steps) {
  const tail = [];
  const body = [];
  steps.forEach(function (id) {
    // c = kiem tra cuoi chang TOEIC, k = kiem tra cuoi chang TOPIK,
    // m = thi thu: tat ca giu o cuoi, dung thu tu goc (C truoc M).
    if (id[0] === "c" || id[0] === "m" || id[0] === "k") tail.push(id);
    else body.push(id);
  });
  // tail giu nguyen thu tu (C truoc M neu ca hai co)
  const groups = {};
  const order = [];
  body.forEach(function (id) {
    const t = id[0];
    if (!groups[t]) { groups[t] = []; order.push(t); }
    groups[t].push(id);
  });
  const N = body.length;
  const total = {};
  order.forEach(function (t) { total[t] = groups[t].length; });
  const idx = {}; order.forEach(function (t) { idx[t] = 0; });
  const out = [];
  const skillPrio = { g: 0, l: 1, r: 2, w: 3, v: 4, h: 5, s: 6 };
  // 3 buoc tu vung mo dau (neu du)
  for (let k = 0; k < 3 && groups.v && idx.v < groups.v.length; k++) out.push(groups.v[idx.v++]);
  while (out.length < N) {
    const i = out.length;
    let best = null, bestDef = -1e9;
    order.forEach(function (t) {
      if (idx[t] >= groups[t].length) return;
      const ideal = i * total[t] / N;
      const def = ideal - idx[t];
      if (def > bestDef + 1e-9 || (Math.abs(def - bestDef) <= 1e-9 && best && (skillPrio[t] ?? 9) < (skillPrio[best] ?? 9))) {
        best = t; bestDef = def;
      }
    });
    out.push(groups[best][idx[best]++]);
  }
  return out.concat(tail);
}

function runStats(ids) {
  const runs = [];
  ids.forEach(function (id) {
    const t = id[0];
    const last = runs[runs.length - 1];
    if (last && last.t === t) last.n++;
    else runs.push({ t: t, n: 1 });
  });
  return runs.map(r => r.t + "x" + r.n).join(" ");
}

const { TC, TP } = loadStages();
const targets = [];
TC.forEach(function (st) { targets.push({ track: "TC", title: st.title, old: st.steps }); });
TP.forEach(function (st) {
  if (st.title.indexOf("Cấp 1") >= 0 || st.title.indexOf("Cấp 2") >= 0) targets.push({ track: "TP", title: st.title, old: st.steps });
});
const result = {};
targets.forEach(function (tg) {
  const neo = evenMerge(tg.old);
  const sameSet = JSON.stringify(tg.old.slice().sort()) === JSON.stringify(neo.slice().sort());
  console.log("[" + tg.track + "] " + tg.title + " | " + tg.old.length + " buoc | set khop: " + sameSet);
  console.log("   CU : " + runStats(tg.old));
  console.log("   MOI: " + runStats(neo));
  if (!sameSet) { console.error("SET KHONG KHOP - DUNG LAI"); process.exit(1); }
  result[tg.title] = neo;
});
fs.writeFileSync("/home/hatch/workspace/ielts-push-check/interleave-fix-20261101.json", JSON.stringify(result, null, 1));
console.log("Da ghi interleave-fix-20261101.json (" + Object.keys(result).length + " chang)");
