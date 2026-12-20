/* Test jsdom: mot nut Phat am cho ca camera lan mic + tu chuyen sang AI cham
   + net ve guong manh lai (Bui che 16:55 + 16:57 25/10).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_pron_one_button.js
   MediaDevices + FaceMesh duoc stub (giong test guong cu). */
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
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function loadWindow(seed, stubMedia) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (seed) Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, v));
  if (stubMedia) {
    try {
      Object.defineProperty(w.navigator, "mediaDevices", {
        value: { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) },
        configurable: true,
      });
    } catch (e) { w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [{ stop() {} }] }) }; }
    w.FaceMesh = class { setOptions() {} onResults() {} send() {} };
  }
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  try { var __lg = w.document.querySelector("#landGuest"); if (__lg) __lg.click(); var __le = w.document.querySelector("#landEn"); if (__le) __le.click(); } catch (e) {}
  return { dom, w };
}
const tick = (ms) => new Promise((r) => setTimeout(r, ms || 60));
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

async function main() {
  /* ============ Suite A: khung tap + muc thu vien rieng (khong con hop guong) ============
     Đợt dọn code thừa: mã hộp gương cũ đã gỡ nên "hộp gương 1 nút" không còn tồn tại.
     Nút Phát âm duy nhất nay nằm NGOÀI khung tập (màn bài phát âm #phSpeakBtn,
     màn thẻ từ #btnPronounce); khung tập chỉ giữ nút Lưu + ghi chú, nút Xóa hết
     video nằm ở mục thư viện riêng. Vẫn giữ đủ 6 assert, chỉ đổi điểm kiểm tra
     sang đúng vị trí mới của từng thành phần. */
  console.log("\n== Suite A: khung tap + muc thu vien rieng ==");
  {
    const { w } = loadWindow(null, true);
    const slotHtml = w.eval("phPracticeSlotHTML('m')");
    const d2 = w.document.createElement("div");
    d2.innerHTML = slotHtml;
    check("A1 khung tap khong co nut cam/mic rieng nao",
      !d2.querySelector(".mr-start") && !d2.querySelector(".mr-stop") && !d2.querySelector(".mr-mic") && !d2.querySelector(".mr-speak"));
    check("A2 dot bo luu tay 26/10: khung tap KHONG con nut Luu video mau, KHONG con dong giai thich luu tay",
      !d2.querySelector(".mr-save") && !d2.querySelector(".mr-save-note"));
    const libHtml = w.eval("mrLibSectionHTML()");
    const d3 = w.document.createElement("div");
    d3.innerHTML = libHtml;
    check("A3 muc thu vien rieng co nut Xoa het video + khung .mr-lib + dong dem",
      !!d3.querySelector(".mr-clear") && (d3.querySelector(".mr-clear").textContent || "").includes("Xóa hết video")
      && !!d3.querySelector(".mr-lib") && !!d3.querySelector(".mr-lib-count"));
    check("A4 ghi chu noi ro 1 lan bam bat ca camera lan mic + tu chuyen sang cham",
      (d2.querySelector(".mr-status") && (d2.querySelector(".mr-status").textContent || "").includes("camera + mic cùng một lần tập"))
      && htmlSrc.includes("tự chuyển sang chấm khi đã thấy mở mồm"));
    check("A5 khung tap khong con chu Tat camera / Mic kem theo rieng",
      !slotHtml.includes("Tắt camera") && !slotHtml.includes("Mic kèm theo"));
    check("A6 man bai phat am chi co 1 nut Phat am chinh (#phSpeakBtn), khong nut Guong rieng",
      htmlSrc.includes('id="phSpeakBtn"') && !htmlSrc.includes('id="btnMirror"'));
  }

  /* ============ Suite B: 1 nut bat ca hai + tu cham (qua man bai that) ============
     Đợt dọn code thừa: nút .mr-speak trong hộp gương đã chết cùng mã hộp gương cũ.
     Nút Phát âm duy nhất nay là #phSpeakBtn ở màn đầu bài phát âm: bấm = bắt đầu
     camera+mic (mirrorStart), bấm lại = dừng + chấm; tự chấm khi đủ mở mồm +
     âm thanh qua MR.onAutoGrade của màn. Nhãn lúc ghi của màn là "Dừng — Phát âm
     đang ghi" (không còn "Dừng và chấm" của hộp cũ) nên B3 kiểm tra chữ "Dừng". */
  console.log("\n== Suite B: 1 nut bat ca hai + tu cham ==");
  {
    const { w } = loadWindow(null, true);
    const click = (sel) => { const el = w.document.querySelector(sel); if (!el) throw new Error("không thấy " + sel); el.click(); };
    click('.tab[data-tab="roadmap"]');
    click('[data-step="pron1"]');
    const nudge = w.document.querySelector("#nudgeModal");
    if (nudge && nudge.style.display === "flex") click("#nudgeGo");
    const snd = Array.from(w.document.querySelectorAll(".ph-btn")).find((x) => x.dataset.s === "m");
    if (!snd) throw new Error("không thấy nút âm m");
    snd.click();
    const btn = w.document.querySelector("#phSpeakBtn");
    check("B0 tim thay nut Phat am duy nhat trong bai phat am", !!btn);
    btn.click();
    await tick(150);
    check("B1 mot lan bam bat ca camera lan mic",
      !!w.eval("MR.stream") && w.eval("MR.micOn") === true,
      "stream=" + !!w.eval("MR.stream") + " micOn=" + w.eval("MR.micOn"));
    check("B2 co tu-cham duoc bat (autoGradeOn) sau khi bam Phat am",
      w.eval("MR.autoGradeOn") === true);
    check("B3 nut doi nhan Dung trong luc ghi",
      (btn.textContent || "").includes("Dừng"), btn.textContent);
    // Mo mom + nghe duoc am thanh -> tu chuyen sang cham (khong bam them).
    w.eval("MR.mouthOpened=true; MR.audioTranscript='chair'; mrMaybeAutoGrade();");
    await tick(80);
    check("B4 co mo mom + co am thanh thi TU dung, khong can bam them",
      !w.eval("MR.stream") && w.eval("MR.slot") === null,
      "stream=" + !!w.eval("MR.stream"));
    check("B5 nut tro lai nhan Phat am sau khi tu cham",
      (btn.textContent || "").includes("Phát âm"), btn.textContent);
  }

  /* ============ Suite C: thieu dieu kien thi khong tu cham ============ */
  console.log("\n== Suite C: thieu dieu kien thi khong tu cham ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("MR.sessionActive=true; MR.autoGradeOn=true; MR.autoGraded=false; MR.camDenied=false; MR.micDenied=false; MR.mouthOpened=true; MR.audioTranscript=''; MR.onAutoGrade=function(){MR.__fired=true;};");
    w.eval("mrMaybeAutoGrade();");
    check("C1 co mo mom nhung CHUA nghe duoc am thanh thi khong tu cham",
      w.eval("MR.__fired") !== true && w.eval("MR.autoGraded") !== true);
    w.eval("MR.mouthOpened=false; MR.audioTranscript='chair'; mrMaybeAutoGrade();");
    check("C2 co am thanh nhung CHUA mo mom thi khong tu cham",
      w.eval("MR.__fired") !== true && w.eval("MR.autoGraded") !== true);
    w.eval("MR.mouthOpened=true; MR.micDenied=true; mrMaybeAutoGrade();");
    check("C3 mic bi tu choi thi khong tu cham (khong duong lach)",
      w.eval("MR.__fired") !== true && w.eval("MR.autoGraded") !== true);
    w.eval("MR.micDenied=false; MR.camDenied=true; mrMaybeAutoGrade();");
    check("C4 camera bi tu choi thi khong tu cham",
      w.eval("MR.__fired") !== true && w.eval("MR.autoGraded") !== true);
    w.eval("MR.camDenied=false; MR.mouthOpened=true; MR.audioTranscript='chair'; mrMaybeAutoGrade();");
    check("C5 du ca hai + du quyen thi tu cham ngay",
      w.eval("MR.__fired") === true && w.eval("MR.autoGraded") === true);
  }

  /* ============ Suite D: cong tu vung BAT auto-grade (luat moi 17:03 25/10) ============
     Truoc day suite nay khang dinh cong tu vung KHONG bat auto-grade; luat moi
     cua Bui doi nguoc lai: bam Phat am la tu cham khi du mo mom + am thanh,
     AI dat 80/80 thi tu qua the. Doi ca hai assert theo hanh vi moi. */
  console.log("\n== Suite D: cong tu vung BAT auto-grade (luat moi) ==");
  {
    const { w } = loadWindow(null, true);
    w.eval("document.querySelector('#nextBtn') && document.querySelector('#nextBtn').click();");
    const btn = w.document.querySelector("#btnPronounce");
    if (btn) {
      const cardEl = w.document.querySelector("#cardBig");
      const first = cardEl ? cardEl.textContent : null;
      btn.click();
      await tick(150);
      check("D1 cong tu vung BAT auto-grade khi bam Phat am",
        w.eval("MR.autoGradeOn") === true, "autoGradeOn=" + w.eval("MR.autoGradeOn"));
      w.eval("vocabKnownSimulateGrade(90, 90);");
      const cardEl2 = w.document.querySelector("#cardBig");
      /* D2 (sua 27/10, tien le G4e; v107): D2 cu ma hoa luat 17:03 25/10 (phat am dat
         la tu qua ngay). Luat moi hon (Bui 10:38–10:39 26/10) bat dat o buoc
         dau chi ghi nhan, chua qua the. v107: chi ghi nhan la "Phát âm: AI 90/100"
         o tieu de buoc (kiem tra trong #vocabMulti, khong dung body.textContent
         vi no gom ca ma script). */
      check("D2 cong tu vung dat 80/80 o buoc dau chi ghi 'Phát âm: AI 90/100', chua qua the",
        cardEl2 && cardEl2.textContent === first && (w.document.querySelector(".vocab-main") || { textContent: "" }).textContent.includes("Phát âm: AI 90/100"), "card=" + (cardEl2 && cardEl2.textContent));
    } else {
      check("D1 tim nut btnPronounce", false, "khong co #btnPronounce");
      check("D2 (bo qua)", false, "khong co #btnPronounce");
    }
  }

  /* ============ Suite E: net ve guong manh hon truoc ============ */
  console.log("\n== Suite E: net ve guong manh ==");
  {
    const { w } = loadWindow(null, true);
    const host = w.document.createElement("div");
    host.innerHTML = '<video class="mr-video"></video><canvas class="mr-overlay"></canvas>';
    const cv = host.querySelector(".mr-overlay");
    const widths = [];
    const radii = [];
    const fakeCtx = {
      clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {},
      stroke() {}, fill() {},
      arc(x, y, r) { radii.push(r); },
      set lineWidth(v) { widths.push(v); }, get lineWidth() { return widths.length ? widths[widths.length - 1] : 0; },
    };
    cv.getContext = () => fakeCtx;
    const lm = [];
    for (let i = 0; i < 478; i++) lm.push({ x: 0.5, y: 0.5 });
    w.eval("mrDrawFrame")(host, lm);
    const maxW = widths.length ? Math.max.apply(null, widths) : 99;
    const maxDot = radii.length ? Math.max.apply(null, radii) : 99;
    check("E1 net vong moi <= 2.5 (truoc la 4)",
      maxW <= 2.5, "maxLineWidth=" + maxW);
    check("E2 ban kinh cham/mo <= 6 (truoc: cham 8, quang 12)",
      maxDot <= 6, "maxRadius=" + maxDot);
    check("E3 co ve ca vong moi lan cham moc", widths.length >= 2 && radii.length >= 6,
      "widths=" + widths.length + " arcs=" + radii.length);
  }

  /* ============ Suite F: hoi quy F1 — hop guong thu hai van nhan mat ============ */
  console.log("\n== Suite F: hai hop guong, hop thu hai van chay ==");
  {
    const { w } = loadWindow(null, true);
    const mk = () => {
      const slot = w.document.createElement("div");
      w.document.body.appendChild(slot);
      slot.innerHTML = w.eval("phPracticeSlotHTML('æ')");
      return slot;
    };
    const startSlot = (slot) => {
      w.__startSlot = slot;
      w.eval('MR.micWant = true; mirrorStart(__startSlot);');
    };
    const slotA = mk();
    const slotB = mk();
    startSlot(slotA);
    await tick(120);
    startSlot(slotB);
    await tick(120);
    check("F1 bam nut hop thu hai thi BAT chu khong tat (stream van chay, slot hien tai la hop B)",
      !!w.eval("MR.stream") && w.eval("MR.slot") === slotB, "slotIsB=" + (w.eval("MR.slot") === slotB));
    const lm = [];
    for (let i = 0; i < 468; i++) lm.push({ x: 0.5, y: 0.5 });
    lm[234] = { x: 0, y: 0 }; lm[454] = { x: 1, y: 0 };
    lm[61] = { x: 0.325, y: 0 }; lm[291] = { x: 0.675, y: 0 };
    lm[0] = { x: 0.5, y: 0 }; lm[17] = { x: 0.5, y: 0.105 };
    lm[13] = { x: 0.5, y: 0 }; lm[14] = { x: 0.5, y: 0.08 };
    w.eval("mrHandleLandmarks")(slotB, lm);
    const diagB = (slotB.querySelector(".mr-diag").textContent || "");
    check("F2 hop thu hai nhan mat + cham diem (khong ket o cho khung hinh dau tien)",
      /đã thấy/.test(diagB) && /đang chạy/.test(diagB), diagB);
    w.eval("mirrorStop();");
  }

  console.log("\n== TỔNG PRON ONE BUTTON: " + pass + " PASS / " + fail + " FAIL / " + (pass + fail) + " ==");
  if (fail) { console.log("FAILURES: " + failures.join(" | ")); process.exit(1); }
}
main().catch((e) => { console.log("FAIL crash: " + (e && e.stack || e)); process.exit(1); });
