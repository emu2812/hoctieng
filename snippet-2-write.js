/* v214 (d) — SNIPPET 2/2: VIẾT HSK4–6 (+3 order HSK4, +1 order HSK5, +1 luận HSK6).
   Nội dung TỰ SOẠN 100%, dạy bằng tiếng Việt, KHÔNG sao chép đề thi thật.
   - order: shape y hệt item sắp xếp hiện có {id, stage, title, kind:"order",
     prompt, words, why, note} → zhMockBuild chuyển thành 1 câu MCQ qua
     zhMockOrderMCQ. Không dùng từ trùng trong words (tránh đáp án MCQ trùng nhau
     khi xoay/đảo).
   - essay: kind MỚI "essay" {id, stage, title, kind:"essay", prompt, passage,
     minChars, model, analysis, phrases, note}. Các trường prompt/model/analysis/
     phrases giống kind "free" nên ở bước Viết trong chặng, renderZhWrite tự rơi
     vào nhánh Writing Builder 6 bước (wbRender) — nhưng cần thêm hiển thị
     w.passage (xem SPEC §3.5). Trong thi thử, kind "essay" CHƯA được zhMockBuild/
     renderZhMock hỗ trợ — phải áp dụng patch SPEC §3.1–§3.4 thì HSK6 mới đếm
     1 bài luận và không vỡ màn xem lại.
   ĐIỂM CHÈN (content-new.js bản v213): chèn NGUYÊN KHỐI này ngay sau dòng 61182
     ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND17);
   (cùng điểm chèn với snippet-1; thứ tự 2 khối không quan trọng, cả hai đều
   push vào cuối mảng). Sau khi chèn + đổi bảng tgt: HSK4 Viết 12→15,
   HSK5 Viết 9→10, HSK6 Viết 0→1 bài luận.
   LƯU Ý DẠNG ĐỀ (theo đề mẫu HSK 3.0 — chỉ khớp TỔNG SỐ CÂU, dạng vẫn khác,
   đã ghi rõ ở màn hub): HSK4 Viết web luyện sắp xếp + điền từ (dạng MCQ);
   HSK5 Viết web luyện sắp xếp + điền từ, đề thật là điền từ + 2 bài luận;
   HSK6 Viết đề thật là 1 bài luận — snippet này đưa đúng 1 bài luận vào thi thử.
   Đoạn đọc của bài luận (~650 chữ Hán, tự soạn) ngắn hơn đoạn đọc đề thật
   (khoảng 1000 chữ — con số này cần đối chiếu giáo trình/đề mẫu, xem SPEC §5);
   bài mẫu ~400 chữ Hán, đúng độ dài yêu cầu của đề thật.
*/
var ZH_WRITE_EXPAND_V214D = [
{ id: "v214-s4-w-suiran", stage: 4, title: "Sắp xếp: Câu 虽然…但是… với trời mưa đi leo núi", kind: "order",
  prompt: "Sắp xếp các từ thành câu đúng: tuy hôm nay trời mưa, nhưng chúng tôi vẫn đi leo núi.",
  words: ["虽然", "今天", "下雨", "但是", "我们", "还是", "去", "爬山"],
  why: "Trật tự đúng: 虽然 + nguyên nhân 今天下雨 → 但是 + kết quả trái ngược 我们还是去爬山.",
  note: "Nhãn HSK là mức đặt theo chủ đề/trình độ. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách." },
{ id: "v214-s4-w-budan", stage: 4, title: "Sắp xếp: Câu 不但…而且… với nói và viết tiếng Trung", kind: "order",
  prompt: "Sắp xếp các từ thành câu đúng: anh ấy không những biết nói tiếng Trung mà viết cũng rất tốt.",
  words: ["他", "不但", "会", "说", "汉语", "而且", "写", "得", "很", "好"],
  why: "Trật tự đúng: 不但 + mặt thứ nhất 会说汉语 → 而且 + mặt thứ hai 写得很好.",
  note: "Nhãn HSK là mức đặt theo chủ đề/trình độ. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách." },
{ id: "v214-s4-w-yuelaiyue", stage: 4, title: "Sắp xếp: Câu 越来越 với trình độ tiếng Trung", kind: "order",
  prompt: "Sắp xếp các từ thành câu đúng: trình độ tiếng Trung của anh ấy ngày càng cao.",
  words: ["他", "的", "汉语", "水平", "越来越", "高", "了"],
  why: "Trật tự đúng: chủ ngữ 他的汉语水平 → 越来越 + tính từ 高 → 了.",
  note: "Nhãn HSK là mức đặt theo chủ đề/trình độ. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách." },
{ id: "v214-s5-w-jiran", stage: 5, title: "Sắp xếp: Câu 既然…就… với đã quyết định", kind: "order",
  prompt: "Sắp xếp các từ thành câu đúng: đã quyết định rồi thì đừng hối hận.",
  words: ["既然", "你", "已经", "决定", "了", "就", "不要", "后悔"],
  why: "Trật tự đúng: 既然 + sự việc đã rõ 你已经决定了 → 就 + kết luận 不要后悔.",
  note: ZH_S5_NOTE },
{ id: "v214-s6-write-luan-treem", stage: 6, title: "Viết luận: Trẻ em có nên dùng điện thoại sớm?", kind: "essay",
  prompt: "Đọc đoạn văn dưới đây, rồi viết một bài luận khoảng 400 chữ: bạn có đồng ý cho trẻ em dùng điện thoại thông minh từ sớm không? Nêu rõ quan điểm của bạn và lý do. Bài luận trong thi thử không chấm điểm tự động — sau khi viết, bạn tự chấm theo 4 tiêu chí và đối chiếu với bài mẫu.",
  passage: "现在，越来越多的孩子很小就开始用智能手机。有的孩子三四岁就会看视频、玩游戏，有的孩子还没上小学，就已经有了自己的平板电脑。很多人觉得这是好事：手机里有很多学习内容，孩子可以学汉字、学英语、听故事，还可以跟远方的家人视频聊天。一些家长说，孩子学会用手机以后，自己能找到很多有意思的东西，比以前更愿意主动学习了。但是，也有很多人担心：孩子用手机的时间太长，眼睛会不舒服，晚上也睡不好；有的孩子玩游戏玩得停不下来，学习成绩慢慢下降了。更重要的是，孩子在手机上看到的东西不一定都适合他们，有的视频内容不好，孩子还分不清什么是真的，什么是假的。有的家长认为，应该让孩子晚一点儿再用手机，先多读书、多运动、多跟家人说话，等孩子大一点儿，懂事了，再慢慢学着用。有的家长则认为，手机已经是生活的一部分，完全不让孩子用也不现实；关键不是不用，而是要学会正确地用：每天只用半个小时，爸爸妈妈陪孩子一起看，一起选内容，告诉孩子什么可以看，什么不可以看。学校和老师也可以帮忙：教孩子怎么安排时间，怎么保护眼睛，怎么在网上保护自己。还有一些老师发现，经常用手机的孩子，上课的时候很难集中注意力，总是想看手机。相反，平时多读书、多运动的孩子，学习更专心，身体也更好。也有人提出，手机本身没有错，错的是没有规矩地用。如果家里没有规矩，孩子想看多久就看多久，问题当然会越来越多。到底应该怎么做？这个问题没有简单的答案，但是每个家庭都应该认真想一想，也应该和孩子一起商量，定一个大家都同意的办法。",
  minChars: 400,
  model: "我认为不应该让孩子太早用智能手机。首先，孩子的眼睛还在发育，长时间看手机对视力不好，晚上睡不好，第二天学习也没有精神。其次，孩子很容易被游戏和视频吸引，玩起来就停不下来，慢慢就不喜欢读书和运动了，学习成绩也会受到影响。最后，手机上的内容很多很乱，孩子还小，分不清什么是好的，什么是坏的，有时候会学到不好的东西。当然，手机也不是完全没有好处：孩子可以用手机学英语、听故事、看有用的视频，还可以跟远方的家人聊天。但是，这些好处要在爸爸妈妈的帮助下才能实现，如果没有人管，好处就会变成坏处。另外，爸爸妈妈自己也要少看手机。如果爸爸妈妈每天都拿着手机，孩子很难听他们的话。只有大人先做好，孩子才会跟着学。学校也可以规定，学生上课的时候把手机收起来，下课以后再还给他们，这样大家都能专心学习。我觉得，最好的办法是：三岁以前尽量不用手机；大一点儿的孩子每天最多用半个小时，而且爸爸妈妈要陪着一起看，一起选内容，告诉孩子什么可以看，什么不可以看。这样，手机才能真正帮助孩子，而不是伤害孩子。",
  analysis: "Bài mẫu mở đầu bằng quan điểm rõ ràng (我认为不应该…), rồi nêu ba lý do theo thứ tự 首先…其次…最后 (mắt — mất hứng thú đọc sách/vận động — chưa phân biệt được nội dung tốt xấu), sau đó thừa nhận mặt tốt của điện thoại (当然…也不是完全没有好处) để bài luận cân bằng, cuối cùng đưa giải pháp cụ thể theo độ tuổi (三岁以前尽量不用; lớn hơn thì每天最多半个小时 + bố mẹ陪着). Viết theo khung quan điểm — lý do — thừa nhận mặt đối lập — giải pháp thì bài luận có mạch rõ ràng và thuyết phục.",
  phrases: [ "我认为不应该…，因为…。", "首先…，其次…，最后…。", "当然，…也不是完全没有好处，但是…。" ],
  note: "Nhãn HSK là mức đặt theo chủ đề/trình độ. Bài luận này là 1 bài Viết trong thi thử HSK6 (theo đề mẫu HSK 3.0: Viết 1 bài luận). Không chấm điểm tự động — tự chấm 4 tiêu chí + đối chiếu bài mẫu; AI chấm tiếng Trung đang chờ nâng cấp, không có điểm, không tính đạt cũng không tính chưa đạt." }
];
ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND_V214D);
