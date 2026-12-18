# Thiết kế JSON Schema + chia file + mutation manifest (Giai đoạn 0, bước W-B)

Ngày: 17/12/2026. Chỉ thiết kế + viết schema. **Không sửa file web nào** (không động
`index.html`, `content.js`, `content-new.js`, `sw.js`, file test; không bump cache, không đẩy GitHub).

Nguồn số liệu duy nhất: kiểm kê W-A (`../census/CENSUS.md` + `manifest.json` + `split_sizes.json`,
17/12/2026). Số trong bản thiết kế cũ (47 IIFE, 95 trường vid) đã được kiểm kê chứng minh là sai
và **không dùng ở đây**. Mọi con số dưới đây đều đối chiếu được với kiểm kê.

## 0. Tóm tắt deliverable

| File | Nội dung |
|---|---|
| `layout.json` | Hợp đồng chia file (máy đọc được): 17 file CONTENT + 16 file global + luật cứng + provenance + loại trừ |
| `gen_layout.py` | Script sinh `layout.json` từ số liệu kiểm kê (chạy lại được, không nạp file web) |
| `schemas/*.json` | **25 JSON Schema** (Draft 2020-12), xem §2 |
| `validate_schemas.py` | Validator + fixture mẫu đúng/sai cho từng schema (chạy: `python3 validate_schemas.py`) |
| `mutations.json` | Manifest biến đổi runtime có thứ tự: khung M00 + **23 bước** M01–M21 (M02 tách 3 lần gọi) |
| `SCHEMA_LAYOUT.md` | File này: mô tả thiết kế, quyết định bất thường, kết quả kiểm, chỗ chưa quyết |

## 1. Chia file (layout.json)

### 1.1 File CONTENT — 17 file, 2.325 bản ghi, 9,64 MB (JSON gọn, runtime state)

| File | Bộ | Bản ghi | Gọn (MB) | Format đẹp ước tính (MB) |
|---|---|---|---|---|
| `content/typing.json` | typing | 131 | 0,10 | 0,12 |
| `content/vocab-a.json` | vocab set 0–211 | 212 | 1,21 | 1,51 |
| `content/vocab-b.json` | vocab set 212–422 | 211 | 1,73 | **2,16 ⚠** |
| `content/grammar.json` | grammar | 161 | 0,40 | 0,49 |
| `content/reading.json` | reading | 194 | 1,03 | 1,29 |
| `content/listening.json` | listening | 256 | 0,07 | 0,09 |
| `content/speaking.json` | speaking | 168 | 0,47 | 0,59 |
| `content/writing.json` | writing | 159 | 0,37 | 0,46 |
| `content/trial.json` | trial | 16 | 0,01 | 0,01 |
| `content/roleplay.json` | roleplay | 91 | 0,24 | 0,30 |
| `content/listening-plus.json` | listeningPlus | 164 | 0,63 | 0,79 |
| `content/writing-drills.json` | writingDrills | 94 | 0,04 | 0,04 |
| `content/zero-test.json` | zeroTest | 6 | 0,00 | 0,00 |
| `content/zh-vocab-hsk123.json` | zhVocab HSK1+2+3 | 122 | 1,02 | 1,28 |
| `content/zh-vocab-hsk4.json` | zhVocab HSK4 | 108 | **0,60** | 0,75 |
| `content/zh-vocab-hsk56.json` | zhVocab HSK5+6 | 211 | **1,50** | 1,87 |
| `content/reading-mock.json` | readingMock | 21 | 0,23 | 0,29 |

**Cơ sở đo:** byte `JSON.stringify` (không format đẹp) ở trạng thái runtime, lấy từ
`census_runtime3.json` (`jsonSizes`) và `split_sizes.json`. Format đẹp lớn hơn ~15–25%
(theo kiểm kê §7) nên cột cuối = gọn × 1,25. Quy tắc < 2 MB áp cho bản JSON gọn;
2 file có `prettyWarning` (`vocab-b.json`, `globals-tc-vocab.json`) **bắt buộc giữ JSON gọn**,
không format đẹp, trừ khi W-C chia nhỏ thêm.

**Sửa sai số trong kiểm kê §7 (phát hiện khi kiểm lại bằng tính toán):**
bảng §7 ghi zh-vocab-hsk4 = 0,81 MB và hsk56 = 1,29 MB là **sai**. Tính lại từ
`split_sizes.json` (`zhByHsk`, đã kiểm tổng khớp): HSK4 = 601.368 byte = **0,60 MB**
(0,81 là số của HSK5: 811.939 byte); HSK5+6 = 811.939 + 686.413 = 1.498.352 byte =
**1,50 MB**. HSK1+2+3 = 1.021.092 byte = 1,02 MB thì §7 ghi đúng. `layout.json` dùng số
đã sửa này. (Chênh tổng nhỏ còn lại: tổng theo HSK = 3.120.812 byte so với tổng zhVocab
3.121.254 byte, lệch 442 byte; tổng theo band vocab lệch 424 byte — khả năng do cách đo
từng nhóm chưa tính dấu ngoặc/phẩy; W-C đo lại kích thước thật sau khi trích.)

