// Audit hanh trinh - phan 3: man bai hoc tung loai (READ-ONLY).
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
  const contentJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "content.js"), "utf8");
  const contentNew = fs.readFileSync(path.join(DIR, "content-new.js"), "utf8");
  const configJs = fs.readFileSync(path.join(DIR, "..", "english-web-standalone", "config.js"), "utf8");
  w.eval(configJs + "\n" + contentJs + "\n" + contentNew + "\n" + inlines);
  try { w.eval("render();"); } catch (e) {}
  return w;
}
function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
function dumpLesson(tag, w) {
  const app = w.document.querySelector("#app");
  const t = txt(app);
  console.log("--- [" + tag + "] headings: " + [...app.querySelectorAll("h1,h2,h3")].map(h => "<" + h.tagName + "> " + txt(h).slice(0, 70)).join(" | "));
  console.log("--- [" + tag + "] text dau (700): " + t.slice(0, 700));
  console.log("--- [" + tag + "] nut (toi da 20): " + [...app.querySelectorAll("button")].slice(0, 20).map(b => "[" + (b.className || "") + "] " + txt(b).slice(0, 45)).join(" | "));
  console.log("--- [" + tag + "] input/textarea: " + app.querySelectorAll("input,textarea,select").length + "; audio/video: " + app.querySelectorAll("audio,video,iframe").length);
  return t;
}
function openStep(track, attr, id) {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("' + track + '"); go("roadmap");}catch(e){console.log("nav throw:"+e.message);}');
  const btn = w.document.querySelector("button[" + attr + '="' + id + '"]');
  if (!btn) { console.log("--- [" + track + ":" + id + "] KHONG TIM THAY NUT"); return null; }
  // Mo details cha neu nut nam trong details dong (jsdom click van hoat dong, nhung cu mo cho chac)
  let d = btn.closest("details"); if (d) d.open = true;
  try { btn.click(); } catch (e) { console.log("click throw: " + e.message); return null; }
  return w;
}
function firstStepOf(track, kind) {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("' + track + '");}catch(e){}');
  const stages = w.eval(track === "tc" ? "TC_STAGES" : "TP_STAGES");
  const meta = w.eval(track === "tc" ? "tcStepMeta" : "tpStepMeta");
  for (const st of stages) for (const s of st.steps) {
    try { const m = meta(s); if (m && m.kind === kind) return s; } catch (e) {}
  }
  return null;
}

// TC lessons
["vocab", "gram", "listen", "read"].forEach(function (kind) {
  const id = firstStepOf("tc", kind);
  console.log("\n===== TC " + kind + " (buoc " + id + ") =====");
  if (!id) { console.log("  khong co buoc loai nay"); return; }
  const w = openStep("tc", "data-tcstep", id);
  if (w) {
    const t = dumpLesson("TC:" + kind + ":" + id, w);
    if (kind === "gram") {
      const iVd = t.search(/Ví dụ/i), iRule = t.search(/Quy tắc|Cách dùng|Công thức/i);
      console.log("--- vi tri 'Ví dụ'=" + iVd + ", 'Quy tắc/Cách dùng/Công thức'=" + iRule + " => " + (iVd >= 0 && iRule >= 0 ? (iVd < iRule ? "VI DU TRUOC" : "QUY TAC TRUOC") : "thieu mot trong hai"));
    }
    if (kind === "vocab") {
      console.log("--- nghia co hien ngay? " + (/Hiện nghĩa/.test(t) ? "KHONG (nut Hien nghia = che dap an)" : "CO? (khong thay nut Hien nghia)"));
      console.log("--- co nut tu danh gia (Da nho/Chua nho/Da thuoc)? " + (/Đã nhớ|Chưa nhớ|Đã thuộc|Nhớ rồi|Chưa thuộc/i.test(t) ? "CO" : "KHONG"));
      console.log("--- co nut Xong/Hoan thanh/Ket thuc bai? " + (/Hoàn thành|Xong bài|Kết thúc|Đã học xong/i.test(t) ? "CO" : "KHONG"));
    }
    if (kind === "listen" || kind === "read") {
      console.log("--- co dong ho/bam gio? " + (/phút|giây|đồng hồ|bấm giờ/i.test(t) ? "CO" : "KHONG") + "; co dap an/giai thich? " + (/Giải thích|Vì sao|Đáp án/i.test(t) ? "CO" : "KHONG"));
    }
  }
});

// TP write (3 buoc?)
(function () {
  const id = firstStepOf("tp", "write");
  console.log("\n===== TP write (buoc " + id + ") =====");
  if (!id) { console.log("  khong co buoc write"); return; }
  const w = openStep("tp", "data-tpstep", id);
  if (w) {
    const t = dumpLesson("TP:write:" + id, w);
    console.log("--- co 3 buoc Viet->Tu cham->Viet lai? " + (/Tự chấm|tự đánh giá/i.test(t) ? "CO tu cham; " : "KHONG tu cham; ") + (/Viết lại|bản sửa/i.test(t) ? "CO viet lai" : "KHONG viet lai"));
    console.log("--- co 4 tieu chi cham? " + (/tiêu chí/i.test(t) ? "CO" : "KHONG"));
  }
})();

