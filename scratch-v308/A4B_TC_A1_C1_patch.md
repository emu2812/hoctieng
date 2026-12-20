# A4-b — TOEIC: BỔ SUNG 2 CHẶNG A1 (200) + C1 (960) LÊN CHUẨN CHẶNG — GHI CHÚ ÁP DỤNG (v308, Đợt A)

**File dữ liệu:** `scratch-v308/a4b/` — 14 file, tổng 892.107 byte (xem §2).
**Trạng thái:** FILE PATCH — chưa áp vào cây nháp. Integrator áp theo §4, SAU patch lõi A4
(`A4_TC_A1_C1_patch.md` + `A4_TC_A1_C1_data.js`), đúng thứ tự.
**Căn cứ:** ETS “Mapping the TOEIC Tests on the CEFR” + ETS L&R Handbook (Nghe 100 = P1 6 / P2 25 /
P3 39 / P4 30; Đọc 100 = P5 30 / P6 16 / P7 54 = đơn 29 + đa 25); thi thử rút gọn chuẩn 120 câu,
72 phút. Giọng Mỹ toàn bộ, IPA Mỹ (/ɹ/, /ɚ/).
**Kết quả:** mỗi chặng lõi 62 bước → **145 bước** (≥ chặng nhỏ nhất hiện có: 900 = 143 bước).
Tổng bước toàn web sau A4 + A4-b: 808 + 124 + 166 = **1.098 bước**.

---

## §1. SỐ LƯỢNG ĐÃ BỔ SUNG (mỗi chặng)

| Hạng mục | Bổ sung/chặng | Lõi A4/chặng | Sau B/chặng | Chuẩn chặng hiện có |
|---|---|---|---|---|
| Bộ từ vựng | +32 bộ (384 thẻ) | 12 bộ (120–128 thẻ) | 44 bộ (504–512 thẻ) | 44–199 bộ |
| Bài Nghe | +24 bài (48 câu hỏi) | 16 bài (32 câu hỏi) | 40 bài (80 câu hỏi) | 40 bài |
| Bài Đọc | +18 bài (57 câu hỏi) | 14 bài (41 câu hỏi) | 32 bài (98 câu hỏi) | 31–34 bài |
| Bài Viết | +4 bài | 3 bài | 7 bài | 6–8 bài |
| Nhập vai | +5 vai | 4 vai | 9 vai | 9 vai |
| Kiểm tra cuối chặng (EXTRA) | +20 câu | 10 câu | hiển thị 30 câu | 30 câu |
| Thi thử A1 | +60 câu (L 30 + R 30) | 60 câu | 120 câu, 72 phút | 120 câu, 72 phút |
| Thi thử C1 (ngân hàng riêng) | +200 câu (L 100 + R 100) | dùng chung m0 | đủ 200 câu riêng | 200 câu |
| **Tổng bước** | **+83 bước** | 62 | **145** | 143–304 |

**Tổng cộng cả 2 chặng:** 64 bộ từ vựng (768 thẻ), 48 bài Nghe (96 câu hỏi), 36 bài Đọc
(114 câu hỏi), 8 bài Viết, 10 vai Nhập vai, 40 câu kiểm tra EXTRA, 260 câu thi thử mới.
Tổng câu hỏi quiz mới: 96 + 114 + 40 + 260 = **510 câu** (+ 768 thẻ từ).

**Chưa làm (ngoài phạm vi brief A4-b — xem §5):** ngữ pháp (A1: thì quá khứ đơn sâu, so sánh,
câu bị động đơn giản; C1: mệnh đề nhượng bộ, câu tường thuật, liên từ nâng cao).

---

## §2. DANH MỤC FILE (trong `scratch-v308/a4b/`)

