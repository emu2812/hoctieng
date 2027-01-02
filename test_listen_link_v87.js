// v87 — LUYỆN NGHE TỰ GẮN LINK.
// Kiểm: ô gắn link trong khu Luyện nghe chung (khối Video mới, cả 4 track),
// nhãn "cá nhân", không tách khu riêng, không tab mới; gắn link YouTube
// (phát trong trang + nghe từng đoạn + báo rõ video tắt nhúng/riêng tư),
// gắn link web khác (lưu + mở tại nguồn), lưu theo tài khoản khách, gộp
// khách vào tài khoản CỘNG DỒN; Shadowing/chép chính tả hiện đúng khi có
// phụ đề thật; chưa có phụ đề thì chỉ nghe/xem.
const fs = require("fs");
const { resolveBackupPath } = require("./backup_path.js"); /* GA-fix v321: duong dan backup kep (VM luu-tru-web-cu / GA repo) */
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}
function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.indexedDB = makeFakeIDB();
  w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
  w.navigator.mediaDevices = { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) };
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "Hi" }) });
  w.__supabaseReady = Promise.resolve(null);
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  // SUA 07/12 v286: doi duong nap config.js/content.js tu cay cu sang cay nhap
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding + khach (authSkipped=true,
     nhu nut #landGuest cu dat) de dung che do khach cho cac check G1. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; state.authSkipped=true; saveState(); render();"); } catch (e) {}
  return w;
}
let total = 0, fails = 0;
function check(name, ok, info) { total++; if (!ok) { fails++; console.log("FAIL: " + name + (info !== undefined ? " | " + info : "")); } else console.log("ok: " + name); }
function qa(w, sel) { return [...w.document.querySelectorAll(sel)]; }
function q(w, sel) { return w.document.querySelector(sel); }
function txt(w, sel) { const el = q(w, sel); return el ? el.textContent : ""; }
function goPractice(w, tr) { w.eval("state.track='" + tr + "'; go('practice');"); /* SUA 13/12 v300 N4: o gan link o cum Luyen nghe-nói-doc-viet (G3) bi park luc mo tab — mo cum truoc roi moi dung. */ { const g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } } return q(w, "#app"); }
function addLink(w, url) { const inp = q(w, "#myLinkUrl"); inp.value = url; q(w, "#myLinkAdd").click(); /* SUA 13/12 v300 N4: bam Them link render lai tab, cum G3 lai bi park — mo lai de the link hien trong DOM. */ { const g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } } }
function backToPractice(w) { try { w.eval("backFromLesson()"); } catch (e) { try { w.eval("curLesson=null; render(); go('practice');"); } catch (e2) {} } /* SUA 13/12 v300 N4: ve tab Luyen tap render lai, cum G3 lai bi park — mo lai de o gan link dung duoc. */ { const g3 = w.document.querySelector('#app details.g1-cluster[data-g6="G3"]'); if (g3) { g3.open = true; g3.dispatchEvent(new w.Event("toggle")); } } }

const VOA_URL = "https://www.youtube.com/watch?v=BKNJxpdNAtY";
const PEPPA_URL = "https://youtu.be/OAyact0jkUU";
const WEB_URL = "https://example.com/bai-hoc-nghe";

// ---------- 0. Cache + state mặc định ----------
check("sw.js cache v88 (SUA 06/11 v88: bump cache v87 -> v88); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", fs.readFileSync(path.join(DIR, "sw.js"), "utf8").includes("ielts-cache-v359"));
check("index.html không còn cache v86", !fs.readFileSync(path.join(DIR, "index.html"), "utf8").includes("ielts-cache-v86"));

