# SỔ TAY QUẢN LÝ WEB HỌC TIẾNG — v1.1

- Dành cho: Linh (người duy nhất được đăng nhập trang Quản lý).
- Ngày viết: 18/12/2026. Cập nhật v1.1 cùng ngày: mọi tên nút/tab/cửa đã đối chiếu với file thật — `admin.html` (2.044 dòng), `github/workflows/kiem-tra.yml`, `github/BRANCH_PROTECTION_SPEC.md`, Edge Function `admin-ghi` (ACTIVE). Bản v1 viết theo thiết kế nên một số tên và luồng chưa khớp trang thật; v1.1 sửa hết các chỗ đó (xem `DOCS_CHECK.md` §4).
- Trang Quản lý đang ở Giai đoạn 1: sửa được 3 loại hay sửa nhất là **thẻ từ, bài đọc, video**. Các loại khác (ngữ pháp, nghe, nói, viết, roleplay, Track 5, …) sẽ có form ở Giai đoạn 2.
- Trang Quản lý: `https://emu2812.github.io/hoctieng/admin.html` (tên này đã chốt trong hợp đồng chung).
- Trang học của học viên (live): `https://emu2812.github.io/hoctieng/`
- Trang xem trước bản nháp: `https://emu2812.github.io/hoctieng-preview/`

## Điều quan trọng nhất — đọc trước khi làm gì

**Máy kiểm không thay được mắt người.** Bốn cửa kiểm tự động (§g) chỉ bắt được lỗi cấu trúc, lỗi video hỏng, lỗi link hỏng, lỗi làm web chạy sai. Máy **không** bắt được lỗi nội dung chuyên môn: đáp án sai, giải thích sai, ví dụ sai, từ dịch sai. Vì vậy, trước khi bấm "Đăng", Linh **phải tự đọc lại toàn bộ nội dung đã sửa trên trang xem trước** (§h), đọc như một học viên. Cửa nào xanh cũng không thay được bước đọc này.

## Quy tắc an toàn (nhớ 5 điều này là đủ)

1. Linh chỉ sửa **bản nháp**. Bản đang live không ai đụng tới cho tới khi Linh bấm "Đăng".
2. Linh không sửa mã. Chỉ sửa từng ô chữ trong form. Ô nào không có trong form thì không sửa được — đó là cố ý.
3. Xóa chỉ là **ẩn đi** (xóa mềm). Muốn xóa hẳn phải làm riêng trong Thùng rác (§l).
4. Mọi lần đăng đều đi qua 4 cửa kiểm. Cửa nào đỏ thì nút "Đăng" khóa, không đăng được (§g).
5. Mọi lần sửa/đăng đều giữ lại một bản để quay về (§j, §k). Không có thao tác một bấm nào làm mất hết mọi thứ.

---

## (a) Đăng nhập lần đầu + bật MFA

MFA là "mật khẩu thứ hai": mỗi lần đăng nhập, ngoài mật khẩu Linh còn phải gõ 1 mã 6 số trong app trên điện thoại. Bật 1 lần duy nhất, dùng mãi về sau.

Tài khoản admin duy nhất là **`linhmemrise01@gmail.com`** (đã xác minh ngày 18/12/2026 — chỉ tài khoản này có quyền quản trị).

1. Mở trang Quản lý trên điện thoại.
2. Gõ email `linhmemrise01@gmail.com`, gõ mật khẩu, bấm "Đăng nhập".
3. **Không có thư xác nhận email nào được gửi** — dự án đã tắt xác nhận email từ trước, nên Linh đăng nhập được ngay, không cần mở email tìm link xác nhận.
4. Vì tài khoản chưa bật MFA, trang **tự hiện hộp "Bật xác thực 2 lớp (chỉ làm 1 lần)"** — không cần bấm thêm nút nào. Hộp này hiện 1 dãy chữ/số gọi là **"Mã bí mật"**.
5. **Chép ngay dãy "Mã bí mật" ra giấy, cất kỹ ở chỗ chỉ Linh biết** (ví dụ kẹp trong sổ tay giấy). **Làm bước này TRƯỚC khi bấm "Hoàn tất bật MFA"**, vì bấm xong hộp này biến mất, không xem lại được dãy đó nữa. Dãy này chính là chìa khóa khôi phục nếu mất điện thoại — xem §(m). Trang Quản lý **không hiện mã khôi phục riêng** và **không có mã QR** để quét ở Giai đoạn 1 — chỉ có dãy "Mã bí mật" dạng chữ này.
6. Mở app authenticator trên điện thoại (Google Authenticator hoặc Microsoft Authenticator — tải miễn phí trên CH Play nếu chưa có), chọn **"Nhập khóa thiết lập"** (Enter a setup key), gõ đúng dãy "Mã bí mật" vừa chép. (Tên tài khoản trong app đặt tùy ý, ví dụ "Web học tiếng".)
7. App hiện 1 mã 6 số. Gõ mã đó vào ô "Mã 6 số từ ứng dụng xác thực" trên trang Quản lý, bấm **"Hoàn tất bật MFA"**.
8. Trang báo "Đã bật MFA…" rồi vào thẳng trang Quản lý.
9. Đăng xuất (nút "Đăng xuất" ở góc trên) rồi đăng nhập lại 1 lần để chắc chắn MFA chạy: gõ mật khẩu xong, trang hiện hộp "Nhập mã xác thực (MFA)" — mở app authenticator, gõ mã 6 số đang hiện, bấm **"Xác nhận mã"**, vào được là xong.