| File | Biến | Nội dung | Kích thước | MD5 |
|---|---|---|---|---|
| `vocab_a1_1.js` | `TC_VOCAB_ADD_B_A1_1` | 16 bộ × 12 thẻ, v405–v420 | 69.802 | f20001da758b8a67e23cbcc4a490922c |
| `vocab_a1_2.js` | `TC_VOCAB_ADD_B_A1_2` | 16 bộ × 12 thẻ, v421–v436 | 63.296 | 6b4fa3851b546fc4b4b13470c3b73683 |
| `vocab_c1_1.js` | `TC_VOCAB_ADD_B_C1_1` | 16 bộ × 12 thẻ, v437–v452 | 124.133 | 76333358c69907cd38193f8f94e62927 |
| `vocab_c1_2.js` | `TC_VOCAB_ADD_B_C1_2` | 16 bộ × 12 thẻ, v453–v468 | 147.970 | 09181efca0092044f7444fcff76546de |
| `listen_a1.js` | `TC_LISTEN_ADD_B_A1` | 24 bài (P1/P2/P3/P4 = 6/6/6/6), l192–l215 | 18.773 | b5b7b476f67e16e373ea15c95febdae4 |
| `listen_c1.js` | `TC_LISTEN_ADD_B_C1` | 24 bài (6/6/6/6), l216–l239 | 45.469 | 6b0c36b18251260a656b64ad054b7625 |
| `read_a1.js` | `TC_READ_ADD_A1B` ⚠️ | 18 bài (P5 5, P6 6, P7 7), r158–r175 | 21.720 | 7482ea53a77cf527e1596628bdb881ba |
| `read_c1.js` | `TC_READ_ADD_C1_B` ⚠️ | 18 bài (P5 5, P6 6, P7 7), r176–r193 | 44.109 | 267e228f7c2fbdb5f717eaa8c43c269a |
| `write_role_a1.js` | `TC_WRITE_ADD_B_A1` + `TC_ROLE_ADD_B_A1` | 4 bài Viết w34–w37 + 5 vai o44–o48 | 12.423 | 1c0d2e4c5a3c6b51d4cfd961eae61bfc |
| `write_role_c1.js` | `TC_WRITE_ADD_B_C1` + `TC_ROLE_ADD_B_C1` | 4 bài Viết w38–w41 + 5 vai o49–o53 | 21.889 | 82fb621f8bf0601c6562574fe6e51455 |
| `check_extra_b.js` | `TC_CHECK_EXTRA_B_A1` + `TC_CHECK_EXTRA_B_C1` | 20 + 20 câu, 3 lựa chọn/câu | 17.589 | 77f52be4bacb5e7e239c4c6af1815011 |
| `mock200_b.js` | `TC_MOCK200_L_B` + `TC_MOCK200_R_B` | 30 + 30 câu (L: P1 1/P2 7/P3 12/P4 10; R: P5 10/P6 4/P7 16) | 32.995 | d5d4dca5e6f1e3184ab422cbea800373 |
| `mock960_l.js` | `TC_MOCK960_L` | 100 câu Nghe (P1 6, P2 25, P3 39, P4 30) | 87.775 | 8626fdbe6e5b2a5f803aed6e6236ba9f |
| `mock960_r.js` | `TC_MOCK960_R` | 100 câu Đọc (P5 30, P6 16, P7 54 = đơn 29 + đa 25) | 184.164 | 8c45a39989946529f17d706d126ec68c |

⚠️ **Tên biến Đọc không theo quy ước B:** file A1 dùng `TC_READ_ADD_A1B`, file C1 dùng
`TC_READ_ADD_C1_B` (thay vì `TC_READ_ADD_B_A1` / `TC_READ_ADD_B_C1`). Integrator dùng đúng tên
như trong file khi nối (xem §4.1), không đổi tên âm thầm — nếu muốn đổi tên thì đổi cả trong file
dữ liệu lẫn ghi chú này.

---

## §3. DANH SÁCH BƯỚC ĐẦY ĐỦ 145 BƯỚC/CHẶNG (thay cho `steps` lõi trong `TC_STAGES_ADD`)