**Chia vocab theo nửa chỉ số (không theo band):** Band 8,5 một mình đã 1,14 MB (92 set),
Band 7,0 là 0,69 MB — chia theo band vẫn phải chia nhỏ thêm; chia theo chỉ số giữ thứ tự
và đơn giản hơn (lý do của kiểm kê §7, giữ nguyên).

### 1.2 Phát hiện quan trọng: chia zhVocab theo HSK LÀM LỆCH THỨ TỰ — bắt buộc `_idx`

Mẫu kiểm kê cho thấy **thứ tự runtime của zhVocab KHÔNG gom theo HSK**: set `_idx` 0 là HSK4
("Logistics 1"), set 1 là HSK5 ("Logistics 2"), set 220 cũng là HSK5. Vì vậy 3 file HSK
không thể nối lại bằng cách xếp chồng — build **bắt buộc sắp lại toàn bộ 441 bộ theo `_idx`**
(`orderKey: "sortByIdx"` trong `layout.json`; 14 file còn lại dùng `orderKey: "concat"`).

**Quy tắc cứng `_idx` (áp cho MỌI bản ghi top-level trong MỌI file CONTENT):**
- `_idx` = chỉ số runtime 0-based của bản ghi trong bộ của nó (khớp chỉ số mà `gramOld:<n>`,
  SRS/doneKey và mọi tham chiếu theo chỉ số đang dùng).
- `_idx` là metadata của build: build **xóa trước khi sinh file JS**, form quản lý **cấm đổi**.
- Build kiểm tra: `_idx` liên tục 0..N-1, không trùng, không sót — lệch là dừng, không tự vá.
- 13/14 bộ không có id ổn định nên `_idx` là định danh duy nhất; chỉ roleplay có thêm `id`
  (`en-role-NN`, chỉ đọc, cấm đổi qua form).

### 1.3 File global — 16 file, 358 global, 16,27 MB (JSON gọn)

| File | Nhóm | Global | Gọn (MB) |
|---|---|---|---|
| `globals/globals-tc-vocab.json` | TC_VOCAB riêng | 1 | 1,75 (pretty 2,19 ⚠) |
| `globals/globals-ielts-vocab-c2.json` | IELTS_VOCAB_EXPAND_C2 riêng | 1 | 1,14 |
| `globals/globals-tc-a.json` | TC (phần 1) | 47 | 1,47 |
| `globals/globals-tc-b.json` | TC (phần 2) | 17 | 1,54 |
| `globals/globals-zh-a.json` | ZH (phần 1) | 32 | 1,38 |
| `globals/globals-zh-b.json` | ZH (phần 2) | 19 | 1,55 |
| `globals/globals-zh-c.json` | ZH (phần 3) | 23 | 1,10 |
| `globals/globals-tp-a.json` | TP (phần 1) | 31 | 1,55 |
| `globals/globals-tp-b.json` | TP (phần 2) | 36 | 1,47 |
| `globals/globals-tp-c.json` | TP (phần 3) | 9 | 0,48 |
| `globals/globals-ielts.json` | IELTS còn lại | 34 | 1,41 |
| `globals/globals-sach86.json` | SACH86_B1/B2 | 2 | 0,45 |
| `globals/globals-rb.json` | RB_* (52 bảng) | 52 | 0,13 |
| `globals/globals-video.json` | VIDEO_* + GRAMMAR_VIDEOS | 4 | 0,10 |
| `globals/globals-write-videos.json` | ZH/TP_WRITE_VIDEOS | 2 | 0,04 |
| `globals/globals-misc.json` | Tiền tố nhỏ + hằng u7n* dạng JSON | 48 | 0,70 |

Cách gom: theo tiền tố, xếp theo tên ABC, mỗi file gọn ≤ 1,55 MB (để bản format đẹp vẫn
< 2 MB); global nào một mình > ngưỡng thì 1 file riêng. Tổng global đo được: 362 global
có kích thước trong kiểm kê; 4 global **không đưa vào JSON** (xem `layout.json`
`excludedFromJson`): 2 hằng RegExp công cụ (`u7nVI_DIACR`, `u7nSTALE_TAIL` — ở lại trong
code build, không phải dữ liệu) và 2 global dẫn xuất lúc nạp (`__TC_OPT4_LIST`,
`__TC_OPT4_STATS` — build tái tạo ở mutation M16). 4 global window khác
(`RB_CLASSROOM_SUPP_OLD_CARDS`, `RB_CLASSROOM_SUPP_SETIDX`, `RB_EXTRA_STEPS`,
`RB_CH_STEPS_CACHE`) tạm loại trừ với dấu `derived?` — W-C phải xác minh là dẫn xuất hay
dữ liệu gốc trước khi đưa vào JSON (xem §5).

