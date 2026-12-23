/* W1-C (dot du/dung, v315): lam day TP Writing — dan y + checklist + tu vung goi y
   cho ca 14 bai TP_WRITE; them 3 de 53 (3->6) + 3 de 54 (4->7).
   Kiem: T1 dem tong; T2 dan y 27/27 de; T3 checklist 14/14 bai; T4 tu vung
   27/27 de + 7/7 bai dien cau; T5 de 53 dung chuan (200-300 chu khong tinh
   khoang trang, ket 보여준다., van -다); T6 de 54 dung chuan (600-700 chu dem
   ca khoang trang, note DAY DU dung so); T7 render w0 co checklist + tu vung;
   T8 render w1 co 13 de + dan y + tu vung; T9 Builder noi vocab (phrases);
   T10 intro/checklist 54 doi nhan 4->7 de.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v315_tp_write_thick.js
   tai ~/workspace/ielts-rebuild/ (mac dinh nap nhap); de chay tren ban sao da
   patch: TPW_DIR=/duong/dan/ban-sao node test_v315_tp_write_thick.js */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.TPW_DIR || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ entrySkipped: true, track: "tp", trackChosen: true, xp: 0, progress: {}, cards: {}, hard: {}, pos: {} }));
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
let evalErr = "";
try {
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(BASE, "ielts-rebuild", "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
} catch (e) { evalErr = e.message; }
check("nap khong loi", !evalErr, evalErr);
const TP = w.eval("TP_WRITE");
const keys = Object.keys(TP).map(Number).sort((a, b) => a - b);
const allPrompts = keys.flatMap(k => (TP[k].prompts || []).map(p => ({ k, p })));
const allItems = keys.flatMap(k => (TP[k].items || []));

/* --- T1: dem tong --- */
check("T1a 14 bai TP_WRITE", keys.length === 14, keys.join(","));
check("T1b 84 muc dien cau (khong doi)", allItems.length === 84, String(allItems.length));
check("T1c 27 de luan (21 cu + 3 de 53 + 3 de 54)", allPrompts.length === 27, String(allPrompts.length));
check("T1d 53 co 6 de, 54 co 7 de", TP[53].prompts.length === 6 && TP[54].prompts.length === 7,
  TP[53].prompts.length + "/" + TP[54].prompts.length);
check("T1e bai mau du 111/111 (84 dien + 27 luan)",
  allItems.filter(i => i.model).length + allPrompts.filter(x => x.p.model).length === 111,
  (allItems.filter(i => i.model).length + allPrompts.filter(x => x.p.model).length) + "");
check("T1f moi de luan du topic/prompt/model/note",
  allPrompts.every(x => x.p.topic && x.p.prompt && x.p.model && x.p.note));

/* --- T2: dan y --- */
const noOutline = allPrompts.filter(x => !Array.isArray(x.p.outline) || x.p.outline.length < 4);
check("T2a moi de luan co dan y >= 4 muc (27/27)", noOutline.length === 0,
  noOutline.map(x => x.k + ":" + x.p.topic).join(", "));
check("T2b dan y de 53 mo ta so lieu, khong neu y kien rieng",
  TP[53].prompts.every(p => p.outline.join(" ").indexOf("ý kiến riêng") < 0 || p.outline.join(" ").indexOf("không") >= 0));

/* --- T3: checklist --- */
const noCheck = keys.filter(k => !Array.isArray(TP[k].checklist) || TP[k].checklist.length < 4);
check("T3a moi bai co checklist >= 4 muc (14/14)", noCheck.length === 0, noCheck.join(","));
check("T3b checklist bai dien cau nhac doi chieu dap an mau",
  [51, 52, 61, 63, 65, 67, 69].every(k => TP[k].checklist.join(" ").indexOf("Đối chiếu đáp án mẫu") >= 0));

/* --- T4: tu vung goi y --- */
const noVocab = allPrompts.filter(x => !Array.isArray(x.p.vocab) || x.p.vocab.length < 5);
check("T4a moi de luan co tu vung goi y >= 5 muc (27/27)", noVocab.length === 0,
  noVocab.map(x => x.k + ":" + x.p.topic).join(", "));
const fillin = [51, 52, 61, 63, 65, 67, 69];
const noLessonVocab = fillin.filter(k => !Array.isArray(TP[k].vocab) || TP[k].vocab.length < 8);
check("T4b moi bai dien cau co tu vung goi y cap bai >= 8 muc (7/7)", noLessonVocab.length === 0, noLessonVocab.join(","));
check("T4c tu vung goi y dang 'tieng Han — nghia tieng Viet', khong co RR sai",
  allPrompts.every(x => x.p.vocab.every(v => v.indexOf(" — ") >= 0)) &&
  fillin.every(k => TP[k].vocab.every(v => v.indexOf(" — ") >= 0)));

/* --- T5: de 53 dung chuan thi that --- */
const koChars = s => (s || "").replace(/\s/g, "").length;
check("T5a 6 de 53: bai mau 200-300 chu (khong tinh khoang trang)",
  TP[53].prompts.every(p => { const n = koChars(p.model); return n >= 200 && n <= 300; }),
  TP[53].prompts.map(p => koChars(p.model)).join(","));
check("T5b 6 de 53: bai mau ket bang 보여준다. (van -다, khong -아/어요)",
  TP[53].prompts.every(p => p.model.trim().endsWith("보여준다.") && !/어요\.|아요\.$/.test(p.model.trim())));
check("T5c 6 de 53: moi de co so lieu (%, 표) trong prompt",
  TP[53].prompts.every(p => p.prompt.indexOf("%") >= 0 || p.prompt.indexOf("표") >= 0));
check("T5d 3 de 53 moi co chu de khac 3 de cu",
  ["여가 시간 활용", "온라인 쇼핑 이용 빈도", "대학생 아르바이트"].every(t => TP[53].prompts.some(p => p.topic === t)));

/* --- T6: de 54 dung chuan thi that --- */
check("T6a 7 de 54: bai mau 600-700 chu (dem ca khoang trang)",
  TP[54].prompts.every(p => { const n = (p.model || "").length; return n >= 600 && n <= 700; }),
  TP[54].prompts.map(p => (p.model || "").length).join(","));
check("T6b 7 de 54: note DAY DU + dung so chu dem that",
  TP[54].prompts.every(p => {
    const m = (p.note || "").match(/ĐẦY ĐỦ (\d+) chữ/); /* de 54 cu #3 ghi "Bài mẫu ĐẦY ĐỦ" (chu B thuong) — chi bat "ĐẦY ĐỦ" */
    return m && Number(m[1]) === (p.model || "").length;
  }), TP[54].prompts.map(p => p.note).join(" | "));
check("T6c 7 de 54: van -다 (khong 습니다/입니다/어요)",
  TP[54].prompts.every(p => p.model.indexOf("습니다") < 0 && p.model.indexOf("입니다") < 0 && p.model.indexOf("요.") < 0));
check("T6d 3 de 54 moi co chu de khac 4 de cu",
  ["현금 없는 사회", "대학 무상 교육", "반려동물 키우기"].every(t => TP[54].prompts.some(p => p.topic === t)));
check("T6e 7 de 54: moi de co 2 y kien doi lap trong prompt + dan y co phan bien",
  TP[54].prompts.every(p => (p.prompt.indexOf("어떤 사람들") >= 0 || p.prompt.indexOf("의견이 다릅니다") >= 0 || p.prompt.indexOf("좋은지") >= 0) && p.outline.some(o => o.indexOf("Phản biện") === 0)));

/* --- T7/T8: render buoc Viet (dem trong #app — body.innerHTML con chua ca
   ma nguon <script> co chu "Dàn ý:"/"Từ vựng gợi ý:" nen dem thua) --- */
const appHTML = () => w.document.querySelector("#app").innerHTML;
w.eval("tpOpenStep('w0','practice')");
check("T7a mo w0: 24 muc dien cau", w.document.querySelectorAll(".tpwshow").length === 24,
  String(w.document.querySelectorAll(".tpwshow").length));
check("T7b w0 hien checklist bai dien cau", appHTML().indexOf("Bảng tiêu chí tự chấm") >= 0);
check("T7c w0 hien tu vung goi y bai dien cau", appHTML().indexOf("Từ vựng gợi ý") >= 0);
w.eval("tpOpenStep('w1','practice')");
check("T8a mo w1: 13 de luan (6 de 53 + 7 de 54)", w.document.querySelectorAll(".tpwshow2").length === 13,
  String(w.document.querySelectorAll(".tpwshow2").length));
check("T8b w1 hien checklist", appHTML().indexOf("Bảng tiêu chí tự chấm") >= 0);
check("T8c w1 hien dan y moi de", (appHTML().match(/<b>Dàn ý:<\/b>/g) || []).length === 13,
  String((appHTML().match(/<b>Dàn ý:<\/b>/g) || []).length));
check("T8d w1 hien tu vung goi y moi de", (appHTML().match(/<b>Từ vựng gợi ý:<\/b>/g) || []).length === 13,
  String((appHTML().match(/<b>Từ vựng gợi ý:<\/b>/g) || []).length));

/* --- T9: Builder noi vocab --- */
const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
check("T9a renderTpWriteBuilder truyen phrases: pr.vocab", idxSrc.indexOf("phrases: pr.vocab") >= 0);
check("T9b wbHintText buoc 3 bac 4 hien cum tu vung goi y",
  w.eval("wbHintText({phrases:['현금 — tiền mặt','소외되다 — bị bỏ rơi']},3,4)").indexOf("현금 — tiền mặt") >= 0);
let builderOk = true, builderErr = "";
try {
  w.eval("tpOpenStep('w1','practice')");
  const btn = w.document.querySelector(".tpwbuilder");
  if (btn) btn.click();
  builderOk = w.document.body.innerHTML.indexOf("Viết:") >= 0 || w.document.body.innerHTML.indexOf("Bước 0") >= 0;
} catch (e) { builderOk = false; builderErr = e.message; }
check("T9c mo Builder tu de luan khong loi", builderOk, builderErr);

/* --- T10: doi nhan 4->7 de --- */
check("T10a intro 54 ghi 'Cả 7 đề'", TP[54].intro.indexOf("Cả 7 đề") >= 0, TP[54].intro);
check("T10b checklist 54 khong con 'đề cuối có bài mẫu'", TP[54].checklist.join(" ").indexOf("đề cuối có bài mẫu") < 0 &&
  TP[54].checklist.join(" ").indexOf("mọi đề đều có bài mẫu đầy đủ") >= 0);

console.log("\nTONG W1-C TP WRITE: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
