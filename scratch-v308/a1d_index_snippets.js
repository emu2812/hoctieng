// a1d_index_snippets.js — CAC MIENG PATCH CHO index.html (v308 A1d).
// Moi mieng: NEO (van ban goc duy nhat trong file) + MOI (thay the / chen).
// Khong sua truc tiep cay nhap: nguoi ap dung copy tung mieng theo
// a1d_APPLY.md. Thu tu ap dung: S1..S8 (doc lap nhau, thu tu nao cung duoc).

// ---------- S1. Dieu huong mo bai (renderLesson) ----------
// NEO (1 cho duy nhat):
//   else if (l.type === "zhPh") renderZhPh(app, l);
// MOI — them ngay sau dong neo:
//   else if (l.type === "zhPh") renderZhPh(app, l);
//   else if (l.type === "zhRad") renderZhRad(app, l);

// ---------- S2. Vi tri chang (zhPositionStage) ----------
// NEO (1 cho duy nhat):
//     if (l.type === "zhPh") return 1;
// MOI — them ngay sau dong neo:
//     if (l.type === "zhPh") return 1;
//     if (l.type === "zhRad") return 1;

// ---------- S3. Nut ban do (zhModNodeHTML) — 4 dong ----------
// NEO:
//   var label = kind === "zhGram" ? "Ngữ pháp" : kind === "zhRead" ? "Đọc" : kind === "zhListen" ? "Nghe" : kind === "zhSpeak" ? "Nói" : kind === "zhRole" ? "Nhập vai" : "Viết";
// MOI:
//   var label = kind === "zhRad" ? "Chữ Hán" : kind === "zhGram" ? "Ngữ pháp" : kind === "zhRead" ? "Đọc" : kind === "zhListen" ? "Nghe" : kind === "zhSpeak" ? "Nói" : kind === "zhRole" ? "Nhập vai" : "Viết";
// NEO:
//   var attr = kind === "zhGram" ? "zhgram" : kind === "zhRead" ? "zhread" : kind === "zhListen" ? "zhlisten" : kind === "zhSpeak" ? "zhspeak" : kind === "zhRole" ? "zhrole" : "zhwrite";
// MOI:
//   var attr = kind === "zhRad" ? "zhrad" : kind === "zhGram" ? "zhgram" : kind === "zhRead" ? "zhread" : kind === "zhListen" ? "zhlisten" : kind === "zhSpeak" ? "zhspeak" : kind === "zhRole" ? "zhrole" : "zhwrite";
// NEO:
//   var icon = kind === "zhGram" ? "📖" : kind === "zhRead" ? "📄" : kind === "zhListen" ? "🎧" : kind === "zhSpeak" ? "🗣️" : kind === "zhRole" ? "🎭" : "✍️";
// MOI:
//   var icon = kind === "zhRad" ? "🧩" : kind === "zhGram" ? "📖" : kind === "zhRead" ? "📄" : kind === "zhListen" ? "🎧" : kind === "zhSpeak" ? "🗣️" : kind === "zhRole" ? "🎭" : "✍️";
// NEO:
//   var sub = kind === "zhGram" ? item.quiz.length + " câu hỏi" : kind === "zhRead" ? item.questions.length + " câu hỏi" : kind === "zhListen" ? item.lines.length + " lượt thoại · " + item.questions.length + " câu hỏi" : kind === "zhSpeak" ? item.lines.length + " lượt thoại" : kind === "zhRole" ? item.turns.length + " lượt thoại" : item.kind === "order" ? "sắp xếp từ thành câu" : item.kind === "fill" ? item.questions.length + " câu điền từ" : "viết đoạn ngắn";
// MOI:
//   var sub = kind === "zhRad" ? (item.radicals ? "214 bộ thủ · bảng tra" : "62 chữ mẫu · 4 kiểu cấu tạo") : kind === "zhGram" ? item.quiz.length + " câu hỏi" : kind === "zhRead" ? item.questions.length + " câu hỏi" : kind === "zhListen" ? item.lines.length + " lượt thoại · " + item.questions.length + " câu hỏi" : kind === "zhSpeak" ? item.lines.length + " lượt thoại" : kind === "zhRole" ? item.turns.length + " lượt thoại" : item.kind === "order" ? "sắp xếp từ thành câu" : item.kind === "fill" ? item.questions.length + " câu điền từ" : "viết đoạn ngắn";

