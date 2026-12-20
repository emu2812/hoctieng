// Test B6 (28/10/2026): nut Luu tu tu video Giai tri — duong luu + duong on
// an toan: muc luu khong co setKey/idx thi ve buoi on tron, khong vo handler.
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra || ""); } else { console.log("PASS:", name); } }
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const txt = (w, s) => { const el = w.document.querySelector(s); return el ? el.textContent : ""; };
const click = (w, s) => { const el = w.document.querySelector(s); if (el) el.click(); };
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.SpeechSynthesisUtterance = function (t) { this.text = t; };
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "ielts-rebuild", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { w, html };
}
function toZh(w) { click(w, '[data-track-switch="zh"]'); }

console.log("\n== B6: luu tu tu video Giai tri ==");
{
  const { w } = loadWindow();
  toZh(w);
  w.eval("go('practice')");
  w.eval("if (typeof practiceEntFlush === 'function') practiceEntFlush();"); // SUA 04/11 dot v59: tai luoi -> flush dong bo truoc khi assert
  /* SUA 13/12 v300 N4: 5 nut luu video [data-zhvideo-save] o cum G5 bi park luc mo tab — mo cum truoc roi moi dem/bam. */
  (function () { var c = w.document.querySelector('#app details.g1-cluster[data-g6="G5"]'); if (c && !c.open) { c.open = true; c.dispatchEvent(new w.Event("toggle")); } })();
  const btns = qa(w, "[data-zhvideo-save]");
  check("V1 hub Trung co 5 nut luu video (SUA 01/11 dot noi-dung-giai-tri: +taydu01)", btns.length === 5);
  const body = w.document.body.textContent || "";
  // Đợt video 28/10: video ZH đầu thẻ Giải trí đổi từ "I See" sang Tây Du Ký tập 90
  // (khóa see -> taydu90, 4 từ -> 3 từ); cơ chế lưu không đổi, chỉ đổi video kiểm tra.
  check("V2 dong chu video giu nguyen (khong doi noi dung hien thi)", body.includes("Ví dụ gặp yêu quái thì nói:") && body.includes("妖怪 (yāoguài) — yêu quái") && body.includes("Ví dụ nhà biến thành robot thì nói:") && body.includes("房子 (fángzi) — ngôi nhà"));
  click(w, '[data-zhvideo-save="taydu90"]');
  const zh = w.eval("state.zhHard") || {};
  const vidKeys = Object.keys(zh).filter(k => k.indexOf("video:taydu90:") === 0);
  check("V3 luu video taydu90 -> 3 muc kind video, du han/vi/pinyin, den han ngay", vidKeys.length === 3 && vidKeys.every(k => zh[k].kind === "video" && zh[k].han && zh[k].vi && zh[k].pinyin && zh[k].due));
  const r2 = w.eval("zhSaveVideoWords('taydu90')");
  check("V4 luu lai khong tao trung (added 0, skipped 3)", r2.added === 0 && r2.skipped === 3);
  const withRef = vidKeys.filter(k => zh[k].setKey != null);
  check("V5 muc trung the that thi co setKey/idx (neu co), muc khong trung thi khong co", withRef.every(k => { const d = w.eval("zhSetByKey('" + zh[k].setKey + "')"); return d && d.set.cards[zh[k].idx] && d.set.cards[zh[k].idx].han === zh[k].han; }));
}
{
  const { w } = loadWindow();
  toZh(w);
  // Seed 1 muc video KHONG co setKey (tu khong co trong bo the) + 1 muc CO setKey.
  const pool = w.eval("(function(){ var out=[]; zhSets().forEach(function(d){ (d.set.cards||[]).forEach(function(c){ if(c.han&&c.vi&&c.pinyin) out.push(c); }); }); return out; })()");
  const real = pool[0];
  w.eval("state.zhHard['video:test:rare'] = { kind: 'video', video: 'test', title: 'Video test', han: '𫠣', pinyin: 'x', vi: 'tu test', streak: 0, level: 0, fails: 0, due: todayStr() };");
  w.eval("state.zhHard['video:test:real'] = { kind: 'video', video: 'test', title: 'Video test', han: '" + real.han + "', pinyin: '" + real.pinyin + "', vi: '" + real.vi.replace(/'/g, "\\'") + "', setKey: 'starter', idx: 0, streak: 0, level: 0, fails: 0, due: todayStr() };");
  w.eval("go('review')");
  const body = w.document.body.textContent || "";
  check("V6 tab On tap hien dong nguon 'Tu video:'", body.includes("Từ video:"));
  const revBtns = qa(w, "[data-zhhard-review]");
  check("V7 co nut on cho muc video", revBtns.length >= 2);
  // Bam on muc khong setKey -> ve buoi on tron, khong vo.
  const btnNoKey = revBtns.find(b => (w.eval("state.zhHard['" + b.dataset.zhhardReview + "']") || {}).setKey == null);
  btnNoKey.click();
  check("V8 muc video khong setKey -> mo buoi on tron (khong vo)", w.eval("curLesson") && w.eval("curLesson.type") === "zhReviewSession");
  w.eval("go('review')");
  const revBtns2 = qa(w, "[data-zhhard-review]");
  const btnWithKey = revBtns2.find(b => { const h = w.eval("state.zhHard['" + b.dataset.zhhardReview + "']") || {}; return h.setKey != null; });
  if (btnWithKey) { btnWithKey.click(); check("V9 muc video co setKey -> mo dung the tu vung", w.eval("curLesson") && w.eval("curLesson.type") === "zhVocab"); }
  else check("V9 muc video co setKey -> mo dung the tu vung (khong co muc de thu)", false);
}

console.log("\nTỔNG: PASS " + (total - fails) + " / FAIL " + fails);
process.exit(fails ? 1 : 0);
