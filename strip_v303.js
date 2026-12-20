/* SUA 15/12 v303: strip thay doi v303 truoc khi so v202 — chuan hoa 6 hunk dong con
   lai ve dang cu (da kiem: diff rest-lines 7 hunk, 18 opcode; hunk 7 la 3.964 dong moi
   o cuoi CUR ngoai cua so so sanh, khong can strip). Chay SAU chuoi strip cu, bọc
   bl202f/cl202f (xem test_v201_hsk1_chars.js); moi thao tac neo bang chuoi dac trung
   v303 nen tren BAK (khong co chuoi do) la no-op. Noi dung v303 da pin rieng:
   test_v202_rr_fix.js (5164 ipa), test_v280_numbers_zh.js (dup EN 10 tu),
   test_spec_vocab.js, test_v197-200_vocab_fields.js, test_expand18_coord_labels.js. */
const V303_H1_BAK = [
  "// ---------- 2. BỘ 20 TỪ LỚP HỌC (vocab set 24) — sửa B1-B4 ----------",
  "(function () {",
  "  if (typeof CONTENT === \"undefined\") return;",
  "  var s = CONTENT.vocab[24];",
  "  s.topic = \"Từ vựng lớp học đầu tiên\";",
  "  s.theme = \"Từ vựng lớp học đầu tiên - First Classroom Words\";",
  "  var fix = {",
  "    \"letter\": { ipa: \"/ˈletə/\" },",
  "    \"answer\": { ipa: \"/ˈɑːnsə/\" },",
  "    \"say\": { ex: \"Say hello to your teacher.\", exv: \"Hãy chào thầy cô giáo của bạn.\" },",
  "    \"listen\": { ex: \"Listen to your teacher, please.\", exv: \"Hãy nghe thầy cô giáo của bạn nhé.\" },",
  "    \"repeat\": { ex: \"Please repeat after me: hello.\", exv: \"Hãy nhắc lại theo tôi: hello.\" },",
  "    \"practice\": { ex: \"We practice English every day.\", exv: \"Chúng ta luyện tập tiếng Anh mỗi ngày.\" },",
  "    \"sound\": { ex: \"Listen! What sound is that?\", exv: \"Hãy nghe! Đó là âm gì?\" }",
  "  };",
  "  s.cards.forEach(function (c) { if (fix[c.w]) Object.assign(c, fix[c.w]); });",
  "})();"
];
const V303_H2_BAK = [
  "// ---------- 5. BÀI KIỂM TRA CUỐI CHƯƠNG 1 (D3) ----------",
  "// Không hỏi bằng ký hiệu IPA trần — hỏi bằng từ ví dụ. Hai phần, mỗi phần phải đạt từ 50% trở lên.",
  "// EXPAND18 (31/10/2026): kiem tra cuoi chuong 1 tu 8 cau len 30 cau, giu nguyen 8 cau cu",
  "// (idx 0-7) va ten 2 phan; 22 cau moi (idx 8-29) van dung ban chat chuong 1 (phat am",
  "// cap toi thieu, chao hoi, cau I am / This is / My name is, so, loi lich su hang ngay).",
  "// KHONG dung pool chapterTestQuestions (Ngu phap/Doc/Nghe dai) vi pool do khong co",
  "// phan phat am (trong tam chuong 1) va cong cua no la 8/10 buoc Viet, khac cong 6/7",
  "// cua chuong 1 (RB_CH1_GATE_NEED) — xem bao cao dot. Cong cua bai kiem tra khong",
  "// doi theo V7 (chi cong Chuong 1 doi tu 4/5 sang 6/7 do them 2 buoc Nghe/Doc).",
  "var RB_CH1_TEST = {",
  "  title: \"Bài kiểm tra cuối chương 1\",",
  "  parts: [{\"name\":\"Âm và câu nói hàng ngày\",\"idx\":[0,1,3,5,7,8,9,10,12,14,15,17,18,20,21,23,25,27]},{\"name\":\"Âm và chào hỏi\",\"idx\":[2,4,6,11,13,16,19,22,24,26,28,29]}],",
  "  questions: [",
  "    { q: \"Từ nào có âm giống âm trong từ 'ship'?\", o: [\"fish\",\"sheep\",\"cat\",\"sun\"], a: 0, why: \"fish và ship đều có âm 'i' ngắn, nghe giống nhau; sheep có âm 'i' dài, nghe khác.\" },",
  "    { q: \"Khi muốn hỏi thăm 'Bạn có khỏe không?', câu nào đúng?\", o: [\"How are you?\",\"How old are you?\",\"Where are you?\",\"What is your name?\"], a: 0, why: \"How are you? nghĩa là 'Bạn có khỏe không?' — câu hỏi thăm khi gặp nhau; trả lời: I'm fine, thank you.\" },",
  "    { q: \"Từ nào đọc giống âm trong 'see': sea hay cat?\", o: [\"sea\",\"cat\",\"dog\",\"sun\"], a: 0, why: \"sea đọc là /si:/, giống âm trong see; cat đọc là /kæt/, khác âm.\" },",
  "    { q: \"Bạn muốn nói 'Tôi là học sinh', câu nào đúng?\", o: [\"I am a student.\",\"I is a student.\",\"I are a student.\",\"I be a student.\"], a: 0, why: \"I luôn đi với am: I am a student.\" },",
  "    { q: \"Khi gặp người mới, câu chào nào đúng nhất?\", o: [\"Hello! My name is...\",\"Goodbye!\",\"Thank you!\",\"Sorry!\"], a: 0, why: \"Gặp người mới: chào Hello rồi giới thiệu tên.\" },",
  "    { q: \"Từ nào có âm giống âm trong từ 'book'?\", o: [\"good\",\"food\",\"cat\",\"sun\"], a: 0, why: \"good và book đều có âm 'u' ngắn, nghe giống nhau; food có âm 'u' dài, nghe khác.\" },",
  "    { q: \"'Thank you' nghĩa là gì?\", o: [\"Cảm ơn bạn\",\"Xin chào\",\"Tạm biệt\",\"Xin lỗi\"], a: 0, why: \"'Thank you' nghĩa là 'Cảm ơn bạn' — câu nói lịch sự dùng rất nhiều mỗi ngày.\" },",
  "    { q: \"Sau khi giới thiệu tên, câu lịch sự nên nói thêm là gì?\", o: [\"Nice to meet you!\",\"Goodbye!\",\"Thank you!\",\"Sorry!\"], a: 0, why: \"Nice to meet you! nghĩa là 'Rất vui được gặp bạn', nói ngay khi làm quen.\" },",
  "    { q: \"Từ nào có âm giống âm trong từ 'cat'?\", o: [\"cap\",\"cup\",\"dog\",\"sun\"], a: 0, why: \"cap và cat đều có âm 'a' ngắn, nghe giống nhau; cup có âm 'u' ngắn, nghe khác.\" },",
  "    { q: \"Bạn muốn nói 'Đây là quyển sách của tôi', câu nào đúng?\", o: [\"This is my book.\",\"This are my book.\",\"This is my books.\",\"This my book.\"], a: 0, why: \"This is + my + danh từ số ít: This is my book.\" },",
  "    { q: \"Từ nào có âm giống âm trong từ 'pen'?\", o: [\"ten\",\"tin\",\"pin\",\"sun\"], a: 0, why: \"ten và pen đều có âm 'e' ngắn, nghe giống nhau; tin và pin có âm 'i' ngắn, nghe khác.\" },",
  "    { q: \"Khi tạm biệt bạn bè cuối buổi học, câu nào đúng nhất?\", o: [\"Goodbye! See you tomorrow!\",\"Hello! My name is...\",\"Thank you!\",\"Sorry!\"], a: 0, why: \"Cuối buổi học thì chào tạm biệt: Goodbye! See you tomorrow! (Tạm biệt! Hẹn gặp lại ngày mai!).\" },",
  "    { q: \"Từ nào có âm giống âm trong từ 'sun'?\", o: [\"cup\",\"cap\",\"soap\",\"see\"], a: 0, why: \"cup và sun đều có âm 'u' ngắn, nghe giống nhau; cap có âm 'a' ngắn, nghe khác.\" },",
  "    { q: \"Bạn muốn hỏi 'Bạn tên là gì?', câu nào đúng?\", o: [\"What is your name?\",\"How are you?\",\"How old are you?\",\"Where are you?\"], a: 0, why: \"What is your name? nghĩa là 'Bạn tên là gì?' — câu hỏi tên khi làm quen.\" },",
  "    { q: \"Từ nào có âm giống âm trong từ 'dog'?\", o: [\"frog\",\"duck\",\"door\",\"desk\"], a: 0, why: \"frog và dog đều có âm 'o' ngắn, nghe giống nhau; duck có âm 'u' ngắn, nghe khác.\" },",
  "    { q: \"Bạn muốn nói 'Tôi mười tuổi', câu nào đúng?\", o: [\"I am ten years old.\",\"I is ten years old.\",\"I are ten years old.\",\"I be ten years old.\"], a: 0, why: \"I luôn đi với am: I am ten years old.\" },",
  "    { q: \"Khi ai đó nói 'Thank you', bạn nên đáp lại thế nào?\", o: [\"You're welcome!\",\"Goodbye!\",\"Sorry!\",\"Nice to meet you!\"], a: 0, why: \"You're welcome! nghĩa là 'Không có gì!' — câu đáp lại lời cảm ơn.\" },",
  "    { q: \"Từ nào có âm giống âm trong từ 'fish'?\", o: [\"dish\",\"food\",\"feet\",\"face\"], a: 0, why: \"dish và fish đều có âm 'i' ngắn, nghe giống nhau; food và feet có âm dài, nghe khác.\" },",
  "    { q: \"Bạn muốn nói 'Đây là bạn tôi, Lan', câu nào đúng?\", o: [\"This is my friend, Lan.\",\"This are my friend, Lan.\",\"This is my friends, Lan.\",\"This my friend, Lan.\"], a: 0, why: \"This is + my friend + tên: This is my friend, Lan.\" },",
  "    { q: \"Buổi sáng gặp cô giáo, bạn chào thế nào?\", o: [\"Good morning!\",\"Good night!\",\"Goodbye!\",\"Thank you!\"], a: 0, why: \"Buổi sáng gặp nhau thì chào Good morning! (Chào buổi sáng!).\" },",
  "    { q: \"Từ nào có âm giống âm trong từ 'tea'?\", o: [\"sea\",\"sit\",\"ten\",\"top\"], a: 0, why: \"sea và tea đều có âm 'i' dài, nghe giống nhau; sit có âm 'i' ngắn, nghe khác.\" },",
  "    { q: \"Bạn muốn nói 'Tôi là học sinh lớp 6', câu nào đúng?\", o: [\"I am a student in class 6.\",\"I is a student in class 6.\",\"I are a student in class 6.\",\"I be a student in class 6.\"], a: 0, why: \"I luôn đi với am: I am a student in class 6.\" },",
  "    { q: \"Khi bạn muốn xin lỗi vì đến muộn, câu nào đúng?\", o: [\"Sorry, I am late.\",\"Thank you, I am late.\",\"Hello, I am late.\",\"Goodbye, I am late.\"], a: 0, why: \"Sorry, I am late. nghĩa là 'Xin lỗi, tôi đến muộn.' — câu xin lỗi khi đến muộn.\" },",
  "    { q: \"Từ nào có âm giống âm trong từ 'red'?\", o: [\"bed\",\"book\",\"ball\",\"bus\"], a: 0, why: \"bed và red đều có âm 'e' ngắn, nghe giống nhau; book có âm 'u' ngắn, nghe khác.\" },",
  "    { q: \"Bạn muốn hỏi và đáp lại lời hỏi thăm sức khỏe, cặp nào đúng?\", o: [\"A: How are you? B: I am fine, thank you.\",\"A: How are you? B: My name is Lan.\",\"A: How are you? B: I am ten.\",\"A: How are you? B: Goodbye!\"], a: 0, why: \"Hỏi thăm sức khỏe: How are you? — đáp: I am fine, thank you. (Tôi khỏe, cảm ơn bạn.).\" },",
  "    { q: \"Từ nào có âm giống âm trong từ 'hat'?\", o: [\"cat\",\"hot\",\"hut\",\"hen\"], a: 0, why: \"cat và hat đều có âm 'a' ngắn, nghe giống nhau; hot có âm 'o' ngắn, nghe khác.\" },",
  "    { q: \"Bạn muốn nói 'Tôi tên là Minh, rất vui được gặp bạn', câu nào đúng?\", o: [\"My name is Minh. Nice to meet you!\",\"My name are Minh. Nice to meet you!\",\"I name is Minh. Nice to meet you!\",\"My name is Minh. Goodbye!\"], a: 0, why: \"My name is + tên, rồi nói Nice to meet you! khi làm quen.\" },",
  "    { q: \"Từ nào có âm giống âm trong từ 'cup'?\", o: [\"sun\",\"cap\",\"soap\",\"see\"], a: 0, why: \"sun và cup đều có âm 'u' ngắn, nghe giống nhau; cap có âm 'a' ngắn, nghe khác.\" },",
  "    { q: \"Khi gặp bạn mới lần đầu, thứ tự đúng là gì?\", o: [\"Chào Hello, nói tên, rồi nói Nice to meet you!\",\"Chào Goodbye, nói tên, rồi nói Thank you!\",\"Nói Thank you, chào Hello, rồi nói tên.\",\"Nói tên, chào Goodbye, rồi nói Sorry!\"], a: 0, why: \"Gặp bạn mới: chào Hello, giới thiệu tên, rồi nói Nice to meet you! (Rất vui được gặp bạn!).\" },",
  "    { q: \"'Good night' dùng khi nào?\", o: [\"Trước khi đi ngủ vào buổi tối\",\"Buổi sáng khi gặp nhau\",\"Buổi trưa khi ăn cơm\",\"Khi gặp bạn mới\"], a: 0, why: \"Good night nghĩa là 'Chúc ngủ ngon' — nói trước khi đi ngủ vào buổi tối, không phải lời chào buổi sáng.\" }",
  "  ]",
  "};"
];
const V303_H3_CMT_BAK = [
  "// Hàng kiểm tra cuối chương đứng sau 7 bước học.",
  "// Cổng mở khi học xong 6/7 bước học (mốc 80% — chuẩn nội bộ của web, không phải chuẩn IELTS)."
];
const V303_CLASSROOM_BAK = "  { id: \"classroom\", kind: \"vocab\", setIdx: 24, deckNo: 2, title: \"hiểu và nói 20 từ dùng trong lớp học\", type: \"Từ vựng · Từ lớp học\", mins: 8 },";
const V303_TEST_BAK = "  { id: \"test\", kind: \"test\", title: \"Bài kiểm tra cuối chương 1\", type: \"Đánh giá\", mins: 10 },";
const V303_SCRIPT_BAK = "  script: \"A: Hello! I am Anna. I am a student.\\nB: Hello, Anna! I am Minh. I am a teacher.\\nA: Nice to meet you, Minh!\\nB: Nice to meet you too, Anna!\",";
const V303_SCRIPTVI_BAK = "  scriptVi: \"A: Xin chào! Tôi là Anna. Tôi là học sinh.\\nB: Chào Anna! Tôi là Minh. Tôi là giáo viên.\\nA: Rất vui được gặp bạn, Minh!\\nB: Tôi cũng rất vui được gặp bạn, Anna!\",";
const V303_INTRO_BAK = "  intro: \"Đọc đoạn giới thiệu rất ngắn (5 câu), rồi trả lời 3 câu hỏi. Bản dịch tiếng Việt ở ngay dưới đoạn.\",";
const V303_PASSAGE_BAK = "  passage: \"This is Lan. This is a book. This is a pen. The book is big. The pen is small.\",";
const V303_PASSAGEVI_BAK = "  passageVi: \"Đây là Lan. Đây là một quyển sách. Đây là một cây bút. Quyển sách thì to. Cây bút thì nhỏ.\",";
const V303_GATE_BAK = "  return rbChSteps(band).filter(function (st) { return !st.familiar && !st.review; });";
const V303_H6_BAK = "// Kiem tra cuoi chuong 1 (RB_CH1_TEST) mo rong o dau file, khong o day.";

