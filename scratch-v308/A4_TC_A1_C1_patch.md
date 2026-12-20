# A4 — TOEIC: 2 CHẶNG MỚI A1 (200) + C1 (960) — GHI CHÚ ÁP DỤNG (v308, Đợt A(4))

**File dữ liệu:** `scratch-v308/A4_TC_A1_C1_data.js` (242.448 byte, đã kiểm bằng hàm thật — xem §6).
**Trạng thái:** FILE PATCH — chưa áp vào cây nháp. Integrator áp theo §4, đúng thứ tự.
**Căn cứ:** ETS “Mapping the TOEIC Tests on the CEFR” + ETS L&R Handbook + ETS S/W Sample Tests.
**Phạm vi: TỚI C1, KHÔNG CÓ C2 theo ETS** (TOEIC L&R không mapping tới C2 — xem §2).
**Giọng track TOEIC là MỸ** (IPA Mỹ, /ɹ/; giọng mẫu en-GB là lỗi S1 thuộc Đợt B, không sửa ở đây).

---

## §1. ĐIỀU TRA TRƯỚC — CẤU TRÚC HIỆN CÓ (đo bằng hàm thật trên nháp v307)

### 1.1. Bốn chặng hiện có (runtime `TC_STAGES`, `content-new.js:113220`)

| Chặng | Điểm | Nhãn `cefr` đã lưu | `cefrOfToeic(điểm)` (ETS) | Số bước | Thành phần bước |
|---|---|---|---|---|---|
| 450 — Nền công sở | 450 | A2 | **A2** | 304 | p4, v199, g8, l40, r31, o9, w8, s3, c1, m1 |
| 600 — Giao tiếp công việc | 600 | B1 | **B1** | 172 | p5, v55, g19, l40, r31, o9, w8, s3, c1, m1 |
| 750 — Làm việc độc lập | 750 | B2 | **B1** | 189 | p2, v83, g10, l40, r34, o9, w6, s3, c1, m1 |
| 900 — Thành thạo và thi thử | 900 | C1 | **B2** | 143 | p2, v44, g3, l40, r34, o9, w6, s3, c1, m1 |
| **Tổng** | | | | **808** | |

- Mỗi chặng kết thúc bằng 1 kiểm tra (`c0–c3`) + 1 thi thử (`m450/m600/m750/m0`).
- **Phát hiện (ghi sổ cho Đợt B, KHÔNG sửa ở A4):** nhãn `cefr` đã lưu ở chặng 750 (“B2”) và 900 (“C1”)
  cao hơn hàm ETS một cấp — theo ETS, 750 thuộc B1 và 900 thuộc B2 (đã chạy hàm thật:
  `cefrOfToeic(750)={code:"B1"}`, `cefrOfToeic(900)={code:"B2"}`). Nhãn 450 (“A2”) và 600 (“B1”)
  thì khớp ETS. Hai chặng mới dùng nhãn đúng ETS: 200→“A1”, 960→“C1” (đã chạy hàm thật).
  Bảng §1a của AUDIT_TOEIC.md ghi 450 là “A1” — theo ETS, điểm 450 (trong khoảng 225–549) là **A2**;
  “A1” ở đó hiểu là trình độ đầu vào của người bắt đầu chặng, không phải mapping của điểm 450.

### 1.2. Hệ bước — 1 chữ cái + số thứ tự, trỏ vào ngân hàng (`tcStepMeta`, `index.html:37000`)

| Tiền tố | Ngân hàng (dòng) | Số lượng hiện có | Ý nghĩa |
|---|---|---|---|
| `v{n}` | `TC_VOCAB` (`content-new.js:112571`) | 381 bộ, 5.473 thẻ (5–22 thẻ/bộ, TB 14,4) | Bộ từ vựng `{topic, cards:[{w,ipa,vi,col,ex,exv,use,err}]}` |
| `g{n}` | `TC_GRAMMAR` (`:112711`) | 40 mục | `{name, level, explain, examples:[{t,s}]×2, rule, quiz×6}`; `tenseTable` chỉ 1/40 mục (không bắt buộc) |
| `l{n}` | `TC_LISTEN` (`:112792`) | 160 bài = P1/P2/P3/P4 × 40 | `{part, title, script, qs:[{q,o,a,why}]}`; P1/P2: 1 câu/bài; P3/P4: 3 câu/bài; P2 có 3 lựa chọn (ngoại lệ QT-05) |
| `r{n}` | `TC_READ` (`:112833`) | 130 bài = P5 40 / P6 40 / P7 50 | `{part, title, passage, passagev, qs}`; P5: 1 câu; P6: 4 câu (chèn [1]–[4]); P7: 4 câu; P7 đa văn bản = `passage` chứa “Text 2” (6/50 bài) |
| `s{n}` | `TC_SPEAK` (`:112907`) | 12 bài | `{title, setting, goal, chunks×4, lines×4, free:{prompt,hints×3}, sample, tip}` |
| `w{n}` | `TC_WRITE` (`:113084`) | 28 bài | `{title, q ("1-5"/"6-7"/"8"), checklist×4, prompt, hints, model, modelNote}` |
| `p{n}` | `TC_PRON` (`:114745`) | 13 bài | `{title, mode, …}`; `mode:"sounds"` = ôn theo bản đồ 44 âm (`from/count`); `mode:"topic"` = chỉ số vào `RB_PRON_TOPICS` (`:742`, 13 chủ đề 0–12, TC mới dùng tới 7) |
| `o{n}` | `TC_ROLE` (`:113242`) | 36 vai | `{id, stage (1–4), title, setting, you, partner, goal, turns×6, chunks×4, tip}`; o0–o31: 8/chặng, o32–o35: 1 vai văn hóa/chặng |
| `c{n}` | `TC_CHECK_ALL` (ghép ở `:121340`) | 4 | `TC_CHECK` (`:115957`, 10 câu/bộ, 3 lựa chọn) + `TC_CHECK_EXTRA` (`:116009`, 20 câu/bộ) = **30 câu hiển thị thật** (xem §5.2) |
| `m…` | mock | m450/m600/m750/m0 | **Hardcode trong `tcStepMeta` (:37012) + `tcMockSpec` (`index.html:38300`)** — mock mới bắt buộc thêm nhánh ở cả 2 hàm |

