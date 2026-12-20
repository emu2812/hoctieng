/* ============================================================
   A4 — TRACK 5 (Dot A, v308) — DU LIEU MOI
   Nguon: AUDIT_DU_DUNG_v307.md §10.4 (muc 4) + AUDIT_TRACK5.md
   §3b/§4. Chi doc, KHONG sua cay nhap — integrator ap dung theo
   A4_T5_patch.md.
   Quy tac: QT-19/QT-28 (du 100% + dung 100%, doi chieu du lieu that);
   Track 5 DUOC SUA loi goc (Linh quyet 13:28 19/12). Vi du don gian,
   doi that, dung trinh do lop 0-3, chi dung tu da hoc trong 157 the
   T5 + vai tu co ban trong suot (hello, today, like, years old,
   people, doctor, teacher). Phien am /r/ la ɹ (khong dung trong file
   nay vi khong co truong ipa moi). TUYET DOI khong co chuoi cam.
   ------------------------------------------------------------
   PHAN 1 — T5_A4_EXAMPLES: 126 vi du cho 126 the thieu `ex`
   (s1: 28, s3: 24, s5: 20, s6: 10, s7: 15, s9: 15, s10: 14).
   Dinh dang khop schema the hien co: `ex` (cau tieng Anh) + `exv`
   (ban dich tieng Viet) — renderer the tu renderTcTpVocab5
   (index.html:37615) da hien ca hai: `ex` o moi buoc, `exv` o buoc 0.
   Khoa ghep: (sec, w) — `w` la duy nhat trong tung bo (da kiem
   bang may, xem A4_T5_patch.md §1). Chi them 2 truong, KHONG sua
   w/ipa/vi/note hien co.
   ============================================================ */
