# PATCH A5 — v308: video thay thế + regionPoolNote render thật

- Nhóm: Đợt A(5) — lead A5, 19/12/2026.
- Phạm vi: (a) thay 1 video chết `1xcTXCHQTgs` (Running Man); (b) thay thế 3 điểm video bị gỡ chưa có video thay thế (tp-w12, tp-w18, 6 video BBC pronAdv); (c) sửa `regionPoolNote` render thật.
- Cách áp: integrator chèn/thay đúng theo neo file:dòng dưới đây. KHÔNG sửa gì khác.
- Tiêu chuẩn: video thay thế minh họa RÕ, ĐỦ, ĐÚNG (Linh 13:31 + 13:33 19/12); ưu tiên dạy bằng tiếng Việt; không khôi phục ID cũ mà không kiểm vì sao bị thay (bài học v307 tc-w11).
- Giới hạn kiểm chứng (ghi rõ): chỉ kiểm được tiêu đề + kênh + mô tả qua oEmbed và tìm kiếm; phần bên trong video không xem trực tiếp được trong subagent này. Phần chữ viết của web phải tự đứng vững (quyết Linh 13:30) — video chỉ là minh họa bổ sung.

## Tóm tắt kết quả

| Điểm | ID cũ | ID mới | Trạng thái |
|---|---|---|---|
| Running Man (index.html:41016) | `1xcTXCHQTgs` (chết, oEmbed 404) | `pMp6dAlTXT0` | ✅ thay, có cờ ngôn ngữ (xem §1) |
| tp-w12 (VIDEO_NEW, thêm mới) | `C5BqcnGyIKo` (đã gỡ; còn sống nhưng là 12 đề thật — KHÔNG khôi phục) | `UmTDH5XXTXE` | ✅ thay |
| tp-w18 (VIDEO_NEW, thêm mới) | `vFHlKUeZP5o` (đã gỡ; còn sống nhưng là 8 đề thật Yonsei — KHÔNG khôi phục) | `CBpO0JSrq34` | ✅ thay |
| pronAdv:wouldYou (GRAMMAR_VIDEOS, thêm mới) | BBC đã gỡ | `5ggehofeWcI` (đoạn 683–810) | ✅ thay (clip Việt) |
| pronAdv:been (GRAMMAR_VIDEOS, thêm mới) | BBC đã gỡ | `li5BZ9wRFjU` (đoạn 347–464) | ✅ thay (clip Việt, đoạn chung — xem §4.2) |
| pronAdv:assimNP | BBC đã gỡ | — | ❌ CHƯA thay (xem §4.3) |
| pronAdv:assimDG | BBC đã gỡ | — | ❌ CHƯA thay (xem §4.3) |
| pronAdv:assimTK | BBC đã gỡ | — | ❌ CHƯA thay (xem §4.3) |
| pronAdv:assimDB | BBC đã gỡ | — | ❌ CHƯA thay (xem §4.3) |
| regionPoolNote | chưa từng được gọi | sửa chữ + gắn lệnh gọi trong `showMap()` | ✅ patch §5 |

---

## §1. Running Man — thay dòng nhúng ở `index.html:41016`

### Neo (dòng cũ, giữ nguyên để đối chiếu)

```
    + '<details class="vrow"><summary><b>Running Man (DANET · 11:30)</b></summary><iframe src="https://www.youtube-nocookie.com/embed/1xcTXCHQTgs?rel=0" loading="lazy" allowfullscreen></iframe></details>'
```

### Dòng mới (thay thế toàn bộ dòng trên)

```
    + '<details class="vrow"><summary><b>Running Man Việt Nam — Tập 1: Cuộc Đi Săn Đầu Tiên (FOREST STUDIO)</b></summary><iframe src="https://www.youtube-nocookie.com/embed/pMp6dAlTXT0?rel=0" loading="lazy" allowfullscreen></iframe></details>'
```

### Bằng chứng video mới còn sống + khớp nội dung