// ---------- 1. Ô gắn link trong khu Luyện nghe chung (EN, khách) ----------
let w = loadWindow();
check("state.myLinks mặc định là mảng rỗng", w.eval("Array.isArray(state.myLinks) && state.myLinks.length===0"));
let app = goPractice(w, "en");
check("ô gắn link nằm TRONG nhóm G3 Nghe-Nói-Đọc-Viết (v117: dời từ khối Video mới vào G3, không tách khu riêng)", !!q(w, '[data-g6="G3"] #myListenLinkBox'), "selector [data-g6=G3] #myListenLinkBox");
check("ô nhập + nút Thêm link có mặt", !!q(w, "#myLinkUrl") && !!q(w, "#myLinkAdd"));
check("chưa có link: danh sách trống, không dòng trạng thái (SUA 13/12 v300 N7: bo dong trong 'Chưa có link nào' — #myLinkList rong)", !!q(w, "#myLinkList") && q(w, "#myLinkList").children.length === 0 && !txt(w, "#myListenLinkBox").includes("Chưa có link nào"));
check("ghi chú chế độ khách: #myLinkMsg trống (dòng lặp đã cắt theo G1); vẫn ở chế độ khách + ô link ghi nhãn 'cá nhân'", txt(w, "#myLinkMsg") === "" && w.eval("state.authSkipped") === true && txt(w, "#myListenLinkBox").indexOf("cá nhân") >= 0);

// ---------- 2. Gắn link YouTube VOA (đã có trên web, có phụ đề thật 11 câu) ---------- (SUA 07/12 v286: 12->11 cau, QD-0612-23)
addLink(w, VOA_URL);
let links = w.eval("state.myLinks");
check("thêm VOA: lưu 1 link", links.length === 1, "len=" + links.length);
check("VOA: kind youtube + đúng videoId", links[0].kind === "youtube" && links[0].videoId === "BKNJxpdNAtY", JSON.stringify(links[0]));
check("VOA: khớp vkey voa-break-the-news", links[0].vkey === "voa-break-the-news", "vkey=" + links[0].vkey);
check("VOA: track en", links[0].track === "en");
const voaId = links[0].id;
const voaCard = q(w, "#myLink-" + voaId);
check("VOA: thẻ hiện nhãn cá nhân", !!voaCard && voaCard.textContent.includes("cá nhân"));
check("VOA: có nút Phát trong trang", !!q(w, "#myLink-" + voaId + " [data-ytplay]"));
check("VOA: có nút Mở trên YouTube đúng link", (() => { const a = q(w, "#myLink-" + voaId + ' a[href*="BKNJxpdNAtY"]'); return !!a; })());
check("VOA: ghi đã có phụ đề thật 11 câu (SUA 07/12 v286: 12->11 cau, QD-0612-23)", txt(w, "#myLink-" + voaId).includes("Đã có phụ đề thật trên web (11 câu)"), txt(w, "#myLink-" + voaId).slice(0, 200));
check("VOA: đủ 3 nút bài tập (chép/Shadowing/podcast)", ["dictation", "shadow", "podcast"].every(k => !!q(w, '#myLink-' + voaId + ' [data-vkind="' + k + '"]')));
check("VOA: KHÔNG có nút Truyện (cần câu hỏi viết tay)", !q(w, '#myLink-' + voaId + ' [data-vkind="story"]'));
check("VOA: link đã lưu vào localStorage", JSON.parse(w.localStorage.getItem("ielts_rebuild_v1")).myLinks.length === 1);

// ---------- 3. Trùng link + dạng link khác nhau ----------
addLink(w, VOA_URL);
check("dán trùng: báo đã có, vẫn 1 link", txt(w, "#myLinkMsg").includes("đã có trong danh sách") && w.eval("state.myLinks.length") === 1);
addLink(w, "https://youtu.be/OAyact0jkUU?t=30");
check("youtu.be + tham số: vẫn thêm được (Peppa, không phụ đề)", w.eval("state.myLinks.length") === 2, "len=" + w.eval("state.myLinks.length"));
const pepId = w.eval("state.myLinks[1].id");
check("Peppa: kind youtube, videoId đúng", w.eval("state.myLinks[1].videoId")==="OAyact0jkUU");
check("Peppa: ghi chưa có phụ đề để đối chiếu", txt(w, "#myLink-" + pepId).includes("chưa có phụ đề để đối chiếu"));
check("Peppa: KHÔNG có nút bài tập nào", !q(w, "#myLink-" + pepId + " [data-vvideo]"));
check("Peppa: có nút Phát trong trang", !!q(w, "#myLink-" + pepId + " [data-ytplay]"));

