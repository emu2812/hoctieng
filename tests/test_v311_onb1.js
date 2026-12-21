"use strict";
/* v311 ONB-1 (Linh 08:47 21/12, anh chup APK moi cai tren dien thoai that):
   man chao mung "Chon 4 dieu de bat dau hoc" (#onbOneCard) phai co nut
   "De sau" (#onbOneSkip) LUON — ke ca may moi cai (trackChosen=false,
   onboardingDone=false, xp=0). Truoc day nut chi hien khi state.trackChosen
   dung (index.html onbOneHTML) nen may moi khong co duong bo qua, bat buoc
   chon du 4 muc moi vao duoc trang chinh. Bam "De sau" -> onbFinish(true):
   onboardingDone=true, render trang chinh, khong con #onbOneCard, hien the
   CHAO BAN MOI (#entryWelcome), profile null.
   Chay: NODE_PATH=~/workspace/tools/jsdomtest/node_modules node test_v311_onb1.js
   tai ~/workspace/ielts-rebuild/ — phai 0 FAIL, chay lai lan 2 van 0 FAIL. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const configSrc = fs.readFileSync(DIR + "/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const cnSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");

function loadWindow() {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  try {
    w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
    console.log("LOAD OK");
  } catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
  return w;
}
const q = (w, s) => w.document.querySelector(s);
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const txt = (w, s) => { const e = q(w, s); return e ? e.textContent.trim() : ""; };
function enterApp(w) { // qua landing nhu nguoi that: khach -> chon EN (khong dat trackChosen)
  try { const g = q(w, "#landGuest"); if (g) g.click(); const e2 = q(w, "#landEn"); if (e2) e2.click(); } catch (e) {}
}

/* ---------- 1. May moi tinh (trackChosen=false): man onboarding CO nut "De sau" ---------- */
{
  const w = loadWindow();
  enterApp(w);
  check("ONB1-fresh-state", w.eval("state.trackChosen") === false && w.eval("state.onboardingDone") === false && w.eval("state.xp") === 0,
    "trackChosen=" + w.eval("state.trackChosen") + " onboardingDone=" + w.eval("state.onboardingDone") + " xp=" + w.eval("state.xp"));
  check("ONB1-card-hien", !!q(w, "#onbOneCard"), "khach moi phai thay #onbOneCard");
  const sk = q(w, "#onbOneSkip");
  check("ONB1-skip-co-khi-chua-chon-track", !!sk && txt(w, "#onbOneSkip") === "Để sau" && (sk.className || "").indexOf("dimlink") >= 0,
    sk ? ("text=" + JSON.stringify(txt(w, "#onbOneSkip")) + " class=" + sk.className) : "khong co #onbOneSkip");
  check("ONB1-skip-trong-cung-hang-voi-nut-chinh", !!sk && !!sk.parentElement && !!sk.parentElement.querySelector("#onbOneGo"),
    "nut De sau phai nam cung hang voi nut Bat dau hoc");
}

/* ---------- 2. Bam "De sau": ra trang chinh, het onboarding ---------- */
{
  const w = loadWindow();
  enterApp(w);
  const sk = q(w, "#onbOneSkip");
  check("ONB1-skip-bam-duoc", !!sk, "phai co nut de bam");
  if (sk) sk.click();
  check("ONB1-skip-done-true", w.eval("state.onboardingDone") === true, "onboardingDone=" + w.eval("state.onboardingDone"));
  check("ONB1-skip-profile-null", w.eval("state.onboardingProfile") === null, "bo qua khong luu profile");
  check("ONB1-skip-het-card", !q(w, "#onbOneCard"), "sau khi bo qua khong con #onbOneCard");
  check("ONB1-skip-entry-hien", !!q(w, "#entryWelcome"), "sau khi bo qua vao the CHAO BAN MOI");
  check("ONB1-skip-track-van-chua-chon", w.eval("state.trackChosen") === false, "bo qua khong tu dat trackChosen");
}

/* ---------- 3. Bam "De sau" khi da chon track: van ra trang chinh (khong hoi quy) ---------- */
{
  const w = loadWindow();
  enterApp(w);
  const tr = q(w, '[data-onb1-track="en"]'); if (tr) tr.click();
  check("ONB1-skip-co-sau-khi-chon-track", !!q(w, "#onbOneSkip"), "da chon track van co nut De sau");
  const sk = q(w, "#onbOneSkip"); if (sk) sk.click();
  check("ONB1-skip-sau-khi-chon-done", w.eval("state.onboardingDone") === true && !q(w, "#onbOneCard") && !!q(w, "#entryWelcome"),
    "onboardingDone=" + w.eval("state.onboardingDone"));
}

console.log("TONG: " + total + " PASS, " + fails + " FAIL");
process.exit(fails ? 1 : 0);