- oEmbed 19/12/2026: HTTP **200**. Tiêu đề: "RUNNING MAN VIETNAM MÙA 3 - CHẠY NGAY ĐI | TẬP 01: Cuộc Đi Săn Đầu Tiên". Kênh: **FOREST STUDIO** (kênh chính thức của nhà sản xuất).
- Cùng thương hiệu Running Man (bản Việt chính thức, mùa 3, tập 1 — 2,4 triệu lượt xem trong 24 giờ đầu theo báo Tiền Phong 06/10/2025). Khối này trong web là "🎬 Video — xem cho vui" (giải trí, không phải bài học) nên video giải trí cùng format là đúng nội dung.

### CỜ — integrator và parent cần biết (không giấu)

1. **Đổi ngôn ngữ:** video cũ là Running Man Hàn Quốc có Vietsub; video mới là Running Man Việt Nam, nói tiếng Việt. Lý do bắt buộc: đã tìm kỹ — mọi clip Running Man Hàn có Vietsub trên YouTube đều đã chết (oEmbed 404, kiểm 19/12): `TmS6S-Sto5I` (clip DANET), `Oh0H-8SbcEQ` (clip DANET), `wN3GBkiRCl4`, `l4NeLDAugzc`, `vcK8L0s4Xkc`, `blIUfFo12yM` (4 tập full re-upload 2016). Mẫu số chung: clip fan/DANET re-upload nội dung SBS bị gỡ dần — thay bằng clip fan khác chỉ là chờ chết tiếp. Kênh chính thức FOREST STUDIO ổn định, không lo bị gỡ.
2. **Đổi độ dài:** video cũ là clip 11:30; video mới là tập full (dài ~1,5–2 giờ). Khối "xem cho vui" không giới hạn độ dài nên chấp nhận được; người học xem bao nhiêu tùy ý.
3. Nếu Linh muốn giữ tiếng Hàn bằng mọi giá thì phương án này KHÔNG đạt — cần quyết khác (vd: bỏ hẳn mục này khỏi khối giải trí, chỉ còn BTS/IU). Patch này chọn phương án có video sống, ổn định.

---

## §2. tp-w12 — thêm mục VIDEO_NEW mới vào `content-new.js`

### Neo chèn: chèn NGAY SAU dòng tp-w11 (dòng 204258)

```
  { key: "tp-w11", track: "tp", kind: "day", id: "zaX-UNYyEXg", title: "TOPIK 2급: 300 từ và 600 ví dụ, nghe–nói", channel: "Vanavita[숲의숨결]", lang: "Phụ đề gồm tiếng Việt", level: "TOPIK 2 · Từ vựng", note: "300 từ TOPIK cấp 2, mỗi từ đọc 3 lần kèm 2 ví dụ; phụ đề có tiếng Việt. Bản dạy bằng tiếng Việt đang được chuẩn bị (video tự quay), chưa có.", verify: "B" },
```

(Khóa `tp-w12` đã bị gỡ sạch khỏi cây — grep `"tp-w12"` = 0 hit ở content-new.js/index.html/content.js ngày 19/12 — nên đây là THÊM MỚI toàn bộ mục, không phải đổi ID.)

### Mục mới (chèn sau neo trên)

```
  { key: "tp-w12", track: "tp", kind: "day", id: "UmTDH5XXTXE", title: "[10 đề TOPIK MASTER] Luyện nghe TOPIK II theo dạng huongiu | DẠNG 10 (câu 29-30)", channel: "huongiu", lang: "Dạy bằng tiếng Việt", level: "TOPIK II · Nghe", note: "Luyện nghe TOPIK II dạng 10 (câu 29–30): đoán nghề của người nói qua lời kể, rồi chọn câu đúng với nội dung nghe được. Luyện theo 10 đề TOPIK MASTER do huongiu tự soạn (đề mô phỏng, không phải đề thi thật).", verify: "B" },
```

### Bằng chứng + lý do