**Lưu ý:** từ lần sau, mỗi lần đăng nhập Linh đều cần mã 6 số trong app authenticator. Mã này đổi mỗi 30 giây, không cần nhớ, chỉ cần mở app ra xem.

---

## (b) Tìm bài / thẻ cần sửa

1. Mở trang Quản lý, đăng nhập.
2. Màn hình chính có 1 ô tìm kiếm lớn ở trên cùng ("Tìm nội dung để sửa"). Gõ từ cần tìm, ví dụ `routine`.
3. Lọc thêm nếu cần: chọn track (IELTS / HSK / TOEIC / TOPIK / Track 5), chọn bộ sưu tập (Thẻ từ / Bài đọc / Video), chọn cấp độ, chọn chủ đề. (Không có lọc theo chương.)
4. Kết quả hiện tối đa 50 mục. Mỗi mục ghi: loại (Thẻ từ / Bài đọc / Video), tên, chủ đề, cấp độ, tên file chứa nó. Bấm vào 1 mục để mở màn hình sửa. Màn hình sửa có 2 cột:
   - Cột trái: **"Bản đang live — CHỈ ĐỌC"** — cái học viên đang thấy.
   - Cột phải: **"Bản nháp — SỬA ĐƯỢC"** — cái Linh sắp đổi.
   - So sánh 2 cột trước khi sửa, để biết mình đang đổi cái gì so với cái gì. Ô nào đã đổi ở nháp được đánh dấu "(đã đổi ở nháp)".
5. Tìm không thấy mục cần sửa? Thử gõ ít chữ hơn (ví dụ gõ `rout` thay vì `routine`), hoặc bỏ bớt bộ lọc. Nếu vẫn không thấy, có thể mục đó thuộc loại chưa có form ở Giai đoạn 1 — xem §(e) và mục "Hỏi đáp" ở cuối sổ tay.
6. **Chọn Track 5 mà không thấy gì:** Track 5 (lớp IELTS 0–3) nằm trong bảng globals nên Giai đoạn 1 chưa tìm/sửa được — trang sẽ hiện câu ghi rõ điều này. Form sửa Track 5 có ở Giai đoạn 2.

---

## (c) Sửa chữ

Ví dụ: sửa nghĩa tiếng Việt của thẻ từ `routine`, hoặc sửa 1 câu giải thích trong bài đọc.

1. Tìm và mở mục cần sửa theo §(b).
2. Bấm vào ô chữ cần sửa ở cột nháp (bên phải). Gõ nội dung mới.
3. **Không sửa các ô định danh** (`id` / `key` / `_idx` — mã của mục, ví dụ `vocab-en-b0-0001`). Các ô này chỉ đọc, không gõ được. `id` là neo giữ tiến trình học của học viên — đổi `id` là làm lệch tiến trình, nên hệ thống cấm đổi.
4. Đọc lại câu vừa sửa. Nhớ: máy kiểm không bắt được đáp án sai hay giải thích sai — Linh đọc lại là cửa cuối.
5. Bấm "Lưu nháp". Nháp được lưu ngay; tắt máy giữa chừng cũng không mất.
6. Muốn sửa tiếp mục khác thì kéo lên ô tìm kiếm ở trên cùng, tìm mục khác, sửa tiếp. (Trang không có nút "Quay lại danh sách" — ô tìm kiếm lúc nào cũng ở trên cùng.) Mỗi mục sửa xong đều bấm "Lưu nháp".
7. Sửa xong hết, làm tiếp §(g) (gửi kiểm) rồi §(h) (xem trước) rồi §(i) (đăng).

---

## (d) Đổi video

Ví dụ: video bài học đã bị gỡ khỏi YouTube, cần thay bằng video khác.

1. Tìm và mở bài đọc có video cần đổi theo §(b).
2. Trong form, tìm ô "Video". Ô này **không cho gõ tay mã video** — bấm vào ô, chọn video trong danh sách video có sẵn.
3. Nếu video thay thế chưa có trong danh sách: video mới phải được thêm vào danh sách video trước (xem §(e) — thêm 1 mục video mới), rồi quay lại đây chọn nó.
4. Bấm "Lưu nháp".
5. Làm tiếp §(g): Cửa 3 — Video + Link sẽ tự kiểm xem video mới còn xem được không. Nếu cửa 3 báo đỏ ("video đã bị gỡ / khóa riêng tư"), chọn video khác rồi gửi kiểm lại.
6. Xem trước (§h): mở đúng bài đó trên trang xem trước, bấm phát video, xem video chạy thật thì mới đăng.

**Lưu ý:** chỉ thay video khi có quyền dùng bản thay thế (video tự host hoặc được phép dùng). Ghi rõ nguồn của video thay thế vào ô ghi chú của bài (nếu form có ô đó). Video trong các bài ngữ pháp/viết chưa có form ở Giai đoạn 1 — cần đổi thì dùng đường lui sửa JSON trực tiếp (§n).

---

## (e) Thêm bài / thẻ mới

