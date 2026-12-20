/* Test jsdom dong bo khoa moi len tai khoan (U8 + mems + plan + pushOpts)
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_sync_new_keys.js */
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

function loadWindow(seedStr) {
  const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
  if (seedStr) w.localStorage.setItem("ielts_rebuild_v1", seedStr);
  w.eval(configSrc + "\n" + contentSrc + "\n" + contentNewSrc + "\n" + inlines.join("\n"));
  return { dom, w };
}
function seedState(extra) {
  const base = { progress: {}, cards: {}, hard: {}, xp: 0, checkin: {}, studyLog: {}, savedWords: {}, goal: 30, pos: {}, skipped: [], phDone: {}, testDone: false, xpClaimed: {}, migrated: false, freeze: { count: 0, used: [], granted: [] } };
  return JSON.stringify(Object.assign(base, extra || {}));
}
let pass = 0, fail = 0;
const failures = [];
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; failures.push(name); console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}

/* Suite A: gop khach -> tai khoan, hop nhat khong mat muc nao */
console.log("\n== Suite A: merge guest -> account ==");
{
  const { w } = loadWindow(seedState({}));
  const guest = {
    progress: { "ch1:classroom": { done: true } }, cards: {}, hard: {}, xp: 50,
    u8: { cls: "classroom", appeals: [{ ctx: "a", text: "x", at: 1 }], stars: { lesson1: { s1: "guest-s1", s2: "", wish: "", at: 1 } }, chest: { unit1: { xp: 20, at: 1 } }, savedPhrases: { p1: { en: "p1" } }, coachAi: "guest-ai" },
    mems: { k1: "m1", k2: "guest" }, plan: { band: "6.0", date: "2027-01-01" },
    push: { enabled: false, time: "21:00", types: { srs: true, path: false, checkin: true }, permission: "default", subscribed: false, lastLocalDay: "" }
  };
  const acc = {
    progress: {}, cards: {}, hard: {}, xp: 200,
    u8: { cls: null, appeals: [{ ctx: "b", text: "y", at: 2 }], stars: { lesson1: { s1: "acc-s1", s2: "", wish: "", at: 2 }, lesson2: { s1: "acc2", s2: "", wish: "", at: 2 } }, chest: { unit2: { xp: 20, at: 2 } }, savedPhrases: { p2: { en: "p2" } }, coachAi: "" },
    mems: { k2: "account", k3: "m3" }, plan: null,
    pushOpts: { time: "19:30", types: { srs: false, path: true, checkin: true } }
  };
  const m = w.eval("mergeGuestIntoAccount(" + JSON.stringify(guest) + ", " + JSON.stringify(acc) + ")");
  const st = m.state;
  check("A1 khang nghi hop nhat du ca hai phia", st.u8.appeals.length === 2, JSON.stringify(st.u8.appeals));
  check("A2 two stars trung khoa lay tai khoan, khoa rieng giu ca hai", st.u8.stars.lesson1.s1 === "acc-s1" && !!st.u8.stars.lesson2, JSON.stringify(st.u8.stars));
  check("A3 ruong da mo hop nhat du ca hai phia", !!st.u8.chest.unit1 && !!st.u8.chest.unit2, JSON.stringify(st.u8.chest));
  check("A4 cum da luu hop nhat du ca hai phia", !!st.u8.savedPhrases.p1 && !!st.u8.savedPhrases.p2);
  check("A5 lop da chon: tai khoan chua co thi lay khach", st.u8.cls === "classroom", String(st.u8.cls));
  check("A6 coachAi tai khoan trong thi lay khach", st.u8.coachAi === "guest-ai");
  check("A7 meo nho trung khoa lay tai khoan, khoa rieng giu ca hai", st.mems.k1 === "m1" && st.mems.k2 === "account" && st.mems.k3 === "m3", JSON.stringify(st.mems));
  check("A8 ke hoach tai khoan chua co thi lay khach", st.plan && st.plan.band === "6.0");
  check("A9 gio nhac lay tai khoan khi tai khoan da co", st.push.time === "19:30", String(st.push.time));
  check("A10 loai nhac lay tai khoan", st.push.types.srs === false && st.push.types.path === true);
  check("A11 truong gan may duoc giu nguyen (khong dong bo subscription)", st.push.enabled === false && st.push.subscribed === false && st.push.permission === "default");
  /* SUA 28/10 (L6): gop XP CONG DON (khach 50 + tai khoan 200 = 250). */
  check("A12 khoa cu van gop dung (xp cong don 250, progress khach duoc them TRU buoc classroom da reset) (SUA 15/12 v303: merge chay migration L-08, xoa progress ch1:classroom vi noi dung doi 100%; quyet parent 17:50 15/12)", st.xp === 250 && !st.progress["ch1:classroom"]);
}
/* Suite B: tai khoan co ke hoach + khong co pushOpts thi lay dung chieu nguoc */
console.log("\n== Suite B: merge chieu nguoc ==");
{
  const { w } = loadWindow(seedState({}));
  const m = w.eval("mergeGuestIntoAccount({progress:{}, cards:{}, hard:{}, xp:0, plan:null, push:{enabled:true, time:'22:00', types:{srs:true, path:true, checkin:false}, subscribed:true, permission:'granted', lastLocalDay:'2026-10-25'}}, {progress:{}, cards:{}, hard:{}, xp:0, plan:{band:'5.5', date:'2026-12-01'}, pushOpts:null})");
  check("B1 ke hoach lay tai khoan khi tai khoan da co", m.state.plan && m.state.plan.band === "5.5");
  check("B2 pushOpts tai khoan chua co thi lay gio/loai nhac cua khach", m.state.push.time === "22:00" && m.state.push.types.checkin === false);
  check("B3 truong gan may cua khach van giu (subscribed/permission)", m.state.push.subscribed === true && m.state.push.permission === "granted");
  const m2 = w.eval("mergeGuestIntoAccount({progress:{}, cards:{}, hard:{}, xp:10}, {progress:{}, cards:{}, hard:{}})");
  check("B4 merge khong co khoa moi thi khong vo (mac dinh rong)", !!m2.state.u8 && Array.isArray(m2.state.u8.appeals) && !!m2.state.mems && m2.state.plan === null);
}