- oEmbed 19/12/2026: HTTP **200**. Tiêu đề: "[10 đề TOPIK MASTER] Luyện nghe TOPIK II theo dạng huongiu | DẠNG 10 (câu 29-30)". Kênh: **huongiu** (cùng kênh với video cũ).
- Cùng dạng 10, câu 29–30, cùng kênh huongiu — nhưng dùng 10 đề MASTER do huongiu tự soạn (mô tả video: "TOPIK II listening practice in the style of huongiu | TYPE 10 (Questions 29-30)", đáp án cho Test 1–10), KHÔNG phải đề thi thật.
- **Vì sao KHÔNG khôi phục ID cũ `C5BqcnGyIKo`:** đã kiểm oEmbed 19/12 — video cũ VẪN CÒN SỐNG (200), tiêu đề "Dạng 10 (câu 29~30) | 20 DẠNG LUYỆN NGHE TOPIK II LISTENING | 12 đề thi TOPIK chính thức", kênh huongiu. Nó bị gỡ khỏi web vì luyện bằng **12 đề thi TOPIK chính thức** (đề thật) — khôi phục lại là lặp đúng lỗi v307 tc-w11. Tuyệt đối không khôi phục.
- CỜ: video mới là **luyện nghe theo dạng** (practice), không phải bài **dạy chiến thuật** dạng 10. Phần chiến thuật dạng 10 bằng chữ viết do nhóm Đợt A(1)/(3) bổ sung (theo quyết Linh 13:30, chữ viết tự đứng vững; video là minh họa bổ sung).

---

## §3. tp-w18 — thêm mục VIDEO_NEW mới vào `content-new.js`

### Neo chèn: chèn NGAY SAU dòng tp-w17b (dòng 204308)

```
    { key: "tp-w17b", track: "tp", kind: "day", id: "hcrK1crGz8E", title: "[TOPIK LISTENING] LUYỆN NGHE TOPIK II YONSEI DẠNG 3 (câu 9~12)", channel: "huongiu", lang: "Dạy bằng tiếng Việt", level: "TOPIK II · Nghe", note: "Luyện nghe TOPIK II dạng 3 (câu 9–12) theo giáo trình Yonsei: chọn hành động tiếp theo của nhân vật. Bài luyện theo giáo trình, không chữa đề thi thật.", verify: "B" },
```

(Khóa `tp-w18` đã bị gỡ sạch khỏi cây — grep `"tp-w18"` = 0 hit ngày 19/12 — nên đây là THÊM MỚI toàn bộ mục, không phải đổi ID.)

### Mục mới (chèn sau neo trên)

```
  { key: "tp-w18", track: "tp", kind: "day", id: "CBpO0JSrq34", title: "Master Topik II Actual Test 1: Câu 17~20", channel: "blog topik", lang: "Dạy bằng tiếng Việt", level: "TOPIK II · Nghe", note: "Luyện nghe TOPIK II dạng 5 (câu 17–20): chọn suy nghĩ trọng tâm của người nam. Nghe theo sách TOPIK MASTER II Actual Test (Darakwon — 10 đề mô phỏng do nhóm KyungHee biên soạn, không phải đề thi thật).", verify: "B" },
```

### Bằng chứng + lý do

- oEmbed 19/12/2026: HTTP **200**. Tiêu đề: "Master Topik II Actual Test 1: Câu 17~20". Kênh: **blog topik** (cùng kênh với video cũ).
- Cùng dạng 5, câu 17–20, cùng kênh — nhưng theo sách **TOPIK MASTER II Actual Test** (bản 3rd) thay vì sách Yonsei.
- **Sách này là đề mô phỏng, không phải đề thật — đã đối chiếu 3 nguồn độc lập:**
  - Lời tựa sách (Scribd): "Ten mock tests which reflect the latest test trends have been included... we created test questions to reflect these changes" (10 đề mô phỏng; nhóm tác giả TỰ SOẠN câu hỏi sau khi phân tích đề cũ đã công bố).
  - Fnac (bản 3rd, Darakwon, 2023): "10 mock tests reflecting the latest question trends and types".
  - koreanbook.de: "10 sets of practice test... ten simulated exams".
  - Tên sách "Actual Test" ở đây nghĩa là "đề thi thử mô phỏng kỳ thi thật" (실전 모의고사), không phải tuyển tập đề thi thật đã công bố.
