/* Test jsdom noi web vao ham may chu (ai-tutor roadmap + push-subscribe)
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_web_wiring.js */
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
  return { dom, w };
}
function fakeClient(withSession) {
  return { auth: { getSession: () => Promise.resolve(withSession ? { data: { session: { access_token: "tok123" } } } : { data: { session: null } }) } };
}
function mockFetch(w, handler) {
  const captured = [];
  w.fetch = (url, opts) => {
    let body = null;
    try { body = JSON.parse(opts.body || "{}"); } catch (e) {}
    captured.push({ url: String(url), body });
    return Promise.resolve(handler(body));
  };
  return captured;
}
function okResp(data) { return { ok: true, status: 200, json: () => Promise.resolve(data) }; }
function errResp(status, data) { return { ok: false, status, json: () => Promise.resolve(data) }; }
let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " :: " + extra : "")); }
}
const tick = () => new Promise((r) => setTimeout(r, 30));

(async () => {
  console.log("\n== Suite A: roadmap goi dung mode, duong JSON ==");
  {
    const { w } = loadWindow(baseState());
    w.__supabaseReady = Promise.resolve(fakeClient(true));
    const cap = mockFetch(w, () => okResp({ reply: "BUOC TIEP THEO: hoc bai tiep theo." }));
    const r = await w.eval('callAiTutorRoadmap("Trình độ: đã xong 3/20 bước. Phần yếu nhất: Nghe.")');
    check("A1 roadmap tra ve reply", r === "BUOC TIEP THEO: hoc bai tiep theo.", String(r));
    check("A2 gui dung mode roadmap, khong stream", cap.length === 1 && cap[0].body.mode === "roadmap" && !cap[0].body.stream, JSON.stringify(cap[0] && cap[0].body));
    check("A3 context mang tom tat tien trinh that", (cap[0].body.context || "").includes("đã xong 3/20") && (cap[0].body.context || "").includes("Nghe"), cap[0].body.context);
    check("A4 goi dung ham ai-tutor", (cap[0].url || "").includes("/functions/v1/ai-tutor"), cap[0].url);
  }
  console.log("\n== Suite B: roadmap 403 vip_required hien dung thong bao VIP ==");
  {
    const { w } = loadWindow(baseState());
    w.__supabaseReady = Promise.resolve(fakeClient(true));
    mockFetch(w, () => errResp(403, { error: "vip_required", message: "Tính năng soạn lộ trình riêng chỉ mở cho tài khoản VIP do quản trị viên cấp." }));
    let err = "";
    try { await w.eval('callAiTutorRoadmap("tóm tắt")'); } catch (e) { err = String(e && e.message || e); }
    check("B1 403 vip_required tra thong bao VIP", err.includes("VIP"), err);
    check("B2 khong roi ve loi khoa chung chung", !err.includes("Khóa AI không còn hợp lệ"), err);
  }
  {
    const { w } = loadWindow(baseState());
    w.__supabaseReady = Promise.resolve(fakeClient(true));
    mockFetch(w, () => errResp(403, { error: "vip_required" }));
    let err = "";
    try { await w.eval('callAiTutorRoadmap("tóm tắt")'); } catch (e) { err = String(e && e.message || e); }
    check("B3 403 khong co message van co cau VIP mac dinh", err.includes("VIP"), err);
  }
  console.log("\n== Suite C: roadmap chua dang nhap thi bao dang nhap ==");
  {
    const { w } = loadWindow(baseState());
    w.__supabaseReady = Promise.resolve(fakeClient(false));
    let err = "";
    try { await w.eval('callAiTutorRoadmap("tóm tắt")'); } catch (e) { err = String(e && e.message || e); }
    check("C1 chua dang nhap thi bao can dang nhap", err.includes("đăng nhập"), err);
  }
  console.log("\n== Suite D: vipComposePath dau-cuoi ==");
  {
    const { w } = loadWindow(baseState());
    w.__supabaseReady = Promise.resolve(fakeClient(true));
    mockFetch(w, () => okResp({ reply: "BUOC TIEP THEO: on bai Nghe." }));
    /* SUA 02/11 VIP 4a: gọi trực tiếp không qua form thì dùng chẩn đoán đã lưu. */
    w.eval("state.pathDiag={level:'Band 5,0',target:'6,5',minutes:'30'}; vipComposePath()");
    await tick(); await tick();
    const pp = w.eval("state.personalPath");
    check("D1 vipComposePath luu ban AI (source ai)", pp && pp.source === "ai", JSON.stringify(pp));
    check("D2 ban AI hien trong note, khong con dong cho mo rong", pp && (pp.note || "").includes("BUOC TIEP THEO") && !(pp.note || "").includes("chờ mở rộng"), pp && pp.note);
  }
  {
    const { w } = loadWindow(baseState());
    w.__supabaseReady = Promise.resolve(fakeClient(true));
    mockFetch(w, () => errResp(403, { error: "vip_required", message: "Tính năng soạn lộ trình riêng chỉ mở cho tài khoản VIP do quản trị viên cấp." }));
    /* SUA 02/11 VIP 4a: gọi trực tiếp không qua form thì dùng chẩn đoán đã lưu. */
    w.eval("state.pathDiag={level:'Band 5,0',target:'6,5',minutes:'30'}; vipComposePath()");
    await tick(); await tick();
    const pp = w.eval("state.personalPath");
    check("D3 vipComposePath khi 403 luu loi VIP, khong vo", pp && pp.source === "ai-error" && (pp.note || "").includes("VIP"), JSON.stringify(pp));
  }
  console.log("\n== Suite E: pushServerSync / pushServerDelete ==");
  {
    const { w } = loadWindow(baseState());
    w.__supabaseReady = Promise.resolve(fakeClient(true));
    const cap = mockFetch(w, () => okResp({ ok: true, action: "upsert" }));
    w.eval('state.push = { enabled: true, subscribed: true, serverSynced: false, endpoint: "https://push.example/abc", pushKeys: { p256dh: "k1", auth: "a1" }, time: "21:30", types: { srs: true, path: false, checkin: true }, permission: "granted", lastLocalDay: "" };');
    const ok = await w.eval("pushServerSync()");
    check("E1 upsert tra true va danh dau serverSynced", ok === true && w.eval("state.push.serverSynced") === true, String(ok));
    check("E2 payload upsert dung endpoint + gio + loai nhac", cap.length === 1 && cap[0].body.action === "upsert" && cap[0].body.subscription.endpoint === "https://push.example/abc" && cap[0].body.subscription.keys.p256dh === "k1" && cap[0].body.prefs.time === "21:30" && cap[0].body.prefs.types.path === false, JSON.stringify(cap[0] && cap[0].body));
    check("E3 goi dung ham push-subscribe", (cap[0].url || "").includes("/functions/v1/push-subscribe"), cap[0].url);
    const cap2 = mockFetch(w, () => okResp({ ok: true, action: "delete" }));
    await w.eval("pushServerDelete()");
    check("E4 delete gui dung endpoint", cap2.length === 1 && cap2[0].body.action === "delete" && cap2[0].body.endpoint === "https://push.example/abc", JSON.stringify(cap2[0] && cap2[0].body));
  }
  {
    const { w } = loadWindow(baseState());
    w.__supabaseReady = Promise.resolve(fakeClient(false));
    let err = "";
    try { await w.eval("pushServerCall({action:'upsert'})"); } catch (e) { err = String(e && e.message || e); }
    check("E5 pushServerCall chua dang nhap thi bao dang nhap", err.includes("đăng nhập"), err);
  }
  console.log("\n== Suite F: pushToggle tat thi goi xoa server; luat cu con nguyen ==");
  {
    const { w } = loadWindow(baseState());
    w.__supabaseReady = Promise.resolve(fakeClient(true));
    const cap = mockFetch(w, () => okResp({ ok: true, action: "delete" }));
    w.eval('state.push = { enabled: true, subscribed: true, serverSynced: true, endpoint: "https://push.example/abc", pushKeys: null, time: "20:00", types: { srs: true, path: true, checkin: true }, permission: "granted", lastLocalDay: "" };');
    await w.eval("pushToggle()");
    await tick();
    check("F1 tat nhac thi enabled false", w.eval("state.push.enabled") === false);
    check("F2 tat nhac co goi delete len may chu", cap.some((c) => c.body.action === "delete" && c.body.endpoint === "https://push.example/abc"), JSON.stringify(cap.map((c) => c.body)));
  }
  {
    const { w } = loadWindow(baseState());
    w.eval("document.querySelector('.tab[data-tab=\"mine\"]') && 0;");
    check("F3 khong con nut Guong rieng trong code the tu", !htmlSrc.includes('id="btnMirror"') && !htmlSrc.includes("vocabMirrorSlot"));
    check("F4 khong con dong cho mo rong may chu", !htmlSrc.includes("chờ mở rộng máy chủ"));
    check("F5 the tu khong co nhan Da/Chua thuoc dang nut (dong ban do 44 am cu + comment luat thi khong tinh)", !htmlSrc.includes(">Đã thuộc<") && !htmlSrc.includes(">Chưa thuộc<") && !htmlSrc.includes('id="btnKnown"'));
  }
  console.log("\n== TỔNG WEB WIRING: " + pass + " PASS / " + fail + " FAIL ==");
  process.exit(fail ? 1 : 0);
})();
