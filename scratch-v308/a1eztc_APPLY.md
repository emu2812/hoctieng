# APPLY — Patch A1e-ZH-TC (Đợt A(1) v308): chữ viết còn thiếu cho từ vựng chỉ có trong video

> Nhóm: A1e-ZH-TC. Phạm vi: V-BB-5 (ZH) + V-BB-6 (TC) theo báo cáo soát
> `~/workspace/ielts-rebuild/scratch-audit-du-dung/AUDIT_DU_DUNG_v307.md` §5.2 và `AUDIT_VOCAB.md` dòng 213–214.
> **KHÔNG gộp, KHÔNG đẩy patch này cho tới khi 6 chốt P0 xong** (Linh lệnh 14:14 19/12:
> làm nguyên nhân trước; nhóm A1 chỉ làm nốt phần soạn patch).
> Cây nháp chưa hề bị sửa trong nhiệm vụ này — mọi thẻ mới nằm trong 2 file patch dưới đây.

## 1. File patch

| File | Nội dung | Số thẻ mới |
|---|---|---|
| `scratch-v308/a1eztc_ZH_patch.js` | 1 thẻ ZH 凳子 (dạng JSON gọn một dòng) | **+1** |
| `scratch-v308/a1eztc_TC_patch.js` | 8 thẻ TC (2 động từ, 2 danh từ, 4 tính từ) | **+8** |
| `scratch-v308/a1eztc_verify.js` | Script kiểm chứng bằng máy (node/jsdom) | — |

File đích duy nhất: `~/workspace/ielts-rebuild/content-new.js`
(md5 lúc đo: `ff0c95d7cc02738b00ab80b3d561f677` = live v307; index.html `61e24476…`,
content.js `d9bfd867…`, sw.js `c52eb10d…`).

## 2. Số đo bằng script (runtime jsdom, không phải grep thô)

Script đo: `scratch-v308/a1eztc_verify.js` — nạp cây nháp bằng jsdom (config.js + content.js +
content-new.js + inline scripts của index.html + g71_*.js), đếm thẻ trong `CONTENT.zhVocab` và
`TC_VOCAB`, đối chiếu từng đầu mục. Kết quả **trước khi áp patch** (đã chạy thật, exit=1):

| Nhóm | Tổng mục | Đã có thẻ | Còn thiếu | Đã soạn |
|---|---|---|---|---|
| V-BB-5a — zh-w1: 60 từ HSK1 video `U1aRUs-KzA4` | 60 | 60 | 0 | 0 |
| V-BB-5b — zh-w10: HSK2 Tập 5 video `qX9DeuudKnU` | 10 | 9 | **1 (凳子 dèngzi)** | 1 |
| V-BB-6 — 7 bài Barron's 600 (L1, L3, L4, L5, L6, L9, L10) | 84 | 76 | **8** | 8 |
| **Tổng** | **154** | **145** | **9** | **9** |

- Kho viết lúc đo: ZH **9.649 thẻ / 441 bộ**; TC **5.473 thẻ / 381 bộ**.
- Sau khi áp patch đúng: ZH **9.650**, TC **5.481**; verify chạy lại phải báo
  `DU 100% (60/60 + 10/10 + 84/84)` và thoát 0.
- 8 từ TC thiếu (đầu mục): specify (L1), primary + strong (L4), warn (L6),
  disk + storage (L9), complicated + registered (L10).
  Chi tiết: specify, disk, complicated — 0 lần xuất hiện trong toàn kho; primary — chỉ trong
  thẻ primarily và text function/preliminary; strong — trong text 30 thẻ nhưng không có đầu mục;
  warn — chỉ trong thẻ warning; storage — trong 7 thẻ dạng cụm (a storage area, cloud storage…);
  registered — trong registered mail và a registered intellectual property right.

## 3. Nguồn đã dùng để xác định danh sách