Giai đoạn 1 chỉ thêm được **thẻ từ mới vào trong 1 bộ thẻ đã có** — chưa thêm được bài đọc mới hay video mới từ form (2 loại đó có form thêm ở Giai đoạn 2; trong lúc chờ thì dùng đường lui sửa JSON trực tiếp, §n).

### Thêm 1 thẻ từ vào bộ đã có

1. Tìm và mở bộ thẻ từ cần thêm thẻ vào, theo §(b).
2. Trong màn hình sửa, bấm nút **"+ Thêm thẻ vào bộ này"** (ở dưới cùng, cạnh nút "Đăng"). Nút này chỉ hiện khi đang sửa bộ thẻ từ.
3. 1 thẻ trống hiện thêm ở cuối bộ. Điền từng ô:
   - Ô có dấu sao (*) là **bắt buộc** — để trống thì không lưu được.
   - Ô "Phiên âm": gõ theo chuẩn IPA, ví dụ `/ruːˈtiːn/`. Âm `r` tiếng Anh viết là `ɹ`, không viết `r` thường.
   - Ô "Video": chọn trong danh sách có sẵn, không gõ tay mã video (§d).
   - Ô `id` hệ thống tự sinh, Linh không cần điền.
4. Bấm "Lưu nháp". Thẻ mới ở trạng thái nháp, chưa ai thấy.
5. Làm tiếp §(g) → §(h) → §(i) như sửa chữ. Thêm mới cũng phải qua đủ 4 cửa kiểm và Linh phải đọc lại trước khi đăng.
6. **Trùng lặp:** trước khi thêm, tìm thử (§b) xem mục đó đã có chưa. Một thông tin chỉ ở đúng một chỗ — đừng thêm trùng nội dung đã có.

### Thêm bài đọc mới / video mới

Chưa có nút thêm trong form ở Giai đoạn 1. Dùng đường lui sửa JSON trực tiếp trên github.com (§n) — nhớ chỉ thêm đúng chỗ, không đổi `id` của mục cũ — hoặc chờ form ở Giai đoạn 2.

---

## (f) Xóa mềm + khôi phục từ Thùng rác

Xóa 1 bài/thẻ **không xóa dữ liệu** — chỉ ẩn nó khỏi lộ trình, học viên không thấy nữa, còn dữ liệu vẫn nguyên trong kho.

### Xóa mềm (ẩn đi)

1. Tìm và mở mục cần xóa theo §(b).
2. Bấm nút **"Ẩn mục này (xóa mềm)"** (ở dưới cùng màn hình sửa, cạnh nút "+ Thêm thẻ vào bộ này").
3. Hộp xác nhận hiện ra, tiêu đề "Ẩn mục này khỏi lộ trình?", ghi rõ tên mục và hậu quả ("mục sẽ biến khỏi lộ trình, học viên không thấy nữa", "dữ liệu KHÔNG mất: mục vào tab Thùng rác, khôi phục được bằng 1 nút", "thay đổi chỉ có hiệu lực sau khi Gửi kiểm → 4 cửa xanh → Đăng"). Đọc kỹ rồi bấm **"Ẩn mục này"**.
4. Trang lưu việc ẩn ngay — **không cần bấm "Lưu nháp" thêm**. Làm tiếp §(g) → §(h) → §(i) để lần xóa này lên live. (Xóa chưa đăng thì học viên vẫn thấy bài cũ — giống như sửa chữ chưa đăng.)
5. Mục đã xóa mềm nằm trong tab "Thùng rác" (§l).

### Khôi phục từ Thùng rác

1. Mở tab "Thùng rác" trong trang Quản lý (hàng tab Lịch sử / Thùng rác / Nhật ký, ở dưới cùng trang).
2. Tìm mục cần khôi phục (danh sách ghi rõ ngày ẩn + ai ẩn).
3. Bấm nút "Khôi phục" bên cạnh mục đó.
4. Mở lại mục đó, bấm "Gửi kiểm" rồi "Đăng" (§g → §h → §i) để mục hiện lại trên live. Khôi phục chỉ 1 nút, không cần gõ lại nội dung.

---

## (g) Lưu nháp, gửi kiểm, đọc kết quả 4 cửa kiểm

### Lưu nháp

- Bấm "Lưu nháp" bất cứ lúc nào đang sửa. Nháp lưu vào hệ thống ngay, tắt máy cũng không mất.
- Nháp chưa gửi kiểm thì chưa ai thấy, kể cả học viên.

### Gửi kiểm

1. Khi sửa xong hết các mục, mở lại từng mục đã sửa, đọc lại nội dung 1 lần (§c bước 4).
2. Bấm nút "Gửi kiểm".
3. Hệ thống tạo 1 bản kiểm (gọi là PR — một gói thay đổi) và chạy 4 cửa kiểm tự động. Trang tự cập nhật trạng thái 4 cửa mỗi 20 giây (tối đa khoảng 15 phút) — Linh cứ để trang mở, không cần bấm lại. Trong thẻ "Kiểm trước khi đăng — 4 cửa", mỗi cửa hiện trạng thái của nó (Chưa kiểm / Đang kiểm / Xanh / Đỏ). Hai đường link cũng hiện ra: "Mở Pull Request #… trên GitHub" và "Mở bản xem trước (như học viên)".
4. Cả 4 cửa đều xanh → trang báo "4 cửa đều xanh — mở bản xem trước kiểm tra như học viên rồi bấm Đăng." → nút "Đăng" mở → làm tiếp §(h) rồi §(i).
5. Có cửa đỏ → trang báo "Có cửa đỏ — nút Đăng đang khóa. Sửa theo đúng chỗ đỏ rồi Gửi kiểm lại." → đọc bảng dưới đây, sửa theo hướng dẫn, rồi bấm "Gửi kiểm" lại. Sửa bao nhiêu lần cũng được, không giới hạn.

