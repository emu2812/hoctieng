// Audit Tai khoan / Cua toi / Giao tiep ban dia / mock (chi doc + probe, KHONG sua file web).
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node probe_audit_luyentap_account.js
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
let FAIL = 0;
function check(name, ok, extra) { if (ok) console.log("  OK " + name); else { FAIL++; console.log("  FAIL " + name, extra || ""); } }
function note(name, val) { console.log("  NOTE " + name + ": " + val); }
const qa = (w, s) => [...w.document.querySelectorAll(s)];
const ev = (w, code) => w.eval(code);
function loadWindowRaw() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  return w;
}
function loadWindowGuest() {
  const w = loadWindowRaw();
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}

console.log("== Man vao: dang nhap / dang ky / khach ==");
{
  const w = loadWindowRaw();
  const lg = w.document.querySelector("#landGuest");
  const ll = w.document.querySelector("#landLogin");
  note("nut khach #landGuest", lg ? lg.textContent.trim() : "KHONG CO");
  note("nut dang nhap #landLogin", ll ? ll.textContent.trim() : "KHONG CO");
  note("co nut dang ky rieng?", !!w.document.querySelector("#landRegister,#introRegister,#accRegister") ? "CO" : "KHONG THAY");
  const bodyTxt = w.document.body.textContent;
  note("man vao co chu 'khach'?", /khách/i.test(bodyTxt) ? "CO" : "KHONG");
  if (lg) lg.click();
  ev(w, "go('home')");
  const banner = w.document.querySelector("#previewBanner");
  note("banner khach sau khi bam khach", banner ? banner.textContent.trim().slice(0, 130) : "KHONG CO");
}

console.log("== Cua toi: XP / cap / so lieu co phai mot nguon that? ==");
{
  const w = loadWindowGuest();
  ev(w, "go('mine')");
  const t0 = w.document.querySelector("#app").textContent;
  note("Cua toi (XP=0): co so 0 XP?", /0 XP/.test(t0) ? "CO" : "KHONG (xem doan duoi)");
  const xpLine = (t0.match(/.{0,25}XP.{0,25}/g) || []).slice(0, 4);
  note("cac dong co chu XP (XP=0)", JSON.stringify(xpLine));
  // Seed XP=150 + 3 the box>=1 + 2 muc kho mo -> so hien phai khop
  ev(w, "state.xp = 150; state.cards = {'s0:0':{box:2},'s0:1':{box:1},'s0:2':{box:0}}; state.hard = {a:{done:false}, b:{done:false}, c:{done:true}};");
  ev(w, "go('mine')");
  const t1 = w.document.querySelector("#app").textContent;
  note("Cua toi (XP=150): co '150 XP'?", /150 XP/.test(t1) ? "CO" : "KHONG");
  note("Cua toi co 'Chua co bai kiem tra' (khong so mau)?", /Chưa có bài kiểm tra/.test(t1) ? "CO" : "KHONG");
  // Moc thi thu + nhan May uoc luong / Tu danh gia
  ev(w, "state.phaseExams = [{phase:1, date:'2026-10-30', listening:{band:5}, reading:{band:5.5}, speaking:{band:5, aiScore:null}, writing:{band:5, ai:true}}]; state.mockTests = [{milestone:'5.5', date:'2026-10-30', listen:5, read:5.5, write:5, speak:5, overall:5}];");
  ev(w, "go('mine')");
  const t2 = w.document.querySelector("#app").textContent;
  note("co nhan '(May uoc luong)' cho Viet AI?", /Máy ước lượng/.test(t2) ? "CO" : "KHONG");
  note("co nhan '(Tu danh gia)' cho Noi?", /Tự đánh giá/.test(t2) ? "CO" : "KHONG");
  note("co moc thi thu 5,5?", /Mốc đã thi thử/.test(t2) ? "CO" : "KHONG");
  note("co dong 'Band uoc luong de tham khao'?", /Band ước lượng để tham khảo/.test(t2) ? "CO" : "KHONG");
}