// EN: bai hoc qua map (click step-row theo text)
function openEnByText(matchRe, label) {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("en"); go("roadmap");}catch(e){console.log("nav throw:"+e.message);}');
  const rows = [...w.document.querySelectorAll("button.step-row")];
  const b = rows.find(x => matchRe.test(txt(x)));
  console.log("\n===== EN " + label + " =====");
  if (!b) { console.log("  khong tim thay nut theo text"); return; }
  console.log("  nut: " + txt(b).slice(0, 80));
  try { b.click(); } catch (e) { console.log("click throw: " + e.message); return; }
  const t = dumpLesson("EN:" + label, w);
  return t;
}
(function () {
  const tSpeak = openEnByText(/Hometown|Nói/i, "speak (Hometown)");
  if (tSpeak) console.log("--- speak: co 4 tieu chi? " + (/tiêu chí/i.test(tSpeak) ? "CO" : "KHONG") + "; co 'AI cham'/'May uoc luong'/'Tu danh gia'? " + (/AI|Máy ước lượng|Tự đánh giá/i.test(tSpeak) ? "CO" : "KHONG"));
  const tWrite = openEnByText(/Chép câu mẫu|Điền câu mẫu/i, "write (Chep/ Dien cau mau)");
  if (tWrite) console.log("--- write: co tu cham/viet lai? " + (/Tự chấm|Viết lại|bản sửa/i.test(tWrite) ? "CO" : "KHONG"));
  const tPron = openEnByText(/44 âm/i, "pron (44 am)");
  if (tPron) console.log("--- pron: co khau hinh/mat/giong? " + (/khẩu hình|miệng|giọng|phát âm/i.test(tPron) ? "CO" : "KHONG") + "; co khoa tuan tu? " + (/theo thứ tự|tuần tự|khóa/i.test(tPron) ? "CO" : "KHONG"));
})();

// ZH: bai hoc qua path-node
function openZhByText(matchRe, label) {
  const w = loadWindow();
  w.eval('try{chooseLandingTrack("zh"); go("roadmap");}catch(e){console.log("nav throw:"+e.message);}');
  const nodes = [...w.document.querySelectorAll("button.path-node")];
  const b = nodes.find(x => matchRe.test(txt(x)));
  console.log("\n===== ZH " + label + " =====");
  if (!b) { console.log("  khong tim thay node"); return; }
  console.log("  node: " + txt(b).slice(0, 90));
  try { b.click(); } catch (e) { console.log("click throw: " + e.message); return; }
  const t = dumpLesson("ZH:" + label, w);
  return t;
}
(function () {
  const tPron = openZhByText(/Thanh điệu/, "pron (Thanh dieu)");
  if (tPron) console.log("--- zh pron: co pinyin/thanh dieu? " + (/pinyin|thanh điệu/i.test(tPron) ? "CO" : "KHONG") + "; co video khau hinh? " + (/video|khẩu hình/i.test(tPron) ? "CO" : "KHONG"));
  const tVoc = openZhByText(/Chào hỏi và làm quen/, "vocab (Chao hoi)");
  if (tVoc) console.log("--- zh vocab: co chu Han + pinyin + nghia? " + (/pinyin/i.test(tVoc) ? "CO pinyin; " : "KHONG pinyin; ") + (/Hiện nghĩa|Hiện đáp án/i.test(tVoc) ? "che nghia" : "nghia hien ngay?"));
})();

// HOME tc/tp/zh co tien trinh (so nut primary + shortcut)
["tc", "tp", "zh"].forEach(function (track) {
  console.log("\n===== HOME " + track + " (co tien trinh: xp=120) =====");
  try {
    const w = loadWindow();
    w.eval('try{chooseLandingTrack("' + track + '"); state.xp=120; go("home");}catch(e){console.log("throw:"+e.message);}');
    const app = w.document.querySelector("#app");
    console.log("--- btn-primary: " + JSON.stringify([...app.querySelectorAll("button.btn-primary")].map(b => txt(b).slice(0, 55))));
    console.log("--- 'Tiếp theo' xuat hien: " + (txt(app).match(/Tiếp theo/g) || []).length + " lan; tong nut: " + app.querySelectorAll("button").length);
    console.log("--- greeting: " + (txt(app).match(/Hôm nay[^.]*\.|Chào bạn[^.]*\./g) || []).slice(0, 2).join(" | "));
  } catch (e) { console.log("  THROW: " + e.message); }
});
console.log("\nDONE probe lesson");
