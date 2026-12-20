// ============================================================================
// a1b — PATCH index.html cho TP_STRAT (Đợt A(1) v308, nhóm A1b, 19/12/2026)
// CHỈ SOẠN PATCH — KHÔNG sửa cây nháp. Áp 3 điểm sửa dưới đây (xem chi tiết
// + neo chính xác trong a1b_APPLY.md). Cơ chế hiển thị dùng lại đúng mẫu của
// bài ngữ pháp TP (tpOpenStep kind "gram", index.html ~40337): ví dụ trước,
// quy tắc sau, rồi mới luyện tập; phần mẹo + bẫy nằm trong <details> ĐÓNG
// MẶC ĐỊNH lần đầu (QT-34: chính nổi bật, phụ cần thiết thì gọn).
// ============================================================================

// ---------------------------------------------------------------------------
// SỬA 1 — tpStepMeta(): thêm bước "y" (chiến thuật thi). Neo:
//   if (k === "o") { var ro = (typeof TP_ROLE !== "undefined") ? TP_ROLE[n] : null; return ro ? { kind: "role", title: "Nhập vai: " + ro.title, ref: n } : null; } /* v266 W5 (TP-ROLE): buoc Nhap vai TOPIK o0-o31 (8 moi chang, ngang TC_ROLE) */
// Chèn NGAY SAU dòng đó:
// ---------------------------------------------------------------------------
//   /* v308 A1b: buoc chien thuat thi TOPIK II "y0".."y18" — du lieu TP_STRAT
//      (content-new.js). Khong nam trong TP_STAGES (bai tham khao, mo tu trang
//      Luyen tap, nhu nut thi thu m0-m4 co san duong vao rieng). */
//   if (k === "y") { var ys = (typeof TP_STRAT !== "undefined") ? TP_STRAT[n] : null; return ys ? { kind: "strat", title: "Chiến thuật: " + ys.name, ref: n } : null; }

// ---------------------------------------------------------------------------
// SỬA 2 — tpOpenStep(): thêm nhánh kind "strat", đặt NGAY TRƯỚC dòng:
//   if (m.kind === "sandhi") { pronPreload("tp"); /* v295: biến âm TP */
// Toàn bộ khối mới (dán nguyên văn):
// ---------------------------------------------------------------------------
/*
  if (m.kind === "strat") {
    var y = TP_STRAT[m.ref];
    var ySkill = (y.skill === "read") ? "ĐỌC" : "NGHE";
    var renderStratQuiz = function () {
      var htmlQ = tpBackBtnHTML(back) + skipBanner + '<section class="card"><p class="eyebrow">TOPIK · CHIẾN THUẬT THI · ' + ySkill + ' · ' + esc(y.range) + '</p><h2>' + esc(y.name) + '</h2>' + tpQuizBlockHTML(y.quiz, "y", { hints: true }) + '<div class="row"><button class="btn btn-primary" id="tpFinishBtn">Xong bài này (+10 XP)</button></div></section>';
      app.innerHTML = htmlQ; app._tpQs = y.quiz;
      tpWireQuiz(app, id, "tpFinishBtn", { hints: true, lessonId: "tpStrat:" + m.ref });
      paginateQuiz(app, "tpq", "tp", "tpFinishBtn");
      document.getElementById("tpFinishBtn").onclick = function () { if (tpMarkDone(id)) { this.textContent = "Đã xong ✓"; this.disabled = true; } };
      tpWireBack(back);
    };
    var yEx = (y.examples && y.examples.length) ? y.examples : null;
    // QT-34: meo + bay trong <details> DONG MAC DINH lan dau (khac
    // gramRuleOpenAttr mac dinh MO); chi mo san khi nguoi hoc da tu mo
    // truoc do (state.gramRuleOpen luu lua chon cua nguoi hoc).
    var yTipsOpen = (state.gramRuleOpen && state.gramRuleOpen["tpStrat:" + m.ref] !== undefined) ? gramRuleOpenAttr("tpStrat:" + m.ref) : "";
    var htmlY = tpBackBtnHTML(back) + skipBanner + '<section class="card"><p class="eyebrow">TOPIK · CHIẾN THUẬT THI · ' + ySkill + ' · ' + esc(y.range) + '</p><h2>' + esc(y.name) + '</h2>' + gramPhaseBarHTML("theory")
      + '<p class="mut">' + esc(y.explain) + '</p>'
      + (yEx ? '<p><b>Nghe ví dụ trước:</b></p>' + yEx.map(function (e, ei) { return '<p>· ' + esc(e.t) + ' <button class="btn" data-tpstatex="' + ei + '">🔊 Nghe</button></p>'; }).join("") : '')
      + (y.map ? '<p><b>Bản đồ 15 dạng:</b></p><ol>' + y.map.map(function (mm) { return '<li>' + esc(mm) + '</li>'; }).join("") + '</ol>' : '')
      + '<p><b>Cách làm:</b> ' + esc(y.rule) + '</p>'
      + (y.tips ? '<details class="rule-more" data-gram-rule="tpStrat:' + m.ref + '"' + yTipsOpen + '><summary><b>Xem mẹo + từ khóa + bẫy thường gặp</b></summary><p>' + esc(y.tips) + '</p></details>' : '')
      + '<p class="mut">Bài này có ' + y.quiz.length + ' câu hỏi thực hành.</p><div class="row"><button class="btn btn-primary" id="tpStratStart">Vào luyện tập →</button></div></section>';
    app.innerHTML = htmlY;
    gramRuleWire(app, "tpStrat:" + m.ref);
    if (yEx) app.querySelectorAll("[data-tpstatex]").forEach(function (b) { b.onclick = function () { try { tpSpeak(yEx[+b.dataset.tpstatex].s); } catch (e) {} }; });
    document.getElementById("tpStratStart").onclick = renderStratQuiz;
    tpWireBack(back); return;
  }
*/

