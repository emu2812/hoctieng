/* v214 (d) — SNIPPET 1/2: NGHE HSK4–6 (+20 câu: HSK4 +5, HSK5 +5, HSK6 +10).
   Nội dung TỰ SOẠN 100%, dạy bằng tiếng Việt, KHÔNG sao chép đề thi thật.
   Shape y hệt đoạn Nghe hiện có: {id, stage, title, topic, lines:[{sp,han,py,vi}],
   note, questions:[{q, o:[4 lựa chọn], a, why}]}. Nghe bằng giọng đọc máy zh-CN.
   ĐIỂM CHÈN (content-new.js bản v213): chèn NGUYÊN KHỐI này ngay sau dòng 61182
     ZH_WRITE.push.apply(ZH_WRITE, ZH_WRITE_EXPAND17);
   (xem SPEC_v214_d_hskmock.md §2). Chèn ở cuối file-batch → câu mới nằm cuối
   ngân hàng từng cấp, mock cắt lát slice(0,45/45/50) vẫn lấy đủ, kiểm tra cuối
   chặng (lấy 2 câu đầu mỗi đoạn, cắt 10) không đổi.
   Sau khi chèn + đổi bảng tgt trong zhMockBuild: HSK4 Nghe 40→45, HSK5 40→45,
   HSK6 40→50.
*/
var ZH_LISTEN_EXPAND_V214D = [
{ id: "v214-s4-l-doive", stage: 4, title: "Đổi vé tàu vì lịch họp thay đổi", topic: "Đi lại",
  lines: [
   { sp: "A", han: "你好，我想改一下火车票。", py: "Nǐ hǎo, wǒ xiǎng gǎi yí xià huǒchē piào.", vi: "Chào bạn, tôi muốn đổi vé tàu một chút." },
   { sp: "B", han: "好的，请问你想改到哪一天？", py: "Hǎo de, qǐngwèn nǐ xiǎng gǎi dào nǎ yì tiān?", vi: "Được, xin hỏi bạn muốn đổi sang ngày nào?" },
   { sp: "A", han: "我想从星期六改到星期天，因为星期六我要开会。", py: "Wǒ xiǎng cóng xīngqīliù gǎi dào xīngqītiān, yīnwèi xīngqīliù wǒ yào kāi huì.", vi: "Tôi muốn đổi từ thứ Bảy sang chủ nhật, vì thứ Bảy tôi phải họp." },
   { sp: "B", han: "星期天的票还有，你要上午还是下午的车？", py: "Xīngqītiān de piào hái yǒu, nǐ yào shàngwǔ háishi xiàwǔ de chē?", vi: "Vé chủ nhật vẫn còn, bạn muốn đi xe buổi sáng hay buổi chiều?" },
   { sp: "A", han: "下午三点的车，还有座位吗？", py: "Xiàwǔ sān diǎn de chē, hái yǒu zuòwèi ma?", vi: "Chuyến 3 giờ chiều, còn chỗ ngồi không?" },
   { sp: "B", han: "有，改票要多付二十块钱。", py: "Yǒu, gǎi piào yào duō fù èrshí kuài qián.", vi: "Có, đổi vé phải trả thêm hai mươi đồng." },
   { sp: "A", han: "没问题，给你。", py: "Méi wèntí, gěi nǐ.", vi: "Không vấn đề, đưa bạn." },
   { sp: "B", han: "好了，这是你新的车票，星期天下午三点出发。", py: "Hǎo le, zhè shì nǐ xīn de chēpiào, xīngqītiān xiàwǔ sān diǎn chūfā.", vi: "Xong rồi, đây là vé mới của bạn, chủ nhật 3 giờ chiều khởi hành." } ],
  note: "Đoạn hội thoại tự soạn. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
  questions: [
   { q: "Người A muốn đổi vé tàu từ ngày nào sang ngày nào?", o: ["Từ thứ Bảy sang chủ nhật", "Từ chủ nhật sang thứ Bảy", "Từ thứ Sáu sang thứ Bảy", "Từ thứ Bảy sang thứ Hai"], a: 0, why: "A nói: 我想从星期六改到星期天." },
   { q: "Vì sao người A phải đổi vé?", o: ["Vì thứ Bảy phải họp", "Vì chủ nhật phải họp", "Vì vé thứ Bảy đã hết", "Vì tàu thứ Bảy hỏng"], a: 0, why: "A nói: 因为星期六我要开会." },
   { q: "Người A chọn đi chuyến mấy giờ?", o: ["Sáng 9 giờ", "Chiều 3 giờ", "Sáng 10 giờ", "Chiều 5 giờ"], a: 1, why: "A hỏi chuyến 下午三点的车, B xác nhận chủ nhật 3 giờ chiều khởi hành." },
   { q: "Đổi vé phải trả thêm bao nhiêu tiền?", o: ["Hai mươi đồng", "Mười đồng", "Ba mươi đồng", "Không mất thêm tiền"], a: 0, why: "B nói: 改票要多付二十块钱." },
   { q: "Vé mới khởi hành lúc nào?", o: ["Chủ nhật 3 giờ chiều", "Thứ Bảy 3 giờ chiều", "Chủ nhật 9 giờ sáng", "Thứ Bảy 9 giờ sáng"], a: 0, why: "B nói: 星期天下午三点出发." } ] },
{ id: "v214-s5-l-xinnghi", stage: 5, title: "Xin nghỉ phép về quê thăm bố", topic: "Công việc",
  lines: [
   { sp: "A", han: "王经理，我想请三天假。", py: "Wáng jīnglǐ, wǒ xiǎng qǐng sān tiān jià.", vi: "Giám đốc Vương, tôi muốn xin nghỉ ba ngày." },
   { sp: "B", han: "你想请哪几天？有什么事吗？", py: "Nǐ xiǎng qǐng nǎ jǐ tiān? Yǒu shénme shì ma?", vi: "Bạn muốn nghỉ những ngày nào? Có việc gì không?" },
   { sp: "A", han: "下个星期一到星期三，我爸爸生病了，我要回家看他。", py: "Xià gè xīngqīyī dào xīngqīsān, wǒ bàba shēngbìng le, wǒ yào huí jiā kàn tā.", vi: "Thứ Hai đến thứ Tư tuần sau, bố tôi ốm rồi, tôi muốn về nhà thăm ông." },
   { sp: "B", han: "这样啊，你的工作有人做吗？", py: "Zhèyàng a, nǐ de gōngzuò yǒu rén zuò ma?", vi: "Vậy à, công việc của bạn có ai làm không?" },
   { sp: "A", han: "有，小李会帮我，他已经知道了。", py: "Yǒu, Xiǎo Lǐ huì bāng wǒ, tā yǐjīng zhīdào le.", vi: "Có, Tiểu Lý sẽ giúp tôi, anh ấy đã biết rồi." },
   { sp: "B", han: "好吧，你写一个请假条，下班以前交给我。", py: "Hǎo ba, nǐ xiě yí gè qǐngjiàtiáo, xiàbān yǐqián jiāo gěi wǒ.", vi: "Được, bạn viết một đơn xin nghỉ, trước khi tan làm nộp cho tôi." },
   { sp: "A", han: "好的，谢谢经理。", py: "Hǎo de, xièxie jīnglǐ.", vi: "Vâng, cảm ơn giám đốc." },
   { sp: "B", han: "不用谢，希望你爸爸早点儿好起来。", py: "Bú yòng xiè, xīwàng nǐ bàba zǎo diǎnr hǎo qǐlái.", vi: "Không cần cảm ơn, mong bố bạn mau khỏe lại." } ],
  note: "Đoạn hội thoại tự soạn. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
  questions: [
   { q: "Người A muốn xin nghỉ mấy ngày?", o: ["Ba ngày", "Hai ngày", "Năm ngày", "Một tuần"], a: 0, why: "A nói: 我想请三天假." },
   { q: "Người A xin nghỉ từ thứ mấy đến thứ mấy?", o: ["Thứ Hai đến thứ Tư tuần sau", "Thứ Hai đến thứ Sáu tuần sau", "Thứ Tư đến thứ Sáu tuần sau", "Thứ Bảy đến thứ Hai"], a: 0, why: "A nói: 下个星期一到星期三." },
   { q: "Vì sao người A xin nghỉ phép?", o: ["Bố ốm, muốn về nhà thăm", "Mẹ ốm, muốn về nhà thăm", "Muốn đi du lịch", "Muốn chuyển nhà"], a: 0, why: "A nói: 我爸爸生病了，我要回家看他." },
   { q: "Ai sẽ giúp người A làm việc trong lúc nghỉ?", o: ["Tiểu Lý", "Giám đốc Vương", "Đồng nghiệp mới", "Không ai giúp"], a: 0, why: "A nói: 小李会帮我." },
   { q: "Giám đốc yêu cầu người A làm gì trước khi tan làm?", o: ["Viết đơn xin nghỉ và nộp cho giám đốc", "Gọi điện cho Tiểu Lý", "Hoàn thành hết công việc", "Hẹn gặp lại vào thứ Hai"], a: 0, why: "B nói: 你写一个请假条，下班以前交给我." } ] },
{ id: "v214-s6-l-ai-giaovien", stage: 6, title: "Tranh luận: trí tuệ nhân tạo có thay thế giáo viên?", topic: "Xã hội",
  lines: [
   { sp: "A", han: "你觉得人工智能会代替老师吗？", py: "Nǐ juéde réngōng zhìnéng huì dàitì lǎoshī ma?", vi: "Bạn nghĩ trí tuệ nhân tạo có thay thế giáo viên không?" },
   { sp: "B", han: "不会完全代替，但是教学方法一定会改变。", py: "Bú huì wánquán dàitì, dànshì jiàoxué fāngfǎ yídìng huì gǎibiàn.", vi: "Sẽ không thay thế hoàn toàn, nhưng phương pháp dạy học chắc chắn sẽ thay đổi." },
   { sp: "A", han: "为什么？人工智能可以回答很多问题。", py: "Wèishénme? Réngōng zhìnéng kěyǐ huídá hěn duō wèntí.", vi: "Vì sao? Trí tuệ nhân tạo có thể trả lời rất nhiều câu hỏi." },
   { sp: "B", han: "回答问题只是学习的一部分。老师还能鼓励学生，帮助学生建立信心。", py: "Huídá wèntí zhǐ shì xuéxí de yí bùfèn. Lǎoshī hái néng gǔlì xuéshēng, bāngzhù xuéshēng jiànlì xìnxīn.", vi: "Trả lời câu hỏi chỉ là một phần của việc học. Giáo viên còn có thể khích lệ học sinh, giúp học sinh xây dựng sự tự tin." },
   { sp: "A", han: "你说得对，机器没有感情，不能真正理解学生。", py: "Nǐ shuō de duì, jīqì méi yǒu gǎnqíng, bù néng zhēnzhèng lǐjiě xuéshēng.", vi: "Bạn nói đúng, máy móc không có cảm xúc, không thể thực sự hiểu học sinh." },
   { sp: "B", han: "对，不过老师也要学会用新技术，不然就会落后。", py: "Duì, búguò lǎoshī yě yào xuéhuì yòng xīn jìshù, bùrán jiù huì luòhòu.", vi: "Đúng, tuy nhiên giáo viên cũng phải học cách dùng công nghệ mới, nếu không sẽ bị lạc hậu." },
   { sp: "A", han: "是啊，未来的老师应该是人和技术一起合作。", py: "Shì a, wèilái de lǎoshī yīnggāi shì rén hé jìshù yìqǐ hézuò.", vi: "Đúng vậy, giáo viên tương lai nên là con người và công nghệ cùng hợp tác." },
   { sp: "B", han: "没错，技术是工具，教育的核心还是人。", py: "Méi cuò, jìshù shì gōngjù, jiàoyù de héxīn háishi rén.", vi: "Không sai, công nghệ là công cụ, cốt lõi của giáo dục vẫn là con người." } ],
  note: "Đoạn hội thoại tự soạn. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
  questions: [
   { q: "Người B nghĩ AI có thay thế hoàn toàn giáo viên không?", o: ["Không, nhưng phương pháp dạy sẽ thay đổi", "Có, giáo viên sẽ biến mất", "Không biết", "Chỉ thay thế giáo viên dạy toán"], a: 0, why: "B nói: 不会完全代替，但是教学方法一定会改变." },
   { q: "Theo người B, ngoài trả lời câu hỏi, giáo viên còn làm được gì?", o: ["Khích lệ học sinh và giúp các em tự tin", "Chấm bài nhanh hơn máy", "Dạy nhiều môn cùng lúc", "Nhớ hết mọi kiến thức"], a: 0, why: "B nói: 老师还能鼓励学生，帮助学生建立信心." },
   { q: "Người A nói máy móc thiếu điều gì?", o: ["Cảm xúc và sự thấu hiểu thật sự", "Tốc độ trả lời", "Kiến thức", "Thời gian"], a: 0, why: "A nói: 机器没有感情，不能真正理解学生." },
   { q: "Người B khuyên giáo viên nên làm gì?", o: ["Học cách dùng công nghệ mới", "Ngừng dùng công nghệ", "Chỉ dạy bằng sách giấy", "Nghỉ việc"], a: 0, why: "B nói: 老师也要学会用新技术，不然就会落后." },
   { q: "Hai người cùng đồng ý điều gì về tương lai?", o: ["Con người và công nghệ cùng hợp tác, cốt lõi giáo dục vẫn là con người", "AI sẽ thay thế hết giáo viên", "Giáo viên không cần học thêm gì", "Học sinh chỉ cần học với máy"], a: 0, why: "A nói 未来的老师应该是人和技术一起合作; B nói 技术是工具，教育的核心还是人." } ] },
{ id: "v214-s6-l-apluc", stage: 6, title: "Áp lực công việc và cách thư giãn", topic: "Xã hội",
  lines: [
   { sp: "A", han: "最近工作压力太大了，每天都要加班到很晚。", py: "Zuìjìn gōngzuò yālì tài dà le, měitiān dōu yào jiābān dào hěn wǎn.", vi: "Gần đây áp lực công việc lớn quá, ngày nào cũng phải làm thêm đến rất muộn." },
   { sp: "B", han: "你们公司最近很忙吗？是什么原因？", py: "Nǐmen gōngsī zuìjìn hěn máng ma? Shì shénme yuányīn?", vi: "Công ty các bạn gần đây rất bận à? Nguyên nhân là gì?" },
   { sp: "A", han: "因为要完成一个大项目，时间很紧，任务也很多。", py: "Yīnwèi yào wánchéng yí gè dà xiàngmù, shíjiān hěn jǐn, rènwù yě hěn duō.", vi: "Vì phải hoàn thành một dự án lớn, thời gian rất gấp, nhiệm vụ cũng rất nhiều." },
   { sp: "B", han: "你有没有跟经理谈过？也许可以请别人帮忙。", py: "Nǐ yǒu méi yǒu gēn jīnglǐ tán guo? Yěxǔ kěyǐ qǐng bié rén bāngmáng.", vi: "Bạn đã nói chuyện với giám đốc chưa? Có lẽ có thể nhờ người khác giúp." },
   { sp: "A", han: "谈过，经理说下个月会增加两个人手。", py: "Tán guo, jīnglǐ shuō xià gè yuè huì zēngjiā liǎng gè rénshǒu.", vi: "Đã nói rồi, giám đốc nói tháng sau sẽ tăng thêm hai người." },
   { sp: "B", han: "那就好。你平时怎么放松？运动还是听音乐？", py: "Nà jiù hǎo. Nǐ píngshí zěnme fàngsōng? Yùndòng háishi tīng yīnyuè?", vi: "Vậy thì tốt. Bình thường bạn thư giãn thế nào? Vận động hay nghe nhạc?" },
   { sp: "A", han: "我每天晚上跑步半个小时，跑完步就觉得轻松多了。", py: "Wǒ měitiān wǎnshang pǎobù bàn gè xiǎoshí, pǎo wán bù jiù juéde qīngsōng duō le.", vi: "Mỗi tối tôi chạy bộ nửa giờ, chạy xong là thấy nhẹ nhõm hơn nhiều." },
   { sp: "B", han: "这个办法不错，我也应该多运动，少熬夜。", py: "Zhège bànfǎ bú cuò, wǒ yě yīnggāi duō yùndòng, shǎo áoyè.", vi: "Cách này hay, tôi cũng nên vận động nhiều hơn, thức khuya ít đi." } ],
  note: "Đoạn hội thoại tự soạn. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
  questions: [
   { q: "Gần đây người A gặp vấn đề gì?", o: ["Áp lực công việc lớn, ngày nào cũng làm thêm đến muộn", "Không tìm được việc làm", "Muốn đổi công ty", "Sức khỏe yếu"], a: 0, why: "A nói: 最近工作压力太大了，每天都要加班到很晚." },
   { q: "Vì sao công ty của A bận?", o: ["Phải hoàn thành một dự án lớn, thời gian gấp", "Có quá nhiều nhân viên mới", "Giám đốc đi công tác", "Máy tính bị hỏng"], a: 0, why: "A nói: 因为要完成一个大项目，时间很紧，任务也很多." },
   { q: "Giám đốc hứa tháng sau sẽ làm gì?", o: ["Tăng thêm hai người", "Cho mọi người nghỉ phép", "Tăng lương", "Giảm khối lượng việc"], a: 0, why: "A nói: 经理说下个月会增加两个人手." },
   { q: "Người A thư giãn bằng cách nào?", o: ["Mỗi tối chạy bộ nửa giờ", "Nghe nhạc cả đêm", "Đi du lịch", "Ngủ sớm"], a: 0, why: "A nói: 我每天晚上跑步半个小时." },
   { q: "Người B rút ra điều gì cho bản thân?", o: ["Nên vận động nhiều hơn, thức khuya ít đi", "Nên xin nghỉ việc", "Nên làm thêm nhiều hơn", "Nên chuyển nhà"], a: 0, why: "B nói: 我也应该多运动，少熬夜." } ] }
];
ZH_LISTENING.push.apply(ZH_LISTENING, ZH_LISTEN_EXPAND_V214D);