// ---------- 4. Link web khác ----------
addLink(w, WEB_URL);
check("web khác: lưu 3 link", w.eval("state.myLinks.length") === 3);
const webId = w.eval("state.myLinks[2].id");
check("web khác: kind web", w.eval("state.myLinks[2].kind")==="web");
check("web khác: có nút Mở tại nguồn đúng URL", (() => { const a = q(w, '#myLink-' + webId + ' a[href="' + WEB_URL + '"]'); return !!a && a.textContent.includes("Mở tại nguồn"); })());
check("web khác: KHÔNG có nút Phát trong trang", !q(w, "#myLink-" + webId + " [data-ytplay]"));
check("web khác: ghi rõ không phát được trong trang", txt(w, "#myLink-" + webId).includes("không phát được trong trang"));

// ---------- 5. Link sai ----------
addLink(w, "not a url");
check("link sai: báo không đúng, không thêm", txt(w, "#myLinkMsg").includes("không đúng") && w.eval("state.myLinks.length") === 3);
addLink(w, "");
check("ô trống: báo chưa dán link, không thêm", txt(w, "#myLinkMsg").includes("Chưa dán link") && w.eval("state.myLinks.length") === 3);
addLink(w, "https://youtu.be/OAyact0jkUU");
check("dán lại Peppa dạng khác: trùng theo videoId, vẫn 3 link", txt(w, "#myLinkMsg").includes("đã có trong danh sách") && w.eval("state.myLinks.length") === 3);

// ---------- 6. Phát trong trang với YT giả (nghe từng đoạn + báo lỗi) ----------
w.eval(`window.__fakePlayers = [];
window.YT = { Player: function (elId, opts) {
  this.elId = elId; this.opts = opts; this._t = 30; this._seeks = [];
  var self = this;
  window.__fakePlayers.push(this);
  this.getCurrentTime = function () { return self._t; };
  this.seekTo = function (s) { self._t = s; self._seeks.push(s); };
  this.playVideo = function () { self._played = true; };
  this.pauseVideo = function () { self._paused = true; };
  this.getPlayerState = function () { return 1; };
} };`);
q(w, '[data-ytplay="' + voaId + '"]').click();
check("Phát: tạo YT.Player đúng videoId + host nocookie", w.eval("window.__fakePlayers.length") === 1 && w.eval("window.__fakePlayers[0].opts.videoId") === "BKNJxpdNAtY" && w.eval("window.__fakePlayers[0].opts.host") === "https://www.youtube-nocookie.com");
check("Phát: khung phát hiện ra (bỏ hidden)", !q(w, "#ytpBox-" + voaId).hasAttribute("hidden"));
q(w, '[data-ytseg="back"][data-ytlink="' + voaId + '"]').click();
check("Nghe đoạn: −10 giây gọi seekTo(20)", w.eval("window.__fakePlayers[0]._seeks.indexOf(20)") >= 0, "seeks=" + JSON.stringify(w.eval("window.__fakePlayers[0]._seeks")));
q(w, '[data-ytseg="fwd"][data-ytlink="' + voaId + '"]').click();
check("Nghe đoạn: +10 giây gọi seekTo(30)", w.eval("window.__fakePlayers[0]._seeks.indexOf(30)") >= 0);
q(w, '[data-ytseg="replay"][data-ytlink="' + voaId + '"]').click();
check("Nghe lại 10 giây: seekTo(20) + playVideo", w.eval("window.__fakePlayers[0]._seeks.filter(function(s){return s===20;}).length") >= 2 && w.eval("window.__fakePlayers[0]._played") === true);
q(w, '[data-ytseg="toggle"][data-ytlink="' + voaId + '"]').click();
check("Phát/Dừng: đang phát thì bấm dừng (pauseVideo)", w.eval("window.__fakePlayers[0]._paused") === true);
w.eval("window.__fakePlayers[0].opts.events.onError({data:101})");
check("Lỗi 101 (tắt nhúng): báo rõ + hiện dòng lỗi", !q(w, "#ytpErr-" + voaId).hasAttribute("hidden") && txt(w, "#ytpErr-" + voaId).includes("tắt tính năng nhúng"));
w.eval("window.__fakePlayers[0].opts.events.onError({data:100})");
check("Lỗi 100 (riêng tư/không tìm thấy): báo rõ", txt(w, "#ytpErr-" + voaId).includes("riêng tư"));
check("Lỗi 100: vẫn có nút Mở trên YouTube", !!q(w, "#myLink-" + voaId + ' a[href*="BKNJxpdNAtY"]'));

