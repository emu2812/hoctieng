// Probe FIX-V32 batch2: 42 khoa video chua ro marker.
// Kiem chung qua jsdom eval toan bo content-new.js (khong chi grep text).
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
const GV = w.eval("GRAMMAR_VIDEOS");
check("GRAMMAR_VIDEOS load duoc", !!GV && typeof GV === "object", "keys=" + (GV ? Object.keys(GV).length : 0));

// 32 khoa luyen tieng Trung: note co dong giai thich
const practice = ["zhPractice:listenExtra4","zhPractice:listenExtra5","zhPractice:listenExtra6","zhPractice:listenExtra7","zhPractice:listenExtra9","zhPractice:listenExtra10","zhPractice:listenExtra11","zhSpeak:chaohoi3"]
  .concat([1,5,6,7,8,9,10,11,12,13,16,18,19,20,21,22,23,24,25,26,27,28,29,30].map(n => "zhPractice:xiaoyun" + String(n).padStart(2, "0")));
let pBad = practice.filter(k => !(GV[k] && GV[k].note && GV[k].note.includes("Bài luyện nghe/nói/đọc tiếng Trung")));
check("32 khoa luyen tieng Trung da co dong giai thich trong note", pBad.length === 0, "thieu=" + JSON.stringify(pBad));
// Khong doi id/title/channel cua 32 khoa (chi them note)
check("32 khoa giu nguyen id (mau listenExtra4)", GV["zhPractice:listenExtra4"].id === "_YAmMuyPhPk");

// gramOld:18: 2 clip co marker tieng Viet
const g18 = GV["gramOld:18"];
check("gramOld:18 co 2 clip", !!(g18 && g18.videos && g18.videos.length === 2), "n=" + (g18 && g18.videos ? g18.videos.length : 0));
check("gramOld:18 clip1 (5+ English) ghi tieng Viet", !!(g18 && g18.videos[0].note.includes("Dạy bằng tiếng Việt")));
check("gramOld:18 clip2 (MS. THAO) ghi tieng Viet", !!(g18 && g18.videos[1].note.includes("Dạy bằng tiếng Việt")));
check("gramOld:18 giu nguyen id + moc", g18.videos[0].id === "hVmkGO_jsjE" && g18.videos[0].start === 1790 && g18.videos[0].end === 2125 && g18.videos[1].id === "GzEBihxtshA" && g18.videos[1].start === 0 && g18.videos[1].end === 533);

// words300 / readEp:17 / readEp:69
check("words300 ghi ro on tu + nghia Viet + phat am", GV["zhReview:words300"].note.includes("nghĩa tiếng Việt") && GV["zhReview:words300"].note.includes("phát âm 2 lần"));
check("words300 giu nguyen id", GV["zhReview:words300"].id === "5SrKsutuPf4");
check("readEp:17 ghi tieng Viet theo trang video", GV["readEp:17"].note.includes("Tiêu đề video tiếng Việt"));
check("readEp:17 giu nguyen id", GV["readEp:17"].id === "YqCFyTUAXHY");
check("readEp:69 ghi CHUA XAC MINH (khong nhan bua)", GV["readEp:69"].note.includes("CHƯA XÁC MINH"));
check("readEp:69 giu nguyen id (khong go video)", GV["readEp:69"].id === "o63cAmVFrNw");

// 6 khoa BBC: co CO day bang tieng Anh, chua bi go
const bbc = ["pronAdv:wouldYou","pronAdv:assimNP","pronAdv:assimDG","pronAdv:been","pronAdv:assimTK","pronAdv:assimDB"];
let bBad = bbc.filter(k => !(GV[k] && GV[k].note && GV[k].note.includes("CỜ: dạy bằng tiếng Anh (BBC")));
check("6 khoa BBC da co CO day bang tieng Anh", bBad.length === 0, "thieu=" + JSON.stringify(bBad));
check("6 khoa BBC van con clip (chua go)", bbc.every(k => !!GV[k].id));

// Dem tong: 42 khoa deu khong con trang thai "khong marker, khong ghi chu"
let all42 = practice.concat(["zhReview:words300","readEp:17","readEp:69"], bbc);
let unmarked = all42.filter(k => {
  const n = (GV[k] && GV[k].note) || "";
  return !(n.includes("tiếng Việt") || n.includes("song ngữ") || n.includes("Vietsub") || n.includes("Bài luyện nghe/nói/đọc") || n.includes("CHƯA XÁC MINH") || n.includes("CỜ: dạy bằng tiếng Anh"));
});
check("42 khoa deu co trang thai ro rang (marker / giai thich / CO / CHUA XAC MINH)", unmarked.length === 0, "con mo=" + JSON.stringify(unmarked));
// gramOld:18 tinh rieng: ca 2 clip co marker tieng Viet
console.log("SUMMARY pass=" + pass + " fail=" + fail);
process.exit(fail ? 1 : 0);