**V-BB-5a (60 từ HSK1, video zh-w1 `U1aRUs-KzA4`, Alo Hán Ngữ, 11:45):**
video không có phụ đề nào và mô tả (2.151 ký tự) không liệt kê 60 từ. Danh sách được tái hiện
từ bản ghi âm thật: tải audio bằng yt-dlp, phiên âm bằng faster-whisper model **base** hai lượt
ngôn ngữ zh và vi, đối chiếu chéo theo cấu trúc mỗi từ (nghĩa tiếng Việt → từ giọng nam → giọng nữ
→ câu ví dụ). Danh sách 60 từ theo thứ tự xuất hiện — xem `a1eztc_verify.js` mảng `W1`.
Khung HSK 3.0 Cấp 1 (500 từ, hsktracker.com) chỉ dùng để hiểu đề cương, không suy ra được danh
sách video (số ghép như 十一/二十/一百/千 do quy tắc tạo thành, không phải mục riêng).

**V-BB-5b (HSK2 Tập 5, video zh-w10 `qX9DeuudKnU`, Tiếng Trung 518, 19:34):**
mô tả chính thức của video (yt-dlp `--print description`) liệt kê đúng 10 mục dạy; phụ đề tự
động tiếng Việt tải được thành công (569 cue) xác nhận cùng thứ tự dạy, nghĩa và câu ví dụ.
10 mục: 得 dé, 得 děi, 灯 dēng, 等 děng, 凳子 dèngzi, 弟弟 dìdi, 第 dì, 冬天 dōngtiān,
懂 dǒng, 动 dòng. (得 de thanh nhẹ là ôn lại từ tập trước, không phải mục dạy mới.)

**V-BB-6 (Barron's 600, 8 video):** danh sách 12 từ/bài xác minh từ nhiều nguồn độc lập:
PDF "TOEIC 600 WORDS" (thuvienso.net / luyenthianhvan.org, chứa trọn L1–L5 và đầu L6);
Word Index sách Barron's "600 Essential Words for the TOEIC" bản in thứ 2 (Scribd doc 22534200,
mọi từ kèm số bài); đáp án "Words in Context" (Scribd, L1/L3/L4 khớp); mục lục + lời giới thiệu
bản in thứ 3 (epage.pub, yumpu) xác nhận cấu trúc 50 bài × 12 từ và tên bài. Danh sách đầy đủ
84 từ — xem `a1eztc_verify.js` mảng `BARRONS`.

**Nguồn cho nội dung thẻ mới:**
- 凳子: mô tả video (nghĩa "cái ghế, ghế đẩu — ghế không có phần tay vịn và tựa lưng") +
  câu ví dụ trong phụ đề video ("儿子帮妈妈拿个凳子来") + thẻ 椅子 cùng bộ (err đã nhắc 凳子).
  Lượng từ **个** (không phải 把 như 椅子) — video nói "拿个凳子" / "买了个小凳子".
- 8 thẻ TC: định nghĩa gốc sách Barron's (specify "to mention explicitly"; primary "most
  important, first in a list, series, or sequence"; strong "powerful, economically or
  financially sound"; warn "to tell about a danger or problem"); IPA Mỹ đối chiếu thẻ cùng
  âm vị đã có trong kho (xem đầu file `a1eztc_TC_patch.js`); ví dụ tự soạn, câu đời thật
  trong công sở, không trích đề thi thật. Chỗ nào tự soạn đã ghi rõ (QT-26).

## 4. Cách áp — ZH (1 thẻ)

Trong `content-new.js`, bộ `"topic": "HSK2 — Nhà ở và đồ dùng trong nhà"` (tiêu đề dòng 105289).
Neo là dòng 105314 — thẻ 椅子 (dòng đầy đủ):

```
  {"han":"椅子","pinyin":"yǐzi","vi":"cái ghế","col":"一把椅子，坐在椅子上","ex":"请坐在椅子上，我们开始上课。","exv":"Xin ngồi lên ghế, chúng ta bắt đầu học.","use":"椅子 chỉ ghế có lưng tựa; đếm ghế dùng 把: 一把椅子; 坐在椅子上 là ngồi trên ghế.","err":"Đừng nhầm 椅子 (ghế có lưng tựa) với 凳子 (ghế đẩu, không có lưng): 椅子 có lưng tựa để ngồi lâu, còn 凳子 nhỏ, không có lưng, thường ngồi tạm.","gfl":2},
```

