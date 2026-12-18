// m21.js — code goc trich NGUYEN VAN tu content-new.js (cay nhap).
// Nguon: L111812-111999 tru IIFE s25 (L111975-111987). Muc dich: P0: sua nhan/band/topic/chBand (writing/grammar/vocab/writingDrills/typing). IIFE s25 push da bo (6 the da co trong JSON). Chay tren prefix da cat (writing 95, grammar 94, vocab 131, writingDrills 66).
// KHONG sua tay file nay: sua bang cach trich lai tu file goc (build2/extract-replay-code.js).
// Logic bien doi giu lai trong script build (co version Git); file sinh ra (build2/out/) khong chua code nay.
(function () {
  if (typeof CONTENT === "undefined") return;
  // ---- P0-1: nhan Academic / General Training cho bai Viet (uu tien wtype cho thu) ----
  // 3 thu bi gan nham type "Task 1" (#67/#70/#74) duoc phan loai dung nho wtype.
  // Khong doi type (mock chon bai Viet theo type) — chi them track + hau to tieu de.
  var LETTER_WT = { "Thư và email": 1, "Thư mời": 1, "Thư phàn nàn": 1, "Thư cảm ơn": 1 };
  var LETTER_TY = { "Email trang trọng": 1, "Email thân mật": 1, "Tin nhắn công việc": 1, "Thư xin việc": 1, "Thư cảm ơn": 1, "Thư mời": 1, "Thư xin lỗi": 1, "Thư yêu cầu": 1 };
  (CONTENT.writing || []).forEach(function (w) {
    var track, suf;
    if (LETTER_WT[w.wtype] || LETTER_TY[w.type]) { track = "G"; suf = " · General Training"; }
    else if (w.type === "Task 1") { track = "A"; suf = " · Academic"; }
    else if (w.type === "Task 2") { track = "AG"; suf = " · Academic + General Training"; }
    else { track = "N"; suf = " · Nền tảng"; }
    w.track = track;
    if (w.title && w.title.indexOf(suf) < 0) w.title += suf;
  });
  // ---- P0-2: tram ngu phap lap -> "on + nang cao: <phan moi>" (tram dau giu nguyen) ----
  var GRAM_REVIEW = {
    72: "so sánh nhất (the -est/the most, good→best, bad→worst)",
    50: "ôn lại hơn và nhất trong cùng một bài, so sánh trong nhóm 3",
    81: "so sánh kép the more... the more...",
    2: "so sánh số liệu trong Task 1 (higher than, the highest, twice as much as)",
    14: "nhấn mạnh chênh lệch (much/far/considerably) và so sánh bằng (as...as)",
    87: "so sánh kép nâng cao (vế điều kiện — kết quả, the more crowded... the higher...)",
    43: "kể việc đã qua với động từ đổi dạng (went, had)",
    60: "động từ bất quy tắc (go-went, see-saw, take-took)",
    1: "quá khứ đơn cho biểu đồ Task 1 (rose/fell/remained + ghi rõ năm)",
    82: "ôn lại quá khứ đơn với mốc thời gian (yesterday, last week, ago)",
    85: "ôn lại who/which/that, mệnh đề đứng ngay sau danh từ",
    18: "which bình luận cả vế trước, giới từ đứng trước which/whom",
    48: "whose/whom và giới từ đứng trước",
    90: "mệnh đề không xác định (dấu phẩy, không dùng that) và dạng rút gọn",
    61: "khi nào không dùng mạo từ, dùng đúng trong bài viết",
    49: "mạo từ với nhạc cụ, biển/sông, the + tính từ chỉ nhóm người; bỏ the trước school",
    89: "động từ tường thuật đa dạng (argue, claim, suggest, warn)",
    54: "for/since/just/already/yet",
    6: "hiện tại hoàn thành cho xu hướng dài hạn trong Task 1",
    47: "đối chiếu hiện tại hoàn thành với quá khứ đơn (có mốc giờ rõ ràng thì dùng quá khứ đơn)",
    41: "câu hỏi với Can (khả năng)",
    57: "câu hỏi và phủ định với do/does",
    71: "câu hỏi Wh- ở quá khứ đơn (did + động từ gốc)",
    83: "ôn lại câu hỏi Yes/No và Wh- với do/does/did",
    79: "bị động với động từ khuyết thiếu (should be done)",
    84: "bị động hiện tại đơn mô tả sự vật (is grown, are printed)",
    13: "bị động cho quy trình Task 1 + từ chỉ thứ tự (First, Then, Finally)",
    26: "bị động tường thuật (It is believed that...)",
    7: "loại 1 và 2 (giả sử trái hiện tại với were/would)",
    19: "loại 3 (had + V3, would have + V3) và điều kiện trong lập luận Task 2",
    28: "đảo ngữ trong câu điều kiện (Had I known, Were it not for...)",
    88: "câu giả định với wish (wish + quá khứ đơn/hoàn thành)",
    31: "thể giả định sau demand/suggest/essential (động từ nguyên thể không chia)",
    42: "hiện tại tiếp diễn (đang làm gì ngay lúc này)",
    0: "phân biệt hiện tại đơn (sự thật/thói quen) với tiếp diễn (đang diễn ra/xu hướng tạm thời)",
    10: "lượng từ cho số liệu Task 1 (the number of, the amount of)",
    5: "liên từ because/although/so/but trong câu phức",
    11: "phó từ liên kết (however, therefore, moreover)",
    15: "liên từ học thuật (whereas, nevertheless, consequently)",
    23: "từ nối trong đoạn văn (câu chủ đề, firstly...)",
    93: "từ nối học thuật tinh tế (notwithstanding, albeit)",
    35: "paraphrase trình độ cao",
    30: "đảo ngữ nâng cao toàn diện (Only after..., So tired was he...)"
  };
  Object.keys(GRAM_REVIEW).forEach(function (k) {
    var g = CONTENT.grammar[+k];
    if (g && g.name.indexOf("ôn + nâng cao:") < 0) g.name += " — ôn + nâng cao: " + GRAM_REVIEW[k];
  });
  // ---- P0-5: doi dang luan Task 2 kho len band cao (5,5 da co thao luan/nguyen nhan-giai phap) ----
  [63, 66].forEach(function (i) { if (CONTENT.writing[i]) CONTENT.writing[i].band = "Band 5,5"; });
  // ---- P0-6: doi ten bo tu trung theo chu de con (ten dat theo the thuc te trong bo) ----
  // 4 bo doi chu de lon cho dung noi dung the: #7/#77 ve Khoa hoc, #25 ve So va thoi gian,
  // #27/#60 ve Doi song hang ngay. Cac bo khac giu chu de lon, them chu de con sau " — ".
  var VOCAB_TOPIC = {
    0: "Học tập và giáo dục — hệ thống giáo dục",
    40: "Học tập và giáo dục — kỹ năng học tập",
    41: "Học tập và giáo dục — từ học thuật thường dùng",
    53: "Học tập và giáo dục — đời sống học đường",
    65: "Học tập và giáo dục — học tập và công việc",
    71: "Học tập và giáo dục — đại học và sau đại học",
    76: "Học tập và giáo dục — khái niệm học thuật",
    1: "Môi trường và thiên nhiên — ô nhiễm và biến đổi khí hậu",
    14: "Môi trường và thiên nhiên — địa lý tự nhiên",
    16: "Môi trường và thiên nhiên — nông nghiệp",
    17: "Môi trường và thiên nhiên — năng lượng",
    20: "Môi trường và thiên nhiên — động vật hoang dã",
    49: "Môi trường và thiên nhiên — thời tiết",
    67: "Môi trường và thiên nhiên — thiên nhiên cơ bản",
    73: "Môi trường và thiên nhiên — bảo tồn và bền vững",
    2: "Thức ăn và sức khỏe — sức khỏe và bệnh tật",
    12: "Thức ăn và sức khỏe — dinh dưỡng và ẩm thực",
    32: "Thức ăn và sức khỏe — khám bệnh và thuốc",
    33: "Thức ăn và sức khỏe — lối sống lành mạnh",
    36: "Thức ăn và sức khỏe — ăn ngoài và nhà hàng",
    66: "Thức ăn và sức khỏe — cơ thể và sức khỏe cơ bản",
    3: "Công nghệ và truyền thông — công nghệ số đời sống",
    7: "Khoa học — nghiên cứu và phát hiện",
    11: "Công nghệ và truyền thông — báo chí và truyền hình",
    47: "Công nghệ và truyền thông — gọi điện và nhắn tin",
    50: "Công nghệ và truyền thông — thiết bị và ứng dụng",
    70: "Công nghệ và truyền thông — công nghệ mới và an ninh mạng",
    72: "Công nghệ và truyền thông — truyền thông và dư luận",
    77: "Khoa học — phương pháp nghiên cứu",
    4: "Công việc và nghề nghiệp — nghề nghiệp và việc làm",
    28: "Công việc và nghề nghiệp — giao tiếp văn phòng",
    29: "Công việc và nghề nghiệp — tìm việc và tuyển dụng",
    34: "Công việc và nghề nghiệp — dịch vụ khách hàng",
    45: "Công việc và nghề nghiệp — cụm câu họp hành",
    57: "Công việc và nghề nghiệp — thuyết trình và họp",
    5: "Xã hội và văn hóa — xã hội và đời sống",
    6: "Xã hội và văn hóa — pháp luật và tội phạm",
    8: "Xã hội và văn hóa — nghệ thuật và di sản",
    13: "Xã hội và văn hóa — tâm lý và cảm xúc",
    19: "Xã hội và văn hóa — thương mại toàn cầu",
    21: "Xã hội và văn hóa — lịch sử và khảo cổ",
    39: "Xã hội và văn hóa — giao tiếp xã giao",
    44: "Xã hội và văn hóa — lịch sự và hỏi xin",
    51: "Xã hội và văn hóa — an toàn và khẩn cấp",
    59: "Xã hội và văn hóa — dịch vụ công cộng",
    74: "Xã hội và văn hóa — toàn cầu hóa",
    78: "Xã hội và văn hóa — giá trị và triết lý sống",
    9: "Mua sắm và tiền bạc — kinh doanh",
    35: "Mua sắm và tiền bạc — ngân hàng",
    37: "Mua sắm và tiền bạc — mua sắm",
    55: "Mua sắm và tiền bạc — mua sắm trực tuyến",
    75: "Mua sắm và tiền bạc — kinh tế",
    10: "Du lịch và giao thông — giao thông và hạ tầng",
    15: "Du lịch và giao thông — du lịch và kỳ nghỉ",
    30: "Du lịch và giao thông — khách sạn",
    31: "Du lịch và giao thông — đi lại và phương tiện",
    52: "Du lịch và giao thông — đường phố và chỉ đường",
    58: "Du lịch và giao thông — trải nghiệm du lịch",
    63: "Du lịch và giao thông — du lịch cơ bản",
    18: "Nhà ở và nơi sống — thành phố và đô thị",
    46: "Nhà ở và nơi sống — thuê nhà",
    56: "Nhà ở và nơi sống — việc nhà",
    60: "Đời sống hằng ngày — động từ cơ bản",
    23: "Bản thân và gia đình — quan hệ gia đình",
    25: "Số và thời gian — số đếm và thời gian",
    26: "Bản thân và gia đình — người thân và mọi người",
    27: "Đời sống hằng ngày — từ cơ bản",
    38: "Bản thân và gia đình — cảm xúc nâng cao",
    42: "Bản thân và gia đình — cụm động từ đời sống",
    43: "Bản thân và gia đình — cụm câu giao tiếp",
    54: "Bản thân và gia đình — lễ hội và dịp sum họp",
    61: "Bản thân và gia đình — thời gian và mốc thời gian",
    62: "Bản thân và gia đình — miêu tả người",
    64: "Bản thân và gia đình — kế hoạch và dự định",
    68: "Bản thân và gia đình — cảm xúc và ý kiến",
    79: "Y tế và chăm sóc sức khỏe — khám bệnh và triệu chứng",
    80: "Y tế và chăm sóc sức khỏe — điều trị và chăm sóc",
    85: "Y tế và chăm sóc sức khỏe — chuyên khoa và nhân viên y tế",
    86: "Y tế và chăm sóc sức khỏe — xét nghiệm và chẩn đoán",
    87: "Y tế và chăm sóc sức khỏe — dịch bệnh và y tế công cộng",
    88: "Y tế và chăm sóc sức khỏe — nghiên cứu y học",
    81: "Logistics và chuỗi cung ứng — chuỗi cung ứng cơ bản",
    82: "Logistics và chuỗi cung ứng — kho bãi",
    83: "Logistics và chuỗi cung ứng — vận chuyển và hải quan",
    84: "Logistics và chuỗi cung ứng — quản trị nâng cao"
  };
  Object.keys(VOCAB_TOPIC).forEach(function (k) { var s = CONTENT.vocab[+k]; if (s) s.topic = VOCAB_TOPIC[k]; });
  /* UI 28/10 (A-G1): bo 25 "So va thoi gian" thieu four-nine (chi co
     one/two/three roi nhay sang ten/hundred). Them 6 the vao CUOI mang
     (khong chen giua) de chi so the cu 0-19 va tien trinh dang hoc theo
     so luong khong lech. Guard chong them trung. Tong the 2646 -> 2652. */

  // San tai Band 5,0 (20 bo): #39/#44 xuong 4,5 (giao tiep xa giao, lich su — muc do phu hop 4,5),
  // #31/#52 sang 5,5 (di lai, duong pho). Ket qua: 4,5: 8 -> 10; 5,0: 20 -> 16; 5,5: 14 -> 16.
  [39, 44].forEach(function (i) { if (CONTENT.vocab[i]) CONTENT.vocab[i].band = "Band 4,5"; });
  [31, 52].forEach(function (i) { if (CONTENT.vocab[i]) CONTENT.vocab[i].band = "Band 5,5"; });
  // ---- P0-7: drills ve dung thang; go cau ve band thap qua chBand (KHONG doi level) ----
  // Doi level cua typing se xao tron setIdx/doneKey trong mode nen chi ghi de chBand
  // cho viec xep chuong (rbBuildChSteps uu tien chBand); tab Luyen tap van chia theo level.
  [0, 1, 2, 3, 54, 55].forEach(function (i) { if (CONTENT.writingDrills[i]) CONTENT.writingDrills[i].band = "Band 3,0"; });
  [4, 5, 6, 7, 56, 57].forEach(function (i) { if (CONTENT.writingDrills[i]) CONTENT.writingDrills[i].band = "Band 5,0"; });
  var TYPING_CHBAND = { 122: "Band 2,0", 54: "Band 2,0", 58: "Band 2,0", 59: "Band 2,5", 57: "Band 2,5", 52: "Band 3,0", 51: "Band 3,0", 53: "Band 3,5", 94: "Band 3,5", 50: "Band 4,0", 56: "Band 4,0", 55: "Band 4,5", 121: "Band 4,5" };
  Object.keys(TYPING_CHBAND).forEach(function (k) { var s = CONTENT.typing[+k]; if (s) s.chBand = TYPING_CHBAND[k]; });
})();