Đã lập bằng script từ đúng mảng `steps` lõi A4 (xen kẽ: từ vựng 2–3 bộ sau mỗi bộ lõi; nghe 1–2 bài
sau mỗi bài lõi; đọc 1–2 bài sau mỗi bài lõi; viết/vai chèn ở nửa sau — xem §4.4). Đã kiểm bằng máy:
mỗi chặng đúng 145 bước, không trùng bước, mọi bước trong giới hạn ngân hàng sau B
(v ≤ 468, l ≤ 239, r ≤ 193, w ≤ 41, o ≤ 53). Thành phần mỗi chặng: p2, v44, g6, l40, r32, s3, w7,
o9, c1, m1 = 145.

### 3.1. Chặng 200 (A1)

```js
["p13","p14","v381","v405","v406","v407","v382","v408","v409","g40","l160","l192","l193","r130","r158","r159","v383","v410","v411","v412","l161","l194","r131","r160","g41","v384","v413","v414","l162","l195","l196","r132","r161","l163","l197","v385","v415","v416","v417","l164","l198","l199","r133","r162","r163","g42","v386","v418","v419","l165","l200","r134","r164","l166","l201","l202","v387","v420","v421","v422","l167","l203","r135","r165","g43","v388","v423","v424","l168","l204","l205","r136","r166","r167","l169","l206","v389","v425","v426","v427","l170","l207","l208","r137","r168","g44","v390","v428","v429","v430","l171","l209","r138","r169","l172","l210","l211","v391","v431","v432","v433","l173","l212","r139","r170","r171","g45","v392","v434","v435","v436","l174","l213","l214","r140","r172","l175","l215","w28","w34","s12","o36","o44","r141","r173","w29","w35","s13","o37","o45","r142","r174","w30","w36","r143","r175","s14","o38","o46","o47","o48","w37","o39","c4","m200"]
```

### 3.2. Chặng 960 (C1)

```js
["p15","p16","v393","v437","v438","v439","v394","v440","v441","g46","l176","l216","l217","r144","r176","r177","v395","v442","v443","v444","l177","l218","r145","r178","g47","v396","v445","v446","l178","l219","l220","r146","r179","l179","l221","v397","v447","v448","v449","l180","l222","l223","r147","r180","r181","g48","v398","v450","v451","l181","l224","r148","r182","l182","l225","l226","v399","v452","v453","v454","l183","l227","r149","r183","g49","v400","v455","v456","l184","l228","l229","r150","r184","r185","l185","l230","v401","v457","v458","v459","l186","l231","l232","r151","r186","g50","v402","v460","v461","v462","l187","l233","r152","r187","l188","l234","l235","v403","v463","v464","v465","l189","l236","r153","r188","r189","g51","v404","v466","v467","v468","l190","l237","l238","r154","r190","l191","l239","w31","w38","s15","o40","o49","r155","r191","w32","w39","s16","o41","o50","r156","r192","w33","w40","r157","r193","s17","o42","o51","o52","o53","w41","o43","c5","m960"]
```

---

## §4. HƯỚNG DẪN ÁP DỤNG (integrator làm theo đúng thứ tự, SAU khi áp xong patch lõi A4)

### 4.1. Bước 1 — Nối dữ liệu B vào `content-new.js` (sau các mảng `_ADD` lõi A4)

Nối từng mảng B vào cuối mảng gốc tương ứng (giữ đúng thứ tự: lõi A4 trước, B sau):