var T5_A4_EXAMPLES = [
/* ---- s1 — So 1-100 (28 the, WEEK 1) ---- */
{sec: "s1", w: "one", ex: "I have one book.", exv: "Tôi có một quyển sách."},
{sec: "s1", w: "two", ex: "I have two cats.", exv: "Tôi có hai con mèo."},
{sec: "s1", w: "three", ex: "I see three birds.", exv: "Tôi thấy ba con chim."},
{sec: "s1", w: "four", ex: "I have four pens.", exv: "Tôi có bốn cây bút."},
{sec: "s1", w: "five", ex: "She has five books.", exv: "Cô ấy có năm quyển sách."},
{sec: "s1", w: "six", ex: "I count six eggs.", exv: "Tôi đếm sáu quả trứng."},
{sec: "s1", w: "seven", ex: "A week has seven days.", exv: "Một tuần có bảy ngày."},
{sec: "s1", w: "eight", ex: "I get up at eight.", exv: "Tôi thức dậy lúc tám giờ."},
{sec: "s1", w: "nine", ex: "My class has nine students.", exv: "Lớp tôi có chín học sinh."},
{sec: "s1", w: "ten", ex: "I have ten fingers.", exv: "Tôi có mười ngón tay."},
{sec: "s1", w: "eleven", ex: "She is eleven years old.", exv: "Cô ấy mười một tuổi."},
{sec: "s1", w: "twelve", ex: "A year has twelve months.", exv: "Một năm có mười hai tháng."},
{sec: "s1", w: "thirteen", ex: "He is thirteen years old.", exv: "Cậu ấy mười ba tuổi."},
{sec: "s1", w: "fourteen", ex: "I have fourteen pencils.", exv: "Tôi có mười bốn cây bút chì."},
{sec: "s1", w: "fifteen", ex: "I have fifteen pencils.", exv: "Tôi có mười lăm cây bút chì."},
{sec: "s1", w: "sixteen", ex: "She has sixteen books.", exv: "Cô ấy có mười sáu quyển sách."},
{sec: "s1", w: "seventeen", ex: "He is seventeen years old.", exv: "Cậu ấy mười bảy tuổi."},
{sec: "s1", w: "eighteen", ex: "My sister is eighteen years old.", exv: "Chị tôi mười tám tuổi."},
{sec: "s1", w: "nineteen", ex: "I have nineteen pencils.", exv: "Tôi có mười chín cây bút chì."},
{sec: "s1", w: "twenty", ex: "There are twenty students in my class.", exv: "Lớp tôi có hai mươi học sinh."},
{sec: "s1", w: "thirty", ex: "My mother is thirty years old.", exv: "Mẹ tôi ba mươi tuổi."},
{sec: "s1", w: "forty", ex: "My father is forty years old.", exv: "Bố tôi bốn mươi tuổi."},
{sec: "s1", w: "fifty", ex: "The bag costs fifty thousand dong.", exv: "Cái túi giá năm mươi nghìn đồng."},
{sec: "s1", w: "sixty", ex: "He is sixty years old.", exv: "Ông ấy sáu mươi tuổi."},
{sec: "s1", w: "seventy", ex: "My grandmother is seventy years old.", exv: "Bà tôi bảy mươi tuổi."},
{sec: "s1", w: "eighty", ex: "My grandfather is eighty years old.", exv: "Ông tôi tám mươi tuổi."},
{sec: "s1", w: "ninety", ex: "The school has ninety students.", exv: "Trường có chín mươi học sinh."},
{sec: "s1", w: "one hundred", ex: "The school has one hundred students.", exv: "Trường có một trăm học sinh."},
/* ---- s3 — Ngay - Thang - Mua (24 the, WEEK 1) ---- */
{sec: "s3", w: "Monday", ex: "I go to school on Monday.", exv: "Tôi đi học vào thứ Hai."},
{sec: "s3", w: "Tuesday", ex: "We have English on Tuesday.", exv: "Chúng tôi học tiếng Anh vào thứ Ba."},
{sec: "s3", w: "Wednesday", ex: "I meet my friends on Wednesday.", exv: "Tôi gặp bạn tôi vào thứ Tư."},
{sec: "s3", w: "Thursday", ex: "My mother cooks on Thursday.", exv: "Mẹ tôi nấu ăn vào thứ Năm."},
{sec: "s3", w: "Friday", ex: "We watch TV on Friday.", exv: "Chúng tôi xem ti vi vào thứ Sáu."},
{sec: "s3", w: "Saturday", ex: "Saturday is a happy day.", exv: "Thứ Bảy là một ngày vui."},
{sec: "s3", w: "Sunday", ex: "I stay at home on Sunday.", exv: "Tôi ở nhà vào Chủ nhật."},
{sec: "s3", w: "weekend", ex: "I stay at home at the weekend.", exv: "Tôi ở nhà vào cuối tuần."},
{sec: "s3", w: "January", ex: "January is the first month of the year.", exv: "Tháng 1 là tháng đầu tiên của năm."},
{sec: "s3", w: "February", ex: "February is a short month.", exv: "Tháng 2 là một tháng ngắn."},
{sec: "s3", w: "March", ex: "My birthday is in March.", exv: "Sinh nhật của tôi vào tháng 3."},
{sec: "s3", w: "April", ex: "I go to school in April.", exv: "Tôi đi học vào tháng 4."},
{sec: "s3", w: "May", ex: "May is a beautiful month.", exv: "Tháng 5 là một tháng đẹp."},
{sec: "s3", w: "June", ex: "Summer starts in June.", exv: "Mùa hè bắt đầu vào tháng 6."},
{sec: "s3", w: "July", ex: "It is hot in July.", exv: "Trời nóng vào tháng 7."},
{sec: "s3", w: "August", ex: "My birthday is in August.", exv: "Sinh nhật của tôi vào tháng 8."},
{sec: "s3", w: "September", ex: "School starts in September.", exv: "Trường học bắt đầu vào tháng 9."},
{sec: "s3", w: "October", ex: "October is a cool month.", exv: "Tháng 10 là một tháng mát mẻ."},
{sec: "s3", w: "November", ex: "I go to school in November.", exv: "Tôi đi học vào tháng 11."},
{sec: "s3", w: "December", ex: "December is the last month of the year.", exv: "Tháng 12 là tháng cuối cùng của năm."},
{sec: "s3", w: "spring", ex: "Spring is a beautiful season.", exv: "Mùa xuân là một mùa đẹp."},
{sec: "s3", w: "summer", ex: "I like summer.", exv: "Tôi thích mùa hè."},
{sec: "s3", w: "autumn", ex: "Autumn is a cool season.", exv: "Mùa thu là một mùa mát mẻ."},
{sec: "s3", w: "winter", ex: "Winter is a cold season.", exv: "Mùa đông là một mùa lạnh."},
/* ---- s5 — Family (20 the, WEEK 1) ---- */
{sec: "s5", w: "Family", ex: "I love my family.", exv: "Tôi yêu gia đình tôi."},
{sec: "s5", w: "Parents", ex: "My parents love me.", exv: "Bố mẹ tôi yêu tôi."},
{sec: "s5", w: "Mother", ex: "My mother cooks dinner.", exv: "Mẹ tôi nấu bữa tối."},
{sec: "s5", w: "Father", ex: "My father works in a school.", exv: "Bố tôi làm việc ở một trường học."},
{sec: "s5", w: "Child", ex: "The child is happy.", exv: "Đứa trẻ rất vui."},
{sec: "s5", w: "Son", ex: "My son is five years old.", exv: "Con trai tôi năm tuổi."},
{sec: "s5", w: "Daughter", ex: "My daughter is ten years old.", exv: "Con gái tôi mười tuổi."},
{sec: "s5", w: "Brother", ex: "My brother is a student.", exv: "Anh trai tôi là học sinh."},
{sec: "s5", w: "Sister", ex: "My sister is a teacher.", exv: "Chị gái tôi là giáo viên."},
{sec: "s5", w: "Grandparents", ex: "I love my grandparents.", exv: "Tôi yêu ông bà tôi."},
{sec: "s5", w: "Grandmother", ex: "My grandmother cooks well.", exv: "Bà tôi nấu ăn ngon."},
{sec: "s5", w: "Grandfather", ex: "My grandfather is seventy years old.", exv: "Ông tôi bảy mươi tuổi."},
{sec: "s5", w: "Grandchild", ex: "I am her grandchild.", exv: "Tôi là cháu của bà ấy."},
{sec: "s5", w: "Granddaughter", ex: "My granddaughter is five years old.", exv: "Cháu gái tôi năm tuổi."},
{sec: "s5", w: "Grandson", ex: "My grandson is seven years old.", exv: "Cháu trai tôi bảy tuổi."},
{sec: "s5", w: "Cousin", ex: "My cousin is my friend.", exv: "Anh họ tôi là bạn của tôi."},
{sec: "s5", w: "Husband", ex: "Her husband is a teacher.", exv: "Chồng cô ấy là giáo viên."},
{sec: "s5", w: "Wife", ex: "His wife is a doctor.", exv: "Vợ anh ấy là bác sĩ."},
{sec: "s5", w: "Aunt", ex: "My aunt lives in Hanoi.", exv: "Cô tôi sống ở Hà Nội."},
{sec: "s5", w: "Uncle", ex: "My uncle is a driver.", exv: "Chú tôi là tài xế."},
/* ---- s6 — Nha cua (10 the, WEEK 2) ---- */
{sec: "s6", w: "living room", ex: "We watch TV in the living room.", exv: "Chúng tôi xem ti vi ở phòng khách."},
{sec: "s6", w: "bedroom", ex: "I sleep in the bedroom.", exv: "Tôi ngủ ở phòng ngủ."},
{sec: "s6", w: "kitchen", ex: "My mother cooks in the kitchen.", exv: "Mẹ tôi nấu ăn trong nhà bếp."},
{sec: "s6", w: "bathroom", ex: "I take a shower in the bathroom.", exv: "Tôi tắm vòi sen trong phòng tắm."},
{sec: "s6", w: "toilet", ex: "The toilet is next to the bathroom.", exv: "Nhà vệ sinh ở ngay cạnh phòng tắm."},
{sec: "s6", w: "big", ex: "My house is big.", exv: "Nhà tôi to."},
{sec: "s6", w: "small", ex: "My room is small.", exv: "Phòng tôi nhỏ."},
{sec: "s6", w: "modern", ex: "My house is modern.", exv: "Nhà tôi hiện đại."},
{sec: "s6", w: "clean", ex: "My room is clean.", exv: "Phòng tôi sạch sẽ."},
{sec: "s6", w: "beautiful", ex: "My house is beautiful.", exv: "Nhà tôi đẹp."},
/* ---- s7 — Do dung trong nha (15 the, WEEK 2) ---- */
{sec: "s7", w: "door", ex: "Open the door, please.", exv: "Hãy mở cửa ra."},
{sec: "s7", w: "window", ex: "Open the window, please.", exv: "Hãy mở cửa sổ ra."},
{sec: "s7", w: "curtain", ex: "The curtain is white.", exv: "Tấm rèm cửa màu trắng."},
{sec: "s7", w: "sofa", ex: "I sit on the sofa.", exv: "Tôi ngồi trên ghế sofa."},
{sec: "s7", w: "table", ex: "The book is on the table.", exv: "Quyển sách ở trên bàn."},
{sec: "s7", w: "chair", ex: "Sit on the chair, please.", exv: "Hãy ngồi xuống ghế."},
{sec: "s7", w: "desk", ex: "I study at my desk.", exv: "Tôi học bài ở bàn học của tôi."},
{sec: "s7", w: "mirror", ex: "I look in the mirror.", exv: "Tôi nhìn vào gương."},
{sec: "s7", w: "lamp", ex: "The lamp is on the desk.", exv: "Cái đèn ở trên bàn học."},
{sec: "s7", w: "pillow", ex: "My pillow is white.", exv: "Cái gối của tôi màu trắng."},
{sec: "s7", w: "bookcase", ex: "My books are in the bookcase.", exv: "Sách của tôi ở trong giá sách."},
{sec: "s7", w: "cupboard", ex: "My clothes are in the cupboard.", exv: "Quần áo của tôi ở trong tủ."},
{sec: "s7", w: "rug", ex: "The rug is on the floor.", exv: "Tấm thảm ở trên sàn nhà."},
{sec: "s7", w: "floor", ex: "The floor is clean.", exv: "Sàn nhà sạch sẽ."},
{sec: "s7", w: "hallway", ex: "I walk in the hallway.", exv: "Tôi đi bộ trong hành lang."},
/* ---- s9 — Do dung ca nhan (15 the, WEEK 2) ---- */
{sec: "s9", w: "bag", ex: "My bag is big.", exv: "Túi của tôi to."},
{sec: "s9", w: "backpack", ex: "I put my books in my backpack.", exv: "Tôi bỏ sách vào ba lô."},
{sec: "s9", w: "wallet", ex: "My money is in my wallet.", exv: "Tiền của tôi ở trong ví."},
{sec: "s9", w: "purse", ex: "Her purse is small.", exv: "Ví cầm tay của cô ấy nhỏ."},
{sec: "s9", w: "key", ex: "This is my key.", exv: "Đây là chìa khóa của tôi."},
{sec: "s9", w: "phone", ex: "My phone is on the table.", exv: "Điện thoại của tôi ở trên bàn."},
{sec: "s9", w: "watch", ex: "My watch is on the table.", exv: "Đồng hồ đeo tay của tôi ở trên bàn."},
{sec: "s9", w: "umbrella", ex: "My umbrella is in my bag.", exv: "Ô của tôi ở trong túi."},
{sec: "s9", w: "glasses", ex: "My glasses are on the desk.", exv: "Kính của tôi ở trên bàn học."},
{sec: "s9", w: "sunglasses", ex: "My sunglasses are in my bag.", exv: "Kính râm của tôi ở trong túi."},
{sec: "s9", w: "notebook", ex: "I write in my notebook.", exv: "Tôi viết vào vở của tôi."},
{sec: "s9", w: "charger", ex: "My charger is on the desk.", exv: "Bộ sạc của tôi ở trên bàn học."},
{sec: "s9", w: "water bottle", ex: "My water bottle is in my bag.", exv: "Bình nước của tôi ở trong túi."},
{sec: "s9", w: "headphones", ex: "My headphones are on the table.", exv: "Tai nghe của tôi ở trên bàn."},
{sec: "s9", w: "toothbrush", ex: "My toothbrush is in the bathroom.", exv: "Bàn chải đánh răng của tôi ở trong phòng tắm."},
/* ---- s10 — Quan ao (14 the, WEEK 2) ---- */
{sec: "s10", w: "T-shirt", ex: "My T-shirt is white.", exv: "Áo phông của tôi màu trắng."},
{sec: "s10", w: "shoes", ex: "My shoes are on the floor.", exv: "Giày của tôi ở trên sàn nhà."},
{sec: "s10", w: "shirt", ex: "My shirt is white.", exv: "Áo sơ mi của tôi màu trắng."},
{sec: "s10", w: "trousers", ex: "My trousers are on the chair.", exv: "Quần dài của tôi ở trên ghế."},
{sec: "s10", w: "shorts", ex: "My shorts are in the cupboard.", exv: "Quần đùi của tôi ở trong tủ."},
{sec: "s10", w: "dress", ex: "Her dress is beautiful.", exv: "Váy liền của cô ấy đẹp."},
{sec: "s10", w: "jacket", ex: "My jacket is in the cupboard.", exv: "Áo khoác ngắn của tôi ở trong tủ."},
{sec: "s10", w: "socks", ex: "My socks are white.", exv: "Tất của tôi màu trắng."},
{sec: "s10", w: "hat", ex: "My hat is on the table.", exv: "Mũ của tôi ở trên bàn."},
{sec: "s10", w: "skirt", ex: "Her skirt is beautiful.", exv: "Chân váy của cô ấy đẹp."},
{sec: "s10", w: "coat", ex: "Her coat is beautiful.", exv: "Áo khoác dày của cô ấy đẹp."},
{sec: "s10", w: "cap", ex: "My cap is on the table.", exv: "Mũ lưỡi trai của tôi ở trên bàn."},
{sec: "s10", w: "belt", ex: "My belt is on the chair.", exv: "Thắt lưng của tôi ở trên ghế."},
{sec: "s10", w: "scarf", ex: "My scarf is beautiful.", exv: "Khăn quàng cổ của tôi đẹp."}
];