// ---------------------------------------------------------------------------
// SỬA 3a — viewPracticeTp(): thêm mục "Chiến thuật thi TOPIK II" NGAY TRƯỚC
// dòng (neo):
//   /* v290 W2 S2-A6: them 4 thi thu TOPIK II Cap 3–6 (m1–m4, da co trong kho +
//      tpStepMeta) vao G4 — truoc day G4 chi co 1 nut TOPIK I. */
// Chèn NGAY TRƯỚC khối comment đó:
// ---------------------------------------------------------------------------
/*
  html += '<section class="card" id="tpStratSec"><h3>🎯 Chiến thuật thi TOPIK II (' + TP_STRAT.length + ' bài)</h3><p class="mut">Chiến thuật từng dạng câu Nghe (50 câu) và Đọc (50 câu) — học trước khi làm thi thử. Mỗi bài: ví dụ trước, quy tắc sau, rồi luyện 2–3 câu tự soạn (không dùng câu đề thi thật).</p><p class="mut"><b>Nghe — ' + TP_STRAT.filter(function (s) { return s.skill === "listen"; }).length + ' bài:</b></p><div class="row">' + TP_STRAT.map(function (s, i) { return s.skill === "listen" ? tpStepBtnHTML("y" + i) : ""; }).join("") + '</div><p class="mut"><b>Đọc — ' + TP_STRAT.filter(function (s) { return s.skill === "read"; }).length + ' bài:</b></p><div class="row">' + TP_STRAT.map(function (s, i) { return s.skill === "read" ? tpStepBtnHTML("y" + i) : ""; }).join("") + '</div></section>';
*/

// ---------------------------------------------------------------------------
// SỬA 3b — Gom nhóm G1–G6 trong viewPracticeTp(): thêm 1 luật gom mục mới
// vào G4 "Thi". Neo (2 dòng — dòng "Thi thử" riêng lẻ xuất hiện 2 lần trong
// file, dòng sau là dòng riêng của TP nên cặp 2 dòng mới duy nhất):
//   else if (h3.indexOf("Thi thử") === 0) put(G4, el);
//   else if (el.querySelector("#tpPracticeEntryBtn")) put(G4, el);
// Chèn dòng mới GIỮA 2 dòng neo đó:
// ---------------------------------------------------------------------------
//   else if (id === "tpStratSec") put(G4, el); /* v308 A1b: Chien thuat thi
//      TOPIK II vao G4 cung Thi thu (hoc chien thuat truoc khi thi thu). */
