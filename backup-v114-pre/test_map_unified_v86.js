// v86 — THONG NHAT BAN DO 4 TRACK THEO MAU HSK.
// Kiem: ca 4 track cung co .path-v; nut chuong/chang la .path-node tron
// (dot + tieu de + mo ta + trang thai); dung 1 "Ban dang o day" + 1 chip
// "Tiep theo" moi track; "Hoc xong lam duoc" co mat; bam nut mo du buoc;
// EN khong con duo-path tren tab Ban do (trang chu giu nguyen duo-path).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  try { var lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); var le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function countTxt(w, sel, s) { const el = q(w, sel); if (!el) return 0; return (el.textContent.match(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length; }
function goMap(w, tr) { w.eval("state.track='" + tr + "'; go('roadmap');"); return q(w, "#app"); }

const EXPECT = {
  en: { pathV: 27, pathNode: 1561, canDo: 13, chapters: 13, stageNodes: 0, chests: 12 },
  zh: { pathV: 8, pathNode: 624, canDo: 6, chapters: 0, stageNodes: 0, chests: 0 },
  tc: { pathV: 9, pathNode: 605, canDo: 4, chapters: 4, stageNodes: 4, chests: 0 },
  tp: { pathV: 17, pathNode: 526, canDo: 8, chapters: 8, stageNodes: 8, chests: 0 }
};

["en", "zh", "tc", "tp"].forEach(function (tr) {
  const w = loadWindow();
  const app = goMap(w, tr);
  const e = EXPECT[tr];
  check(tr.toUpperCase() + " co duong nut doc .path-v (" + e.pathV + ")", app.querySelectorAll(".path-v").length === e.pathV, "found " + app.querySelectorAll(".path-v").length);
  check(tr.toUpperCase() + " so nut .path-node (" + e.pathNode + ")", app.querySelectorAll(".path-node").length === e.pathNode, "found " + app.querySelectorAll(".path-node").length);
  const nodes = [...app.querySelectorAll(".path-node")];
  const bad = nodes.filter(function (n) { return !n.querySelector(".dot") || !n.querySelector(".pn-title") || !n.querySelector(".pn-type") || !n.querySelector(".pn-st"); });
  check(tr.toUpperCase() + " moi nut .path-node du .dot/.pn-title/.pn-type/.pn-st", bad.length === 0, "thieu " + bad.length);
  check(tr.toUpperCase() + " dung 1 'Bạn đang ở đây'", countTxt(w, "#app", "Bạn đang ở đây") === 1, "found " + countTxt(w, "#app", "Bạn đang ở đây"));
  const nextChips = [...app.querySelectorAll(".chip.cl-flag")].filter(function (c) { return c.textContent.includes("Tiếp theo"); });
  check(tr.toUpperCase() + " dung 1 chip 'Tiếp theo'", nextChips.length === 1, "found " + nextChips.length);
  check(tr.toUpperCase() + " 'Học xong làm được' du " + e.canDo + " muc", countTxt(w, "#app", "Học xong làm được") === e.canDo, "found " + countTxt(w, "#app", "Học xong làm được"));
  if (e.chapters) check(tr.toUpperCase() + " du " + e.chapters + " the .chapter-row", app.querySelectorAll(".chapter-row").length === e.chapters, "found " + app.querySelectorAll(".chapter-row").length);
  if (e.stageNodes) check(tr.toUpperCase() + " du " + e.stageNodes + " nut chang [data-stage-node]", app.querySelectorAll("[data-stage-node]").length === e.stageNodes, "found " + app.querySelectorAll("[data-stage-node]").length);
  check(tr.toUpperCase() + " dung 1 hang .step-row.cur", app.querySelectorAll(".step-row.cur").length === (tr === "zh" ? 0 : 1), "found " + app.querySelectorAll(".step-row.cur").length);
});