- **Mọi ngân hàng đều đã dùng hết đúng số lượng** (v 199+55+83+44=381; g 8+19+10+3=40; l 40×4=160;
  r 31+31+34+34=130; s 3×4=12; w 8+8+6+6=28; o 9×4=36; p 4+5+2+2=13) — chặng mới bắt buộc
  nối thêm mục vào **mọi** ngân hàng, không tái dùng mục cũ (trừ mock C1, xem §4.5).
- Cổng 80% (`tcNextStep`, `index.html:37035`) và mở khóa chặng (`tcStageOpen` — mọi chặng đều mở)
  đều chạy theo `TC_STAGES` động → **không cần sửa**, tự áp cho chặng mới.
- Thứ tự bước trong chặng: phát âm mở đầu → xen kẽ từ vựng/ngữ pháp/nghe/đọc → viết/nói/nhập vai
  ở nửa sau → bài đọc văn hóa + nói văn hóa + vai văn hóa → kiểm tra → thi thử cuối cùng.

### 1.3. Hàm mapping CEFR + thang điểm (không cần sửa — đã đúng ETS)

- `cefrOfToeic` (`index.html:11989`): <120 Dưới A1; 120–224 A1; 225–549 A2; 550–784 B1; 785–944 B2; ≥945 C1.
  Đã chạy hàm thật: 200→A1, 960→C1, 450→A2, 750→B1, 900→B2.
- `cefrOfToeicSpeaking` (`:12005`): A1 50, A2 90, B1 120, B2 160, C1 180 (thang 0–200).
  `cefrOfToeicWriting` (`:12015`): A1 30, A2 70, B1 120, B2 150, C1 180. Tới C1, không C2.
- `tcEst` (`:38287`, bảng Wellington `TC_EST_TABLE_L/R` `:38270`): quy theo tỉ lệ đúng trên 100 câu/phần;
  bài rút gọn (<200 câu) trần 950 có chủ ý. Đã chạy hàm thật: `tcEst(30,30,30,30)=950`,
  `tcEst(100,100,100,100)=990`, `tcEst(0,0,30,30)=10`, `tcEst(15,15,30,30)=400`.

### 1.4. Entry test (`TC_ENTRY_QS`, `index.html:35285`; `tcEntryStageFor`, `:35376`)

- 12 câu, 4 kỹ năng (ngữ pháp 5, nghe–đọc 4, từ loại/giới từ 3). Phân chặng hiện tại:
  0–3 → chặng 450; 4–6 → 600; 7–9 → 750; 10–12 → 900.
- Chuỗi cứng nhắc phải sửa theo khi thêm chặng (xem §4.6): kết quả
  “(Đúng X/12: 0–3 → Chặng 450, 4–6 → Chặng 600, 7–9 → Chặng 750, 10–12 → Chặng 900.)”
  (`:35470`), tiêu đề “12 câu — xếp chặng 450–900.” (`:35475`), trang chủ “Bỏ qua thì học từ
  Chặng 450.” và “Lộ trình TOEIC Nghe–Đọc, từ 450 tới 900+.” (`:38422`, `:32408`, `:32440`).

---

## §2. BẢNG ĐỐI CHIẾU ETS MAPPING (phạm vi)