**Chống trùng lặp (provenance):** mỗi bản ghi chỉ lưu 1 lần. File CONTENT là nơi lưu
chính cho bản ghi đã hợp nhất vào CONTENT. Global hợp nhất toàn bộ vào CONTENT
(hiện chỉ biết `IELTS_VOCAB_EXPAND_C2` → vocab) thì file của nó chứa **PROJECTION**
(`{"$projectedFrom": {"collection": "vocab", "indexRange": ...}}`) thay cho bản sao dữ liệu;
build sinh lại `var` từ lát cắt CONTENT theo `layout.json` → `provenance`. Phạm vi chỉ số
của C2 hiện là `TBD-W-C` (kiểm kê chỉ xác nhận có nối vào vocab, chưa đo đoạn chỉ số nào).
W-C phải lập **bảng provenance** cho mọi bộ CONTENT: từng đoạn `[firstIdx, lastIdx]` lấy từ
đâu (content.js / tên global / số khối IIFE literal) — bảng này là căn cứ để build sinh lại
`content-new.js` (var nào, thứ tự nào) và để kiểm không sót/không trùng bản ghi.
Trường hợp global chỉ hợp nhất MỘT PHẦN: lưu global canonical trong file global của nó,
đánh dấu các bản ghi CONTENT trùng lặp bằng `_sharedWith`, build assert deep-equal
(phương án dự phòng, chỉ dùng khi W-C gặp trường hợp này).

### 1.4 Phong bì file (envelope)

- File CONTENT: `{"format": "hoctieng-content-split/1", "collection", "file", "indexRange",
  "orderKey", "count", "schema", "records": [...]}` — schema `schemas/content-envelope.json`.
  `count` phải bằng `records.length` và bằng số trong `layout.json`.
- File global: `{"format": "hoctieng-globals-split/1", "file", "group", "globals": {...}}` —
  schema `schemas/globals-envelope.json`.

## 2. JSON Schema (schemas/*.json, 25 file, Draft 2020-12)

| Schema | Kiểm 1 bản ghi / giá trị nào | Nguồn độ phủ |
|---|---|---|
| `common.json` | `$defs` dùng chung: `videoId`, `ipa`, `bandLabel`, `hskLabel`, `phrasePair`, `subtitleLine`, `quizQuestion` | §2–§3 |
| `question.json` | Câu hỏi nghe/đọc (type/q/o-options/a-answer/why) — xem §4.1 | §2, §6.5–6.6 |
| `vocab-set.json` | Bộ từ EN + thẻ từ (band tùy chọn) | §2, §6.3–6.4 |
| `zh-vocab-set.json` | Bộ từ ZH + thẻ (gfl/note tùy chọn) | §2, §6.9 |
| `grammar-set.json` | Bài ngữ pháp + quiz q/o/a/why | §2 |
| `reading-set.json` | Bài đọc (phrases tùy chọn) | §2 |
| `listening-set.json` | Bài nghe script-only — **cấm questions/quiz** | §2, §6.7 |
| `listening-plus-set.json` | Bài nghe dài (translation/phrases tùy chọn) | §2 |
| `reading-mock-set.json` | Bài đọc thi thử (mọi field bắt buộc) | §2 |
| `speaking-set.json` | Bài nói (lines/quiz/chunks/linking/targetSounds) | §2 |
| `writing-set.json` | Bài viết, 2 hình dạng (anyOf) | §2, §6.8 |
| `writing-drills-set.json` | Bài luyện viết (7 field bắt buộc) | §2 |
| `typing-set.json` | Bộ gõ câu (chBand tùy chọn) | §2 |
| `roleplay-set.json` | Kịch bản nhập vai (id `en-role-NN`, 2 dạng turn) | §2 |
| `trial-question.json` | Câu xếp lớp thử (phẳng) | §2 |
| `zero-test-question.json` | Câu kiểm tra 0 (phẳng) | §2 |
| `video-registry.json` | VIDEO_NEW (10 field bắt buộc) + VIDEO_LINES + VIDEO_SAMPLE | §3, manifest |
| `grammar-videos.json` | Map GRAMMAR_VIDEOS (185 khóa + mảng `videos` lồng) | §3, §6.11 |
| `write-videos.json` | ZH_WRITE_VIDEOS (chuỗi trần) + TP_WRITE_VIDEOS (2 dạng giá trị) | §3, §6.10/12 |
| `rb-ph.json` | 1 mục RB_PH1/RB_PH2 (âm vị + video + khẩu hình) | §3, đối chiếu L159 |
| `rb-tables.json` | Envelope lỏng RB_* (chỉ siết RB_PH1/2) | §2/§7 |
| `sach86.json` | Khung SACH86_B1/B2 (chưa đo field) | §7 |
| `global-array.json` | Schema TẠM cho global mảng lớn chưa đo field | §7 |
| `content-envelope.json` | Phong bì file CONTENT | §1.4 |
| `globals-envelope.json` | Phong bì file global (+ projection) | §1.4 |

**Nguyên tắc đặt bắt buộc/tùy chọn:** "bắt buộc" = present N/N ở runtime theo kiểm kê;
"tùy chọn" = present < N (độ phủ ghi trong từng schema). `additionalProperties: false`
ở mọi schema bản ghi đã đo đủ field (kiểm kê quét toàn bộ bản ghi nên danh sách field là
đầy đủ) — bản ghi nào có field lạ là dữ liệu lạ, build phải dừng và báo.

**Ràng buộc giá trị chính:**
- `videoId`: `^[A-Za-z0-9_-]{11}$` — **chỉ áp cho field đã biết là video**. Cấm dùng pattern
  này quét thô toàn cây (4.136 chuỗi 11 ký tự thô, phần lớn là dương tính giả: từ tiếng Anh
  11 chữ như `scholarship`, id bài học như `p3-s2-g-zai`). 1 ID được phép lặp nhiều lần
  (cùng video cho nhiều chữ/âm, cắt đoạn khác nhau — vd `-7RaanNNcJE` ×14) — cấm dedupe.