// ---------- 7. Không có API: nạp script + dự phòng khung thường ----------
let w2 = loadWindow();
goPractice(w2, "en");
addLink(w2, VOA_URL);
const voaId2 = w2.eval("state.myLinks[0].id");
q(w2, '[data-ytplay="' + voaId2 + '"]').click();
check("Không có API: nạp script iframe_api khi bấm Phát", qa(w2, 'script[src*="iframe_api"]').length === 1);
w2.eval("ytPersonalFallback('" + voaId2 + "')");
check("Dự phòng: khung thường chứa iframe nocookie đúng videoId", (() => { const h = q(w2, "#ytpHost-" + voaId2); return h && h.innerHTML.includes("youtube-nocookie.com/embed/BKNJxpdNAtY"); })());
check("Dự phòng: ghi rõ không tải được khung có điều khiển đoạn", txt(w2, "#ytpErr-" + voaId2).includes("khung thường"));
try { w2.close(); } catch (e) {}

// ---------- 8. Bài tập đối chiếu phụ đề (VOA) ----------
q(w, '#myLink-' + voaId + ' [data-vkind="dictation"]').click();
check("Nghe chép: mở bài nghe chép VOA", txt(w, "#app").includes("Nghe chép — VOA") && w.eval("curLesson && curLesson.sents && curLesson.sents.length") >= 11, "sents=" + w.eval("curLesson && curLesson.sents && curLesson.sents.length"));
backToPractice(w);
q(w, '#myLink-' + voaId + ' [data-vkind="shadow"]').click();
check("Shadowing (v122 VĐ10): mở bài Nói — Shadowing, không còn mở bài nghe dài", txt(w, "#app").includes("Nói — ") && txt(w, "#app").includes("Shadowing") && !txt(w, "#app").includes("Nghe dài — VOA"));
backToPractice(w);
q(w, '#myLink-' + voaId + ' [data-vkind="podcast"]').click();
check("Podcast: mở podcast transcript VOA (lời thoại thật: Lời dẫn/Anna)", txt(w, "#app").includes("Podcast ngắn") && (txt(w, "#app").includes("Lời dẫn") || txt(w, "#app").includes("Anna")));
backToPractice(w);
// Đường nối chung videoLinesEnsure (dùng khi video khác có phụ đề sau này):
// nút VOA đi qua videoVOAWire nên bài VOA dùng đúng bản viết tay; ở đây
// gọi trực tiếp để kiểm đường chung vẫn dựng đủ 3 bài từ phụ đề thật.
check("Generic ensure: dựng đủ 3 bài từ phụ đề thật", w.eval("var g=videoLinesEnsure('voa-break-the-news'); !!(g && typeof g.listen==='number' && typeof g.read==='number' && typeof g.speak==='number')"));
w.eval("openLesson({type:'podcast', idx: videoLinesEnsure('voa-break-the-news').speak})");
check("Generic ensure: podcast mở transcript với who 'Lời thoại'", txt(w, "#app").includes("Podcast ngắn") && txt(w, "#app").includes("Lời thoại"));
backToPractice(w);
// Nút Truyện của video khác có phụ đề: nối chung chỉ báo rõ, không mở kiểm tra 0 câu
w.eval(`var b=document.createElement("button"); b.setAttribute("data-vvideo","voa-break-the-news"); b.setAttribute("data-vkind","story"); b.id="storyGuardBtn"; document.querySelector("#myLinkList").appendChild(b); videoLinkWire();`);
q(w, "#storyGuardBtn").click();
check("Nút Truyện (video có phụ đề): chỉ báo rõ lý do, không mở bài", txt(w, "#toast").includes("chưa có câu hỏi kiểm tra hiểu"));

