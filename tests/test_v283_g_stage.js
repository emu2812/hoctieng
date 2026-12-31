// v283 §6.11 (05/12/2026): pin bat bien — moi muc ngu phap TC co level == chang dat trong TC_STAGES.
// Ket luan kiem chung doc lap (runtime jsdom, khong dung grep): 40/40 khop, 0 lech.
// g35=750, g36=600, g37=750, g38=450, g39=600 — chang dat theo dung level (do kho rieng) cua tung muc,
// KHONG phai ca nhom v262 ve 750. Bao cao do lai 04/12 §6.11 doc sai khi cho ca nhom phai ve 750.
// LUU Y: level luu dang CHUOI ("450") trong khi TC_STAGES.score la SO (450) — pin so sanh bang Number().
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v283_g_stage.js
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src + "\n;window.__C = CONTENT;");
  console.log("LOAD OK");
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };

const ST = get("TC_STAGES");
const G = get("TC_GRAMMAR");
const GX = get("TC_GRAMMAR_EXPAND_V262");

// ---------- 1. Hinh dang kho ngu phap ----------
check("SUA 31/12 v332: TC_GRAMMAR 58->60 do +g58 (level 600) +g59 (level 200) A13; TC_GRAMMAR = 60 muc (35 goc + 5 v262 + 12 Dot A + 6 F3 v310 + 2 A13) (SUA 20/12 v310 F3: 52->58, +6 muc g52-g57; SUA 19/12 v308: 40->52 do Đợt A +12 muc A1/C1 (idx 40..51: 6 muc level 200 + 6 muc level 960)", Array.isArray(G) && G.length === 60, "got " + (G && G.length));
check("TC_GRAMMAR_EXPAND_V262 = 5 muc", Array.isArray(GX) && GX.length === 5, "got " + (GX && GX.length));
check("TC_STAGES = 6 chang (200/450/600/750/900/960) (SUA 19/12 v308: 4->6 do Đợt A them chang 200 va 960)",
  Array.isArray(ST) && ST.length === 6 && ST.map(s => s.score).join(",") === "200,450,600,750,900,960",
  "got " + (ST && ST.map(s => s.score).join(",")));
check("Moi muc TC_GRAMMAR co level thuoc {200,450,600,750,900,960} (SUA 19/12 v308: them 200 (6 muc A1 moi) + 960 (6 muc C1 moi); phan bo: 200:6, 450:8, 600:19, 750:10, 900:3, 960:6 — do bang probe /tmp/probe_v193.js)",
  G.every(m => ["200", "450", "600", "750", "900", "960"].includes(String(m.level))));

// ---------- 2. EXPAND_V262 dong nhat voi TC_GRAMMAR[35..39] (push.apply :153056) ----------
for (let i = 0; i < 5; i++) {
  const a = GX[i], b = G[35 + i];
  check("EXPAND g" + (35 + i) + " dong nhat TC_GRAMMAR[" + (35 + i) + "] (name+level+explain)",
    a.name === b.name && String(a.level) === String(b.level) && a.explain === b.explain,
    a.name + " / level " + a.level);
}

// ---------- 3. Bat bien chinh: level(N) == score chang chua "gN", moi gN dung 1 chang ----------
const stageOf = {};
ST.forEach(s => (s.steps || []).forEach(id => { (stageOf[id] = stageOf[id] || []).push(s.score); }));
for (let n = 0; n < 52; n++) { // SUA 19/12 v308: 40->52 do Đợt A +12 muc (g40..g51 deu thoa bat bien — do bang probe /tmp/probe_v193.js)
  const stages = stageOf["g" + n] || [];
  check("g" + n + " (" + G[n].name + "): level " + G[n].level + " == chang " + JSON.stringify(stages),
    stages.length === 1 && Number(G[n].level) === stages[0],
    "stages=" + JSON.stringify(stages));
}
check("Khong gN nao vang mat khoi TC_STAGES (SUA 19/12 v308: 40->52 muc)",
  Array.from({ length: 52 }, (_, n) => "g" + n).every(id => stageOf[id] && stageOf[id].length >= 1));
check("Khong gN nao trung >1 chang",
  !Object.keys(stageOf).some(k => /^g\d+$/.test(k) && stageOf[k].length > 1));

// ---------- 4. Neo do kho nhom v262 (ten + level) — doi ten/level la vo pin ----------
check("g35 Cau truc song song = 750", G[35].name.includes("song song") && Number(G[35].level) === 750, G[35].name);
check("g36 Menh de thoi gian tuong lai = 600", G[36].name.includes("thời gian tương lai") && Number(G[36].level) === 600, G[36].name);
check("g37 Menh de trang ngu = 750", G[37].name.includes("trạng ngữ") && Number(G[37].level) === 750, G[37].name);
check("g38 Cac loai cau hoi = 450", G[38].name.includes("câu hỏi") && Number(G[38].level) === 450, G[38].name);
check("g39 Thi hoan thanh tiep dien = 600", G[39].name.includes("hoàn thành tiếp diễn") && Number(G[39].level) === 600, G[39].name);

// ---------- 5. Phan bo level (neo mem — doi phan bo la phai xem lai chu y, khong phai loi) ----------
const dist = {};
G.forEach(m => { dist[String(m.level)] = (dist[String(m.level)] || 0) + 1; });
check("SUA 31/12 v332: 200:9->10 (+g59), 600:19->20 (+g58) do +2 muc A13; Phan bo level 200:10 / 450:8 / 600:20 / 750:10 / 900:3 / 960:9 (SUA 21/12 v310: them 200:3 + 960:3 do F3 +6 tram; SUA 19/12 v308: them 200:6 + 960:6 do Đợt A +12 muc)",
  dist["200"] === 10 && dist["450"] === 8 && dist["600"] === 20 && dist["750"] === 10 && dist["900"] === 3 && dist["960"] === 9, JSON.stringify(dist));

console.log("\nTOTAL: " + total + " checks, FAIL: " + fails);
process.exit(fails ? 1 : 0);