// ---- EN rieng: 13 nut chuong, chip tien trinh, khong con duo-path, bam mo/gap ----
{
  const w = loadWindow();
  const app = goMap(w, "en");
  const chNodes = [...app.querySelectorAll("[data-chapter]")];
  check("EN du 13 nut chuong [data-chapter]", chNodes.length === 13, "found " + chNodes.length);
  const badChip = chNodes.filter(function (n) { const c = n.querySelector(":scope > .chip"); return !c || !(/\d+\/\d+/.test(c.textContent) || c.textContent.includes("Sắp mở")); });
  check("EN moi nut chuong co chip tien trinh dang N/M hoac 'Sắp mở'", badChip.length === 0, "thieu " + badChip.length);
  const banners = [...app.querySelectorAll(".chapter-row .unit-banner")];
  check("EN du 13 bieu ngu chuong, cai nao cung co PHẦN", banners.length === 13 && banners.every(function (b) { return b.textContent.includes("PHẦN"); }), "found " + banners.length);
  check("EN tab Ban do khong con .duo-path", app.querySelectorAll(".duo-path").length === 0, "found " + app.querySelectorAll(".duo-path").length);
  check("EN du 12 ruong [data-chchest]", app.querySelectorAll("[data-chchest]").length === 12, "found " + app.querySelectorAll("[data-chchest]").length);
  check("EN trang thai moi: ca 13 than chuong deu gap (buoc tiep theo con o Chuong 1)", app.querySelectorAll(".chapter-body[hidden]").length === 13, "gap " + app.querySelectorAll(".chapter-body[hidden]").length);
  const b20 = q(w, '[data-chapter="Band 2,0"]');
  check("EN co nut chuong Band 2,0", !!b20);
  if (b20) {
    b20.click();
    const body20 = q(w, '[data-ch="Band 2,0"] .chapter-body');
    check("EN bam nut chuong Band 2,0 mo than chuong", !!body20 && !body20.hasAttribute("hidden"), body20 ? "hidden=" + body20.hasAttribute("hidden") : "khong co body");
    const rows20 = q(w, '[data-ch-steps="Band 2,0"]').querySelectorAll(".step-row");
    const n20 = w.eval("rbChSteps('Band 2,0').length");
    check("EN mo Band 2,0 thay du buoc that cua kho", rows20.length === n20, "rows=" + rows20.length + " data=" + n20);
    check("EN buoc trong chuong la nut .path-node co dot", rows20.length > 0 && [...rows20].every(function (r) { return r.classList.contains("path-node") && !!r.querySelector(".dot"); }), "rows=" + rows20.length);
    b20.click();
    check("EN bam lai nut chuong Band 2,0 gap than chuong", body20.hasAttribute("hidden"));
  }
  const cl = q(w, '[data-step="classroom"]');
  check("EN buoc tiep theo that (classroom) co 'Bạn đang ở đây'", !!cl && cl.textContent.includes("Bạn đang ở đây"));
  check("EN '0/259 bước tính cổng' van co tren Ban do", (app.textContent || "").includes("0/259 bước tính cổng"));
  // Trang chu khong doi: duo-path van o #homePath
  w.eval("go('home');");
  check("EN trang chu giu nguyen: #homePath van co .duo-path + 8 nut", !!q(w, "#homePath .duo-path") && qa(w, "#homePath .path-node").length === 8, "nodes=" + qa(w, "#homePath .path-node").length);
}

// ---- TC/TP rieng: bam nut chang mo than, thu tu buoc giu nguyen ----
["tc", "tp"].forEach(function (tr) {
  const w = loadWindow();
  const app = goMap(w, tr);
  const attr = tr === "tc" ? "data-tcstep" : "data-tpstep";
  const firstNode = q(w, "[data-stage-node]");
  check(tr.toUpperCase() + " co nut chang", !!firstNode);
  if (firstNode) {
    const sec = firstNode.closest(".chapter-row");
    const body = sec.querySelector(".stage-body");
    const wasOpen = !body.hasAttribute("hidden");
    firstNode.click();
    check(tr.toUpperCase() + " bam nut chang doi trang thai mo/gap", body.hasAttribute("hidden") === wasOpen, "mo truoc=" + wasOpen + " mo sau=" + !body.hasAttribute("hidden"));
    firstNode.click();
    check(tr.toUpperCase() + " bam lai nut chang tro ve trang thai cu", body.hasAttribute("hidden") === !wasOpen);
  }
  const hereNode = [...app.querySelectorAll(".path-node")].find(function (n) { return (n.textContent || "").includes("Bạn đang ở đây"); });
  check(tr.toUpperCase() + " 'Bạn đang ở đây' nam o nut chang", !!hereNode && hereNode.hasAttribute("data-stage-node"), hereNode ? "node=" + (hereNode.getAttribute("data-stage-node") || hereNode.className) : "khong thay");
  const nextChipBtn = [...app.querySelectorAll(".chip.cl-flag")].find(function (c) { return c.textContent.includes("Tiếp theo"); });
  check(tr.toUpperCase() + " chip 'Tiếp theo' nam o nut buoc", !!nextChipBtn && !!nextChipBtn.closest("button").hasAttribute(attr), nextChipBtn ? "btn=" + nextChipBtn.closest("button").getAttribute(attr) : "khong thay");
  const allIds = [...app.querySelectorAll("[" + attr + "]")].map(function (b) { return b.dataset[tr === "tc" ? "tcstep" : "tpstep"]; });
  const expIds = w.eval((tr === "tc" ? "TC_STAGES" : "TP_STAGES") + ".reduce(function(a,s){return a.concat(s.steps);},[])");
  check(tr.toUpperCase() + " thu tu nut buoc khop thu tu buoc di hoc", JSON.stringify(allIds) === JSON.stringify(expIds), "dom=" + allIds.length + " exp=" + expIds.length);
});

// ---- ZH rieng: khong doi (mau chuan) ----
{
  const w = loadWindow();
  const app = goMap(w, "zh");
  check("ZH khong doi: 624 nut .path-node (SUA v96 muc 15: +1 nut cup cuoi lo trinh)", app.querySelectorAll(".path-node").length === 624, "found " + app.querySelectorAll(".path-node").length);
  check("ZH khong doi: 8 duong .path-v (SUA v96 muc 15: +1 duong cup cuoi lo trinh)", app.querySelectorAll(".path-v").length === 8, "found " + app.querySelectorAll(".path-v").length);
}

console.log("\n" + total + " checks, " + fails + " FAIL");
process.exit(fails === 0 ? 0 : 1);