// ---------- 9. Gộp khách vào tài khoản: CỘNG DỒN, tài khoản thắng khi trùng ----------
const m1 = w.eval(`mergeGuestIntoAccount({myLinks:[{norm:"yt:OAyact0jkUU",url:"https://youtu.be/OAyact0jkUU",track:"en",id:"ml-g1"}],xp:0},{myLinks:[{norm:"yt:BKNJxpdNAtY",url:"https://www.youtube.com/watch?v=BKNJxpdNAtY",track:"en",id:"ml-a1"}],xp:0}).state.myLinks`);
check("Gộp: khách 1 + tài khoản 1 khác link = 2 link", m1.length === 2, "len=" + m1.length);
const m2 = w.eval(`mergeGuestIntoAccount({myLinks:[{norm:"yt:X",url:"https://guest.example/x",track:"en",id:"ml-g"}],xp:0},{myLinks:[{norm:"yt:X",url:"https://acc.example/x",track:"en",id:"ml-a"}],xp:0}).state.myLinks`);
check("Gộp trùng link: còn 1, giữ bản tài khoản", m2.length === 1 && m2[0].url === "https://acc.example/x", JSON.stringify(m2));

// ---------- 10. Lọc theo track: ZH có ô riêng, không thấy link EN ----------
goPractice(w, "zh");
check("ZH: ô gắn link có trong nhóm G3 Nghe ZH", !!q(w, '[data-g6="G3"] #myListenLinkBox'));
check("ZH: chưa thấy link EN (danh sách trống) (SUA 13/12 v300 N7: bo dong trong 'Chưa có link nào' — #myLinkList rong)", !!q(w, "#myLinkList") && q(w, "#myLinkList").children.length === 0 && !txt(w, "#myListenLinkBox").includes("Chưa có link nào"));
addLink(w, "https://youtu.be/OAyact0jkUU");
check("ZH: link thêm vào mang track zh", w.eval("state.myLinks.filter(function(m){return m.track==='zh';}).length") === 1);
goPractice(w, "en");
check("EN: vẫn 3 link EN, không lẫn link ZH", w.eval("state.myLinks.filter(function(m){return m.track==='en';}).length") === 3 && qa(w, "#myLinkList [id^='myLink-']").length === 3);
goPractice(w, "tc");
check("TC: ô gắn link có trong nhóm G3 Nghe TC", !!q(w, '[data-g6="G3"] #myListenLinkBox'));
goPractice(w, "tp");
check("TP: ô gắn link có trong nhóm G3 Nghe TP", !!q(w, '[data-g6="G3"] #myListenLinkBox'));
goPractice(w, "en");

// ---------- 11. Xóa link (bấm 2 lần xác nhận) ----------
const delBtn = q(w, '#myLink-' + webId + ' [data-mylinkdel]');
delBtn.click();
check("Xóa: bấm lần 1 chỉ đổi chữ xác nhận, chưa xóa", delBtn.textContent.includes("xác nhận xóa") && w.eval("state.myLinks.length") === 4);
delBtn.click();
check("Xóa: bấm lần 2 xóa thật, còn 3 link", w.eval("state.myLinks.length") === 3 && !q(w, "#myLink-" + webId));

// ---------- 12. Không đổi luật khác ----------
const tabsNow = w.document.querySelectorAll("#appSidebarNav .home-navbtn").length; /* v182: 9 muc dieu huong o thanh ben (hang nut tren .tab da bo) */
const tabsOld = (fs.readFileSync(resolveBackupPath(path.join(DIR, "..", "luu-tru-web-cu", "backup-v87-pre", "index.html")), "utf8").match(/class="tab"/g) || []).length;
check("Số tab = 8 (v304 S1: gộp mypath vào roadmap — nav 9→8: home,roadmap,practice,review,native,games,mine,guide; G1: thêm tab Hướng dẫn so với bản v86 8 tab)", tabsNow === 8 && tabsOld === 8, "now=" + tabsNow + " old=" + tabsOld);

console.log("\n" + total + " checks, " + fails + " FAIL");
process.exit(fails ? 1 : 0);