- `ipa`: `^/.+/$` (bắt đầu/kết thúc bằng `/`).
- `bandLabel`: `^Band (0|[2-8],[05])\+?$` (bao hết giá trị quan sát được: Band 0, Band 2,0 …
  Band 8,5, Band 7,5+; nới hơn enum để không fail oan).
- `roleplay.id`: `^en-role-[0-9]{2}$`, stage 1–13.
- `writing.type`: enum 15 giá trị quan sát được; `writing.track`: enum `A/AG/G/N`.

**Đối chiếu `index.html` (câu hỏi mở §8 của kiểm kê):** đã grep `index.html` ở cây nháp —
app chỉ đọc các field đã có trong kiểm kê §2 (`.title` 679, `.band` 315, `.text` 238,
`.cards` 190, `.why` 189, `.level` 165, `.topic` 154, `.ipa` 106, `.quiz` 88, `.questions`
81, `.lines` 81, `.note` 76, `.options` 66, `.prompt` 54, `.model` 39, `.examples` 34,
`.turns` 30, `.phrases` 25, `.sentences` 20, `.chunks` 15, `.vid` 13, `.given` 5, `.fast` 5).
Không phát hiện field CONTENT nào ngoài danh sách kiểm kê. (Lưu ý: app đọc `.options` nhưng
nhiều câu chỉ có `o` — app phải có bước chuẩn hóa `o` → `options` lúc chạy; schema giữ cả 2
dạng ở JSON nguồn, bước chuẩn hóa đó thuộc về app, không thuộc build tách JSON.)

### Kết quả kiểm validator — 25/25 PASS, 0 FAIL

Chạy `python3 validate_schemas.py` (python `jsonschema` 4.10.3, nhẹ, không nạp file web):
mỗi schema được kiểm (a) là JSON Schema hợp lệ Draft 2020-12, (b) PASS 2–3 mẫu đúng
(lấy giá trị thật từ kiểm kê nếu có), (c) FAIL ít nhất 1 mẫu sai (thiếu field bắt buộc /
sai pattern / sai kiểu). Kết quả: **25/25 PASS** — gồm 10 sub-test đúng/sai cho
`common.json` (videoId/ipa/band/hsk). Chi tiết từng schema xem output của script
(đã chạy 17/12/2026, exit 0). Fixture mẫu nằm trong `validate_schemas.py`; chỉ các giá trị
ghi rõ "thật (kiểm kê)" mới là giá trị thật, còn lại là giá trị giả lập đúng kiểu để test.

W-F 18/12/2026: thêm schema `mutation-table.json` (xem §3.1) → **30/30 PASS**
(chạy 18/12/2026, exit 0; 5 mẫu đúng là 5 file mutation thật, 6 mẫu sai đều FAIL).

## 3. Mutation manifest (mutations.json)

JSON nguồn chỉ chứa **DỮ LIỆU THÔ (pre-mutation)**: `why` = why gốc (= runtime `whyOrig`),
đáp án ở thứ tự thô (chưa xoay), set 24 = 20 từ meta gốc, thẻ chưa được patch `use`/`err`
thì không có field đó, câu TC chỉ có 3 lựa chọn (chưa sinh đáp án thứ 4). Script build phát
lại các bước sau **theo đúng thứ tự** trong bộ nhớ rồi kiểm snapshot runtime khớp kiểm kê
trước khi sinh file JS. Thứ tự = thứ tự dòng trong `content-new.js` = thứ tự nạp.

| Bước | Khối (dòng) | Việc | Dạng |
|---|---|---|---|
| M00 | — (khung) | Thứ tự nạp: content.js trước, content-new.js sau; push quiz ZH phải trước IIFE xoay | khung |
| M01 | #1 (L19–66) | Thay toàn bộ set 24 bằng 20 từ chào hỏi; 20 từ meta cũ dời thành set 422 | dữ liệu (TBD) |
| M02a/b/c | #2 (L1991), #19 (L111770), #29 (L112531) | Viết lại `why` lên khuôn U7, giữ gốc ở `whyOrig`, cờ `whyU7` (reading 974 + listeningPlus 810 câu) | phát lại code |
| M03 | #20 (L111794) | Patch DOT 3 cũ (pinyin GB/T 16159-2012) — tác động TBD | phát lại code |
| M04 | #22 (L112047) | dropVocab đợt 1: 14 lệnh [set, card, từ] | dữ liệu (đủ 14) |
| M05 | #25 (L112321) | Biến đổi reading — tác động TBD | phát lại code |
| M06 | #28 (L112504) | Cắt/ghép vocab (splice) — tác động TBD | phát lại code |
| M07 | #31 (L153774) | Xoay đáp án TOPIK II theo mã nội dung câu | phát lại code |
| M08 | #32 (L153792) | Biến đổi listeningPlus — tác động TBD | phát lại code |
| M09–M11 | #33/#34/#35 | Đan xen bước mới vào chặng (chỉ đổi thứ tự hiển thị, không sửa bản ghi) | phát lại code |
| M12 | #36 (L204079) | Biến đổi giữ tiến trình tcDone/tpDone — TBD có đổi bản ghi không | phát lại code |
| M13 | #39–#50 (L204866–206298) | Vá `use`/`err`/`col` đợt 1 theo [set, thẻ, từ] | dữ liệu (bảng TBD) |
| M14 | #57 (L207350) | **rotList**: xoay đáp án bằng FNV-1a (grammar 420/614, trial 11/16, zeroTest 5/6, readingMock 284 MC…) | phát lại code |
| M15 | #58 (L207469) | Biến đổi vocab — tác động TBD | phát lại code |
| M16 | #66 (L216462) | **TC_OPT4**: sinh đáp án thứ 4 cho 429 mục TC (SAU rotList) + ghi `__TC_OPT4_LIST`/`__TC_OPT4_STATS` | phát lại code |
| M17 | #67 (L217024) | Gán `topic` cho 39 ZH_ROLE | phát lại code |
| M18 | #68 (L217075) | dropVocab đợt 2: 8 lệnh [set, card, từ] | dữ liệu (đủ 8) |
| M19 | #71 (L217132) | Vá `use`/`err` đợt 2 cho 20 từ lớp học (khối cuối file) | dữ liệu (bảng TBD) |
| M20 | nhiều vị trí | Sắp xếp danh sách dẫn xuất (rbSortBlock, t5SortDue90) — **không** sửa bản ghi, chỉ ghi chú | thông tin |
| M21 | nhiều vị trí | Global window lúc nạp (RB_CLASSROOM_SUPP_*, RB_EXTRA_STEPS, __TC_OPT4_*) — dẫn xuất, build tái tạo | thông tin |

