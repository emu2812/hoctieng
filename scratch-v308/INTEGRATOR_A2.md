# BÀN GIAO INTEGRATOR — Đợt A(2) v308: từ vựng lõi EN + TOPIK

Lead A(2) đã xong. Toàn bộ thẻ nằm trong `~/workspace/ielts-rebuild/scratch-v308/`.
Kiểm tổng bằng `verify_a2_final.js` (cùng thư mục): **PROBLEMS (0)**.

## Tổng số

| Nhóm | Thẻ | File |
|---|---|---|
| EN A1 (Band 2,0) | 580 | a2_en/A2_EN-A1-01.js, A2_EN-A1-02a.js + A2_EN-A1-02b.js |
| EN A2 (Band 3,0) | 885 | a2_en/A2_EN-A2-01.js, A2_EN-A2-02.js, A2_EN-A2-03.js |
| EN B1 (Band 4,0) | 1.681 | a2_en/A2_EN-B1-01.js … A2_EN-B1-06.js |
| EN B2 (Band 5,5) | 2.085 | a2_en/A2_EN-B2-01.js … A2_EN-B2-07.js (B2-06 = a+b) |
| **EN tổng** | **5.231** | 20 file (18 chunk, 2 chunk chia đôi a/b) |
| TP hạng A (chặng 1-2) | 391 | a2_tp/A2_TP-A-01.js, A2_TP-A-02.js |
| TP A-PH (chặng 1-2) | 64 | a2_tp/A2_TP-A-PH-01.js |
| TP Cấp 3 (chặng 4) | 1.139 | a2_tp/A2_TP-L3-01.js, L3-02.js, L3-03a.js + L3-03b.js, L3-04.js |
| TP Cấp 4 (chặng 5) | 1.734 | a2_tp/A2_TP-L4-01.js … A2_TP-L4-06.js |
| **TP tổng** | **3.328** | 14 file (13 chunk, 1 chunk chia đôi a/b) |
| **TOÀN BỘ** | **8.559** | 34 file |

Ghi chú về số: đã soạn 8.563 thẻ, rồi gộp 4 từ trùng khung A/L3 về 1 thẻ ở cấp A
(쇠고기, 씨, 한국어, 짜다 — xem §4). Số từ riêng biệt = 8.559. Không trùng headword
toàn cục (EN 5.231/5.231, TP 3.328/3.328 — đã kiểm bằng máy).

## Cách áp dụng (integrator)

1. **Nối các bộ (set) vào CUỐI mảng** — EN vào `CONTENT.vocab` (content.js),
   TP vào `TP_VOCAB` (content-new.js). **TUYỆT ĐỐI không đánh lại số thứ tự
   các set đã có** (SRS/doneKey; lỗi S0 nếu lệch).
2. **EN:** mỗi set có sẵn `topic, theme, band` (band theo cấp: A1→"Band 2,0",
   A2→"Band 3,0", B1→"Band 4,0", B2→"Band 5,5"). Thẻ đủ 8 trường
   `{ w, ipa, vi, col, ex, exv, use, err }`.
3. **TP:** mỗi set có `topic`; thẻ đủ 8 trường `{ w, r, vi, col, ex, exv, use, err }`.
   Gợi ý chặng: A/A-PH → chặng 1-2; L3 → chặng 4 (Cấp 3); L4 → chặng 5 (Cấp 4).
   Việc nối bước học (steps) do coordinator/integrator quyết theo wiring hiện có.
4. **Bỏ qua thư mục `a2_en/superseded/` và `a2_tp/superseded/`** — file thừa
   (B1-01a/b, L4-06a/b) đã được thay bằng file gốc đầy đủ. Không áp dụng 2 lần.
5. **Tiếp tố (affix):** nằm trong bộ riêng "Tiếp đầu ngữ / tiếp vĩ ngữ thường gặp"
   — L3-01 (9 tiếp tố), L4-01 (4 tiếp vĩ ngữ -간/-자/-질/-째 + phó từ),
   L4-02 (대-), L4-04 (신-). Integrator/coordinator quyết giữ ở vocab hay
   chuyển sang ngữ pháp.
6. **TP-A-PH-01 (64 thẻ):** các từ hạng A trước đây chỉ có trong kho luyện phát âm,
   nay có thẻ SRS đầy đủ — nối như thẻ thường.

