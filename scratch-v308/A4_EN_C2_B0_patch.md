# A4 — Patch note: Bài kỹ năng EN C2 (Band 8,5) + Band 0 (Pre-A1) — v308, Đợt A

- **Nguồn yêu cầu:** `AUDIT_DU_DUNG_v307.md` §10.4 + `AUDIT_IELTS.md` §2/§3.1/S2-7.
- **File dữ liệu:** [`A4_EN_C2_B0_data.js`](sandbox://workspace/ielts-rebuild/scratch-v308/A4_EN_C2_B0_data.js) (369 dòng).
- **Nguyên tắc:** CHỈ thêm dữ liệu + sửa chuỗi mô tả; KHÔNG sửa cây nháp trực tiếp ở đây.
  Người áp dụng (integrator/coordinator) làm theo đúng thứ tự §A → §B → §C, rồi chạy
  kiểm chứng §D. Mọi số dòng dưới đây đo trên `content-new.js` nháp ngày 19/12/2026
  (217.163 dòng, `content.js` + `content-new.js` load trước).

---

## §A. Bài kỹ năng C2 — chèn 5 khối dữ liệu vào cuối `content-new.js`

**File đích:** `~/workspace/ielts-rebuild/content-new.js`
**Vị trí chèn:** cuối file, sau dòng cuối cùng (dòng 217.163, kết thúc bằng `})();`).
**Nội dung chèn:** toàn bộ 5 khối `push.apply` trong `A4_EN_C2_B0_data.js`,
theo đúng thứ tự trong file: (1) `CONTENT.listening` — 10 bài Nghe ngắn C2;
(2) `CONTENT.listeningPlus` — 10 bài Nghe dài C2; (3) `CONTENT.reading` — 10 bài
Đọc C2; (4) `CONTENT.writing` — 10 bài Viết C2; (5) `CONTENT.speaking` — 10 bài
Nói C2. Giữ nguyên cả khối IIFE bao ngoài + comment đầu file (ghi rõ nguồn, giọng Mỹ,
và ghi chú Band 0 ở cuối file).
**Vì sao chèn ở cuối file:** các khối `push.apply` tương tự đã có sẵn trong file
(vd `CONTENT.listeningPlus.push.apply` ở dòng 1408, `CONTENT.listening` ở dòng
103874, `CONTENT.reading` ở dòng 106872, `CONTENT.speaking` ở dòng 106947,
`CONTENT.writing` ở dòng 107053) — chèn thêm ở cuối file không đổi thứ tự các
mục cũ, không đổi chỉ số cũ (mọi `doneKey` đều gắn theo chỉ số cũ: `listen:i`,
`listenLong:i`, `read:i`, `write:i`, `speak:i`).

**Không cần sửa thêm:** `rbBuildChSteps` (dòng 826) tự nhận bài mới theo trường
`band`/`level` — đã kiểm bằng runtime thật (xem §D): chặng Band 8,5 từ 110 bước
lên 160 bước, đủ 4 kỹ năng. `RB_CHAPTER_MAP` (dòng 703) và `RB_CAN_ROADMAP`
không cần sửa (xem §C).

### Nội dung từng khối (đã kiểm — xem §D)

| Kho | Số bài mới | Ghi chú cấu trúc |
|---|---|---|
| Nghe ngắn (`listening`) | 10, `section: "Section 4"`, `band: "Band 8,5"` | 7 câu đơn 34–44 từ + 3 đoạn ngắn 130–161 từ, khớp phân bố Band 7,5+ (câu ngắn 20–28 từ, đoạn dài ~142–148 từ) |
| Nghe dài (`listeningPlus`) | 10, `band: "Band 8,5"` | 5 bài giảng Section 4 (250–260 từ) + 5 thảo luận Section 3 (251–283 từ), mỗi bài 5 câu hỏi (MC / COMP / SA / MATCH), đủ `why` + `whyOrig` + `whyU7: true` |
| Đọc (`reading`) | 10, `level: "Band 8,5"` | Mỗi bài 703–803 từ (chuẩn task: 700–900 từ), 5 câu hỏi, đủ loại Academic: MC / TFNG / YNNG / MH / MINFO / SC / MSEND / COMP / SAQ; có `translation` đầy đủ + 5 `phrases` |
| Viết (`writing`) | 10, `band: "Band 8,5"` | Task 1 ×5 (Biểu đồ đường, Biểu đồ cột, Biểu đồ tròn, Quy trình, Bản đồ — đúng thứ tự `rbWriteRank`); Task 2 ×5 (Ý kiến, Thảo luận hai chiều, Câu hỏi hai phần, Ưu và nhược điểm, Nguyên nhân và giải pháp). Bài mẫu DU DAI theo chuẩn thi thật: Task 1: 233–266 từ (≥150), Task 2: 399–425 từ (≥250); `analysis` ghi rõ số từ thật |
| Nói (`speaking`) | 10, `band: "Band 8,5"` | Part 1 ×3, Part 2 ×3, Part 3 ×4; mỗi bài 5–6 dòng thoại (`lines`) + 3 câu `quiz`. **Part 2 có thêm trường mới `time`: `"1 phút chuẩn bị + nói 1–2 phút (thời gian thi thật của Speaking Part 2)"`** và nhắc lại trong dòng Cue card (vi) — xem lưu ý cuối §A |

**Lưu ý trường `time` mới ở Part 2:** renderer hiện tại chưa đọc trường `time`
(không có trường tương tự trong kho cũ — đã kiểm: không bài `speaking` nào có
`time`/`note`/`timing`). Thêm trường mới là an toàn (JS bỏ qua trường lạ), và
người học vẫn thấy thời gian thi vì đã ghi trong dòng Cue card (vi). Coordinator
quyết ở đợt sau: hoặc để nguyên (dữ liệu chờ renderer), hoặc nối renderer hiển
thị `time` — không chặn v308.

**Tác dụng phụ tốt (tự động, không cần sửa thêm):** `chapterTestQuestions(band)`
gom câu hỏi từ kho của chính band đó — trước đây chặng 8,5 không có bài Đọc/Nghe
dài nên kiểm tra cuối chương 8,5 thiếu nguồn câu hỏi; sau khi chèn, kiểm tra cuối
chương 8,5 có đủ nguồn Đọc + Nghe dài. **Verifier kiểm lại điểm này khi chạy.**

---

## §B. Band 0 — KHÔNG soạn bài mới; đưa bài sẵn có vào lộ trình

### B.1. Phát hiện quan trọng (đo trực tiếp từ runtime, 19/12/2026)

Brief giao việc nói Band 0 "không có bài Nghe/Nói/Đọc riêng" — **điều này CHỈ ĐÚNG
ở lộ trình, SAI ở kho dữ liệu.** Đếm thật từ `CONTENT` đã load:

| Kho | Số bài `band`/`level` = `"Band 0"` |
|---|---|
| Nghe ngắn (`listening`) | 10 |
| Nghe dài (`listeningPlus`) | 10 |
| Đọc (`reading`, `level`) | 10 |
| Nói (`speaking`) | 10 |
| Viết (`writing`) | 10 |
| Luyện viết (`writingDrills`) | 4 |
| Nhập vai (`roleplay`) | 2 |
| Ngữ pháp (`grammar`, `level`) | 2 |

Chủ đề phủ đúng CEFR Pre-A1: chào hỏi buổi sáng/chiều, giới thiệu tên, tạm biệt,
đếm 1–10, thứ trong tuần, gia đình, trường học, đồ vật, mua bút/trái cây, đi chợ,
đi học. Bài Viết Band 0: 5 bài "Chép câu mẫu" + 5 bài "Điền câu mẫu" — **đủ dạng
cơ bản, KHÔNG bổ sung Viết** (ghi rõ theo brief).
→ **Không soạn 30 bài Nghe/Nói/Đọc mới** (soạn thêm sẽ trùng lặp nội dung sẵn có,
trái QT-34 "một thông tin một chỗ"). Việc cần làm là **đưa 40 bài sẵn có vào bước
lộ trình** (hiện chỉ có trong mục Luyện tập).

### B.2. Sửa `rbBuildChSteps` — khối Band 0 (dòng 917–931)

**File đích:** `~/workspace/ielts-rebuild/content-new.js`, dòng 917–931.
**Đoạn neo cũ (giữ nguyên phần comment đầu khối, dòng 917–923):**
```js
  // DOT 16 PHAN 2 (31/10/2026): chuong Band 0 lay 10 buoc Viet (Chep/Dien cau
  // mau) + 1 buoc Tu vung Gia dinh (11 buoc). Dat SAU vong on xen ke de Band 0
  // khong co buoc on xen ke. Cac kho khac cua Band 0 van thuoc Chuong 1
  // (RB_CH1_STEPS, cong 6/7) nen khong dua vao day — tranh doi mau so cong
  // Chuong 1 va cac chuong khac. (v268: sua comment cu "chi lay buoc Viet".)
```
**Thay comment đó bằng:**
```js
  // A4 v308: chuong Band 0 lay them cac bai ky nang SAN CO trong kho (Nghe ngan
  // 10, Nghe dai 10, Doc 10, Noi 10) vao lo trinh — truoc day chi co Viet + Tu
  // vung (11 buoc), 40 bai con lai chi nam o Luyen tap. He qua: mau so cong
  // chuong doi 11 -> 51 buoc (nguong 80% = ceil(0,8*51) = 41 buoc). Tien trinh
  // cu khong mat vi doneKey gan theo bai (listen:/listenLong:/read:/speak:).
  // 7 buoc mo dau Chuong 1 (RB_CH1_STEPS, cong 6/7) giu nguyen, khong doi.
```
**Giữ nguyên dòng 924–927 (10 bước Viết) và dòng 928–931 (comment v267 + splice
Từ vựng Gia đình ở vị trí 1). Chèn thêm NGAY SAU dòng 927** (sau vòng lặp Viết,
trước comment v267), theo đúng mẫu của các chặng khác trong cùng hàm:
```js
  (CONTENT.listening || []).forEach(function (r, i) {
    if (r.band === "Band 0") out["Band 0"].push({ title: r.topic, type: "Nghe ngắn", lesson: { type: "skillListen", idx: i }, doneKey: "listen:" + i });
  });
  (CONTENT.listeningPlus || []).forEach(function (r, i) {
    if (r.band === "Band 0") out["Band 0"].push({ title: r.section + " — " + r.topic, type: "Nghe dài", lesson: { type: "skillListenLong", idx: i }, doneKey: "listenLong:" + i });
  });
  (CONTENT.reading || []).forEach(function (r, i) {
    if (r.level === "Band 0") out["Band 0"].push({ title: r.title, type: "Đọc", lesson: { type: "skillRead", idx: i }, doneKey: "read:" + i });
  });
  (CONTENT.speaking || []).forEach(function (s, i) {
    if (s.band === "Band 0" && s.part !== "Roleplay") out["Band 0"].push({ title: s.topic, type: "Nói", lesson: { type: "skillSpeak", idx: i }, doneKey: "speak:" + i });
  });
```
**Thứ tự bước sau khi sửa:** Từ vựng Gia đình (splice ở vị trí 1) → Viết 10 →
Nghe ngắn 10 → Nghe dài 10 → Đọc 10 → Nói 10 = **51 bước**. (Giữ Viết đầu như
cũ để không xáo thứ tự hiển thị của người học hiện tại; việc đan xen theo thuật
toán v47 không áp cho Band 0 — comment trong hàm ghi rõ "Band 0 giu nguyen".)

**Hệ quả phải biết (ghi rõ để coordinator/Linh quyết khi duyệt):**
- Mẫu số công chương Band 0 đổi 11 → 51 bước; ngưỡng mở kiểm tra cuối chương
  (80% số bước tính công, `rbGateSteps`) đổi từ ceil(0,8×11)=9 bước lên
  ceil(0,8×51)=41 bước. Đây là hệ quả ĐÚNG theo chuẩn các chặng khác (mỗi chặng
  đều tính 80% trên toàn bộ bước), nhưng là thay đổi hành vi với người học đang
  ở Band 0 — cần Linh/coordinator xác nhận khi duyệt v308.
- Tiến trình cũ không mất: `doneKey` gắn theo bài (`write:i`, `listen:i`, …),
  không theo vị trí; 10 bước Viết + 1 bước Từ vựng giữ nguyên vị trí tương đối.
- Không thêm bước "Ôn xen kẽ" cho Band 0 (giữ như cũ — vòng lặp ôn xen kẽ ở
  trên đã chạy trước khi `out["Band 0"]` bị gán lại).

### B.3. Sửa `RB_STAGE_INFO` Band 0 (dòng 112040) — câu `learn` cũ sai số liệu

**Câu cũ** (trong trường `learn`): *"Ngoài 8 bước trong chương này, còn 47 bài
Band 0 khác (Nghe ngắn 10, Đọc 10, Nói 9, Ngữ pháp 2, Luyện viết 4, Nhập vai 2,
Nghe dài 10) nằm ở mục Luyện tập để học tự do, chưa đưa vào lộ trình."*
— câu này đã sai số liệu trước cả v308 (nói "Nói 9" nhưng runtime có 10; nói
"8 bước trong chương" nhưng `rbChSteps("Band 0")` có 11 bước).
**Câu mới:** *"Chương này có 51 bước: Viết 10, Nghe ngắn 10, Nghe dài 10, Đọc 10,
Nói 10, Từ vựng 1. Còn 8 bài Band 0 khác (Ngữ pháp 2, Luyện viết 4, Nhập vai 2)
nằm ở mục Luyện tập để học tự do."*
**Các trường khác của Band 0 không đổi:** `job`, `cefr: "Pre-A1"`, `next`, `std`,
`easyBand`, và `can` trong `RB_CHAPTER_MAP` (dòng ~690: "Đọc đúng 44 âm tiếng
Anh", "Hiểu 20 từ chào hỏi và giới thiệu", "Chào hỏi và giới thiệu tên") — vẫn
đúng, không sửa.

---

## §C. Sửa `RB_STAGE_INFO` Band 8,5 (dòng 112053) + kết luận về `can`

### C.1. Sửa 2 trường trong mục `"Band 8,5"` (dòng 112053)

**Trường `job` — cũ:**
> "Mở rộng từ vựng và ngữ pháp mức C2; chặng này chưa có bài Nghe/Đọc/Nói/Viết mức C2 — các bài kỹ năng C2 đang bổ sung ở bản sau."
**Trường `job` — mới:**
> "Mở rộng từ vựng và ngữ pháp mức C2; luyện đủ 4 kỹ năng mức C2 (Nghe ngắn 10, Nghe dài 10, Đọc 10, Nói 10, Viết 10)."

**Trường `learn` — đoạn cuối cũ:**
> "Đọc/Nghe/Nói/Viết: chặng này chưa có bài kỹ năng mức C2 (chỉ có từ vựng, ngữ pháp, phát âm và luyện viết); các bài kỹ năng C2 đang bổ sung ở bản sau — trong lúc chờ, hãy luyện bằng thi thử đầy đủ và đọc/nghe thêm ở mức C2."
**Đoạn cuối mới:**
> "Đọc/Nghe/Nói/Viết: đủ bài kỹ năng mức C2 — Nghe ngắn 10 (Section 4), Nghe dài 10 (5 bài giảng Section 4 + 5 thảo luận Section 3), Đọc 10 (bài đọc dài 700–900 từ, đủ loại câu hỏi Academic), Nói 10 (Part 1 ×3, Part 2 ×3, Part 3 ×4), Viết 10 (Task 1 ×5 + Task 2 ×5, bài mẫu đủ dài theo chuẩn thi thật)."
Phần còn lại của trường `learn` (ngữ pháp C2, từ vựng 1.863 từ, phát âm) giữ nguyên.
Các trường `stage`, `cefr: "C2"`, `next`, `std`, `easyBand: "Band 7,5+"` giữ nguyên.

### C.2. Kết luận về `can` của chặng 8,5 — ĐÃ ĐÚNG, KHÔNG SỬA

`RB_CHAPTER_MAP` dòng 703, `can` của Band 8,5:
`["Dùng từ C2 chính xác theo ngữ cảnh", "Dùng cấu trúc phức tự nhiên, không gượng",
"Viết đoạn văn có giọng văn phù hợp, nói với ngữ điệu tinh tế"]`.
- Đã kiểm: IIFE `RB_CAN_ROADMAP` (dòng ~112074) chỉ ghi đè `can` cho các chặng có
  trong bảng — bảng này chỉ tới "Band 7,5+", **không có "Band 8,5"**, nên `can`
  trên giữ nguyên như trong `RB_CHAPTER_MAP`.
- Trước v308, câu `can` thứ ba vênh (không có bài dạy Nói/Viết — đúng như S2-7
  nêu). **Sau khi chèn đủ 50 bài kỹ năng (§A), cả ba câu `can` đều có bài dạy
  tương ứng, nên `can` đã đúng — không cần sửa câu chữ.** Chỉ cần sửa `job`/
  `learn` ở §C.1 để hết câu "chưa có bài / đang bổ sung ở bản sau".

---

## §D. Kiểm chứng đã chạy (bằng chứng, không phải lời hứa)

Script kiểm: `/tmp/a4_validate_en.js` (chạy trên máy nháp; load `content.js` +
`content-new.js` thật rồi áp file dữ liệu A4, đếm + kiểm từng trường).
Kết quả cuối (sau 2 vòng sửa — xem dưới): **VALIDATION: ALL PASS**.

| Kiểm tra | Kết quả |
|---|---|
| `node --check A4_EN_C2_B0_data.js` | SYNTAX-OK |
| Số bài thêm vào kho | Nghe ngắn +10 (256→266), Nghe dài +10 (164→174), Đọc +10 (194→204), Viết +10 (159→169), Nói +10 (168→178) |
| `rbChSteps("Band 8,5")` sau khi áp | 160 bước (trước: 110): Từ vựng 92, Ngữ pháp 12, Phát âm 1, Nghe ngắn 10, Nghe dài 10, Đọc 10, Nói 10, Viết 10, Luyện viết 4, Ôn xen kẽ 1 — đủ 4 kỹ năng |
| `rbChSteps("Band 0")` trước khi nối (§B) | 11 bước (Viết 10 + Từ vựng 1) — khớp audit |
| Bài Đọc C2 | 703–803 từ/bài (chuẩn 700–900); 5 câu hỏi/bài; đủ 9 loại câu Academic |
| Bài Viết C2 | Task 1: 233–266 từ (≥150); Task 2: 399–425 từ (≥250); `analysis` ghi đúng số từ thật |
| Nghe dài C2 | 5 câu hỏi/bài; Section 4 ×5 + Section 3 ×5 |
| Nói C2 | Part 1 ×3, Part 2 ×3 (có trường `time` + nhắc trong Cue card), Part 3 ×4; quiz 3 câu/bài |
| Trùng chủ đề với kho cũ | 0 trùng (tiêu đề Đọc, chủ đề Nghe dài, tiêu đề Viết, chủ đề Nói đều khác kho cũ — đã kiểm bằng chuẩn hóa tiêu đề) |
| Chuỗi cấm (QT-09) | Không có trong file dữ liệu (đã kiểm bằng grep) |
| Đáp án | Mọi `a` đều trong khoảng `options`/`o`; mọi COMP/SA/SAQ đều có `answer`; mọi câu hỏi đều có `why` + `whyOrig` + `whyU7: true` |

**Các lỗi validator bắt được và đã sửa trong file dữ liệu (2 vòng):**
1. Vòng 1: 10 bài Đọc chỉ 553–649 từ (<700) → thêm đoạn F (~130–170 từ, cả bản
   tiếng Anh lẫn bản dịch tiếng Việt) cho mỗi bài; nay 703–803 từ.
2. Vòng 1: chính tả GB lọt vào nội dung mới ("petrol" ×2, "theatre"/"theatres")
   → đã đổi sang Mỹ ("gas station", "gas stations", "theater"/"theaters"); quét
   lại toàn file mới bằng danh sách GB (behaviour/favour/organise/centre/colour/
   learnt/whilst/…) — sạch.
3. Vòng 1: `analysis` của 10 bài Viết ghi số từ ước lượng (232/238/227/212/213/
   312/318/324/330/328) — sai so với số từ thật → đã sửa thành số đo thật
   (243/257/252/233/266/399/402/400/406/425).
4. Vòng 1: 3 bài Nghe ngắn dài chỉ 101–124 từ (kho cũ ~142–148 từ) → thêm 1 câu
   mỗi bài; nay 130–161 từ.
5. Vòng 2: 2 bài Đọc còn 696/698 từ (<700) → thêm 1 câu mỗi bài; nay 703/737 từ.
   (Trong vòng 1, script chèn đoạn F dùng xuống dòng thật trong chuỗi JS gây lỗi
   cú pháp — đã sửa thành escape `\n`, `node --check` PASS sau đó.)

---

## Ghi chú vênh GB / Mỹ (để coordinator xử lý ở đợt sau — KHÔNG sửa trong đợt này)

- **Nội dung MỚI trong file này: General American toàn bộ** (quyết Linh 13:28
  19/12): chính tả Mỹ (organize, center, behavior…), IPA Mỹ (/ɹ/, /oʊ/, /ɑ/,
  schedule /ˈskedʒuːl/ — dùng trong bài Nói Part 1 "Keeping Healthy" và quiz
  liên quan), ví dụ Mỹ (gas station, high school, college, downtown).
- **Kho EN cũ vẫn là en-GB** (đã ghi trong MEMORY/QT: track EN chuẩn en-GB;
  vd thẻ schedule EN là /ˈʃedjuːl/, các bài cũ dùng "behaviour", "favourite",
  "flat", "petrol"…). **Track EN hiện vênh GB (cũ) / Mỹ (mới).** Đợt này KHÔNG
  sửa nội dung GB cũ theo đúng brief. Đề xuất đợt sau (coordinator quyết):
  chọn một giọng chuẩn duy nhất cho track EN (Mỹ, theo quyết 13:28 19/12) rồi
  Mỹ hóa toàn bộ kho cũ theo từng đợt, hoặc ghi nhãn rõ bài nào GB/bài nào Mỹ
  trong giao diện để người học không nhầm.
- Riêng 2 lỗi chính tả GB lọt vào nội dung MỚI đã sửa ngay trong file này (mục §D.2)
  để nội dung mới sạch 100% giọng Mỹ.

## Chỗ chưa xong / cần người khác làm tiếp

1. **Áp patch vào cây nháp + chạy suite + verifier độc lập** — việc của
   integrator/coordinator (agent này chỉ giao file patch, không sửa cây nháp).
2. **Quyết về mẫu số công Band 0 (11 → 51 bước, §B.2)** — cần Linh/coordinator
   xác nhận khi duyệt v308, vì thay đổi ngưỡng mở kiểm tra cuối chương Band 0.
3. **Hiển thị trường `time` của Part 2** (xem §A) — renderer chưa đọc; hoặc để
   nguyên, hoặc nối hiển thị ở đợt sau. Người học vẫn thấy thời gian trong Cue card.
4. **Verifier kiểm lại:** kiểm tra cuối chương Band 8,5 (nay có nguồn Đọc/Nghe
   dài mới), và đọc lại mẫu các bài mới trên giao diện thật (QT-29: trải nghiệm
   thật, không chỉ probe).
5. **Không thuộc phạm vi A4 (đã cố tình không làm):** format GT (A3), thời gian
   Part 2 ở các chặng khác (A4 chỉ làm Part 2 ở chặng 8,5 mới), chặng
   1,0/1,5/8,0/9,0, bảng Đọc Học thuật — các việc này thuộc nhóm khác/Đợt B.