// ---------- S4. Ban do chang (zhSeqNodeHTML) ----------
// NEO (1 cho duy nhat):
//   var ARR = { zhGram: ZH_GRAMMAR, zhRead: ZH_READING, zhListen: ZH_LISTENING, zhSpeak: ZH_SPEAK, zhRole: ZH_ROLE, zhWrite: ZH_WRITE };
// MOI:
//   var ARR = { zhGram: ZH_GRAMMAR, zhRead: ZH_READING, zhListen: ZH_LISTENING, zhSpeak: ZH_SPEAK, zhRole: ZH_ROLE, zhWrite: ZH_WRITE, zhRad: ZH_RADICAL_STEPS };

// ---------- S5. Lo trinh chang 1 (zhStageSeq) — chen sau gateway ----------
// NEO (2 dong lien nhau, cuoi ham zhStageSeq):
//   if (stage === 1) out.unshift({ done: !!(state.zhPhDone && state.zhPhDone[ZH_PH_STEPS[0].id]), target: { kind: "zhLesson", title: "Phát âm · Pinyin", type: "Tiếng Trung · Phát âm chặng 1", lesson: { type: "zhPh", idx: 0 } } });
//   return out;
// MOI — chen khoi giua 2 dong neo:
//   if (stage === 1) out.unshift({ done: !!(state.zhPhDone && state.zhPhDone[ZH_PH_STEPS[0].id]), target: { kind: "zhLesson", title: "Phát âm · Pinyin", type: "Tiếng Trung · Phát âm chặng 1", lesson: { type: "zhPh", idx: 0 } } });
//   /* v308 A1d: 2 bai chu Han (bo thu + chiet tu) dung sau buoc pinyin dau
//      chang 1 — chen sau IIFE de giu dung vi tri dau chang; done qua
//      state.zhDone "zhRad:<id>" (nhu zhGram), khong can khoa state moi. */
//   if (stage === 1) {
//     (ZH_RADICAL_STEPS || []).forEach(function (s, i) {
//       out.splice(1 + i, 0, { done: zhModDone("zhRad", s.id), target: { kind: "zhLesson", title: "Chữ Hán: " + s.title, type: "Tiếng Trung · Chữ Hán chặng 1", lesson: { type: "zhRad", idx: i } } });
//     });
//   }
//   return out;

// ---------- S6. Day nut ban do (wireZhMap) ----------
// NEO (1 cho duy nhat):
//   (scope || document).querySelectorAll("[data-zhgram]").forEach(function (b) { b.onclick = function () { openLesson({ type: "zhGram", idx: +b.dataset.zhgram }); }; });
// MOI — them ngay sau dong neo:
//   (scope || document).querySelectorAll("[data-zhgram]").forEach(function (b) { b.onclick = function () { openLesson({ type: "zhGram", idx: +b.dataset.zhgram }); }; });
//   (scope || document).querySelectorAll("[data-zhrad]").forEach(function (b) { b.onclick = function () { openLesson({ type: "zhRad", idx: +b.dataset.zhrad }); }; });

// ---------- S7. Ham render bai chu Han (chen truoc comment v180) ----------
// NEO (1 cho duy nhat):
// /* ---------- v180: 3 BAI BIEN DIEU RIENG (ZH) — 4 PHA ---------- */
// MOI — chen toan bo khoi duoi day TRUOC dong neo (giữ nguyên dòng neo):
/* ---------- v308 A1d: 2 BAI CHU HAN (BO THU + CHIET TU) ---------- */
/* Bai dang ZH_PH_STEPS (hook/examples/rule/tip, khong quiz theo mau v294
   QT-34); done qua state.zhDone "zhRad:<id>" (nhu zhGram). Bang 214 bo
   thu + bang 62 chu mau nam trong <details> gap mac dinh (co che an gon
   QT-34: details.card / details.rule-more, nhu cac bai khac). Khong chan
   "future" nhu bai pinyin: bai chu Han mo duoc nhu bai ngu phap (nguoi
   da xep chang 2+ van mo lai duoc). */
