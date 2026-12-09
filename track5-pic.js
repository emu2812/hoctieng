/* pic_exercises.js — Bài tập tranh tương tác, track 5 (lớp IELTS 0–3).
 *
 * Module STANDALONE: chỉ dùng DOM thuần, không phụ thuộc code web
 * (index.html / content.js / content-new.js). C2 nối vào web bằng cách
 * gọi 3 hàm render từ viewPracticeT5() — xem pic_exercises_SPEC.md.
 *
 * Dữ liệu: track5-data.json — mục 7 (s7e1, picture_label, 15 từ),
 * mục 10 (s10e1, picture_label, 14 từ), mục 8 (s8, 11 giới từ).
 * TỌA ĐỘ HOTSPOT KHÔNG hardcode trong code render: room/clothes đọc
 * x_pct/y_pct từ từng item truyền vào; prepositions đọc từ
 * item.x_pct/y_pct hoặc opts.positions, chỉ rơi về bảng dữ liệu mặc định
 * T5PicExercises.PREP_POSITIONS khi dữ liệu truyền vào chưa có tọa độ
 * (bảng này là DỮ LIỆU, C2/hiệu chỉnh sau chỉ cần sửa JSON rồi truyền
 * qua opts.positions — không sửa file này).
 *
 * Chuẩn chấm điểm theo web (ARCH_MAP §4.3): mỗi câu là
 *   {type:"MC", q, o:[...], a:<index>, why}
 * đúng +1, sai hiện đáp án đúng + giải thích (nghĩa tiếng Việt trong file).
 *
 * Cách dùng nhanh:
 *   T5PicExercises.renderT5PicRoom(el, s7e1.items, {
 *     imageSrc: "assets/track5/t5-room.png", vocab: s7items,
 *     onComplete: function (r) { ... } });
 * Cả 3 hàm trả về handle {getScore, getTotal, getAnswered, isDone,
 * getQuestions, getAnswers, reset, focusHotspot}.
 *
 * Chạy được cả trong Node (jsdom) để probe — xem probe_pic_exercises.js.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.T5PicExercises = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /* DỮ LIỆU MẶC ĐỊNH — chỉ dùng cho mục 8 (JSON chưa có tọa độ s8).    */
  /* Ước lượng bằng mắt trên image2.png (1416x753). Hotspot đặt tại     */
  /* CON MÈO (vật được hỏi vị trí), trừ "opposite" đặt giữa 2 con mèo.  */
  /* C2 nên chuyển bảng này vào track5-data.json rồi truyền qua         */
  /* opts.positions; khi đó bảng này không còn được dùng.               */
  /* ------------------------------------------------------------------ */
  var PREP_POSITIONS = {
    "in":           { x_pct: 12, y_pct: 18 },
    "on":           { x_pct: 30, y_pct: 16 },
    "under":        { x_pct: 46, y_pct: 26 },
    "in front of":  { x_pct: 64, y_pct: 21 },
    "behind":       { x_pct: 90, y_pct: 22 },
    "next to":      { x_pct: 18, y_pct: 55 },
    "above":        { x_pct: 35, y_pct: 46 },
    "between":      { x_pct: 73, y_pct: 56 },
    "on the left":  { x_pct: 11, y_pct: 85 },
    "on the right": { x_pct: 86, y_pct: 85 },
    "opposite":     { x_pct: 48, y_pct: 85 }
  };

  var IMG_ROOM = "assets/track5/t5-room.png";
  var IMG_CLOTHES = "assets/track5/t5-clothes.png";
  var IMG_PREP = "assets/track5/t5-prepositions.png";

  /* ------------------------------------------------------------------ */
  /* Tiện ích                                                            */
  /* ------------------------------------------------------------------ */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function asArray(items) {
    if (Array.isArray(items)) return items;
    if (items && Array.isArray(items.items)) return items.items;
    return [];
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* 4 lựa chọn: đáp án đúng + 3 nhiễu lấy từ chính pool của mục.
   * opts.shuffle=false -> đáp án đúng ở vị trí đầu (để probe kiểm). */
  function buildOptions(answer, pool, doShuffle) {
    var others = pool.filter(function (w) { return w !== answer; });
    var picks = doShuffle ? shuffle(others).slice(0, 3)
                           : others.slice(0, 3);
    var opts = [answer].concat(picks);
    return doShuffle ? shuffle(opts) : opts;
  }

  function lookupVocab(vocab) {
    var map = {};
    (vocab || []).forEach(function (it) {
      if (it && it.w) map[it.w] = it;
    });
    return map;
  }

  /* ------------------------------------------------------------------ */
  /* CSS — module tự chèn 1 lần (id t5pic-style). Web KHÔNG cần thêm    */
  /* class nào; mọi class dưới đây đều do module tự tạo. Xem SPEC §5.   */
  /* ------------------------------------------------------------------ */
  var STYLE_ID = "t5pic-style";
  var CSS = [
    ".t5pic-wrap{max-width:720px;margin:0 auto;font-family:inherit;color:inherit}",
    ".t5pic-title{font-size:1.15rem;font-weight:700;margin:0 0 4px}",
    ".t5pic-prompt{margin:0 0 10px;opacity:.85}",
    ".t5pic-score{font-weight:700;margin:0 0 10px}",
    ".t5pic-score[aria-live]{min-height:1.4em}",
    ".t5pic-stage{position:relative;width:100%;line-height:0}",
    ".t5pic-stage img{width:100%;height:auto;display:block;border-radius:12px}",
    ".t5pic-hotspot{position:absolute;transform:translate(-50%,-50%);",
    "  width:34px;height:34px;border-radius:50%;border:2px solid #fff;",
    "  background:rgba(37,99,235,.92);color:#fff;font-weight:700;font-size:15px;",
    "  line-height:1;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;",
    "  box-shadow:0 1px 6px rgba(0,0,0,.45);touch-action:manipulation}",
    ".t5pic-hotspot:hover{background:#1d4ed8}",
    ".t5pic-hotspot:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}",
    ".t5pic-hotspot.is-active{background:#f59e0b}",
    ".t5pic-hotspot.is-correct{background:#16a34a}",
    ".t5pic-hotspot.is-wrong{background:#dc2626}",
    ".t5pic-hotspot.is-done{cursor:default}",
    ".t5pic-q{margin-top:12px;border:1px solid #d1d5db;border-radius:12px;padding:12px}",
    ".t5pic-qtext{font-weight:700;margin:0 0 10px}",
    ".t5pic-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}",
    ".t5pic-opt{padding:10px 8px;border:1px solid #9ca3af;border-radius:10px;",
    "  background:#fff;color:#111;cursor:pointer;font-size:1rem;text-align:left;touch-action:manipulation}",
    ".t5pic-opt:hover{border-color:#2563eb}",
    ".t5pic-opt:focus-visible{outline:3px solid #f59e0b;outline-offset:1px}",
    ".t5pic-opt:disabled{cursor:default;opacity:.75}",
    ".t5pic-opt .t5pic-key{display:inline-block;min-width:1.4em;font-weight:700;color:#2563eb}",
    ".t5pic-opt .t5pic-ipa{font-size:.85em;opacity:.7;margin-left:4px}",
    ".t5pic-opt.is-picked-correct{border-color:#16a34a;background:#dcfce7}",
    ".t5pic-opt.is-picked-wrong{border-color:#dc2626;background:#fee2e2}",
    ".t5pic-opt.is-answer{border-color:#16a34a;background:#dcfce7}",
    ".t5pic-feedback{margin-top:10px;padding:10px;border-radius:10px;line-height:1.5}",
    ".t5pic-feedback.ok{background:#dcfce7}",
    ".t5pic-feedback.no{background:#fee2e2}",
    ".t5pic-feedback .t5pic-ex{font-style:italic;margin-top:6px}",
    ".t5pic-done{margin-top:12px;padding:12px;border-radius:12px;background:#eff6ff;text-align:center}",
    ".t5pic-done p{margin:0 0 10px;font-weight:700}",
    ".t5pic-retry{padding:10px 18px;border-radius:10px;border:1px solid #2563eb;",
    "  background:#2563eb;color:#fff;font-weight:700;cursor:pointer;font-size:1rem}",
    ".t5pic-retry:hover{background:#1d4ed8}",
    ".t5pic-hint{font-size:.9em;opacity:.75;margin-top:8px}",
    "@media (max-width:480px){",
    "  .t5pic-hotspot{width:28px;height:28px;font-size:13px}",
    "  .t5pic-opts{grid-template-columns:1fr 1fr}",
    "  .t5pic-title{font-size:1.05rem}",
    "}"
  ].join("\n");

  function ensureStyle(doc) {
    if (!doc || doc.getElementById(STYLE_ID)) return;
    var st = doc.createElement("style");
    st.id = STYLE_ID;
    st.textContent = CSS;
    (doc.head || doc.getElementsByTagName("head")[0] || doc.documentElement)
      .appendChild(st);
  }

  function resolveContainer(container) {
    if (typeof container === "string") {
      var el = (typeof document !== "undefined")
        ? document.getElementById(container) : null;
      if (!el) throw new Error("T5PicExercises: không tìm thấy #" + container);
      return el;
    }
    if (container && container.nodeType === 1) return container;
    throw new Error("T5PicExercises: container phải là element hoặc id.");
  }

  /* ------------------------------------------------------------------ */
  /* Engine chung cho cả 3 bài                                          */
  /* ------------------------------------------------------------------ */
  function renderPicQuiz(container, cfg) {
    var root = resolveContainer(container);
    var doc = root.ownerDocument || (typeof document !== "undefined" ? document : null);
    if (!doc) throw new Error("T5PicExercises: không có document.");
    ensureStyle(doc);

    var opts = cfg.opts || {};
    var doShuffle = opts.shuffle !== false;
    var vocabMap = lookupVocab(opts.vocab);
    var pool = cfg.pool.slice(); // từ của chính mục — nhiễu chỉ lấy từ đây
    var questions = cfg.questions; // [{type:"MC",q,o,a,why,word,vi,ex,ipa,x_pct,y_pct,hint}]
    var total = questions.length;
    var answers = new Array(total).fill(null); // {picked, correct}
    var score = 0;
    var activeIdx = -1;
    var completed = false;

    root.innerHTML = "";
    root.className = (root.className + " t5pic-wrap").trim();

    var titleEl = doc.createElement("h3");
    titleEl.className = "t5pic-title";
    titleEl.textContent = cfg.title;
    root.appendChild(titleEl);

    var promptEl = doc.createElement("p");
    promptEl.className = "t5pic-prompt";
    promptEl.textContent = cfg.prompt;
    root.appendChild(promptEl);

    var scoreEl = doc.createElement("p");
    scoreEl.className = "t5pic-score";
    scoreEl.setAttribute("aria-live", "polite");
    root.appendChild(scoreEl);

    var stage = doc.createElement("div");
    stage.className = "t5pic-stage";
    var img = doc.createElement("img");
    img.src = cfg.imageSrc;
    img.alt = cfg.imageAlt;
    img.setAttribute("draggable", "false");
    stage.appendChild(img);
    root.appendChild(stage);

    var qBox = doc.createElement("div");
    qBox.className = "t5pic-q";
    qBox.style.display = "none";
    qBox.setAttribute("aria-live", "polite");
    root.appendChild(qBox);

    var doneBox = doc.createElement("div");
    doneBox.className = "t5pic-done";
    doneBox.style.display = "none";
    root.appendChild(doneBox);

    var hintEl = doc.createElement("p");
    hintEl.className = "t5pic-hint";
    hintEl.textContent = "Chạm (hoặc Tab rồi Enter) vào một số trên tranh, rồi chọn đáp án. " +
      "Phím 1–4 chọn đáp án khi đang trả lời.";
    root.appendChild(hintEl);

    var hotspotEls = [];

    function renderScore() {
      var done = answers.filter(function (a) { return a !== null; }).length;
      scoreEl.textContent = "Điểm: " + score + " / " + total +
        "  ·  Đã trả lời: " + done + " / " + total;
    }

    function emitProgress() {
      if (typeof opts.onProgress === "function") {
        opts.onProgress({
          score: score, total: total,
          answered: answers.filter(function (a) { return a !== null; }).length,
          done: completed
        });
      }
    }

    function finishIfDone() {
      if (completed) return;
      if (answers.every(function (a) { return a !== null; })) {
        completed = true;
        doneBox.style.display = "";
        doneBox.innerHTML = "";
        var p = doc.createElement("p");
        p.textContent = "Hoàn thành! Bạn được " + score + " / " + total + " điểm.";
        doneBox.appendChild(p);
        var btn = doc.createElement("button");
        btn.type = "button";
        btn.className = "t5pic-retry";
        btn.textContent = "Làm lại";
        btn.addEventListener("click", function () { api_reset(); });
        doneBox.appendChild(btn);
        emitProgress();
        if (typeof opts.onComplete === "function") {
          opts.onComplete({
            score: score, total: total, done: true,
            answers: answers.map(function (a, i) {
              return { index: i, word: questions[i].word,
                       picked: a ? a.picked : null,
                       correct: a ? a.correct : false };
            })
          });
        }
      }
    }

    function openQuestion(idx) {
      activeIdx = idx;
      var qq = questions[idx];
      hotspotEls.forEach(function (el, i) {
        el.classList.toggle("is-active", i === idx);
      });
      qBox.style.display = "";
      qBox.innerHTML = "";
      var qt = doc.createElement("p");
      qt.className = "t5pic-qtext";
      qt.textContent = "Vị trí số " + (idx + 1) + ": " + qq.q;
      qBox.appendChild(qt);
      var grid = doc.createElement("div");
      grid.className = "t5pic-opts";
      qBox.appendChild(grid);
      var already = answers[idx];
      qq.o.forEach(function (word, oi) {
        var b = doc.createElement("button");
        b.type = "button";
        b.className = "t5pic-opt";
        b.dataset.value = word;
        b.dataset.index = String(oi);
        var key = doc.createElement("span");
        key.className = "t5pic-key";
        key.textContent = (oi + 1) + ".";
        b.appendChild(key);
        b.appendChild(doc.createTextNode(" " + word));
        var it = vocabMap[word];
        if (it && it.ipa) {
          var ipa = doc.createElement("span");
          ipa.className = "t5pic-ipa";
          ipa.textContent = it.ipa;
          b.appendChild(ipa);
        }
        if (already) {
          b.disabled = true;
          if (oi === qq.a) b.classList.add("is-answer");
          if (oi === already.picked) {
            b.classList.add(already.correct ? "is-picked-correct" : "is-picked-wrong");
          }
        } else {
          b.addEventListener("click", function () { answer(idx, oi); });
        }
        grid.appendChild(b);
      });
      if (already) showFeedback(idx, already);
      // Phím số 1–4 chọn đáp án khi panel đang mở.
      qBox.onkeydown = function (ev) {
        if (answers[idx]) return;
        var n = parseInt(ev.key, 10);
        if (n >= 1 && n <= qq.o.length) {
          ev.preventDefault();
          answer(idx, n - 1);
        }
      };
      var first = grid.querySelector(".t5pic-opt:not([disabled])");
      if (first && opts.autofocus !== false) {
        try { first.focus(); } catch (e) { /* jsdom: bỏ qua */ }
      }
    }

    function showFeedback(idx, ans) {
      var qq = questions[idx];
      var fb = doc.createElement("div");
      fb.className = "t5pic-feedback " + (ans.correct ? "ok" : "no");
      var head = doc.createElement("div");
      head.textContent = ans.correct
        ? "Đúng rồi! " + qq.word + " — " + qq.vi
        : "Chưa đúng. Đáp án đúng là “" + qq.word + "” — " + qq.vi;
      fb.appendChild(head);
      if (qq.ex) {
        var ex = doc.createElement("div");
        ex.className = "t5pic-ex";
        ex.textContent = "Ví dụ: " + qq.ex;
        fb.appendChild(ex);
      }
      var old = qBox.querySelector(".t5pic-feedback");
      if (old) old.remove();
      qBox.appendChild(fb);
    }

    function answer(idx, pickedIdx) {
      if (answers[idx] !== null) return; // mỗi câu chỉ chấm 1 lần
      var qq = questions[idx];
      var correct = pickedIdx === qq.a;
      answers[idx] = { picked: pickedIdx, correct: correct };
      if (correct) score += 1;
      var hs = hotspotEls[idx];
      hs.classList.add("is-done", correct ? "is-correct" : "is-wrong");
      hs.textContent = correct ? "✓" : "✕";
      hs.title = qq.word + " — " + qq.vi;
      var btns = qBox.querySelectorAll(".t5pic-opt");
      btns.forEach(function (b, oi) {
        b.disabled = true;
        if (oi === qq.a) b.classList.add("is-answer");
        if (oi === pickedIdx) {
          b.classList.add(correct ? "is-picked-correct" : "is-picked-wrong");
        }
      });
      showFeedback(idx, answers[idx]);
      renderScore();
      emitProgress();
      finishIfDone();
    }

    function api_reset() {
      score = 0;
      completed = false;
      activeIdx = -1;
      answers = new Array(total).fill(null);
      questions.forEach(function (qq, i) {
        var hs = hotspotEls[i];
        hs.classList.remove("is-done", "is-correct", "is-wrong", "is-active");
        hs.textContent = String(i + 1);
        hs.title = qq.hint || ("Vị trí " + (i + 1));
      });
      qBox.style.display = "none";
      qBox.innerHTML = "";
      doneBox.style.display = "none";
      doneBox.innerHTML = "";
      renderScore();
      emitProgress();
      if (typeof opts.onReset === "function") opts.onReset();
    }

    // Hotspot: nút <button> -> focus được bằng Tab, Enter/Space mở câu hỏi.
    questions.forEach(function (qq, i) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "t5pic-hotspot";
      b.textContent = String(i + 1);
      b.style.left = qq.x_pct + "%";
      b.style.top = qq.y_pct + "%";
      b.setAttribute("aria-label", "Vị trí " + (i + 1) + ": " + (qq.hint || qq.q));
      b.title = qq.hint || ("Vị trí " + (i + 1));
      b.addEventListener("click", function () { openQuestion(i); });
      stage.appendChild(b);
      hotspotEls.push(b);
    });

    renderScore();

    return {
      getScore: function () { return score; },
      getTotal: function () { return total; },
      getAnswered: function () {
        return answers.filter(function (a) { return a !== null; }).length;
      },
      isDone: function () { return completed; },
      getQuestions: function () {
        return questions.map(function (qq) {
          return { type: qq.type, q: qq.q, o: qq.o.slice(), a: qq.a, why: qq.why };
        });
      },
      getAnswers: function () {
        return answers.map(function (a, i) {
          return a ? { index: i, word: questions[i].word,
                       picked: a.picked, correct: a.correct } : null;
        });
      },
      reset: api_reset,
      focusHotspot: function (i) {
        var el = hotspotEls[i || 0];
        if (el) el.focus();
        return !!el;
      },
      openQuestion: openQuestion,
      _hotspots: hotspotEls,
      _qBox: qBox
    };
  }

  /* Chuẩn hóa 1 item picture_label (s7e1/s10e1) thành câu MC.
   * item: {q, a, x_pct, y_pct, position_hint}; vi/ipa lấy từ vocab (w===a). */
  function normalizePicItem(item, vocabMap, pool, doShuffle) {
    var word = item.a;
    var v = vocabMap[word] || {};
    var vi = item.vi || v.vi || "";
    var o = buildOptions(word, pool, doShuffle);
    var q = item.q || item.position_hint || ("Đồ vật ở vị trí này là gì?");
    return {
      type: "MC",
      q: q,
      o: o,
      a: o.indexOf(word),
      why: word + ": " + vi,
      word: word, vi: vi, ex: item.ex || v.ex || "",
      ipa: item.ipa || v.ipa || "",
      x_pct: item.x_pct, y_pct: item.y_pct,
      hint: item.position_hint || item.q || ""
    };
  }

  /* ------------------------------------------------------------------ */
  /* 1. Tranh phòng khách — mục 7 (15 đồ dùng trong nhà)                */
  /* ------------------------------------------------------------------ */
  function renderT5PicRoom(container, items, opts) {
    opts = opts || {};
    var list = asArray(items);
    var vocabMap = lookupVocab(opts.vocab);
    var pool = list.map(function (it) { return it.a; });
    var qs = list.map(function (it) {
      return normalizePicItem(it, vocabMap, pool, opts.shuffle !== false);
    });
    return renderPicQuiz(container, {
      opts: opts,
      title: opts.title || "Đồ dùng trong nhà — chạm vào tranh",
      prompt: opts.prompt ||
        "Điền từ Tiếng Anh vào các đồ dùng tương ứng trong bức tranh sau. " +
        "Chạm vào một số trên tranh rồi chọn từ đúng.",
      imageSrc: opts.imageSrc || IMG_ROOM,
      imageAlt: opts.imageAlt || "Tranh phòng khách với các đồ dùng trong nhà",
      pool: pool, questions: qs
    });
  }

  /* ------------------------------------------------------------------ */
  /* 2. Tranh quần áo — mục 10 (14 món)                                 */
  /* ------------------------------------------------------------------ */
  function renderT5PicClothes(container, items, opts) {
    opts = opts || {};
    var list = asArray(items);
    var vocabMap = lookupVocab(opts.vocab);
    var pool = list.map(function (it) { return it.a; });
    var qs = list.map(function (it) {
      return normalizePicItem(it, vocabMap, pool, opts.shuffle !== false);
    });
    return renderPicQuiz(container, {
      opts: opts,
      title: opts.title || "Quần áo — chạm vào tranh",
      prompt: opts.prompt ||
        "Điền từ thích hợp vào tranh sau. Chạm vào một số trên tranh rồi chọn từ đúng.",
      imageSrc: opts.imageSrc || IMG_CLOTHES,
      imageAlt: opts.imageAlt || "Tranh lưới 14 món quần áo",
      pool: pool, questions: qs
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Mèo + hộp — mục 8 (11 giới từ).                                 */
  /* items: mảng từ của mục s8 [{w, vi, ex, ipa}] (T5_VOCAB s8) HOẶC    */
  /* mảng dạng exercise [{a, x_pct, y_pct}] (khi JSON đã có tọa độ).     */
  /* Tọa độ lấy theo thứ tự: item.x_pct -> opts.positions[w] ->          */
  /* PREP_POSITIONS (bảng dữ liệu mặc định, xem đầu file).               */
  /* ------------------------------------------------------------------ */
  function renderT5Prepositions(container, items, opts) {
    opts = opts || {};
    var list = asArray(items);
    var vocabMap = lookupVocab(opts.vocab);
    var positions = opts.positions || {};
    var doShuffle = opts.shuffle !== false;
    var pool = list.map(function (it) { return it.w || it.a; });
    var qs = list.map(function (it) {
      var word = it.w || it.a;
      var v = vocabMap[word] || {};
      var vi = it.vi || v.vi || "";
      var ex = it.ex || v.ex || "";
      var pos = (it.x_pct != null)
        ? { x_pct: it.x_pct, y_pct: it.y_pct }
        : (positions[word] || PREP_POSITIONS[word] || { x_pct: 50, y_pct: 50 });
      var q = it.question || it.q ||
        (word === "opposite"
          ? "Hai con mèo đang ở vị trí nào so với nhau?"
          : "Con mèo đang ở đâu so với cái hộp?");
      var o = buildOptions(word, pool, doShuffle);
      return {
        type: "MC", q: q, o: o, a: o.indexOf(word),
        why: word + ": " + vi + (ex ? " Ví dụ: " + ex : ""),
        word: word, vi: vi, ex: ex, ipa: it.ipa || v.ipa || "",
        x_pct: pos.x_pct, y_pct: pos.y_pct,
        hint: word === "opposite"
          ? "Hai con mèo ngồi đối mặt nhau ở hàng dưới cùng"
          : "Con mèo so với cái hộp — " + word
      };
    });
    return renderPicQuiz(container, {
      opts: opts,
      title: opts.title || "Vị trí — mèo và hộp",
      prompt: opts.prompt ||
        "Chạm vào một hình mèo + hộp trong tranh, rồi chọn giới từ đúng: " +
        "con mèo đang ở đâu so với cái hộp?",
      imageSrc: opts.imageSrc || IMG_PREP,
      imageAlt: opts.imageAlt || "Tranh mèo và hộp minh họa các giới từ chỉ vị trí",
      pool: pool, questions: qs
    });
  }

  return {
    renderT5PicRoom: renderT5PicRoom,
    renderT5PicClothes: renderT5PicClothes,
    renderT5Prepositions: renderT5Prepositions,
    PREP_POSITIONS: PREP_POSITIONS,
    IMG_ROOM: IMG_ROOM,
    IMG_CLOTHES: IMG_CLOTHES,
    IMG_PREP: IMG_PREP,
    CSS: CSS
  };
});