console.log("== Quen mat khau: dem nguoc 60 giay ==");
(async function () {
  const w = loadWindowGuest();
  ev(w, "go('mine')");
  const btn = w.document.querySelector("#accForgot");
  const wait = w.document.querySelector("#accForgotWait");
  note("co nut #accForgot?", btn ? btn.textContent.trim() : "KHONG CO");
  note("co o #accForgotWait?", wait ? "CO" : "KHONG CO");
  if (btn) {
    ev(w, "authForgotCountdown(2)");
    const b1 = w.document.querySelector("#accForgot");
    const w1 = w.document.querySelector("#accForgotWait");
    note("ngay sau countdown(2): nut", b1 ? b1.textContent.trim() + " disabled=" + b1.disabled : "?");
    note("ngay sau countdown(2): cho", w1 ? w1.textContent.trim() : "?");
    await new Promise(r => setTimeout(r, 2600));
    const b2 = w.document.querySelector("#accForgot");
    note("sau 2.6s: nut", b2 ? b2.textContent.trim() + " disabled=" + b2.disabled : "?");
    check("dem nguoc khoa nut roi mo lai", b1 && b1.disabled === true && b2 && b2.disabled === false, "");
  }
  console.log("== Giao tiep ban dia: vi tri + 2 loai + luat live ==");
  {
    const w2 = loadWindowGuest();
    const tabs = qa(w2, "#tabBar .tab").map(b => b.dataset.tab).join(">");
    note("thu tu tab", tabs);
    check("Giao tiep ban dia (native) nam giua On tap (review) va Cua toi (mine)", tabs.indexOf("review") < tabs.indexOf("native") && tabs.indexOf("native") < tabs.indexOf("mine"), tabs);
    ev(w2, "go('native')");
    const nt = w2.document.querySelector("#app").textContent;
    note("tieu de trang", /Giao tiếp bản địa/.test(nt) ? "CO" : "KHONG");
    const typeBtn = w2.document.querySelector('[data-chat="type"]');
    const voiceBtn = w2.document.querySelector('[data-chat="voice"]');
    note("nut go tay", typeBtn ? typeBtn.textContent.trim() : "KHONG CO");
    note("nut noi live", voiceBtn ? voiceBtn.textContent.trim() : "KHONG CO");
    note("giai thich luat live CHI TIENG ANH + mic khoa?", /CHỈ TIẾNG ANH/.test(nt) && /mic khóa/.test(nt) ? "CO" : "KHONG");
    note("noi ro 'khong phai nguoi that'?", /không phải người thật/.test(nt) ? "CO" : "KHONG");
    note("noi ro 'khong cham diem trong luc noi'?", /không chấm điểm trong lúc nói/.test(nt) ? "CO" : "KHONG");
    note("can dang nhap de dung?", /Cần đăng nhập để dùng/.test(nt) ? "CO" : "KHONG");
  }
  console.log("== Gop tai khoan khach: cong don hay ghi de ==");
  {
    const w3 = loadWindowGuest();
    const res = ev(w3, "JSON.stringify(mergeGuestIntoAccount({xp:100, hard:{}, tcHard:[{step:'s1', q:'q1'}], tcMockTests:[{m:'A'}], tpHard:[], tpMockTests:[]}, {xp:50, hard:{}, tcHard:[{step:'s1', q:'q1'}, {step:'s2', q:'q2'}], tcMockTests:[{m:'A'}], tpHard:[], tpMockTests:[]}).state)");
    const st = JSON.parse(res);
    note("gop XP: khach 100 + tai khoan 50 =", st.xp);
    check("XP cong don (150), khong ghi de", st.xp === 150, "xp=" + st.xp);
    note("tcHard sau gop (trung s1/q1 phai dedup)", st.tcHard.length + " muc");
    check("tcHard dedup theo step+q (2 muc)", st.tcHard.length === 2, JSON.stringify(st.tcHard));
    note("tcMockTests sau gop (cung mock A o ca 2 ben)", st.tcMockTests.length + " muc");
    check("tcMockTests co dedup khong (neu =2 thi TRUNG MOC)", st.tcMockTests.length === 1, JSON.stringify(st.tcMockTests));
  }
  console.log("== Thi thu cho cham (AI loi): co luu moc khong ==");
  {
    const w4 = loadWindowGuest();
    ev(w4, "state.mockPending = {milestone:'5.5', listenC:10, listenN:20, readC:8, readN:20}; state.mockTests = [];");
    ev(w4, "go('home')");
    const ht = w4.document.querySelector("#app").textContent;
    note("man chinh co 'Thi thu dang cho cham'?", /Thi thử đang chờ chấm/.test(ht) ? "CO" : "KHONG");
    ev(w4, "go('mine')");
    const mt = w4.document.querySelector("#app").textContent;
    note("Cua toi co 'Moc da thi thu' khi chi co mockPending?", /Mốc đã thi thử/.test(mt) ? "CO (SAI: moc cho cham khong duoc tinh la moc)" : "KHONG (DUNG: chua luu moc)");
  }
  console.log("PROBE ACCOUNT DONE");
  process.exit(0);
})();
