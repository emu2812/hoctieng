# A1b — ÁP DỤNG PATCH: Chiến thuật thi TOPIK II (Đợt A(1) v308)

Nhóm A1b, 19/12/2026. **CHỈ CÓ FILE PATCH — cây nháp chưa sửa.**
Áp patch xong mới chạy suite/probe theo quy trình chung của bản.

## 1. Nội dung đã soạn xong (4 mục bắt buộc §5.2 báo cáo soát)

| # | Mục bắt buộc | Bài trong patch | Bước mở |
|---|---|---|---|
| 1 | Tổng quan 15 dạng câu Nghe TOPIK II + chiến thuật từng dạng (tp-w9) | y0 tổng quan (bản đồ 15 dạng) + y1–y15: mỗi dạng 1 bài riêng | y0–y15 |
| 2 | Chiến thuật Nghe câu 21–22 (tp-w10b) | y16 — bài sâu, ví dụ cả đoạn + làm 2 câu | y16 |
| 3 | Chiến thuật Nghe câu 49–50 (tp-w10c) | y17 — bài sâu, ví dụ cả bài nói dài + làm 2 câu | y17 |
| 4 | Chiến thuật Đọc TOPIK II dạng 9–12 (tp-w8) | y18 — 3 loại văn bản: thông báo, bảng số liệu, bản tin | y18 |

**Tổng: 19 bài, 57 câu quiz tự soạn (19 × 3), 0 câu đề thi thật.**
Mỗi bài gồm: ví dụ trước — quy tắc sau (dạng bài hỏi gì + các bước làm theo
thứ tự) — mẹo + từ khóa + bẫy (ẩn gọn) — 2–3 câu luyện tự soạn.
Tiếng Việt đơn giản, câu ngắn, một màn một việc, một thông tin một lần.

## 2. File patch

| File | Nội dung |
|---|---|
| `scratch-v308/a1b_tp_strat_data.js` | Mảng `var TP_STRAT = [...]` (19 bài) — chèn nguyên văn vào `content-new.js` |
| `scratch-v308/a1b_tp_strat_index.js` | 3 điểm sửa `index.html` (SỬA 1, 2, 3a, 3b) — dán nguyên văn khối code trong đó |
| `scratch-v308/a1b_VERIFY.js` | Script kiểm chứng (chạy trên bản sao `/tmp`, không chạm cây nháp) |

## 3. Cách áp (thứ tự)

### Bước 1 — Dữ liệu: `content-new.js`
- **Neo (duy nhất 1 lần):** `TP_MOCK_R.push.apply(TP_MOCK_R, TP_MOCK_R_EXPAND);`
- **Chèn:** toàn bộ nội dung `a1b_tp_strat_data.js` NGAY SAU dòng neo đó
  (trước dòng `CONTENT.vocab.push.apply(...)`).
- **Cũ → mới:** không sửa dòng cũ nào; chỉ thêm mảng `TP_STRAT` sau khối
  `push.apply` của TP.

### Bước 2 — `index.html`, SỬA 1: `tpStepMeta()` thêm bước "y"
- **Neo (duy nhất 1 lần):**
  `if (k === "o") { var ro = (typeof TP_ROLE !== "undefined") ? TP_ROLE[n] : null; return ro ? { kind: "role", title: "Nhập vai: " + ro.title, ref: n } : null; } /* v266 W5 (TP-ROLE): buoc Nhap vai TOPIK o0-o31 (8 moi chang, ngang TC_ROLE) */`
- **Chèn ngay sau dòng neo** (xem khối code trong `a1b_tp_strat_index.js`):
  nhánh `if (k === "y")` → `{ kind: "strat", title: "Chiến thuật: " + ys.name, ref: n }`.
- **Cũ → mới:** không sửa dòng cũ; thêm 1 nhánh dispatch. Chữ "y" chưa dùng
  làm tiền tố bước TP nào (h/v/g/l/r/s/k/w/b/o/m đã dùng).

### Bước 3 — `index.html`, SỬA 2: nhánh render `tpOpenStep()` kind `"strat"`
- **Neo (duy nhất 1 lần):** `if (m.kind === "sandhi") { pronPreload("tp"); /* v295: biến âm TP */`
- **Chèn ngay trước dòng neo** toàn bộ khối `if (m.kind === "strat") { ... }`
  trong `a1b_tp_strat_index.js` (dán nguyên văn).
