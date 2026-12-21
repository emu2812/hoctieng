// Test đợt tối ưu 1 (25/10/2026): cache sw.js, tab Ôn tập trống có lối đi,
// tab Lộ trình đúng 1 nút chính, chữ dễ hiểu (SRS -> ôn lại đúng ngày,
// "Nhắc học IELTS" -> "Nhắc học"), bớt nút Quay lại trùng, dọn code chết
// an toàn, sửa chữ cũ ở phòng thi (tự đánh giá -> AI chấm).
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";

let fails = 0, total = 0;
function check(name, ok) { total++; if (!ok) { fails++; console.log("FAIL:", name); } else { console.log("PASS:", name); } }

function loadWindow() {
  const html = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
  const w = dom.window;
  w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
  w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
  w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ reply: "hi" }) });
  const inlines = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
  const contentJs = fs.readFileSync(path.join(DIR, "content.js"), "utf8"); /* (v304 A3) nap tu cay that — truoc do nap ban cu 16/11 o english-web-standalone, do nham cay v303 */
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  w.__supabaseReady = Promise.resolve(null);
  /* (dot trang mo dau 26/10) nguoi moi qua man mo dau truoc: Bo qua auth + chon Tieng Anh.
     Chi tac dung khi cua so dang o man mo dau; cua so da co tien trinh thi khong co 2 nut nay. */
  /* (v304 S1) #landGuest/#landEn da bo; onboarding moi 1 man #onbOneCard.
     Dat entry moi: da chon track + xong onboarding. */
  try { w.eval("state.trackChosen=true; state.onboardingDone=true; saveState(); render();"); } catch (e) {}
  return { w, html };
}