/* ============================================================
   PHAN 2 — T5_LISTEN: 6 bai luyen nghe hieu (18 cau hoi)
   Khop cau truc TC_LISTEN trong content-new.js: moi bai =
   {week, part, title, script, qs: [{q, o, a, why}]}.
   - `week`: tuan cua bai (1/2/3) — de hien thi + loc theo tuan.
   - `part`: = week (giu khop hinh dang TC_LISTEN, TC dung part
     1-4; ham mo bai T5 hien "TUAN N", khong hien "Part N").
   - `script`: doan tieng Anh ngan (5-6 cau), chi dung tu trong
     157 the T5 + vai tu co ban trong suot (hello, today, like,
     years old, people, doctor, teacher, school, student).
     Script CHI doc bang giong may (speak(), nhu TC l0-l44) —
     khong phai de thi that, noi dung tu soan (QT-26).
   - `qs`: 3 cau trac nghiem/bai, hoi bang tieng Viet (nhu
     TC_LISTEN), 3 lua chon, dap an suy ra TRUC TIEP tu script,
     `why` trich dung cau trong script.
   - Co che mo bai (xem A4_T5_patch.md §3): dap an khoa cho den
     khi bam Nghe it nhat 1 lan (mau TC, index.html:38203-38230);
     tra loi xong het moi hien loi thoai de doi chieu.
   ------------------------------------------------------------
   L1 (W1 — So + gia dinh) · L2 (W1 — Ngay/thang/mua) ·
   L3 (W1 — Gia dinh) · L4 (W2 — Nha cua) ·
   L5 (W2 — Do trong nha + vi tri) · L6 (W3 — Daily Routine).
   ============================================================ */