/* Suite C: syncPush day du hang moi, khong day vip, khong day truong gan may */
console.log("\n== Suite C: syncPush ==");
(async () => {
  const { w } = loadWindow(seedState({
    xp: 120, u8: { cls: "classroom", appeals: [], stars: {}, chest: {}, savedPhrases: {}, coachAi: "" },
    mems: { k1: "m1" }, plan: { band: "6.0", date: "2027-01-01" },
    push: { enabled: true, time: "20:30", types: { srs: true, path: false, checkin: true }, permission: "granted", subscribed: true, lastLocalDay: "2026-10-25" }
  }));
  let captured = null;
  const fakeClient = {
    auth: { getSession: () => Promise.resolve({ data: { session: { user: { id: "u1" } } } }) },
    from: (table) => ({
      upsert: (rows) => { if (table === "progress") captured = rows; return Promise.resolve({}); },
      select: () => Promise.resolve({ data: [] })
    })
  };
  w.__supabaseReady = Promise.resolve(fakeClient);
  const ok = await w.eval("syncPush()");
  check("C1 syncPush tra ve true", ok === true, String(ok));
  const byKey = {};
  (captured || []).forEach((r) => { byKey[r.section + ":" + r.item_key] = r.state; });
  check("C2 co hang rb:u8", !!byKey["rb:u8"] && byKey["rb:u8"].cls === "classroom");
  check("C3 co hang rb:mems", !!byKey["rb:mems"] && byKey["rb:mems"].k1 === "m1");
  check("C4 co hang rb:plan", !!byKey["rb:plan"] && byKey["rb:plan"].band === "6.0");
  check("C5 co hang rb:pushOpts chi gom time + types", !!byKey["rb:pushOpts"] && byKey["rb:pushOpts"].time === "20:30" && byKey["rb:pushOpts"].types.path === false && !("subscribed" in byKey["rb:pushOpts"]) && !("enabled" in byKey["rb:pushOpts"]) && !("permission" in byKey["rb:pushOpts"]), JSON.stringify(byKey["rb:pushOpts"]));
  check("C6 khoa cu van du (meta:xp, meta:freeze, rb:progress)", !!byKey["meta:xp"] && byKey["meta:xp"].total === 120 && !!byKey["meta:freeze"] && !!byKey["rb:progress"]);
  check("C7 KHONG day vip", !(captured || []).some((r) => r.item_key === "vip"));

  /* Suite D: khach (khong session) thi syncPush false, du lieu may con nguyen */
  console.log("\n== Suite D: guest khong dong bo ==");
  const fakeGuest = {
    auth: { getSession: () => Promise.resolve({ data: { session: null } }) },
    from: () => ({ upsert: () => Promise.resolve({}), select: () => Promise.resolve({ data: [] }) })
  };
  w.__supabaseReady = Promise.resolve(fakeGuest);
  const okGuest = await w.eval("syncPush()");
  check("D1 khach thi syncPush tra ve false", okGuest === false, String(okGuest));
  const saved = JSON.parse(w.localStorage.getItem("ielts_rebuild_v1") || "{}");
  check("D2 du lieu may van con nguyen khi khong dong bo duoc", !!saved.u8 && !!saved.mems && !!saved.plan, JSON.stringify(Object.keys(saved)));

  /* Suite E: the Nhac hoc ghi ro dang ky push gan tung may */
  console.log("\n== Suite E: ghi chu giao dien ==");
  w.eval("document.querySelector('#appSidebarNav [data-tab=\"mine\"]').click()");
  const mineTxt = w.document.body.textContent || "";
  check("E1 the Nhac hoc ghi ro gio/loai nhac dong bo, dang ky gan tung may", mineTxt.includes("Giờ nhắc và loại nhắc đồng bộ theo tài khoản") && mineTxt.includes("đăng ký push gắn với từng máy"));

  console.log("\nTOTAL " + pass + " PASS / " + fail + " FAIL");
  if (fail) { console.log("FAILURES: " + failures.join(", ")); process.exit(1); }
})().catch((e) => { console.log("FAIL harness :: " + (e && e.stack || e)); process.exit(1); });