**Ràng buộc thứ tự cứng nhất (đổi là sai byte):**
- M16 (TC_OPT4) phải SAU M14 (rotList): đáp án sinh thêm không bị xoay; ngược lại là `a` lệch ở 429 mục.
- M04/M18 (drop) phải TRƯỚC M13/M19 (patch): patch tham chiếu `[set, card]` theo chỉ số sau khi cắt; ngược lại patch rơi sai thẻ hoặc guard khớp từ thất bại.
- M07 (xoay TOPIK II) TRƯỚC M14: nếu M14 cũng xoay các câu này thì kết quả cuối là xoay kép — W-C phải xác định 2 tập câu có giao nhau không.
- Trong mỗi set, các lệnh drop xếp theo chỉ số card **giảm dần** (vd set 79: 10, 9, 8, 6, 0) — xóa từ cao xuống thấp để chỉ số trước không lệch.
- M02 (why-U7) có 3 lần gọi; readingMock **không** thuộc diện (304 câu ở runtime không có `whyOrig`/`whyU7`) — build phải kiểm readingMock giữ nguyên `why` gốc.

**Kiểm snapshot runtime sau khi phát lại** (ghi trong `mutations.json` → `runtimeSnapshotChecks`):
2.325 bản ghi; JSON CONTENT 9.643.582 byte; vocab 423 bộ/8.552 thẻ; zhVocab 441 bộ/9.649 thẻ;
reading 974 + listeningPlus 810 câu đều có `whyOrig` + `whyU7=true`; 22 lệnh drop đều chạy,
0 từ còn sót; trial đổi 11/16, zeroTest đổi 5/6; TC_OPT4 = 429 mục, mỗi câu TC có 4 lựa chọn;
toàn bộ CONTENT JSON-serializable (sâu tối đa 6).

### 3.1 Bảng biến đổi đã tách thành JSON (W-F 18/12/2026)

Các mục "dữ liệu (TBD)" ở bảng trên đã được tách thành 5 file JSON trong `data/mutations/`
(phong bì chung `hoctieng-mutation-table/1`, schema `schemas/mutation-table.json`,
khai trong `layout.json` → `mutationFiles`, tổng 2.768 mục, 888.553 byte):