| ETS “Mapping the TOEIC Tests on the CEFR” | Ngưỡng tối thiểu | Chặng mới |
|---|---|---|
| L&R: A1 | **120** | **Chặng 200 (A1)** — mục tiêu 120–225: người mới bắt đầu, tiếng Anh công sở rất cơ bản |
| L&R: A2 | 225 | (chặng 450 hiện có; ETS: 450 thuộc A2) |
| L&R: B1 | 550 | (chặng 600 hiện có) |
| L&R: B2 | 785 | (chặng 750/900 hiện có theo ETS: 750→B1, 900→B2) |
| L&R: C1 | **945** | **Chặng 960 (C1)** — mục tiêu 945–990: thành thạo, tốc độ thi thật, dạng khó |
| L&R: C2 | — | **KHÔNG CÓ C2 theo ETS** — TOEIC L&R chỉ mapping tới C1; thang điểm tối đa 990 vẫn là C1 |
| S/W: A1 | Nói 50 / Viết 30 | Chặng A1: Nói/Viết mục tiêu A1 (chào hỏi, giới thiệu, tin nhắn ngắn, email xin nghỉ) |
| S/W: C1 | Nói 180 / Viết 180 | Chặng C1: Nói/Viết mục tiêu C1 (thuyết trình, đàm phán, luận nêu quan điểm) |

- Format thi (ETS L&R Handbook): Nghe 100 = P1 6 / P2 25 / P3 39 / P4 30; Đọc 100 = P5 30 / P6 16 / P7 54
  (P7 = 29 câu đơn + 25 câu đa văn bản); thang 10–990. Thi thử rút gọn các chặng hiện có: 120 câu
  (60 Nghe + 60 Đọc), 72 phút. Thi thử đủ: 200 câu, 120 phút.
- Nguồn từ vựng: ETS/IIBC “TOEIC L&R Official Vocabulary Book” (1.154 từ) + Barron’s 600 — kho hiện có
  đã phủ 1.153/1.154 + 600/600; từ vựng A1/C1 mới soạn theo khung CEFR A1/C1 + 13 bối cảnh ETS,
  không trích đề thi thật (QĐ-0612-20(10) vẫn đứng).

---

## §3. NỘI DUNG ĐÃ SOẠN (trong `A4_TC_A1_C1_data.js`)

### 3.1. Định nghĩa 2 chặng (`TC_STAGES_ADD`)

| Chặng | Điểm | CEFR (ETS) | Số bước lõi | Thứ tự chèn |
|---|---|---|---|---|
| Chặng 200 — Bắt đầu công sở (A1) | 200 | A1 | **62** | Đầu mảng `TC_STAGES` (chỉ số 0 mới) |
| Chặng 960 — Thành thạo công sở (C1) | 960 | C1 | **62** | Cuối mảng `TC_STAGES` (chỉ số 5 mới) |

### 3.2. Số lượng từng loại bước (mỗi chặng 62 bước — đủ 10 loại bước)

| Loại bước | A1 (200) | C1 (960) | Chuẩn chặng hiện có | Ghi chú |
|---|---|---|---|---|
| Phát âm `p` | 2 (p13–p14) | 2 (p15–p16) | 2–5 | A1: ôn âm 1–11 + 12–23 (`mode:"sounds"`); C1: chủ đề 8 + 9 (`mode:"topic"`, dùng `RB_PRON_TOPICS` còn trống) |
| Từ vựng `v` | 12 bộ (v381–v392) | 12 bộ (v393–v404) | 44–199 bộ | A1: **128 thẻ** (4 bộ 12 thẻ, 8 bộ 10 thẻ); C1: **120 thẻ**; tổng **248 thẻ** |
| Ngữ pháp `g` | 6 (g40–g45) | 6 (g46–g51) | 3–19 | Mỗi mục: explain (ví dụ trước — quy tắc sau) + 2 ví dụ + rule + quiz 6 câu |
| Nghe `l` | 16 (l160–l175) | 16 (l176–l191) | 40 (10/Part) | 4/Part; P1/P2: 1 câu/bài; P3/P4: 3 câu/bài → 32 câu hỏi/chặng |
| Đọc `r` | 14 (r130–r143) | 14 (r144–r157) | 31–34 | P5×5, P6×4, P7×5 (3 đơn + 2 đa văn bản) → 41 câu hỏi/chặng |
| Nói `s` | 3 (s12–s14) | 3 (s15–s17) | 3 | Đủ dạng: chunks/lines/free/sample/tip |
| Viết `w` | 3 (w28–w30) | 3 (w31–w33) | 6–8 | A1: Q1–5 ×2 + Q6–7 ×1 (không có Q8 — luận 300 từ vượt trình độ A1); C1: Q1–5 ×1 + Q6–7 ×1 + Q8 ×1 |
| Nhập vai `o` | 4 (o36–o39) | 4 (o40–o43) | 9 (8 + 1 văn hóa) | 3 thường + 1 văn hóa/chặng; `stage`: A1=1, C1=6 |
| Kiểm tra `c` | 1 (c4, 10 câu) | 1 (c5, 10 câu) | 1 (hiển thị 30 câu — xem §5.2) | 3 lựa chọn/câu, đúng dạng `TC_CHECK` |
| Thi thử `m` | 1 (m200, 60 câu) | 1 (m960, đủ 200 câu) | 1 (120 câu / 200 câu) | A1: ngân hàng mới `TC_MOCK200_L/R` (30+30, 36 phút); C1: dùng chung ngân hàng đủ 200 câu (xem §4.5) |
| **Tổng bước** | **62** | **62** | **143–304** | Xem §5.1 về khoảng cách với chuẩn |