- **Vì sao KHÔNG khôi phục ID cũ `vFHlKUeZP5o`:** đã kiểm oEmbed 19/12 — video cũ VẪN CÒN SỐNG (200), tiêu đề "Luyện nghe TOPIK II Sách Yonsei | Dạng 5: Câu 17~20 trình độ TOPIK cấp 4,5,6", kênh "blog topik". Nó bị gỡ khỏi web vì sách Yonsei dùng **8 đề TOPIK chính thức** (đề thật) cho dạng 5 — khôi phục lại là lặp đúng lỗi v307 tc-w11. Tuyệt đối không khôi phục.
- Cách xác định đúng video trong playlist: playlist "TOPIK MASTER II ACTUAL TEST 3rd" (`PLAzHeouoFBNNqyubqGHSOA7Xx0hzCTWgw`) có 5 video; đã lấy HTML playlist bằng curl và đối chiếu từng ID bằng oEmbed — `CBpO0JSrq34` = "Câu 17~20" (các ID còn lại: `HaFrPzmLIeI` = Câu 1~3, `hw3ZxVm6pnQ` = Câu 4~8, `4j6zSylTJHo` = Câu 9~12, `_7b4a8DX-MQ` = Câu 13~16). Không đoán thứ tự theo playlist.
- CỜ: như tp-w12, video mới là **luyện nghe theo dạng** (practice), không phải bài **dạy chiến thuật** dạng 5. Phần chiến thuật dạng 5 bằng chữ viết do nhóm Đợt A(1)/(3) bổ sung (quyết Linh 13:30). Trường `lang` theo quy ước của các mục luyện nghe cùng nhóm ("Dạy bằng tiếng Việt"); phần trong video (lời dẫn tiếng Việt hay chỉ audio tiếng Hàn) chưa kiểm được trực tiếp — ghi nhận để verifier độc lập soi lại nếu cần.

---

## §4. 6 video BBC pronAdv — thêm mục GRAMMAR_VIDEOS mới vào `content-new.js`

### Neo chèn: chèn NGAY SAU dòng `"pronAdv:twinningT"` (dòng 87222), TRƯỚC dòng `"zhPractice:xiaoyun01"`

```
  "pronAdv:twinningT": {id: "4hCEHOlcrc0", title: "Pronunciation: The twinning of /t/", channel: "Ms Hoa Giao Tiếp", note: "Dạy bằng tiếng Việt: hai phụ âm giống nhau chỉ phát âm 1 phụ âm, ví dụ /t/+/t/ “Hot tomato [hotomato]”. CỜ: giáo viên không dùng từ “twinning” mà diễn đạt tương đương bằng tiếng Việt; các ví dụ khác trong đoạn không phải /t/+/t/; mốc đầu là khoảng ước lượng theo slide/bản chép lời.", start: 235, end: 270},
```

(Cả 6 khóa đã bị gỡ sạch — grep 6 khóa = 0 hit ngày 19/12 — nên đây là THÊM MỚI, không phải đổi ID. Không cần sửa `index.html`: hàm `videoSlotIf` ở `index.html:20323` trả `""` khi khóa chưa có và tự hiện khung khi khóa đã có trong GRAMMAR_VIDEOS; các lệnh gọi ở `index.html:22186/22188` vẫn còn nguyên.)

### §4.1. `pronAdv:wouldYou` — ✅ thay được (clip Việt)

```
  "pronAdv:wouldYou": {id: "5ggehofeWcI", title: "30 cụm nối âm người Việt hay đọc rời — nói liền mới mượt như người bản xứ", channel: "Tùng Học Tiếng Anh", note: "Dạy bằng tiếng Việt: 6 quy tắc nối âm, trong đó có d+y thành /dʒ/ (nhóm 6: “did you see it”, “nice to meet you”). CỜ: giọng đọc trong video do AI tạo (ghi trong mô tả), nội dung IPA và ví dụ đối chiếu Oxford/Cambridge; đoạn gắn chỉ là nhóm 6 (11:23–13:30), ví dụ chính là “did you” — cùng quy tắc d+y thành /dʒ/ với “would you”; chỉ phát đoạn 683–810 giây.", start: 683, end: 810},
```

