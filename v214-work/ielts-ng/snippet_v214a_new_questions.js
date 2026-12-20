/* v214(a) — 10 câu TFNG mới cho 3 bộ thi thử Đọc IELTS (IELTS_MOCKREAD_50/60/70).
   Tự soạn 100% theo đúng dạng True/False/Not Given của IELTS Reading, bám đúng
   đoạn văn của từng bài (xem SPEC_v214a_apply.md để đối chiếu từng câu với đoạn).
   Shape đúng câu hiện có: {type, q, o, options, a, why}; TFNG không bị IIFE
   xoay đáp án v206 xoay (chỉ xoay câu 4 lựa chọn) nên a ghi như viết là a chạy.
   Mỗi object dưới đây THAY 1-đổi-1 một câu TFNG False cũ (giữ vị trí trong bài).
   Bộ 50: 4 câu mới (2 True + 2 NG) — TFNG 0/6/0 -> 2/2/2.
   Bộ 60: 3 câu mới (1 True + 2 NG) — TFNG 1/5/0 -> 2/2/2.
   Bộ 70: 3 câu mới (1 True + 2 NG) — TFNG 0/5/0 -> 1/2/2.
   Tổng: 10 câu mới (4 True + 6 Not Given); mỗi bộ vẫn 40 câu. */

var V214A_NEW_Q = [
/* ---- Bộ 50: A Weekend Market in Hanoi — thay qIdx 4 (dòng 21842) ---- */
{"type":"TFNG","q":"Bà Lan bắt đầu bán rau ở chợ này vào năm 2015.","o":["True","False","Not Given"],"options":["True","False","Not Given"],"a":2,"why":"Đoạn B chỉ nói bà Lan đã bán rau ở chợ mười năm, không nêu năm bắt đầu bán → thông tin không có trong bài, đáp án Not Given."},
/* ---- Bộ 50: Learning to Ride a Bicycle — thay qIdx 4 (dòng 21859) ---- */
{"type":"TFNG","q":"Minh đã khóc một chút sau lần ngã đầu tiên.","o":["True","False","Not Given"],"options":["True","False","Not Given"],"a":0,"why":"“He was not hurt, but he cried a little because he felt silly” — đoạn B nói Minh không bị đau nhưng đã khóc một chút vì thấy ngượng, nên câu nói là Đúng, đáp án “True” là đúng."},
/* ---- Bộ 50: Learning to Ride a Bicycle — thay qIdx 10 (dòng 21865) ---- */
{"type":"TFNG","q":"Bố Minh đã mua chiếc xe đạp đỏ ở một cửa hàng trong thành phố.","o":["True","False","Not Given"],"options":["True","False","Not Given"],"a":2,"why":"Đoạn A chỉ nói bố Minh mua cho Minh một chiếc xe đạp nhỏ màu đỏ, không nói mua ở đâu → thông tin không có trong bài, đáp án Not Given."},
/* ---- Bộ 50: A Small Library in a Village — thay qIdx 10 (dòng 21882) ---- */
{"type":"TFNG","q":"Thư viện tổ chức cuộc thi đọc hai lần một năm, người thắng cuộc nhận được một cuốn sách mới.","o":["True","False","Not Given"],"options":["True","False","Not Given"],"a":0,"why":"“The library also holds a small reading contest twice a year, and the winners receive a new book as a prize” — đoạn D nêu đúng cuộc thi hai lần một năm và giải thưởng là một cuốn sách mới, nên câu nói là Đúng, đáp án “True” là đúng."},
/* ---- Bộ 60: Why Cities Plant More Trees — thay qIdx 10 (dòng 21904) ---- */
{"type":"TFNG","q":"Thành phố trả tiền công cho người dân địa phương giúp tưới cây non.","o":["True","False","Not Given"],"options":["True","False","Not Given"],"a":2,"why":"Đoạn D chỉ nói thành phố hướng dẫn đơn giản cho người dân giúp tưới cây non, không nói có trả tiền công hay không → thông tin không có trong bài, đáp án Not Given."},
/* ---- Bộ 60: The Rise of Online Shopping in Vietnam — thay qIdx 3 (dòng 21914) ---- */
{"type":"TFNG","q":"Một cửa hàng nhỏ ở Hà Nội có thể bán hàng cho khách ở Cần Thơ qua mạng.","o":["True","False","Not Given"],"options":["True","False","Not Given"],"a":0,"why":"“A small shop in Hanoi can now sell to a customer in Can Tho without opening a second shop” — đoạn B nêu đúng điều này, nên câu nói là Đúng, đáp án “True” là đúng."},
/* ---- Bộ 60: The Rise of Online Shopping in Vietnam — thay qIdx 9 (dòng 21920) ---- */
{"type":"TFNG","q":"Năm ngoái, số người mua sắm trực tuyến ở Việt Nam đã tăng gấp đôi.","o":["True","False","Not Given"],"options":["True","False","Not Given"],"a":2,"why":"Bài chỉ nói mua sắm trực tuyến đã phát triển nhanh trong mười năm qua, không nêu số liệu của năm ngoái → thông tin không có trong bài, đáp án Not Given."},
/* ---- Bộ 70: The Economics of Remote Work — thay qIdx 5 (dòng 21955) ---- */
{"type":"TFNG","q":"Một số văn phòng trống đã được chuyển thành căn hộ, trung tâm đào tạo và studio nhỏ.","o":["True","False","Not Given"],"options":["True","False","Not Given"],"a":0,"why":"“empty offices have become flats, training centres and small studios” — đoạn A nêu đúng điều này, nên câu nói là Đúng, đáp án “True” là đúng."},
/* ---- Bộ 70: Language Loss and Cultural Identity — thay qIdx 3 (dòng 21970) ---- */
{"type":"TFNG","q":"Một ngôn ngữ đã biến mất vào năm ngoái khi người nói cuối cùng của nó qua đời.","o":["True","False","Not Given"],"options":["True","False","Not Given"],"a":2,"why":"Đoạn A chỉ nói cứ mỗi hai tuần lại có một ngôn ngữ biến mất cùng người nói cuối cùng, không nêu ví dụ cụ thể nào vào năm ngoái → thông tin không có trong bài, đáp án Not Given."},
/* ---- Bộ 70: Urban Flood Management — thay qIdx 9 (dòng 21993) ---- */
{"type":"TFNG","q":"Một thành phố ở châu Âu đã chi hơn 50 triệu đô la để xây bể chứa nước mưa ngầm.","o":["True","False","Not Given"],"options":["True","False","Not Given"],"a":2,"why":"Đoạn C chỉ nêu bể chứa ngầm là một trong các nơi trữ nước mưa, không nêu thành phố hay số tiền cụ thể nào → thông tin không có trong bài, đáp án Not Given."}
];