### 3.3. Nội dung theo chặng (tóm tắt chủ đề)

- **A1 — Từ vựng (12 bộ):** chào hỏi và giới thiệu; văn phòng và đồ dùng; số, ngày, giờ; công việc
  hằng ngày; email và thư từ đơn giản; điện thoại đơn giản; họp: câu cơ bản; ăn trưa và nghỉ giải lao;
  đi lại và chỉ đường đơn giản; mua sắm văn phòng phẩm; thời tiết và small talk; lịch sự: xin phép và cảm ơn.
- **A1 — Ngữ pháp (6):** be am/is/are; hiện tại đơn động từ thường; a/an/the + số ít/số nhiều;
  in/on/at; câu hỏi Do/Does + Where/When/Who; Can/Could xin phép + mệnh lệnh lịch sự.
- **A1 — Nghe/Đọc:** tranh văn phòng/phòng họp/quầy lễ tân/nhà kho; hỏi–đáp giờ họp, phòng họp, đón khách,
  giá vé; hội thoại dời họp, đặt phòng, xin nghỉ, gọi món; thông báo giờ mở cửa, xe buýt, tin nhắn thoại,
  quảng cáo khóa học. Đọc: email mời họp, thông báo bảo trì, đặt văn phòng phẩm, memo lịch làm việc,
  nhắc lịch họp, thư viện, bài văn hóa “chào hỏi buổi sáng ở Mỹ”, 2 bài đa văn bản.
- **A1 — Nói/Viết/Nhập vai:** chào hỏi và giới thiệu; hỏi giờ và đặt lịch hẹn; để lại tin nhắn thoại.
  Viết câu theo tranh văn phòng; viết câu giới thiệu đồng nghiệp mới; email xin nghỉ phép 1 ngày.
  Nhập vai: gặp đồng nghiệp mới ở thang máy; hỏi đường tới phòng họp; đặt bàn ăn trưa; văn hóa chào hỏi buổi sáng ở Mỹ.
- **C1 — Từ vựng (12 bộ):** đàm phán và thương lượng; quản trị rủi ro và tuân thủ; sáp nhập, đầu tư, tài chính;
  kinh tế vĩ mô và thị trường; chuyển đổi số và công nghệ; luật lao động và nhân sự cấp cao; chiến lược và
  cạnh tranh; khủng hoảng và truyền thông; chuỗi cung ứng toàn cầu; tiếp thị số và thương hiệu;
  văn viết công sở cao cấp (furthermore, nevertheless, despite…); thành ngữ công sở nâng cao.
- **C1 — Ngữ pháp (6):** đảo ngữ Not only…/Rarely…; mệnh đề danh từ + danh động từ làm chủ ngữ;
  điều kiện hỗn hợp; bị động trang trọng (It is expected that…; Having been…); mệnh đề quan hệ rút gọn;
  câu giả định (suggest/recommend/essential + V gốc).
- **C1 — Nghe/Đọc:** tranh đàm phán/kho hàng/quầy khiếu nại/làm muộn; hỏi–đáp hàm ý (vì sao hoãn họp,
  ai phụ trách, khi nào hàng tới, có nên tăng giá); hội thoại dài đàm phán giá, khiếu nại, ngân sách,
  phỏng vấn; bài nói dài báo cáo quý, an toàn cháy, chính sách làm việc từ xa, tin tức thị trường.
  Đọc: đề xuất chính sách làm việc từ xa, kiểm toán nội bộ, tăng giá, quy trình khiếu nại, chính sách bảo mật,
  khảo sát khách hàng, bài văn hóa “nói ‘không’ lịch sự với đối tác Mỹ”, 2 bài đa văn bản.
- **C1 — Nói/Viết/Nhập vai:** thuyết trình đề xuất dự án; đàm phán điều khoản hợp đồng; xử lý khiếu nại khó.
  Viết câu phức tạp báo cáo sự cố; email đề xuất chính sách; luận “có nên dùng AI để sàng lọc hồ sơ xin việc?”.
  Nhập vai: đàm phán hợp đồng; thuyết phục sếp duyệt ngân sách; họp xử lý khủng hoảng; văn hóa nói “không” lịch sự.
- **Kiểm tra cuối chặng:** 10 câu/chặng (ngữ pháp + từ vựng + 1 câu nghe + 1 câu đọc + mẫu câu), 3 lựa chọn/câu.
- **Entry test bổ sung (`TC_ENTRY_QS_ADD`, 4 câu):** 2 câu rất dễ (be, mạo từ) để phân biệt A1 với 450;
  2 câu khó (điều kiện loại 3 đảo ngữ, đọc hiểu email có đảo ngữ + nevertheless) để phân biệt 900 với C1.
- **Mục tiêu chặng (`TC_STAGE_GOALS_ADD`, 2 mục):** goal + 5 ý `can` mỗi chặng (C1 thêm ý thi thử đủ 200 câu).

