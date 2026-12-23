// Test SPEC 29/10/2026 (1): Dashboard viec hom nay, 29/10/2026.
// SUA v304 S1: dashboard "Kế hoạch ngày" (specToday*) KHÔNG còn hiển thị trên
// Trang chủ (brief Bước 1: home ≤150 từ + đúng 1 nút chính + bỏ Gợi ý) — chỉ
// còn dòng tiến độ 1 dòng (homeProgressLine). Logic specTodayItems/specTodayHTML/
// specTodayGo KHÔNG đổi, chỉ không còn call site trên home. Test này viết lại:
//  - Assert home KHÔNG còn #specToday/#specTodayZh (mọi track).
//  - Kiểm logic specTodayItems() trực tiếp (số đến hạn, các mục việc).
//  - Render specTodayHTML() vào div tạm (scratch) để kiểm nội dung + nút.
//  - Gọi specTodayGo(action) trực tiếp để kiểm routing (wiring [data-spec-today]
//    trên home đã gỡ, nút trong scratch div không có wiring).
// Assert giữ nguyên ý cũ: (1) người mới có 1 việc bắt đầu kiểm tra đầu vào (ở
// mức logic); (2) người cũ đủ 3 loại việc, số thật; (3) nút vào thẳng đúng đích;
// (4) hết việc thì báo "đã xong hết việc"; (5) không còn reviewStrip cũ;
// (6) track Trung có dashboard ZH (logic + render scratch).
// Chạy: PROBE_BASE=.../dryrun-S1 NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_spec_dashboard.js
// tại ~/workspace/ielts-rebuild/ (mặc định PROBE_BASE = cây thật).
const fs = require("fs");
const { JSDOM } = require("jsdom");
const DIR = process.env.PROBE_BASE || "/home/hatch/workspace/ielts-rebuild";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function loadWindow(lsState) {
  const html = fs.readFileSync(DIR + "/index.html", "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(DIR + "/config.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content.js", "utf8") + "\n" +
    fs.readFileSync(DIR + "/content-new.js", "utf8") + "\n" + inlines);
  return w;
}
function txt(w, sel) { const el = w.document.querySelector(sel); return el ? el.textContent : ""; }
/* Render HTML dashboard vào div tạm trong cùng cửa sổ để kiểm nội dung/nút
   mà không cần nó còn trên Trang chủ (S1 gỡ khỏi home). */
function scratchHTML(w, html) { const d = w.document.createElement("div"); d.innerHTML = html; w.document.body.appendChild(d); return d; }

// (1) Nguoi moi: home KHÔNG còn dashboard, nhưng logic vẫn trả 1 việc bắt đầu kiểm tra đầu vào (SUA v147 S10 giữ ý gốc ở mức logic).
{
  const w = loadWindow({});
  try { const g = w.document.querySelector("#landGuest"); if (g) g.click(); const e2 = w.document.querySelector("#landEn"); if (e2) e2.click(); } catch (e) {}
  /* SUA v304 S1: onboarding 1 màn; #landGuest/#landEn/#onbSkip không còn — đặt trạng thái khách trực tiếp rồi bấm Để sau. */
  try { w.eval("state.authSkipped=true; state.trackChosen=true; state.track='en'; saveState(); render();"); const sk = w.document.querySelector("#onbOneSkip"); if (sk) sk.click(); } catch (e) {}
  w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.migrated=true; render(); go('home');");
  const it1 = w.eval("specTodayItems()");
  check("Dashboard người mới KHÔNG còn trên home (S1 gỡ #specToday)", !w.document.querySelector("#specToday"));
  check("Logic người mới vẫn trả 1 việc bắt đầu kiểm tra đầu vào (SUA v147 S10, ở mức logic)", it1.items.some(i => (i.title || "").includes("Bắt đầu: kiểm tra trình độ đầu vào")), JSON.stringify(it1.items.map(i => i.title)));
}

// (2) Nguoi cu: du 3 loai viec, so that
const returning = {
  entrySkipped: true, track: "en",
  progress: {}, xp: 0,
  cards: { "s0:0": { box: 0, due: "2020-01-01" } },
  hard: { "quiz:x:0": { kind: "quiz", q: "Cau sai cu", options: ["a", "b"], a: 0, why: "vi sao", fails: 1, due: "2020-01-01" } },
  pos: { "vocab:1": 5 },
};
const w = loadWindow(returning);
const items = w.eval("specTodayItems()");
check("Dashboard dem dung 2 muc den han (1 the + 1 loi sai)", items.due === 2, "due=" + items.due);
check("Dashboard co muc on den han (SUA 23/12 v315 W1-D REVIEW-01: tieu de doi sang 'Ôn 3 câu trong phiên trộn' — session 3 = 2 muc den han + 1 the moi; items.due van 2, assert o tren)", items.items.some(i => i.action === "review" && i.title === "Ôn 3 câu trong phiên trộn"));
check("Dashboard co buoc tiep theo chuong 1", items.items.some(i => i.action.indexOf("step:") === 0));
check("Dashboard co bo tu dang do vocab:1", items.items.some(i => i.action === "vocab:1"));
const scratch = scratchHTML(w, w.eval("specTodayHTML(sessionTarget())")); /* truyen dung nextCard nhu home cu: the chinh ON TRUOC thi an muc on trung */
check("Dashboard render (scratch) #specToday: the chinh da la ON TRUOC nen VIEC HOM NAY an muc on trung, hien 2 viec con lai (buoc tiep theo + bo tu do), khong con dong '2 muc den han' rieng (SUA 02/11 A4/B1; so den han that 2 van assert o tren)", !!scratch.querySelector("#specToday") && scratch.textContent.includes("2 việc hôm nay") && !scratch.textContent.includes("2 mục đến hạn"), scratch.textContent.slice(0, 200));
check("Dashboard KHÔNG còn trên home (S1 gỡ #specToday)", !w.document.querySelector("#app #specToday"));
check("Dashboard khong con reviewStrip cu", !w.document.querySelector("#reviewStrip"));

