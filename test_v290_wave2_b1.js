// test_v290_wave2_b1.js — pin v290 W2 B1 (chuyen tu scratch-v290/probe_w2_b1.js, 10/12/2026).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v290_wave2_b1.js
/* v290 W2 — S2-B1: loi vao Luyen Go tu Luyen tap + Lo trinh (ZH/TC/TP) + dong cach go
   theo track tren the hub Luyen Go. Link roadmap KHONG phai buoc hoc (so buoc doi
   chieu baseline: ZH .path-node=318, TC [data-tcstep]=476, TP [data-tpstep]=157). */
const H = require("fs").readFileSync("/home/hatch/workspace/ielts-rebuild/scratch-v290/_harness.js", "utf8");
eval(H);
var __check0 = check; var __total = 0;
check = function (name, cond, got) { __total++; __check0(name, cond, got); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/* Harness chi nap g71_common.js — nap them g71_luyen_go.js (file trinh duyet van nap
   qua script tag) de nut "Choi ngay" Luyen Go chay that nhu tren web. */
const GO_SRC = require("fs").readFileSync("/home/hatch/workspace/ielts-rebuild/g71_luyen_go.js", "utf8");
function loadGo(w) { w.eval(GO_SRC); }

const METHOD = {
  zh: "gõ pinyin kèm số thanh điệu",
  tc: "gõ từ/câu công sở bằng bàn phím Latin",
  tp: "bấm các âm tiết Hangul theo thứ tự để ghép thành từ",
};
const BASE = { zh: 14, tc: 12, tp: 11 }; /* SUA 25/12 GĐ2 B-S3-03: TP 13->11 — +st0 day learn chang 0 12->13 (vuot nguong <=12) nen ban do chi hien cua so gan 10 nut (h0-h4, st0, b0, s0, s1, o0) + nut kiem tra k0 = 11 [data-tpstep] luc moi mo; 3 buoc xa (o1-o3) nam trong details nap luoi, chua render (do that probe_v290_tp.js); LINK van khong lam doi so buoc (cnt === cnt2). PIN-B3 v304 S1: ZH_NEAR_AFTER 9->5 (cua so gan 12->8 buoc, REPORT_S1 §2.4 vong 3) nen ZH luc mo 18->14 .path-node (do 3 lan: diag + 2 lan trong test, deu 14). TC/TP khong doi. Pin theo so luc mo moi; LINK van khong lam doi so buoc (cnt === cnt2). */
const LAND = { zh: "#landZh", tc: "#landTc", tp: "#landTp" };

async function trackChecks(tk) {
  // (a) Luyen tap G3
  {
    const { w } = loadWindow(); loadGo(w);
    const d = goPractice(w, LAND[tk], tk);
    const g3 = g3Of(d);
    /* PIN-B3 v304 S2: card Luyen Go #<tk>TypingGoCard da bo khoi G3; chi con LINK "Mo game Luyen Go" o G5
       (dong cach go theo track nay o the hub Luyen Go — kiem o phan (c)). */
    const g5 = d.querySelector('[data-g6="G5"]');
    const btn = d.querySelector("#" + tk + "TypingGoBtn");
    check(tk + ": G5 co LINK Luyen go #" + tk + "TypingGoBtn (S2: doi tu G3 sang G5)", !!(btn && g5 && g5.contains(btn)), null);
    check(tk + ": LINK ghi 'Mở game Luyện Gõ'", btn && btn.textContent.indexOf("Mở game Luyện Gõ") >= 0, btn ? btn.textContent : null);
    check(tk + ": khong con card Luyen go rieng trong G3 (S2)", !d.querySelector("#" + tk + "TypingGoCard"), null);
    check(tk + ": G5 co ghi chu pham vi go cau (W1-D TYPING-NOTE)", g5 && g5.textContent.indexOf("Gõ câu mẫu Writing chỉ có ở track tiếng Anh") >= 0, null);
    check(tk + ": nut Mo Luyen Go co onclick", !!(btn && btn.onclick), null);
    let err = "";
    try { btn.click(); } catch (e) { err = e.message; }
    await sleep(600);
    check(tk + ": bam nut Luyen tap sang tab Tro choi + mo Luyen Go (khong throw)", !err && w.eval("window.G71LuyenGo && !!window.G71LuyenGo._st") && d.querySelector("#app").textContent.indexOf("Luyện Gõ") >= 0, { err: err, st: w.eval("window.G71LuyenGo && !!window.G71LuyenGo._st") });
  }
  // (b) Lo trinh: LINK khong phai buoc
  {
    const { w } = loadWindow(); loadGo(w);
    /* PIN-B3 v304 S1: #land* da bo — dat state truc tiep roi go(). */
    w.eval("state.track='" + tk + "'; state.trackChosen=true; state.onboardingDone=true; try{saveState();}catch(e){} go('roadmap');");
    const d = w.document;
    const link = d.querySelector("#" + tk + "RoadmapTypingLink");
    check(tk + ": roadmap co LINK Luyen go", !!link, null);
    check(tk + ": LINK co onclick", !!(link && link.onclick), null);
    /* PIN-B3 v304 S1: ghi chu "Khong tinh vao tien do." o link Luyen go da bo co chu y (REPORT_S1 §2.4 vong 3; grep cum nay trong runtime = 0) — thay bang pin cau truc: LINK la nut thuong, khong phai buoc hoc. */
    check(tk + ": LINK la nut thuong .btn, khong phai buoc hoc (S1 bo ghi chu)", link && link.tagName === "BUTTON" && link.classList.contains("btn") && !link.classList.contains("path-node"), link ? link.tagName + "." + link.className : null);
    check(tk + ": LINK khong phai .path-node", !(link && link.classList.contains("path-node")), null);
    check(tk + ": LINK khong nam trong .stage-body/.chapter-row", !(link && link.closest(".stage-body, .chapter-row")), null);
    const cnt = tk === "zh" ? d.querySelectorAll(".path-node").length : d.querySelectorAll("[data-" + tk + "step]").length;
    check(tk + ": so buoc tren roadmap khong doi (baseline " + BASE[tk] + ")", cnt === BASE[tk], cnt);
    const nextBtn = d.querySelector("#" + tk + "RoadmapNextBtn, [data-" + tk + "next]");
    const nextTxt = nextBtn ? nextBtn.textContent : "";
    let err = "";
    try { link.click(); } catch (e) { err = e.message; }
    await sleep(600);
    check(tk + ": bam LINK roadmap mo Luyen Go (khong throw)", !err && w.eval("window.G71LuyenGo && !!window.G71LuyenGo._st"), { err: err });
    w.eval("go('roadmap');");
    await sleep(200);
    const nextBtn2 = d.querySelector("#" + tk + "RoadmapNextBtn, [data-" + tk + "next]");
    check(tk + ": nut Hoc tiep khong doi sau khi bam LINK (khong anh huong tien do)", nextBtn2 && nextBtn2.textContent === nextTxt, nextBtn2 ? nextBtn2.textContent : null);
    const cnt2 = tk === "zh" ? d.querySelectorAll(".path-node").length : d.querySelectorAll("[data-" + tk + "step]").length;
    check(tk + ": so buoc van khong doi sau khi bam LINK", cnt2 === BASE[tk], cnt2);
  }
  // (c) The hub Luyen Go theo track
  {
    const { w } = loadWindow();
    w.eval("state.track='" + tk + "'; state.trackChosen=true; state.onboardingDone=true; try{saveState();}catch(e){} go('games');");
    const d = w.document;
    check(tk + ": the hub Luyen Go co dong cach go dung track", d.querySelector("#app").textContent.indexOf(METHOD[tk]) >= 0, null);
  }
}

(async function () {
  for (const tk of ["zh", "tc", "tp"]) await trackChecks(tk);
  // EN khong doi: van co #practiceGrpTyping trong G3; the hub dong EN
  {
    const { w } = loadWindow();
    const d = goPractice(w, "#landEn", "en");
    check("en: G3 van co #practiceGrpTyping (khong doi)", !!d.querySelector("#practiceGrpTyping") && g3Of(d).contains(d.querySelector("#practiceGrpTyping")), null);
    w.eval("go('games');");
    check("en: the hub Luyen Go dong cach go EN", d.querySelector("#app").textContent.indexOf("gõ từ tiếng Anh bằng bàn phím Latin") >= 0, null);
  }
  console.log("TONG " + __total + " FAIL " + FAIL);
  process.exit(FAIL ? 1 : 0);
})();
