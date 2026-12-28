// test_v325_town.js — v325 Thi tran 3D (gan that).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v325_town.js
// tai ~/workspace/ielts-rebuild/ — phai 0 FAIL.
// Lazy-load: g71_town.js KHONG co trong the script tinh; bam nut moi nap.
// Du lieu that: tu/cau truy duoc ve kho that (G71.pool), SRS den han that,
// XP that qua awardXp, state.town luu ben qua saveState.
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(DIR + "/index.html", "utf8");
const swSrc = fs.readFileSync(DIR + "/sw.js", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(DIR + "/content.js", "utf8");
const cnSrc = fs.readFileSync(DIR + "/content-new.js", "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Files = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort();
const g71SrcAll = g71Files.map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");
const townSrc = fs.readFileSync(DIR + "/g71_town.js", "utf8");

function loadWindow(withTown) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const g71 = withTown ? g71SrcAll : g71Files.filter(f => f !== "g71_town.js").map(f => fs.readFileSync(DIR + "/" + f, "utf8")).join("\n");
  let evalOk = true, evalErr = "";
  try {
    w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71 + "\n;window.__C = CONTENT;");
  } catch (e) { evalOk = false; evalErr = e.message; }
  return { w, evalOk, evalErr };
}
const q = (w, s) => w.document.querySelector(s);
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const ev = (w, code) => w.eval(code);
function enterApp(w) {
  try { const g = q(w, "#landGuest"); if (g) g.click(); const e2 = q(w, "#landEn"); if (e2) e2.click(); } catch (e) {}
  try { const sk = q(w, "#onbSkip"); if (sk) sk.click(); } catch (e) {}
  w.eval("state.track='en'; state.trackChosen=true; state.xp=1250; saveState(); go('home');");
  w.__spoken = [];
  w.speakAuto = function (t) { w.__spoken.push(String(t)); };
}

// ---------- 0. File + cache ----------
check("0.1 co file g71_town.js moi", fs.existsSync(DIR + "/g71_town.js"));
check("0.2 co file vendor assets/three.min.js (Three.js r147 UMD, >500KB)", fs.existsSync(DIR + "/assets/three.min.js") && fs.statSync(DIR + "/assets/three.min.js").size > 500000 && fs.readFileSync(DIR + "/assets/three.min.js", "utf8").includes("WebGLRenderer"));
check("0.3 sw.js CACHE_VERSION len v339 (x1, khong con v338)", swSrc.includes('CACHE_VERSION = "ielts-cache-v339"') && (swSrc.match(/ielts-cache-v339/g) || []).length === 1 && !swSrc.includes("ielts-cache-v338"));
check("0.4 sw.js CACHE_ASSETS co g71_town.js + assets/three.min.js", swSrc.includes('"g71_town.js"') && swSrc.includes('"assets/three.min.js"'));
check("0.5 khong co the script tinh g71_town.js (lazy-load)", !htmlSrc.includes('src="g71_town.js"'));
check("0.6 khong con chuoi town3d trong index.html (khong nap lai file cu)", !htmlSrc.includes("town3d") && !htmlSrc.includes("Town3D"));
check("0.7 g71_town.js khong go ve tab cu entertainment, khong nap town3d", !townSrc.includes("entertainment") && !townSrc.includes("town3d") && !townSrc.includes("Town3D") && !townSrc.includes("cdn.jsdelivr"));

// ---------- 1. Lazy-load that su ----------
{
  const { w, evalOk, evalErr } = loadWindow(false);
  check("1.1 app nap duoc khi chua co g71_town.js", evalOk, evalErr);
  check("1.2 G71Town chua dinh nghia truoc khi bam nut", typeof w.G71Town === "undefined");
  enterApp(w);
  check("1.3 nut 'Vao thi tran' co tren man hinh chinh (duoi hero)", !!q(w, "#homeTownGo") && (q(w, "#homeTownGo").textContent || "").includes("Vào thị trấn"));
  const btn = q(w, "#homeTownGo");
  if (btn) btn.click();
  check("1.4 bam nut moi chen <script src=\"g71_town.js\"> (lazy-load)", !!w.document.querySelector('script[src="g71_town.js"]'));
  // Mo phong script ve: nap file that vao window roi bam lai.
  w.eval(townSrc);
  check("1.5 G71Town.start ton tai sau khi nap file", typeof w.G71Town === "object" && typeof w.G71Town.start === "function");
}

