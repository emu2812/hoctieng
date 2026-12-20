# A1a — Đợt A(1) v308 — HƯỚNG DẪN ÁP PATCH (chưa áp vào cây nháp)

Nhóm A1a — soạn đủ phần CHỮ VIẾT cho 4 mục bắt buộc "chỉ có trong video"
(báo cáo soát `scratch-audit-du-dung/AUDIT_DU_DUNG_v307.md` §5.2).

## 0. Kết quả tóm tắt

| # | Mục | Kết quả |
|---|---|---|
| 1 | Chiến thuật Nghe TOEIC Part 1 (video tc-w2) | ✅ Soạn xong — `TC_STRATEGY[0]`, bước `x0`, chặng 450 trước `l0` |
| 2 | Chiến thuật Nghe TOEIC Part 2 (video tc-w2 + tc-w3) | ✅ Soạn xong — `TC_STRATEGY[1]`, bước `x1`, chặng 450 trước `l2` |
| 3 | Chiến thuật Đọc TOEIC Part 6 (video tc-w11) | ✅ Soạn xong — `TC_STRATEGY[2]`, bước `x2`, chặng 750 trước `r18` |
| 4 | Quy tắc phân biệt tính từ -ING/-ED (video tc-w5) | ✅ **ĐÃ CÓ SẴN TRONG VIẾT — không tạo mục mới.** Xem §1 |

File patch dữ liệu: [`a1a_tc_strategy.js`](a1a_tc_strategy.js) (`node --check` PASS,
kiểm cấu trúc + độ tươi câu bằng vm — xem §4). Script dry-run:
[`a1a_dryrun.js`](a1a_dryrun.js) — áp E1–E9 lên bản sao trong `/tmp` rồi kiểm
bằng jsdom (mẫu `test_v307_video_replace.js`); **kết quả 19/12/2026: 35/35
PASS, 0 FAIL** (LOAD OK; `tcStepMeta` x0/x1/x2 → `strategy`; render thật
màn x0: 3 ví dụ, details quy tắc đóng mặc định, có "Lỗi hay gặp", có khung
video, quiz 6 câu). Xem §6.

## 1. Mục 4 (-ING/-ED): đã có sẵn, không tạo mục mới (QT-34: một thông tin một chỗ)

Kiểm bằng hàm thật trên cây nháp (không đoán theo báo cáo soát):

- `TC_GRAMMAR` runtime = **40 mục**. Mục **g34** = `"Phân từ làm tính từ —
  interested/interesting"` (push v213, `content-new.js:160351`).