**Nếu bấm "Gửi kiểm" mà báo lỗi "File JSON này chưa có trong repo GitHub…"**: nội dung JSON mới tách ở Giai đoạn 0 chưa được đưa lên repo — đây là việc của người phụ trách kỹ thuật, không phải lỗi do Linh gõ sai. Báo lại cho Muse/coordinator rồi chờ, đừng sửa lung tung.

### Đọc kết quả 4 cửa — cửa nào đỏ thì làm gì

Tên 4 cửa dưới đây là tên job thật trong file kiểm `kiem-tra.yml` (cũng là tên hiện trong mục kiểm của PR trên GitHub). Trong thẻ "Kiểm trước khi đăng — 4 cửa" của trang Quản lý, 4 cửa hiện gọn là: 1. Schema — 2. Build — 3. Video + link — 4. Suite.

| Cửa (tên job thật) | Máy kiểm cái gì | Ví dụ báo đỏ | Linh làm gì |
|---|---|---|---|
| **Cửa 1 — Schema** | Nội dung có đúng mẫu không: đủ ô bắt buộc không, giá trị có đúng dạng không | "Thẻ `routine`: thiếu trường `vi` (nghĩa tiếng Việt)" — Linh quên điền nghĩa | Mở lại thẻ đó, điền đủ ô bắt buộc (ô có dấu *), gửi kiểm lại |
| **Cửa 1 — Schema** | Mã video có đúng 11 ký tự không | "Video của bài 3: mã video sai dạng" | Chọn lại video trong danh sách (§d), không gõ tay mã |
| **Cửa 2 — Build** | Web có dựng được từ nội dung mới không; có trùng mã (`id`) không; có mất `id` cũ không | "Trùng `id` vocab-en-b0-0001" — Linh thêm thẻ mới trùng mã thẻ cũ | Xóa thẻ mới thêm trùng đó, hoặc đổi nội dung vào thẻ cũ thay vì thêm mới; nếu Linh cố ý xóa 1 mục thì phải ghi rõ lý do vào ô ghi chú khi xóa |
| **Cửa 2 — Build** | File nội dung có lỗi cú pháp không | "Không dựng được web từ nội dung mới" | Đây thường là lỗi do hệ thống, không phải do Linh gõ sai 1 ô. Ghi lại đúng dòng báo lỗi, chụp màn hình, rồi xem §(n) — gọi người biết kỹ thuật nếu lỗi lặp lại sau khi gửi kiểm lại |
| **Cửa 3 — Video + Link** | Video còn xem được không; link trong nội dung có hỏng không | "Video `8meCF9Hrj4U` đã bị gỡ khỏi YouTube" | Chọn video thay thế (§d), gửi kiểm lại |
| **Cửa 3 — Video + Link** | Link trong bài dẫn tới trang không còn nữa | "Link trong bài 5 dẫn tới trang đã mất" | Sửa link trong bài thành link còn dùng được, hoặc bỏ link đó, gửi kiểm lại |
| **Cửa 4 — Suite nhanh** | Kiểm nhanh trên bản web dựng từ PR: đếm số mục có khớp không, `id` có đúng không, mở thử các màn chính có chạy không | "Kiểm X: số thẻ từ trong bộ A đổi từ 20 xuống 19" | Đọc kỹ tên bài kiểm báo đỏ: thường là do Linh xóa 1 thẻ mà bài khác đang dùng. Mở bài kiểm đó xem (trang Quản lý ghi rõ tên), khôi phục lại thẻ đã xóa (§f) hoặc sửa bài đang dùng thẻ đó, gửi kiểm lại. Nếu không hiểu bài kiểm nói gì, chụp màn hình rồi xem §(n) |

**Lưu ý về cửa 4:** cửa 4 là **kiểm nhanh**, không phải bộ kiểm đầy đủ 591 bài của web. Bộ đầy đủ chỉ chạy khi có người gắn nhãn `kiem-day-du` lên PR trên GitHub, và ở Giai đoạn 1 nó **không chặn nút "Đăng"** — 4 cửa trên xanh là đủ điều kiện đăng.

**Quy tắc:** cửa đỏ thì **không đăng được** — nút "Đăng" khóa cứng. Đây là cố ý, không phải lỗi. Đừng tìm cách vòng qua cửa đỏ. Sửa cho xanh rồi mới đăng.

---

## (h) Xem trước như học viên