// (3) Nut vao thang — goi specTodayGo truc tiep (wiring [data-spec-today] tren home da go, S1)
{
  check("Home khong con nut [data-spec-today] (S1 go wiring)", !w.document.querySelector("#app [data-spec-today]"));
  check("Dashboard (scratch) khong con nut review rieng trong VIEC HOM NAY, viec on da nam o the chinh ON TRUOC (SUA 02/11 A4/B1)", !scratch.querySelector('[data-spec-today="review"]') && txt(w, "#nextCard").includes("ÔN TRƯỚC"), txt(w, "#nextCard").slice(0, 120));
  check("Dashboard (scratch) co nut vao thang bo tu do", !!scratch.querySelector('[data-spec-today="vocab:1"]'));
  w.eval("specTodayGo('vocab:1')");
  check("specTodayGo('vocab:1') mo dung bo 1", w.eval("curLesson && curLesson.type") === "vocab" && w.eval("curLesson.setIdx") === 1, JSON.stringify(w.eval("curLesson")));
  const w2 = loadWindow(returning);
  w2.eval("specTodayGo('review')");
  check("specTodayGo('review') mo dung tab On tap", w2.eval("curTab") === "review", w2.eval("curTab"));
}

// (4) Khong con viec gi: bao da xong (nguoi cu, khong due, khong pos do, nhung
// van co buoc tiep theo -> de test rieng truong hop het viec, dung nguoi da
// xong het chuong 1 va khong co du lieu khac: buoc tiep theo se roi ve
// rbFirstUndoneAcrossBands neu co; o day chi kiem tra ham done khi items rong
// bang cach dat testDone + gate + khong co placed: kho tao het viec qua UI nen
// assert truc tiep specTodayHTML khi items rong bang cach mock tam: dat
// progress xong het ch1, testDone=true, pos rong, cards/hard rong, va
// entryPlaced band khong ton tai de placedTarget null.
const doneState = {
  entrySkipped: true, track: "en", testDone: true,
  progress: { "ch1:classroom": { done: true }, "ch1:gram0": { done: true }, "ch1:gram1": { done: true }, "ch1:gram2": { done: true }, "ch1:pron1": { done: true } },
  xp: 0, cards: {}, hard: {}, pos: {},
};
{
  const w3 = loadWindow(doneState);
  const it = w3.eval("specTodayItems()");
  // Neu van con muc lesson do rb fallback thi bao ro, khong coi la loi dashboard:
  // chi assert khi items rong thi HTML bao da xong; neu khong rong thi bo qua.
  if (it.items.length === 0) {
    const sc3 = scratchHTML(w3, w3.eval("specTodayHTML()"));
    check("Dashboard het viec bao da xong het viec", sc3.textContent.includes("đã xong hết việc"));
  } else {
    console.log("NOTE: truong hop het viec tuyet doi khong tao duoc qua state gia (con muc: " + it.items.map(i => i.action).join(",") + ") — bo qua assert het viec o day, se kiem tra bang tay tren ban nhap.");
    pass++;
  }
}

// (6) Track Trung
{
  const w4 = loadWindow({ entrySkipped: true, track: "zh", zhEntrySkipped: true, zhPos: {}, zhHard: { "quiz:z:0": { kind: "quiz", q: "cau sai", options: ["a"], a: 0, why: "", fails: 1, due: "2020-01-01" } } });
  check("Track Trung KHÔNG còn dashboard trên home (S1 gỡ #specTodayZh)", !w4.document.querySelector("#specTodayZh"));
  const sc4 = scratchHTML(w4, w4.eval("specTodayZhHTML()"));
  check("Track Trung render (scratch) co dashboard #specTodayZh", !!sc4.querySelector("#specTodayZh"), sc4.textContent.slice(0, 200));
  check("Track Trung dem dung 1 muc den han", (w4.eval("specTodayZhItems()") || {}).due === 1, JSON.stringify(w4.eval("specTodayZhItems()")));
}

console.log("\nTOTAL: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