| Mảng B | Nối vào cuối | Chỉ số mới |
|---|---|---|
| `TC_VOCAB_ADD_B_A1_1` rồi `TC_VOCAB_ADD_B_A1_2` | `TC_VOCAB` (`:112571`) | v405–v436 |
| `TC_VOCAB_ADD_B_C1_1` rồi `TC_VOCAB_ADD_B_C1_2` | `TC_VOCAB` | v437–v468 |
| `TC_LISTEN_ADD_B_A1` rồi `TC_LISTEN_ADD_B_C1` | `TC_LISTEN` (`:112792`) | l192–l239 |
| `TC_READ_ADD_A1B` rồi `TC_READ_ADD_C1_B` ⚠️ (§2) | `TC_READ` (`:112833`) | r158–r193 |
| `TC_WRITE_ADD_B_A1` rồi `TC_WRITE_ADD_B_C1` | `TC_WRITE` (`:113084`) | w34–w41 |
| `TC_ROLE_ADD_B_A1` rồi `TC_ROLE_ADD_B_C1` | `TC_ROLE` (`:113242`) | o44–o53 |
| `TC_MOCK200_L_B`, `TC_MOCK200_R_B` | Thêm mới sau `TC_MOCK200_L/R` (khu vực mock) | Ngân hàng thi thử A1 phần bổ sung |
| `TC_MOCK960_L`, `TC_MOCK960_R` | Thêm mới sau `TC_MOCK200_R_B` | Ngân hàng thi thử C1 riêng |

### 4.2. Bước 2 — `TC_CHECK_EXTRA`: chèn đúng vị trí theo chặng

`TC_CHECK_ALL` ghép `TC_CHECK[i]` với `TC_CHECK_EXTRA[i]` theo chỉ số chặng (sau khi A4 chèn
chặng 200 vào đầu và 960 vào cuối, thứ tự chặng là 200, 450, 600, 750, 900, 960):

- **Chèn `TC_CHECK_EXTRA_B_A1` vào ĐẦU mảng `TC_CHECK_EXTRA`** (chỉ số 0 — chặng 200).
- **Nối `TC_CHECK_EXTRA_B_C1` vào CUỐI mảng `TC_CHECK_EXTRA`** (chỉ số 5 — chặng 960).
- 4 mục EXTRA cũ (450/600/750/900) dịch xuống chỉ số 1–4, không sửa nội dung.
- Sau bước này, bước kiểm tra c4 (chặng 200) và c5 (chặng 960) hiển thị đủ **30 câu** như các chặng cũ.

### 4.3. Bước 3 — Cập nhật nhánh mock trong `index.html` (sửa nhánh A4 §4.3)

- `tcMockSpec` (`:38300`), nhánh `m200` (A4 đã thêm): đổi thành 120 câu — Nghe 60
  (P1: 3, P2: 15, P3: 24, P4: 18) + Đọc 60 (P5: 16, P6: 12, P7: 32), 72 phút tham khảo,
  `L: TC_MOCK200_L.concat(TC_MOCK200_L_B)`, `R: TC_MOCK200_R.concat(TC_MOCK200_R_B)`.
  Đổi title trong `tcStepMeta` (`:37000`): `"Thi thử TOEIC chặng 200 — 60 câu"` →
  `"Thi thử TOEIC chặng 200 — 120 câu"`.
- `tcMockSpec`, nhánh `m960` (A4 đã thêm): đổi `L: TC_MOCK_L, R: TC_MOCK_R` (ngân hàng chung với m0)
  thành `L: TC_MOCK960_L, R: TC_MOCK960_R` (ngân hàng riêng C1, đủ 200 câu, đúng tỉ lệ ETS).
- Mục “Thi thử TOEIC theo chặng” (`:38712`): sửa câu A4 thành
  “Chặng 200: 120 câu, 72 phút. Chặng 450/600/750: 120 câu, 72 phút. Chặng 900/960: đủ 200 câu, 120 phút.”
  (chỉ đổi phần chặng 200: 60 câu/36 phút → 120 câu/72 phút).

### 4.4. Bước 4 — Thay danh sách bước trong `TC_STAGES_ADD` bằng 2 mảng §3

- Chặng 200: thay mảng `steps` lõi (62 bước) bằng mảng §3.1 (145 bước).
- Chặng 960: thay mảng `steps` lõi (62 bước) bằng mảng §3.2 (145 bước).
- Không sửa gì khác trong `TC_STAGES_ADD` (điểm, nhãn CEFR, mục tiêu chặng giữ nguyên như A4).