| File | Kind | Số mục | Nguồn gốc |
|---|---|---|---|
| `mutations/repvocab.json` | repVocab | 79 (#26: 20 + #27: 59; 77 vị trí riêng biệt) + 20 pushOld | Literal `repVocab` trong content-new.js goc (M20/M21) |
| `mutations/rep20.json` | rep20 | 277 | Bảng REP #20 (L111794) |
| `mutations/patch.json` | patch | 2.382 (19 block #39–#55, #69, #71) | Bảng patch use/err/col (M13/M19) |
| `mutations/greet-cards.json` | greetCards | 20 thẻ + SUPP_FIX 7 khóa + topic/theme mới | Khối #1 (L19–66), trích nguyên văn |
| `mutations/tc-mock-l-pre.json` | tcMockLPre | 10 câu | `TC_MOCK_L` gốc pre-`byPart` (L112872); 100 câu post-`byPart` là dữ liệu suy ra do build sinh, không lưu trong `globals-tc-a.json` (bản sao cũ đã xóa 18/12/2026, fix dual-source phương án 3) |

Kiểm sâu bằng `schema/validate_mutations.py` (PASS 0 lỗi, 18/12/2026):
- Guard repVocab **79/79 qua** (oldW khớp thẻ sau khi áp rep20 — xác nhận kết luận W-E:
  79 lệnh đều chạy, không phải no-op); pushOld **20/20** đẩy, 0 bỏ qua.
- Patch áp theo thứ tự: **ADD 5.071 / NOOP 4 / OVERWRITE 0** (khớp đúng số W-C đã đo);
  guard word #69/#71 **27/27 qua**.
- GREET_CARDS + SUPP_FIX trích từ file gốc đối chiếu `tables.json` khớp 100%.

### 3.1b Tách tiếp 9 nhóm còn lại (W-H, v2.1, 18/12/2026)

9 nhóm liệt kê ở cuối §3.1 đã tách xong thành 9 file JSON mới (tổng **452 mục**,
nâng tổng số mutation lên **3.220 mục / 14 file**). Literal trích bằng
`build2/extract-mutations-v21.js` (bracket-match + vm eval thuần) và đối chiếu
canon khớp 100% với literal gốc trong `content-new.js` cây nháp trước khi ghi:

| File | Kind | Số mục | Nguồn gốc |
|---|---|---|---|
| `mutations/maps-21.json` | maps21 | 171 | Map #21: LETTER_WT 4 + LETTER_TY 8, GRAM_REVIEW 43, VOCAB_TOPIC 85, TYPING_CHBAND 13, band viết/vocab/drills 18 |
| `mutations/maps-22.json` | maps22 | 62 | Map #22: RB_CAN_ROADMAP 13 band, RB_PRON_FIX 11 band, TYPING_CHBAND_ROADMAP 30, INF 1, grammarLevel 2, vocabBand 3, writingBand 2 |
| `mutations/zh-grammar-s4.json` | zhGrammarS4 | 5 | NEW s4 (#24): s4-suiran/budan/ruguo/ba/bei, quiz 6/6/6/7/6 câu |
| `mutations/rep-read.json` | repRead | 34 | repRead #25: 34 câu TFNG thay câu hỏi cũ trong CONTENT.reading |
| `mutations/listening-plus-section.json` | lpSection | 9 | FIX #32: 9 cặp (band, topic) đổi section sang "Section 3" |
| `mutations/story-vi-53.json` | storyVi53 | 96 | STORY_VI_53 (#37): 96 bản dịch gắn CONTENT.reading[].translation |
| `mutations/story-vi-55.json` | storyVi55 | 23 | STORY_VI_55 (#38): 23 bản dịch sửa lại, ghi đè 23 bài trùng idx với #37 |
| `mutations/fix-ipa-58.json` | fixIpa58 | 13 | FIX IPA (#58): 13 cặp (w, ipa cũ, ipa mới), guard w + ipa cũ |
| `mutations/zh-role-topics.json` | zhRoleTopics | 39 | Map topic #67: 39 cặp (id, topic) cho ZH_ROLE |

Kiểm sâu mới trong `validate_mutations.py` (§9–16): pham vi chi so theo độ dài
**prefix đã cắt** tại thời điểm áp (#21/#22 chạy trên writing 95, grammar 94,
vocab 131, writingDrills 66; typing không cắt, 131); repRead 34/34 câu hỏi cũ
tìm thấy trong dữ liệu thô; lpSection 9 mục khớp bài Section 1/2; storyVi 55 ⊆ 53
(23 bài chồng lấp, #38 ghi đè #37 đúng thứ tự); fixIpa58 13/13 guard (w, ipa cũ)
khớp thẻ sau repVocab; zhRoleTopics 39/39 id khớp đúng tập ZH_ROLE; canRoadmap
13/14 band chương (thiếu Band 8,5, đúng như gốc); INF chưa có trong dữ liệu thô.

Hai đính chính khi tách (đo trực tiếp, không đoán):
- Slice #25 ghi chú "37 câu TFNG" là **sai** — đếm trực tiếp chỉ có **34 call**
  `repRead(` (file gốc cũng 35 lần xuất hiện gồm 1 định nghĩa hàm + 34 call).
- GRAM_REVIEW #21 có **43 mục** (không phải 44), VOCAB_TOPIC có **85 mục**.

Sau v2.1, **không còn literal/map biến đổi nào nằm trong replay slices của build2**
— mọi biến đổi đều đọc từ `data/mutations/` (14 file, 3.220 mục); các slice
`replay-code/m21/m22/m24/m25/m32/m37/m38/m58/m67.js` chỉ còn là bản tham chiếu
nguyên văn, không chạy lúc build nữa.

Hai phát hiện W-F (đính chính mô tả cũ "mỗi thẻ đúng 6 field"):
- `nw` (repVocab) / `fields` (rep20) KHÔNG phải lúc nào cũng đúng 6 field: 3 mục repVocab
  + 6 mục rep20 có thêm `use`/`err` (vd (101,0)/(101,2) gọi 2 lần qua #26+#27 có cả
  `use`+`err` — chính là lý do 4 mục patch #47 thành NOOP). Schema cho phép `use`/`err` tùy chọn.
- Bảng REP #20 có **1 mục no-op có guard**: `[111,19]` 'banquet' — set 111 thô chỉ có
  19 thẻ (0–18) nên guard `s.cards[r[1]]` thất bại, thẻ không bao giờ xuất hiện.
  Chỉ 276/277 mục áp dụng. Build v2 phải tái hiện đúng guard này (bỏ qua), không tự tạo thẻ.

Các literal/map còn lại CHƯA tách thành dữ liệu: **không còn** — 9 nhóm cuối
(map #21/#22, NEW s4 (#24), repRead (#25), #32, storyVi (#37/#38), FIX IPA (#58),
map topic #67) đã tách xong ở v2.1 (xem §3.1b). Mọi biến đổi trong build2 nay đều
đọc từ `data/mutations/`.

## 4. Xử lý bất thường (§6 kiểm kê) — quyết định từng cái

Mặc định: **GIỮ NGUYÊN** (cửa byte-khớp 100% bắt buộc). Không chuẩn hóa cái nào.

| # | Bất thường | Quyết | Lý do |
|---|---|---|---|
| 1 | 13/14 bộ không có id (chỉ số mảng) | GIỮ NGUYÊN | Không có id để chuẩn hóa. Bù bằng `_idx` bắt buộc + luật "thứ tự mảng = thứ tự runtime" + build assert `_idx` liên tục. |
| 2 | 0 id trùng, 0 field 2 kiểu | — | Không có gì phải xử lý; schema khóa `additionalProperties: false` để giữ nguyên trạng thái này. |
| 3 | vocab set 422 thiếu `band` | GIỮ NGUYÊN | `band` là tùy chọn trong schema (422/423 có). Set 422 là bộ bổ trợ lớp học (`RB_EXTRA_STEPS`), không tự bịa band cho nó. |
| 4 | 2 topic vocab trùng nhau (set 89/181, 128/325) | GIỮ NGUYÊN | Topic chỉ là nhãn, không phải khóa. Schema không đặt `unique` lên topic. |
| 5 | 2 cách viết trường lựa chọn (`o` vs `options`; readingMock có cả 2 trên 284 câu) | GIỮ NGUYÊN | Schema `question.json` cho phép `o`, `options`, hoặc cả 2; nếu có `a` thì bắt buộc có ít nhất 1 trong 2. Chuẩn hóa về 1 dạng sẽ đổi byte file sinh ra (thứ tự key + nội dung mảng sau xoay) mà không chứng minh được là không đổi. |
| 6 | 2 cách ghi đáp án (`a` số vs `answer` chuỗi) | GIỮ NGUYÊN | Schema bắt buộc có đúng 1 trong 2 (`anyOf`); 126 reading + 180 listeningPlus + 20 readingMock câu dùng `answer` (dạng TFNG/YNNG/MATCH) giữ nguyên dạng chuỗi. |
| 7 | listening 256 bản ghi KHÔNG có câu hỏi | GIỮ NGUYÊN | Schema `listening-set.json` cấm field questions/quiz — bản ghi nghe nào có câu hỏi là dữ liệu lạ, build dừng và báo. |
| 8 | writing 2 hình dạng (149 + 10) | GIỮ NGUYÊN | Schema `writing-set.json` dùng `anyOf`: hình A bắt buộc dataDesc/analysis/phrases, hình B bắt buộc sentences. Không gộp hình, không bịa field còn thiếu. |
| 9 | Field tùy chọn phủ từng phần (use/err/gfl/note/tip/model/chBand/phrases/chunks/link…) | GIỮ NGUYÊN | Mọi field phủ < 100% đều là tùy chọn trong schema, kèm độ phủ đếm được trong mô tả. Field vắng mặt ≠ null — JSON nguồn không ghi field đó. |
| 10 | TP_WRITE_VIDEOS 2 dạng giá trị (30 object + 15 chuỗi trần) | GIỮ NGUYÊN | Schema `write-videos.json` cho phép cả 2 dạng (`anyOf`). Chuẩn hóa chuỗi trần thành object sẽ đổi byte file sinh ra. |
| 11 | GRAMMAR_VIDEOS 1 khóa có mảng `videos` lồng (2 id thừa) | GIỮ NGUYÊN | Schema cho phép `videos` optional ở mọi khóa. **Đã xác định ở W-B** (đối chiếu trực tiếp L87182): khóa đó là **`gramOld:18`** (2 video: `hVmkGO_jsjE` + `GzEBihxtshA`) — đóng câu hỏi mở §8 của kiểm kê. |
| 12 | ZH_WRITE_VIDEOS là map chuỗi trần (2.109 khóa) | GIỮ NGUYÊN | Schema `write-videos.json`: giá trị là `videoId` dạng chuỗi. Quét theo field `vid` sẽ bỏ sót toàn bộ — đã ghi rõ trong schema. |

## 5. Chỗ chưa quyết được (ghi rõ, không đoán)

Giao cho W-C/W-D, theo thứ tự ưu tiên:

1. **Bảng patch `use`/`err`/`col` đầy đủ (M13, M19)** — kiểm kê không đếm số mục patch.
   W-C trích toàn bộ từ khối #39–#50 và #71 theo mẫu `{set, card, word, use?, err?, col?}`.
   **Câu hỏi mở quan trọng nhất:** thẻ đã có `use`/`err` ở dữ liệu thô thì patch **ghi đè hay
   bỏ qua** — chưa quyết được từ kiểm kê; đáp án đổi byte file sinh ra nên phải đo từ code,
   không được đoán.
2. **20 thẻ chào hỏi thay set 24 (M01)** — kiểm kê chỉ ghi tên 3 từ. W-C trích nguyên văn
   20 thẻ từ khối #1 (L19–66) vào `mutations.json` → M01 → `dataInJson.replacementCards`.
3. **Tác động các khối biến đổi chưa đo (M03, M05, M06, M08, M12, M15)** — mỗi khối cần:
   đối tượng, trường, số lượng trước/sau. Đặc biệt M12 (khối #36): xác minh có sắp xếp lại
   bản ghi không (nếu có thì mọi chỉ số `[set, card]` ở M13/M18/M19 hiểu theo thứ tự sau M12).
4. **M07 vs M14: tập câu TOPIK II của khối #31 có giao với tập rotList không** — quyết định
   kết quả cuối là xoay đơn hay xoay kép.
5. **Tính lũy thừa của `u7nApplyWhy` (M02a/b/c)** — gọi 3 lần; nếu hàm không lũy thừa thì
   thứ tự 3 lần gọi là bắt buộc (đã ghi đúng thứ tự trong manifest).
6. **Provenance (bảng đoạn chỉ số)** — W-C đo đoạn `[firstIdx, lastIdx]` + nguồn cho mọi bộ
   CONTENT; riêng `IELTS_VOCAB_EXPAND_C2`: đo 92 set nằm ở chỉ số vocab nào, có chịu
   dropVocab/patch không; nếu không hợp nhất toàn bộ thì đổi sang lưu canonical + `_sharedWith`.
7. **Phân biệt dẫn xuất vs dữ liệu gốc:** `RB_CH_STEPS_CACHE`, `RB_CLASSROOM_SUPP_OLD_CARDS`,
   `RB_CLASSROOM_SUPP_SETIDX` (= 422), `RB_EXTRA_STEPS` — chỉ đưa vào JSON sau khi xác minh
   là dữ liệu gốc; nếu là dẫn xuất thì build tái tạo (M21).
8. **Hình dạng field các global lớn chưa đo** — `TC_VOCAB` (381), `ZH_GRAMMAR` (428),
   `ZH_STROKES` (2.115), `TP_VOCAB` (324), `TP_GRAMMAR` (305), các mảng EXPAND, đa số bảng
   `RB_*`, `SACH86_B1/B2`: hiện dùng schema tạm `global-array.json` / `rb-tables.json` /
   `sach86.json` (chỉ khóa khung). W-C phải đo field từng global và thay bằng schema chặt
   trước khi W-D build — **không được dùng schema tạm để kết luận "đã đủ"**.
9. **M17:** giá trị `topic` của 39 ZH_ROLE lấy từ đâu (tên role hay map cứng).
10. **M04/M18:** phân chia 14/8 lệnh drop giữa khối #22/#68 hiện suy ra từ thứ tự danh sách
    kiểm kê — W-C xác minh bằng cách đọc code 2 khối.
11. **24/290 câu reading cũ không khớp sau khi nạp** (câu hỏi mở §8 kiểm kê) — nhiều khả năng
    do chèn bản ghi mới làm lệch chỉ số; W-C đối chiếu lại lúc trích để chắc không có câu nào
    bị thay lặng lẽ. `_idx` trong thiết kế này là công cụ để đối chiếu đó.
12. **Vệ sinh chuỗi global** (ký tự điều khiển/lone surrogate) mới chỉ kiểm cho CONTENT,
    chưa kiểm cho 362 giá trị global — W-C kiểm lúc trích.
13. **5 IIFE lồng trong thân hàm** (L937, L1007, L111975, L111987, L216560) chỉ chạy khi app
    gọi hàm chứa chúng, không chạy lúc nạp — hiệu ứng của chúng không nằm trong snapshot
    runtime này và không thuộc manifest này; W-D ghi chú riêng nếu build cần giữ code đó.
14. **Chênh tổng nhỏ khi đo kích thước theo nhóm** (§1.1: zhVocab lệch 442 byte, vocab lệch
    424 byte) — W-C đo lại kích thước thật sau khi trích, cập nhật `layout.json`.

## 6. Ghi chú tuân thủ

- Chỉ đọc cây nháp; không sửa bất kỳ file web/test nào; không bump cache; không đẩy GitHub.
- RAM lúc làm việc: available ~250 MB — mọi phép đo đều dùng file kiểm kê có sẵn
  (manifest/split_sizes/census_runtime*.json, tổng < 1 MB) và grep theo dòng, **không nạp
  file 22 MB vào bộ nhớ** (chỉ đọc cửa sổ dòng nhỏ quanh `VIDEO_LINES`, `RB_PH1`,
  `GRAMMAR_VIDEOS` để xác minh shape).
- Không viết chuỗi cấm vào bất kỳ code, comment, schema hay báo cáo nào (đã grep kiểm tra
  toàn bộ thư mục `schema/`: không có).
- Số liệu dùng trong thiết kế này là số kiểm kê W-A (71 IIFE top-level + 5 lồng; 60 vùng gap
  14,3 MB; 438 global; 2.325 bản ghi CONTENT; 2.554 trường ID video / 2.466 ID riêng biệt).
  Hai chỗ kiểm kê §7 ghi sai (zh HSK4 0,81 MB, HSK5+6 1,29 MB) đã sửa theo `split_sizes.json`
  (0,60 MB và 1,50 MB) — xem §1.1.