- Nội dung g34: `explain` **629 ký tự** (trên ngưỡng tối thiểu 609 ký tự của
  đợt soát), 3 ví dụ (`interested/interested`, `interesting`, `surprised`),
  `rule` đầy đủ ("-ed tả cảm xúc của người…; -ing tả tính chất của
  vật/việc… Người thì -ed, vật thì -ing"), **quiz 6 câu**.
- Bước `g34` đã có trong `TC_STAGES` chặng 600.
- Kết luận "thiếu trong viết" ở `AUDIT_VIDEO_GAME.md` §4.2 #5 là do tìm chuỗi
  `"tính từ đuôi"` / `"ING-ED"` nên sót mục này (mục đặt tên "Phân từ làm
  tính từ", không chứa các chuỗi đó). **Đây là đính chính cho báo cáo soát,
  không phải lỗi nội dung.**

Phần duy nhất còn thiếu so với video tc-w5 ("Mẹo phân biệt tính từ ING-ED
cực chuẩn") là bẫy hay gặp. Patch chỉ **thêm trường `mistakes`** cho g34
(E3) — màn bài ngữ pháp đã hỗ trợ sẵn trường này ("Lỗi hay gặp",
`index.html:19859` / `:20456`). Không đổi `explain`/`rule`/`quiz` của g34,
không tạo mục ngữ pháp thứ hai. Nội dung `mistakes` nằm trong file patch
(biến `A1A_G34_MISTAKES`, 387 ký tự).

## 2. Thiết kế 3 bài chiến thuật (mục 1–3)

- **Dữ liệu:** mảng mới `TC_STRATEGY` (3 mục), shape **đúng shape
  `TC_GRAMMAR`** (`name/level/explain/examples/rule/mistakes/quiz`) + 2
  trường riêng `part` (1/2/6), `video` (khóa VIDEO_NEW). Mỗi mục: 3 ví dụ
  (nghe được bằng TTS như bài ngữ pháp), quy tắc + mẹo, bẫy, **quiz 6 câu**.
- **Format đề** đối chiếu ETS TOEIC Listening & Reading Examinee Handbook
  (kiểm bằng tìm kiếm web 19/12/2026, nhiều nguồn khớp nhau): Part 1: **6
  tranh, 4 câu mô tả**, chỉ nghe 1 lần, không in chữ; Part 2: **25 câu
  hỏi-đáp, 3 câu trả lời**, không tranh, không in chữ; Part 6: **16 câu,
  4 đoạn văn, mỗi đoạn 4 chỗ trống** (gồm 1 chỗ chèn cả câu/đoạn); Nghe
  ~45 phút, Đọc 75 phút. Các con số này nằm trong `explain`/`rule`/`quiz`
  của từng bài.
- **Ví dụ + câu luyện tự soạn 100%**, không dùng câu hỏi đề thi thật, không
  trùng câu luyện đã có: đã grep từng câu tiếng Anh trong `content-new.js` /
  `content.js` / `index.html` — 0 câu trùng (2 câu suýt trùng đã đổi:
  "fixing a printer" → "arranging chairs…", "is located on the 5th floor"
  → "approved the report…" / "sent the report…"; 5 cụm ngắn trùng ở lần
  kiểm đầu đã đổi hết — xem §4).
- **Vị trí bước trong lộ trình** (bước chiến thuật đứng ngay trước bài luyện
  đầu tiên của Part đó, theo thứ tự lý thuyết → thực hành, QT-12):
  - `x0` (Part 1) → chặng 450, ngay trước `l0` (`TC_LISTEN[0]`, bài Part 1 đầu).
  - `x1` (Part 2) → chặng 450, ngay trước `l2` (`TC_LISTEN[2]`, bài Part 2 đầu).
  - `x2` (Part 6) → chặng 750, ngay trước `r18` (`TC_READ[18]`, bài Part 6
    đầu trong lộ trình — chặng 450/600 không có bài Part 6 nào: chặng 600
    chỉ có `r39`–`r42` = Part 5; D14 toàn Part 5).
- **Hiển thị:** dùng chung màn bài ngữ pháp (ví dụ trước → quy tắc → quiz
  6 câu, +10 XP, nút Nghe từng ví dụ). Cần thêm: nhánh `x` ở `tcStepMeta`,
  nhánh render `kind === "strategy"`, 1 dòng ở `tcTpStepQuiz` (E7–E9).
  Tiền tố bước `x` chưa dùng trong `tcStepMeta` (các chữ đã dùng: v/g/l/r/
  s/w/p/o/c/m). Lưu ý: chuỗi `"x0"` có xuất hiện trong `index.html:39093`
  ở `T5_GRAM_EX` (Track 5) — không xung đột vì đó là không gian tên riêng
  của Track 5, `tcStepMeta` chỉ giải quyết bước TC.
- **Video gắn kèm:** 3 khóa mới trong `GRAMMAR_VIDEOS` (`tcStrategy:0/1/2`
  → video tc-w2/tc-w3/tc-w11, id/title/channel/note chép y nguyên từ
  `VIDEO_NEW`) để `videoSlotIf("tcStrategy:"+ref)` hiện khung video trên
  màn bài chiến thuật (E2). Không sửa `VIDEO_NEW`.

## 3. Cơ chế "ẩn gọn" mặc định (QT-34)

Cơ chế hiện có của web: khối lý thuyết thu gọn bằng
`<details class="rule-more">` (CSS `index.html:316,320-321`; màn bài ngữ
pháp `index.html:20276`). Bài chiến thuật dùng đúng cơ chế này.

Khác biệt có chủ ý so với bài ngữ pháp: màn bài ngữ pháp gắn thêm
`gramRuleOpenAttr(...)` (`index.html:20253-20257`) nên lần đầu mở bài thì
khối quy tắc **mở sẵn**. Bài chiến thuật **không gắn thuộc tính này** nên
khối quy tắc **đóng sẵn mặc định** (đúng yêu cầu "ẩn gọn mặc định" cho nội
dung bổ sung), nhưng vẫn gọi `gramRuleWire(...)` để nhớ lựa chọn của người
học (mở 1 lần thì lần sau mở sẵn). Nếu coordinator muốn nhất quán với bài
ngữ pháp thì thêm `gramRuleOpenAttr("tcStrategy:" + m.ref)` vào thẻ
`<details>` ở E8 (1 chỗ duy nhất).

## 4. Kiểm chứng đã chạy (trước khi giao patch)

```sh
cd ~/workspace/ielts-rebuild/scratch-v308
node --check a1a_tc_strategy.js   # SYNTAX-OK
```

Kiểm bằng `vm` (nạp file patch, không chạm cây nháp):

- 3 mục; mỗi mục đủ trường `name/level/explain/examples/rule/mistakes`,
  `examples` = 3, `quiz` = 6; mọi `a` trong phạm vi lựa chọn; không có
  lựa chọn trùng trong cùng 1 câu; không có chuỗi cấm theo QT-09.
- Video id `X87J_MStzYM` / `F4hCBTSM99U` / `qVp_YiFzxTA` đều có trong
  `VIDEO_NEW` của `content-new.js`, tiêu đề khớp.
- Độ tươi: mọi câu tiếng Anh đầy đủ trong `examples[].s` + mọi lựa chọn
  quiz dài > 12 ký tự đều **0 kết quả** trong `content-new.js` /
  `content.js` / `index.html` (grep từng câu; đã sửa 7 chỗ trùng/suýt
  trùng trong quá trình soạn).

## 5. Các edit áp dụng (theo thứ tự)

### E1 — `content-new.js`: chèn mảng `TC_STRATEGY`

- **Neo (chính xác, duy nhất):** dòng
  `/* v262 (27/11/2026): TC +5 muc ngu phap moi — du 37 diem chuan (TC_GRAMMAR 35 -> 40, quiz 210 -> 240). Noi dung tu soan theo Barron's TOEIC Targets List Part 5/6 + TOEIC Handbook; khong chep de thi that. */`
- **Vị trí:** chèn ngay TRƯỚC dòng neo (tức sau khối push g34 kết thúc bằng
  `});` ở `content-new.js:160364`).
- **Nội dung chèn:** toàn bộ khối `var TC_STRATEGY = [...]` trong file patch
  (từ dòng comment `/* v308 A1a: TC +3 bài chiến thuật TOEIC … */` tới
  `];` đóng mảng). **Không** chèn 2 biến `A1A_GRAMMAR_VIDEOS_ADD` và
  `A1A_G34_MISTAKES` — 2 biến này chỉ là tham chiếu cho E2/E3.

### E2 — `content-new.js`: thêm 3 khóa video vào `GRAMMAR_VIDEOS`

- **Neo:** dòng `var GRAMMAR_VIDEOS = {` (`content-new.js:87118`).
- **Vị trí:** chèn ngay SAU dòng neo, trước dòng `"gramOld:6": …`.
- **Nội dung chèn** (lấy từ `A1A_GRAMMAR_VIDEOS_ADD` trong file patch,
  bỏ tên biến bao ngoài, giữ nguyên từng dòng):

```js
  "tcStrategy:0": { id: "X87J_MStzYM", title: "Max điểm Listening Part 1 + Part 2", channel: "Ms Thắm TOEIC", note: "Chiến thuật max điểm Listening Part 1 và Part 2." },
  "tcStrategy:1": { id: "F4hCBTSM99U", title: "Chiến thuật Part 2 TOEIC Listening", channel: "Ms Thoa. TOEIC", note: "Chiến thuật Part 2: mẫu câu, mẹo, từ khóa và cách xử lý câu hỏi (dạy bằng tiếng Việt)." },
  "tcStrategy:2": { id: "qVp_YiFzxTA", title: "MAX ĐIỂM TOEIC READING PART 6 | CẬP NHẬT ĐỀ TOEIC 2026 | MS THẮM TOEIC", channel: "Ms Thắm TOEIC", note: "Cập nhật đề TOEIC Reading Part 6 (05/2026): chữa đề, phân tích đáp án; giáo viên lên hình." },
```

### E3 — `content-new.js`: thêm trường `mistakes` cho g34

- **Neo (dòng duy nhất):**
  `  rule: "-ed tả cảm xúc của người (interested, bored, excited); -ing tả tính chất của vật/việc gây ra cảm xúc đó (interesting, boring, exciting). Người thì -ed, vật thì -ing — đừng đổi chỗ.",`
  (trong khối push g34, `content-new.js:160351-160364`, ngay trước dòng
  `  quiz: [` của mục này).
- **Vị trí:** chèn ngay SAU dòng neo.
- **Nội dung chèn** (giá trị lấy từ `A1A_G34_MISTAKES` trong file patch):

```js
  mistakes: "Ba lỗi hay gặp: (1) Thấy người thì chọn -ed, thấy vật/việc thì chọn -ing — nhưng người cũng dùng -ing khi người đó GÂY RA cảm giác: 'a boring teacher' (thầy giáo gây chán), 'an interesting speaker' (diễn giả gây hứng thú). (2) Sau feel luôn là -ed: 'I feel tired', không nói 'I feel tiring'. (3) interested đi với in + V-ing: 'interested in learning', không nói 'interested to learning'.",
```

- **Không đổi** `explain`/`rule`/`quiz` của g34.

### E4 — `content-new.js`: thêm bước `x0` vào chặng 450

- **Neo:** `"v333", "l0"` (trong `TC_STAGES[0]`, chặng 450).
- **Cũ → mới:** `"v333", "l0"` → `"v333", "x0", "l0"`.

### E5 — `content-new.js`: thêm bước `x1` vào chặng 450

- **Neo:** `"v36", "l2"` (trong `TC_STAGES[0]`, chặng 450).
- **Cũ → mới:** `"v36", "l2"` → `"v36", "x1", "l2"`.

### E6 — `content-new.js`: thêm bước `x2` vào chặng 750

- **Neo:** `"v131", "r18"` (trong `TC_STAGES[2]`, chặng 750).
- **Cũ → mới:** `"v131", "r18"` → `"v131", "x2", "r18"`.

### E7 — `index.html`: `tcStepMeta` nhận bước `x`

- **Neo (dòng duy nhất, `index.html:37003`):**
  `  if (k === "g") { var g = (typeof TC_GRAMMAR !== "undefined") ? TC_GRAMMAR[n] : null; return g ? { kind: "gram", title: "Ngữ pháp: " + g.name, ref: n } : null; }`
- **Vị trí:** chèn ngay SAU dòng neo.
- **Nội dung chèn:**

```js
  if (k === "x") { var st = (typeof TC_STRATEGY !== "undefined") ? TC_STRATEGY[n] : null; return st ? { kind: "strategy", title: "Chiến thuật: " + st.name, ref: n } : null; } /* v308 A1a: bước chiến thuật TOEIC x0-x2 */
```

### E8 — `index.html`: nhánh render `kind === "strategy"`

- **Neo:** đoạn cuối nhánh `gram` + đầu nhánh `listen` trong hàm render bước TC
  (`index.html:38200-38202`):

```js
    document.getElementById("tcGramStart").onclick = renderGramQuiz;
    tcWireBack(back); return;
  }
  if (m.kind === "listen") {
```

- **Vị trí:** chèn nhánh mới giữa dòng `  }` và dòng `  if (m.kind === "listen") {`.
- **Nội dung chèn** (mẫu theo đúng nhánh `gram`, đổi nguồn dữ liệu sang
  `TC_STRATEGY`, bỏ nút "Viết câu tự do" vì chiến thuật không phải điểm
  ngữ pháp, khối quy tắc đóng sẵn mặc định theo §3):

```js
  if (m.kind === "strategy") { /* v308 A1a: bài chiến thuật TOEIC x0-x2 — cùng màn bài ngữ pháp (ví dụ trước, quy tắc trong details, quiz 6 câu), nhưng details MẶC ĐỊNH ĐÓNG (QT-34: nội dung bổ sung ẩn gọn) */
    var st = TC_STRATEGY[m.ref];
    var renderStrategyQuiz = function () {
      var htmlQ = tcBackBtnHTML(back) + skipBanner + '<section class="card"><p class="eyebrow">TOEIC · CHIẾN THUẬT · PART ' + st.part + ' · MỨC ' + esc(st.level) + '</p><h2>' + esc(st.name) + '</h2>' + tcQuizBlockHTML(st.quiz, "x", { hints: true }) + '<div class="row"><button class="btn btn-primary" id="tcFinishBtn">Xong bài này (+10 XP)</button></div></section>';
      app.innerHTML = htmlQ; app._tcQs = st.quiz;
      tcWireQuiz(app, id, "tcFinishBtn", { hints: true, lessonId: "tcStrategy:" + m.ref });
      paginateQuiz(app, "tcq", "tc", "tcFinishBtn");
      document.getElementById("tcFinishBtn").onclick = function () { if (tcMarkDone(id)) { this.textContent = "Đã xong ✓"; this.disabled = true; } };
      tcWireBack(back);
    };
    var tcStrategyEx = (st.examples && st.examples.length) ? st.examples : null;
    var tcStrategyRule = st.rule || st.explain;
    var html2 = tcBackBtnHTML(back) + skipBanner + '<section class="card"><p class="eyebrow">TOEIC · CHIẾN THUẬT · PART ' + st.part + ' · MỨC ' + esc(st.level) + '</p><h2>' + esc(st.name) + '</h2>' + gramPhaseBarHTML("theory")
      + (tcStrategyEx ? '<p><b>Nghe ví dụ trước:</b></p>' + tcStrategyEx.map(function (e, ei) { return '<p>· ' + esc(e.t) + ' <button class="btn" data-tcstratex="' + ei + '">🔊 Nghe</button></p>'; }).join("") : '<p>' + esc(st.explain) + '</p>')
      + '<details class="rule-more" data-gram-rule="tcStrategy:' + m.ref + '"><summary><b>Xem quy tắc + mẹo</b></summary><p><b>Quy tắc:</b> ' + esc(tcStrategyRule) + '</p></details>'
      + (st.mistakes ? '<p><b>Lỗi hay gặp:</b> ' + esc(st.mistakes) + '</p>' : '')
      + videoSlotIf("tcStrategy:" + m.ref)
      + '<p class="mut">Bài này có ' + st.quiz.length + ' câu hỏi thực hành.</p><div class="row"><button class="btn btn-primary" id="tcStrategyStart">Vào luyện tập →</button></div></section>';
    app.innerHTML = html2;
    gramRuleWire(app, "tcStrategy:" + m.ref);
    if (tcStrategyEx) app.querySelectorAll("[data-tcstratex]").forEach(function (b) { b.onclick = function () { try { speak(tcStrategyEx[+b.dataset.tcstratex].s); } catch (e) {} }; });
    document.getElementById("tcStrategyStart").onclick = renderStrategyQuiz;
    tcWireBack(back); return;
  }
```

### E9 — `index.html`: `tcTpStepQuiz` nhận quiz chiến thuật

- **Neo (dòng duy nhất, `index.html:38857`):**
  `      if (m.kind === "gram") { var g = TC_GRAMMAR[m.ref]; return g ? (g.quiz || []) : null; }`
- **Vị trí:** chèn ngay SAU dòng neo (trong nhánh `if (isTc)`).
- **Nội dung chèn:**

```js
      if (m.kind === "strategy") { var st = TC_STRATEGY[m.ref]; return st ? (st.quiz || []) : null; }
```

## 6. Kiểm chứng sau khi áp (người áp chạy)

Chạy lại script dry-run (nó tự áp E1–E9 lên bản sao trong `/tmp` rồi kiểm
bằng jsdom — không chạm cây nháp):

```sh
NODE_PATH=/home/hatch/workspace/ielts-rebuild/scratch-v301/node_modules node ~/workspace/ielts-rebuild/scratch-v308/a1a_dryrun.js
# Kỳ vọng: TOTAL 35, FAILS 0 (kết quả 19/12/2026 trên cây v307)
```

Các điểm chính script kiểm (đo bằng hàm thật, không đếm mù):

- `TC_STRATEGY.length === 3`; `TC_GRAMMAR.length` vẫn 40;
  `TC_GRAMMAR[34].mistakes` có chứa "boring teacher";
  `TC_GRAMMAR[34].explain.length === 629` (không đổi).
- `GRAMMAR_VIDEOS['tcStrategy:0/1/2'].id` =
  `X87J_MStzYM` / `F4hCBTSM99U` / `qVp_YiFzxTA`.
- Số bước lộ trình: **trước áp 258/122/140/95 (tổng 615) → sau áp
  260/122/141/95 (tổng 618)**; `x0` đứng ngay trước `l0`, `x1` ngay trước
  `l2`, `x2` ngay trước `r18`.
- `tcStepMeta("x0"/"x1"/"x2").kind === "strategy"`;
  `tcTpStepQuiz(true, "x0").length === 6`;
  `videoSlotIf("tcStrategy:0")` trả khung video không rỗng.
- Render thật bằng jsdom: `tcOpenStep("x0")` → màn có tên bài, 3 nút Nghe
  ví dụ, thẻ `<details class="rule-more" data-gram-rule="tcStrategy:0">`
  **không có thuộc tính `open`** (đóng mặc định), có "Lỗi hay gặp", có nút
  "Vào luyện tập"; bấm nút → màn quiz có đúng 6 khối `.tcq` + nút "Xong bài".

Chạy lại các test chạm tới: test đếm kho TC (`TC_GRAMMAR.length` = 40 không
đổi), test lộ trình TC (số bước chặng 450: 258→260, chặng 750: 140→141 —
**pin cần cập nhật**, xem §7), test bản đồ TC (43 nút → xem §7).

## 7. Chỗ chưa xong / cần người khác quyết

1. **Patch CHƯA áp vào cây nháp** (theo brief: không sửa trực tiếp cây nháp).
   Người áp làm E1–E9 rồi chạy kiểm chứng §6.
2. **Pin số đếm cần cập nhật sau khi áp** (không phải lỗi patch): tổng số bước
   lộ trình TC **615 → 618** (chặng 450: 258→260; chặng 750: 140→141; chặng
   600/900 không đổi); nếu test nào pin số bước từng chặng hoặc "bản đồ TC
   43 nút" thì phải cập nhật pin theo số đo mới (bản đồ cần đo lại sau khi
   áp; coordinator/pin agent làm).
3. **Chiến thuật Part 3 / Part 4 / Part 7 không thuộc nhóm này**: theo
   `AUDIT_TOEIC.md` §2 V-05/V-06/V-09, 3 chiến thuật này thiếu cả trong viết
   lẫn video (mức S2-8) — ngoài phạm vi brief A1a (chỉ 4 mục "chỉ có trong
   video"). Không soạn ở đây.
4. **Nội dung bên trong video tc-w2/tc-w3/tc-w11 không kiểm lại được** (chỉ có
   tiêu đề + mô tả + note đã kiểm trước đây trong `VIDEO_NEW`): theo quyết
   Linh 13:30 19/12, phần chữ viết đã làm đủ như bình thường; nếu video dạy
   thêm điểm phụ ngoài chiến thuật đã soạn thì điểm đó vẫn chưa có trong
   viết — ghi nhận là "cần đối chiếu giáo trình"/chưa kiểm được, không đoán.
5. **Ghi chú về tc-w11**: Linh đã quyết 13:28 19/12 CHẤP NHẬN video này
   (ghi đè QĐ-0612-20(10) + QĐ-0612-24(2) đối với tc-w11/tp-w3/tp-w14) nên
   bài chiến thuật Part 6 gắn video tc-w11 là đúng quyết đứng, không cần
   thay video.
6. **Đính chính báo cáo soát** (để coordinator ghi nhận): `AUDIT_VIDEO_GAME.md`
   §4.2 #5 ("quy tắc -ING/-ED thiếu trong viết") là **sai** — quy tắc đã có
   ở g34 từ v213. Đề nghị sửa lại dòng này trong báo cáo soát để các nhóm
   sau không soạn trùng.

## 8. Đối chiếu yêu cầu gốc (3 câu trả lời theo QT-31)

- **Còn thiếu gì?** Không còn mục nào trong 4 mục brief: 3 chiến thuật đã
  soạn đủ (format ETS + ví dụ trước + quy tắc sau + bước làm bài + mẹo +
  từ khóa + bẫy + bài luyện 6 câu); mục -ING/-ED đã có sẵn + bổ sung bẫy.
- **Đã làm đúng chưa?** Đúng format đề ETS (đã đối chiếu nhiều nguồn);
  đúng shape dữ liệu TC_GRAMMAR; đúng vị trí lộ trình (trước bài luyện đầu
  của từng Part); câu ví dụ/luyện tự soạn, đã grep 0 trùng; không có chuỗi
  cấm theo QT-09; tiếng Việt đơn giản, câu ngắn, một màn một việc.
- **Có quên gì không?** Không quên mục nào trong brief. Việc ngoài brief
  (P3/P4/P7, pin số đếm, đính chính báo cáo soát) đã liệt kê ở §7, không
  lặng lẽ bỏ qua.