### 4.5. Bước 5 — Pin đếm (liệt kê cho pin agent, không tự sửa test ở đây)

| Pin | Trước A4-b (sau lõi A4) | Sau A4-b |
|---|---|---|
| Tổng bước TOEIC (4 chặng cũ + 2 chặng mới) | 808 + 124 = 932 | **1.098** |
| `TC_VOCAB` | 381 + 24 = 405 bộ | **469 bộ** |
| `TC_LISTEN` | 160 + 32 = 192 bài | **240 bài** |
| `TC_READ` | 130 + 28 = 158 bài | **194 bài** |
| `TC_WRITE` | 28 + 6 = 34 bài | **42 bài** |
| `TC_ROLE` | 36 + 8 = 44 vai | **54 vai** |
| `TC_CHECK` / `TC_CHECK_EXTRA` | 6 mục / 4 mục | **6 mục / 6 mục** |
| Thi thử chặng 200 | 60 câu, 36 phút | **120 câu, 72 phút** |
| Thi thử chặng 960 | dùng chung ngân hàng m0 | **ngân hàng riêng 200 câu** |

### 4.6. Bước 6 — Kiểm sau khi áp (bắt buộc trước khi coi là xong)

1. Nạp `content-new.js` + `index.html` bằng jsdom/node: `TC_STAGES.length === 6`, tổng bước **1.098**;
   mọi `steps[]` đều resolve qua `tcStepMeta` (không `null`); mỗi chặng mới đúng 145 bước;
   `tcMockSpec("m200")` trả 60+60 câu, `tcMockSpec("m960")` trả 100+100 câu;
   bước kiểm tra c4/c5 hiển thị 30 câu.
2. Chạy lại full suite + kiểm sau bump cache (theo QT-11: bump `CACHE_VERSION` trong `sw.js` + sửa
   assert cache trong probe — cache mới do integrator đặt theo số bản).

---

## §5. CỜ / QUYẾT CẦN PARENT HOẶC INTEGRATOR (không tự quyết trong A4-b)

- **F1 — Thi thử A1: tỉ lệ Đọc P5/P6 lệch chuẩn rút gọn.** Gộp lõi + B: Đọc = P5 16 / P6 12 / P7 32
  (tổng 60 câu, đúng). Chuẩn rút gọn (m450) là P5 18 / P6 10 / P7 32. Nguyên nhân: brief A4-b ghi
  R_B = P5 +10, P6 +4 trên lõi P5 6 / P6 8. **Đề nghị: chấp nhận như hiện tại** (tổng câu đúng,
  chỉ lệch 2 câu giữa 2 Part) — nếu muốn khớp đúng chuẩn từng Part thì phải viết lại 1 đoạn P6
  (4 câu) thành 2 câu P5, không làm trong A4-b.
- **F2 — Lỗi lõi A4: Nghe P2 chặng C1 có 4 lựa chọn/câu.** File lõi `A4_TC_A1_C1_data.js`:
  `TC_LISTEN_ADD_C1` P2 = 4 lựa chọn cả 4 bài, trong khi patch A4 §1.2 ghi “P2 có 3 lựa chọn
  (ngoại lệ QT-05)”, ETS P2 = 3 lựa chọn, lõi A1 P2 = 3, và file B `listen_c1.js` P2 = 3.
  **Đề nghị: integrator sửa 4 bài P2 lõi C1 về 3 lựa chọn** (bỏ 1 lựa chọn sai mỗi câu) để đồng nhất;
  KHÔNG sửa file B.
- **F3 — Ngữ pháp còn thiếu (A4 §5.1) ngoài phạm vi A4-b:** A1: thì quá khứ đơn sâu, so sánh,
  câu bị động đơn giản; C1: mệnh đề nhượng bộ, câu tường thuật, liên từ nâng cao. Để đợt sau.