function stripV303(lines) {
  let out = lines.slice();
  function mustOne(sub) { var r = []; for (var i = 0; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  function mustOneAfter(sub, from) { var r = []; for (var i = from; i < out.length; i++) if (out[i].indexOf(sub) >= 0) r.push(i); return r.length === 1 ? r[0] : -1; }
  var i, j;
  /* (H1) L-08: khoi chao hoi + GREET_CARDS + SUPP_FIX (59 dong) -> khoi cu (17 dong). */
  i = mustOne("v303 L-08: BỘ 20 TỪ CHÀO HỎI");
  if (i >= 0) { j = i; while (j < out.length && out[j].trim() !== "})();") j++; if (j >= out.length) throw new Error("v303 H1 block not closed by })();"); out.splice(i, j - i + 1, ...V303_H1_BAK); }
  /* (H2) Kiem tra nhanh 4 cau (11 dong) -> RB_CH1_TEST cu 30 cau (45 dong). */
  i = mustOne("KIEM TRA NHANH (tuy chon, khong bao gio la cong)");
  if (i >= 0) { j = i; while (j < out.length && out[j].trim() !== "];") j++; if (j >= out.length) throw new Error("v303 H2 block not closed by ];"); out.splice(i, j - i + 1, ...V303_H2_BAK); }
  /* (H3a) comment GAP 2 dong -> comment cu 2 dong. */
  i = mustOne("v303 GAP: chi 7 buoc hoc");
  if (i >= 0) { out.splice(i, 2, ...V303_H3_CMT_BAK); }
  /* (H3b) title buoc classroom -> dang cu. */
  i = mustOne("hiểu và nói 20 từ chào hỏi và giới thiệu");
  if (i >= 0) { out[i] = V303_CLASSROOM_BAK; }
  /* (H3c) chen lai dong buoc test sau gram2 (chi khi chua co — tren BAK da co nen no-op). */
  i = mustOne("{ id: \"gram2\"");
  if (i >= 0 && out[i + 1].indexOf("{ id: \"test\"") < 0) { out.splice(i + 1, 0, V303_TEST_BAK); }
  /* (H3d) script/scriptVi Nghe chuong 1 mo rong them 2 luot thoai -> dang cu. */
  i = mustOne("Nice to meet you too, Anna!\\nA: Good morning!");
  if (i >= 0) { out[i] = V303_SCRIPT_BAK; }
  i = mustOne("Tôi cũng rất vui được gặp bạn, Anna!\\nA: Chào buổi sáng!");
  if (i >= 0) { out[i] = V303_SCRIPTVI_BAK; }
  /* (H3e) Doc chuong 1: intro (8 cau) + passage/passageVi 8 cau -> 5 cau. */
  i = mustOne("Đọc đoạn giới thiệu rất ngắn (8 câu)");
  if (i >= 0) { out[i] = V303_INTRO_BAK; }
  i = mustOne("My name is Lan. I am a student. I am happy today.");
  if (i >= 0) { out[i] = V303_PASSAGE_BAK; }
  i = mustOne("Tôi tên là Lan. Tôi là học sinh. Hôm nay tôi rất vui.");
  if (i >= 0) { out[i] = V303_PASSAGEVI_BAK; }
  /* (H4a) goi gom chum trong rbBuildChSteps (5 dong) -> bo. */
  i = mustOne("v303 L-09/L-10: gom chum chu de");
  if (i >= 0) { j = i; while (j < out.length && out[j].trim() !== "});") j++; if (j >= out.length) throw new Error("v303 H4a block not closed by });"); out.splice(i, j - i + 1); }
  /* (H4b) ham rbClusterChSteps0910 (~216 dong) -> bo. */
  i = mustOne("v303 L-09/L-10: GOM CHUM CHU DE");
  if (i >= 0) { j = mustOneAfter("function rbChSteps(band) {", i); if (j < 0) throw new Error("v303 H4b: rbChSteps not found after cluster block"); out.splice(i, j - i); }
  /* (H4c) rbGateSteps loai them mid -> dang cu (khong mid). */
  i = mustOne("!st.familiar && !st.review && !st.mid");
  if (i >= 0) { out[i] = V303_GATE_BAK; }
  /* (H5) khung Noi Part 1 (14 dong) -> bo. */
  i = mustOne("v303 L-11: khung Nói Part 1");
  if (i >= 0) { j = mustOneAfter("var RB_SPEAK_PART_FRAME = {", i); if (j < 0) throw new Error("v303 H5: RB_SPEAK_PART_FRAME not found after L-11 block"); out.splice(i, j - i); }
  /* (H6) comment cuoi file ve kiem tra chuong 1 -> dang cu. */
  i = mustOne("dung pool chapterTestQuestions (xay tu ngan hang)");
  if (i >= 0) { out[i] = V303_H6_BAK; }
  return out;
}
module.exports = { stripV303: stripV303 };