1. Sau khi 4 cửa xanh, trong trang Quản lý bấm nút **"Xem như học viên"** (ở dưới cùng màn hình sửa, cạnh nút "Đăng"). Trang xem trước mở ra ở tab mới: `https://emu2812.github.io/hoctieng-preview/`.
2. Trang xem trước hiện đúng như học viên thấy: không có nút sửa, không có khung admin. Ở Giai đoạn 1, trang xem trước **không có dải "Đang xem bản nháp" và không có nút "Sửa chỗ này"** (thiết kế có ý đó nhưng chưa làm — sẽ có ở Giai đoạn 2). Vì vậy, thấy chỗ chưa ổn thì quay lại tab trang Quản lý, tìm lại mục đó (§b), sửa, bấm "Lưu nháp" → "Gửi kiểm" lại (§g) → xem trước lại. Vòng này lặp bao nhiêu lần cũng được.
3. Đi đúng đường học viên sẽ đi: mở bài vừa sửa, đọc hết nội dung, làm thử bài tập, bấm phát video nếu bài có video.
4. **Đọc lại toàn bộ nội dung đã sửa.** Đây là cửa cuối bắt lỗi chuyên môn mà máy không bắt được (§ đầu sổ tay).
5. Xem trước ổn rồi mới sang §(i) đăng.

---

## (i) Đăng

1. Chắc chắn 4 cửa đã xanh (§g) và Linh đã xem trước + đọc lại nội dung (§h).
2. Trong trang Quản lý, bấm nút "Đăng".
3. Trang hỏi lại 1 lần nữa — hộp xác nhận tiêu đề "Đăng bản này lên web live?", ghi rõ PR số mấy, đổi mục nào, và 3 hậu quả: "Toàn bộ PR sẽ lên live nguyên khối — học viên sẽ thấy bản mới ngay", "Cache sẽ tăng lên bản mới (hiện `ielts-cache-v305`); máy tự kiểm MD5 live 4/4 sau khi đăng", "Nếu đăng sai, quay về bằng tab Lịch sử hoặc nút Revert trên PR đã merge". Đọc kỹ rồi bấm **"Đăng ngay"**.
4. Đăng xong, trang **không báo "Đã đăng" ngay** mà hiện trạng thái **"Đã merge, đang chờ deploy — trang tự kiểm MD5 live, không cần bấm lại."** Trang tự kiểm tiếp trong tối đa khoảng 5 phút (hệ thống gộp bản nháp thành 1 bản duy nhất → đổi số phiên bản cache, ví dụ từ `ielts-cache-v305` lên bản mới → đưa lên trang live → tự kiểm lại trang live). Linh chờ tới khi trang báo **"PR đã merge và live đã khớp MD5 — đăng xong."** thì mới mở trang live kiểm tra. Nếu quá 5 phút vẫn chưa xong, trang báo "Deploy quá 5 phút chưa xong — mở tab Lịch sử kiểm lại sau, hoặc mở PR trên GitHub xem." — lúc đó mở tab Lịch sử xem trạng thái bản đó, đừng bấm "Đăng" lại. (Số cache tăng tự động sau merge nhờ GitHub App được phép đẩy thẳng commit tăng cache lên nhánh chính — quyền này chỉ có App; Linh hay bất kỳ ai đẩy tay lên nhánh chính vẫn bị chặn — xem `LINH_STEPS.md` bước 6.)
5. Mở `https://emu2812.github.io/hoctieng/` trên điện thoại, mở đúng bài vừa sửa, xem nội dung mới đã lên chưa.
6. Sau khi đăng, trang Quản lý ghi 1 dòng vào Lịch sử: bản số mấy, đổi gì, vì sao, lúc nào (§j).

**Đăng là nguyên khối:** hoặc cả gói thay đổi lên cùng lúc, hoặc không lên gì. Học viên không bao giờ thấy nửa bản.

**Nếu bấm "Đăng" mà báo "Để đăng bài, hãy xác thực lại bằng mã MFA…":** phiên đăng nhập đã hết mức xác thực MFA. Đăng xuất rồi đăng nhập lại (lúc đăng nhập trang sẽ hỏi mã 6 số), rồi bấm "Đăng" lại.

---

## (j) Xem lịch sử + khôi phục bản cũ (Đường 1 — trong trang Quản lý, ~5–10 phút)

Dùng đường này khi: đăng xong mới phát hiện nội dung sai, hoặc muốn quay về bản trước đó.

1. Mở tab "Lịch sử" trong trang Quản lý (hàng tab Lịch sử / Thùng rác / Nhật ký, ở dưới cùng trang).
2. Danh sách hiện 20 bản đăng gần nhất (bản cũ hơn: bấm nút **"Xem thêm (20 bản cũ hơn)"**). Mỗi bản ghi rõ: số bản (vNNN), ngày giờ đăng, đổi gì, vì sao.
3. Chọn bản muốn quay về, bấm **"Khôi phục bản này"**.
4. Hộp xác nhận hiện ra, ghi rõ bản sẽ quay về là bản nào, ngày nào. Đọc kỹ rồi bấm **"Khôi phục vào nháp"**.
5. Hệ thống tạo 1 bản nháp khôi phục — **không đăng thẳng**. Linh xem trước bản khôi phục đó (§h) như xem 1 lần sửa bình thường.
6. Xem trước ổn thì bấm "Đăng" (§i). Live quay về bản cũ.
7. **Khôi phục sai vẫn hoàn tác được:** vì khôi phục cũng chỉ là 1 lần sửa mới có lịch sử — muốn quay lại bản vừa khôi phục sai, làm lại từ bước 1, chọn bản mới hơn.

---

## (k) Quay về bằng nút Revert trên GitHub (Đường 2 — khẩn cấp, ~2–3 phút sau khi đăng)