- oEmbed 19/12: HTTP **200**. Tiêu đề + kênh "Tùng Học Tiếng Anh" khớp.
- Mô tả video (đọc trực tiếp 19/12) có mục lục chương: "11:23 Nhóm 6 — Cụm giao tiếp nhanh: how are you, nice to meet you, did you see it, can you help me, see you later" → đoạn 683–810 giây. Phần mở đầu mô tả ghi rõ video dạy "t+y thành 'ch', d+y thành 'j'".
- CỜ: ví dụ trong đoạn là "did you" (cùng quy tắc d+y → /dʒ/ với "would you"); giọng đọc AI (ghi trong mô tả video). Phần chữ viết của web dạy riêng "would you" (quyết Linh 13:30).

### §4.2. `pronAdv:been` — ✅ thay được (clip Việt, đoạn chung)

```
  "pronAdv:been": {id: "li5BZ9wRFjU", title: "Phát âm tiếng Anh là gì? (what is English pronunciation?)", channel: "Moon ESL", note: "Dạy bằng tiếng Việt (cô Moon Nguyen, thạc sĩ Ngôn ngữ học Ứng dụng tại Mỹ): đoạn 05:47–07:44 nói về nối âm và giảm âm (dạng yếu) nói chung. CỜ: đoạn gắn là phần giảm âm chung, không phải bài riêng về “been”; phần dạy riêng từ “been” nằm trong ghi chú viết của web. Giọng Mỹ: “been” thường đọc /bɪn/ (như “bin”) cả khi nhấn lẫn không nhấn; dạng mạnh /biːn/ (như “bean”) chủ yếu là giọng Anh hoặc khi nhấn mạnh. Chỉ phát đoạn 347–464 giây.", start: 347, end: 464},
```

- oEmbed 19/12: HTTP **200**. Tiêu đề: "Phát âm tiếng Anh là gì? (what is English pronunciation?)". Kênh: "Moon ESL - Phát âm tiếng Anh" (quy ước tên kênh trong web: "Moon ESL", như các mục Moon ESL khác).
- Mô tả video có mục lục chương: "05:47 Nối âm & Giảm âm" → đoạn 347–464 giây (đến 07:44 "Lợi ích của học phát âm").
- CỜ: đoạn này dạy giảm âm/dạng yếu NÓI CHUNG, không phải bài riêng về "been". Ghi chú viết của web phải dạy riêng "been" (mạnh /biːn/ — yếu /bɪn/; giọng Mỹ hầu như luôn /bɪn/). Đã ghi rõ điểm này trong `note` để người học không nhầm.

### §4.3. `pronAdv:assimNP`, `assimDG`, `assimTK`, `assimDB` — ❌ CHƯA thay được (ghi rõ lý do, không bịa video)

**Kết luận sau khi tìm kỹ (19/12): không có clip Việt nào trên YouTube dạy riêng 4 cặp đồng hóa vị trí này.**

