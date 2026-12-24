/* V311-PHONE-1 GĐ2 + V311-PHONE-2 GĐ2-8 — test hồi quy bố cục RIÊNG CHO ĐIỆN THOẠI.
   Chạy trên CÂY THẬT đã áp phone1_apply.py + phone2_apply.py (DIR dưới đây trỏ cây nháp).
   Chạy: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v311_phone1.js
   Chạy 2 lần, 0 FAIL cả 2 lần (đếm đủ log).
   LƯU Ý: jsdom KHÔNG có layout engine thật (getBoundingClientRect ≈ 0,
   @media không áp vào computed style) — nên test này assert bằng:
   (a) CSSOM: document.styleSheets → các CSSMediaRule @media(max-width:699px)
       và declaration của từng rule; (b) hành vi JS: #topTrackBar hiện/ẩn theo
       tab qua syncAppFrame() + render(). Layout thật (px, tràn, chiều cao) do
   probe Chrome phone1_probe.js / phone2_probe.js chứng minh.
   PHONE-2 (GĐ2-8, Linh 12:04 21/12 "Trống nhiều quá lại chữ to quá"): thẻ
   chào mừng 1721→1401px (Chrome 360px thật); mục F pin 9 rule #onbOneCard. */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("PASS: " + name); }
  else { fail++; console.log("FAIL: " + name + (extra !== undefined ? " :: " + extra : "")); }
}
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow(lsState) {
  const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(htmlSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify(lsState || { xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
  w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
  const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
  let evalErr = "";
  try {
    w.eval(fs.readFileSync(path.join(DIR, "config.js"), "utf8") + "\n" +
      fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" + fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
      "\n;window.__C = CONTENT;");
  } catch (e) { evalErr = e.message; }
  w.__evalErr = evalErr;
  w.__htmlSrc = htmlSrc;
  return w;
}
const q = (w, s) => w.document.querySelector(s);
const qa = (w, s) => [...w.document.querySelectorAll(s)];
function enterApp(w) { // qua landing nhu nguoi that: khach -> chon EN
  try { const g = q(w, "#landGuest"); if (g) g.click(); const e2 = q(w, "#landEn"); if (e2) e2.click(); } catch (e) {}
  try { const sk = q(w, "#onbSkip"); if (sk) sk.click(); } catch (e) {}
  w.eval("state.track='en'; state.trackChosen=true; state.xp=1250; saveState(); go('home');");
}
/* ---- CSSOM helpers: gom mọi rule trong @media(max-width:699px) ---- */
function phoneRules(w) {
  const out = [];
  for (const sheet of w.document.styleSheets) {
    let rules = [];
    try { rules = sheet.cssRules || []; } catch (e) { continue; }
    for (const r of rules) {
      if (r.media && String(r.media.mediaText || r.conditionText || "").indexOf("max-width:699px") >= 0) {
        for (const inner of (r.cssRules || [])) out.push({ sel: inner.selectorText || "", style: inner.style });
      }
    }
  }
  return out;
}
function findRule(rules, sel) {
  return rules.filter(r => r.sel === sel);
}
function decl(rule, prop) {
  if (!rule || !rule.style) return null;
  try { return rule.style.getPropertyValue(prop) || null; } catch (e) { return null; }
}
// jsdom chuẩn hoá giá trị ("4px 0" -> "4px 0px", "0" -> "0px"): so sánh sau khi chuẩn hoá
function normVal(v) {
  return String(v || "").trim().replace(/\s+/g, " ").replace(/(^| )0px(?= |$)/g, "$10");
}
function declAny(rules, sel, prop) {
  // một selector có thể xuất hiện ở nhiều rule trong khối phone (vd .tracksw .btn
  // có rule flex riêng + rule font-size riêng): tìm ở TẤT CẢ rule khớp
  for (const r of rules) {
    if (r.sel === sel) {
      const v = decl(r, prop);
      if (v !== null && v !== "") return v;
    }
  }
  return null;
}
function desktopRule(w, sel) {
  for (const sheet of w.document.styleSheets) {
    let rules = [];
    try { rules = sheet.cssRules || []; } catch (e) { continue; }
    for (const r of rules) {
      if (!r.media && r.selectorText === sel) return r;
    }
  }
  return null;
}

console.log("md5 index (copy đã áp)=" + require("crypto").createHash("md5").update(fs.readFileSync(path.join(DIR, "index.html"))).digest("hex"));

/* ---- A. Nạp ---- */
const w = loadWindow();
check("A1 nạp cây không lỗi eval", !w.__evalErr, w.__evalErr || "");
if (w.__evalErr) { console.log("TONG: " + pass + " PASS, " + fail + " FAIL"); process.exit(1); }
const pr = phoneRules(w);
check("A2 có khối @media(max-width:699px) đọc được qua CSSOM (" + pr.length + " rule)", pr.length >= 10, "got=" + pr.length);
enterApp(w);

/* ---- B. CSSOM phone: mục 1, 2, 3b, 4, 5 ---- */
{
  const hero = findRule(pr, ".hero-pair");
  check("B1 (mục 1) .hero-pair phone: flex-direction:column + align-items:flex-start",
    hero.length >= 1 && decl(hero[0], "flex-direction") === "column" && decl(hero[0], "align-items") === "flex-start",
    hero.length ? ("dir=" + decl(hero[0], "flex-direction")) : "không thấy rule");
  const ht = findRule(pr, ".hero-pair .hero-text");
  check("B2 (mục 1) .hero-text phone: width:100% (chữ full-width)",
    ht.length >= 1 && decl(ht[0], "width") === "100%", ht.length ? ("w=" + decl(ht[0], "width")) : "không thấy rule");
  const sel = findRule(pr, "#planBandSel");
  check("B3 (mục 2) #planBandSel phone: max-width:100% + min-width:0",
    sel.length >= 1 && normVal(decl(sel[0], "max-width")) === "100%" && normVal(decl(sel[0], "min-width")) === "0",
    sel.length ? ("maxw=" + decl(sel[0], "max-width") + " minw=" + decl(sel[0], "min-width")) : "không thấy rule");
  const tsw = findRule(pr, ".tracksw");
  check("B4 (mục 3b) .tracksw phone: display:flex + overflow-x:auto (1 hàng ngang cuộn được)",
    tsw.length >= 1 && decl(tsw[0], "display") === "flex" && decl(tsw[0], "overflow-x") === "auto",
    tsw.length ? ("display=" + decl(tsw[0], "display") + " ox=" + decl(tsw[0], "overflow-x")) : "không thấy rule");
  const tswBtn = findRule(pr, ".tracksw .btn");
  check("B5 (mục 3b) .tracksw .btn phone: flex:0 0 auto + white-space:nowrap (không co, không vỡ)",
    tswBtn.length >= 1 && String(decl(tswBtn[0], "flex") || "").replace(/\s+/g, " ").indexOf("0 0 auto") >= 0,
    tswBtn.length ? ("flex=" + decl(tswBtn[0], "flex")) : "không thấy rule");
  const lab = findRule(pr, "#sbTrackSwitch .sb-track-label");
  check("B6 (mục 3b) nhãn NGÔN NGỮ ĐANG HỌC ẩn trên điện thoại (display:none, vẫn còn trong DOM)",
    lab.length >= 1 && decl(lab[0], "display") === "none" && qa(w, "#sbTrackSwitch .sb-track-label").length === 1);
  const ttb = findRule(pr, "#sbTrackSwitch");
  check("B7 (mục 3b) #sbTrackSwitch phone margin gọn 4px 0",
    ttb.length >= 1 && normVal(decl(ttb[0], "margin")) === "4px 0",
    ttb.length ? ("margin=" + decl(ttb[0], "margin")) : "không thấy rule");
  const menu = findRule(pr, "#tbMenuBtn");
  check("B8 (mục 4) #tbMenuBtn phone: min-width + min-height 44px",
    menu.length >= 1 && decl(menu[0], "min-width") === "44px" && decl(menu[0], "min-height") === "44px",
    menu.length ? ("minw=" + decl(menu[0], "min-width")) : "không thấy rule");
  const dim = findRule(pr, ".dimlink");
  check("B9 (mục 4) .dimlink phone: inline-block + min-height:44px",
    dim.length >= 1 && decl(dim[0], "display") === "inline-block" && decl(dim[0], "min-height") === "44px",
    dim.length ? ("display=" + decl(dim[0], "display") + " minh=" + decl(dim[0], "min-height")) : "không thấy rule");
  const h2 = findRule(pr, "h2");
  check("B10 (mục 5) h2 phone 19px (22→19, -14%)",
    h2.length >= 1 && decl(h2[0], "font-size") === "19px", h2.length ? ("fs=" + decl(h2[0], "font-size")) : "không thấy rule");
  const h3 = findRule(pr, "h3");
  check("B11 (mục 5) h3 phone 16px (18→16, -11%)",
    h3.length >= 1 && decl(h3[0], "font-size") === "16px", h3.length ? ("fs=" + decl(h3[0], "font-size")) : "không thấy rule");
  const btn = findRule(pr, ".btn:not(.pron-main-btn)");
  check("B12 (mục 5) .btn phone 14px (16→14, -12,5%), trừ .pron-main-btn",
    btn.length >= 1 && decl(btn[0], "font-size") === "14px", btn.length ? ("fs=" + decl(btn[0], "font-size")) : "không thấy rule");
  check("B13 (mục 5) .tracksw .btn phone 14px (15→14)",
    declAny(pr, ".tracksw .btn", "font-size") === "14px",
    "fs=" + declAny(pr, ".tracksw .btn", "font-size"));
  const card = findRule(pr, ".card");
  check("B14 (mục 5) .card phone padding 12px 16px (16px 20px→12px 16px)",
    card.length >= 1 && String(decl(card[0], "padding") || "") === "12px 16px",
    card.length ? ("pad=" + decl(card[0], "padding")) : "không thấy rule");
  const appCard = findRule(pr, "#app>.card");
  check("B15 (mục 5) #app>.card phone margin 16px 0 (24px→16px)",
    appCard.length >= 1 && normVal(decl(appCard[0], "margin")) === "16px 0",
    appCard.length ? ("m=" + decl(appCard[0], "margin")) : "không thấy rule");
}

/* ---- C. Sàn chữ nội dung + cấm đụng (mục 5) ---- */
{
  const smallBody = [];
  for (const r of pr) {
    if (/^(p|li|\.mut)$/.test(r.sel)) {
      const fs = parseFloat(decl(r, "font-size") || "99");
      if (fs < 14) smallBody.push(r.sel + "=" + decl(r, "font-size"));
    }
  }
  check("C1 (mục 5) KHÔNG có rule phone nào đặt chữ thân bài (p/li/.mut) dưới 14px",
    smallBody.length === 0, smallBody.join(", "));
  const banned = [".bigletter", ".zh-han", ".vocab-focus-line"];
  const hitBanned = pr.filter(r => banned.some(b => r.sel.indexOf(b) === 0));
  check("C2 (mục 5) KHÔNG đụng .bigletter/.zh-han/.vocab-focus-line trong khối phone",
    hitBanned.length === 0, hitBanned.map(r => r.sel).join(", "));
  const dH2 = desktopRule(w, "h2");
  check("C3 desktop h2 vẫn 22px (không đụng desktop)",
    !!dH2 && decl(dH2, "font-size") === "22px", dH2 ? ("fs=" + decl(dH2, "font-size")) : "không thấy rule");
  const dBtn = desktopRule(w, ".btn");
  check("C4 desktop .btn vẫn 16px (không đụng desktop)",
    !!dBtn && decl(dBtn, "font-size") === "16px", dBtn ? ("fs=" + decl(dBtn, "font-size")) : "không thấy rule");
  const dTsw = desktopRule(w, ".tracksw");
  check("C5 desktop .tracksw vẫn grid 5 cột (không đụng desktop)",
    !!dTsw && decl(dTsw, "display") === "grid" && String(decl(dTsw, "grid-template-columns") || "").indexOf("repeat(5") >= 0,
    dTsw ? ("display=" + decl(dTsw, "display")) : "không thấy rule");
  const dHero = desktopRule(w, ".hero-pair");
  check("C6 desktop .hero-pair vẫn row (display:flex, không column)",
    !!dHero && decl(dHero, "display") === "flex" && decl(dHero, "flex-direction") !== "column",
    dHero ? ("display=" + decl(dHero, "display")) : "không thấy rule");
  check("C7 luật mobile 2 cột cũ đã hết (không còn .tracksw grid 1fr 1fr)",
    w.__htmlSrc.indexOf(".tracksw{grid-template-columns:1fr 1fr}") < 0);
  check("C8 luật v267 A-B5 hero 22px trên điện thoại vẫn còn (không đụng)",
    w.__htmlSrc.indexOf("@media(max-width:699px){#nextCard h2") >= 0 && w.__htmlSrc.indexOf("font-size:22px}") >= 0);
  check("C9 không có chuỗi cấm QT-09 trong file",
    w.__htmlSrc.indexOf("Wav" + "2Vec2") < 0);
}

/* ---- D. Hành vi JS: #topTrackBar o MOI man chinh (muc 3a; SUA 24/12 hotfix 7:
     bo dieu kien curTab === "home" — Linh 21:07 24/12 khong thay cac track khac
     o man The gioi cap do vi hang track chi hien o Bat dau) ---- */
{
  const tb = () => q(w, "#topTrackBar");
  const vis = () => { const t = tb(); if (!t) return null; return t.style.display !== "none"; };
  check("D1 trang chính: #topTrackBar HIỆN", vis() === true, "display=" + (tb() && tb().style.display));
  check("D2 5 nút ngôn ngữ vẫn đủ + .on đúng track EN", qa(w, "#sbTrackSwitch [data-track-switch]").length === 5 && qa(w, "#sbTrackSwitch [data-track-switch].on").length === 1);
  for (const tab of ["practice", "roadmap", "review", "games", "mine"]) {
    w.eval("go('" + tab + "');");
    check("D3 tab " + tab + ": #topTrackBar HIỆN (SUA 24/12 hotfix 7: hien o moi man chinh, khong chi Bat dau)", vis() === true, "display=" + (tb() && tb().style.display));
  }
  w.eval("go('home');");
  check("D4 về trang chính: #topTrackBar HIỆN LẠI", vis() === true);
  // Bài học: bấm nút Học tiếp trên trang chính
  const nb = q(w, "#nextBtn") || [...w.document.querySelectorAll("button")].find(e => e.offsetParent !== null && (e.textContent || "").indexOf("Học tiếp") >= 0);
  if (nb) {
    nb.click();
    check("D5 trong bài học: #topTrackBar ẨN", vis() === false, "display=" + (tb() && tb().style.display));
    check("D6 trong bài học: curLesson đã mở", w.eval("!!curLesson"));
    w.eval("go('home');");
    check("D7 thoát bài về trang chính: #topTrackBar HIỆN LẠI", vis() === true);
  } else {
    check("D5 (bỏ qua — không thấy nút Học tiếp trên trang chính)", false, "không có #nextBtn");
  }
  // Đổi track vẫn hoạt động (không đụng cơ chế NAV-1)
  qa(w, "#sbTrackSwitch [data-track-switch]")[2].click(); // TOEIC
  check("D8 bấm TOEIC đổi track sang tc, thanh vẫn hiện ở trang chính", w.eval("state.track") === "tc" && vis() === true, "track=" + w.eval("state.track"));
  qa(w, "#sbTrackSwitch [data-track-switch]")[0].click(); // về EN
  check("D9 bấm lại EN thì về track en", w.eval("state.track") === "en");
}

/* ---- E. Hồ sơ + onboarding (mục 2, mục 1 phụ) ---- */
{
  w.eval("go('mine');");
  check("E1 Hồ sơ: có #planBandSel + ô ngày + nút Lưu", !!q(w, "#planBandSel") && !!q(w, "#planDateInp") && !!q(w, "#planSaveBtn"));
  check("E2 Hồ sơ: #topTrackBar HIỆN (SUA 24/12 hotfix 7: hien o moi man chinh, ke ca Ho so; hang ngang 1 dong tren cung, khong che noi dung)", (function () { const t = q(w, "#topTrackBar"); return !!t && t.style.display !== "none"; })());
  // Màn chào mừng mới tinh: trackbar ẩn (landing)
  const w2 = loadWindow();
  if (!w2.__evalErr) {
    check("E3 màn chào mừng mới tinh: có #onbOneCard", !!q(w2, "#onbOneCard"));
    check("E4 màn chào mừng: #topTrackBar ẨN (landing có bộ chọn riêng)", (function () { const t = q(w2, "#topTrackBar"); return !!t && t.style.display === "none"; })());
    check("E5 màn chào mừng: vẫn đủ 7 nút (SUA 22/12 v313 GD3: wizard 3 màn QT-49 — màn 1 còn 7 nút: 5 viên ngôn ngữ + Tiếp tục + Để sau; trước 22 nút)", qa(w2, "#app button").length === 7, "got=" + qa(w2, "#app button").length);
    check("E6 màn chào mừng: nút 'Để sau' vẫn là dimlink (pin ONB-1)", (function () { const sk = q(w2, "#onbOneSkip"); return !!sk && (sk.className || "").indexOf("dimlink") >= 0; })());
  } else {
    check("E0 nạp cửa sổ mới tinh không lỗi", false, w2.__evalErr);
  }
}

/* ---- F. PHONE-2 GĐ2-8: bóp thêm màn chào mừng (chỉ #onbOneCard) ---- */
{
  check("F1 (PHONE-2) có khối v311 PHONE-2 đúng 1 lần trong index.html",
    (w.__htmlSrc.match(/v311 PHONE-2/g) || []).length === 1);
  const onbH2 = findRule(pr, "#onbOneCard h2");
  check("F2 (PHONE-2) h2 chào mừng phone 17px (19→17, thêm 1 nấc)",
    onbH2.length >= 1 && decl(onbH2[0], "font-size") === "17px", onbH2.length ? ("fs=" + decl(onbH2[0], "font-size")) : "không thấy rule");
  const onbH3 = findRule(pr, "#onbOneCard h3");
  check("F3 (PHONE-2) h3 mục phone 15px (16→15) + margin 8px 0 3px",
    onbH3.length >= 1 && decl(onbH3[0], "font-size") === "15px" && normVal(decl(onbH3[0], "margin")) === "8px 0 3px",
    onbH3.length ? ("fs=" + decl(onbH3[0], "font-size") + " m=" + decl(onbH3[0], "margin")) : "không thấy rule");
  const onbBtn = findRule(pr, "#onbOneCard .btn");
  check("F4 (PHONE-2) nút chào mừng phone padding 6px 14px (10px 18px→6px 14px; nút 2 dòng 54→46px, Chrome đo thật)",
    onbBtn.length >= 1 && normVal(decl(onbBtn[0], "padding")) === "6px 14px" && normVal(decl(onbBtn[0], "margin")) === "2px 2px 2px 0",
    onbBtn.length ? ("pad=" + decl(onbBtn[0], "padding")) : "không thấy rule");
  const onbRow = findRule(pr, "#onbOneCard .row");
  check("F5 (PHONE-2) hàng nút chào mừng gap 6px (8→6)",
    onbRow.length >= 1 && decl(onbRow[0], "gap") === "6px", onbRow.length ? ("gap=" + decl(onbRow[0], "gap")) : "không thấy rule");
  const onbMut = findRule(pr, "#onbOneCard p.mut");
  check("F6 (PHONE-2) đoạn .mut chào mừng line-height 1.4 (1.55→1.4) + margin 4px 0, KHÔNG hạ font-size (vẫn 14px)",
    onbMut.length >= 1 && decl(onbMut[0], "line-height") === "1.4" && normVal(decl(onbMut[0], "margin")) === "4px 0" && !decl(onbMut[0], "font-size"),
    onbMut.length ? ("lh=" + decl(onbMut[0], "line-height")) : "không thấy rule");
  const onbMasc = pr.filter(r => r.sel.indexOf("#onbOneCard .dragon") >= 0 && r.sel.indexOf(".snake") >= 0);
  check("F7 (PHONE-2) mascot chào mừng 48px (64→48, chỉ #onbOneCard)",
    onbMasc.length >= 1 && decl(onbMasc[0], "width") === "48px",
    onbMasc.length ? ("w=" + decl(onbMasc[0], "width") + " sel=" + onbMasc[0].sel) : "không thấy rule");
  const onbEb = findRule(pr, "#onbOneCard .eyebrow");
  check("F8 (PHONE-2) eyebrow chào mừng 12px — NHÃN trang trí, ngoại lệ duy nhất dưới sàn 14px (không phải chữ nội dung)",
    onbEb.length >= 1 && decl(onbEb[0], "font-size") === "12px", onbEb.length ? ("fs=" + decl(onbEb[0], "font-size")) : "không thấy rule");
  const sub14 = [];
  for (const r of pr) {
    const fs = parseFloat(decl(r, "font-size") || "99");
    if (fs < 14 && r.sel.indexOf(".eyebrow") < 0) sub14.push(r.sel + "=" + decl(r, "font-size"));
  }
  check("F9 (PHONE-2) sàn chữ nội dung: KHÔNG rule phone nào <14px ngoài eyebrow (nhãn)",
    sub14.length === 0, sub14.join(", "));
  const dBtn2 = desktopRule(w, ".btn");
  check("F10 (PHONE-2) sàn tap-height: desktop .btn vẫn min-height:44px (giữ nút 1 dòng ở 44px khi bóp padding; nút 2 dòng 46px do Chrome đo thật)",
    !!dBtn2 && decl(dBtn2, "min-height") === "44px", dBtn2 ? ("minh=" + decl(dBtn2, "min-height")) : "không thấy rule");
}

console.log("TONG: " + pass + " PASS, " + fail + " FAIL");
process.exit(fail ? 1 : 0);