Thao tác: **chèn nguyên dòng thẻ 凳子 trong `a1eztc_ZH_patch.js` ngay sau dòng 105314**
(trước dòng 住房). Dòng 椅子 đã có dấu phẩy cuối, dòng mới kết thúc bằng `},` — không cần
sửa dấu phẩy ở bất kỳ dòng nào khác. **Không thêm trường `gfl` cho thẻ 凳子** — lý do:
`gfl` trong kho là cấp GF0025-2021 (kiểm: 椅子/灯/洗衣机 đều là GF cấp 2 thật và đều có
`"gfl":2`; 弟弟 là từ HSK 2.0 không có trong GF và không có gfl); đã kiểm file
`scratch-v225/gf2021_l16.json` (5.344 khóa): **không có khóa nào chứa 凳** — 凳子 không thuộc
GF0025-2021 cấp 1–6, cũng không có trong danh sách HSK 3.0 Cấp 1. Nhãn HSK2 của 凳子 lấy từ
chính video (mô tả video ghi là từ vựng HSK2) và từ cách dùng HSK 2.0 của web.

## 5. Cách áp — TC (8 thẻ, chèn cuối 3 bộ bổ sung Barron's)

Các bộ nằm trong mảng `TC_VOCAB_EXPAND_V226`, được đẩy vào TC_VOCAB ở dòng 216168
(`TC_VOCAB.push.apply(TC_VOCAB, TC_VOCAB_EXPAND_V226);`).
Quy tắc dấu phẩy (quan trọng — strip cũ soi theo dòng, xem AGENTS.md bài học v262):
**thêm dấu phẩy vào cuối dòng thẻ cuối hiện tại, rồi chèn các dòng thẻ mới; thẻ mới cuối
cùng KHÔNG có dấu phẩy.** Giữ nguyên dạng dòng kết thúc cũ (`});` / `]);` riêng dòng).

**Nhóm 1 — 2 động từ** vào bộ `"Barron's 600 — Bổ sung: Động từ"` (mở dòng 216174).
Thẻ cuối hiện tại là `suit`, dòng 216190 (kết thúc `...suite là dãy phòng hay bộ phần mềm."}` —
không dấu phẩy). Thêm `,` vào cuối dòng 216190, rồi chèn 2 dòng trong file patch:
`specify` (có dấu phẩy cuối) rồi `warn` (không dấu phẩy cuối).

**Nhóm 2 — 2 danh từ** vào bộ `"Barron's 600 — Bổ sung: Danh từ"` (mở dòng 216192).
Thẻ cuối hiện tại là `appetite`, dòng 216206. Thêm `,` vào cuối dòng 216206, rồi chèn:
`disk` (có dấu phẩy cuối) rồi `storage` (không dấu phẩy cuối).

**Nhóm 3 — 4 tính từ** vào bộ `"Barron's 600 — Bổ sung: Tính từ, trạng từ & danh từ"`
(mở dòng 216208). Thẻ cuối hiện tại là `housekeeper`, dòng 216222. Thêm `,` vào cuối
dòng 216222, rồi chèn theo thứ tự: `primary`, `strong`, `complicated` (mỗi dòng có dấu
phẩy cuối), rồi `registered` (không dấu phẩy cuối).

## 6. Cách kiểm chứng bằng máy (bắt buộc sau khi áp)

```bash
cd ~/workspace/ielts-rebuild
NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules NODE_OPTIONS="--max-old-space-size=2048" node scratch-v308/a1eztc_verify.js
echo "exit=$?"
```

- Trước khi áp (đã chạy thật 19/12): kho ZH 9.649 / TC 5.473; V-BB-5a 60/60, V-BB-5b 9/10
  (thiếu 凳子), V-BB-6 76/84 (thiếu specify, primary, strong, warn, disk, storage,
  complicated, registered); exit=1.
- Sau khi áp đúng phải là: kho ZH **9.650** / TC **5.481**; `DU 100% (60/60 + 10/10 + 84/84)`;
  9 thẻ mới đều `DU 8 truong`; exit=0. Nếu exit≠0, đọc dòng THIEU in ra và sửa lại patch,
  không sửa tay trên cây nháp rồi bỏ qua kiểm chứng.

## 7. Đính chính và giới hạn phải ghi vào báo cáo Đợt A (không được bỏ qua)