- Đã tìm: "đồng hóa âm" + từng cặp ("good girl"/"goog girl", "good boy"/"goob boy", "ten people"/"tem people", "hot coffee"/"hock coffee"), "DailyC Fed English", Moon ESL/Ms Hoa nối âm, "Phát Âm Hay", "dạng yếu". Kết quả: video dạy đồng hóa bằng tiếng Việt chỉ có trên **Facebook/TikTok** (không nhúng được vào web — GRAMMAR_VIDEOS chỉ nhận ID YouTube), vd: reel "Tám IELTS cùng Cô Huệ" dạy đúng /d/→/b/ ("GOOD MORNING → GOOB MORNING", "GOOD BOY → GOOB BOY") nhưng chỉ có trên Facebook; reel "Tiếng Anh 60 Giây" dạy /d/+/j/ cũng chỉ có trên Facebook. Còn trên YouTube tiếng Việt chỉ có video nối âm chung (vd: Tùng 5ggehofeWcI — không có phần đồng hóa vị trí; Moon ESL — không có video riêng về 4 cặp này).
- Video tiếng Anh trên YouTube có đúng nội dung nhưng **không đạt chuẩn khôi phục**: "Assimilation in English" (`IkzUgTT5byE`, kênh English Pronunciation Roadmap, oEmbed 200) — kênh tự giới thiệu "speak standard British English" (giọng Anh-Anh), mô tả chỉ liệt kê ví dụ /t/,/d/ + /p/,/b/ ("thought provoking → thoughp", "added bonus → addeb"), KHÔNG có /n/+/p/, /d/+/g/, /t/+/k/, không có mục lục chương để cắt đoạn. Khôi phục bằng video này là lặp đúng vấn đề của video BBC đã gỡ (tiếng Anh, giọng Anh) — trái QĐ-0612-23(6) "khôi phục bằng clip Việt" và trái mục tiêu giọng Mỹ (Linh quyết 13:28 19/12). Vì vậy KHÔNG đưa vào patch.
- **Đề xuất (để parent/Linh quyết):** giữ 4 khóa trống trong đợt này (không có mục = không hiện khung video, theo `videoSlotIf`); phần chữ viết tiếng Việt của web dạy đủ 4 quy tắc (theo quyết Linh 13:30 — nội dung bắt buộc phải có chữ viết đầy đủ, video chỉ bổ sung). Khi nào có clip Việt trên YouTube (hoặc web tự quay) thì bổ sung sau. Không dùng video tiếng Anh giọng Anh làm "tạm" vì sẽ phải thay lại và gây nhầm chuẩn giọng cho người học.

---

## §5. regionPoolNote — sửa chữ + gắn lệnh gọi thật

### Vấn đề (theo báo cáo soát)

Hàm `regionPoolNote` (định nghĩa `g71_rong_lua.js:525`, export `:737`) **không được gọi ở đâu** — grep chỉ có 2 hit (định nghĩa + export). Ghi chú "kho từ theo chủ đề còn ít" không bao giờ hiện trên bản đồ vùng (game Rồng Lửa). Ngoài ra chữ hiện tại khó hiểu với người học ("từ gõ được", "kho chung của track" là từ nội bộ).

### §5a. Sửa chữ trong hàm — `g71_rong_lua.js:525-535`

**Dòng cũ (dòng 534, giữ nguyên để đối chiếu):**

```
    return "Kho từ " + trackName + " theo chủ đề này còn ít (" + n + " từ gõ được) — vùng này ưu tiên từ theo chủ đề, thiếu thì lấy thêm từ kho chung của track, vẫn là từ thật trong sách.";
```

**Dòng mới (thay thế dòng trên):**

```
    return "Chủ đề của vùng này còn ít từ (chỉ có " + n + " từ để chơi). Web cho chơi từ đúng chủ đề trước; nếu không đủ thì lấy thêm từ khác trong sách của bạn — vẫn là từ bạn đang học, chỉ không đúng chủ đề của vùng này thôi.";
```

- Giữ nguyên toàn bộ phần còn lại của hàm (cách tính `n`, ngưỡng `n >= 42` trả `""`, bảng `trackName` en→IELTS, zh→HSK, tc→TOEIC, tp→TOPIK). Chỉ đổi chuỗi trả về.
- Chữ mới: tiếng Việt thường, câu ngắn, không còn "từ gõ được"/"kho chung của track". Biến `trackName` không còn dùng trong chuỗi mới — KHÔNG xóa khai báo `trackName` (để nguyên, tránh đụng code khác; biến thừa vô hại). Nếu integrator muốn gọn thì xóa dòng `var trackName = ...` cũng được, không bắt buộc.
- Phần comment trên hàm (`:522-524`, giải thích ngưỡng 42) là comment nội bộ, không hiện cho người học — giữ nguyên.

### §5b. Gắn lệnh gọi trong `showMap()` — `g71_rong_lua.js:2089-2090`