// ---------- 2. Sidebar 9 muc, thi tran ngay sau The gioi cap do ----------
{
  const { w, evalOk } = loadWindow(true);
  check("2.0 app nap duoc kem g71_town.js", evalOk);
  enterApp(w);
  const order = w.eval("HOME_NAV_MAP.map(function(e){return e.target})");
  check("2.1 sidebar 9 muc, town ngay sau roadmap", JSON.stringify(order) === JSON.stringify(["home", "roadmap", "town", "practice", "review", "native", "games", "mine", "guide"]), JSON.stringify(order));
  const labels = qa(w, "#appSidebarNav .home-navbtn").map(b => b.textContent.trim());
  check("2.2 nhan Thi tran 3D o vi tri 2", labels[2] && labels[2].includes("Thị trấn"), JSON.stringify(labels));
  check("2.3 ke phan cach truoc Ho so o vi tri 7", qa(w, "#appSidebarNav .home-navbtn").findIndex(b => b.classList.contains("nav-sep")) === 7);
  const btns = qa(w, "#appSidebarNav .home-navbtn");
  btns[2].click();
  check("2.4 bam sidebar Thi tran 3D sang tab town", w.eval("curTab") === "town", "curTab=" + w.eval("curTab"));
  check("2.5 trang dat thi tran co h2 + nut Vao thi tran + Ho chieu", (q(w, "#app h2") || { textContent: "" }).textContent.includes("Thị trấn 3D") && !!q(w, "#townEnterBtn") && (q(w, "#app").textContent || "").includes("Hộ chiếu"));
}

// ---------- 3. Mo / thoat thi tran, HUD khung dau ----------
{
  const { w, evalOk } = loadWindow(true);
  check("3.0 app nap duoc", evalOk);
  enterApp(w);
  const btn = q(w, "#homeTownGo");
  if (btn) btn.click();
  check("3.1 bam nut home mo duoc thi tran (G71Town da nap san)", !!q(w, "#g71Stage"));
  check("3.2 HUD: o XP goc trai + nut Dia diem + menu ☰", !!q(w, "#townXp") && !!q(w, "#townPlacesBtn") && !!q(w, "#townMenuBtn"));
  check("3.3 HUD: banner Tiep theo mot dong", !!q(w, "#townBanner") && (q(w, "#townBanner").textContent || "").indexOf("Tiếp theo:") === 0, q(w, "#townBanner") ? q(w, "#townBanner").textContent : "");
  check("3.4 dong su kien ngay co dinh duoi banner (khong phai toast 3 giay)", !!q(w, "#townEvent") && (q(w, "#townEvent").textContent || "").length > 5, q(w, "#townEvent") ? q(w, "#townEvent").textContent : "");
  check("3.5 goi y Keo de nhin quanh hien (khong mo dan theo thoi gian)", !!q(w, "#townHint") && (q(w, "#townHint").textContent || "").includes("Kéo để nhìn quanh"));
  check("3.6 can gat duoi-trai co mat", !!q(w, "#townJoy"));
  check("3.7 XP hien dung XP that cua state", (q(w, "#townXp") || { textContent: "" }).textContent === "1250");
  check("3.8 thanh 2D fallback co 7 toa nha + ruong + NPC", qa(w, "#town2dBar [data-town2d-building]").length === 9, "n=" + qa(w, "#town2dBar [data-town2d-building]").length);
  const st = w.G71Town._st;
  check("3.9 phien thi tran chay o ban 2D khi chua co THREE (fallback, khong CDN)", st && st.mode === "2d");
  // Tu cua ngay truy duoc ve kho that.
  const wod = st && st.wod;
  const inPool = wod && w.eval("G71.pool().some(function(c){return c.w === " + JSON.stringify(wod.w) + " && c.vi === " + JSON.stringify(wod.vi) + "})");
  check("3.10 tu cua ngay la tu that trong kho track hien tai", !!wod && !!inPool, wod ? wod.w + " — " + wod.vi : "khong co tu");
  // Thoat: nut #g71Exit -> web hien lai nguyen ven.
  const ex = q(w, "#g71Exit");
  if (ex) ex.click();
  check("3.11 thoat thi tran: overlay bien mat, web hien lai", !q(w, "#g71Stage") && !!q(w, "#app") && (q(w, "#app").textContent || "").length > 100);
}

