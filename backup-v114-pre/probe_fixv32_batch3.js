// Probe FIX-V32 batch3: V8 (dong 2812 o intro), Luyen tap vua 2 (dong tra cuu),
// Luyen tap vua 3 (ghi chu SRS sua nghia). Render that bang jsdom.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const vc = new VirtualConsole();
vc.on("jsdomError", e => console.log("JSDOM_ERROR: " + (e.message || e)));
const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
let pass = 0, fail = 0;
function check(name, cond, extra) { console.log((cond ? "PASS " : "FAIL ") + name + (extra !== undefined ? " | " + extra : "")); if (cond) pass++; else fail++; }
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.eval("render();");
// V8: intro co dung 1 dong 2812
const intro = w.eval("introContentHTML()");
check("V8: intro co dong 2812", intro.includes("2812 là bạn đồng hành học tập của web"));
check("V8: dong 2812 chi xuat hien 1 lan trong intro", intro.split("2812 là bạn đồng hành học tập của web").length - 1 === 1);
// Luyen tap vua 2: tab practice co dong tra cuu (can chon track truoc nhu probe dot 1)
w.eval('chooseLandingTrack("en"); go("practice");');
const appTxt = txt(w.document.querySelector("#app"));
check("Luyen tap vua 2: tab Luyen tap co dong tra cuu + duong hoc chinh o Ban do", appTxt.includes("Đây là chỗ tra cứu và luyện riêng từng kỹ năng") && appTxt.includes("đường học chính vẫn ở tab Bản đồ"));
// Luyen tap vua 3: notesHTML co cau SRS sua nghia, khong con cau cu
const notes = w.eval("notesHTML()");
check("Luyen tap vua 3: ghi chu SRS moi (nac giu nguyen)", notes.includes("tính lại chuỗi đúng liên tiếp từ đầu (nấc giữ nguyên)"));
check("Luyen tap vua 3: khong con cau cu sai nghia", !notes.includes("làm sai thì tính lại từ đầu và hẹn lại sau 1 ngày"));
console.log("SUMMARY pass=" + pass + " fail=" + fail);
process.exit(fail ? 1 : 0);