### 3.4. Cách viết

Ví dụ trước — quy tắc sau (đúng QT-23); tiếng Việt đơn giản, câu ngắn; một màn một việc; một thông tin
một lần; ví dụ đời thật công sở. Mọi `why` đều dạy lại điểm ngữ pháp/từ vựng (không chỉ nhắc lại đáp án).
IPA theo quy ước IPA Mỹ của kho hiện có (`/ɹ/`, `/ɚ/`, `/oʊ/`, `/iː/`, `/uː/`).

---

## §4. HƯỚNG DẪN ÁP DỤNG (integrator làm theo đúng thứ tự)

### 4.1. Bước 1 — Nối dữ liệu vào `content-new.js` (không sửa nội dung các mục cũ)

Nối từng mảng `_ADD` vào cuối mảng gốc tương ứng (giữ đúng thứ tự trong file dữ liệu):

| Mảng `_ADD` | Nối vào cuối | Chỉ số mới |
|---|---|---|
| `TC_VOCAB_ADD_A1` rồi `TC_VOCAB_ADD_C1` | `TC_VOCAB` (`:112571`) | v381–v404 |
| `TC_GRAMMAR_ADD_A1` rồi `TC_GRAMMAR_ADD_C1` | `TC_GRAMMAR` (`:112711`) | g40–g51 |
| `TC_LISTEN_ADD_A1` rồi `TC_LISTEN_ADD_C1` | `TC_LISTEN` (`:112792`) | l160–l191 |
| `TC_READ_ADD_A1` rồi `TC_READ_ADD_C1` | `TC_READ` (`:112833`) | r130–r157 |
| `TC_SPEAK_ADD_A1` rồi `TC_SPEAK_ADD_C1` | `TC_SPEAK` (`:112907`) | s12–s17 |
| `TC_WRITE_ADD_A1` rồi `TC_WRITE_ADD_C1` | `TC_WRITE` (`:113084`) | w28–w33 |
| `TC_PRON_ADD` (4 mục: p13–p16) | `TC_PRON` (`:114745`) | p13–p16 |
| `TC_ROLE_ADD_A1` rồi `TC_ROLE_ADD_C1` | `TC_ROLE` (`:113242`) | o36–o43 |
| `TC_CHECK_ADD` (2 mục) | `TC_CHECK` (`:115957`) | c4 (stage 0), c5 (stage 5) |
| `TC_MOCK200_L`, `TC_MOCK200_R` | Thêm mới sau `TC_MOCK750_R` (khu vực mock `:114767`–`:116094`) | Ngân hàng thi thử A1 (30+30) |
| `TC_STAGE_GOALS_ADD` (2 mục) | `TC_STAGE_GOALS` (`index.html:38461`) — chèn A1 vào **đầu** mảng, C1 vào **cuối** mảng | Khớp thứ tự `TC_STAGES` sau khi chèn |

- `TC_CHECK_ALL` (`:121340`) tự ghép `TC_CHECK + TC_CHECK_EXTRA` → c4/c5 mới tự có hiệu lực
  (hiển thị 10 câu cho tới khi có `TC_CHECK_EXTRA` mới — xem §5.2).
- **KHÔNG** sửa `tenseTable` (chỉ 1/40 mục cũ có; các mục mới không dùng trường này).

### 4.2. Bước 2 — Chèn 2 chặng vào `TC_STAGES` (`content-new.js:113220`)

- Chèn `TC_STAGES_ADD[0]` (chặng 200) vào **đầu** mảng; thêm `TC_STAGES_ADD[1]` (chặng 960) vào **cuối** mảng.
- **Hệ quả bắt buộc — dịch chỉ số `stage` của dữ liệu cũ (+1):**
  - `TC_CHECK[i].stage`: 0→1, 1→2, 2→3, 3→4 (4 mục cũ).
  - `TC_ROLE[i].stage` (1-based): 1→2, 2→3, 3→4, 4→5 (36 vai cũ, gồm o32–o35 vai văn hóa).
  - Các mục mới đã ghi đúng `stage` sau khi dịch (A1: check stage 0, role stage 1; C1: check stage 5, role stage 6).
  - `state.tcEntryPlaced.stage` của người học cũ (đã lưu 0–3) sẽ lệch 1 chặng nếu không migration —
    **cần migration 1 lần**: `stage → stage + 1` cho mọi `tcEntryPlaced` đã lưu, hoặc cho xếp lại
    (ghi rõ trong thông báo bản; quyết cách làm thuộc về integrator/parent, không tự ý chọn).
- `tcStepStage`, `tcNextStep`, cổng 80%, `tcStagePct` đều động theo mảng → không sửa.

### 4.3. Bước 3 — Thêm nhánh mock trong `index.html`

- `tcStepMeta` (`:37000`, sau dòng `if (id === "m750") …`):
  thêm `if (id === "m200") return { kind: "mock", title: "Thi thử TOEIC chặng 200 — 60 câu", ref: 200 };`
  và `if (id === "m960") return { kind: "mock", title: "Thi thử TOEIC chặng 960 — đủ 200 câu", ref: 960 };`.
