// Audit 02/11 - tab On tap + SRS hanh vi + Cua toi + gop tai khoan (READ-ONLY).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  try { const lg = w.document.querySelector("#landGuest"); if (lg) lg.click(); const le = w.document.querySelector("#landEn"); if (le) le.click(); } catch (e) {}
  return w;
}
const txt = (el) => (el.textContent || "").replace(/\s+/g, " ").trim();
const ev = (w, c) => w.eval(c);
function seedDue(w) { ev(w, "var t = todayStr(); state.hard = {k1:{q:'Cau test sai', lesson:'Bai test', level:2, streak:1, fails:1, due:t}, k2:{q:'Cau sai 2', lesson:'Bai 2', level:0, streak:0, fails:0, due:t}}; state.cards = {'s0:0':{box:2, due:t}, 's0:1':{box:5, due:t}};"); }

console.log("== R1. Tab On tap: so dem vs state that ==");
{
  const w = loadWindow();
  seedDue(w);
  ev(w, "go('review')");
  const t = txt(w.document.querySelector("#app"));
  console.log("  co 'BUOI ON HOM NAY'? " + (/BUỔI ÔN HÔM NAY/i.test(t) ? "CO" : "KHONG"));
  console.log("  co 'So loi sai — diem yeu'? " + (/Sổ lỗi sai/.test(t) ? "CO" : "KHONG"));
  console.log("  co 'Diem yeu cua ban' (ten cu)? " + (/Điểm yếu của bạn/.test(t) ? "CO" : "KHONG"));
  console.log("  co 'Danh gia qua trinh'? " + (/Đánh giá quá trình/.test(t) ? "CO" : "KHONG"));
  console.log("  co 'nhiem vu thuc chien'? " + (/nhiệm vụ thực chiến/i.test(t) ? "CO" : "KHONG"));
  console.log("  co 'Nac la muc nho, 5 nac'? " + (/Nấc là mức nhớ, 5 nấc là thuộc hẳn/.test(t) ? "CO" : "KHONG"));
  console.log("  so dem 'The den han' ngu canh: " + JSON.stringify(t.match(/.{0,40}Thẻ đến hạn.{0,40}/g) || []));
  console.log("  so dem 'BUOI ON' ngu canh: " + JSON.stringify(t.match(/.{0,40}BUỔI ÔN HÔM NAY.{0,60}/g) || []));
  console.log("  nut Da on xong: " + w.document.querySelectorAll("[data-hard-ok]").length + "; nut Da on xong the: " + w.document.querySelectorAll("[data-card-ok]").length);
}
console.log("== R2. SRS hanh vi: khoang cach + tot nghiep ==");
{
  const w = loadWindow();
  seedDue(w);
  const today = ev(w, "todayStr()");
  const tomorrow = ev(w, "addDaysStr(todayStr(), 1)");
  ev(w, "hardJudge('k1', false)");
  console.log("  sai muc kho: level=" + ev(w, "state.hard.k1.level") + " due=" + ev(w, "state.hard.k1.due") + " (mai=" + tomorrow + ") streak=" + ev(w, "state.hard.k1.streak") + " -> " + (ev(w, "state.hard.k1.level") === 2 && ev(w, "state.hard.k1.due") === tomorrow && ev(w, "state.hard.k1.streak") === 0 ? "DUNG" : "SAI"));
  ev(w, "state.hard.k1.due = todayStr(); hardJudge('k1', true)");
  console.log("  dung lan 1: level=" + ev(w, "state.hard.k1.level") + " due=" + ev(w, "state.hard.k1.due") + " (+14? " + ev(w, "addDaysStr(todayStr(), 14)") + ") streak=" + ev(w, "state.hard.k1.streak"));
  ev(w, "state.hard.k1.due = todayStr(); hardJudge('k1', true)");
  console.log("  dung lan 2 cach quang: done=" + ev(w, "state.hard.k1.done"));
  ev(w, "var r = vocabBoxJudge('s0:0', false, {});");
  console.log("  the sai dung ngay: box=" + ev(w, "state.cards['s0:0'].box") + " due=" + ev(w, "state.cards['s0:0'].due") + " (box giu 2, mai? " + (ev(w, "state.cards['s0:0'].box") === 2 && ev(w, "state.cards['s0:0'].due") === tomorrow) + ")");
  ev(w, "var r2 = vocabBoxJudge('s0:0', true, {});");
  console.log("  the dung lan dau: box=" + ev(w, "state.cards['s0:0'].box"));
  ev(w, "var r3 = vocabBoxJudge('s0:0', true, {});");
  console.log("  the dung trung trong ngay: box=" + ev(w, "state.cards['s0:0'].box") + " (khong tang 2 lan/ngay?)");
  seedDue(w);
  ev(w, "go('review')");
  const btn = w.document.querySelector("[data-hard-ok]");
  const lv = ev(w, "state.hard.k1.level");
  if (btn) btn.click();
  console.log("  bam Da on xong: level " + lv + " -> " + ev(w, "state.hard.k1.level") + ", due moi=" + ev(w, "state.hard.k1.due") + " (chi doi ngay?)");
}
console.log("== R3. Buoi on tron khi thieu muc ==");
{
  const w = loadWindow();
  ev(w, "state.hard = {k1:{q:'Cau sai', lesson:'Bai', level:2, streak:0, fails:1, due:todayStr()}};");
  ev(w, "go('review')");
  const btns = [...w.document.querySelectorAll("#app button")].map(b => txt(b).slice(0, 45));
  console.log("  nut tren tab On tap: " + JSON.stringify(btns.slice(0, 20)));
  const t = txt(w.document.querySelector("#app"));
  console.log("  co cau 'Chua du muc de tron'? " + (/Chưa đủ mục để trộn/.test(t) ? "CO" : "KHONG"));
  console.log("  co cau cu 'khong con muc nao de tron'? " + (/không còn mục nào để trộn/.test(t) ? "CO (CHUA SUA)" : "KHONG"));
}
console.log("== R4. Cua toi: ghi chu SRS + so lieu that ==");
{
  const w = loadWindow();
  ev(w, "state.xp = 150;");
  ev(w, "go('mine')");
  const t = txt(w.document.querySelector("#app"));
  console.log("  hien 150 XP? " + (/150 XP/.test(t) ? "CO" : "KHONG"));
  console.log("  co cau cu 'tinh lai tu dau' (sai nghia)? " + (/làm sai thì tính lại từ đầu[^\(]/.test(t) ? "CO (CHUA SUA)" : "KHONG"));
  console.log("  co cau moi 'nac giu nguyen'? " + (/nấc giữ nguyên/.test(t) ? "CO" : "KHONG"));
  console.log("  co 'May uoc luong' / 'Tu danh gia'? " + (/Máy ước lượng/.test(t) ? "CO" : "KHONG") + " / " + (/Tự đánh giá/.test(t) ? "CO" : "KHONG"));
  const w2 = loadWindow();
  ev(w2, "go('mine')");
  const t2 = txt(w2.document.querySelector("#app"));
  console.log("  seed XP 0: '0 XP'? " + (/0 XP/.test(t2) ? "CO" : "KHONG") + "; 'Chua co bai kiem tra'? " + (/Chưa có bài kiểm tra/.test(t2) ? "CO" : "KHONG"));
}
console.log("== R5. Gop tai khoan: XP + dedup moc TC/TP ==");
{
  const w = loadWindow();
  const r = ev(w, `JSON.stringify((function(){ var g = {xp:100, tcMockTests:[{at:'2026-11-01T00:00:00Z', l:200, r:150, est:'A'}], tpMockTests:[], hard:{}, cards:{}}; var a = {xp:50, tcMockTests:[{at:'2026-11-01T00:00:00Z', l:200, r:150, est:'A'}], tpMockTests:[], hard:{}, cards:{}}; try { var m = mergeGuestIntoAccount(g, a); return {xp: m.xp, tcLen: (m.tcMockTests||[]).length}; } catch(e){ return {err: e.message}; } })())`);
  console.log("  merge khach 100 + tk 50, cung moc TC: " + r);
  const r2 = ev(w, `JSON.stringify((function(){ try { return dedupTcTpMockTests([{at:'2026-11-01T00:00:00Z', l:200, r:150, est:'A'}, {at:'2026-11-01T00:00:00Z', l:200, r:150, est:'A'}, {at:'2026-11-02T00:00:00Z', l:200, r:160, est:'B'}]).length; } catch(e){ return 'ERR:'+e.message; } })())`);
  console.log("  dedup truc tiep (2 giong het + 1 lam lai): " + r2 + " (ky vong 2)");
  const r3 = ev(w, `JSON.stringify((function(){ try { return dedupTcTpMockTests([{l:200, r:150, est:'A'}, {l:210, r:160, est:'B'}]).length; } catch(e){ return 'ERR:'+e.message; } })())`);
  console.log("  dedup ban ghi khong at (2 moc khac): " + r3 + " (ky vong 2, khong mat moc)");
}
console.log("== R6. Thi thu khi AI loi: khong luu moc ==");
{
  const w = loadWindow();
  ev(w, "state.mockPending = {stage:'done', overall:6.5};");
  ev(w, "go('mine')");
  const t = txt(w.document.querySelector("#app"));
  console.log("  chi co mockPending: hien 'Moc da thi thu'? " + (/Mốc đã thi thử/.test(t) ? "CO (SAI)" : "KHONG (DUNG)"));
  console.log("  co 'dang cho cham'? " + (/chờ chấm|đang chờ/i.test(t) ? "CO" : "KHONG"));
}
console.log("PROBE REVIEW DONE");
process.exit(0);