Dùng đường này khi: cần quay về **ngay lập tức**, không chờ xem trước. Đường này nhanh hơn Đường 1 nhưng không có bước xem trước, nên chỉ dùng khi thật sự gấp (ví dụ nội dung sai nghiêm trọng đang hiện trên live).

**Điều kiện:** nút Revert chỉ có trên các lần đăng đã đi qua PR (mọi lần đăng qua trang Quản lý đều đi qua PR, nên điều kiện này luôn đủ). Các lần đăng đẩy thẳng lên live (không qua trang Quản lý) thì không có nút này.

Từng cú bấm (làm trên điện thoại, mở trình duyệt, vào `github.com`):

1. Đăng nhập tài khoản GitHub của Linh (tài khoản `emu2812`).
2. Mở repo `emu2812/hoctieng`: gõ vào thanh địa chỉ `github.com/emu2812/hoctieng` rồi bấm vào.
3. Bấm tab "Pull requests" (ở hàng tab phía trên, cạnh "Code").
4. Tìm PR của lần đăng cần quay về: PR có tiêu đề ghi đúng nội dung Linh đã đăng (ví dụ "Đăng bản v306 — sửa nghĩa thẻ routine"). PR đã merge sẽ có nhãn màu tím "Merged".
5. Bấm vào PR đó để mở.
6. Kéo xuống cuối trang PR. Ở cuối có nút **"Revert"**. Bấm nút "Revert".
7. GitHub mở 1 trang mới "Revert …" — bấm nút xanh "Create pull request" (tạo yêu cầu quay về).
8. Ở trang PR mới vừa tạo, chờ kiểm chạy xong (vài phút; phải xanh hết — nếu đỏ thì dừng, dùng Đường 1 thay thế). Kiểm xanh thì bấm nút xanh "Merge pull request" để gộp.
9. Bấm "Confirm merge". Xong — live quay về bản trước lần đăng đó sau khoảng 2–3 phút (chờ trang live cập nhật rồi mở kiểm tra như §i bước 5).
10. Quay lại trang Quản lý, mở tab "Lịch sử" để chắc chắn bản revert đã được ghi lại.

**Nếu không thấy nút "Revert":** có 2 khả năng — (1) Linh đang xem PR chưa merge (nhãn "Open", màu xanh lá) — tìm PR có nhãn "Merged" (màu tím); (2) lần đăng đó không qua PR — lúc này dùng Đường 1 (§j). **Nếu bấm Revert mà GitHub báo xung đột (conflict):** dừng lại, đừng sửa tay — dùng Đường 1 (§j).

---

## (l) Xóa hẳn (sau 30 ngày, 2 bước)

Xóa hẳn là **mất thật** — không khôi phục được. Vì vậy hệ thống chỉ cho xóa hẳn khi đủ cả 3 điều kiện: mục đã nằm trong Thùng rác **đủ 30 ngày**, xóa trong tab Thùng rác (không có nút này ở màn hình sửa), và Linh **gõ đúng tên mục** để xác nhận. (Máy tự đếm 30 ngày từ ngày ẩn; chưa đủ 30 ngày thì nút "Xóa hẳn" không hiện.)

1. Mở tab "Thùng rác" trong trang Quản lý.
2. Tìm mục cần xóa hẳn. Chỉ những mục đã ẩn đủ 30 ngày mới hiện nút "Xóa hẳn" — mục chưa đủ 30 ngày không có nút này.
3. Bấm "Xóa hẳn" bên cạnh mục đó.
4. **Bước xác nhận 1:** hộp thoại tiêu đề "Xóa hẳn mục này?", nhắc lại: "Xóa hẳn là MẤT VĨNH VIỄN: dữ liệu của mục này biến khỏi JSON và khỏi lộ trình", "Chỉ còn cách lấy lại bằng cách khôi phục bản cũ từ tab Lịch sử (nếu bản đó còn)", "Thao tác này cũng phải qua Gửi kiểm → 4 cửa xanh → Đăng mới có hiệu lực". Đọc kỹ rồi bấm **"Tôi hiểu — tiếp tục"**.
5. **Bước xác nhận 2:** hộp thoại tiêu đề "Bước 2/2 — gõ đúng tên mục để xác nhận", yêu cầu gõ đúng tên mục (ví dụ gõ `routine`). **Phân biệt chữ hoa/thường** — gõ sai 1 chữ hoa/thường cũng không qua được. Gõ đúng tên, bấm **"Xóa hẳn ngay"**. Gõ sai tên thì không xóa.
6. Xóa hẳn cũng phải qua PR + 4 cửa kiểm như mọi lần sửa (§g) — cửa 2 sẽ báo đỏ nếu còn bài khác đang dùng mục này. Cửa đỏ thì dừng: khôi phục mục đó lại (§f) hoặc sửa bài đang dùng nó trước, rồi mới xóa hẳn.
7. Không có nút "Xóa tất cả" ở bất cứ đâu. Muốn xóa nhiều mục thì xóa từng mục một.

---

## (m) Quên mật khẩu / mất MFA thì làm gì

### Quên mật khẩu đăng nhập trang Quản lý

Trang đăng nhập của trang Quản lý **không có nút "Quên mật khẩu"** — nên không đặt lại mật khẩu ngay tại đó được. Làm theo đường sau:

1. Mở Supabase Dashboard trên điện thoại/trình duyệt: `https://supabase.com/dashboard/project/buejrmnxdwzbnoqgvcpi`.
2. Đăng nhập tài khoản Supabase của Linh nếu trang hỏi.
3. Ở menu bên trái, bấm **"Authentication"**, rồi bấm **"Users"**.
4. Tìm tài khoản `linhmemrise01@gmail.com`, bấm vào để mở.
5. Tìm mục gửi email đặt lại mật khẩu (**"Send password reset email"**) rồi bấm.
6. Mở email `linhmemrise01@gmail.com`, bấm link đặt lại mật khẩu trong thư (link có hạn — làm ngay khi nhận được thư).
7. Đặt mật khẩu mới, đăng nhập lại trang Quản lý bình thường. (Mật khẩu mới vẫn cần mã MFA 6 số như thường lệ.)

### Mất điện thoại / mất app authenticator (không lấy được mã 6 số)

**Cách 1 — dùng lại "Mã bí mật" đã cất (§a bước 5):** lấy tờ giấy đã chép dãy "Mã bí mật" lúc bật MFA, mở app authenticator trên điện thoại mới, chọn "Nhập khóa thiết lập" (Enter a setup key), gõ đúng dãy đó vào — app sẽ hiện lại đúng mã 6 số như điện thoại cũ. Đăng nhập bình thường, không cần làm gì thêm.

**Cách 2 — mất cả tờ giấy chép "Mã bí mật":** không còn cách nào tự vào được nữa. Vào Supabase Dashboard → **Authentication** → **Users** → bấm vào tài khoản `linhmemrise01@gmail.com` → tìm mục MFA của tài khoản, gỡ factor MFA cũ (Unenroll). Sau đó đăng nhập lại trang Quản lý — trang sẽ bắt bật MFA lại từ đầu theo §(a) (nhớ chép dãy "Mã bí mật" mới ra giấy lần này). Trong lúc chờ, Linh vẫn sửa được web bằng đường lui §(n) (sửa JSON trực tiếp trên GitHub).

### Đổi điện thoại mới (còn điện thoại cũ)

1. Trên điện thoại mới, cài app authenticator.
2. Trên điện thoại cũ, mở app authenticator, dùng chức năng "Chuyển tài khoản" (xuất mã) sang điện thoại mới — hoặc vào trang Quản lý, dùng Cách 1 ở trên (gõ lại dãy "Mã bí mật" đã cất ra giấy vào app mới).
3. Chép dãy "Mã bí mật" mới ra giấy, cất kỹ, hủy tờ giấy cũ. (Trang Quản lý không có mã khôi phục riêng — dãy "Mã bí mật" chính là thứ cần cất.)

---

## (n) GitHub sập / Supabase sập thì làm gì

**Khi nào cần gọi người biết kỹ thuật — chỉ 2 trường hợp:** (1) GitHub sập (không mở được `github.com`); (2) Supabase sập (trang Quản lý báo không kết nối được tới Supabase). Cả hai đều cực hiếm. Mọi trường hợp khác Linh tự xử lý được theo sổ tay này.

### Supabase sập (trang Quản lý không vào được, hoặc bấm "Lưu nháp" / "Gửi kiểm" báo lỗi kết nối)

1. Kiểm tra mạng điện thoại trước: mở thử 1 trang web khác. Nếu mạng nhà Linh cũng mất thì chờ mạng, không phải lỗi Supabase.
2. Nếu mạng bình thường mà trang Quản lý vẫn báo lỗi: nội dung đã đăng **không mất** — mọi nội dung thật nằm trong GitHub (repo `emu2812/hoctieng`), Supabase chỉ giữ bản nháp đang sửa. Mất tối đa 1 bản nháp chưa gửi kiểm — Linh sửa lại từ bản live, mất vài phút.
3. **Đường lui — sửa trực tiếp file JSON trên github.com (không cần trang Quản lý, không cần Supabase):**
   - Mở trình duyệt trên điện thoại, vào `github.com/emu2812/hoctieng`.
   - Tìm file JSON chứa mục cần sửa (thư mục `data/`, chia theo bộ sưu tập; ví dụ thẻ từ tiếng Anh ở `data/vocab/`).
   - Bấm vào file, bấm biểu tượng **bút chì** (Edit) ở góc phải.
   - Sửa đúng chỗ cần sửa, không sửa chỗ khác. **Không đổi trường `id`.**
   - Kéo xuống cuối, ghi 1 dòng mô tả ngắn vào ô "Commit changes" (đổi gì + vì sao), bấm nút xanh "Commit changes".
   - GitHub tự tạo PR; Actions vẫn chạy 4 cửa kiểm như thường; branch protection vẫn chặn merge khi kiểm đỏ — nên đường lui này vẫn an toàn.
   - Chờ kiểm xanh rồi bấm "Merge pull request" trên PR đó để đăng.
4. Khi Supabase chạy lại: vào trang Quản lý, kiểm tra nháp cũ còn không. Nháp cũ mất thì sửa lại từ bản live theo bước 2.

### GitHub sập (không mở được `github.com`, trang live vẫn chạy bình thường vì đã đăng trước đó)

