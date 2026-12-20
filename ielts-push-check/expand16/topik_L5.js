// ============================================================
// DOT 16 — PHAN 3, CAP 5: TOPIK II — Cap 5 (worker cap 5)
// File khoi NOI TIEP, chi noi vao content-new.js theo thu tu cap 3 -> 4 -> 5 -> 6.
// Khong sua index.html, khong day live, khong sua sw.js.
// Quy uoc da chot:
// - Tu vung: v160-v179 (20 bo x 15 the = 300 the moi). Tich luy sau cap 5 = 2700 the.
// - Ngu phap: g20-g23, level "TOPIK II".
// - Nghe: l40-l49; Doc: r44-r53; Kiem tra cuoi chuong: k6, stage = 6
//   (stage = chi so cua chang trong TP_STAGES sau khi noi cap 3, 4: cap 5 la TP_STAGES[6]).
// - Thi thu: CAP 5 KHONG CO MOCK RIENG — dung chung mock II (mo bang nut Thi thu TOPIK II trong man m0 cua chang nen tang).
// - Viet TOPIK II giu nguyen quy uoc tu cham theo bang tieu chi, KHONG cong diem tu dong,
//   KHONG them buoc w vao chang cap 5.
// - Nghe dung giong may trinh duyet + script nhu track hien co, khong phai audio thi that.
// - Moi moc tu vung la MOC NOI BO, uoc luong tham khao: TOPIK khong cong bo chuan chinh thuc
//   ve so tu vung tung cap. Moc 80% cua cap = hoc xong 240/300 the moi cua cap
//   (cong cong 80% so buoc chang theo co che chung: 36/45 buoc).
// - Luu y trung thuc (theo ban nghien cuu 30/10): ban nghien cuu cu ghi cap 5-6 chi ghi
//   "dang xay" cho toi khi co du tu cao cap + Viet 54 + thi thu du 104 cau. Dot nay xay
//   cap 5 theo lenh moi cua Bui, voi Viet van theo quy uoc tu cham va mock chung II;
//   vi vay cap 5 KHONG duoc mo nhan la "du theo chuan nghien cuu cu".
// - Noi dung 100% TU SOAN, khong sao chep de/cau/bai thi that, khong chep nguyen van giao trinh.
// - Tieng Viet day chinh, vi du truoc - quy tac sau, cuc de hieu.
// ============================================================
var TP_VOCAB_EXPAND16_L5 = [
{ topic: "Tư duy và nhận thức trừu tượng", cards: [
{ w: "추상", r: "chusang", vi: "sự trừu tượng", ex: "추상에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về sự trừu tượng." },
{ w: "개념", r: "gaenyeom", vi: "khái niệm", ex: "개념이 중요합니다.", exv: "Khái niệm rất quan trọng." },
{ w: "인식", r: "insik", vi: "nhận thức", ex: "우리는 인식을 배워요.", exv: "Chúng ta học về nhận thức." },
{ w: "사유", r: "sayu", vi: "suy tư", ex: "사유에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về suy tư." },
{ w: "논리", r: "nolli", vi: "lô-gíc", ex: "논리가 중요합니다.", exv: "Lô-gíc rất quan trọng." },
{ w: "해석", r: "haeseok", vi: "diễn giải", ex: "우리는 해석을 배워요.", exv: "Chúng ta học về diễn giải." },
{ w: "종합", r: "jonghap", vi: "tổng hợp", ex: "종합에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về tổng hợp." },
{ w: "판단", r: "pandan", vi: "phán đoán", ex: "판단이 중요합니다.", exv: "Phán đoán rất quan trọng." },
{ w: "추론", r: "churon", vi: "suy luận", ex: "우리는 추론을 배워요.", exv: "Chúng ta học về suy luận." },
{ w: "전제", r: "jeonje", vi: "tiền đề", ex: "전제에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về tiền đề." },
{ w: "증명", r: "jeungmyeong", vi: "chứng minh", ex: "증명이 중요합니다.", exv: "Chứng minh rất quan trọng." },
{ w: "모순", r: "mosun", vi: "mâu thuẫn", ex: "우리는 모순을 배워요.", exv: "Chúng ta học về mâu thuẫn." },
{ w: "관점", r: "gwanjeom", vi: "quan điểm", ex: "관점에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về quan điểm." },
{ w: "가치", r: "gachi", vi: "giá trị", ex: "가치가 중요합니다.", exv: "Giá trị rất quan trọng." },
{ w: "원칙", r: "wonchik", vi: "nguyên tắc", ex: "우리는 원칙을 배워요.", exv: "Chúng ta học về nguyên tắc." }
] },
{ topic: "Học thuật và nghiên cứu mở rộng", cards: [
{ w: "학문", r: "hakmun", vi: "học thuật", ex: "학문에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về học thuật." },
{ w: "학설", r: "hakseol", vi: "học thuyết", ex: "학설이 중요합니다.", exv: "học thuyết rất quan trọng." },
{ w: "학위", r: "hagwi", vi: "học vị", ex: "우리는 학위를 배워요.", exv: "Chúng ta học về học vị." },
{ w: "연구보고서", r: "yeon-gu bogoseo", vi: "báo cáo nghiên cứu", ex: "연구보고서에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về báo cáo nghiên cứu." },
{ w: "학자", r: "hakja", vi: "học giả", ex: "학자가 중요합니다.", exv: "Học giả rất quan trọng." },
{ w: "학회", r: "hakhoe", vi: "hội học thuật", ex: "우리는 학회를 배워요.", exv: "Chúng ta học về hội học thuật." },
{ w: "실증", r: "siljeung", vi: "chứng thực bằng thực nghiệm", ex: "실증에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về chứng thực bằng thực nghiệm." },
{ w: "방법론", r: "bangbeomnon", vi: "phương pháp luận", ex: "방법론이 중요합니다.", exv: "Phương pháp luận rất quan trọng." },
{ w: "참고문헌", r: "chamgo munheon", vi: "tài liệu tham khảo", ex: "우리는 참고문헌을 배워요.", exv: "Chúng ta học về tài liệu tham khảo." },
{ w: "발췌", r: "balchwe", vi: "trích đoạn", ex: "발췌에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về trích đoạn." },
{ w: "출판", r: "chulpan", vi: "xuất bản", ex: "출판이 중요합니다.", exv: "Xuất bản rất quan trọng." },
{ w: "토론", r: "toron", vi: "thảo luận", ex: "우리는 토론을 배워요.", exv: "Chúng ta học về thảo luận." },
{ w: "비판", r: "bipan", vi: "phê bình", ex: "비판에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về phê bình." },
{ w: "주장", r: "jujang", vi: "luận điểm, chủ trương", ex: "주장이 중요합니다.", exv: "Luận điểm rất quan trọng." },
{ w: "근거", r: "geungeo", vi: "căn cứ", ex: "우리는 근거를 배워요.", exv: "Chúng ta học về căn cứ." }
] },
{ topic: "Xã hội và công dân", cards: [
{ w: "국민", r: "gungmin", vi: "người dân", ex: "국민에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về người dân." },
{ w: "공동체", r: "gongdongche", vi: "cộng đồng", ex: "공동체가 중요합니다.", exv: "Cộng đồng rất quan trọng." },
{ w: "균등", r: "gyundeung", vi: "cân bằng, bình đẳng", ex: "우리는 균등을 배워요.", exv: "Chúng ta học về cân bằng, bình đẳng." },
{ w: "정의", r: "jeongui", vi: "công bằng, chính nghĩa", ex: "정의에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về công bằng." },
{ w: "기본권", r: "gibongwon", vi: "quyền cơ bản", ex: "기본권이 중요합니다.", exv: "quyền cơ bản rất quan trọng." },
{ w: "자유", r: "jayu", vi: "tự do", ex: "우리는 자유를 배워요.", exv: "Chúng ta học về tự do." },
{ w: "책임", r: "chaegim", vi: "trách nhiệm", ex: "책임에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về trách nhiệm." },
{ w: "의무", r: "uimu", vi: "nghĩa vụ", ex: "의무가 중요합니다.", exv: "Nghĩa vụ rất quan trọng." },
{ w: "권리", r: "gwolli", vi: "quyền lợi", ex: "우리는 권리를 배워요.", exv: "Chúng ta học về quyền lợi." },
{ w: "후생", r: "husaeng", vi: "phúc lợi", ex: "후생에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về phúc lợi." },
{ w: "참여", r: "chamyeo", vi: "tham gia", ex: "참여가 중요합니다.", exv: "Tham gia rất quan trọng." },
{ w: "선관위", r: "seongwanwi", vi: "ủy ban bầu cử", ex: "우리는 선관위를 배워요.", exv: "Chúng ta học về ủy ban bầu cử." },
{ w: "후보자", r: "huboja", vi: "ứng cử viên", ex: "후보자에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về ứng cử viên." },
{ w: "국회", r: "gukhoe", vi: "quốc hội", ex: "국회가 중요합니다.", exv: "quốc hội rất quan trọng." },
{ w: "정책", r: "jeongchaek", vi: "chính sách", ex: "우리는 정책을 배워요.", exv: "Chúng ta học về chính sách." }
] },
{ topic: "Văn hóa và nghệ thuật sâu", cards: [
{ w: "전승", r: "jeonseung", vi: "truyền lại", ex: "전승에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về truyền lại." },
{ w: "문화유산", r: "munhwa yusan", vi: "di sản văn hóa", ex: "문화유산이 중요합니다.", exv: "di sản văn hóa rất quan trọng." },
{ w: "공예", r: "gongye", vi: "thủ công mỹ nghệ", ex: "우리는 공예를 배워요.", exv: "Chúng ta học về thủ công mỹ nghệ." },
{ w: "문학", r: "munhak", vi: "văn học", ex: "문학에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về văn học." },
{ w: "시인", r: "siin", vi: "nhà thơ", ex: "시인이 중요합니다.", exv: "Nhà thơ rất quan trọng." },
{ w: "단편", r: "danpyeon", vi: "truyện ngắn", ex: "우리는 단편을 배워요.", exv: "Chúng ta học về truyện ngắn." },
{ w: "오페라", r: "opera", vi: "nhạc kịch opera", ex: "오페라에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về nhạc kịch opera." },
{ w: "전시", r: "jeonsi", vi: "triển lãm", ex: "전시가 중요합니다.", exv: "Triển lãm rất quan trọng." },
{ w: "연주", r: "yeonju", vi: "biểu diễn nhạc", ex: "우리는 연주를 배워요.", exv: "Chúng ta học về biểu diễn nhạc." },
{ w: "청중", r: "cheongjung", vi: "thính giả", ex: "청중에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về thính giả." },
{ w: "창작", r: "changjak", vi: "sáng tác", ex: "창작이 중요합니다.", exv: "Sáng tác rất quan trọng." },
{ w: "감상", r: "gamsang", vi: "thưởng thức nghệ thuật", ex: "우리는 감상을 배워요.", exv: "Chúng ta học về thưởng thức nghệ thuật." },
{ w: "미학", r: "mihak", vi: "mỹ học", ex: "미학에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về mỹ học." },
{ w: "상징", r: "sangjing", vi: "biểu tượng", ex: "상징이 중요합니다.", exv: "Biểu tượng rất quan trọng." },
{ w: "관습", r: "gwanseup", vi: "tập quán", ex: "우리는 관습을 배워요.", exv: "Chúng ta học về tập quán." }
] },
{ topic: "Kinh tế và thị trường", cards: [
{ w: "미시경제", r: "misi gyeongje", vi: "kinh tế vi mô", ex: "미시경제에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về kinh tế vi mô." },
{ w: "성장", r: "seongjang", vi: "tăng trưởng", ex: "성장이 중요합니다.", exv: "Tăng trưởng rất quan trọng." },
{ w: "물가지수", r: "mulga jisu", vi: "chỉ số giá", ex: "우리는 물가지수를 배워요.", exv: "Chúng ta học về chỉ số giá." },
{ w: "소비", r: "sobi", vi: "tiêu dùng", ex: "소비에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về tiêu dùng." },
{ w: "생산", r: "saengsan", vi: "sản xuất", ex: "생산이 중요합니다.", exv: "Sản xuất rất quan trọng." },
{ w: "수출액", r: "suchulaek", vi: "kim ngạch xuất khẩu", ex: "우리는 수출액을 배워요.", exv: "Chúng ta học về kim ngạch xuất khẩu." },
{ w: "수입액", r: "suipaek", vi: "kim ngạch nhập khẩu", ex: "수입액에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về kim ngạch nhập khẩu." },
{ w: "무역수지", r: "muyeoksuji", vi: "cán cân thương mại", ex: "무역수지가 중요합니다.", exv: "cán cân thương mại rất quan trọng." },
{ w: "경쟁", r: "gyeongjaeng", vi: "cạnh tranh", ex: "우리는 경쟁을 배워요.", exv: "Chúng ta học về cạnh tranh." },
{ w: "독점", r: "dokjeom", vi: "độc quyền", ex: "독점에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về độc quyền." },
{ w: "투자자", r: "tujaja", vi: "nhà đầu tư", ex: "투자자가 중요합니다.", exv: "nhà đầu tư rất quan trọng." },
{ w: "순이익", r: "suniik", vi: "lợi nhuận ròng", ex: "우리는 순이익을 배워요.", exv: "Chúng ta học về lợi nhuận ròng." },
{ w: "흑자", r: "heukja", vi: "thặng dư", ex: "흑자에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về thặng dư." },
{ w: "디플레이션", r: "dipeulleisyeon", vi: "giảm phát", ex: "디플레이션이 중요합니다.", exv: "giảm phát rất quan trọng." },
{ w: "구직", r: "gujik", vi: "tìm việc", ex: "우리는 구직을 배워요.", exv: "Chúng ta học về tìm việc." }
] },
{ topic: "Khoa học thường thức", cards: [
{ w: "과학기술", r: "gwahak gisul", vi: "khoa học kỹ thuật", ex: "과학기술에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về khoa học kỹ thuật." },
{ w: "자연", r: "jayeon", vi: "tự nhiên", ex: "자연이 중요합니다.", exv: "Tự nhiên rất quan trọng." },
{ w: "우주", r: "uju", vi: "vũ trụ", ex: "우리는 우주를 배워요.", exv: "Chúng ta học về vũ trụ." },
{ w: "행성", r: "haengseong", vi: "hành tinh", ex: "행성에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về hành tinh." },
{ w: "중력", r: "jungnyeok", vi: "trọng lực", ex: "중력이 중요합니다.", exv: "Trọng lực rất quan trọng." },
{ w: "재생에너지", r: "jaesaeng eneoji", vi: "năng lượng tái tạo", ex: "우리는 재생에너지를 배워요.", exv: "Chúng ta học về năng lượng tái tạo." },
{ w: "원자", r: "wonja", vi: "nguyên tử", ex: "원자에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về nguyên tử." },
{ w: "세포", r: "sepo", vi: "tế bào", ex: "세포가 중요합니다.", exv: "Tế bào rất quan trọng." },
{ w: "유전자", r: "yujeonja", vi: "gen", ex: "우리는 유전자를 배워요.", exv: "Chúng ta học về gen." },
{ w: "진화", r: "jinhwa", vi: "tiến hóa", ex: "진화에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về tiến hóa." },
{ w: "기온", r: "gion", vi: "nhiệt độ không khí", ex: "기온이 중요합니다.", exv: "nhiệt độ không khí rất quan trọng." },
{ w: "여진", r: "yeojin", vi: "dư chấn", ex: "우리는 여진을 배워요.", exv: "Chúng ta học về dư chấn." },
{ w: "화산", r: "hwasan", vi: "núi lửa", ex: "화산에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về núi lửa." },
{ w: "해양", r: "haeyang", vi: "đại dương", ex: "해양이 중요합니다.", exv: "Đại dương rất quan trọng." },
{ w: "발견", r: "balgyeon", vi: "phát hiện", ex: "우리는 발견을 배워요.", exv: "Chúng ta học về phát hiện." }
] },
{ topic: "Môi trường và phát triển bền vững", cards: [
{ w: "생태학", r: "saengtaehak", vi: "sinh thái học", ex: "생태학에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về sinh thái học." },
{ w: "자원", r: "jawon", vi: "tài nguyên", ex: "자원이 중요합니다.", exv: "Tài nguyên rất quan trọng." },
{ w: "절약", r: "jeoryak", vi: "tiết kiệm", ex: "우리는 절약을 배워요.", exv: "Chúng ta học về tiết kiệm." },
{ w: "폐기물", r: "pyegimul", vi: "chất thải", ex: "폐기물에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về chất thải." },
{ w: "대기", r: "daegi", vi: "không khí, khí quyển", ex: "대기가 중요합니다.", exv: "Không khí rất quan trọng." },
{ w: "수질", r: "sujil", vi: "chất lượng nước", ex: "우리는 수질을 배워요.", exv: "Chúng ta học về chất lượng nước." },
{ w: "산림", r: "sallim", vi: "rừng", ex: "산림에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về rừng." },
{ w: "보호종", r: "bohojong", vi: "loài được bảo vệ", ex: "보호종이 중요합니다.", exv: "loài được bảo vệ rất quan trọng." },
{ w: "보호", r: "boho", vi: "bảo vệ", ex: "우리는 보호를 배워요.", exv: "Chúng ta học về bảo vệ." },
{ w: "개발", r: "gaebal", vi: "phát triển, khai thác", ex: "개발에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về phát triển." },
{ w: "지속 가능성", r: "jisok ganeungseong", vi: "tính bền vững", ex: "지속 가능성이 중요합니다.", exv: "Tính bền vững rất quan trọng." },
{ w: "재생", r: "jaesaeng", vi: "tái sinh", ex: "우리는 재생을 배워요.", exv: "Chúng ta học về tái sinh." },
{ w: "탄소중립", r: "tanso jungnip", vi: "trung hòa các-bon", ex: "탄소중립에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về trung hòa các-bon." },
{ w: "이상기후", r: "isang gihu", vi: "khí hậu bất thường", ex: "이상기후가 중요합니다.", exv: "khí hậu bất thường rất quan trọng." },
{ w: "대책", r: "daechaek", vi: "đối sách, biện pháp", ex: "우리는 대책을 배워요.", exv: "Chúng ta học về đối sách." }
] },
{ topic: "Giáo dục và nghề nghiệp chuyên sâu", cards: [
{ w: "진로", r: "jinro", vi: "hướng đi nghề nghiệp", ex: "진로에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về hướng đi nghề nghiệp." },
{ w: "진학", r: "jinhak", vi: "học lên cao hơn", ex: "진학이 중요합니다.", exv: "Học lên cao hơn rất quan trọng." },
{ w: "장학제도", r: "janghak jedo", vi: "chế độ học bổng", ex: "우리는 장학제도를 배워요.", exv: "Chúng ta học về chế độ học bổng." },
{ w: "졸업생", r: "joreopsaeng", vi: "sinh viên tốt nghiệp", ex: "졸업생에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về sinh viên tốt nghiệp." },
{ w: "신입생", r: "sinipsaeng", vi: "tân sinh viên", ex: "신입생이 중요합니다.", exv: "tân sinh viên rất quan trọng." },
{ w: "학년", r: "hangnyeon", vi: "năm học", ex: "우리는 학년을 배워요.", exv: "Chúng ta học về năm học." },
{ w: "복수전공", r: "boksu jeongong", vi: "chuyên ngành kép", ex: "복수전공에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về chuyên ngành kép." },
{ w: "면허", r: "myeonheo", vi: "giấy phép hành nghề", ex: "면허가 중요합니다.", exv: "giấy phép hành nghề rất quan trọng." },
{ w: "이력", r: "iryeok", vi: "lý lịch", ex: "우리는 이력을 배워요.", exv: "Chúng ta học về lý lịch." },
{ w: "공개채용", r: "gonggae chaeyong", vi: "tuyển dụng công khai", ex: "공개채용에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về tuyển dụng công khai." },
{ w: "진급", r: "jingeup", vi: "thăng cấp", ex: "진급이 중요합니다.", exv: "thăng cấp rất quan trọng." },
{ w: "임금협상", r: "imgeum hyeopsang", vi: "đàm phán lương", ex: "우리는 임금협상을 배워요.", exv: "Chúng ta học về đàm phán lương." },
{ w: "근무시간", r: "geunmu sigan", vi: "giờ làm việc", ex: "근무시간에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về giờ làm việc." },
{ w: "퇴직연금", r: "toejik yeongeum", vi: "lương hưu thôi việc", ex: "퇴직연금이 중요합니다.", exv: "lương hưu thôi việc rất quan trọng." },
{ w: "실습", r: "silseup", vi: "thực tập", ex: "우리는 실습을 배워요.", exv: "Chúng ta học về thực tập." }
] },
{ topic: "Pháp luật và chính sách", cards: [
{ w: "법령", r: "beomnyeong", vi: "pháp lệnh", ex: "법령에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về pháp lệnh." },
{ w: "대법원", r: "daebeobwon", vi: "tòa án tối cao", ex: "대법원이 중요합니다.", exv: "tòa án tối cao rất quan trọng." },
{ w: "검찰", r: "geomchal", vi: "viện kiểm sát", ex: "우리는 검찰을 배워요.", exv: "Chúng ta học về viện kiểm sát." },
{ w: "변론", r: "byeollon", vi: "biện hộ", ex: "변론에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về biện hộ." },
{ w: "범죄자", r: "beomjoeja", vi: "kẻ phạm tội", ex: "범죄자가 중요합니다.", exv: "kẻ phạm tội rất quan trọng." },
{ w: "처벌", r: "cheobeol", vi: "xử phạt", ex: "우리는 처벌을 배워요.", exv: "Chúng ta học về xử phạt." },
{ w: "약관", r: "yakgwan", vi: "điều khoản hợp đồng", ex: "약관에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về điều khoản hợp đồng." },
{ w: "조항", r: "johang", vi: "điều khoản", ex: "조항이 중요합니다.", exv: "Điều khoản rất quan trọng." },
{ w: "규제", r: "gyuje", vi: "quy định, quản lý", ex: "우리는 규제를 배워요.", exv: "Chúng ta học về quy định." },
{ w: "허가", r: "heoga", vi: "cho phép", ex: "허가에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về cho phép." },
{ w: "금지", r: "geumji", vi: "cấm", ex: "금지가 중요합니다.", exv: "Cấm rất quan trọng." },
{ w: "분쟁", r: "bunjaeng", vi: "tranh chấp", ex: "우리는 분쟁을 배워요.", exv: "Chúng ta học về tranh chấp." },
{ w: "소송", r: "sosong", vi: "kiện tụng", ex: "소송에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về kiện tụng." },
{ w: "증언", r: "jeungeon", vi: "lời khai", ex: "증언이 중요합니다.", exv: "lời khai rất quan trọng." },
{ w: "합의", r: "habui", vi: "thỏa thuận", ex: "우리는 합의를 배워요.", exv: "Chúng ta học về thỏa thuận." }
] },
{ topic: "Sức khỏe cộng đồng và y học thường thức", cards: [
{ w: "예방", r: "yebang", vi: "phòng ngừa", ex: "예방에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về phòng ngừa." },
{ w: "진단", r: "jindan", vi: "chẩn đoán", ex: "진단이 중요합니다.", exv: "Chẩn đoán rất quan trọng." },
{ w: "증상", r: "jeungsang", vi: "triệu chứng", ex: "우리는 증상을 배워요.", exv: "Chúng ta học về triệu chứng." },
{ w: "백신", r: "baeksin", vi: "vắc-xin", ex: "백신에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về vắc-xin." },
{ w: "면역", r: "myeonyeok", vi: "miễn dịch", ex: "면역이 중요합니다.", exv: "Miễn dịch rất quan trọng." },
{ w: "위생", r: "wisaeng", vi: "vệ sinh", ex: "우리는 위생을 배워요.", exv: "Chúng ta học về vệ sinh." },
{ w: "영양", r: "yeongyang", vi: "dinh dưỡng", ex: "영양에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về dinh dưỡng." },
{ w: "비만", r: "biman", vi: "béo phì", ex: "비만이 중요합니다.", exv: "Béo phì rất quan trọng." },
{ w: "스트레스", r: "seuteureseu", vi: "căng thẳng", ex: "우리는 스트레스를 배워요.", exv: "Chúng ta học về căng thẳng." },
{ w: "휴양", r: "hyuyang", vi: "nghỉ dưỡng", ex: "휴양에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về nghỉ dưỡng." },
{ w: "지구력", r: "jiguryok", vi: "sức bền", ex: "지구력이 중요합니다.", exv: "sức bền rất quan trọng." },
{ w: "질병", r: "jilbyeong", vi: "bệnh tật", ex: "우리는 질병을 배워요.", exv: "Chúng ta học về bệnh tật." },
{ w: "물리치료", r: "mulli chiryo", vi: "vật lý trị liệu", ex: "물리치료에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về vật lý trị liệu." },
{ w: "간호", r: "ganho", vi: "chăm sóc, điều dưỡng", ex: "간호가 중요합니다.", exv: "chăm sóc, điều dưỡng rất quan trọng." },
{ w: "의료진", r: "uiryojin", vi: "đội ngũ y tế", ex: "우리는 의료진을 배워요.", exv: "Chúng ta học về đội ngũ y tế." }
] },
{ topic: "Truyền thông và thông tin", cards: [
{ w: "언론", r: "eollon", vi: "báo chí", ex: "언론에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về báo chí." },
{ w: "단독보도", r: "dandok bodo", vi: "đưa tin độc quyền", ex: "단독보도가 중요합니다.", exv: "đưa tin độc quyền rất quan trọng." },
{ w: "칼럼", r: "kalleom", vi: "chuyên mục bình luận", ex: "우리는 칼럼을 배워요.", exv: "Chúng ta học về chuyên mục bình luận." },
{ w: "대담", r: "daedam", vi: "trò chuyện phỏng vấn", ex: "대담에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về trò chuyện phỏng vấn." },
{ w: "홍보", r: "hongbo", vi: "quảng bá", ex: "홍보가 중요합니다.", exv: "quảng bá rất quan trọng." },
{ w: "선전", r: "seonjeon", vi: "tuyên truyền", ex: "우리는 선전을 배워요.", exv: "Chúng ta học về tuyên truyền." },
{ w: "설문조사", r: "seolmun josa", vi: "khảo sát bằng bảng hỏi", ex: "설문조사에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về khảo sát bằng bảng hỏi." },
{ w: "정보", r: "jeongbo", vi: "thông tin", ex: "정보가 중요합니다.", exv: "Thông tin rất quan trọng." },
{ w: "소문", r: "somun", vi: "tin đồn", ex: "우리는 소문을 배워요.", exv: "Chúng ta học về tin đồn." },
{ w: "거짓말", r: "geojinmal", vi: "lời nói dối", ex: "거짓말에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về lời nói dối." },
{ w: "진실", r: "jinsil", vi: "sự thật", ex: "진실이 중요합니다.", exv: "Sự thật rất quan trọng." },
{ w: "기밀", r: "gimil", vi: "bí mật cơ mật", ex: "우리는 기밀을 배워요.", exv: "Chúng ta học về bí mật cơ mật." },
{ w: "공개", r: "gonggae", vi: "công khai", ex: "공개에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về công khai." },
{ w: "녹화방송", r: "nokhwa bangsong", vi: "phát sóng thu sẵn", ex: "녹화방송이 중요합니다.", exv: "phát sóng thu sẵn rất quan trọng." },
{ w: "구독자", r: "gudokja", vi: "người đăng ký", ex: "우리는 구독자를 배워요.", exv: "Chúng ta học về người đăng ký." }
] },
{ topic: "Lịch sử và di sản", cards: [
{ w: "사료", r: "saryo", vi: "sử liệu", ex: "사료에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về sử liệu." },
{ w: "시대", r: "sidae", vi: "thời đại", ex: "시대가 중요합니다.", exv: "Thời đại rất quan trọng." },
{ w: "왕조", r: "wangjo", vi: "triều đại", ex: "우리는 왕조를 배워요.", exv: "Chúng ta học về triều đại." },
{ w: "전쟁", r: "jeonjaeng", vi: "chiến tranh", ex: "전쟁에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về chiến tranh." },
{ w: "평화", r: "pyeonghwa", vi: "hòa bình", ex: "평화가 중요합니다.", exv: "Hòa bình rất quan trọng." },
{ w: "독립", r: "dongnip", vi: "độc lập", ex: "우리는 독립을 배워요.", exv: "Chúng ta học về độc lập." },
{ w: "혁명", r: "hyeongmyeong", vi: "cách mạng", ex: "혁명에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về cách mạng." },
{ w: "유적", r: "yujeok", vi: "di tích", ex: "유적이 중요합니다.", exv: "Di tích rất quan trọng." },
{ w: "전시관", r: "jeonsigwan", vi: "nhà triển lãm", ex: "우리는 전시관을 배워요.", exv: "Chúng ta học về nhà triển lãm." },
{ w: "고궁", r: "gogung", vi: "cung điện cổ", ex: "고궁에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về cung điện cổ." },
{ w: "민요", r: "minyo", vi: "dân ca", ex: "민요가 중요합니다.", exv: "dân ca rất quan trọng." },
{ w: "전설", r: "jeonseol", vi: "truyền thuyết", ex: "우리는 전설을 배워요.", exv: "Chúng ta học về truyền thuyết." },
{ w: "영웅", r: "yeongung", vi: "anh hùng", ex: "영웅에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về anh hùng." },
{ w: "기념", r: "ginyeom", vi: "kỷ niệm", ex: "기념이 중요합니다.", exv: "Kỷ niệm rất quan trọng." },
{ w: "발굴", r: "balgul", vi: "khai quật", ex: "우리는 발굴을 배워요.", exv: "Chúng ta học về khai quật." }
] },
{ topic: "Tâm lý và quan hệ con người (sâu)", cards: [
{ w: "감정", r: "gamjeong", vi: "cảm xúc", ex: "감정에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về cảm xúc." },
{ w: "심리", r: "simni", vi: "tâm lý", ex: "심리가 중요합니다.", exv: "Tâm lý rất quan trọng." },
{ w: "성격", r: "seonggyeok", vi: "tính cách", ex: "우리는 성격을 배워요.", exv: "Chúng ta học về tính cách." },
{ w: "태도", r: "taedo", vi: "thái độ", ex: "태도에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về thái độ." },
{ w: "신용", r: "sinyong", vi: "tín nhiệm", ex: "신용이 중요합니다.", exv: "tín nhiệm rất quan trọng." },
{ w: "배려심", r: "baeryeosim", vi: "lòng quan tâm", ex: "우리는 배려심을 배워요.", exv: "Chúng ta học về lòng quan tâm." },
{ w: "대립", r: "daerip", vi: "đối lập", ex: "대립에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về đối lập." },
{ w: "화합", r: "hwahap", vi: "hòa hợp", ex: "화합이 중요합니다.", exv: "hòa hợp rất quan trọng." },
{ w: "동감", r: "donggam", vi: "đồng cảm", ex: "우리는 동감을 배워요.", exv: "Chúng ta học về đồng cảm." },
{ w: "외로움", r: "oeroum", vi: "nỗi cô đơn", ex: "외로움에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về nỗi cô đơn." },
{ w: "자존감", r: "jajongam", vi: "lòng tự trọng", ex: "자존감이 중요합니다.", exv: "Lòng tự trọng rất quan trọng." },
{ w: "인내", r: "innae", vi: "kiên nhẫn", ex: "우리는 인내를 배워요.", exv: "Chúng ta học về kiên nhẫn." },
{ w: "용기", r: "yonggi", vi: "dũng khí", ex: "용기에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về dũng khí." },
{ w: "겸손", r: "gyeomson", vi: "khiêm tốn", ex: "겸손이 중요합니다.", exv: "Khiêm tốn rất quan trọng." },
{ w: "정직", r: "jeongjik", vi: "trung thực", ex: "우리는 정직을 배워요.", exv: "Chúng ta học về trung thực." }
] },
{ topic: "Ngôn ngữ và diễn đạt trừu tượng", cards: [
{ w: "표현력", r: "pyohyeonnyeok", vi: "năng lực biểu đạt", ex: "표현력에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về năng lực biểu đạt." },
{ w: "의미", r: "uimi", vi: "ý nghĩa", ex: "의미가 중요합니다.", exv: "Ý nghĩa rất quan trọng." },
{ w: "뉘앙스", r: "nwianseu", vi: "sắc thái", ex: "우리는 뉘앙스를 배워요.", exv: "Chúng ta học về sắc thái." },
{ w: "비유", r: "biyu", vi: "ví von, ẩn dụ", ex: "비유에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về ví von." },
{ w: "속담", r: "sokdam", vi: "tục ngữ", ex: "속담이 중요합니다.", exv: "Tục ngữ rất quan trọng." },
{ w: "관용구", r: "gwanyonggu", vi: "thành ngữ", ex: "우리는 관용구를 배워요.", exv: "Chúng ta học về thành ngữ." },
{ w: "어휘력", r: "eohwiryeok", vi: "vốn từ", ex: "어휘력에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về vốn từ." },
{ w: "어법", r: "eobeop", vi: "ngữ pháp", ex: "어법이 중요합니다.", exv: "ngữ pháp rất quan trọng." },
{ w: "발성", r: "balseong", vi: "phát giọng", ex: "우리는 발성을 배워요.", exv: "Chúng ta học về phát giọng." },
{ w: "억양", r: "eogyang", vi: "ngữ điệu", ex: "억양에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về ngữ điệu." },
{ w: "담화", r: "damhwa", vi: "diễn ngôn", ex: "담화가 중요합니다.", exv: "diễn ngôn rất quan trọng." },
{ w: "연설", r: "yeonseol", vi: "diễn văn", ex: "우리는 연설을 배워요.", exv: "Chúng ta học về diễn văn." },
{ w: "논쟁", r: "nonjaeng", vi: "tranh luận", ex: "논쟁에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về tranh luận." },
{ w: "설득", r: "seolduk", vi: "thuyết phục", ex: "설득이 중요합니다.", exv: "Thuyết phục rất quan trọng." },
{ w: "개요", r: "gaeyo", vi: "khái quát", ex: "우리는 개요를 배워요.", exv: "Chúng ta học về khái quát." }
] },
{ topic: "Đô thị và đời sống hiện đại", cards: [
{ w: "대도시", r: "daedosi", vi: "thành phố lớn", ex: "대도시에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về thành phố lớn." },
{ w: "인구밀도", r: "ingu mildo", vi: "mật độ dân số", ex: "인구밀도가 중요합니다.", exv: "mật độ dân số rất quan trọng." },
{ w: "교통", r: "gyotong", vi: "giao thông", ex: "우리는 교통을 배워요.", exv: "Chúng ta học về giao thông." },
{ w: "주거", r: "jugeo", vi: "nơi ở", ex: "주거에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về nơi ở." },
{ w: "임대", r: "imdae", vi: "cho thuê", ex: "임대가 중요합니다.", exv: "Cho thuê rất quan trọng." },
{ w: "이사", r: "isa", vi: "chuyển nhà", ex: "우리는 이사를 배워요.", exv: "Chúng ta học về chuyển nhà." },
{ w: "오피스텔", r: "opiseutel", vi: "căn hộ văn phòng", ex: "오피스텔에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về căn hộ văn phòng." },
{ w: "편의점", r: "pyeonuijeom", vi: "cửa hàng tiện lợi", ex: "편의점이 중요합니다.", exv: "Cửa hàng tiện lợi rất quan trọng." },
{ w: "배달", r: "baedal", vi: "giao hàng", ex: "우리는 배달을 배워요.", exv: "Chúng ta học về giao hàng." },
{ w: "공유", r: "gongyu", vi: "chia sẻ, dùng chung", ex: "공유에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về dùng chung." },
{ w: "디지털", r: "dijeoteol", vi: "kỹ thuật số", ex: "디지털이 중요합니다.", exv: "Kỹ thuật số rất quan trọng." },
{ w: "오프라인", r: "opeurain", vi: "ngoại tuyến", ex: "우리는 오프라인을 배워요.", exv: "Chúng ta học về ngoại tuyến." },
{ w: "플랫폼", r: "peullaetpom", vi: "nền tảng", ex: "플랫폼에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về nền tảng." },
{ w: "머신러닝", r: "meosin reoning", vi: "học máy", ex: "머신러닝이 중요합니다.", exv: "học máy rất quan trọng." },
{ w: "자율주행", r: "jayul juhaeng", vi: "tự lái", ex: "우리는 자율주행을 배워요.", exv: "Chúng ta học về tự lái." }
] },
{ topic: "Doanh nghiệp và quản lý", cards: [
{ w: "기업", r: "gieop", vi: "doanh nghiệp", ex: "기업에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về doanh nghiệp." },
{ w: "경영진", r: "gyeongyeongjin", vi: "ban lãnh đạo", ex: "경영진이 중요합니다.", exv: "ban lãnh đạo rất quan trọng." },
{ w: "전략", r: "jeollyak", vi: "chiến lược", ex: "우리는 전략을 배워요.", exv: "Chúng ta học về chiến lược." },
{ w: "목표치", r: "mokpyochi", vi: "chỉ tiêu", ex: "목표치에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về chỉ tiêu." },
{ w: "성과", r: "seonggwa", vi: "thành quả", ex: "성과가 중요합니다.", exv: "Thành quả rất quan trọng." },
{ w: "평가", r: "pyeongga", vi: "đánh giá", ex: "우리는 평가를 배워요.", exv: "Chúng ta học về đánh giá." },
{ w: "총무과", r: "chongmugwa", vi: "phòng tổng vụ", ex: "총무과에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về phòng tổng vụ." },
{ w: "노조", r: "nojo", vi: "công đoàn", ex: "노조가 중요합니다.", exv: "Công đoàn rất quan trọng." },
{ w: "임금", r: "imgeum", vi: "tiền lương", ex: "우리는 임금을 배워요.", exv: "Chúng ta học về tiền lương." },
{ w: "국민연금", r: "gungmin yeongeum", vi: "lương hưu quốc dân", ex: "국민연금에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về lương hưu quốc dân." },
{ w: "창업", r: "changup", vi: "khởi nghiệp", ex: "창업이 중요합니다.", exv: "Khởi nghiệp rất quan trọng." },
{ w: "판촉", r: "panchok", vi: "xúc tiến bán hàng", ex: "우리는 판촉을 배워요.", exv: "Chúng ta học về xúc tiến bán hàng." },
{ w: "브랜드", r: "beuraendeu", vi: "thương hiệu", ex: "브랜드에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về thương hiệu." },
{ w: "우수고객", r: "usu gogaek", vi: "khách hàng ưu tú", ex: "우수고객이 중요합니다.", exv: "khách hàng ưu tú rất quan trọng." },
{ w: "품질", r: "pumjil", vi: "chất lượng", ex: "우리는 품질을 배워요.", exv: "Chúng ta học về chất lượng." }
] },
{ topic: "Khoa học xã hội: dân số, gia đình hiện đại", cards: [
{ w: "세대", r: "sedae", vi: "thế hệ", ex: "세대에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về thế hệ." },
{ w: "고령", r: "goryeong", vi: "cao tuổi", ex: "고령이 중요합니다.", exv: "Cao tuổi rất quan trọng." },
{ w: "고령사회", r: "goryeong sahoe", vi: "xã hội già hóa", ex: "우리는 고령사회를 배워요.", exv: "Chúng ta học về xã hội già hóa." },
{ w: "결혼", r: "gyeolhon", vi: "kết hôn", ex: "결혼에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về kết hôn." },
{ w: "재혼", r: "jaehon", vi: "tái hôn", ex: "재혼이 중요합니다.", exv: "tái hôn rất quan trọng." },
{ w: "육아휴직", r: "yuga hyujik", vi: "nghỉ chăm con", ex: "우리는 육아휴직을 배워요.", exv: "Chúng ta học về nghỉ chăm con." },
{ w: "교육", r: "gyoyuk", vi: "giáo dục", ex: "교육에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về giáo dục." },
{ w: "청소년", r: "cheongsonyeon", vi: "thanh thiếu niên", ex: "청소년이 중요합니다.", exv: "Thanh thiếu niên rất quan trọng." },
{ w: "노인", r: "noin", vi: "người già", ex: "우리는 노인을 배워요.", exv: "Chúng ta học về người già." },
{ w: "아동", r: "adong", vi: "trẻ em", ex: "아동에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về trẻ em." },
{ w: "여성", r: "yeoseong", vi: "phụ nữ", ex: "여성이 중요합니다.", exv: "Phụ nữ rất quan trọng." },
{ w: "남성", r: "namseong", vi: "nam giới", ex: "우리는 남성을 배워요.", exv: "Chúng ta học về nam giới." },
{ w: "다문화가정", r: "damunhwa gajeong", vi: "gia đình đa văn hóa", ex: "다문화가정에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về gia đình đa văn hóa." },
{ w: "이민자", r: "iminja", vi: "người nhập cư", ex: "이민자가 중요합니다.", exv: "người nhập cư rất quan trọng." },
{ w: "빈곤", r: "bingon", vi: "nghèo khó", ex: "우리는 빈곤을 배워요.", exv: "Chúng ta học về nghèo khó." }
] },
{ topic: "Nghệ thuật biểu diễn và văn học", cards: [
{ w: "무대미술", r: "mudae misul", vi: "mỹ thuật sân khấu", ex: "무대미술에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về mỹ thuật sân khấu." },
{ w: "주연", r: "juyeon", vi: "vai chính", ex: "주연이 중요합니다.", exv: "vai chính rất quan trọng." },
{ w: "연출", r: "yeonchul", vi: "dàn dựng", ex: "우리는 연출을 배워요.", exv: "Chúng ta học về dàn dựng." },
{ w: "각본", r: "gakbon", vi: "kịch bản", ex: "각본에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về kịch bản." },
{ w: "촬영", r: "chwaryeong", vi: "quay phim", ex: "촬영이 중요합니다.", exv: "Quay phim rất quan trọng." },
{ w: "성악", r: "seongak", vi: "thanh nhạc", ex: "우리는 성악을 배워요.", exv: "Chúng ta học về thanh nhạc." },
{ w: "바이올린", r: "baiollin", vi: "vĩ cầm", ex: "바이올린에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về vĩ cầm." },
{ w: "합창", r: "hapchang", vi: "hợp xướng", ex: "합창이 중요합니다.", exv: "hợp xướng rất quan trọng." },
{ w: "발레", r: "balle", vi: "ba-lê", ex: "우리는 발레를 배워요.", exv: "Chúng ta học về ba-lê." },
{ w: "시집", r: "sijip", vi: "tập thơ", ex: "시집에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về tập thơ." },
{ w: "소설가", r: "soseolga", vi: "tiểu thuyết gia", ex: "소설가가 중요합니다.", exv: "tiểu thuyết gia rất quan trọng." },
{ w: "독자", r: "dokja", vi: "độc giả", ex: "우리는 독자를 배워요.", exv: "Chúng ta học về độc giả." },
{ w: "번역", r: "beonyeok", vi: "dịch thuật", ex: "번역에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về dịch thuật." },
{ w: "원작", r: "wonjak", vi: "tác phẩm gốc", ex: "원작이 중요합니다.", exv: "Tác phẩm gốc rất quan trọng." },
{ w: "비평", r: "bipyeong", vi: "phê bình văn nghệ", ex: "우리는 비평을 배워요.", exv: "Chúng ta học về phê bình văn nghệ." }
] },
{ topic: "Du lịch và giao lưu quốc tế", cards: [
{ w: "출입국", r: "churipguk", vi: "xuất nhập cảnh", ex: "출입국에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về xuất nhập cảnh." },
{ w: "취업비자", r: "chwieop bija", vi: "thị thực lao động", ex: "취업비자가 중요합니다.", exv: "thị thực lao động rất quan trọng." },
{ w: "외환", r: "oehwan", vi: "ngoại hối", ex: "우리는 외환을 배워요.", exv: "Chúng ta học về ngoại hối." },
{ w: "호스텔", r: "hoseutel", vi: "nhà trọ tập thể", ex: "호스텔에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về nhà trọ tập thể." },
{ w: "교통비", r: "gyotongbi", vi: "phí đi lại", ex: "교통비가 중요합니다.", exv: "Phí đi lại rất quan trọng." },
{ w: "여행가이드", r: "yeohaeng gaideu", vi: "hướng dẫn viên du lịch", ex: "우리는 여행가이드를 배워요.", exv: "Chúng ta học về hướng dẫn viên du lịch." },
{ w: "패키지투어", r: "paekiji tueo", vi: "tour trọn gói", ex: "패키지투어에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về tour trọn gói." },
{ w: "명승지", r: "myeongseungji", vi: "thắng cảnh", ex: "명승지가 중요합니다.", exv: "thắng cảnh rất quan trọng." },
{ w: "축제기간", r: "chukje gigan", vi: "thời gian lễ hội", ex: "우리는 축제기간을 배워요.", exv: "Chúng ta học về thời gian lễ hội." },
{ w: "체험", r: "chejeom", vi: "trải nghiệm", ex: "체험에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về trải nghiệm." },
{ w: "교류", r: "gyoryu", vi: "giao lưu", ex: "교류가 중요합니다.", exv: "Giao lưu rất quan trọng." },
{ w: "교환프로그램", r: "gyohwan peurogeuraem", vi: "chương trình trao đổi", ex: "우리는 교환프로그램을 배워요.", exv: "Chúng ta học về chương trình trao đổi." },
{ w: "어학", r: "eohak", vi: "ngoại ngữ", ex: "어학에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về ngoại ngữ." },
{ w: "통역", r: "tongyeok", vi: "phiên dịch", ex: "통역이 중요합니다.", exv: "Phiên dịch rất quan trọng." },
{ w: "문화재", r: "munhwajae", vi: "di sản văn hóa", ex: "우리는 문화재를 배워요.", exv: "Chúng ta học về di sản văn hóa." }
] },
{ topic: "Tương lai, đổi mới và thách thức toàn cầu", cards: [
{ w: "미래", r: "mirae", vi: "tương lai", ex: "미래에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về tương lai." },
{ w: "혁신", r: "hyeoksin", vi: "đổi mới", ex: "혁신이 중요합니다.", exv: "Đổi mới rất quan trọng." },
{ w: "발명", r: "balmyeong", vi: "phát minh", ex: "우리는 발명을 배워요.", exv: "Chúng ta học về phát minh." },
{ w: "특허", r: "teukheo", vi: "bằng sáng chế", ex: "특허에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về bằng sáng chế." },
{ w: "자동화", r: "jadonghwa", vi: "tự động hóa", ex: "자동화가 중요합니다.", exv: "Tự động hóa rất quan trọng." },
{ w: "빅데이터", r: "bik deiteo", vi: "dữ liệu lớn", ex: "우리는 빅데이터를 배워요.", exv: "Chúng ta học về dữ liệu lớn." },
{ w: "보안시스템", r: "boan siseutem", vi: "hệ thống bảo mật", ex: "보안시스템에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về hệ thống bảo mật." },
{ w: "사이버공격", r: "saibeo gonggyeok", vi: "tấn công mạng", ex: "사이버공격이 중요합니다.", exv: "tấn công mạng rất quan trọng." },
{ w: "기후위기", r: "gihu wigi", vi: "khủng hoảng khí hậu", ex: "우리는 기후위기를 배워요.", exv: "Chúng ta học về khủng hoảng khí hậu." },
{ w: "재난", r: "jaenan", vi: "thảm họa", ex: "재난에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về thảm họa." },
{ w: "협력", r: "hyeopryeok", vi: "hợp tác", ex: "협력이 중요합니다.", exv: "Hợp tác rất quan trọng." },
{ w: "도전", r: "dojeon", vi: "thử thách", ex: "우리는 도전을 배워요.", exv: "Chúng ta học về thử thách." },
{ w: "가능성", r: "ganeungseong", vi: "khả năng", ex: "가능성에 대해 이야기해 봅시다.", exv: "Chúng ta hãy cùng nói về khả năng." },
{ w: "한계", r: "hangye", vi: "giới hạn", ex: "한계가 중요합니다.", exv: "Giới hạn rất quan trọng." },
{ w: "전망", r: "jeonmang", vi: "triển vọng", ex: "우리는 전망을 배워요.", exv: "Chúng ta học về triển vọng." }
] }
];
var TP_GRAMMAR_EXPAND16_L5 = [
{ name: "Nhấn mạnh -(이)야말로 — 'chính là'", level: "TOPIK II", explain: "Ví dụ trước: '이 책이야말로 올해 최고의 책입니다.' (Chính cuốn sách này mới là cuốn sách hay nhất năm nay.) '노력이야말로 성공의 열쇠입니다.' (Chính nỗ lực mới là chìa khóa của thành công.) Quy tắc: danh từ + (이)야말로 để nhấn mạnh 'chính cái này, không phải cái khác'. Sau phụ âm dùng 이야말로, sau nguyên âm dùng 야말로. Dùng khi muốn khẳng định mạnh một điều, thường trong văn viết và bài luận.", quiz: [
{ q: "Điền đúng: '이 책___ 올해 최고의 책입니다.' (chính cuốn sách này)", o: ["이야말로", "이라도", "이면"], a: 0, why: "책 kết thúc bằng phụ âm ㄱ nên dùng 이야말로 để nhấn mạnh 'chính là'." },
{ q: "Điền đúng: '노력___ 성공의 열쇠입니다.' (chính nỗ lực)", o: ["이야말로", "이라도", "에서"], a: 0, why: "력 kết thúc bằng phụ âm ㄱ nên dùng 이야말로 để nhấn mạnh 'chính là'." },
{ q: "Chọn câu đúng với 'chính người này mới là bạn thật sự':", o: ["이 사람이야말로 진짜 친구입니다.", "이 사람은 친구입니다.", "이 사람도 친구입니다."], a: 0, why: "람 kết thúc bằng phụ âm ㅁ nên dùng 이야말로: 'chính người này'." },
{ q: "Chọn câu đúng với 'chính thời gian mới là thuốc tốt nhất':", o: ["시간이야말로 최고의 약입니다.", "시간도 약입니다.", "시간에 약입니다."], a: 0, why: "간 kết thúc bằng phụ âm ㄴ nên dùng 이야말로: 'chính thời gian'." },
{ q: "'노력이야말로 성공의 열쇠입니다.' nghĩa là gì?", o: ["Chính nỗ lực mới là chìa khóa của thành công.", "Nỗ lực cũng là chìa khóa.", "Nỗ lực là thành công."], a: 0, why: "(이)야말로 nhấn mạnh 'chính ... mới là'." },
{ q: "Điền đúng: '이 도시___ 제가 가장 좋아하는 도시입니다.'", o: ["야말로", "이라도", "부터"], a: 0, why: "시 kết thúc bằng nguyên âm ㅣ nên dùng 야말로." }
] },
{ name: "Đảo trật tự để nhấn mạnh", level: "TOPIK II", explain: "Ví dụ trước: '저는 어제 친구를 만났어요.' (Hôm qua tôi đã gặp bạn.) → '친구를 저는 어제 만났어요.' (Bạn — chính bạn — là người tôi gặp hôm qua.) Quy tắc: tiếng Hàn khá tự do về thứ tự từ; đưa thành phần muốn nhấn lên trước, tiểu từ (을/를, 에, 에서...) giữ nguyên vai trò nên nghĩa gốc không đổi, chỉ đổi điểm nhấn. Cách này hay gặp trong văn nói và văn viết nhấn mạnh, nhưng đừng lạm dụng trong văn trang trọng.", quiz: [
{ q: "Câu gốc: '저는 어제 친구를 만났어요.' Muốn nhấn mạnh 'bạn' thì đưa thành phần nào lên trước?", o: ["친구를", "어제", "저는"], a: 0, why: "친구를 (bạn + tiểu từ tân ngữ) đưa lên trước thì điểm nhấn rơi vào 'bạn'." },
{ q: "'책을 저는 어제 읽었어요.' — thành phần được nhấn là gì?", o: ["Sách", "Hôm qua", "Tôi"], a: 0, why: "책을 đứng đầu câu nên được nhấn mạnh; nghĩa gốc vẫn là 'tôi đã đọc sách hôm qua'." },
{ q: "Đảo trật tự có làm đổi vai trò ngữ pháp của từ không?", o: ["Không, tiểu từ giữ nguyên vai trò, chỉ đổi điểm nhấn.", "Có, tân ngữ thành chủ ngữ.", "Có, câu thành câu hỏi."], a: 0, why: "Tiểu từ (을/를, 이/가, 에...) mới quyết định vai trò, thứ tự chỉ đổi điểm nhấn." },
{ q: "Muốn nhấn mạnh 'ở Seoul' trong câu '저는 서울에서 공부해요.' thì viết:", o: ["서울에서 저는 공부해요.", "저는 공부해요 서울에서.", "서울 저는 에서 공부해요."], a: 0, why: "서울에서 đưa lên đầu câu để nhấn mạnh nơi chốn; tiểu từ 에서 giữ nguyên." },
{ q: "Câu nào nhấn mạnh 'ngày mai'?", o: ["내일 저는 학교에 가요.", "저는 학교에 가요.", "저는 내일 가요 학교에."], a: 0, why: "내일 đứng đầu câu nên được nhấn mạnh." },
{ q: "Khi nào KHÔNG nên đảo trật tự tùy ý?", o: ["Trong văn bản trang trọng, cần giữ trật tự chuẩn cho rõ ràng.", "Trong hội thoại thân mật.", "Khi muốn nhấn mạnh."], a: 0, why: "Văn trang trọng ưu tiên rõ ràng, trật tự chuẩn; đảo trật tự chủ yếu để nhấn mạnh trong văn nói và văn viết tự do." }
] },
{ name: "Văn viết trang trọng -기에 — 'vì ... nên'", level: "TOPIK II", explain: "Ví dụ trước: '비가 오기에 우산을 가져갔습니다.' (Vì trời mưa nên tôi đã mang ô.) '시간이 부족하기에 내일 다시 만나겠습니다.' (Vì không đủ thời gian nên chúng ta sẽ gặp lại vào ngày mai.) Quy tắc: động từ/tính từ + -기에 để nêu lý do trong văn viết trang trọng (báo cáo, thư, bài luận). Khác với -어서 trong văn nói: -기에 trang trọng hơn, hay đi với câu kết thúc trang trọng (-습니다/-겠습니다). Dạng phủ định: -지 않기에.", quiz: [
{ q: "Điền đúng: '비가 오___ 우산을 가져갔습니다.' (văn viết trang trọng)", o: ["기에", "지만", "고"], a: 0, why: "오다 + 기에 = 오기에: vì trời mưa nên... (văn viết trang trọng)." },
{ q: "'시간이 부족하기에 내일 다시 만나겠습니다.' nghĩa là gì?", o: ["Vì không đủ thời gian nên chúng ta sẽ gặp lại vào ngày mai.", "Dù không đủ thời gian, chúng ta vẫn gặp nhau.", "Thời gian đủ nên gặp nhau."], a: 0, why: "-기에 nêu lý do: 부족하기에 = vì không đủ." },
{ q: "Điền đúng: '날씨가 춥___ 두꺼운 옷을 입었습니다.'", o: ["기에", "지만", "거나"], a: 0, why: "춥다 + 기에 = 춥기에: vì lạnh nên mặc áo dày." },
{ q: "Dạng phủ định trang trọng của 'không đi' + -기에 là:", o: ["가지 않기에", "가지 않지만", "가지 않고"], a: 0, why: "-지 않기에 là dạng phủ định của -기에." },
{ q: "Câu nào dùng -기에 ĐÚNG trong văn viết trang trọng?", o: ["자료가 부족하기에 조사를 계속하겠습니다.", "자료가 부족하지만 조사를 계속하겠습니다.", "자료가 부족하고 조사를 계속하겠습니다."], a: 0, why: "부족하기에 nêu lý do trang trọng; 지만 là 'nhưng', 고 là 'và'." },
{ q: "-기에 khác -어서 ở điểm nào?", o: ["-기에 trang trọng hơn, dùng trong văn viết; -어서 thân mật hơn.", "-기에 chỉ dùng trong câu hỏi.", "-기에 nghĩa là 'nhưng'."], a: 0, why: "Cả hai đều nêu lý do, nhưng -기에 thuộc văn viết trang trọng." }
] },
{ name: "Liên kết luận điểm: 한편 / 반면에 / 따라서 / 결론적으로", level: "TOPIK II", explain: "Ví dụ trước: '한편, 젊은 세대는 온라인 교육을 선호합니다.' (Mặt khác, thế hệ trẻ thích học trực tuyến.) '따라서 정부는 대책을 마련해야 합니다.' (Do đó chính phủ cần đưa ra đối sách.) '결론적으로, 교육은 사회의 미래입니다.' (Tóm lại, giáo dục là tương lai của xã hội.) Quy tắc: 한편 = mặt khác (thêm góc nhìn); 반면에 = ngược lại (đối lập); 따라서 = do đó (kết quả, suy ra); 결론적으로 = tóm lại (kết luận bài). Bốn từ này là khung xương của một bài luận: mở góc nhìn mới, đối chiếu, suy ra, kết luận.", quiz: [
{ q: "Điền đúng: '___, 젊은 세대는 온라인 교육을 선호합니다.' (thêm góc nhìn khác)", o: ["한편", "따라서", "결론적으로"], a: 0, why: "한편 = mặt khác, dùng để thêm một góc nhìn mới." },
{ q: "Điền đúng: '도시의 인구는 늘고 있습니다. ___, 시골의 인구는 줄고 있습니다.' (đối lập)", o: ["반면에", "따라서", "한편"], a: 0, why: "반면에 = ngược lại, dùng khi hai vế đối lập nhau." },
{ q: "Điền đúng: '___ 정부는 대책을 마련해야 합니다.' (suy ra từ lý do đã nêu)", o: ["따라서", "반면에", "한편"], a: 0, why: "따라서 = do đó, dùng để suy ra kết luận/hành động từ lý do trước đó." },
{ q: "Từ nào dùng ở câu cuối bài luận để kết luận?", o: ["결론적으로", "한편", "반면에"], a: 0, why: "결론적으로 = tóm lại, dùng để kết luận bài." },
{ q: "'한 회사는 이익이 늘었습니다. 반면에 다른 회사는 손실이 늘었습니다.' — 반면에 cho biết:", o: ["Hai công ty trái ngược nhau.", "Hai công ty giống nhau.", "Công ty thứ hai suy ra từ công ty thứ nhất."], a: 0, why: "반면에 nối hai sự việc đối lập." },
{ q: "Sắp xếp đúng khung bài luận: (1) nêu vấn đề, (2) ___, (3) kết luận.", o: ["한편 — 따라서 — 결론적으로", "결론적으로 — 한편 — 따라서", "따라서 — 결론적으로 — 한편"], a: 0, why: "Khung chuẩn: thêm góc nhìn (한편), suy ra (따라서), kết luận (결론적으로)." }
] }
];
var TP_LISTEN_EXPAND16_L5 = [
{ part: 2, title: "Nghe: tranh luận về học trực tuyến", script: "남자: 온라인 교육에 대해 어떻게 생각해요? 여자: 저는 편리하다고 생각해요. 집에서 공부할 수 있으니까요. 남자: 그렇지만 집중하기 어려워요.", scriptv: "Nam: Bạn nghĩ gì về học trực tuyến? Nữ: Tôi thấy tiện lợi. Vì có thể học ở nhà. Nam: Nhưng khó tập trung.", qs: [
{ q: "Người nữ nghĩ học trực tuyến thế nào?", o: ["Tiện lợi", "Khó khăn", "Buồn chán", "Đắt đỏ"], a: 0, why: "편리하다고 생각해요: nghĩ là tiện lợi." },
{ q: "Vì sao người nữ thấy tiện lợi?", o: ["Vì có thể học ở nhà", "Vì rẻ", "Vì có nhiều bạn", "Vì giáo viên giỏi"], a: 0, why: "집에서 공부할 수 있으니까요: vì có thể học ở nhà." },
{ q: "Người nam lo điều gì?", o: ["Khó tập trung", "Mất tiền", "Không có sách", "Đi lại xa"], a: 0, why: "집중하기 어려워요: khó tập trung." }
] },
{ part: 2, title: "Nghe: phỏng vấn về nghề nghiệp", script: "기자: 진로를 어떻게 정했어요? 여자: 저는 어릴 때부터 책을 좋아했어요. 그래서 작가가 되고 싶었어요. 기자: 지금은 만족해요? 여자: 네, 매일 글을 쓰는 것이 행복해요.", scriptv: "Phóng viên: Bạn đã chọn hướng đi nghề nghiệp thế nào? Nữ: Từ nhỏ tôi đã thích sách. Vì vậy tôi muốn thành tác giả. Phóng viên: Bây giờ bạn có hài lòng không? Nữ: Có, mỗi ngày được viết lách khiến tôi hạnh phúc.", qs: [
{ q: "Người nữ thích gì từ nhỏ?", o: ["Sách", "Âm nhạc", "Thể thao", "Du lịch"], a: 0, why: "어릴 때부터 책을 좋아했어요: từ nhỏ đã thích sách." },
{ q: "Người nữ muốn trở thành gì?", o: ["Tác giả", "Giáo viên", "Bác sĩ", "Ca sĩ"], a: 0, why: "작가가 되고 싶었어요: muốn thành tác giả." },
{ q: "Bây giờ người nữ cảm thấy thế nào?", o: ["Hạnh phúc khi được viết mỗi ngày", "Mệt mỏi", "Buồn chán", "Muốn đổi nghề"], a: 0, why: "매일 글을 쓰는 것이 행복해요: mỗi ngày viết lách thì hạnh phúc." }
] },
{ part: 3, title: "Nghe: thảo luận về môi trường", script: "남자: 쓰레기 문제를 어떻게 해결할까요? 여자: 먼저 쓰레기를 줄여야 해요. 그리고 재활용을 잘해야 합니다. 남자: 맞아요. 저는 집에서 쓰레기를 나눠서 버려요. 여자: 좋은 방법이에요. 모두가 참여해야 합니다.", scriptv: "Nam: Làm sao giải quyết vấn đề rác? Nữ: Trước hết phải giảm rác. Và phải tái chế tốt. Nam: Đúng vậy. Tôi ở nhà phân loại rác rồi mới vứt. Nữ: Cách hay đấy. Mọi người đều phải tham gia.", qs: [
{ q: "Người nữ cho rằng trước hết phải làm gì?", o: ["Giảm rác", "Đốt rác", "Chôn rác", "Mua thêm thùng rác"], a: 0, why: "먼저 쓰레기를 줄여야 해요: trước hết phải giảm rác." },
{ q: "Người nam làm gì ở nhà?", o: ["Phân loại rác rồi mới vứt", "Đốt rác", "Bán rác", "Không vứt rác"], a: 0, why: "쓰레기를 나눠서 버려요: phân loại rác rồi vứt." },
{ q: "Người nữ kết luận thế nào?", o: ["Mọi người đều phải tham gia", "Chỉ chính phủ phải làm", "Không cần làm gì", "Chỉ cần tái chế"], a: 0, why: "모두가 참여해야 합니다: mọi người đều phải tham gia." }
] },
{ part: 3, title: "Nghe: nói chuyện về sức khỏe cộng đồng", script: "여자: 요즘 스트레스가 많아요. 남자: 저도 그래요. 운동을 하면 좋아요. 여자: 시간이 없어요. 남자: 하루 30분만 걸어도 도움이 됩니다. 여자: 그래요? 그럼 오늘부터 걸어 볼게요.", scriptv: "Nữ: Dạo này tôi căng thẳng nhiều. Nam: Tôi cũng vậy. Tập thể dục thì tốt. Nữ: Tôi không có thời gian. Nam: Mỗi ngày chỉ đi bộ 30 phút thôi cũng có ích. Nữ: Thật sao? Vậy từ hôm nay tôi sẽ thử đi bộ.", qs: [
{ q: "Người nữ đang gặp vấn đề gì?", o: ["Căng thẳng nhiều", "Mất ngủ", "Đau chân", "Cảm lạnh"], a: 0, why: "스트레스가 많아요: căng thẳng nhiều." },
{ q: "Người nam khuyên gì?", o: ["Mỗi ngày đi bộ 30 phút", "Uống thuốc", "Nghỉ việc", "Ăn nhiều hơn"], a: 0, why: "하루 30분만 걸어도 도움이 됩니다: mỗi ngày đi bộ 30 phút cũng có ích." },
{ q: "Người nữ quyết định gì?", o: ["Từ hôm nay sẽ thử đi bộ", "Đi khám bác sĩ", "Nghỉ ngơi một tháng", "Không làm gì"], a: 0, why: "오늘부터 걸어 볼게요: từ hôm nay sẽ thử đi bộ." }
] },
{ part: 3, title: "Nghe: bàn về giá cả và tiêu dùng", script: "남자: 요즘 물가가 많이 올랐어요. 여자: 맞아요. 지난달보다 음식값이 비싸졌어요. 남자: 그래서 저는 집에서 밥을 먹어요. 여자: 저도 그래요. 외식을 줄이면 돈을 아낄 수 있어요.", scriptv: "Nam: Dạo này mức giá chung tăng nhiều. Nữ: Đúng vậy. Giá đồ ăn đắt hơn tháng trước. Nam: Vì vậy tôi ăn cơm ở nhà. Nữ: Tôi cũng vậy. Giảm ăn ngoài thì tiết kiệm được tiền.", qs: [
{ q: "Hai người đang nói về điều gì?", o: ["Giá cả tăng", "Thời tiết", "Du lịch", "Học tập"], a: 0, why: "물가가 많이 올랐어요: mức giá chung tăng nhiều." },
{ q: "Người nam làm gì để đối phó?", o: ["Ăn cơm ở nhà", "Đi chợ xa", "Không ăn cơm", "Vay tiền"], a: 0, why: "집에서 밥을 먹어요: ăn cơm ở nhà." },
{ q: "Người nữ cho rằng giảm ăn ngoài thì sao?", o: ["Tiết kiệm được tiền", "Tốn nhiều tiền hơn", "Không ngon", "Mất thời gian"], a: 0, why: "외식을 줄이면 돈을 아낄 수 있어요: giảm ăn ngoài thì tiết kiệm được tiền." }
] },
{ part: 3, title: "Nghe: kế hoạch du học", script: "남자: 유학을 가고 싶어요. 여자: 어느 나라에 가고 싶어요? 남자: 한국에 가고 싶어요. 한국어를 더 잘하고 싶으니까요. 여자: 비자와 여권을 먼저 준비하세요. 남자: 네, 이번 주에 준비할게요.", scriptv: "Nam: Tôi muốn đi du học. Nữ: Bạn muốn đi nước nào? Nam: Tôi muốn đi Hàn Quốc. Vì tôi muốn giỏi tiếng Hàn hơn. Nữ: Hãy chuẩn bị thị thực và hộ chiếu trước. Nam: Vâng, tuần này tôi sẽ chuẩn bị.", qs: [
{ q: "Người nam muốn đi đâu?", o: ["Hàn Quốc", "Nhật Bản", "Mỹ", "Việt Nam"], a: 0, why: "한국에 가고 싶어요: muốn đi Hàn Quốc." },
{ q: "Vì sao người nam muốn đi Hàn Quốc?", o: ["Vì muốn giỏi tiếng Hàn hơn", "Vì muốn làm việc", "Vì muốn du lịch", "Vì có người thân"], a: 0, why: "한국어를 더 잘하고 싶으니까요: vì muốn giỏi tiếng Hàn hơn." },
{ q: "Người nữ khuyên chuẩn bị gì trước?", o: ["Thị thực và hộ chiếu", "Vé máy bay", "Quần áo", "Sách"], a: 0, why: "비자와 여권을 먼저 준비하세요: hãy chuẩn bị thị thực và hộ chiếu trước." }
] },
{ part: 4, title: "Nghe: thông báo về triển lãm", script: "안내입니다. 이번 주말에 박물관에서 특별 전시가 있습니다. 전시는 오전 10시에 시작합니다. 학생은 무료로 들어갈 수 있습니다. 자세한 내용은 안내 데스크에 물어보세요.", scriptv: "Thông báo. Cuối tuần này ở bảo tàng có triển lãm đặc biệt. Triển lãm bắt đầu lúc 10 giờ sáng. Học sinh được vào miễn phí. Muốn biết chi tiết, hãy hỏi quầy hướng dẫn.", qs: [
{ q: "Cuối tuần này ở bảo tàng có gì?", o: ["Triển lãm đặc biệt", "Buổi hòa nhạc", "Lớp học", "Chợ phiên"], a: 0, why: "특별 전시가 있습니다: có triển lãm đặc biệt." },
{ q: "Triển lãm bắt đầu lúc mấy giờ?", o: ["10 giờ sáng", "9 giờ sáng", "2 giờ chiều", "6 giờ tối"], a: 0, why: "오전 10시에 시작합니다: bắt đầu lúc 10 giờ sáng." },
{ q: "Ai được vào miễn phí?", o: ["Học sinh", "Người già", "Du khách", "Mọi người"], a: 0, why: "학생은 무료로 들어갈 수 있습니다: học sinh được vào miễn phí." }
] },
{ part: 4, title: "Nghe: bài nói về tái chế", script: "여러분, 안녕하세요. 오늘은 재활용에 대해 이야기하겠습니다. 플라스틱을 버리기 전에 깨끗이 씻어야 합니다. 그리고 종류별로 나눠야 합니다. 작은 실천이 환경을 보호합니다.", scriptv: "Chào mọi người. Hôm nay tôi sẽ nói về tái chế. Trước khi vứt nhựa, phải rửa sạch. Và phải phân theo từng loại. Những việc nhỏ bé bảo vệ môi trường.", qs: [
{ q: "Bài nói hôm nay về chủ đề gì?", o: ["Tái chế", "Du lịch", "Ẩm thực", "Thể thao"], a: 0, why: "재활용에 대해 이야기하겠습니다: sẽ nói về tái chế." },
{ q: "Trước khi vứt nhựa phải làm gì?", o: ["Rửa sạch", "Cắt nhỏ", "Phơi nắng", "Đốt đi"], a: 0, why: "깨끗이 씻어야 합니다: phải rửa sạch." },
{ q: "Theo bài nói, việc nhỏ bé có tác dụng gì?", o: ["Bảo vệ môi trường", "Tiết kiệm thời gian", "Kiếm tiền", "Làm đẹp nhà"], a: 0, why: "작은 실천이 환경을 보호합니다: việc nhỏ bé bảo vệ môi trường." }
] },
{ part: 4, title: "Nghe: tin tức về giao thông", script: "뉴스입니다. 오늘 아침 서울에서 비가 많이 왔습니다. 그래서 길이 많이 막혔습니다. 운전자들은 지하철을 이용하는 것이 좋습니다. 오후에는 비가 그칠 것으로 보입니다.", scriptv: "Tin tức. Sáng nay ở Seoul mưa nhiều. Vì vậy đường tắc nhiều. Người lái xe nên dùng tàu điện ngầm. Buổi chiều mưa có vẻ sẽ tạnh.", qs: [
{ q: "Sáng nay ở Seoul thời tiết thế nào?", o: ["Mưa nhiều", "Nắng to", "Tuyết rơi", "Có gió lớn"], a: 0, why: "비가 많이 왔습니다: mưa nhiều." },
{ q: "Vì mưa nên đường thế nào?", o: ["Tắc nhiều", "Trống vắng", "Đóng cửa", "Ngập nước"], a: 0, why: "길이 많이 막혔습니다: đường tắc nhiều." },
{ q: "Tin tức khuyên người lái xe nên làm gì?", o: ["Dùng tàu điện ngầm", "Ở nhà", "Đi xe buýt", "Đi bộ"], a: 0, why: "지하철을 이용하는 것이 좋습니다: nên dùng tàu điện ngầm." }
] },
{ part: 4, title: "Nghe: diễn văn về giáo dục", script: "여러분, 교육은 사회의 미래입니다. 좋은 교육은 좋은 시민을 만듭니다. 학생 한 명 한 명이 중요합니다. 우리는 모두 교육에 관심을 가져야 합니다. 감사합니다.", scriptv: "Thưa mọi người, giáo dục là tương lai của xã hội. Giáo dục tốt tạo ra công dân tốt. Từng học sinh đều quan trọng. Tất cả chúng ta đều phải quan tâm tới giáo dục. Cảm ơn mọi người.", qs: [
{ q: "Theo diễn văn, giáo dục là gì của xã hội?", o: ["Tương lai", "Quá khứ", "Vấn đề", "Gánh nặng"], a: 0, why: "교육은 사회의 미래입니다: giáo dục là tương lai của xã hội." },
{ q: "Giáo dục tốt tạo ra điều gì?", o: ["Công dân tốt", "Trường học đẹp", "Nhiều tiền", "Công nghệ mới"], a: 0, why: "좋은 교육은 좋은 시민을 만듭니다: giáo dục tốt tạo ra công dân tốt." },
{ q: "Diễn văn kêu gọi mọi người làm gì?", o: ["Quan tâm tới giáo dục", "Quyên tiền", "Xây trường mới", "Đi du học"], a: 0, why: "교육에 관심을 가져야 합니다: phải quan tâm tới giáo dục." }
] }
];
var TP_READ_EXPAND16_L5 = [
{ part: 1, title: "Đọc: chọn từ 'quan điểm'", passage: "", qs: [
{ q: "'관점' nghĩa là gì?", o: ["Quan điểm", "Cảm xúc", "Kế hoạch", "Kết quả"], a: 0, why: "관점 là quan điểm, góc nhìn." },
{ q: "'논리' nghĩa là gì?", o: ["Lô-gíc", "Cảm xúc", "Thói quen", "Truyền thống"], a: 0, why: "논리 là lô-gíc." }
] },
{ part: 1, title: "Đọc: chọn ngữ pháp -기에", passage: "", qs: [
{ q: "Điền đúng: '시간이 부족하___ 내일 다시 만나겠습니다.' (văn viết trang trọng)", o: ["기에", "지만", "고"], a: 0, why: "부족하다 + 기에 = 부족하기에: vì không đủ nên... (văn viết trang trọng)." },
{ q: "Điền đúng: '이 책___ 올해 최고의 책입니다.' (chính cuốn sách này)", o: ["이야말로", "이라도", "부터"], a: 0, why: "책 kết thúc bằng phụ âm ㄱ nên dùng 이야말로: 'chính là'." }
] },
{ part: 2, title: "Đọc: điền đoạn về môi trường", passage: "환경을 보호하기 위해 우리는 (1)___ 줄여야 합니다. 그리고 (2)___ 잘해야 합니다. (3)___ 실천이 환경을 보호합니다. 모두가 (4)___ 해야 합니다.", qs: [
{ q: "Điền vào (1):", o: ["쓰레기를", "시간을", "돈을", "책을"], a: 0, why: "Bảo vệ môi trường: giảm 쓰레기 (rác) trước hết." },
{ q: "Điền vào (2):", o: ["재활용을", "운전을", "요리를", "여행을"], a: 0, why: "재활용 (tái chế) là việc cần làm tốt để bảo vệ môi trường." },
{ q: "Điền vào (3):", o: ["작은", "큰", "비싼", "빠른"], a: 0, why: "작은 실천 (việc nhỏ bé) bảo vệ môi trường." },
{ q: "Điền vào (4):", o: ["참여", "휴식", "출발", "지불"], a: 0, why: "모두가 참여해야 합니다: mọi người đều phải tham gia." }
] },
{ part: 2, title: "Đọc: điền đoạn về giáo dục", passage: "교육은 사회의 (1)___ 입니다. 좋은 교육은 좋은 (2)___ 만듭니다. 학생 한 명 한 명이 (3)___ . 우리는 모두 교육에 (4)___ 가져야 합니다.", qs: [
{ q: "Điền vào (1):", o: ["미래", "과거", "문제", "취미"], a: 0, why: "교육은 사회의 미래입니다: giáo dục là tương lai của xã hội." },
{ q: "Điền vào (2):", o: ["시민을", "건물을", "돈을", "차를"], a: 0, why: "좋은 교육은 좋은 시민을 만듭니다: giáo dục tốt tạo ra công dân tốt." },
{ q: "Điền vào (3):", o: ["중요합니다", "어렵습니다", "비쌉니다", "멉니다"], a: 0, why: "학생 한 명 한 명이 중요합니다: từng học sinh đều quan trọng." },
{ q: "Điền vào (4):", o: ["관심을", "시간을", "돈을", "책을"], a: 0, why: "교육에 관심을 가져야 합니다: phải quan tâm tới giáo dục." }
] },
{ part: 2, title: "Đọc: điền đoạn về sức khỏe", passage: "스트레스가 많을 때 (1)___ 하면 좋습니다. 시간이 없어도 하루 (2)___ 걸으면 도움이 됩니다. (3)___ 생활이 건강의 열쇠입니다. 오늘부터 (4)___ 봅시다.", qs: [
{ q: "Điền vào (1):", o: ["운동을", "운전을", "요리를", "쇼핑을"], a: 0, why: "스트레스 (căng thẳng) thì 운동 (tập thể dục) giúp ích." },
{ q: "Điền vào (2):", o: ["30분만", "30일만", "30년만", "30번만"], a: 0, why: "하루 30분만 걸어도 도움이 됩니다: mỗi ngày đi bộ 30 phút cũng có ích." },
{ q: "Điền vào (3):", o: ["규칙적인", "비싼", "빠른", "어려운"], a: 0, why: "규칙적인 생활 (nếp sống đều đặn) là chìa khóa của sức khỏe." },
{ q: "Điền vào (4):", o: ["걸어", "자", "먹어", "쉬어"], a: 0, why: "오늘부터 걸어 봅시다: từ hôm nay hãy thử đi bộ." }
] },
{ part: 3, title: "Đọc hiểu: thư viện thành phố", passage: "서울의 한 도서관은 주말에 특별 프로그램을 엽니다. 토요일에는 어린이를 위한 이야기 시간이 있습니다. 일요일에는 어른을 위한 강연이 있습니다. 많은 시민이 도서관에 와서 책을 읽고 강연을 듣습니다. 도서관은 시민의 문화 공간입니다.", qs: [
{ q: "Thư viện mở chương trình đặc biệt khi nào?", o: ["Cuối tuần", "Ngày thường", "Ngày lễ", "Mỗi sáng"], a: 0, why: "주말에 특별 프로그램을 엽니다: cuối tuần mở chương trình đặc biệt." },
{ q: "Thứ bảy có chương trình gì?", o: ["Giờ kể chuyện cho trẻ em", "Buổi hòa nhạc", "Lớp học nấu ăn", "Triển lãm"], a: 0, why: "어린이를 위한 이야기 시간: giờ kể chuyện cho trẻ em." },
{ q: "Chủ nhật có gì?", o: ["Bài giảng cho người lớn", "Phim", "Thể thao", "Chợ"], a: 0, why: "어른을 위한 강연: bài giảng cho người lớn." },
{ q: "Theo bài, thư viện là gì của công dân?", o: ["Không gian văn hóa", "Nơi làm việc", "Cửa hàng", "Nhà hàng"], a: 0, why: "도서관은 시민의 문화 공간입니다: thư viện là không gian văn hóa của công dân." }
] },
{ part: 3, title: "Đọc hiểu: chợ truyền thống và siêu thị", passage: "한국에는 전통 시장과 큰 슈퍼마켓이 있습니다. 전통 시장에서는 물건을 직접 보고 흥정할 수 있습니다. 슈퍼마켓에서는 가격이 정해져 있고 계산이 빠릅니다. 젊은 사람들은 슈퍼마켓을 좋아합니다. 그러나 많은 사람들은 시장의 정을 좋아합니다.", qs: [
{ q: "Ở chợ truyền thống có thể làm gì?", o: ["Xem trực tiếp và mặc cả", "Mua vé", "Đổi tiền", "Ăn miễn phí"], a: 0, why: "물건을 직접 보고 흥정할 수 있습니다: xem trực tiếp và mặc cả." },
{ q: "Ở siêu thị thì sao?", o: ["Giá cố định và tính tiền nhanh", "Mặc cả được", "Không có giá", "Đóng cửa sớm"], a: 0, why: "가격이 정해져 있고 계산이 빠릅니다: giá cố định và tính tiền nhanh." },
{ q: "Người trẻ thích gì?", o: ["Siêu thị", "Chợ truyền thống", "Chợ đêm", "Mua online"], a: 0, why: "젊은 사람들은 슈퍼마켓을 좋아합니다: người trẻ thích siêu thị." },
{ q: "Nhiều người thích chợ vì điều gì?", o: ["Tình cảm của chợ", "Giá rẻ", "Gần nhà", "Mở cửa muộn"], a: 0, why: "시장의 정을 좋아합니다: thích cái tình của chợ." }
] },
{ part: 3, title: "Đọc hiểu: một nhà nghiên cứu trẻ", passage: "지민은 젊은 연구자입니다. 지민은 매일 도서관에서 논문을 읽습니다. 지민의 연구 주제는 환경입니다. 지민은 쓰레기를 줄이는 방법을 연구합니다. 지민의 목표는 깨끗한 도시를 만드는 것입니다. 지민은 내년에 학회에서 발표할 예정입니다.", qs: [
{ q: "Jimin là ai?", o: ["Nhà nghiên cứu trẻ", "Giáo viên", "Bác sĩ", "Sinh viên"], a: 0, why: "젊은 연구자입니다: là nhà nghiên cứu trẻ." },
{ q: "Jimin nghiên cứu về điều gì?", o: ["Cách giảm rác", "Cách làm giàu", "Lịch sử", "Âm nhạc"], a: 0, why: "쓰레기를 줄이는 방법을 연구합니다: nghiên cứu cách giảm rác." },
{ q: "Mục tiêu của Jimin là gì?", o: ["Tạo ra thành phố sạch", "Mở công ty", "Đi du học", "Viết sách"], a: 0, why: "깨끗한 도시를 만드는 것입니다: là tạo ra thành phố sạch." },
{ q: "Năm tới Jimin sẽ làm gì?", o: ["Thuyết trình tại hội học thuật", "Nghỉ việc", "Chuyển nhà", "Mở cửa hàng"], a: 0, why: "학회에서 발표할 예정입니다: sẽ thuyết trình tại hội học thuật." }
] },
{ part: 3, title: "Đọc hiểu: lễ hội làng", passage: "작은 마을에서는 매년 가을 축제가 열립니다. 마을 사람들은 음식을 만들고 전통 춤을 춥니다. 아이들은 게임을 하고 어른들은 이야기를 나눕니다. 축제는 마을의 전통을 지키는 방법입니다. 많은 관광객도 축제에 옵니다.", qs: [
{ q: "Lễ hội làng tổ chức khi nào?", o: ["Mỗi năm vào mùa thu", "Mỗi tháng", "Mùa xuân", "Mùa đông"], a: 0, why: "매년 가을 축제가 열립니다: mỗi năm lễ hội mùa thu được tổ chức." },
{ q: "Dân làng làm gì ở lễ hội?", o: ["Nấu ăn và múa truyền thống", "Đá bóng", "Học bài", "Đi làm"], a: 0, why: "음식을 만들고 전통 춤을 춥니다: nấu ăn và múa truyền thống." },
{ q: "Trẻ em làm gì?", o: ["Chơi trò chơi", "Nấu ăn", "Múa", "Bán hàng"], a: 0, why: "아이들은 게임을 하고: trẻ em chơi trò chơi." },
{ q: "Theo bài, lễ hội là cách gì?", o: ["Giữ gìn truyền thống của làng", "Kiếm tiền", "Quảng cáo làng", "Tuyển người"], a: 0, why: "마을의 전통을 지키는 방법입니다: là cách giữ gìn truyền thống của làng." }
] },
{ part: 3, title: "Đọc hiểu: công nghệ và đời sống", passage: "요즘 많은 사람들이 스마트폰을 사용합니다. 스마트폰으로 정보를 찾고 친구와 이야기합니다. 한편, 스마트폰을 너무 많이 사용하면 눈이 피곤해집니다. 따라서 시간을 정해서 사용하는 것이 좋습니다. 기술은 생활을 편리하게 하지만 바르게 써야 합니다.", qs: [
{ q: "Mọi người dùng điện thoại để làm gì?", o: ["Tìm thông tin và nói chuyện với bạn", "Chơi game", "Xem phim", "Làm việc"], a: 0, why: "정보를 찾고 친구와 이야기합니다: tìm thông tin và nói chuyện với bạn." },
{ q: "Dùng điện thoại quá nhiều thì sao?", o: ["Mắt mỏi", "Mất tiền", "Hết pin", "Không ngủ được"], a: 0, why: "눈이 피곤해집니다: mắt mỏi." },
{ q: "Bài khuyên nên làm gì?", o: ["Đặt thời gian rồi dùng", "Không dùng nữa", "Mua máy mới", "Dùng cả ngày"], a: 0, why: "시간을 정해서 사용하는 것이 좋습니다: đặt thời gian rồi dùng thì tốt." },
{ q: "Kết luận của bài là gì?", o: ["Công nghệ tiện lợi nhưng phải dùng đúng cách", "Công nghệ có hại", "Không nên dùng công nghệ", "Công nghệ thay thế con người"], a: 0, why: "기술은 생활을 편리하게 하지만 바르게 써야 합니다: công nghệ làm đời sống tiện lợi nhưng phải dùng đúng cách." }
] }
];
var TP_CHECK_EXPAND16_L5 = { stage: 6, title: "Kiểm tra cuối TOPIK II — Cấp 5", qs: [
{ q: "'개념' nghĩa là gì?", o: ["Khái niệm", "Cảm xúc", "Kế hoạch", "Kết quả"], a: 0, why: "개념 là khái niệm." },
{ q: "'해석' nghĩa là gì?", o: ["Diễn giải", "Tổng hợp", "Phán đoán", "Tranh luận"], a: 0, why: "해석 là diễn giải." },
{ q: "'국민' nghĩa là gì?", o: ["Người dân", "Học giả", "Du khách", "Nhân viên"], a: 0, why: "국민 là người dân." },
{ q: "'후생' nghĩa là gì?", o: ["Phúc lợi", "Thuế", "Lương", "Tiền thuê"], a: 0, why: "후생 là phúc lợi." },
{ q: "'생태학' nghĩa là gì?", o: ["Sinh thái học", "Tài nguyên", "Không khí", "Rừng"], a: 0, why: "생태학 là sinh thái học." },
{ q: "'투자자' nghĩa là gì?", o: ["Nhà đầu tư", "Tiêu dùng", "Tiết kiệm", "Vay nợ"], a: 0, why: "투자자 là nhà đầu tư." },
{ q: "'법령' nghĩa là gì?", o: ["Pháp lệnh", "Hợp đồng", "Tòa án", "Bằng chứng"], a: 0, why: "법령 là pháp lệnh." },
{ q: "'예방' nghĩa là gì?", o: ["Phòng ngừa", "Điều trị", "Chẩn đoán", "Triệu chứng"], a: 0, why: "예방 là phòng ngừa." },
{ q: "'여론조사' nghĩa là gì?", o: ["Thăm dò dư luận", "Tin đồn", "Bí mật", "Quảng cáo"], a: 0, why: "여론조사 là thăm dò dư luận." },
{ q: "'혁신' nghĩa là gì?", o: ["Đổi mới", "Truyền thống", "Thất bại", "Bắt chước"], a: 0, why: "혁신 là đổi mới." },
{ q: "Điền đúng: '이 책___ 올해 최고의 책입니다.' (chính cuốn sách này)", o: ["이야말로", "이라도", "부터"], a: 0, why: "책 kết thúc bằng phụ âm ㄱ nên dùng 이야말로." },
{ q: "Điền đúng: '이 도시___ 제가 가장 좋아하는 도시입니다.' (chính thành phố này)", o: ["야말로", "이라도", "부터"], a: 0, why: "시 kết thúc bằng nguyên âm ㅣ nên dùng 야말로." },
{ q: "Câu gốc: '저는 어제 친구를 만났어요.' Muốn nhấn mạnh 'bạn' thì viết:", o: ["친구를 저는 어제 만났어요.", "저는 어제 만났어요 친구를.", "친구 저는 어제 만났어요."], a: 0, why: "친구를 đưa lên đầu câu để nhấn mạnh; tiểu từ 를 giữ nguyên vai trò tân ngữ." },
{ q: "Điền đúng: '비가 오___ 우산을 가져갔습니다.' (văn viết trang trọng)", o: ["기에", "지만", "고"], a: 0, why: "오다 + 기에 = 오기에: vì trời mưa nên... (văn viết trang trọng)." },
{ q: "'시간이 부족하기에 내일 다시 만나겠습니다.' nghĩa là gì?", o: ["Vì không đủ thời gian nên chúng ta sẽ gặp lại vào ngày mai.", "Dù không đủ thời gian, chúng ta vẫn gặp nhau.", "Thời gian đủ nên gặp nhau."], a: 0, why: "-기에 nêu lý do trang trọng." },
{ q: "Điền đúng: '___, 젊은 세대는 온라인 교육을 선호합니다.' (thêm góc nhìn khác)", o: ["한편", "따라서", "결론적으로"], a: 0, why: "한편 = mặt khác, thêm góc nhìn mới." },
{ q: "Điền đúng: '도시의 인구는 늘고 있습니다. ___, 시골의 인구는 줄고 있습니다.' (đối lập)", o: ["반면에", "따라서", "한편"], a: 0, why: "반면에 = ngược lại, nối hai vế đối lập." },
{ q: "Từ nào dùng ở câu cuối bài luận để kết luận?", o: ["결론적으로", "한편", "반면에"], a: 0, why: "결론적으로 = tóm lại, dùng để kết luận bài." },
{ q: "Nghe: '저는 편리하다고 생각해요. 집에서 공부할 수 있으니까요.' Người nữ nghĩ học trực tuyến thế nào và vì sao?", o: ["Tiện lợi, vì có thể học ở nhà", "Khó, vì không có sách", "Buồn chán, vì không có bạn", "Đắt đỏ, vì phải mua máy"], a: 0, why: "편리하다고 생각해요 (nghĩ là tiện lợi), 집에서 공부할 수 있으니까요 (vì có thể học ở nhà)." },
{ q: "Nghe: '먼저 쓰레기를 줄여야 해요. 그리고 재활용을 잘해야 합니다.' Người nữ khuyên gì?", o: ["Giảm rác trước, rồi tái chế tốt", "Đốt rác", "Không vứt rác nữa", "Mua thêm thùng rác"], a: 0, why: "먼저 쓰레기를 줄여야 해요 (trước hết giảm rác), 재활용을 잘해야 합니다 (phải tái chế tốt)." },
{ q: "Nghe: '하루 30분만 걸어도 도움이 됩니다.' Lời khuyên là gì?", o: ["Mỗi ngày đi bộ 30 phút cũng có ích", "Mỗi ngày chạy 30 km", "Nghỉ ngơi 30 phút", "Uống 30 ly nước"], a: 0, why: "하루 30분만 걸어도 도움이 됩니다: mỗi ngày đi bộ 30 phút cũng có ích." },
{ q: "Nghe: '학생은 무료로 들어갈 수 있습니다.' Ai được vào miễn phí?", o: ["Học sinh", "Người già", "Du khách", "Mọi người"], a: 0, why: "학생은 무료로 들어갈 수 있습니다: học sinh được vào miễn phí." },
{ q: "Nghe: '작은 실천이 환경을 보호합니다.' Nghĩa là gì?", o: ["Việc nhỏ bé bảo vệ môi trường", "Việc lớn mới bảo vệ môi trường", "Môi trường bảo vệ chúng ta", "Không cần làm gì"], a: 0, why: "작은 실천이 환경을 보호합니다: việc nhỏ bé bảo vệ môi trường." },
{ q: "Nghe: '교육은 사회의 미래입니다.' Nghĩa là gì?", o: ["Giáo dục là tương lai của xã hội", "Giáo dục là quá khứ của xã hội", "Giáo dục là vấn đề của xã hội", "Giáo dục là gánh nặng của xã hội"], a: 0, why: "교육은 사회의 미래입니다: giáo dục là tương lai của xã hội." },
{ q: "Đọc: '도서관은 시민의 문화 공간입니다.' Thư viện là gì?", o: ["Không gian văn hóa của công dân", "Nơi làm việc", "Cửa hàng", "Nhà hàng"], a: 0, why: "시민의 문화 공간: không gian văn hóa của công dân." },
{ q: "Đọc: '전통 시장에서는 물건을 직접 보고 흥정할 수 있습니다.' Ở chợ truyền thống có thể làm gì?", o: ["Xem trực tiếp và mặc cả", "Mua vé", "Đổi tiền", "Ăn miễn phí"], a: 0, why: "직접 보고 흥정할 수 있습니다: xem trực tiếp và mặc cả." },
{ q: "Đọc: '지민의 목표는 깨끗한 도시를 만드는 것입니다.' Mục tiêu của Jimin là gì?", o: ["Tạo ra thành phố sạch", "Mở công ty", "Đi du học", "Viết sách"], a: 0, why: "깨끗한 도시를 만드는 것: tạo ra thành phố sạch." },
{ q: "Đọc: '축제는 마을의 전통을 지키는 방법입니다.' Lễ hội là cách gì?", o: ["Giữ gìn truyền thống của làng", "Kiếm tiền", "Quảng cáo làng", "Tuyển người"], a: 0, why: "마을의 전통을 지키는 방법: cách giữ gìn truyền thống của làng." },
{ q: "Đọc: '기술은 생활을 편리하게 하지만 바르게 써야 합니다.' Kết luận là gì?", o: ["Công nghệ tiện lợi nhưng phải dùng đúng cách", "Công nghệ có hại", "Không nên dùng công nghệ", "Công nghệ thay thế con người"], a: 0, why: "편리하게 하지만 바르게 써야 합니다: tiện lợi nhưng phải dùng đúng cách." },
{ q: "Đọc: '젊은 사람들은 슈퍼마켓을 좋아합니다. 그러나 많은 사람들은 시장의 정을 좋아합니다.' Nhiều người thích chợ vì điều gì?", o: ["Tình cảm của chợ", "Giá rẻ", "Gần nhà", "Mở cửa muộn"], a: 0, why: "시장의 정을 좋아합니다: thích cái tình của chợ." }
] };
var TP_STAGE_EXPAND16_L5 = { title: "TOPIK II — Cấp 5", steps: ["v160", "v161", "v162", "v163", "v164", "v165", "v166", "v167", "v168", "v169", "v170", "v171", "v172", "v173", "v174", "v175", "v176", "v177", "v178", "v179", "g20", "g21", "g22", "g23", "l40", "l41", "l42", "l43", "l44", "l45", "l46", "l47", "l48", "l49", "r44", "r45", "r46", "r47", "r48", "r49", "r50", "r51", "r52", "r53", "k6"] };
TP_VOCAB.push.apply(TP_VOCAB, TP_VOCAB_EXPAND16_L5);
TP_GRAMMAR.push.apply(TP_GRAMMAR, TP_GRAMMAR_EXPAND16_L5);
TP_LISTEN.push.apply(TP_LISTEN, TP_LISTEN_EXPAND16_L5);
TP_READ.push.apply(TP_READ, TP_READ_EXPAND16_L5);
TP_CHECK.push(TP_CHECK_EXPAND16_L5);
TP_STAGES.push(TP_STAGE_EXPAND16_L5);