## Cờ quan trọng (cần coordinator quyết, KHÔNG tự sửa)

- **IPA Mỹ vs Anh:** thẻ EN mới dùng IPA Mỹ (ɹ mọi chỗ, /ɑ/, /oʊ/, /ɚ/–/ɝ/)
  theo quyết Linh 13:28. 8.552 thẻ EN cũ trên web dùng IPA Anh. Chưa thống nhất
  toàn track — Đợt B quyết có chuyển toàn bộ sang Mỹ hay không. Đừng đổi IPA
  thẻ mới sang Anh.
- **Nguồn thay thế (QT-26):** danh sách TP Cấp 3/4 lấy từ Lexcel Korean word list
  (NIKL 2017 국제 통용 한국어 표준 교육과정, KOGL type 1) vì không tải được
  danh sách 10.635 từ NIKL gốc từ data.go.kr; danh sách EN lấy từ CEFR-J v1.5.
  Ghi rõ nguồn trong ghi chú áp dụng, không trình bày như danh sách chính thức.
- **Danh sách CẦN ĐỐI CHIẾU:** ở cuối mỗi file dữ liệu + tổng hợp trong
  `AGENT_v308_A2_STATUS.md`. Các từ này đã viết bản tốt nhất, chưa chắc 100% —
  verifier đối chiếu trước khi coi là xong. Đặc biệt: nhiều ref_gloss trong
  chunk TP ghi SAI rõ (vd 포함="gunboat", 피하다="to help", 왼발="the right foot")
  — agent đã sửa theo nghĩa đúng, nhưng vẫn nằm trong danh sách cần đối chiếu.
- **Kiểm "ex chứa headword":** EN = 0 lệch literal. TP = 898 lệch literal —
  TOÀN BỘ là dạng chia hợp lệ (động/tính từ -요: 돕다→도와요, 듣다→들어요,
  보다→봐요; 18 tiếp tố/màu: -기, -사, …, 빨강→빨간). Verifier KHÔNG được cờ
  literal `ex.includes(w)` với TP; tiêu chí là dạng -요 tự nhiên.
  Ngoại lệ nhỏ: L3-01 có 53 ví dụ dùng dạng -고/-고 있어요 thay vì -요 để giữ
  gốc từ + 2 thẻ dạng giải thích "X다는 말은…" — vẫn là tiếng Hàn tự nhiên.
- **EN-B1-03:** theme từng bộ là chủ đề riêng (vd "Daily Life & Feelings -
  Đời sống & cảm xúc"), không đồng nhất "English - Tiếng Việt" như các chunk
  khác — giữ nguyên hoặc chuẩn hóa khi áp, không phải lỗi.

## Đã kiểm (lead, bằng máy — xem `verify_a2_final.js`)

- Mỗi chunk: số thẻ = số từ chunk (trừ 4 từ gộp, xem §4), 0 thiếu/thừa/trùng.
- Trùng headword toàn cục: EN 0, TP 0.
- IPA EN: 0 /r/ thường, 0 /ɒ/ / /əʊ/ trong trường ipa (đã sửa ~380 chỗ trong
  quá trình kiểm — các vị trí hay sai: /ɔːr/, /pr/, /-er/ cuối từ).
- RR TP: 0 dạng "thada" đáng ngờ (ㅎ đã hợp bật hơi đúng).
- Đủ 8 trường mọi thẻ. Không có chuỗi cấm (grep toàn cây = 0).

## 4 từ gộp trùng (lead xử lý 14:12 19/12)

쇠고기, 씨, 한국어, 짜다 có mặt ở cả hạng A (file PH-01) và khung L3
(do Lexcel gán cấp 3 cho từ đã có ở cấp A). Đã xóa 4 thẻ khỏi file L3
(L3-02, L3-03a, L3-04), giữ 1 thẻ mỗi từ ở cấp A (chặng 1-2). Đã sửa RR
쇠고기 trong PH-01 ("swoegogi" → "soegogi") và gộp ghi chú hay từ thẻ L3
vào thẻ A (소고기, 한국말, 선생님 씨). Footer 3 file L3 đã sửa số đếm
(299/299/241).