- `tcMockSpec` (`:38300`, trước `return { step: "m0", … }` mặc định):
  - Nhánh `m200`: 60 câu — Nghe 30 (P1: 2, P2: 8, P3: 12, P4: 8) + Đọc 30 (P5: 6, P6: 8, P7: 16),
    36 phút tham khảo, `L: TC_MOCK200_L, R: TC_MOCK200_R`, `milestone: "tc-mock-a1"`.
    Intro ghi rõ: bài tự soạn rút gọn theo đúng dạng đề thi thật của ETS, KHÔNG phải đề thi thật;
    Part 1 dùng mô tả tranh bằng lời; điểm chỉ là ước lượng tham khảo (trần 950 có chủ ý vì <200 câu).
  - Nhánh `m960`: đủ 200 câu — Nghe 100 + Đọc 100, đúng tỉ lệ ETS, 120 phút,
    `L: TC_MOCK_L, R: TC_MOCK_R`, `milestone: "tc-mock-960"`, title “Thi thử TOEIC chặng 960 — đủ 200 câu”.
    **Lưu ý:** milestone `"tc-mock-200"` đã có chủ (là bài đủ 200 câu của m0, `:38304`) — **không dùng lại**
    cho mock A1; dùng `"tc-mock-a1"` và `"tc-mock-960"` mới.
- Mục “Thi thử TOEIC theo chặng” (`:38712`): thêm nút `tcStepBtnHTML("m200")` (đầu) và
  `tcStepBtnHTML("m960")` (cuối); sửa câu “Chặng 450/600/750: 120 câu…” thành
  “Chặng 200: 60 câu, 36 phút. Chặng 450/600/750: 120 câu, 72 phút. Chặng 900/960: đủ 200 câu, 120 phút.”
- Nhãn milestone (`:12612` và `:39036`): thêm `"tc-mock-a1": "chặng 200"` và `"tc-mock-960": "chặng 960"`.

### 4.4. Bước 4 — Entry test 12 → 16 câu (`index.html`)

- `TC_ENTRY_QS` (`:35285`): nối thêm 4 câu trong `TC_ENTRY_QS_ADD` (2 câu dễ lên đầu logic phân biệt A1,
  2 câu khó — vị trí cụ thể trong mảng do integrator chọn, miễn là đủ 16 câu; lưu ý khối xoay đáp án
  v204 `:35373` tự áp cho câu mới).
- `tcEntryStageFor` (`:35376`) — thay bằng:
  `>=15 → 5 (chặng 960); >=13 → 4 (chặng 900); >=10 → 3 (chặng 750); >=7 → 2 (chặng 600); >=4 → 1 (chặng 450); còn lại → 0 (chặng 200).`
  (Giữ nguyên ngưỡng cũ cho 4 chặng giữa; ngưỡng mới 13–14 cho 900 và 15–16 cho 960 dựa trên 2 câu khó mới.)
- Sửa chuỗi cứng: kết quả (`:35470`) thành “(Đúng X/16: 0–3 → Chặng 200, 4–6 → Chặng 450, 7–9 → Chặng 600,
  10–12 → Chặng 750, 13–14 → Chặng 900, 15–16 → Chặng 960.)”; tiêu đề (`:35475`) thành
  “16 câu — xếp chặng 200–960.”; trang chủ “Bỏ qua thì học từ Chặng 450.” → “Bỏ qua thì học từ Chặng 200.”.

### 4.5. Bước 5 — Các chuỗi “4 chặng / 450–900” còn lại (`index.html`)

| Dòng | Cũ | Mới |
|---|---|---|
| `:6212` | `hint: "Nghe–Đọc 450–900+"` | `"Nghe–Đọc 200–990"` |
| `:12446`, `:12452` | `"4 chặng"` / `roadLabel: "4 chặng"` | `"6 chặng"` |
| `:32408`, `:32440` | `từ 450 tới 900+` | `từ 200 tới 990` |
| `:38422` | `Lộ trình TOEIC Nghe–Đọc, từ 450 tới 900+` | `từ 200 tới 990` |
| `:38559` (comment), `:38602`–`:38617` | `TOEIC 4 chặng…`, `4 chặng theo mục tiêu điểm 450 – 900`, `Lộ trình TOEIC · 4 chặng` | `6 chặng`, `6 chặng theo mục tiêu điểm 200 – 960`, `Lộ trình TOEIC · 6 chặng` |
| `:18327` (comment) | `tcEntryStageFor (0-3->0, …)` | Cập nhật theo mapping mới §4.4 |

### 4.6. Bước 6 — Kiểm sau khi áp (bắt buộc trước khi coi là xong)

1. Nạp `content-new.js` + `index.html` bằng jsdom/node: `TC_STAGES.length === 6`, tổng bước 808 + 124 = **932**;
   mọi `steps[]` đều resolve qua `tcStepMeta` (không `null`); `tcEntryStageFor` đúng 6 ngưỡng;
   `tcMockSpec("m200")` trả 30+30 câu, `tcMockSpec("m960")` trả 100+100 câu.