// ---------- 4. Du lieu that: SRS den han, viec tiep theo, XP, state.town ----------
{
  const { w, evalOk } = loadWindow(true);
  check("4.0 app nap duoc", evalOk);
  enterApp(w);
  // 1 the SRS den han that (EN).
  w.eval("state.cards = {'s0:0': {due: '2020-01-01', box: 1}}; saveState();");
  const dueReal = w.eval("dueCountAll('en').total");
  const dueTown = w.eval("G71Town.logic.dueTotal()");
  check("4.1 so the den han cua thi tran khop dueCountAll that", dueReal > 0 && dueTown === dueReal, "town=" + dueTown + " real=" + dueReal);
  const tasks = w.eval("G71Town.buildDailyTasks()");
  check("4.2 dung 3 viec nho moi ngay (on / hoc / chao)", tasks && tasks.length === 3 && tasks[0].id === "review" && tasks[1].id === "learn" && tasks[2].id === "greet", JSON.stringify(tasks && tasks.map(t => t.id)));
  check("4.3 viec on ghi dung so the den han that", tasks && tasks[0].title.indexOf(String(dueReal)) >= 0, tasks && tasks[0].title);
  // Mo thi tran, gap NPC, chao lai -> +XP that + ghi nho NPC + luu ben.
  const btn = q(w, "#homeTownGo");
  if (btn) btn.click();
  const xp0 = w.eval("state.xp");
  const npcBtn = q(w, "[data-town2d-building='__npc']");
  if (npcBtn) npcBtn.click();
  check("4.4 bong bong NPC mo (ghi ro bot)", !!q(w, "#townBubble") && (q(w, "#townBubble").textContent || "").includes("bot"));
  const greetBtn = q(w, "[data-npc-act='greet']");
  if (greetBtn) greetBtn.click();
  const xp1 = w.eval("state.xp");
  check("4.5 chao NPC cong XP that qua awardXp (+5)", xp1 === xp0 + 5, "xp " + xp0 + " -> " + xp1);
  check("4.6 NPC noi bang cau that (speakAuto duoc goi)", w.__spoken.length > 0, JSON.stringify(w.__spoken));
  const saved = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  check("4.7 state.town luu ben qua saveState (ho chieu + viec chao + tu hom nay)", saved.town && saved.town.stamps && saved.town.stamps["country:en"] && saved.town.done && saved.town.todayWord && saved.town.todayWord.w, JSON.stringify(saved.town && Object.keys(saved.town)));
  check("4.8 normTown sua dang sai thanh dang chuan (khong mat du lieu)", (function () { const t = w.eval("G71Town.normTown({town:{visited:null, stamps:{a:1}}})"); return t && typeof t.visited === "object" && t.stamps.a === 1; })());
  // Ruong qua: tra loi dung -> +10 XP.
  const chestBtn = q(w, "[data-town2d-building='__chest']");
  if (chestBtn) chestBtn.click();
  const qBtns = qa(w, "#townBubble [data-ch]");
  check("4.9 ruong qua hien cau hoi 4 dap an that", qBtns.length === 4, "n=" + qBtns.length);
  if (qBtns.length === 4) {
    const qw = (q(w, "#townBubble").textContent || "").match(/“([^”]+)”/);
    const word = qw && qw[1];
    const vi = word && w.eval("(function(){var p=G71.pool();for(var i=0;i<p.length;i++) if(p[i].w===" + JSON.stringify(word) + ") return p[i].vi; return null;})()");
    const right = vi && qa(w, "#townBubble [data-ch]").find(b => b.getAttribute("data-ch") === vi);
    const xp2 = w.eval("state.xp");
    if (right) right.click();
    const xp3 = w.eval("state.xp");
    check("4.10 tra loi dung mo ruong +10 XP that", !!right && xp3 === xp2 + 10, "xp " + xp2 + " -> " + xp3);
  }
  // Ban do the gioi: doi sang Trung Quoc.
  const placesBtn = q(w, "#townPlacesBtn");
  if (placesBtn) placesBtn.click();
  const zhBtn = q(w, "[data-town-country='zh']");
  if (zhBtn) zhBtn.click();
  check("4.11 ban do the gioi doi track sang zh (co che chuyen track cua web)", w.eval("state.track") === "zh" && !q(w, "#g71Stage"), "track=" + w.eval("state.track"));
  const saved2 = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  check("4.12 ho chieu dong dau nuoc Trung Quoc sau khi doi", saved2.town && saved2.town.stamps && !!saved2.town.stamps["country:zh"]);
}

// ---------- 5. Cau truc thi tran ----------
{
  const { w } = loadWindow(true);
  check("5.1 du 7 toa nha (thu vien / truong / rap / cafe / cho / cong vien / khu vui choi)", w.G71Town.buildings.length === 7, JSON.stringify(w.G71Town.buildings.map(b => b.id)));
  check("5.2 du 5 NPC", w.G71Town.npcs.length === 5);
  check("5.3 du 3 nuoc Anh/Trung/Han", w.G71Town.countries.map(c => c.track).join(",") === "en,zh,tp");
  check("5.4 ruong qua o vi tri nhin thay duoc trong pho (ben phai quang truong, gan cho)", w.G71Town.chestPos.x > 0 && w.G71Town.chestPos.z > 0 && w.G71Town.chestPos.z < 10, JSON.stringify(w.G71Town.chestPos));
  check("5.5 NPC hoi lai tu hom qua khong nem loi khi chua co du lieu", (function () { try { const y = w.G71Town.yesterdayWord(); return y === null || (y && typeof y.w === "string" && typeof y.vi === "string"); } catch (e) { return false; } })());
  check("5.6 ngay doi thi viec doi (su kien ngay phu thuoc ngay)", w.G71Town.dayEvent("2026-12-29") !== w.G71Town.dayEvent("2026-12-30") || w.G71Town.dayEvent("2026-12-29") !== w.G71Town.dayEvent("2026-12-31"));
}

console.log("\nTONG v325 TOWN: " + (total - fails) + " PASS / " + fails + " FAIL");
process.exit(fails ? 1 : 0);