function zhRadTableHTML() {
  var rows = (ZH_RADICALS || []).map(function (e) {
    var r = esc(e.r) + (e.full ? " (" + esc(e.full) + ")" : "") + (e.v ? " · trong chữ: " + esc(e.v) : "") + (e.star ? " ★" : "");
    var ex = e.noEx ? '<span class="mut">Chưa có chữ ví dụ trên web — cần đối chiếu giáo trình</span>'
      : esc(e.ex.join(" · ")) + ' <span class="mut">(' + esc(e.lv) + ')</span>';
    return "<tr><td>" + e.n + "</td><td style=\"font-size:20px\">" + r + "</td><td>" + esc(e.py) + "</td><td>" + esc(e.vi) + "</td><td>" + ex + "</td></tr>";
  }).join("");
  return '<details class="card"><summary><b>Bảng 214 bộ thủ</b> — bấm để mở (★ là 30 bộ gặp nhiều nhất ở HSK 1–2)</summary>'
    + '<p class="mut">Bộ thủ xếp theo số nét từ ít tới nhiều. Cột “Ví dụ” chỉ ghi chữ đã có trên web; bộ nào chưa có chữ ví dụ thì ghi rõ, không bịa.</p>'
    + '<table><thead><tr><th>Số</th><th>Bộ thủ</th><th>Pinyin</th><th>Nghĩa</th><th>Chữ ví dụ</th></tr></thead><tbody>' + rows + "</tbody></table></details>";
}
function zhZheziTableHTML() {
  var rows = (ZH_ZHEZI || []).map(function (z) {
    return "<tr><td style=\"font-size:20px\">" + esc(z.han) + "</td><td>" + esc(z.py) + "</td><td>" + esc(z.vi) + "</td><td>" + esc(z.parts.join(" + ")) + "</td><td>" + (z.kind === "会意" ? "Hội ý" : "Hình thanh") + "</td><td>" + esc(z.lv) + "</td></tr>";
  }).join("");
  return '<details class="card"><summary><b>Bảng 62 chữ chiết mẫu</b> — bấm để mở (50 chữ HSK 1 + 12 chữ HSK 2)</summary>'
    + '<p class="mut">Mỗi chữ tách đúng theo cấu tạo chuẩn (đối chiếu IDS, CHISE). Hội ý = ghép nghĩa; Hình thanh = một mảnh gợi nghĩa, một mảnh gợi âm.</p>'
    + '<table><thead><tr><th>Chữ</th><th>Pinyin</th><th>Nghĩa</th><th>Tách ra</th><th>Kiểu</th><th>Cấp</th></tr></thead><tbody>' + rows + "</tbody></table></details>";
}
function renderZhRad(app, l) {
  var step = (typeof ZH_RADICAL_STEPS !== "undefined") ? ZH_RADICAL_STEPS[l.idx] : null;
  if (!step) { curLesson = null; render(); return; }
  var done = zhModDone("zhRad", step.id);
  var html = lessonHead({ title: "Chữ Hán: " + step.title, type: "Tiếng Trung · Chữ Hán chặng 1" });
  html += '<div class="qblock">'
    + '<p><b>Ví dụ trước:</b></p>' + step.examples.map(function (e) { return '<p>· ' + esc(e) + '</p>'; }).join("")
    + '<details class="rule-more"><summary><b>Xem quy tắc + mẹo</b></summary>' + (step.hook ? '<p>' + esc(step.hook) + '</p>' : '') + '<p><b>Quy tắc:</b> ' + esc(step.rule) + '</p><p>💡 <b>Mẹo:</b> ' + esc(step.tip) + '</p></details>'
    + (step.radicals ? (function () { var v = videoSlotIf("zhPractice:janus2"); return (v ? v : "") + zhRadTableHTML(); })() : "")
    + (step.zhezi ? zhZheziTableHTML() : "")
    + '<p class="mut">Học xong bước này thì vào bài tiếp theo trong chặng.</p>'
    + '<div class="row"><button class="btn btn-primary" id="zhRadDone">Đã học xong bước này →</button></div>'
    + (done ? '<p class="mut">Bước này bạn đã học xong — bấm để học lại.</p>' : '')
    + '</div>';
  app.innerHTML = html;
  wireBack();
  $("#zhRadDone").onclick = function () {
    state.zhDone["zhRad:" + step.id] = true;
    zhAwardOnce("zhRad:" + step.id);
    saveState();
    var t = zhSessionTarget();
    if (t.kind === "zhLesson") openLesson(t.lesson); else { curLesson = null; go("home"); }
  };
}

// ---------- S8. Tom tat cuoi ngay (DaySum_zhTitleForKey) ----------
// NEO (1 cho duy nhat):
//       zhWrite: ["Viết: ", (typeof ZH_WRITE !== "undefined" ? ZH_WRITE : [])] };
// MOI:
//       zhWrite: ["Viết: ", (typeof ZH_WRITE !== "undefined" ? ZH_WRITE : [])],
//       zhRad: ["Chữ Hán: ", (typeof ZH_RADICAL_STEPS !== "undefined" ? ZH_RADICAL_STEPS : [])] };