2. Chạy lại full suite + kiểm sau bump cache (theo QT-11: bump `CACHE_VERSION` trong `sw.js` + sửa assert
   cache trong probe — cache mới do integrator đặt theo số bản).
3. Pin đếm: số chặng TOEIC 4→6, tổng bước 808→932, `TC_VOCAB` 381→405 bộ, `TC_LISTEN` 160→192,
   `TC_READ` 130→158, `TC_CHECK` 4→6 — các test pin đếm cũ sẽ đỏ cho tới khi cập nhật theo số mới
   (liệt kê cho pin agent, không tự sửa test ở đây).

---

## §5. CHƯA ĐỦ THEO CHUẨN CHẶNG — GHI RÕ, KHÔNG TRÌNH BÀY NHƯ ĐÃ ĐỦ

### 5.1. Số bước lõi 62/chặng so với chuẩn 143–304

Mỗi chặng mới chỉ có **62 bước** (đủ 10 loại bước, đủ vòng học âm → từ → câu → nghe/đọc/nói/viết →
kiểm tra → thi thử), bằng **43%** chặng nhỏ nhất hiện có (900: 143 bước) và **20%** chặng lớn nhất
(450: 304 bước). Khoảng cách chủ yếu ở:

| Hạng mục | Lõi đã soạn/chặng | Chuẩn chặng hiện có | Còn thiếu để đạt chuẩn tối thiểu (chặng 900) |
|---|---|---|---|
| Bộ từ vựng | 12 bộ (120–128 thẻ) | 44–199 bộ | +32 bộ (~450 thẻ) |
| Bài Nghe | 16 bài (32 câu hỏi) | 40 bài | +24 bài (10/Part: P1 +6, P2 +6, P3 +6, P4 +6) |
| Bài Đọc | 14 bài (41 câu hỏi) | 31–34 bài | +17–20 bài (P5 +11, P6 +6, P7 +5, trong đó đa văn bản thêm để đạt ~46% như đề thật) |
| Ngữ pháp | 6 mục | 3–19 mục | A1: đủ 6 điểm nền cốt lõi (chưa có: thì quá khứ đơn sâu, so sánh, câu bị động đơn giản); C1: đủ 6 điểm nâng cao (chưa có: mệnh đề nhượng bộ, câu tường thuật, liên từ nâng cao) |
| Viết | 3 bài | 6–8 bài | +3–5 bài (A1: thêm Q6–7 email hỏi thông tin; C1: thêm Q8 thứ hai + Q6–7 email xin lỗi khách) |
| Nhập vai | 4 vai | 9 vai | +5 vai |
| Phát âm | 2 bài | 2–5 bài | Đủ tối thiểu (A1: 2 bài ôn âm; C1: 2 bài ngữ điệu) — mở rộng sau nếu cần |
| Kiểm tra cuối chặng | 10 câu | hiển thị 30 câu | xem §5.2 |
| Thi thử | A1: 60 câu; C1: đủ 200 câu | 120 câu / 200 câu | A1: +60 câu để đạt chuẩn rút gọn 120 câu; C1: ngân hàng riêng (xem §5.3) |

**Kết luận:** 2 chặng mới ở mức **lõi đầy đủ loại hình, chưa đủ số lượng theo chuẩn chặng**.
Cần đợt bổ sung A4-b (mở rộng từ vựng/nghe/đọc/viết/nhập vai theo bảng trên) trước khi gọi là “đủ theo chuẩn chặng”.
Không trình bày 62 bước như đã ngang 143–304 bước.

### 5.2. Kiểm tra cuối chặng hiển thị 10 câu, các chặng cũ hiển thị 30 câu

`TC_CHECK_ALL = TC_CHECK (10 câu) + TC_CHECK_EXTRA (20 câu)` nên bước kiểm tra các chặng cũ hiển thị
**30 câu**. File này chỉ soạn `TC_CHECK` (10 câu/chặng, đúng yêu cầu brief) — **chưa soạn
`TC_CHECK_EXTRA` cho chặng 200/960 (20 câu × 2 chặng)**. Tới khi có EXTRA, bước kiểm tra 2 chặng mới
hiển thị 10 câu (vẫn đúng chức năng, vẫn đủ 10 câu theo brief) nhưng ngắn hơn các chặng cũ.

### 5.3. Thi thử C1 dùng chung ngân hàng với chặng 900

`m960` dùng chung `TC_MOCK_L/R` (đủ 200 câu) với `m0` — thang điểm tới 990 và format đủ 200 câu đều đúng,
nhưng người học làm xong chặng 900 rồi làm lại chặng 960 sẽ gặp **đúng 200 câu cũ**. Ngân hàng thi thử
riêng cho C1 (200 câu mới, độ khó C1) chưa soạn — để đợt sau. Tương tự, thi thử A1 mới có 60 câu
(thay vì 120 câu như các chặng rút gọn khác) — đủ dùng cho người mới bắt đầu, nhưng chưa ngang chuẩn.