- Khối này dùng lại đúng mẫu nhánh `"gram"` (ví dụ trước → quy tắc trong
  `<details>` → nút "Vào luyện tập" → quiz `tpQuizBlockHTML`/`tpWireQuiz`/
  `paginateQuiz` + nút "Xong bài này (+10 XP)"), khác 2 điểm:
  1. `rule` (Cách làm) hiện NỔI BẬT, không nằm trong `<details>`.
  2. `tips` (mẹo + từ khóa + bẫy) nằm trong `<details class="rule-more">`
     **ĐÓNG mặc định lần đầu** — xem §5 (QT-34).

### Bước 4 — `index.html`, SỬA 3a: mục mới ở trang Luyện tập TP
- **Neo:** `/* v290 W2 S2-A6: them 4 thi thu TOPIK II Cap 3–6 (m1–m4, da co trong kho +`
- **Chèn ngay trước dòng neo** khối `html += '<section class="card" id="tpStratSec">...`
  trong `a1b_tp_strat_index.js` (dán nguyên văn): 18 nút Nghe + 1 nút Đọc,
  dùng `tpStepBtnHTML("y" + i)`.

### Bước 5 — `index.html`, SỬA 3b: gom mục mới vào cụm G4 "Thi"
- **Neo (2 dòng — dòng "Thi thử" riêng lẻ xuất hiện 2 lần trong file):**
  ```
  else if (h3.indexOf("Thi thử") === 0) put(G4, el);
  else if (el.querySelector("#tpPracticeEntryBtn")) put(G4, el);
  ```
- **Chèn 1 dòng GIỮA 2 dòng neo:**
  `else if (id === "tpStratSec") put(G4, el); /* v308 A1b: Chien thuat thi TOPIK II vao G4 cung Thi thu (hoc chien thuat truoc khi thi thu). */`

## 4. Kiểm chứng (đã chạy, ĐẠT hết — xem `a1b_VERIFY.js`)

Chạy: `node ~/workspace/ielts-rebuild/scratch-v308/a1b_VERIFY.js`
(Kết quả lần chạy 19/12: **478 OK, 0 FAIL**, exit 0.
Script tự cài `jsdom` vào `/tmp/a1b-jsdom` — không dùng chung node_modules
của cây nháp vì cây nháp không có sẵn jsdom.)

Script làm, theo thứ tự:
1. Kiểm cú pháp file dữ liệu + không có chuỗi cấm (tên model chấm âm vị).
2. Nạp `TP_STRAT` độc lập: 19 bài (18 Nghe + 1 Đọc); mỗi bài đủ
   `name/level/skill/range/explain/examples/rule/tips/quiz`; 57 câu quiz,
   mỗi câu 3–4 lựa chọn, đáp án `a` hợp lệ, `why` đủ dài; mỗi ví dụ có
   `t` + `s` tiếng Hàn.
3. Phủ số câu: 15 dòng bản đồ ở y0 bao đúng câu 1–50, không trùng, không
   thiếu; y16 = "Câu 21–22", y17 = "Câu 49–50", y18 = "Câu 9–12" + Đọc.
4. Ví dụ tự soạn: 16 cụm tiếng Hàn đặc trưng trong ví dụ KHÔNG xuất hiện
   trong `content-new.js` (không trùng mock/bài Nghe/Đọc của web).
   (Trong lúc kiểm phát hiện 1 trùng: câu "도서관은 월요일에 쉽니다" đã có
   trong bài Nghe TP_LISTEN phần 4 — đã đổi ví dụ (a) của y18 sang bưu
   điện "우체국은 일요일에 쉽니다", kiểm lại thì sạch.)
5. Neo áp patch tồn tại đúng 1 lần trong `index.html`/`content-new.js`.
6. Áp patch lên **bản sao `/tmp/a1b-verify`** (không chạm cây nháp), nạp
   bằng jsdom theo mẫu `scratch-audit-du-dung/tp_probe4.js`, rồi:
   - `tpStepMeta("y0")`/`("y18")` → kind `"strat"`; `y99` → `null`.
   - Render thử y0: có "Bản đồ 15 dạng", đúng 15 `<li>`, có "Cách làm:",
     có `<details>` mẹo+bẫy **ĐÓNG mặc định**, có nút "Vào luyện tập";
     bấm nút → hiện đúng 3 câu quiz + nút "Xong bài".
   - Render thử y16 (21–22) và y18 (Đọc 9–12, eyebrow "ĐỌC").
   - Trang Luyện tập TP: cụm G4 (đã park) chứa `#tpStratSec` + đủ 19 nút;
     mở cụm G4 (toggle) khôi phục được `#tpStratSec` vào DOM.
     (Lưu ý: `practiceLazyParkClusters` park nội dung cụm đóng vào
     `practiceLazyParked` — kiểm tra phải đọc ở đó, không đọc DOM trực tiếp.)