- **F4 — Tên biến Đọc (§2):** dùng đúng `TC_READ_ADD_A1B` / `TC_READ_ADD_C1_B` như trong file.
- **F5 — Chuỗi khác:** A4 §4.4–4.5 (entry test 16 câu, chuỗi “6 chặng”, “200–990”) đã bao quát;
  A4-b chỉ đổi thêm chuỗi thi thử chặng 200 (§4.3). Migration `tcEntryPlaced.stage` theo A4 §4.2,
  không đổi vì A4-b.

---

## §6. KIỂM CHỨNG ĐÃ CHẠY (trước khi giao)

Script kiểm `/tmp/verify_a4b.js` (node + vm, nạp file lõi A4 + 14 file B) + script lập bước
`/tmp/build_steps_a4b.js` (đọc đúng `TC_STAGES_ADD.steps` lõi, xen kẽ, kiểm giới hạn):

- `node --check` 14/14 file: OK. Chuỗi cấm theo QT-09: **0** trong toàn bộ `a4b/`.
- Đếm thật: từ vựng 64 bộ / **768 thẻ** (mỗi bộ đúng 12 thẻ, đủ 8 trường);
  Nghe 48 bài / **96 câu hỏi** (P1/P2/P3/P4 = 12/12/12/12, P2 đúng 3 lựa chọn);
  Đọc 36 bài / **114 câu hỏi** (P5 10, P6 12, P7 14 — đơn 6, double 6, triple 2);
  Viết 8 bài (checklist đúng 4/5 mục theo dạng q); Nhập vai 10 vai (đúng 6 lượt, 4 chunks);
  Kiểm tra EXTRA 40 câu (3 lựa chọn, 0 trùng câu lõi cùng chặng, 0 trùng q trong mảng);
  Mock A1 thêm 60 câu (gộp lõi = 120, Nghe P1 3/P2 15/P3 24/P4 18 đúng chuẩn rút gọn);
  Mock C1 200 câu (Nghe P1 6/P2 25/P3 39/P4 30; Đọc P5 30/P6 16/P7 54 = đơn 29 + double 10 + triple 15).
- Toàn vẹn quiz: mọi `a` trong phạm vi, không lựa chọn trùng, không `q`/`why` rỗng.
- Dedup headword: 0 trùng với lõi cùng chặng; 0 trùng chéo giữa 2 nhóm B cùng chặng;
  0 trùng nội bộ mỗi file.
- IPA Mỹ: 0 ký hiệu /əʊ/, /ɒ/; 0 chữ r thường trong trường `ipa`; các trường hợp /aɪə/, /aʊə/,
  /oʊə/ qua ranh giới âm tiết đã xác nhận là IPA Mỹ đúng (như patch A4 §5.5).
- Danh sách bước: 145 + 145, không trùng, trong giới hạn ngân hàng (xem §3).
- **Hai vòng sửa sau kiểm lần 1:** (1) chuẩn hóa IPA 71 trường (70 ở `vocab_a1_1.js`, 1 ở
  `vocab_a1_2.js`): chữ r thường → /ɹ/, “ər” → /ɚ/, “ɝːr” → /ɝː/ — lỗi này nhóm soạn A1
  tự kiểm sót (báo “IPA Mỹ” nhưng file vẫn dùng r thường); (2) thay 33 thẻ trùng headword giữa
  2 nhóm B cùng chặng (A1: 21 thẻ trong `vocab_a1_2.js`; C1: 12 thẻ trong `vocab_c1_2.js`) —
  2 nhóm soạn song song không đối chiếu được nhau, lead kiểm chéo sau khi đủ file mới thấy.
  Sau cả 2 vòng sửa, chạy lại toàn bộ kiểm: **0 FAIL**.
- Chưa kiểm trên trình duyệt/máy thật (QT-29) — chỉ kiểm bằng hàm thật qua node như vòng soát;
  verifier độc lập (QT-31) thuộc về integrator/parent.