async function main() {
  const { w, html } = loadWindow();
  const doc = w.document;
  const app = doc.querySelector("#app");
  const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");

  // 4. Chu de hieu: khong con "SRS" hien truoc mat nguoi hoc.
  // LY DO (dot sua loi audit khu vuc 2, U1a): "SRS" chi con trong 3 comment code
  // cua index.html (tieu de dot 2a + 2 ghi chu trong block comment), khong co trong
  // bat ky chuoi hien thi nao cho nguoi hoc. Test cu quet source tho nen do oan.
  // Test moi luoc cac block comment /* ... */ ra khoi vung quet truoc khi grep —
  // TUYET DOI khong xoa comment code chi de chieu test; code web giu nguyen.
  function stripComments(s) { return s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, ""); } /* SUA 15/12 v303: luoc them comment dong // — "SRS" con trong 2 ghi chu dong // o content-new.js (dong 14: ghi chu L-08 ve khoa SRS/doneKey; dong 217104: ghi chu cu ve bo doi nghia), deu la ghi chu code, KHONG phai chu hien truoc mat nguoi hoc; chuoi hien thi van khong co SRS */
  check("U1a khong con chu SRS truoc mat nguoi hoc (index/content-new/sw, luoc comment code)", !/\bSRS\b/.test(stripComments(html)) && !/\bSRS\b/.test(stripComments(contentNew)) && !/\bSRS\b/.test(stripComments(sw)));
  check("U1b nut luu cum ghi on lai dung ngay (v113 G2 P1: ghi chu huong dan ve cau moi ngay da xoa, nut Luu tren the trang chu van con)", html.includes("Lưu vào Sổ từ/cụm") && !html.includes("Lưu vào Sổ từ/cụm để ôn lại đúng ngày"));

  // 5. Tieu de nhac hoc trung tinh cho web da ngon ngu.
  check("U2a sw.js tieu de mac dinh la Nhac hoc, khong con Nhac hoc IELTS", sw.includes('data.title || "Nhắc học"') && !sw.includes("Nhắc học IELTS"));
  check("U2b index khong con Nhac hoc IELTS (SUA v312 GĐ2-3: tieu de nhac nay dong qua pushReminderTitle() — streak + so tu toi han that theo track, khong con tieu de tinh 'Nhắc học')", !html.includes("Nhắc học IELTS") && html.includes('pushLocalNotify(pushReminderTitle()') && html.includes('return "🔥 " + s + " ngày · Còn " + n + " từ tới hạn"'));

  // 2. Tab On tap trong (ho so moi, khong muc den han).
  w.eval("go('review')");
  const rns = doc.querySelector("#reviewNextStep");
  const rrm = doc.querySelector("#reviewRoadmap");
  check("U3a on tap trong (khach moi) co nut chinh Hoc bai dau tien (v170 V7)", !!rns && rns.classList.contains("btn-primary") && rns.textContent.trim() === "Học bài đầu tiên →");
  check("U3b on tap trong co nut phu Xem lo trinh (khong phai nut chinh)", !!rrm && !rrm.classList.contains("btn-primary") && rrm.textContent.trim() === "Xem lộ trình");
  check("U3c on tap trong (khach moi) co dong giai thich Chua co gi de on (v170 V7)", app.innerHTML.includes("Chưa có gì để ôn — học xong bài đầu tiên, từ nào sai sẽ tự vào Sổ lỗi sai và hiện ở đây."));
  check("U3d 2 nut on tap trong deu co day noi", !!rns && typeof rns.onclick === "function" && !!rrm && typeof rrm.onclick === "function");
  if (rrm) { rrm.click(); check("U3e bam Xem lo trinh thi sang tab Lo trinh", !!doc.querySelector("#app h2") && doc.querySelector("#app h2").textContent.includes("Thế giới cấp độ")); }

  // 3. Tab Lo trinh dung 1 nut chinh (buoc tiep theo).
  w.eval("go('roadmap')");
  const primaries = [...doc.querySelectorAll("#app .btn-primary")];
  check("U4a tab Lo trinh dung 1 nut chinh (v267 WB S6: bo #mapCh1, chi con #mapNextGo Hoc tiep)", primaries.length === 1);
  check("U4b nut chinh duy nhat la Hoc tiep (#mapNextGo) (v267 WB S6: bo #mapCh1)", primaries.length === 1 && primaries[0].id === "mapNextGo");
  check("U4c cac nut lo trinh cu da bo dung thiet ke (v304 S1: #myPathGo bo — Lo trinh ca nhan gop thang vao roadmap o #myPathMerge, khong can nut sang tab rieng; #mapToNative bo — cua AI duy nhat la tab sidebar 'Hoi thoai AI'; SUA 15/12 v303: #gateBtn DA BO han theo quyet bo duong cu 06:22 15/12; nut kiem tra dau vao #mapEntryBtn van con, la nut thuong)", !doc.querySelector("#myPathGo") && !doc.querySelector("#gateBtn") && !doc.querySelector("#mapToNative") && !!doc.querySelector("#myPathMerge") && !!doc.querySelector("#mapEntryBtn") && !doc.querySelector("#mapEntryBtn").classList.contains("btn-primary"));
  w.eval("go('guide')");
  check("U4c2 (v267 D-D12) #bkRoadmapGo da bo khoi tab Huong dan; thay bang link #guideBkGo (dimlink) sang tab Luyen tap", !doc.querySelector("#bkRoadmapGo") && !!doc.querySelector("#guideBkGo") && !doc.querySelector("#guideBkGo").classList.contains("btn-primary") && (() => { doc.querySelector("#guideBkGo").click(); return w.eval("curTab") === "practice"; })());
  w.eval("go('roadmap')");
  check("U4d day noi cac nut lo trinh con lai van con (v304 S1: chi con #mapNextGo Hoc tiep + #mapEntryBtn kiem tra dau vao tren roadmap; SUA 15/12 v303: #gateBtn DA BO — nut kiem tra cuoi chuong nay o [data-chtest] trong than chuong)", ["mapNextGo", "mapEntryBtn"].every(function (id) { var b = doc.querySelector("#" + id); return b && typeof b.onclick === "function"; }) && !!doc.querySelector('#appSidebarNav [data-tab="native"]'));

  // 6. Bot nut Quay lai trung: man bai hoc chi con 1 nut Quay lai (o dau man).
  app.innerHTML = '<div class="lessonframe"><div class="row"><button class="btn" id="btnBack">← Quay lại</button></div></div><div class="qblock"><p>Bai hoc mau.</p></div>';
  w.eval("applyLessonLayout(document.querySelector('#app'))");
  check("U5a cot phu khong con nut Quay lai thua", !doc.querySelector("#sideBack"));
  check("U5b toan man bai hoc chi co dung 1 nut Quay lai", [...app.querySelectorAll("button")].filter(b => b.textContent.trim() === "← Quay lại").length === 1);
  check("U5c dot khu lap 26/10: cot phu lap (Ban do lo trinh / On tap) da bo — chi con tabBar", !doc.querySelector("#sideRoadmap") && !doc.querySelector("#sideReview"));

  // 7. Don code chet an toan.
  check("U6a CSS chet ph-arrow/jawline/jaw-segs/g-tile da go", !/\.ph-arrow|\.jawline|\.jaw-segs|\.g-tile/.test(css));
  check("U6b khong con query .mr-mic (chi con .mr-mic-status van song)", !/querySelector\("\.mr-mic"\)/.test(html) && html.includes(".mr-mic-status"));

  // 8. Chu cu o phong thi: het gio thi Noi thi chuyen sang AI cham.
  check("U7a khong con chu chuyen sang tu danh gia o phong thi", !html.includes("chuyển sang tự đánh giá"));
  check("U7b ghi chu + toast het gio thi Noi ghi AI cham", html.includes("Hết giờ Part này thì tự chuyển sang AI chấm.")
    && html.includes("Đã hết giờ Part này, chuyển sang AI chấm.")
    && html.includes("hết giờ tự chuyển sang AI chấm.")
    && html.includes("Đã hết giờ cả bài Nói, chuyển sang AI chấm."));
  check("U7c chu thich cu ve tu danh gia da sua (khong con trong comment)", !html.includes("chỉ tự đánh giá / ước lượng tại chỗ") && !html.includes("vẫn lấy từ tự đánh giá"));

  // 1. Cache sw.js + push van nguyen.
  check("U8a sw.js co install/activate/fetch xu ly cache", sw.includes('addEventListener("install"') && sw.includes('addEventListener("activate"') && sw.includes('addEventListener("fetch"'));
  check("U8b cache du 4 file tinh + thu muc goc", sw.includes('"./"') && sw.includes('"index.html"') && sw.includes('"content.js"') && sw.includes('"content-new.js"') && sw.includes('"config.js"'));
  check("U8c ban moi co hieu luc ngay (skipWaiting + claim) va xoa cache cu", sw.includes("skipWaiting") && sw.includes("clients.claim") && sw.includes("caches.delete"));
  check("U8d fetch chi chan GET cung nguon, khong chan API ngoai", sw.includes('event.request.method !== "GET"') && sw.includes("url.origin !== self.location.origin"));
  check("U8e xu ly push + bam thong bao van nguyen", sw.includes('addEventListener("push"') && sw.includes('addEventListener("notificationclick"') && sw.includes("showNotification") && sw.includes("openWindow"));

  // Rao chan: khong dua tinh nang da go tro lai.
  check("U9a khong co nut Guong rieng / o guong cu", !html.includes("btnMirror") && !html.includes("vocabMirrorSlot"));
  check("U9b khong co tu cham 4 muc / chu Da-Chua thuoc o the tu", !html.includes("vocab-self-rate") && !html.includes("gd23SelfRate"));
  check("U9c khong co nut Toi khong biet", !html.includes("Tôi không biết"));

  console.log("TOTAL " + total + " PASS " + (total - fails) + " FAIL " + fails);
  process.exit(fails ? 1 : 0);
}
main();
