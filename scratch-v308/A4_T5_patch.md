# A4 — TRACK 5 (Đợt A, v308) — GHI CHÚ ÁP DỤNG PATCH

- Nguồn yêu cầu: `AUDIT_DU_DUNG_v307.md` §10.4 (mục 4) + `AUDIT_TRACK5.md` §3b/§4
  (S2-1 thiếu Nghe hiểu, S2-2 Đọc không vào pool, S2-3 kiểm tra mở luôn không cổng 80%,
  S2-5 126 thẻ thiếu ví dụ).
- File dữ liệu: [`A4_T5_data.js`](sandbox://workspace/ielts-rebuild/scratch-v308/A4_T5_data.js)
  (126 ví dụ + 6 bài nghe hiểu). File này: ghi chú áp dụng.
- Cây đích: `~/workspace/ielts-rebuild/` (nháp = live v307). KHÔNG sửa cây nháp ở đây.
- Số dòng nêu dưới đây đo trên cây nháp ngày 19/12/2026 (content-new.js, index.html).
  Integrator đối chiếu lại bằng neo tên hàm/biến trước khi sửa (số dòng có thể lệch
  sau các đợt khác).
- Nguyên tắc áp dụng: chỉ chạm đúng các neo liệt kê; KHÔNG sửa dòng cũ ngoài neo;
  KHÔNG đổi literal kết thúc dòng (`});`/`]);` riêng dòng) ở các strip cũ — xem bẫy
  strip v262 trong `AGENTS.md`. Áp xong chạy kiểm chứng §7 rồi mới giao verifier.

## Thứ tự áp dụng (làm theo đúng thứ tự này)

| # | Việc | File đích | Tóm tắt |
|---|------|-----------|---------|
| 1 | 126 ví dụ (§1) | `content-new.js:120990` (`T5_VOCAB`) | Merge `ex`+`exv` bằng script, khóa `(sec, w)` |
| 2 | 6 bài nghe — dữ liệu (§2) | `content-new.js` sau dòng 121174 | Chèn nguyên khối `var T5_LISTEN = [...]` |
| 3 | Đọc W3 vào pool (§3) | `index.html` `t5CheckQuestions` (~39388) | `exIdx` W3 + mang `passage` + render đoạn đọc |
| 4 | Cổng 80% (§4) | `index.html` `t5OpenCheck` (~39408) + 4 câu chữ | Hàm `t5CheckOpen` mới + chặn mở khi chưa đủ |
| 5 | Mục Nghe ở tab Luyện tập (§5) | `index.html` `viewPracticeT5` + `s2NormalizePractice` + hàm `t5OpenListen` mới | Thẻ `t5ListenCard` + tiêu đề mục Nghe + hàm mở bài |

## §1 — 126 ví dụ cho 126 thẻ (s1, s3, s5, s6, s7, s9, s10)

### 1.1. Đối chiếu nguồn (đã đo bằng máy, 19/12)

- Dump gốc: `scratch-audit-du-dung/t5dump/T5_VOCAB.json` = `T5_VOCAB` trong
  `content-new.js:120990` (khớp từng thẻ — dump đọc từ cây nháp = live v307).
- Đếm: 157 thẻ; có `ex` sẵn 31 thẻ (s8 Vị trí 11/11, s11 Daily Routine 20/20);
  thiếu `ex` đúng **126 thẻ**: s1 28, s3 24, s5 20, s6 10, s7 15, s9 15, s10 14.
- Khóa ghép `(sec, w)` là duy nhất trong từng bộ (đã kiểm bằng máy — không trùng).
- Định dạng: khớp schema thẻ hiện có — `ex` (câu tiếng Anh) + `exv` (dịch tiếng Việt).
  Renderer thẻ từ `renderTcTpVocab5` (`index.html:37615`) đã hiện cả hai: `ex` ở mọi
  bước, `exv` ở bước 0 (`ttShowExv = ttStep === 0`, `index.html:37604`). Các thẻ
  EN/TC/TP khác trong kho cũng dùng cặp `ex`/`exv` này.
- Nội dung ví dụ: câu ngắn (4–9 từ), đời thật, trình độ lớp 0–3, chỉ dùng từ trong
  157 thẻ T5 + vài từ cơ bản trong suốt (`hello, today, like, years old, people,
  doctor, teacher, school, student`). Mỗi câu chứa đúng dạng từ của thẻ
  (đã kiểm bằng máy: 126/126 câu chứa từ của thẻ, không phân biệt hoa/thường).

### 1.2. Cách áp dụng — CHẠY SCRIPT, không sửa tay literal 1 dòng

`T5_VOCAB` là 1 literal dài trên 1 dòng (`content-new.js:120990`). Không sửa tay.
Lưu ý: literal này chỉ có **137 thẻ W1+W2**; 20 thẻ s11 nằm ở `T5_VOCAB_W3`
(`:121165`) và đã có `ex` sẵn — script chỉ chạm 137 thẻ này (126 thẻ được gán
`ex`/`exv` mới + 11 thẻ s8 giữ nguyên).
Integrator chạy script sau trên cây nháp (đặt tạm ở `scratch-v308/`, xóa sau khi xong):

```js
// apply_a4_t5_examples.js — chay 1 lan: node apply_a4_t5_examples.js
const fs = require("fs");
const vm = require("vm");
const dataSrc = fs.readFileSync("scratch-v308/A4_T5_data.js", "utf8");
const dctx = {}; vm.createContext(dctx); vm.runInContext(dataSrc, dctx);
const EX = dctx.T5_A4_EXAMPLES; // 126 muc {sec, w, ex, exv}
let src = fs.readFileSync("content-new.js", "utf8");
const m = src.match(/var T5_VOCAB = (\[[^\n]*\]);/);
if (!m) throw new Error("khong tim thay literal T5_VOCAB (1 dong, :120990)");
const vctx = {}; vm.createContext(vctx);
const vocab = vm.runInContext("(" + m[1] + ")", vctx);
let n = 0;
EX.forEach(function (e) {
  const set = vocab.find(function (s) { return s.section === e.sec; });
  if (!set) throw new Error("khong co bo " + e.sec);
  const card = set.cards.find(function (c) { return c.w === e.w; });
  if (!card) throw new Error("khong co the " + e.sec + "/" + e.w);
  if (card.ex) throw new Error("the da co ex, dung lai: " + e.sec + "/" + e.w);
  // Dung lai ngay neu 1 the da co ex — khong ghi de, khong bo qua am tham.
  const rebuilt = { w: card.w, ipa: card.ipa, vi: card.vi, ex: e.ex, exv: e.exv };
  Object.keys(card).forEach(function (k) {
    if (["w", "ipa", "vi"].indexOf(k) < 0) rebuilt[k] = card[k];
  });
  const i = set.cards.indexOf(card);
  set.cards[i] = rebuilt;
  n++;
});
src = src.replace(m[0], "var T5_VOCAB = " + JSON.stringify(vocab) + ";");
fs.writeFileSync("content-new.js", src);
console.log("da gan ex/exv cho " + n + " the");
```

Kiểm sau merge (chạy lại trên cây đã sửa, bằng jsdom như vòng audit):

- `T5_VOCAB` vẫn 9 bộ / 157 thẻ; 157/157 thẻ có `ex`; 126 thẻ có `exv`
  (31 thẻ s8/s11 có `ex` sẵn nhưng KHÔNG có `exv` — ngoài phạm vi đợt này, xem §8).
- Không thẻ nào mất `w`/`ipa`/`vi`/`note` cũ; thứ tự khóa trong thẻ: `w, ipa, vi,
  ex, exv, (note nếu có)` — khớp mẫu s8/s11 (`ex` ngay sau `vi`).
- Đối chiếu md5 5 file khác trước/sau: chỉ `content-new.js` đổi.

## §2 — Dữ liệu 6 bài nghe hiểu `T5_LISTEN`

### 2.1. Vị trí chèn — `content-new.js`, ngay sau khối merge W3

Neo (đo ngày 19/12):

```js
T5_VOCAB.push.apply(T5_VOCAB, T5_VOCAB_W3);       // :121170
T5_GRAMMAR.push.apply(T5_GRAMMAR, T5_GRAMMAR_W3);
T5_EX.push.apply(T5_EX, T5_EX_W3);
T5_CHECK.push.apply(T5_CHECK, T5_CHECK_W3);
T5_STAGES.push.apply(T5_STAGES, T5_STAGES_W3);    // :121174
```

Chèn nguyên khối `var T5_LISTEN = [...];` từ `A4_T5_data.js` (Phần 2) vào **ngay
sau dòng `:121174`**, trước dòng comment `// DOT BO SUNG 15 (31/10/2026) ...`.
Không cần `push.apply` (một mảng duy nhất, đủ 3 tuần trong một khối).
Tên `T5_LISTEN` chưa tồn tại trong cây (đã grep — 0 kết quả), không đụng tên nào.

### 2.2. Nội dung — 6 bài, 18 câu (đã kiểm bằng máy)

| Bài | Tuần | Chủ đề | Script | Câu hỏi |
|-----|------|--------|--------|---------|
| 1 | 1 | Lan và gia đình (số, gia đình) | 5 câu, số + gia đình | 3 MCQ |
| 2 | 1 | Sinh nhật của Nam (ngày, tháng, mùa) | 6 câu | 3 MCQ |
| 3 | 1 | Gia đình của Mai (gia đình) | 6 câu | 3 MCQ |
| 4 | 2 | Nhà của An (nhà cửa) | 5 câu | 3 MCQ |
| 5 | 2 | Phòng khách của tôi (đồ trong nhà, vị trí) | 6 câu | 3 MCQ |
| 6 | 3 | Một ngày của Minh (thói quen hằng ngày) | 6 câu | 3 MCQ |

- Cấu trúc khớp `TC_LISTEN` (`content-new.js`): `{week, part, title, script,
  qs: [{q, o, a, why}]}`. Thêm trường `week` (TC không có) để hiển thị/lọc theo
  tuần; `part` = `week` để giữ hình dạng TC (hàm mở bài T5 hiển thị "TUẦN N",
  không hiển thị "Part N").
- Script chỉ dùng từ trong 157 thẻ T5 + từ trong suốt liệt kê ở §1.1. Kiểm bằng
  máy trên script: các token ngoài kho từ chỉ còn tên riêng (Lan, Nam, Mai, An,
  Minh), dạng số nhiều của từ đã dạy (brothers, books, book), và 3 từ cơ bản
  trong suốt (`birthday`, `house`, `but`, `o'clock`) — không có từ mới nào khác.
  Số học trong script đã đối chiếu: L1 "two brothers and one sister" = 4 người
  trong gia đình — khớp câu "My family has four people."
- Mỗi câu hỏi: hỏi bằng tiếng Việt (như `TC_LISTEN`), 3 lựa chọn, đáp án suy ra
  trực tiếp từ script, `why` trích đúng câu trong script.
- Script chỉ đọc bằng giọng máy `speak()` (như TC l0–l44), không phải đề thi thật,
  nội dung tự soạn (QT-26).

### 2.3. Ghi chú comment (tùy chọn, 1 dòng)

Header comment khối T5 ở `content-new.js:120979–120984` hiện ghi
`T5_EX: 16 bai tap / 146 dap an ... T5_CHECK: c0/c1 ...`. Sau khi chèn, thêm một
dòng vào comment đó: `T5_LISTEN (v308 A4): 6 bai nghe hieu / 18 cau (W1: 3 bai, W2: 2 bai, W3: 1 bai).`

## §3 — Đưa 3 bài đọc W3 (x11, x12, x13) vào pool kiểm tra cuối tuần W3

### 3.1. Vấn đề hiện tại

- `t5CheckQuestions` (`index.html`, ngay sau comment khối "Kiem tra cuoi tuan:
  pool lap luc chay tu 146 dap an T5_EX", ~dòng 39388–39395) loại 3 bài đọc theo
  quyết v305 (G-6d): `var exIdx = weekIdx === 0 ? [0, 1, 2, 3, 4] : weekIdx === 1 ? [5, 6, 8, 9] : [10, 14, 15];`
  — W3 chỉ lấy x10 (s11e1), x14 (s11e5), x15 (s11e6) = 21 câu.
- Hệ quả: Đọc chỉ luyện, không bao giờ được kiểm tra (AUDIT_TRACK5 §3b.2, S2-2).

### 3.2. Thay đổi 1 — mở rộng `exIdx` tuần 3

Cũ (`index.html`, trong `function t5CheckQuestions(weekIdx)`):

```js
  var exIdx = weekIdx === 0 ? [0, 1, 2, 3, 4] : weekIdx === 1 ? [5, 6, 8, 9] : [10, 14, 15];
```

Mới:

```js
  var exIdx = weekIdx === 0 ? [0, 1, 2, 3, 4] : weekIdx === 1 ? [5, 6, 8, 9] : [10, 11, 12, 13, 14, 15];
```

- T5_EX[11] = s11e2 (x11, mcq, 8 câu), T5_EX[12] = s11e3 (x12, mcq, 6 câu),
  T5_EX[13] = s11e4 (x13, fill_table, 10 câu). Không thêm dữ liệu mới — 3 bài đã
  có sẵn trong `T5_EX` (nội dung + đáp án đã đúng 45/45, AUDIT_TRACK5 §2a).
- x13 đi qua nhánh `else` có sẵn trong `t5CheckQuestions` (fill_table /
  translate → SA, chấm khoan dung bằng `t5SaIsOk`, mang `alts` theo bài) — đáp
  án 1 từ (`have/brush/meet/catch/leave/go/watch/do/go/fall`) nên chấm SA là đúng
  dạng. Không đổi nhánh này.

### 3.3. Thay đổi 2 — mang `passage` vào câu pool (BẮT BUỘC, không được bỏ)

8 câu x11 hỏi về 3 đoạn Ava/Nina/Michael ("Who finishes studying before 1pm?"...)
và 10 câu x13 hỏi theo đoạn unscramble — **không có đoạn văn thì không trả lời
được**. Pool hiện tại chỉ copy `q/o/a/why` nên phải mang thêm `passage`:

Cũ (nhánh `mcq` trong `t5CheckQuestions`):

```js
      if (ex.type === "mcq") {
        qs.push({ type: "MC", q: it.q, o: it.o, a: it.a, why: it.why || ("Đáp án đúng: " + it.o[it.a] + "."), key: key, exIdx: ei });
```

Mới (thêm `passage: ex.passage || ""`):

```js
      if (ex.type === "mcq") {
        qs.push({ type: "MC", q: it.q, o: it.o, a: it.a, why: it.why || ("Đáp án đúng: " + it.o[it.a] + "."), key: key, exIdx: ei, passage: ex.passage || "" });
```

Nhánh `else` (SA — x13) cũng thêm `passage`:

Cũ:

```js
      } else {
        qs.push({ type: "SA", q: it.q, a: it.a, alts: it.alts, why: "Đáp án mẫu: " + it.a, key: key, exIdx: ei });
      }
```

Mới:

```js
      } else {
        qs.push({ type: "SA", q: it.q, a: it.a, alts: it.alts, why: "Đáp án mẫu: " + it.a, key: key, exIdx: ei, passage: ex.passage || "" });
      }
```

### 3.4. Thay đổi 3 — `t5OpenCheck` hiển thị đoạn đọc 1 lần ở đầu bài

Kiểm tra dùng `paginateQuiz` (1 câu/màn) nên đoạn đọc phải nằm NGOÀI vùng phân
trang (không phải `.t5q`) thì mới xem được ở mọi câu — cùng cách `t5OpenEx` hiển
thị `ex.passage` 1 lần ở đầu bài, ngoài vùng phân trang.

Trong `function t5OpenCheck(app, m, id, back, skipBanner)` (`index.html:39408`),
sau dòng `var st = { answered: {}, score: 0 };`, chèn trước dòng
`var h2 = head + '<p class="mut">Làm từng câu...` đoạn sau:

```js
  var passages = [];
  qs.forEach(function (qq) { if (qq.passage && passages.indexOf(qq.passage) < 0) passages.push(qq.passage); });
```

Và đổi dòng mở `h2` từ:

```js
  var h2 = head + '<p class="mut">Làm từng câu, bấm Chấm để biết đúng/sai ngay. Câu sai vào Sổ lỗi sai để ôn lại. Nên làm khi đã xong 80% bước học của tuần.</p>';
```

thành (xem thêm §4.3 — câu chữ cổng 80% mới):

```js
  var h2 = head + (passages.length ? passages.map(function (p) { return '<div style="white-space:pre-wrap">' + esc(p) + '</div>'; }).join("") : "")
    + '<p class="mut">Làm từng câu, bấm Chấm để biết đúng/sai ngay. Câu sai vào Sổ lỗi sai để ôn lại. ' + (passed ? 'Bạn đã qua bài này — làm lại để giữ phong độ.' : 'Đã mở (đủ 80% bước học của tuần — chuẩn nội bộ của web).') + '</p>';
```

(Lưu ý: `passed` được định nghĩa ở §4.2 — áp §4 trước hoặc cùng lúc; nếu áp §3
trước §4 thì tạm dùng chuỗi cố định `'Đã mở (đủ 80% bước học của tuần — chuẩn nội bộ của web).'`
rồi để §4 thay bằng biểu thức trên.)

### 3.5. Cập nhật comment khối pool

Cũ (comment ngay trên `function t5CheckQuestions`):

```js
/* ---------- Kiem tra cuoi tuan: pool lap luc chay tu 146 dap an T5_EX ----------
   c0 = WEEK 1 (s1,s2,s3,s4,s5) = 57 cau; c1 = WEEK 2 (s6,s7,s9,s10) = 41 cau; c2 = WEEK 3 (s11e1,s11e5,s11e6) = 21 cau (bai doc x11/x12/x13 LOAI khoi pool — xem G-6d).
   s8e1 (3 cau viet cau, khong co dap an duy nhat) KHONG vao pool.
```

Mới:

```js
/* ---------- Kiem tra cuoi tuan: pool lap luc chay tu 146 dap an T5_EX ----------
   c0 = WEEK 1 (s1,s2,s3,s4,s5) = 57 cau; c1 = WEEK 2 (s6,s7,s9,s10) = 41 cau; c2 = WEEK 3 (s11e1-s11e6) = 45 cau (v308 A4: bai doc x11/x12/x13 VAO pool — G-6d cu HUY; cau doc mang theo passage, hien 1 lan o dau bai kiem tra).
   s8e1 (3 cau viet cau, khong co dap an duy nhat) KHONG vao pool.
```

### 3.6. Số đếm mới của pool (để cập nhật pin — xem §6)

- c0 = 57 (không đổi), c1 = 41 (không đổi), **c2 = 45** (x10 6 MC + x11 8 MC +
  x12 6 MC + x13 10 SA + x14 10 SA + x15 5 SA → **MC 20, SA 25**).
- Tổng pool: **57 + 41 + 45 = 143 câu** (trước: 119). Key `c2:<exId>#<ii>` vẫn
  duy nhất từng câu (x11/x12/x13 có `ex.id` riêng nên không đụng key cũ).

## §4 — Cổng 80% thật cho kiểm tra cuối tuần T5

### 4.1. Vấn đề hiện tại

- `t5OpenCheck` (`index.html:39408`) mở thẳng khi pool có câu, không kiểm tiến độ
  tuần; lộ trình chỉ ghi "nên làm khi đã xong 80%" (`viewRoadmapT5`, ~dòng 39677).
- Chuẩn web (QT-16): cổng 80% là chuẩn nội bộ đã chốt; EN đã có cổng thật từ v303
  (`chapterTestOpen`, `index.html:24105`: đếm bước học, `dc >= Math.ceil(steps.length * 0.8)`).
  `t5NextStep` (`content-new.js:121041`) cũng đã gợi ý chuyển sang kiểm tra ở mốc
  80% — cổng mới dùng cùng mốc này nên hai chỗ nhất quán.
- Mẫu số cổng: chỉ tính **bước học** (trừ bước kiểm tra): W1 13 bước → cần 11;
  W2 13 bước → cần 11; W3 8 bước → cần 7. (Tránh S2-4 mẫu số 13 vs 14: cổng
  đếm riêng bước học, không dùng `st.steps.length`.)

### 4.2. Thay đổi 1 — hàm `t5CheckOpen` mới + chặn ở `t5OpenCheck`

Chèn hàm mới **ngay trước** `function t5OpenCheck(app, m, id, back, skipBanner)`:

```js
/* v308 A4: cong 80% that cho kiem tra cuoi tuan T5 (nhu chapterTestOpen EN,
   index.html:24105) — dem tren buoc HOC cua tuan (tru buoc kiem tra),
   can Math.ceil(learn * 0.8): W1/W2 11/13, W3 7/8. Da qua roi thi mo lam lai
   (nhu EN: passed -> lam lai). */
function t5CheckOpen(weekIdx) {
  var st = (typeof T5_STAGES !== "undefined") ? T5_STAGES[weekIdx] : null;
  if (!st) return { open: false, done: 0, total: 0, need: 0 };
  var learn = (st.steps || []).filter(function (id) { var m = t5StepMeta(id); return m && m.kind !== "check"; });
  var done = learn.filter(function (id) { return t5StepStatus(id) === "done"; }).length;
  var need = Math.ceil(learn.length * 0.8);
  return { open: done >= need, done: done, total: learn.length, need: need };
}
```

Trong `t5OpenCheck`, ngay sau 2 dòng đầu hàm:

```js
function t5OpenCheck(app, m, id, back, skipBanner) {
  var weekIdx = m.ref;
  var qs = t5CheckQuestions(weekIdx);
  var head = tcBackBtnHTML(back) + skipBanner + '<section class="card"><p class="eyebrow">LỚP IELTS 0–3 · KIỂM TRA CUỐI TUẦN ' + (weekIdx + 1) + '</p><h2>' + esc(m.title) + '</h2>';
```

chèn khối cổng (sau dòng `var head = ...`, trước khối `if (!qs.length) {`):

```js
  var gate = t5CheckOpen(weekIdx);
  var passed = !!((state.t5Done || {})[id]);
  if (!passed && !gate.open) {
    app.innerHTML = head + '<p><b>Kiểm tra này chưa mở.</b></p><p class="mut">Bạn đã xong ' + gate.done + '/' + gate.total + ' bước học của tuần ' + (weekIdx + 1) + ' — cần ' + gate.need + ' bước (= 80%, chuẩn nội bộ của web) thì kiểm tra mới mở. Học tiếp các bước còn lại rồi quay lại nhé.</p><div class="row"><button class="btn btn-primary" id="t5CheckLockedBack">Về lộ trình tuần ' + (weekIdx + 1) + '</button></div></section>';
    tcWireBack(back);
    document.getElementById("t5CheckLockedBack").onclick = function () { go("roadmap"); };
    return;
  }
```

- `go("roadmap")` đã dùng sẵn trong cây (`viewHomeT5`, `t5OpenCheck` cũ dùng
  `go(back)`); `tcWireBack(back)` giữ nút quay lại như cũ.
- Đã qua (`passed`) thì mở làm lại — đúng mẫu EN (`index.html:10078`: passed →
  "Kiểm tra cuối chương — Đã qua ✓ (làm lại)"). Nút "Làm lại" trong màn kết quả
  (`t5CheckRedo`) gọi lại `t5OpenCheck` nên cũng qua cổng này mà không bị chặn.
- `t5StageOpen` vẫn `return true` (nhảy cóc giữa các tuần được phép) — không đổi;
  cổng chỉ chặn ở lúc mở bài kiểm tra, như EN.

### 4.3. Thay đổi 2 — câu chữ "mở luôn / nên làm" → "chỉ mở khi đủ 80%"

4 chỗ (tìm bằng chuỗi cũ chính xác):

1. `viewRoadmapT5` (~dòng 39677). Cũ:
   `html += '<p class="mut">Kiểm tra cuối tuần mở luôn — nên làm khi đã xong 80% số bước học của tuần để kết quả phản ánh đúng trình độ.</p>';`
   Mới:
   `html += '<p class="mut">Kiểm tra cuối tuần mở khi bạn đã xong 80% số bước học của tuần đó (chuẩn nội bộ của web) — làm sớm hơn thì điểm không phản ánh đúng trình độ.</p>';`

2. `viewPracticeT5`, nhóm G4 Thi (~dòng 39733). Cũ:
   `html += '<section class="card"><h3>Thi — kiểm tra cuối tuần</h3><p class="mut">Mỗi tuần một bài, ở cuối tuần đó. Nên làm khi đã xong 80% bước học của tuần.</p>...`
   Mới (chỉ đổi câu trong `<p class="mut">`):
   `Mỗi tuần một bài, ở cuối tuần đó. Mở khi đã xong 80% bước học của tuần (chuẩn nội bộ của web) — chưa đủ thì bấm vào sẽ thấy còn thiếu mấy bước.`

3. `practiceMockTopCardHTML`, nhánh `t5` (`index.html:7801`). Cũ:
   `t5: ["🎓 Kiểm tra cuối tuần", "Mỗi tuần một bài — nên làm khi đã xong 80% bước học của tuần.", "Mở kiểm tra cuối tuần →"]`
   Mới:
   `t5: ["🎓 Kiểm tra cuối tuần", "Mỗi tuần một bài — mở khi đã xong 80% bước học của tuần (chuẩn nội bộ của web).", "Mở kiểm tra cuối tuần →"]`

4. Luật đạt/không đạt (`index.html:9086`). Cũ:
   `... : tr === "t5" ? '<p>Kiểm tra cuối tuần lớp IELTS 0–3: nên làm khi xong 80% bước học của tuần.</p>' : '') + ...`
   Mới:
   `... : tr === "t5" ? '<p>Kiểm tra cuối tuần lớp IELTS 0–3: chỉ mở khi xong 80% bước học của tuần (chuẩn nội bộ của web); đã qua rồi thì làm lại lúc nào cũng được.</p>' : '') + ...`

Câu trong `t5OpenCheck` khi bài đã mở — xem §3.4 (dòng `var h2`, dùng `passed`
để đổi câu).

## §5 — Mục Nghe ở tab Luyện tập + hàm mở bài nghe `t5OpenListen`

### 5.1. Vấn đề hiện tại

- Tab Luyện tập T5 không có mục Nghe (v300 N7 đã bỏ thẻ Nghe vì chưa có dữ liệu).
  Trong `s2NormalizePractice` (`index.html:10754`), tiêu đề mục Nghe của T5 để
  trống: `t5: ""` — nhánh `else` này chỉ chạy khi `B.listen.length` > 0 nên với
  T5 hiện tại nó không bao giờ chạy.
- Điều kiện gom nhóm G3 trong `viewPracticeT5` đã liệt kê sẵn `t5ListenCard`
  (`index.html:39766`: `id === "t5ListenCard" || id === "t5SpeakCard" || ...`) —
  KHÔNG cần sửa. `s2Classify` (`index.html:10568`) cũng đã xếp thẻ có tiêu đề
  bắt đầu bằng "🎧 Nghe" vào nhóm `listen` bằng regex — KHÔNG cần sửa.

### 5.2. Thay đổi 1 — tiêu đề mục Nghe cho T5 trong `s2NormalizePractice`

`index.html:10754`. Cũ:

```js
      var lTitle = { zh: "🎧 Nghe — 127 đoạn", tc: "🎧 Nghe — Part 1 → 4", tp: "🎧 Nghe — dạng 1 → 4", t5: "" }[track] || "🎧 Nghe";
```

Mới (chỉ đổi giá trị `t5`):

```js
      var lTitle = { zh: "🎧 Nghe — 127 đoạn", tc: "🎧 Nghe — Part 1 → 4", tp: "🎧 Nghe — dạng 1 → 4", t5: "🎧 Nghe — 6 bài" }[track] || "🎧 Nghe";
```

### 5.3. Thay đổi 2 — thẻ `t5ListenCard` trong `viewPracticeT5`

Neo: trong `function viewPracticeT5(app)` (`index.html:39709`), ngay trước dòng
thẻ Nói:

```js
  html += '<section class="card" id="t5SpeakCard"><h3>🗣️ Nói — đọc to từ/câu</h3>...
```

Hiện trên nó có 2 dòng comment:

```js
  /* G3 — Nghe-noi-doc-viet (trung thuc: file WEEK 1-2 khong co bai nghe/doc rieng) */
  /* v300 N7: BO the Nghe — T5 co 3 tuan, khong co bai nghe rieng trong du lieu (T5_STAGES chi co buoc p/g/v/x/c). */
```

Xóa dòng comment v300 N7 và chèn thẻ Nghe vào vị trí đó (giữ dòng comment G3):

```js
  /* v308 A4: the Nghe — 6 bai nghe hieu T5_LISTEN (content-new.js), mo bang t5OpenListen (§5.5). */
  html += '<section class="card" id="t5ListenCard"><h3>🎧 Nghe — 6 bài nghe hiểu</h3><p class="mut">Nghe giọng máy đọc đoạn ngắn rồi chọn đáp án đúng. Nghe bao nhiêu lần cũng được — đáp án chỉ mở sau khi bạn bấm Nghe ít nhất một lần.</p><div class="row">' + T5_LISTEN.map(function (l, i) { return '<button class="btn" data-t5listen="' + i + '">' + esc(l.title) + '</button>'; }).join("") + '</div></section>';
```

- 6 nút, mỗi nút là `l.title` đầy đủ (vd "Nghe 1 — Lan và gia đình (số, gia đình)").
- Thẻ này được gom vào cụm G3 "Luyện nghe-nói-đọc-viết" nhờ điều kiện sẵn có
  ở §5.1, rồi `s2NormalizePractice` xếp thành mục con "🎧 Nghe — 6 bài" trong G3
  (nhánh `else`, vì `t5ListenCard` là SECTION nên được bọc bằng `s2WrapSection`).

### 5.4. Thay đổi 3 — nối nút nghe trong `viewPracticeT5`

Trong phần nối nút cuối `viewPracticeT5` (gần `wirePracticeMockTop(app);`,
sau các dòng `var wg = ...`, `var gb = ...`), chèn:

```js
  app.querySelectorAll("[data-t5listen]").forEach(function (b) { b.onclick = function () { t5OpenListen(+b.dataset.t5listen, "practice"); }; });
```

- Nối TRƯỚC lệnh `s2NormalizePractice("t5")` (như các nút tranh `wirePic`) —
  handler `onclick` sống qua việc di chuyển node khi gom nhóm (cùng cách nút
  tranh đã làm). Không dùng `wireT5` (nó chỉ nối `[data-t5step]`/`[data-t5next]`).

### 5.5. Thay đổi 4 — hàm mới `t5OpenListen` (chèn sau `t5OpenCheck`)

Chèn toàn bộ hàm sau `function t5OpenCheck(...) {...}` (trước comment
`/* ---------- Buoi on tron T5 ...`). Mẫu: nhánh `mcq` của `t5OpenEx` +
cổng "nghe trước rồi hãy chọn" của TC (`index.html:38203–38230`, khóa đáp án
cho đến khi bấm Nghe 1 lần — vì nếu không, bài nghe thành bài đọc).

```js
/* ---------- Bai nghe hieu T5 (v308 A4) ----------
   Mo tu the t5ListenCard o tab Luyen tap. Giong may doc script (speak(),
   nhu TC l0-l44); dap an khoa den khi bam Nghe it nhat 1 lan; tra loi
   xong het moi hien loi thoai de doi chieu. Luyen tap only — khong phai
   buoc lo trinh (T5_STAGES giu 37 buoc, xem A4_T5_patch.md §8). */
function t5OpenListen(idx, backTab) {
  var app = document.getElementById("app"); if (!app) return;
  var l = (typeof T5_LISTEN !== "undefined") ? T5_LISTEN[idx] : null;
  if (!l) { toast("Bài nghe này chưa có."); return; }
  var back = backTab || "practice";
  var qs = l.qs || [];
  var st = { answered: {}, score: 0, listened: false };
  var head = tcBackBtnHTML(back) + '<section class="card"><p class="eyebrow">LỚP IELTS 0–3 · NGHE · TUẦN ' + l.week + '</p><h2>' + esc(l.title) + '</h2>'
    + '<p class="mut">Bấm Nghe để nghe đoạn ngắn bằng giọng máy (giọng đọc trình duyệt, không phải giọng thi thật), nghe bao nhiêu lần cũng được. Nội dung tự soạn, không phải đề thi thật.</p>'
    + '<div class="row"><button class="btn" id="t5ListenBtn">🔊 Nghe</button></div>'
    + '<p class="mut" id="t5ListenGateNote">Đáp án mở sau khi bạn bấm Nghe ít nhất một lần — nghe trước rồi hãy chọn.</p>';
  var h = head;
  qs.forEach(function (it, i) {
    h += '<div class="qblock t5q"><p><b>Câu ' + (i + 1) + '/' + qs.length + ':</b> ' + esc(it.q) + '</p>'
      + '<div class="row">' + it.o.map(function (op, oi) { return '<button class="btn t5listenopt" data-t5listenopt="' + i + ':' + oi + '" disabled>' + esc(op) + '</button>'; }).join("") + '</div>'
      + '<div id="t5listenfb' + i + '"></div></div>';
  });
  h += '<div id="t5ListenScriptBox"></div>'
    + '<div class="row" style="margin-top:10px"><button class="btn btn-primary" id="t5ListenFinish" disabled>Xong bài này</button></div></section>';
  app.innerHTML = h;
  tcWireBack(back);
  var fin = document.getElementById("t5ListenFinish");
  var lb = document.getElementById("t5ListenBtn");
  if (lb) lb.onclick = function () {
    try { speak(l.script); } catch (e) {}
    if (!st.listened) {
      st.listened = true;
      app.querySelectorAll(".t5listenopt").forEach(function (b) { b.disabled = false; });
      var note = document.getElementById("t5ListenGateNote");
      if (note) note.textContent = "Đã nghe — giờ chọn đáp án.";
    }
  };
  qs.forEach(function (it, i) {
    app.querySelectorAll('[data-t5listenopt^="' + i + ':"]').forEach(function (b) {
      b.onclick = function () {
        if (st.answered[i]) return;
        var oi = +b.dataset.t5listenopt.split(":")[1];
        var ok = oi === it.a;
        st.answered[i] = { ok: ok, picked: it.o[oi] };
        app.querySelectorAll('[data-t5listenopt^="' + i + ':"]').forEach(function (x) { x.disabled = true; });
        var fb = document.getElementById("t5listenfb" + i);
        if (fb) fb.innerHTML = '<div class="why show"><p><b>' + (ok ? "Đúng rồi ✓" : "Chưa đúng — đáp án đúng: " + esc(it.o[it.a])) + '</b></p><p class="mut">' + esc(it.why || ("Đáp án đúng: " + it.o[it.a] + ".")) + '</p></div>';
        if (ok) st.score++;
        if (Object.keys(st.answered).length >= qs.length) {
          if (fin) fin.disabled = false;
          var sb = document.getElementById("t5ListenScriptBox");
          if (sb) sb.innerHTML = '<h3>Lời thoại — để đối chiếu</h3><p>' + esc(l.script) + '</p><p><button class="btn" id="t5ListenAgain">🔊 Nghe lại</button></p>';
          var ag = document.getElementById("t5ListenAgain");
          if (ag) ag.onclick = function () { try { speak(l.script); } catch (e) {} };
        }
      };
    });
  });
  if (fin) fin.onclick = function () { toast("Bài nghe xong: đúng " + st.score + "/" + qs.length + "."); fin.textContent = "Đã xong ✓"; fin.disabled = true; };
  paginateQuiz(app, "t5q", "t5", "t5ListenFinish");
}
```

- `t5ListenFinish` KHÔNG ghi `t5MarkDone` / không +XP: bài nghe là luyện tập
  ngoài lộ trình (không có bước `l0`–`l5` trong `T5_STAGES`), nên không có bước
  nào để đánh dấu xong. Nút chỉ báo điểm + toast — đúng như thiết kế "luyện
  tập, không phải bước lộ trình" (xem §8 nếu parent muốn nâng thành bước).
- `paginateQuiz(app, "t5q", "t5", "t5ListenFinish")` — cùng chữ ký như
  `t5OpenEx` dùng cho `t5ExFinish`. `#t5ListenScriptBox` nằm ngoài vùng `.t5q`
  nên vẫn xem được ở mọi màn phân trang.

## §6 — Cập nhật pin test (test_v289_track5_vocab.js)

File test pin pool kiểm tra ở `test_v289_track5_vocab.js` (cây nháp, top-level).
Sau khi áp §3, các pin sau ĐỔI (cũ → mới):

| Pin | Cũ | Mới |
|-----|----|-----|
| Dòng 4 (comment đầu file) | `pool kiem tra c0=57, c1=41, c2=21 (s8e1 + bai doc x11/x12/x13 loai khoi pool)` | `pool kiem tra c0=57, c1=41, c2=45 (s8e1 loai khoi pool; bai doc x11/x12/x13 VAO pool tu v308 A4)` |
| E1 (dòng 111–113) | `c2 = 21 cau`, `t5CheckQuestions(2).length === 21` | `c2 = 45 cau`, `=== 45` |
| E5 (dòng 121) | `c0+c1+c2 = 119 key khac nhau`, `=== 119` | `c0+c1+c2 = 143 key khac nhau`, `=== 143` |
| E6 (dòng 123–124) | `c2 = 6 MC + 15 SA (x10 MC 6 + x14/x15 SA 15; bai doc loai khoi pool)`, MC `=== 6`, SA `=== 15` | `c2 = 20 MC + 25 SA (x10/x11/x12 MC 20 + x13/x14/x15 SA 25; bai doc vao pool tu v308 A4)`, MC `=== 20`, SA `=== 25` |

- E2 (c0 toàn SA), E3 (c1 = 12 SA + 29 MC), E4 (s8e1 không vào pool): KHÔNG đổi.
- Các file test khác: đã grep top-level `test_*.js` — chỉ `test_v289_track5_vocab.js`
  pin số câu pool (các bản copy trong `scratch-*` là backup cũ, không phải file suite).
  Integrator grep lại `c2 = 21` / `119 key` trên top-level sau khi áp để chắc không sót.
- Pin MỚI nên thêm (gợi ý cho đợt pin, không bắt buộc trong đợt này):
  `T5_LISTEN.length === 6` và tổng `qs` = 18; `T5_VOCAB` 157/157 thẻ có `ex`;
  `t5CheckOpen(0)` với `t5Done` rỗng → `{open:false, done:0, total:13, need:11}`;
  `t5CheckQuestions(2)` có 24 câu mang `passage` (x11 8 + x12 6 + x13 10 —
  cả 3 bài đọc đều có `passage` trong `T5_EX`).

## §7 — Kiểm chứng sau khi áp (integrator chạy, ghi kết quả vào báo cáo)

1. Nạp jsdom đủ `config.js + content.js + content-new.js + track5-pic.js +
   inline index.html + g71_*.js` (như vòng audit Track 5), rồi đo:
   - `T5_VOCAB` 9 bộ / 157 thẻ; 157/157 có `ex`; 126 có `exv` mới; `w/ipa/vi/note`
     cũ không đổi (đối chiếu `scratch-audit-du-dung/t5dump/T5_VOCAB.json`).
   - `T5_LISTEN.length === 6`, tổng `qs` = 18, mọi `a` trong khoảng, mọi `why`
     trích đúng câu trong `script` của bài đó.
   - `t5CheckQuestions(0/1/2).length` = 57 / 41 / 45; tổng key duy nhất = 143;
     c2 = 20 MC + 25 SA; 24 câu c2 có `passage` khác rỗng.
   - `t5CheckOpen(0/1/2)` với `state.t5Done = {}` → `{open:false, done:0,
     total:13, need:11}` / `{..., total:13, need:11}` / `{..., total:8, need:7}`;
     đánh dấu đủ 11/13 bước W1 → `open:true`; đã qua (`t5Done.c0`) thì
     `t5OpenCheck` vẫn mở (làm lại).
   - `t5OpenCheck` khi cổng đóng: hiện màn "Kiểm tra này chưa mở" + số bước còn
     thiếu; khi cổng mở: hiện đủ 45 câu + 3 đoạn đọc (x11, x12, x13) ở đầu bài.
   - `viewPracticeT5`: cụm G3 có mục con "🎧 Nghe — 6 bài" với 6 nút; bấm nút mở
     `t5OpenListen`; đáp án khóa cho đến khi bấm Nghe; trả lời xong hết hiện lời
     thoại; `t5OpenListen` không đổi `state.t5Done`.
   - `renderTcTpVocab5("t5", "v0", ...)`: thẻ đầu tiên hiện `ex` + `exv` mới.
2. Chạy suite đầy đủ; chỉ chấp nhận 0 FAIL mới ngoài baseline + các pin §6 đã
   cập nhật (E1/E5/E6 phải PASS với số mới).
3. Đối chiếu md5 5 file live sau khi đẩy (theo QT-11) — ngoài phạm vi file này.

## §8 — KHÔNG làm trong đợt này (ngoài phạm vi 4 việc, ghi để khỏi nhầm)

- **Đợt B của T5 — KHÔNG làm:** sửa IPA "r"→ɹ ở 8 thẻ (S1-1) và thêm `alts`
  cho 101 đáp án W1–W2 (S1-2). Hai việc này thuộc Đợt B, làm sau khi đủ.
- **Không thêm `exv` cho 31 thẻ s8/s11** (đã có `ex` sẵn nhưng chưa có `exv`):
  ngoài phạm vi "126 thẻ thiếu ví dụ"; ghi nhận để đợt sau bổ sung cho đồng đều.
- **Không đưa bài nghe thành bước lộ trình:** `T5_STAGES` giữ nguyên 3 tuần /
  37 bước; trang chủ T5 vẫn ghi "3 tuần, 37 bước, 157 thẻ từ" (đúng, không đổi);
  bài nghe chỉ ở tab Luyện tập, không +XP, không đánh dấu bước xong. Nếu parent
  muốn nghe thành bước lộ trình (`l0`–`l5`) thì cần thêm: nhánh `l` trong
  `t5StepMeta` (`content-new.js:121020`), bước vào `T5_STAGES`, đổi số "37 bước"
  ở `viewHomeT5`, và quyết XP/cổng cho bước nghe — việc riêng, không làm ở đây.
- **Không sửa S2-4** (mẫu số bước 13 vs 14 giữa Trang chủ và Lộ trình) và S2-6
  (Nói chỉ đọc to) — ngoài phạm vi 4 việc.
- **Không đổi `T5_CHECK[].qs/status:"soon"`** (field chết, S3-7) — ngoài phạm vi.

## §9 — Chưa kiểm được (ghi rõ, không kết luận)

1. **TTS đọc script nghe + mic thật:** `speak()` là giọng máy trình duyệt —
   chưa nghe bằng tai thật trên điện thoại (jsdom không có TTS thật; QT-29).
   Cần Linh/máy thật kiểm: giọng đọc có rõ không, tốc độ có hợp lớp 0–3 không.
2. **Trải nghiệm thật QT-29** cho mục Nghe mới + màn cổng 80% (điện thoại 360px
   + máy tính, khách + VIP) — chưa kiểm bằng trải nghiệm thật, chỉ kiểm bằng
   jsdom + đọc code.
3. **Số dòng neo** (§2–§5) đo ngày 19/12 trên cây nháp v307 — nếu cây nháp đã
   đổi sau đó thì đối chiếu lại bằng tên hàm/biến trước khi áp.

## Phụ lục — bằng chứng kiểm chứng dữ liệu (chạy ngày 19/12, trước khi giao)

- `node` + `vm` nạp `A4_T5_data.js`: 126 ví dụ; 6 bài nghe; 18 câu hỏi.
- Đối chiếu `T5_VOCAB.json` (dump từ cây nháp = live v307): 126/126 ví dụ khớp
  đúng thẻ thật `(sec, w)`; 0 khóa trùng; 0 thẻ đã có `ex` bị ghi đè; 126/126
  câu ví dụ chứa đúng từ của thẻ; đếm theo bộ s1/s3/s5/s6/s7/s9/s10 =
  28/24/20/10/15/15/14; số thẻ thiếu `ex` trong dump = 126 (khớp).
- Kiểm từ trong 6 script nghe: token ngoài kho 157 thẻ chỉ còn tên riêng
  (Lan, Nam, Mai, An, Minh), dạng số nhiều của từ đã dạy (brothers, books, book)
  và 4 từ cơ bản trong suốt (`birthday`, `house`, `but`, `o'clock`) — không có
  từ mới nào khác. Số học L1 đã đối chiếu: 2 anh/em + 1 chị/em + Lan = 4 người.
- Không có chuỗi cấm trong cả hai file (đã grep).
- Script merge §1.2 đã chạy thử trên bản sao `content-new.js` trong `/tmp`
  (không động cây nháp): gán đúng 126 thẻ; kiểm lại 137 thẻ literal — 0 lệch
  trường cũ (`w`/`ipa`/`vi`/`note`); thứ tự khóa sau merge: `w, ipa, vi, ex,
  exv, (note)`; thẻ s8 giữ nguyên `ex` cũ.
