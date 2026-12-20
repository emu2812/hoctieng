/* Test jsdom giai đoạn 1.6 — dải phát âm đủ 44 âm + chuẩn hóa từ ngữ Band 0.
   Cách chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_phase16.js
   Nạp file trực tiếp qua window.eval, theo mẫu test_phase15.js. */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8"); // SUA r2 v304: loader ve cay that
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8"); // SUA r2 v304: loader ve cay that
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline từ index.html"); process.exit(1); }

function loadWindow(seed) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh. */
  w.eval("state.track='en'; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); // SUA r2 v304 S1: #land* da bo — dat state truc tiep (mau PIN-A3)
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
function txt(w, sel) {
  const el = w.document.querySelector(sel);
  return el ? el.textContent : null;
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
// Bảng mốc cắt BBC đã kiểm chứng từ video QxQUapA-2w4 (web cũ, dòng PH_SEG).
const EXPECTED_SEG = {"i:":[0,131],"ɪ":[131,251],"ʊ":[251,292],"u:":[292,345],"e":[345,455],"ə":[455,696],"ɜ:":[696,750],"ɔ:":[750,800],"æ":[800,846],"ʌ":[846,957],"ɑ:":[957,996],"ɒ":[996,1036],"ɪə":[1036,1103],"eɪ":[1103,1205],"ʊə":[1205,1259],"ɔɪ":[1259,1313],"əʊ":[1313,1423],"eə":[1423,1526],"aɪ":[1526,1586],"aʊ":[1586,1723],"p":[1723,1860],"b":[1860,1994],"t":[1994,2124],"d":[2124,2249],"tʃ":[2249,2354],"dʒ":[2354,2459],"k":[2459,2579],"ɡ":[2579,2684],"f":[2684,2780],"v":[2780,2970],"θ":[2970,3041],"ð":[3041,3113],"s":[3113,3209],"z":[3209,3305],"ʃ":[3305,3462],"ʒ":[3462,3506],"m":[3506,3625],"n":[3625,3750],"ŋ":[3750,3879],"h":[3879,3945],"l":[3945,4160],"r":[4160,4367],"w":[4367,4490],"j":[4490,null]};
const ORDER = ["m","n","p","b","f","s","h","l","t","d","k","ɡ","ŋ","j","i:","e","ɑ:","ɔ:","u:","eɪ","aɪ","aʊ","ɔɪ","ɪ","ʊ","ʌ","ɒ","ɪə","eə","ʊə","əʊ","ə","v","z","tʃ","dʒ","r","w","æ","ɜ:","θ","ð","ʒ","ʃ"];
function seedWith(doneSyms) {
  const phDone = {};
  doneSyms.forEach((s) => { phDone[s] = true; });
  return JSON.stringify({ progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: phDone, testDone: false, xpClaimed: {}, migrated: false });
}
function openPronTable(w) {
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  click(w, '[data-step="pron1"]');
  const nudge = w.document.querySelector("#nudgeModal");
  if (nudge && nudge.style.display === "flex") { const lc = w.document.querySelector("#lockClose"); if (lc) lc.click(); else click(w, "#nudgeGo"); } /* SUA v211: hop khoa phat am dung #lockGo/#lockClose, khong co #nudgeGo — dong bang #lockClose neu co */
}
function openSound(w, sym) {
  const btns = Array.from(w.document.querySelectorAll(".ph-btn"));
  const b = btns.find((x) => x.dataset.s === sym);
  if (!b) throw new Error("không thấy nút âm " + sym);
  b.click();
  return b;
}
function step1Info(w) {
  const body = w.document.body.textContent || "";
  const frames = w.document.querySelectorAll("iframe#phSegFrame");
  const src = frames.length ? frames[0].getAttribute("src") || "" : "";
  return { body, frames: frames.length, src };
}

/* ============ Suite H: dữ kiện đủ 44 âm ============ */
console.log("\n== Suite H: dữ kiện 44 âm ==");
{
  const { w } = loadWindow(null);
  const all = (w.RB_PH1 || []).concat(w.RB_PH2 || []);
  const syms = all.map((x) => x.s);
  check("H1 đủ 44 âm (23 đợt 1 + 21 đợt 2/3), không trùng", all.length === 44 && new Set(syms).size === 44, syms.length + " âm");
  const segBad = syms.filter((s) => {
    const e = all.find((x) => x.s === s);
    const exp = EXPECTED_SEG[s];
    return !e || !e.seg || e.seg[0] !== exp[0] || e.seg[1] !== exp[1];
  });
  check("H2 44 âm đều có video riêng (mốc cắt BBC cũ đã bỏ — mỗi âm 1 video riêng, E06 kiểm 44/44 ngày 28/11: Dan Hauer 42 + Mrs Chung 1 + Ngoại Ngữ Vnn 1, dạy bằng tiếng Việt, thấy rõ miệng)", all.every((x) => x.vid && x.vid.length > 0) && new Set(all.map((x) => x.vid)).size === 44 && all.every((x) => x.seg === undefined), "vid=" + all.filter((x) => x.vid).length + " distinct=" + new Set(all.map((x) => x.vid)).size + " seg-con-lai=" + all.filter((x) => x.seg !== undefined).length); /* SUA 29/11 v266: seg BBC cu ve 0 — thiet ke moi moi am 1 video rieng, khong cat doan tu 1 video BBC nua */
  const missPh = syms.filter((s) => !(w.RB_PH_PHRASES[s] && w.RB_PH_PHRASES[s].ph && w.RB_PH_PHRASES[s].vi));
  const missPair = syms.filter((s) => { const p = w.RB_PH_PAIRS[s]; return !(p && p.a && p.b && p.a !== p.b && typeof p.minimal === "boolean"); });
  check("H3 đủ cụm từ + cặp phân biệt cho 44 âm", missPh.length === 0 && missPair.length === 0, "thiếu cụm: " + missPh.join(",") + " | thiếu cặp: " + missPair.join(","));
  const missJaw = syms.filter((s) => w.RB_PH_JAW[s] === undefined);
  check("H4 đủ độ mở hàm 44 âm", missJaw.length === 0, "thiếu: " + missJaw.join(","));
  check("H5 bổ sung 3: âm trượt đích ə vẫn có cho ɪə/eə/ʊə trong RB_PH_GLIDE (RB_PH_TARGETS vẽ đã gỡ)", ["ɪə", "eə", "ʊə"].every((x) => w.RB_PH_GLIDE[x] === "ə"));
  const missMir = syms.filter((s) => !w.RB_MIRROR_TARGETS[s]);
  check("H6 đủ vùng đích gương 44 âm", missMir.length === 0, "thiếu: " + missMir.join(","));
}

/* ============ Suite I: dải quan sát + bài học qua DOM ============ */
console.log("\n== Suite I: dải quan sát qua DOM ==");
{
  const { w } = loadWindow(null);
  openPronTable(w);
  const btnTxt = Array.from(w.document.querySelectorAll(".ph-btn")).map((b) => b.textContent || "").join(" ");
  check("I1 bảng 44 âm không còn nút 'Sắp ra mắt'", !btnTxt.includes("Sắp ra mắt"), btnTxt.slice(0, 200));
  const bI = Array.from(w.document.querySelectorAll(".ph-btn")).find((x) => x.dataset.s === "ɪ");
  check("I2 âm đợt 2 (ɪ) KHÓA (SUA v211: khóa tuần tự trở lại), có nhãn Chưa mở + 🔒", !!bI && (bI.textContent || "").includes("Chưa mở") && (bI.textContent || "").includes("🔒"), bI ? bI.textContent : "không thấy nút ɪ");
  bI.click();
  check("I3 bấm âm sau (ɪ) KHÓA: không mở bài, hiện hộp khóa (SUA v211)", (w.eval("curLesson && curLesson.sound") !== "ɪ") && (w.document.querySelector("#nudgeModal") || {}).style.display === "flex");
  click(w, '#appSidebarNav [data-tab="roadmap"]');
  openPronTable(w);
  const bAe = Array.from(w.document.querySelectorAll(".ph-btn")).find((x) => x.dataset.s === "æ");
  bAe.click();
  check("I3b bấm âm đợt 3 (æ) cũng KHÓA: không mở bài, hiện hộp khóa (SUA v211)", w.eval("curLesson && curLesson.sound") !== "æ" && (w.document.querySelector("#nudgeModal") || {}).style.display === "flex", txt(w, "#toast"));
}
// Đợt video 28/10: bài phát âm dùng video riêng từng âm (vid) thay đoạn cắt BBC cũ;
// mốc seg cũ chỉ còn là dữ kiện tham chiếu (H2 vẫn giữ), không dùng để render nữa.
function checkStrip(name, doneSyms, sym, vid) {
  const { w } = loadWindow({ ielts_rebuild_v1: seedWith(doneSyms) });
  openPronTable(w);
  openSound(w, sym);
  w.eval("curLesson.sub = 1; render();"); /* SUA 11/12 v294: video o man 2/7 */
  const body = w.document.body.textContent || "";
  const info = step1Info(w);
  const okFrame = info.frames === 1 && info.src === "https://www.youtube-nocookie.com/embed/" + vid + "?rel=0";
  check(name + " đúng 1 iframe video riêng từng âm (sub1)", okFrame, "frames=" + info.frames + " src=" + info.src);
  check(name + " có dòng video dạy đúng âm", body.includes("Video dạy âm /" + sym + "/"), body.slice(0, 300));
  w.eval("curLesson.sub = 2; render();");
  const body2 = w.document.body.textContent || "";
  check(name + " không còn hình miệng vẽ, khau hinh gon o sub2", !body2.includes("Mặt cắt bên") && !body2.includes("Nhìn trực diện") && body2.includes("Khẩu hình"), body2.slice(0, 300));
  return { w, info };
}
{
  // ɪ là âm đầu đợt 2 (sau 23 âm đợt 1); æ là âm đầu đợt 3 (sau 38 âm).
  checkStrip("I4 âm ɪ (đợt 2)", ORDER.slice(0, 23), "ɪ", "HsKWHxhSwnc");
  checkStrip("I5 âm æ (đợt 3)", ORDER.slice(0, 38), "æ", "ouMXAWG8hZ0");
  const r = checkStrip("I6 âm ʃ (âm cuối)", ORDER.slice(0, 43), "ʃ", "cN4ZkIktnTo");
  check("I6b âm ʃ khau hinh gon sub2 (SUA 11/12 v294)", r.w.document.body.textContent.includes("Khẩu hình"));
  const rj = (() => {
    const done = ORDER.filter((s) => s !== "j");
    const { w } = loadWindow({ ielts_rebuild_v1: seedWith(done) });
    openPronTable(w);
    openSound(w, "j");
    w.eval("curLesson.sub = 1; render();");
    return { w, info: step1Info(w) };
  })();
  check("I7 âm j: iframe là video riêng của Dan Hauer (không start/end)", rj.info.frames === 1 && rj.info.src === "https://www.youtube-nocookie.com/embed/MTXxsNEE8EY?rel=0", rj.info.src);
  check("I8 âm j: có dòng video dạy đúng âm", (rj.w.document.body.textContent || "").includes("Video dạy âm /j/"));
  // Gương ở âm đợt 3: hình mẫu không còn nhãn cũ.
  const { w } = loadWindow({ ielts_rebuild_v1: seedWith(ORDER.slice(0, 38)) });
  openPronTable(w);
  openSound(w, "æ");
  w.eval("curLesson.sub = 1; render();");
  check("I9 man video am dot 3 co video, khong nut Guong rieng, khong hinh ve", !!w.document.querySelector("#phSegFrame") && !w.document.querySelector("#phMirrorBtn") && !w.document.querySelector(".ph-anim"));
  w.eval("curLesson.sub = 3; render();");
  check("I9b Man 4/7 am dot 3 la Nghe phan biet", (w.document.body.textContent || "").includes("Màn 4/7 — Nghe phân biệt"));
}
{
  // Reset trạng thái phân biệt khi sang âm mới (không cho qua ải nhờn).
  const { w } = loadWindow({ ielts_rebuild_v1: seedWith(ORDER.slice(0, 23)) });
  openPronTable(w);
  openSound(w, "ɪ");
  w.eval("curLesson.sub = 3; render();"); /* SUA 11/12 v294: nghe phan biet sub3 */
  click(w, "#diffHear1");
  click(w, "#diffHear2");
  click(w, "#diffReveal");
  const opts = w.document.querySelectorAll("#diffChoices .diff-opt");
  check("I10 bước 2 âm ɪ hiện 2 lựa chọn", opts.length === 2, "found " + opts.length);
  opts[0].click(); // ship: đúng
  const nx = w.document.querySelector("#phNext");
  check("I11 chọn đúng mở nút tiếp theo", !!nx && nx.disabled === false);
  click(w, "#phNext"); // Man 5/7 Doc tu
  w.eval("curLesson.sub = 0; render();"); // ve man neo roi moi tap
  w.eval("phPracticeFinish(document.querySelector('#app'), curLesson.step, curLesson, curLesson.sound, 90, 90)"); // bổ sung D: dừng ghi đạt chuẩn mới sang âm ʊ
  w.eval("curLesson.sub = 3; render();"); // Man 4/7 nghe phan biet cua am moi
  const nx2 = w.document.querySelector("#phNext");
  check("I12 sang âm mới: bước 2 khóa lại (không nhờn đáp án cũ)", !!nx2 && nx2.disabled === true);
}

/* ============ Suite J: chuẩn hóa từ ngữ (kiểm tra tĩnh trên file) ============ */
console.log("\n== Suite J: chuẩn hóa từ ngữ ==");
{
  const sndLines = contentNewSrc.split("\n").filter((l) => l.includes("snd:") && l.includes("Tên chữ đọc là '"));
  check("J1 bổ sung 2: dữ liệu chữ cái đã gỡ nên không còn dòng 'Tên chữ đọc là' nào trong content-new.js", sndLines.length === 0, sndLines.map((l) => l.slice(0, 60)).join(" | "));
  check("J2 không còn 'Tôi thấy rồi' (nhầm với I see = tôi hiểu rồi)", !contentNewSrc.includes("Tôi thấy rồi"));
  check("J3 chú giải Chặng bỏ hàm ý khóa cứng, ghi rõ Đã bỏ qua", contentNewSrc.includes("bước nào bỏ qua sẽ gom vào 'Đã bỏ qua'") && !contentNewSrc.includes("đi hết chặng này mới sang chặng tiếp theo"));
  const azWhy = (contentNewSrc.match(/cùng nhóm tên/g) || []).length;
  check("J4 bổ sung 2: quiz nhóm tên chữ đã gỡ nên không còn why 'cùng nhóm tên' nào", azWhy === 0, "số why nhóm tên: " + azWhy);
  check("J5 bổ sung 2: gợi ý nghe của thẻ chữ cái đã gỡ nên không còn trong content-new.js", !contentNewSrc.includes("'a-pồ-l'") && !contentNewSrc.includes("'wo-tơ'") && !contentNewSrc.includes("âm 'y' trong từ 'yes'"));
  const { w } = loadWindow(null);
  const exU = (w.RB_PH2 || []).find((x) => x.s === "ʌ");
  const exE = (w.RB_PH2 || []).find((x) => x.s === "ə");
  const exSh = (w.RB_PH2 || []).find((x) => x.s === "ʃ");
  check("J6 mô tả ʌ/ə/ʃ dùng 'gần giống'/'không nhấn', không khẳng định giống", !!exU && exU.ex.includes("gần giống") && !!exE && exE.ex.includes("không nhấn") && !!exSh && exSh.ex.includes("gần giống") && exSh.ex.includes("'she'"));
  check("J7 v122: khóa tuần tự ở bản đồ phát âm đã BỎ — không còn lock = \"1\", không còn lock đợt cũ, dải vẫn đủ 44", !htmlSrc.includes('lock = "1"') && !htmlSrc.includes('data-lock="2"') && !htmlSrc.includes("Bài học đợt này sẽ mở ở giai đoạn tiếp theo") && w.eval("phAllOrder().length") === 44);
  check("J8 v122: cơ chế nhắc khóa U6 đã GỠ hẳn (không còn hàm phNudge, không còn #phNudgeLater) — mọi âm đều mở, không cần nhắc", !htmlSrc.includes("function phNudge(") && !htmlSrc.includes('id="phNudgeLater"') && !htmlSrc.includes("phNudge("));
}

console.log("\n== TỔNG: " + pass + " PASS / " + fail + " FAIL ==");
if (failures.length) console.log("FAIL list: " + failures.join(" | "));
process.exit(fail ? 1 : 0);