1. Học viên vẫn học bình thường — trang live không phụ thuộc GitHub lúc đang chạy.
2. Linh **không đăng được gì mới** trong lúc GitHub sập: chờ GitHub chạy lại rồi đăng như thường (§i). Không có cách vòng qua.
3. Nếu cần sửa gấp mà GitHub sập: không sửa được — ghi lại nội dung cần sửa ra giấy, chờ GitHub chạy lại rồi sửa qua trang Quản lý.

### Trang Quản lý tự nó có lỗi (vào được nhưng bấm nút không chạy, hoặc báo lỗi lạ lặp lại)

1. Thử đăng xuất rồi đăng nhập lại. Thử tắt trình duyệt, mở lại.
2. Vẫn lỗi: dùng đường lui sửa JSON trực tiếp trên github.com (§n, mục Supabase sập, bước 3) — đường này không qua trang Quản lý.
3. Chụp màn hình lỗi, ghi lại đúng dòng báo lỗi, gửi cho người biết kỹ thuật khi có.

---

## (o) Nhắc kiểm tra định kỳ 6 tháng

Cứ 6 tháng, Muse nhắc Linh kiểm tra 3 thứ (có cron nhắc tự động trong chat — xem `CRON_6_THANG.md`):

1. **Credential GitHub App còn dùng được không:** vào trang Quản lý, sửa thử 1 chữ nhỏ rồi bấm "Gửi kiểm". Kiểm chạy được, không báo lỗi credential, là còn dùng được. Nếu báo lỗi credential (hết hạn / bị thu hồi): tạo lại theo hướng dẫn trong `LINH_STEPS.md` bước 2–3b (cài lại App, dán lại 3 secret vào Supabase + 3 secret vào repo).
2. **"Mã bí mật" MFA còn cất ở đâu:** tìm lại tờ giấy chép dãy "Mã bí mật" lúc bật MFA (§a bước 5). Còn tờ giấy, đọc được, cất ở chỗ an toàn → đạt. Mất tờ giấy → bật lại MFA mới ngay (§m, mục mất điện thoại, Cách 2) và chép dãy mới ra giấy.
3. **Sổ tay còn đúng với trang hiện tại không:** mở sổ tay này, đối chiếu tên các nút, tên các tab với trang Quản lý thật. Chỗ nào khác (đổi tên nút, thêm loại nội dung mới) thì ghi chú lại và nhờ cập nhật sổ tay lên v2.

---

## Hỏi đáp nhanh

- **Sửa xong mà học viên chưa thấy đổi?** Linh mới chỉ "Lưu nháp" — phải "Gửi kiểm" (§g) rồi "Đăng" (§i) thì học viên mới thấy.
- **Bấm "Đăng" mà nút mờ, không bấm được?** Có cửa kiểm đang đỏ (§g) — đọc bảng cửa đỏ, sửa cho xanh rồi đăng.
- **Sửa nhầm, chưa đăng?** Nháp chưa đăng thì live không đổi. Trang không có nút "Hủy nháp" — muốn bỏ chỗ sửa sai, mở lại mục đó, nhìn cột live bên trái để gõ lại đúng giá trị cũ vào cột nháp bên phải, rồi bấm "Lưu nháp" lại.
- **Sửa nhầm, đã đăng rồi?** Dùng §(j) (Đường 1) hoặc §(k) (Đường 2) để quay về bản cũ.
- **Muốn sửa loại nội dung chưa có form (ngữ pháp, nghe, nói, viết, Track 5…)?** Giai đoạn 1 chỉ có form thẻ từ / bài đọc / video. Các loại khác có form ở Giai đoạn 2. Trong lúc chờ, dùng đường lui sửa JSON trực tiếp trên github.com (§n) — nhớ chỉ sửa đúng chỗ, không đổi `id`.
- **Có ai khác đăng nhập được trang Quản lý không?** Không — chỉ tài khoản admin `linhmemrise01@gmail.com`, có MFA. Đừng chia sẻ mật khẩu hay dãy "Mã bí mật" cho ai.
- **Sổ tay này cất ở đâu?** 1 bản trong repo (`scratch-admin/docs/SO_TAY_QUAN_LY.md`) và 1 bản trong trang Quản lý. Bản trong repo là bản chính để cập nhật.

---

*Sổ tay v1.1 — viết theo thiết kế `THIET_KE_TRANG_QUAN_LY.md` §2.3, §2.4, §2.6, đã đối chiếu tên thật với `admin.html` (2.044 dòng), `github/workflows/kiem-tra.yml` (tên job 4 cửa + job suite đầy đủ) và `github/BRANCH_PROTECTION_SPEC.md` ngày 18/12/2026. Ảnh chụp từng bước sẽ bổ sung ở v2 khi trang Quản lý làm xong (Giai đoạn 2, mục 5). Nút "Sửa chỗ này" trên trang xem trước có trong thiết kế nhưng chưa làm ở Giai đoạn 1 — sẽ bổ sung ở Giai đoạn 2. Các tên trong sổ tay này đã chốt trong hợp đồng chung: repo `emu2812/hoctieng`, repo xem trước `emu2812/hoctieng-preview`, Edge Function `admin-ghi` (ACTIVE), tài khoản admin `linhmemrise01@gmail.com`, bảng `admin_users` / `drafts` / `admin_log` / `publish_runs`, cache hiện tại `ielts-cache-v305` (bump duy nhất trong `dang.yml` sau merge).*