### 5.4. Từ vựng A1 trùng lặp xoắn ốc với kho hiện có

Khoảng 30 headword A1 rất cơ bản (`meeting`, `email`, `phone`, `call`, `office`, `report`…) đã có thẻ
ở kho hiện có (ở cấp cao hơn, giải thích khác). Các thẻ A1 mới dạy lại ở độ sâu A1 (nghĩa đơn giản,
ví dụ ngắn, lỗi thường gặp của người mới) — đây là **ôn xoắn ốc khác cấp**, theo đúng quy tắc xoắn ốc
đã duyệt (QĐ-0612-25: trùng khác bộ/cấp được giữ cả hai). Nếu lint dedup báo trùng, giữ cả hai và ghi
chú “xoắn ốc A1”, không xóa thẻ nào.

### 5.5. Chưa kiểm được / ngoài phạm vi A4

- **Không sửa trong A4:** 5 lỗi S1 TOEIC (script Part 2 đọc đáp án; Part 1 chỉ 1 mô tả; thi thử
  P3/P4/P7 hỏi bằng tiếng Việt; phát âm dạy 44 âm Anh dưới nhãn “43 âm Mỹ”; giọng mẫu en-GB) —
  thuộc Đợt B / nhóm khác. Câu hỏi luyện Nghe/Đọc trong file này vẫn viết bằng tiếng Việt như ngân hàng
  luyện hiện có (đúng quy ước ngân hàng luyện; riêng thi thử thì Đợt B sẽ chuyển sang tiếng Anh).
- **Nhãn `cefr` cũ của chặng 750/900** cao hơn ETS một cấp (xem §1.1) — ghi sổ Đợt B, không sửa ở đây.
- IPA: 4 thẻ có chuỗi /aɪə/ qua ranh giới âm tiết (`compliance`, `liability`, `supplier`, `loyalty`)
  và 1 thẻ /uə/ (`influencer`) — đây là **IPA Mỹ đúng** (âm /aɪ/ hoặc /u/ + /ə/ qua âm tiết,
  như “client” /ˈklaɪənt/ mà AUDIT_TOEIC.md §1b-note đã xác nhận là dương tính giả), không phải
  ký hiệu Anh /ɪə/ hay /ʊə/. Không có ký hiệu /əʊ/, /ɒ/ trong file.
- Nội dung video cho 2 chặng mới: không thuộc phạm vi A4 (video làm sau khi đủ/đúng, theo lệnh Linh 12:48 19/12).
- Chưa kiểm trên trình duyệt/máy thật (QT-29) — chỉ kiểm bằng hàm thật qua node/jsdom như vòng soát.

---

## §6. KIỂM CHỨNG ĐÃ CHẠY (trước khi giao)

Script kiểm `/tmp/a4_validate.js` (node + vm, nạp `content.js` + `content-new.js` v307 + file patch):

- File patch nạp được, không lỗi cú pháp. **0 FAIL.**
- Đếm thật: từ vựng A1 12 bộ / **128 thẻ**, C1 12 bộ / 120 thẻ (tổng 248 thẻ); ngữ pháp 6+6;
  Nghe 32 bài (P1/P2/P3/P4 = 8/8/8/8), 64 câu hỏi; Đọc 28 bài (P5/P6/P7 = 10/8/10), 82 câu hỏi,
  P7 đa văn bản 4 bài; Nói 6; Viết 6; Phát âm 4; Nhập vai 8; Kiểm tra 10+10; Entry bổ sung 4;
  Mock A1 30+30 (P1/P2/P3/P4 = 2/8/12/8; P5/P6/P7 = 6/8/16); chặng 62+62 bước, không trùng bước trong chặng.
- Toàn vẹn quiz: mọi `a` nằm trong phạm vi lựa chọn, không lựa chọn trùng, không `q`/`why` rỗng
  (ngữ pháp 72 câu, nghe 64, đọc 82, kiểm tra 20, entry 4, mock 60 — tổng **302 câu hỏi** + 248 thẻ từ).
- Chỉ số mới nối tiếp đúng kho cũ (v381, g40, l160, r130, s12, w28, p13, o36, c4).
- IPA: 0 ký hiệu /əʊ/, /ɒ/; 4 trường hợp /aɪə/ + 1 /uə/ qua âm tiết đã xác nhận là IPA Mỹ đúng (xem §5.5).
- Hàm thật: `cefrOfToeic(200)=A1`, `(960)=C1`, `(450)=A2`, `(750)=B1`, `(900)=B2`;
  `tcEst(30,30,30,30)=950` (trần bài rút gọn), `(100,100,100,100)=990`, `(0,0,30,30)=10`;
  `cefrOfToeicSpeaking(50)=A1`, `(180)=C1`; `cefrOfToeicWriting(30)=A1`, `(180)=C1`.
- Chuỗi cấm: `grep -c` = **0** trong file dữ liệu.