## 5. Ghi chú áp dụng

### QT-34 "ẩn gọn mặc định" — cơ chế đã dùng
- Cơ chế có sẵn của web: `<details class="rule-more">` trong bài ngữ pháp
  (`tpOpenStep` kind `"gram"`), và `collapseSub` cho phụ đề dài.
- Bài chiến thuật dùng đúng cơ chế `<details class="rule-more">` cho phần
  **mẹo + từ khóa + bẫy** (phụ cần thiết → gọn). Khác 1 điểm so với bài
  ngữ pháp: `gramRuleOpenAttr()` mặc định **MỞ** lần đầu, nên nhánh strat
  tự tính: đóng mặc định lần đầu, chỉ mở sẵn khi người học đã tự mở trước
  đó (`state.gramRuleOpen["tpStrat:N"]` đã lưu) — xem `yTipsOpen` trong
  khối SỬA 2. Phần chính (ví dụ + Cách làm) luôn hiện nổi bật.
- Mục Luyện tập gom vào cụm G4 `<details class="card g1-cluster">` đóng
  mặc định theo luật 1-mở của trang (như mọi cụm G1–G6).

### Thiết kế: vì sao 15 dạng = 16 bài (y0 + y1–y15)
- "Tổng quan 15 dạng + chiến thuật từng dạng" gộp vào 1 bài sẽ dài ~7.500
  ký tự giải thích — trái "một màn một việc". Nên: y0 là bản đồ tổng quan
  (15 dòng, 1 dòng/dạng + cách dùng chung), y1–y15 mỗi dạng 1 bài riêng
  (ví dụ + các bước + mẹo/bẫy + 3 câu luyện). Tổng 15 dạng vẫn phủ đủ
  câu 1–50 (đã kiểm bằng máy, §4.3).

### Đối chiếu format — nguồn và giới hạn
- Nghe 50 câu/60 phút, Đọc 50 câu/70 phút, mỗi câu 2 điểm, 4 lựa chọn:
  đối chiếu 3 nguồn độc lập (learnwithnatives — đề chính thức kỳ 91+102;
  topik.wrstory — đề chính thức kỳ 60; koreaposts — khung NIIED từ kỳ 75;
  topiklab — 9 kỳ PBT đã công bố) + gốc câu hỏi trong mock TOPIK II của
  web (TP_MOCK2_L/R câu 1–25 khớp).
- Cách gom 15 dạng: theo đúng gốc câu hỏi chính thức từng số câu. Một số
  nguồn khác gom theo kỹ năng thành 13 dạng (deartopik) — bản này tách
  thêm: tranh/biểu đồ riêng, ý chính hội thoại ngắn (17–20) riêng với ý
  chính bài dài (21/25/31/37), thái độ riêng với cách nói — vì chiến thuật
  làm bài khác nhau. Mọi số câu vẫn khớp gốc chính thức.
- **Phát hiện lệch (không thuộc phạm vi sửa của nhóm này, báo coordinator):
  gốc câu 23 trong mock của web ghi "주제" (chủ đề) nhưng đề chính thức
  kỳ 91/102 ghi "người nói đang làm gì" (말하는 의도). Bài y9 theo đề
  chính thức.** Mock TP_MOCK2_L câu 23 nên được soát lại ở đợt khác.
- Câu 50: có kỳ thi hỏi thái độ, có kỳ thi hỏi cách nói của người nam —
  bài y11/y17 ghi rõ cả 2 khả năng, dặn đọc kỹ câu hỏi.

### Chưa xong / cần người khác làm
- **Không có gì chưa xong trong 4 mục của nhóm.** Cả 4 mục đã soạn đủ
  chữ viết (19 bài + 57 câu luyện), đã kiểm bằng máy trên bản sao.
- Việc còn lại thuộc về coordinator/integrator: áp 5 bước §3 vào cây nháp,
  chạy suite + probe liên quan (đặc biệt probe đếm nút trang Luyện tập TP
  nếu có — số nút tăng thêm 19), rồi đẩy theo quy trình bản.
- Video tp-w9/tp-w10b/tp-w10c/tp-w8 vẫn giữ nguyên trong VIDEO_NEW
  (không đổi ID/tựa đề); bài viết mới là phần chữ đi kèm, không thay video.
