/* Probe v16: tai sao live tai lai trang + khong chuyen track Trung.
   A = mo phong live v16: content.js 404 (chi eval content-new + inline).
   B = mo phong sau khi sua tag: du config + content + content-new + inline,
       render lan dau, bam chuyen track zh, roi mo phong tai lai (localStorage copy). */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/english-web-standalone/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/english-web-standalone/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);

function mainText(w) {
  const app = w.document.querySelector("main") || w.document.getElementById("app");
  const t = (app ? app.textContent : "").replace(/\s+/g, " ").trim();
  return t;
}
function boot(w, sources) {
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  w.eval(sources.join("\n"));
}

// --- A: live v16 (thieu content.js) ---
const domA = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const wA = domA.window;
try { boot(wA, [contentNewSrc, inlines.join("\n")]); } catch (e) { console.log("A eval loi:", e.message); }
console.log("A CONTENT undefined? " + (typeof wA.CONTENT === "undefined"));
console.log("A main text len: " + mainText(wA).length + " | " + JSON.stringify(mainText(wA).slice(0, 120)));

// --- B: du file (sau khi sua tag) ---
const domB = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const wB = domB.window;
try { boot(wB, [configSrc, contentSrc, contentNewSrc, inlines.join("\n")]); } catch (e) { console.log("B eval loi:", e.message); }
console.log("B CONTENT undefined? " + (typeof wB.CONTENT === "undefined") + " (let/const khong hien tren window la binh thuong)");
const bHome = mainText(wB);
console.log("B lan dau main len: " + bHome.length + " | " + JSON.stringify(bHome.slice(0, 160)));
// qua man hinh chao: bam nut khach ("Bo qua")
const btnsB = Array.from(wB.document.querySelectorAll("button"));
console.log("B buttons: " + btnsB.map(b => b.textContent.replace(/\s+/g, " ").trim().slice(0, 28)).join(" | "));
const guestBtn = btnsB.find(b => /Bỏ qua|khách/i.test(b.textContent));
console.log("B co nut khach? " + !!guestBtn);
if (guestBtn) { try { guestBtn.click(); } catch (e) { console.log("B click khach loi:", e.message); } }
const bHome2 = mainText(wB);
console.log("B sau khach main len: " + bHome2.length + " | " + JSON.stringify(bHome2.slice(0, 200)));
// chon ngon ngu: bam nut Tieng Trung o man chon (id landZh)
const zhOpt = wB.document.getElementById("landZh") || Array.from(wB.document.querySelectorAll("button")).find(b => b.textContent.includes("Tiếng Trung"));
console.log("B co nut chon zh? " + !!zhOpt);
if (zhOpt) { try { zhOpt.click(); } catch (e) { console.log("B click landZh loi:", e.message); } }
const bZh = mainText(wB);
console.log("B sau chon zh: track=" + (wB.state && wB.state.track) + " main len: " + bZh.length + " | " + JSON.stringify(bZh.slice(0, 200)));
// gio moi co nut chuyen track: bam ve EN roi lai ve zh
const swEn = wB.document.querySelector('[data-track-switch="en"]');
console.log("B co nut switch en? " + !!swEn);
if (swEn) { try { swEn.click(); } catch (e) { console.log("B click swEn loi:", e.message); } }
console.log("B sau switch en: track=" + (wB.state && wB.state.track) + " main len: " + mainText(wB).length);
const swZh = wB.document.querySelector('[data-track-switch="zh"]');
if (swZh) { try { swZh.click(); } catch (e) { console.log("B click swZh loi:", e.message); } }
console.log("B sau switch zh lai: track=" + (wB.state && wB.state.track) + " main len: " + mainText(wB).length + " | " + JSON.stringify(mainText(wB).slice(0, 160)));
// bam nut chuyen track zh (neu co handler)
const zhBtn = wB.document.querySelector('[data-track-switch="zh"]');
console.log("B co nut zh? " + !!zhBtn);
if (zhBtn) { try { zhBtn.click(); } catch (e) { console.log("B click loi:", e.message); } }
console.log("B sau click: track=" + (wB.state && wB.state.track) + " main len: " + mainText(wB).length + " | " + JSON.stringify(mainText(wB).slice(0, 160)));
// mo phong tai lai: copy localStorage sang jsdom moi
const saved = {};
try {
  const ls = wB.localStorage;
  for (let i = 0; i < ls.length; i++) { const k = ls.key(i); saved[k] = ls.getItem(k); }
} catch (e) { console.log("B doc localStorage loi:", e.message); }
console.log("B localStorage keys: " + Object.keys(saved).join(","));
const domC = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const wC = domC.window;
try {
  for (const k of Object.keys(saved)) wC.localStorage.setItem(k, saved[k]);
} catch (e) { console.log("C ghi localStorage loi:", e.message); }
try { boot(wC, [configSrc, contentSrc, contentNewSrc, inlines.join("\n")]); } catch (e) { console.log("C eval loi:", e.message); }
const cMain = mainText(wC);
console.log("C tai lai main len: " + cMain.length + " | track=" + (wC.state && wC.state.track) + " | " + JSON.stringify(cMain.slice(0, 160)));