1. **Phủ GF không phải 100%:** đo lại bằng script trên file GF của vòng soát
   (`scratch-v225/gf2021_l16.json`, 5.344 khóa): phủ là **5.334/5.344** — thiếu 10 khóa
   (谁, 有（一）些, 熟, 有（一）点儿, 血, 咳, 弹, 大都, 差（一）点儿, 好（不）容易),
   khớp theo pinyin. Con số 5.344/5.344 = 100% trong bản tổng hợp soát là sai.
2. **"Barron's 600/600" sai ở mức thẻ đầu mục:** chỉ riêng 84 từ của 7 bài đã thiếu 8 đầu mục.
   Chưa kiểm toàn bộ 600 từ ở mức đầu mục (chưa có danh sách 600 dạng máy đọc được đầy đủ).
3. **Lệch số đếm video V-BB-6:** nhiệm vụ và báo cáo soát ghi "7 video" nhưng liệt kê
   phần 1 + 7 bài = **8 mục video** trong dữ liệu (tc-w1, w8, w9, w10, w12, w13, w14, w15).
4. **Chưa kiểm được transcript từng video TC:** phụ đề tự động tiếng Việt của 7 video bài học
   HocHay và tc-w1 không tải được (YouTube trả HTTP 429 ở endpoint timedtext trong mọi lần
   thử ngày 19/12; client android bị chặn "Sign in to confirm you're not a bot"). Chỉ xác minh
   được danh sách từ dạy đúng Barron's 600 qua tiêu đề video + mô tả + danh sách chuẩn —
   theo quyết 13:30/13:32 của Linh, phần viết vẫn soạn đủ hết. Phạm vi thật của tc-w1 phần 1
   (73 phút, mô tả tuyên bố dạy trọn "600 từ vựng TOEIC cốt lõi") chưa xác minh từng từ;
   nếu phần 1 dạy trọn 600 thì các đầu mục Barron's còn thiếu ngoài 84 từ này cũng thuộc
   phạm vi V-BB-6 — ghi là chỗ chưa kiểm được, không tự mở rộng phạm vi soạn thẻ ngoài 8 từ
   đã đo chắc.
5. **Từ thứ nhất của zh-w1 đã phân định: 八 bā (không phải 白 bái).** Bằng chứng: bản ghi
   base lượt vi có "Bà" (không có nghĩa "trắng" nào trong cả hai lượt base); bản ghi
   faster-whisper **small** 70 giây đầu (tải xong, chạy 19/12) nghe rõ 百 ở 41,1s/42,8s rồi
   câu ví dụ "这件衣服一百块" ngay sau — hai token "白" đó là 百 bị nhầm thanh điệu, không
   phải từ 白 riêng. Model small bị VAD bỏ qua đoạn 15,1–34,6s nên không nghe trực tiếp được
   từ thứ nhất, nhưng không có bất kỳ dấu vết nào của 白 làm từ đầu mục. **Kết luận phủ
   60/60 không đổi dù từ thứ nhất là từ nào** (cả 八 lẫn 白 đều đã có thẻ trong kho).
6. **Biến thể Barron's đã phân định, đừng quay lại:** L3 là **frequently** (Word Index in
   "frequent" — lỗi in/OCR; danh sách từ và đáp án đều là frequently); L6 dùng **failure**
   trong danh sách kiểm (Index bản 2 ghi "fail 6"; kho có thẻ failure, không có fail — nếu
   video dạy "fail" thì đó là khoảng trống thứ 9, chưa xác minh được vì không lấy được phụ đề);
   L9 là **technical** và **storage** (một bản tóm tắt video Facebook của series khác ghi
   "technically" và thiếu storage — không phải series HocHay, đã loại); L9 **skill**
   (Index ghi "skills"; kho có skill); L10 là **complicated** và **registered**
   (không phải complication/register; register thuộc L5).
7. **Điểm cần ghi chú, không sửa trong nhiệm vụ này:** thẻ 得 děi nằm ở bộ 438 nhãn HSK4
   (video dạy ở trình độ HSK2). 得 de thanh nhẹ là ôn lại từ tập trước, không phải mục dạy
   mới của Tập 5. 时候 chỉ xuất hiện trong câu ví dụ của 得 děi, không phải từ đầu mục.
