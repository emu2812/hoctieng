/* Test jsdom Web Push nhac hoc
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_webpush.js */
const fs = require("fs");
const { JSDOM } = require("jsdom");
const BASE = "/home/hatch/workspace";
const htmlSrc = fs.readFileSync(BASE + "/ielts-rebuild/index.html", "utf8");
const configSrc = fs.readFileSync(BASE + "/ielts-rebuild/config.js", "utf8");
const contentSrc = fs.readFileSync(BASE + "/ielts-rebuild/content.js", "utf8");
const contentNewSrc = fs.readFileSync(BASE + "/ielts-rebuild/content-new.js", "utf8");
const inlines = [];
const re = /<script>([\s\S]*?)<\/script>/g;
let mm;
while ((mm = re.exec(htmlSrc))) inlines.push(mm[1]);
if (!inlines.length) { console.log("FAIL: không tách được script inline"); process.exit(1); }

function dstr(off) {
  const d = new Date(); d.setDate(d.getDate() + off);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function baseState(extra) {
  const st = { progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false, freeze: { count: 0, used: [], granted: [] } };
  return JSON.stringify(Object.assign(st, extra || {}));
}
function loadWindow(seedStr) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (seedStr) w.localStorage.setItem("ielts_rebuild_v1", seedStr);
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* PIN-B3 v304 S1: nut land da bo; onboarding 1 man chan tab — dat state truc tiep. */
  try { w.eval("authState.authLoading=false; state.authSkipped=true; state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { dom, w };
}
function click(w, sel) {
  const el = w.document.querySelector(sel);
  if (!el) throw new Error("không thấy " + sel);
  el.click();
  return el;
}
function saved(w) { return JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}"); }
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
const tick = () => new Promise((r) => setTimeout(r, 30));

(async () => {
  /* Suite A: mac dinh tat, the co du trong Cua toi */
  console.log("\n== Suite A: mac dinh tat ==");
  {
    const { w } = loadWindow(baseState());
    click(w, '#appSidebarNav [data-tab="mine"]'); w.eval("go('mineSettings')"); await tick(); /* SUA 22/12 v313 GD3 (muc 2): the Nhac hoc doi sang man Cai dat. */
    const mineTxt = w.document.body.textContent || "";
    check("A1 the Nhac hoc co trong Cua toi", !!w.document.querySelector("#pushCard") && mineTxt.includes("Nhắc học (Web Push)"));
    check("A2 mac dinh tat, khong tu xin quyen", mineTxt.includes("Đang tắt") && mineTxt.includes("không tự xin quyền"));
    const timeInp = w.document.querySelector("#pushTimeInp");
    check("A3 gio mac dinh 07:00 (SUA v312 GĐ2-3 D4: nhac sang mac dinh 07:00, truoc 20:00 toi)", timeInp && timeInp.value === "07:00");
    check("A4 du 3 loai nhac, mac dinh bat het", !!w.document.querySelector("#pushTypeSrs") && !!w.document.querySelector("#pushTypePath") && !!w.document.querySelector("#pushTypeCheckin")
      && w.document.querySelector("#pushTypeSrs").checked && w.document.querySelector("#pushTypePath").checked && w.document.querySelector("#pushTypeCheckin").checked);
    check("A5 ghi ro gioi han iOS (cai ve man hinh chinh)", mineTxt.includes("cài web về màn hình chính") && mineTxt.includes("Safari thường"));
    check("A6 ghi ro web tinh khong tu day khi dong trang neu chua bat", mineTxt.includes("không tự đẩy khi đóng trang nếu chưa bật push"));
    check("A7 nut bat/tat hien dung nhan khi tat", (w.document.querySelector("#pushToggleBtn") || {}).textContent === "Bật nhắc học");
  }

  /* Suite B: doi gio + bo chon 1 loai nhac thi luu duoc */
  console.log("\n== Suite B: luu tuy chon ==");
  {
    const { w } = loadWindow(baseState());
    click(w, '#appSidebarNav [data-tab="mine"]'); w.eval("go('mineSettings')"); await tick(); /* SUA 22/12 v313 GD3 (muc 2): the Nhac hoc doi sang man Cai dat. */
    const ti = w.document.querySelector("#pushTimeInp");
    ti.value = "07:30";
    ti.dispatchEvent(new w.Event("change", { bubbles: true }));
    const cb = w.document.querySelector("#pushTypePath");
    cb.checked = false;
    cb.dispatchEvent(new w.Event("change", { bubbles: true }));
    const sv = saved(w);
    check("B1 gio moi luu duoc", sv.push && sv.push.time === "07:30", JSON.stringify(sv.push));
    check("B2 bo chon loai nhac luu duoc", sv.push && sv.push.types && sv.push.types.path === false && sv.push.types.srs === true);
    check("B3 doi tuy chon khong tu bat nhac", sv.push && sv.push.enabled === false);
  }

  /* Suite C: noi dung nhac tu du lieu that + chi nhac 1 lan/ngay */
  console.log("\n== Suite C: noi dung nhac ==");
  {
    const hard = {};
    hard["q:test1"] = { kind: "quiz", q: "cau sai test", a: "A", fails: 3, due: dstr(-1) };
    const seed = baseState({ hard: hard, push: { enabled: true, time: "20:00", types: { srs: true, path: true, checkin: true }, permission: "default", subscribed: false, lastLocalDay: "" } });
    const { w } = loadWindow(seed);
    const txt = w.pushReminderText();
    check("C1 nhac co muc den han", typeof txt === "string" && txt.includes("đến hạn"), String(txt));
    check("C2 nhac co diem danh khi chua diem danh", typeof txt === "string" && txt.includes("điểm danh"), String(txt));
    check("C3 nhac co hoc tiep buoc dang do", typeof txt === "string" && txt.includes("Học tiếp:"), String(txt));
    // Luu y: render() luc mo web da goi pushShowTodayReminder() mot lan,
    // nen o day lan nhac trong ngay da duoc tieu thu ngay khi load.
    check("C4 mo web da nhac 1 lan va ghi ngay", saved(w).push && saved(w).push.lastLocalDay === dstr(0));
    const again = w.pushShowTodayReminder();
    check("C5 cung ngay goi lai thi khong nhac nua", again === false);
    // Ngay hom sau mo lai web thi nhac lai duoc.
    const seed2 = baseState({ hard: hard, push: { enabled: true, time: "20:00", types: { srs: true, path: true, checkin: true }, permission: "default", subscribed: false, lastLocalDay: dstr(-1) } });
    const w2 = loadWindow(seed2).w;
    check("C4b sang ngay moi mo web thi nhac lai va ghi ngay moi", saved(w2).push && saved(w2).push.lastLocalDay === dstr(0));
    const off = w.eval("state.push.enabled=false; pushReminderText()");
    check("C6 tat nhac thi khong co noi dung nhac", off === null);
  }

  /* Suite D: bat nhac khi trinh duyet khong ho tro push -> nhac tai cho, khong vo */
  console.log("\n== Suite D: fallback khi khong ho tro ==");
  {
    const { w } = loadWindow(baseState());
    const can = w.pushCanRegister();
    check("D1 jsdom khong co Notification/serviceWorker nen can.ok=false", can.ok === false, JSON.stringify(can));
    click(w, '#appSidebarNav [data-tab="mine"]'); w.eval("go('mineSettings')"); await tick(); /* SUA 22/12 v313 GD3 (muc 2): the Nhac hoc doi sang man Cai dat. */
    click(w, "#pushToggleBtn");
    await tick();
    const sv = saved(w);
    check("D2 bat nhac thanh cong o che do tai cho (enabled=true, subscribed=false)", sv.push && sv.push.enabled === true && sv.push.subscribed === false, JSON.stringify(sv.push));
    const mineTxt = w.document.body.textContent || "";
    check("D3 trang thai ghi ro nhac tai cho, khong hua push khi dong trang", mineTxt.includes("nhắc tại chỗ"));
    check("D4 khoa PUBLIC VAPID co trong code (khong phai khoa bi mat)", typeof w.PUSH_VAPID_PUBLIC === "string" && w.PUSH_VAPID_PUBLIC.length > 40);
    check("D5 doi VAPID sang Uint8Array dung do dai P-256 (65 byte)", w.pushUrlB64ToUint8Array(w.PUSH_VAPID_PUBLIC).length === 65);
  }

  /* Suite E: quyen bi trinh duyet chan -> bao ro cach bat lai, khong bat duoc */
  console.log("\n== Suite E: quyen bi chan ==");
  {
    const { w } = loadWindow(baseState());
    w.Notification = { permission: "denied" };
    click(w, '#appSidebarNav [data-tab="mine"]'); w.eval("go('mineSettings')"); await tick(); /* SUA 22/12 v313 GD3 (muc 2): the Nhac hoc doi sang man Cai dat. */
    click(w, "#pushToggleBtn");
    await tick();
    const sv = saved(w);
    check("E1 quyen denied thi khong bat duoc", !sv.push || sv.push.enabled === false);
    const mineTxt = w.document.body.textContent || "";
    check("E2 trang thai ghi ro trinh duyet dang chan + cach bat lai", mineTxt.includes("đang chặn thông báo") && mineTxt.includes("thanh địa chỉ"));
  }

  /* Suite F: nhac tai cho cu khong bi pha */
  console.log("\n== Suite F: dai on + diem danh cu van con ==");
  {
    const hard = {};
    hard["q:test2"] = { kind: "quiz", q: "cau sai test 2", a: "A", fails: 1, due: dstr(0) };
    const { w } = loadWindow(baseState({ hard: hard }));
    const homeTxt = w.document.body.textContent || "";
    check("F1 man chinh van co dai muc den han on", homeTxt.includes("mục đến hạn ôn"));
    check("F2 man chinh van co dai dong bang chuoi", homeTxt.includes("Đóng băng chuỗi"));
    click(w, '#appSidebarNav [data-tab="mine"]');
    const mineTxt = w.document.body.textContent || "";
    check("F3 Cua toi van co nut diem danh", mineTxt.includes("Điểm danh hôm nay"));
    check("F4 Cua toi van co the dong bang mien phi", mineTxt.includes("Đóng băng chuỗi (miễn phí)"));
  }

  console.log("\nTOTAL " + (pass + fail) + " PASS " + pass + " FAIL " + fail);
  if (fail) { console.log("FAILURES: " + failures.join(", ")); process.exit(1); }
})();