**Neo (2 dòng cũ, giữ nguyên):**

```
    html += '<h3 style="margin:8px 0 4px;color:' + accent + ';">' + reg.icon + ' ' + reg.name + ' — Vùng ' + reg.id + ' · chủ đề ' + reg.theme + '</h3>'
      + '<p class="mut" style="margin:4px 0 12px;">' + reg.desc + '</p>';
```

**Chèn NGAY SAU 2 dòng trên (trước comment banner `/* v113 S10: ...` ở :2091):**

```
    var __poolNote = regionPoolNote(curRegion);
    if (__poolNote) html += '<p class="mut" style="margin:4px 0 12px;">' + esc(__poolNote) + '</p>';
```

- Vị trí: ngay dưới tiêu đề + mô tả vùng, trên banner rừng — đúng chỗ người học đọc trước khi chọn ải.
- `curRegion` là biến vùng hiện tại trong `showMap()` (đã dùng ở :2086-2088 `REGIONS[curRegion - 2]`, `xpNeedFor(curRegion)` và :2108) — đúng phạm vi.
- `esc()` có sẵn trong cùng file (`g71_rong_lua.js:1817`: `function esc(s) { return G71.escHtml(s); }`) — đã kiểm. Chuỗi ghi chú chỉ gồm tên track + số, không có dữ liệu người dùng, nhưng vẫn esc cho đúng quy ước.
- Hàm trả `""` khi đủ ≥42 từ → `if (__poolNote)` không chèn gì, bản đồ các vùng đủ từ không đổi. Vùng mỏng (vd: TC vùng 1 chỉ 16 từ gõ được) sẽ hiện ghi chú.

---

## Kiểm tra sau khi áp patch (cho integrator / verifier)

1. `grep -c "1xcTXCHQTgs" index.html` = 0; `grep -c "pMp6dAlTXT0" index.html` = 1.
2. `grep -c '"tp-w12"' content-new.js` = 1; `grep -c '"tp-w18"' content-new.js` = 1; `grep -c "UmTDH5XXTXE\|CBpO0JSrq34" content-new.js` = 2.
3. `grep -c '"pronAdv:wouldYou"\|"pronAdv:been"' content-new.js` = 2; `grep -c '"pronAdv:assimNP"\|"pronAdv:assimDG"\|"pronAdv:assimTK"\|"pronAdv:assimDB"' content-new.js` = 0 (cố ý để trống, xem §4.3).
4. `grep -c "regionPoolNote(curRegion)" g71_rong_lua.js` = 1; `grep -c "từ gõ được" g71_rong_lua.js` = 0 ở chuỗi trả về (comment :522-524 vẫn còn chữ này là bình thường — comment không hiện cho người học).
5. Chạy lại probe video + suite theo quy trình v308; oEmbed kiểm lại 5 ID mới (đều 200 ngày 19/12).

## Các ID cũ đã kiểm và KHÔNG khôi phục (ghi để tránh ai khôi phục nhầm sau này)

| ID cũ | oEmbed 19/12 | Vì sao bị gỡ / không khôi phục |
|---|---|---|
| `1xcTXCHQTgs` (Running Man) | 404 chết | Video chết thật. |
| `C5BqcnGyIKo` (tp-w12 cũ) | 200 còn sống | Luyện bằng 12 đề thi TOPIK chính thức (đề thật). |
| `vFHlKUeZP5o` (tp-w18 cũ) | 200 còn sống | Sách Yonsei dùng 8 đề TOPIK chính thức (đề thật). |
| 6 video BBC pronAdv | (không kiểm lại — đã gỡ theo QĐ-0612-23(6)) | Tiếng Anh, giọng Anh; khôi phục bằng clip Việt theo QĐ. |
| `TmS6S-Sto5I`, `Oh0H-8SbcEQ`, `wN3GBkiRCl4`, `l4NeLDAugzc`, `vcK8L0s4Xkc`, `blIUfFo12yM` (ứng viên Running Man) | 404 chết | Clip fan/DANET re-upload Running Man Hàn đều đã chết. |