var T5_LISTEN = [
{week: 1, part: 1, title: "Nghe 1 — Lan và gia đình (số, gia đình)",
 script: "Hello, I am Lan. I am ten years old. I have two brothers and one sister. My family has four people. I have seven books in my bag.",
 qs: [
  {q: "Lan bao nhiêu tuổi?", o: ["9 tuổi.", "10 tuổi.", "11 tuổi."], a: 1, why: "Lan nói: I am ten years old."},
  {q: "Lan có mấy anh/em trai?", o: ["1 người.", "2 người.", "3 người."], a: 1, why: "Lan nói: I have two brothers and one sister."},
  {q: "Gia đình Lan có mấy người?", o: ["3 người.", "4 người.", "5 người."], a: 1, why: "Lan nói: My family has four people."}
 ]},
{week: 1, part: 1, title: "Nghe 2 — Sinh nhật của Nam (ngày, tháng, mùa)",
 script: "Hello, I am Nam. Today is Monday. I go to school on Monday. My birthday is in March. March is in spring. I like spring.",
 qs: [
  {q: "Hôm nay là thứ mấy?", o: ["Thứ Hai.", "Thứ Ba.", "Chủ nhật."], a: 0, why: "Nam nói: Today is Monday."},
  {q: "Sinh nhật của Nam vào tháng nào?", o: ["Tháng 1.", "Tháng 3.", "Tháng 5."], a: 1, why: "Nam nói: My birthday is in March."},
  {q: "Tháng 3 ở vào mùa nào?", o: ["Mùa xuân.", "Mùa hè.", "Mùa đông."], a: 0, why: "Nam nói: March is in spring."}
 ]},
{week: 1, part: 1, title: "Nghe 3 — Gia đình của Mai (gia đình)",
 script: "Hello, I am Mai. This is my family. My father is a teacher. My mother is a doctor. I have one brother. My brother is a student.",
 qs: [
  {q: "Bố của Mai làm nghề gì?", o: ["Giáo viên.", "Bác sĩ.", "Tài xế."], a: 0, why: "Mai nói: My father is a teacher."},
  {q: "Mẹ của Mai làm nghề gì?", o: ["Giáo viên.", "Bác sĩ.", "Học sinh."], a: 1, why: "Mai nói: My mother is a doctor."},
  {q: "Mai có mấy anh/em trai?", o: ["Không có.", "1 người.", "2 người."], a: 1, why: "Mai nói: I have one brother."}
 ]},
{week: 2, part: 2, title: "Nghe 4 — Nhà của An (nhà cửa)",
 script: "Hello, I am An. My house is big and beautiful. It has a living room, a bedroom, a kitchen and a bathroom. My bedroom is small, but my living room is big. I like my house.",
 qs: [
  {q: "Nhà của An như thế nào?", o: ["Nhỏ và cũ.", "To và đẹp.", "Nhỏ và đẹp."], a: 1, why: "An nói: My house is big and beautiful."},
  {q: "Phòng ngủ của An như thế nào?", o: ["To.", "Nhỏ.", "Hiện đại."], a: 1, why: "An nói: My bedroom is small."},
  {q: "Phòng nào của An to?", o: ["Phòng ngủ.", "Nhà bếp.", "Phòng khách."], a: 2, why: "An nói: my living room is big."}
 ]},
{week: 2, part: 2, title: "Nghe 5 — Phòng khách của tôi (đồ trong nhà, vị trí)",
 script: "This is my living room. The sofa is in the living room. The book is on the table. The lamp is next to the sofa. The rug is on the floor. The shoes are under the table.",
 qs: [
  {q: "Quyển sách ở đâu?", o: ["Trên bàn.", "Dưới bàn.", "Trong tủ."], a: 0, why: "Bài nghe: The book is on the table."},
  {q: "Cái đèn ở đâu?", o: ["Trên bàn.", "Cạnh ghế sofa.", "Dưới bàn."], a: 1, why: "Bài nghe: The lamp is next to the sofa."},
  {q: "Đôi giày ở đâu?", o: ["Trên sàn nhà.", "Trên bàn.", "Dưới bàn."], a: 2, why: "Bài nghe: The shoes are under the table."}
 ]},
{week: 3, part: 3, title: "Nghe 6 — Một ngày của Minh (thói quen hằng ngày)",
 script: "Hello, I am Minh. I get up at six o'clock. I eat breakfast at seven o'clock. I go to school at seven thirty. I do my homework. I watch TV. I go to bed at ten o'clock.",
 qs: [
  {q: "Minh thức dậy lúc mấy giờ?", o: ["6 giờ.", "7 giờ.", "10 giờ."], a: 0, why: "Minh nói: I get up at six o'clock."},
  {q: "Minh ăn sáng lúc mấy giờ?", o: ["6 giờ.", "7 giờ.", "8 giờ."], a: 1, why: "Minh nói: I eat breakfast at seven o'clock."},
  {q: "Minh làm gì trước khi đi ngủ?", o: ["Làm bài tập và xem ti vi.", "Nấu ăn và rửa bát.", "Đi chơi với bạn."], a: 0, why: "Minh nói: I do my homework. I watch TV. I go to bed at ten o'clock."}
 ]}
];
