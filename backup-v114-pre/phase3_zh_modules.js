// Pha 3 — Bổ sung module tiếng Trung (tự soạn 100%, không trích nguyên văn giáo trình).
// CHỈ append vào ZH_*; KHÔNG thêm bộ zhVocab; KHÔNG mở cổng kiểm tra/thi thử nào.
// Quy ước pinyin theo mẫu cũ: giữ dấu thanh gốc, riêng 一/不 biến thanh theo câu
// (ví dụ: 一边 đọc yìbiān vì 边 thanh 1; 不去 đọc búqù vì 去 thanh 4).
// Trường speak ở mục ngữ pháp giữ dạng chữ Hán thuần như mẫu cũ để đọc máy;
// mọi câu đó đều đã có đủ pinyin + dịch tiếng Việt ở trường examples.
(function () {
var N2 = "Bài tự soạn theo chủ đề đời sống trình độ HSK2 (hệ 6 cấp cũ); ví dụ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức.";
var N3 = "Bài tự soạn theo chủ đề đời sống trình độ HSK3 (hệ 6 cấp cũ); ví dụ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức.";
var N4 = "Bài tự soạn theo chủ đề đời sống trình độ HSK4 (hệ 6 cấp cũ); ví dụ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức.";
var N5 = "Bài tự soạn theo chủ đề đời sống trình độ HSK5 (hệ 6 cấp cũ); ví dụ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức.";
var N6 = "Bài tự soạn theo chủ đề đời sống trình độ HSK6 (hệ 6 cấp cũ); ví dụ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức.";
function spNote(st) { return "Kịch bản tự soạn theo chủ đề đời sống trình độ HSK" + st + " (hệ 6 cấp cũ); lời thoại tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Bài này là tự luyện nói nhại, chưa chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp, không tính đạt cũng không tính chưa đạt."; }
function roNote(st) { return "Tình huống tự soạn theo chủ đề đời sống trình độ HSK" + st + " (hệ 6 cấp cũ); lời thoại tự viết, không trích nguyên văn giáo trình. Thoại đối tác nghe bằng giọng đọc máy zh-CN. Tình huống này không chấm điểm — AI chấm tiếng Trung đang chờ nâng cấp, không tính đạt cũng không tính chưa đạt."; }
var RO_TIP = "Học để dùng được, không học vẹt: hiểu ý từng lượt rồi nói lại bằng lời của mình cũng được. Đối tác nói gì chưa hiểu thì bấm Nghe lại.";

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, [
{
"id": "p3-s2-g-zai", "stage": 2, "title": "在…买东西 — ở (nơi chốn) mua đồ",
"hook": "“我在市场买青菜” — tôi mua rau xanh ở chợ: 在 + nơi chốn nói làm việc ở đâu.",
"examples": [
"我在市场买青菜。(Wǒ zài shìchǎng mǎi qīngcài.) — Tôi mua rau xanh ở chợ.",
"他在学校上课。(Tā zài xuéxiào shàngkè.) — Anh ấy học ở trường.",
"我们在家里吃饭。(Wǒmen zài jiā lǐ chī fàn.) — Chúng tôi ăn cơm ở nhà.",
"妈妈在超市买水果。(Māma zài chāoshì mǎi shuǐguǒ.) — Mẹ mua hoa quả ở siêu thị."
],
"speak": "我在市场买青菜。他在学校上课。我们在家里吃饭。妈妈在超市买水果。",
"rule": "在 đứng trước nơi chốn, sau chủ ngữ: 我 + 在 + 市场 + 买青菜. Hỏi ở đâu dùng 在哪里, ví dụ: 你在哪里买菜？— Bạn mua rau ở đâu?",
"tip": "Đừng đặt nơi chốn sau động từ kiểu “买青菜在市场”: trong tiếng Trung, nơi chốn đi với 在 phải đứng trước động từ.",
"note": N2,
"quiz": [
{"q": "Câu nào đúng?", "o": ["我在市场买青菜", "我市场在买青菜", "我买青菜在市场", "市场我在买青菜"], "a": 0, "why": "在 + nơi chốn đứng trước động từ 买: 在市场买青菜."},
{"q": "“他在学校上课” nghĩa là gì?", "o": ["Anh ấy học ở trường", "Anh ấy đi chợ", "Anh ấy ăn cơm ở nhà", "Anh ấy mua đồ ở siêu thị"], "a": 0, "why": "在学校 là ở trường, 上课 là học."},
{"q": "Điền vào chỗ trống: 我___家里吃饭。", "o": ["在", "是", "有", "和"], "a": 0, "why": "在家里 là ở nhà."},
{"q": "Câu nào dùng 在 SAI?", "o": ["我在市场买菜", "他在家里看书", "我们在学校上课", "我买菜在市场"], "a": 3, "why": "在 + nơi chốn phải đứng trước động từ, không đứng cuối câu."},
{"q": "Hỏi “bạn mua rau ở đâu” nói thế nào?", "o": ["你在哪里买菜？", "你买菜哪里？", "你在哪里菜买？", "哪里你在买菜？"], "a": 0, "why": "在哪里 hỏi nơi chốn, đứng trước động từ 买."},
{"q": "“妈妈在超市买水果” — mẹ mua gì?", "o": ["Hoa quả", "Rau xanh", "Quần áo", "Sách"], "a": 0, "why": "水果 là hoa quả, 超市 là siêu thị."}
]
},
{
"id": "p3-s2-g-hui", "stage": 2, "title": "会 — biết làm (qua học tập)",
"hook": "“我会用电脑上网课” — tôi biết dùng máy tính học online: 会 nói kỹ năng đã học được.",
"examples": [
"我会用电脑上网课。(Wǒ huì yòng diànnǎo shàng wǎngkè.) — Tôi biết dùng máy tính học online.",
"她会说汉语。(Tā huì shuō Hànyǔ.) — Cô ấy biết nói tiếng Trung.",
"我不会做这道菜。(Wǒ bú huì zuò zhè dào cài.) — Tôi không biết làm món này.",
"他会骑自行车。(Tā huì qí zìxíngchē.) — Anh ấy biết đi xe đạp."
],
"speak": "我会用电脑上网课。她会说汉语。我不会做这道菜。他会骑自行车。",
"rule": "会 + động từ: biết làm việc đó vì đã học. Phủ định: 不会. Hỏi: 你会…吗？Trong 4 ví dụ này, 会 là “biết làm”, không phải “sẽ”. Chú ý: 不 trước 会 (thanh 4) đọc thành bú, nên đọc bú huì.",
"tip": "Người Việt hay dịch 会 lúc nào cũng là “sẽ”: ở bài này hãy nhớ 会 = biết làm sau khi học.",
"note": N2,
"quiz": [
{"q": "“我会说汉语” nghĩa là gì?", "o": ["Tôi biết nói tiếng Trung", "Tôi sẽ nói tiếng Trung", "Tôi thích tiếng Trung", "Tôi đang nói tiếng Trung"], "a": 0, "why": "会 + 说 là biết nói (kỹ năng đã học)."},
{"q": "Phủ định của 会 là gì?", "o": ["不会", "没会", "不有会", "会不"], "a": 0, "why": "不会 là không biết làm."},
{"q": "Điền vào chỗ trống: 她___用电脑。", "o": ["会", "是", "在", "有"], "a": 0, "why": "会用电脑 là biết dùng máy tính."},
{"q": "Câu nào SAI?", "o": ["我会骑自行车", "她会说汉语", "我会用电脑", "我说会汉语"], "a": 3, "why": "会 đứng trước động từ 说, không đứng sau 说."},
{"q": "Hỏi bạn có biết dùng máy tính không, nói thế nào?", "o": ["你会用电脑吗？", "你用电脑会吗？", "你会电脑用吗？", "会你用电脑吗？"], "a": 0, "why": "你会…吗 là mẫu hỏi biết làm hay không."},
{"q": "“我不会做这道菜” — tôi thế nào với món này?", "o": ["Không biết làm", "Không thích ăn", "Đang làm", "Đã làm xong"], "a": 0, "why": "不会做 là không biết làm."}
]
},
{
"id": "p3-s3-g-yibian", "stage": 3, "title": "一边…一边… — vừa… vừa… (hai việc cùng lúc)",
"hook": "“我一边上网课，一边记笔记” — tôi vừa học online vừa ghi chép: hai việc cùng một người, cùng lúc.",
"examples": [
"我一边上网课，一边记笔记。(Wǒ yìbiān shàng wǎngkè, yìbiān jì bǐjì.) — Tôi vừa học online vừa ghi chép.",
"他一边吃饭，一边看电视。(Tā yìbiān chī fàn, yìbiān kàn diànshì.) — Anh ấy vừa ăn cơm vừa xem tivi.",
"我们一边走路，一边聊天。(Wǒmen yìbiān zǒu lù, yìbiān liáo tiān.) — Chúng tôi vừa đi bộ vừa trò chuyện.",
"妈妈一边做饭，一边听音乐。(Māma yìbiān zuò fàn, yìbiān tīng yīnyuè.) — Mẹ vừa nấu cơm vừa nghe nhạc."
],
"speak": "我一边上网课，一边记笔记。他一边吃饭，一边看电视。我们一边走路，一边聊天。妈妈一边做饭，一边听音乐。",
"rule": "Chủ ngữ + 一边 + việc 1 + 一边 + việc 2; hai việc cùng lúc, cùng một người. Chú ý thanh điệu: 一 trước 边 (thanh 1) đọc thành yì, nên trong câu này đọc yìbiān.",
"tip": "Đừng dùng 一边 cho hai việc làm lần lượt (trước rồi sau): việc lần lượt dùng 先…再….",
"note": N3,
"quiz": [
{"q": "Câu nào nói hai việc cùng lúc?", "o": ["我一边上网课，一边记笔记", "我先上网课，再记笔记", "我上网课记笔记", "我一边上网课，记笔记"], "a": 0, "why": "Cần hai 一边 mới nói hai việc cùng lúc."},
{"q": "一边 trong câu đọc là gì?", "o": ["yìbiān", "yībiān", "yíbiān", "yìbiàn"], "a": 0, "why": "一 trước 边 (thanh 1) đọc thành yì: yìbiān."},
{"q": "Điền vào chỗ trống: 他一边吃饭，___看电视。", "o": ["一边", "先", "再", "就"], "a": 0, "why": "Việc thứ hai cũng cần 一边."},
{"q": "Câu nào SAI?", "o": ["我一边走路，一边聊天", "他一边吃饭，一边看电视", "我一边上课，一边记笔记", "我一边吃饭，看电视"], "a": 3, "why": "Câu cuối thiếu 一边 thứ hai."},
{"q": "“妈妈一边做饭，一边听音乐” — mẹ làm gì cùng lúc?", "o": ["Nấu cơm và nghe nhạc", "Ăn cơm và xem tivi", "Đi bộ và trò chuyện", "Học và ghi chép"], "a": 0, "why": "做饭 là nấu cơm, 听音乐 là nghe nhạc."},
{"q": "Muốn nói “vừa đi bộ vừa trò chuyện” dùng mẫu nào?", "o": ["一边…一边…", "先…再…", "因为…所以…", "如果…就…"], "a": 0, "why": "Hai việc cùng lúc dùng 一边…一边…."}
]
},
{
"id": "p3-s3-g-xianzai", "stage": 3, "title": "先…再… — trước… rồi… (làm lần lượt)",
"hook": "“我先去市场，再回家做饭” — tôi đi chợ trước, rồi về nhà nấu cơm: việc trước, việc sau, thứ tự không đổi được.",
"examples": [
"我先去市场，再回家做饭。(Wǒ xiān qù shìchǎng, zài huí jiā zuò fàn.) — Tôi đi chợ trước, rồi về nhà nấu cơm.",
"他先洗手，再吃饭。(Tā xiān xǐ shǒu, zài chī fàn.) — Anh ấy rửa tay trước, rồi ăn cơm.",
"我们先上课，再做作业。(Wǒmen xiān shàngkè, zài zuò zuòyè.) — Chúng tôi học trước, rồi làm bài tập.",
"你先坐公共汽车，再走路去学校。(Nǐ xiān zuò gōnggòng qìchē, zài zǒu lù qù xuéxiào.) — Bạn đi xe buýt trước, rồi đi bộ tới trường."
],
"speak": "我先去市场，再回家做饭。他先洗手，再吃饭。我们先上课，再做作业。你先坐公共汽车，再走路去学校。",
"rule": "先 + việc trước, 再 + việc sau. 先 đọc xiān (thanh 1), 再 đọc zài (thanh 4). Đảo thứ tự hai việc là đổi nghĩa.",
"tip": "Phân biệt cho rõ: cùng lúc dùng 一边…一边…, lần lượt dùng 先…再….",
"note": N3,
"quiz": [
{"q": "“我先去市场，再回家做饭” — việc nào làm trước?", "o": ["Đi chợ", "Về nhà nấu cơm", "Ăn cơm", "Rửa tay"], "a": 0, "why": "先去市场 là đi chợ trước."},
{"q": "Điền vào chỗ trống: 他先洗手，___吃饭。", "o": ["再", "一边", "还", "就"], "a": 0, "why": "Việc sau dùng 再."},
{"q": "Câu nào nói việc lần lượt đúng?", "o": ["我们先上课，再做作业", "我们一边上课，一边做作业", "我们上课做作业", "我们再上课，先做作业"], "a": 0, "why": "先上课，再做作业 là học trước, rồi làm bài tập."},
{"q": "“你先坐公共汽车，再走路去学校” — bạn đi thế nào?", "o": ["Đi xe buýt trước, rồi đi bộ", "Đi bộ trước, rồi đi xe buýt", "Chỉ đi xe buýt", "Chỉ đi bộ"], "a": 0, "why": "先坐公共汽车 là đi xe buýt trước."},
{"q": "先 đọc là gì?", "o": ["xiān", "xiǎn", "xiàn", "xián"], "a": 0, "why": "先 là thanh 1: xiān."},
{"q": "Muốn nói “học trước, rồi làm bài tập” dùng mẫu nào?", "o": ["先…再…", "一边…一边…", "虽然…但是…", "因为…所以…"], "a": 0, "why": "Việc lần lượt dùng 先…再…."}
]
},
{
"id": "p3-s3-g-chule", "stage": 3, "title": "除了…以外，还… — ngoài… còn…",
"hook": "“除了汉语以外，我还学英语” — ngoài tiếng Trung, tôi còn học tiếng Anh: thêm một thứ nữa, không phải loại trừ.",
"examples": [
"除了汉语以外，我还学英语。(Chúle Hànyǔ yǐwài, wǒ hái xué Yīngyǔ.) — Ngoài tiếng Trung, tôi còn học tiếng Anh.",
"除了市场以外，他还去超市买东西。(Chúle shìchǎng yǐwài, tā hái qù chāoshì mǎi dōngxi.) — Ngoài chợ, anh ấy còn đi siêu thị mua đồ.",
"除了米饭以外，我们还吃面条。(Chúle mǐfàn yǐwài, wǒmen hái chī miàntiáo.) — Ngoài cơm, chúng tôi còn ăn mì.",
"除了星期六以外，星期天我也休息。(Chúle Xīngqīliù yǐwài, Xīngqītiān wǒ yě xiūxi.) — Ngoài thứ bảy, chủ nhật tôi cũng nghỉ."
],
"speak": "除了汉语以外，我还学英语。除了市场以外，他还去超市买东西。除了米饭以外，我们还吃面条。除了星期六以外，星期天我也休息。",
"rule": "除了 A 以外 + 还/也 + B: ngoài A, còn B (A vẫn tính). Nhưng nếu sau đó là 都 thì nghĩa đổi thành “trừ A ra, tất cả đều…”, ví dụ: 除了星期天以外，我每天都上班 (trừ chủ nhật, ngày nào tôi cũng đi làm). 除了 đọc chúle: 除 thanh 2, 了 nhẹ.",
"tip": "Người Việt dễ nhầm nhất ở đây: nhìn chữ sau dấu phẩy mà đoán nghĩa — thấy 还/也 là “còn”, thấy 都 là “trừ”.",
"note": N3,
"quiz": [
{"q": "“除了汉语以外，我还学英语” — tôi học gì?", "o": ["Tiếng Trung và tiếng Anh", "Chỉ tiếng Anh", "Chỉ tiếng Trung", "Không học gì"], "a": 0, "why": "还学英语 là còn học tiếng Anh, ngoài tiếng Trung."},
{"q": "Điền vào chỗ trống: 除了米饭以外，我们___吃面条。", "o": ["还", "都", "就", "才"], "a": 0, "why": "还 mới là “còn”; 都 sẽ đổi nghĩa thành loại trừ."},
{"q": "“除了星期天以外，我每天都上班” nghĩa là gì?", "o": ["Trừ chủ nhật, ngày nào tôi cũng đi làm", "Ngoài chủ nhật, tôi còn đi làm", "Tôi chỉ đi làm chủ nhật", "Tôi nghỉ mọi ngày"], "a": 0, "why": "都 là tất cả đều, nên chủ nhật bị loại ra."},
{"q": "Câu nào dùng 除了…以外 mà nghĩa KHÁC “ngoài ra còn”?", "o": ["除了市场以外，他还去超市买东西", "除了星期天以外，我每天都上班", "除了汉语以外，我还学英语", "除了米饭以外，我们还吃面条"], "a": 1, "why": "Câu có 都 nghĩa là loại trừ, không phải “còn”."},
{"q": "除了 đọc đúng là gì?", "o": ["chúle", "chūle", "chùle", "chúliǎo"], "a": 0, "why": "除 thanh 2, 了 nhẹ: chúle."},
{"q": "Muốn nói “ngoài cơm còn ăn mì” dùng mẫu nào?", "o": ["除了…以外，还…", "除了…以外，都…", "虽然…但是…", "如果…就…"], "a": 0, "why": "“Còn” dùng 还, không dùng 都."}
]
}
]);

ZH_GRAMMAR.push.apply(ZH_GRAMMAR, [
{
"id": "p3-s4-g-duilaishuo", "stage": 4, "title": "对…来说 — đối với… mà nói",
"hook": "“对我来说，住在河内很方便” — đối với tôi, sống ở Hà Nội rất tiện: nêu góc nhìn của một người.",
"examples": [
"对我来说，住在河内很方便。(Duì wǒ lái shuō, zhù zài Hénèi hěn fāngbiàn.) — Đối với tôi, sống ở Hà Nội rất tiện.",
"对学生来说，早上上课有一点早。(Duì xuésheng lái shuō, zǎoshang shàngkè yǒu yìdiǎn zǎo.) — Đối với học sinh, học buổi sáng hơi sớm.",
"对他来说，学汉语不难。(Duì tā lái shuō, xué Hànyǔ bù nán.) — Đối với anh ấy, học tiếng Trung không khó.",
"对我们来说，坐公共汽车比开车便宜。(Duì wǒmen lái shuō, zuò gōnggòng qìchē bǐ kāi chē piányi.) — Đối với chúng tôi, đi xe buýt rẻ hơn lái xe."
],
"speak": "对我来说，住在河内很方便。对学生来说，早上上课有一点早。对他来说，学汉语不难。对我们来说，坐公共汽车比开车便宜。",
"rule": "对 + người + 来说, + nhận xét. 来说 đọc lái shuō: 来 thanh 2, 说 thanh 1. Mẫu này nêu góc nhìn, không nêu người nhận đồ.",
"tip": "Đừng nhầm 对…来说 với 给: 对…来说 là “đứng ở góc nhìn của ai”, 给 mới là “cho ai”.",
"note": N4,
"quiz": [
{"q": "“对我来说，住在河内很方便” — ai thấy tiện?", "o": ["Tôi", "Anh ấy", "Học sinh", "Chúng tôi"], "a": 0, "why": "对我来说 là đối với tôi."},
{"q": "Điền vào chỗ trống: 对学生___，早上上课有一点早。", "o": ["来说", "给说", "在说", "是说"], "a": 0, "why": "对学生来说 là đối với học sinh."},
{"q": "“对他来说，学汉语不难” nghĩa là gì?", "o": ["Đối với anh ấy, học tiếng Trung không khó", "Anh ấy không học tiếng Trung", "Anh ấy dạy tiếng Trung", "Tiếng Trung rất khó"], "a": 0, "why": "对他来说 nêu góc nhìn của anh ấy."},
{"q": "Câu nào đúng?", "o": ["对我们来说，坐公共汽车比开车便宜", "对我们给说，坐公共汽车比开车便宜", "我们对来说，坐公共汽车比开车便宜", "对我们来说开车，坐公共汽车比便宜"], "a": 0, "why": "Đúng mẫu: 对 + người + 来说 + nhận xét."},
{"q": "来说 đọc là gì?", "o": ["lái shuō", "lài shuō", "lái shuǒ", "lái shuò"], "a": 0, "why": "来 thanh 2, 说 thanh 1: lái shuō."},
{"q": "Muốn nói “đối với chúng tôi, đi xe buýt rẻ hơn lái xe” dùng mẫu nào?", "o": ["对…来说", "给…来说", "在…来说", "比…来说"], "a": 0, "why": "Góc nhìn của ai dùng 对…来说."}
]
},
{
"id": "p3-s4-g-jiyou", "stage": 4, "title": "既…又… — vừa… vừa… (hai đặc điểm cùng chiều)",
"hook": "“这个房间既便宜又干净” — phòng này vừa rẻ vừa sạch: hai đặc điểm tốt cùng một lúc.",
"examples": [
"这个房间既便宜又干净。(Zhège fángjiān jì piányi yòu gānjìng.) — Phòng này vừa rẻ vừa sạch.",
"这件衣服既好看又舒服。(Zhè jiàn yīfu jì hǎokàn yòu shūfu.) — Cái áo này vừa đẹp vừa thoải mái.",
"他既认真又努力。(Tā jì rènzhēn yòu nǔlì.) — Anh ấy vừa nghiêm túc vừa nỗ lực.",
"北京的冬天既冷又干。(Běijīng de dōngtiān jì lěng yòu gān.) — Mùa đông Bắc Kinh vừa lạnh vừa khô."
],
"speak": "这个房间既便宜又干净。这件衣服既好看又舒服。他既认真又努力。北京的冬天既冷又干。",
"rule": "既 + đặc điểm 1 + 又 + đặc điểm 2; hai đặc điểm cùng chiều (cùng tốt hoặc cùng xấu), không dùng mẫu này cho một tốt một xấu. 既 đọc jì (thanh 4), 又 đọc yòu (thanh 4).",
"tip": "Phân biệt: 一边…一边… nói hai VIỆC cùng lúc, 既…又… nói hai ĐẶC ĐIỂM cùng lúc.",
"note": N4,
"quiz": [
{"q": "“这个房间既便宜又干净” — phòng thế nào?", "o": ["Vừa rẻ vừa sạch", "Vừa rẻ vừa bẩn", "Vừa đắt vừa sạch", "Chỉ rẻ"], "a": 0, "why": "既便宜又干净 là vừa rẻ vừa sạch."},
{"q": "Điền vào chỗ trống: 这件衣服既好看___舒服。", "o": ["又", "还", "也", "就"], "a": 0, "why": "既 đi với 又."},
{"q": "Câu nào dùng 既…又… SAI về nghĩa?", "o": ["他既认真又努力", "这个房间既便宜又干净", "北京的冬天既冷又干", "这件衣服既好看又难看"], "a": 3, "why": "好看 và 难看 trái chiều, không dùng 既…又…."},
{"q": "既 đọc là gì?", "o": ["jì", "jī", "jǐ", "jí"], "a": 0, "why": "既 là thanh 4: jì."},
{"q": "“他既认真又努力” — anh ấy thế nào?", "o": ["Vừa nghiêm túc vừa nỗ lực", "Chỉ nghiêm túc", "Chỉ nỗ lực", "Không nghiêm túc"], "a": 0, "why": "既认真又努力 là vừa nghiêm túc vừa nỗ lực."},
{"q": "Muốn nói hai đặc điểm tốt cùng lúc dùng mẫu nào?", "o": ["既…又…", "一边…一边…", "先…再…", "虽然…但是…"], "a": 0, "why": "Hai đặc điểm dùng 既…又…; hai việc dùng 一边…一边…."}
]
},
{
"id": "p3-s5-g-yuqi", "stage": 5, "title": "与其…不如… — thay vì… chi bằng…",
"hook": "“与其在家等，不如去市场看看” — thay vì ở nhà chờ, chi bằng đi chợ xem: bỏ phương án kém, chọn phương án tốt hơn.",
"examples": [
"与其在家等，不如去市场看看。(Yǔqí zài jiā děng, bùrú qù shìchǎng kànkan.) — Thay vì ở nhà chờ, chi bằng đi chợ xem thử.",
"与其抱怨，不如想办法解决问题。(Yǔqí bàoyuàn, bùrú xiǎng bànfǎ jiějué wèntí.) — Thay vì than phiền, chi bằng nghĩ cách giải quyết vấn đề.",
"与其坐公共汽车，不如骑自行车，又快又健康。(Yǔqí zuò gōnggòng qìchē, bùrú qí zìxíngchē, yòu kuài yòu jiànkāng.) — Thay vì đi xe buýt, chi bằng đi xe đạp, vừa nhanh vừa khỏe.",
"与其一个人想，不如和同学讨论。(Yǔqí yí ge rén xiǎng, bùrú hé tóngxué tǎolùn.) — Thay vì một mình nghĩ, chi bằng thảo luận với bạn học."
],
"speak": "与其在家等，不如去市场看看。与其抱怨，不如想办法解决问题。与其坐公共汽车，不如骑自行车，又快又健康。与其一个人想，不如和同学讨论。",
"rule": "与其 + phương án bỏ + 不如 + phương án chọn. 与其 đọc yǔqí: 与 thanh 3, 其 thanh 2. 不如 đọc bùrú: 不 trước 如 (thanh 2) giữ bù.",
"tip": "Đừng đảo ngược: phương án sau 不如 mới là phương án được khuyên chọn.",
"note": N5,
"quiz": [
{"q": "“与其在家等，不如去市场看看” — khuyên làm gì?", "o": ["Đi chợ xem thử", "Ở nhà chờ", "Không làm gì", "Đi chợ mua đồ đắt"], "a": 0, "why": "Phương án sau 不如 là phương án được chọn: 去市场看看."},
{"q": "Điền vào chỗ trống: 与其抱怨，___想办法解决问题。", "o": ["不如", "而且", "但是", "如果"], "a": 0, "why": "与其 đi với 不如."},
{"q": "Câu nào khuyên đi xe đạp thay vì xe buýt?", "o": ["与其坐公共汽车，不如骑自行车", "与其骑自行车，不如坐公共汽车", "与其坐公共汽车，而且骑自行车", "与其坐公共汽车，但是骑自行车"], "a": 0, "why": "Phương án sau 不如 (骑自行车) là phương án được chọn."},
{"q": "与其 đọc là gì?", "o": ["yǔqí", "yúqí", "yǔqì", "yùqí"], "a": 0, "why": "与 thanh 3, 其 thanh 2: yǔqí."},
{"q": "“与其一个人想，不如和同学讨论” nghĩa là gì?", "o": ["Thay vì một mình nghĩ, chi bằng thảo luận với bạn học", "Một mình nghĩ tốt hơn thảo luận", "Không nên thảo luận", "Chỉ nên một mình nghĩ"], "a": 0, "why": "不如和同学讨论 là khuyên thảo luận với bạn học."},
{"q": "Muốn khuyên “thay vì than phiền, hãy nghĩ cách” dùng mẫu nào?", "o": ["与其…不如…", "虽然…但是…", "因为…所以…", "一边…一边…"], "a": 0, "why": "So sánh hai phương án, chọn phương án tốt hơn dùng 与其…不如…."}
]
},
{
"id": "p3-s5-g-budebu", "stage": 5, "title": "不得不 — đành phải / không thể không",
"hook": "“为了赶公共汽车，他不得不早起” — để kịp xe buýt, anh ấy đành phải dậy sớm: không muốn nhưng hoàn cảnh bắt buộc.",
"examples": [
"为了赶公共汽车，他不得不早起。(Wèile gǎn gōnggòng qìchē, tā bùdébù zǎo qǐ.) — Để kịp xe buýt, anh ấy đành phải dậy sớm.",
"天气太冷了，我们不得不穿外套。(Tiānqì tài lěng le, wǒmen bùdébù chuān wàitào.) — Trời lạnh quá, chúng tôi đành phải mặc áo khoác.",
"网络不好，他不得不去学校上课。(Wǎngluò bù hǎo, tā bùdébù qù xuéxiào shàngkè.) — Mạng không tốt, anh ấy đành phải tới trường học.",
"为了省钱，她不得不自己做饭。(Wèile shěng qián, tā bùdébù zìjǐ zuò fàn.) — Để tiết kiệm tiền, cô ấy đành phải tự nấu cơm."
],
"speak": "为了赶公共汽车，他不得不早起。天气太冷了，我们不得不穿外套。网络不好，他不得不去学校上课。为了省钱，她不得不自己做饭。",
"rule": "不得不 + động từ: hoàn cảnh bắt buộc, không phải vì thích. Đọc bùdébù. 为了… đọc wèile: 为 thanh 4, 了 nhẹ, nghĩa là “để…”.",
"tip": "Phân biệt: 必须 là “phải” theo quy định, 不得不 là “đành phải” vì hoàn cảnh dồn tới.",
"note": N5,
"quiz": [
{"q": "“为了赶公共汽车，他不得不早起” — vì sao anh ấy dậy sớm?", "o": ["Để kịp xe buýt", "Vì thích dậy sớm", "Vì trời lạnh", "Vì mạng không tốt"], "a": 0, "why": "为了赶公共汽车 là để kịp xe buýt."},
{"q": "Điền vào chỗ trống: 天气太冷了，我们___穿外套。", "o": ["不得不", "不会", "不想", "不能"], "a": 0, "why": "Trời lạnh quá nên đành phải mặc áo khoác: 不得不."},
{"q": "“网络不好，他不得不去学校上课” nghĩa là gì?", "o": ["Mạng không tốt, anh ấy đành phải tới trường học", "Mạng tốt, anh ấy ở nhà học", "Anh ấy thích tới trường", "Anh ấy không đi học"], "a": 0, "why": "网络不好 là mạng không tốt, nên đành phải tới trường."},
{"q": "不得不 đọc là gì?", "o": ["bùdébù", "búdébù", "bùdèbù", "búdèbú"], "a": 0, "why": "不得 đọc bùdé, 不 cuối đọc bù: bùdébù."},
{"q": "Câu nào dùng 不得不 đúng?", "o": ["为了省钱，她不得不自己做饭", "为了省钱，她不得不不做饭", "为了省钱，她不会得不做饭", "为了省钱，她得不得不做饭"], "a": 0, "why": "不得不 + động từ: 不得不自己做饭."},
{"q": "不得不 khác 必须 ở điểm nào?", "o": ["不得不 là đành phải vì hoàn cảnh; 必须 là phải theo quy định", "不得不 là không phải làm; 必须 là thích làm", "Hai từ giống hệt nhau", "不得不 chỉ dùng cho quá khứ"], "a": 0, "why": "不得不 nhấn mạnh hoàn cảnh bắt buộc."}
]
},
{
"id": "p3-s6-g-guigen", "stage": 6, "title": "归根到底 — rốt cuộc / xét cho cùng",
"hook": "“归根到底，健康最重要” — rốt cuộc, sức khỏe là quan trọng nhất: gạt chi tiết sang một bên, chốt điều cốt lõi.",
"examples": [
"归根到底，健康最重要。(Guī gēn dào dǐ, jiànkāng zuì zhòngyào.) — Rốt cuộc, sức khỏe là quan trọng nhất.",
"归根到底，学习要靠自己努力。(Guī gēn dào dǐ, xuéxí yào kào zìjǐ nǔlì.) — Rốt cuộc, học tập phải dựa vào chính mình nỗ lực.",
"归根到底，时间比钱更宝贵。(Guī gēn dào dǐ, shíjiān bǐ qián gèng bǎoguì.) — Rốt cuộc, thời gian quý hơn tiền.",
"归根到底，城市和农村都需要年轻人。(Guī gēn dào dǐ, chéngshì hé nóngcūn dōu xūyào niánqīng rén.) — Rốt cuộc, thành phố và nông thôn đều cần người trẻ."
],
"speak": "归根到底，健康最重要。归根到底，学习要靠自己努力。归根到底，时间比钱更宝贵。归根到底，城市和农村都需要年轻人。",
"rule": "归根到底 đứng đầu câu kết luận, sau đó là ý chính. Đọc guī gēn dào dǐ: 归 thanh 1, 根 thanh 1, 到 thanh 4, 底 thanh 3.",
"tip": "Dùng ở cuối đoạn lập luận để chốt ý, không dùng ở đầu đoạn khi chưa nêu lý do.",
"note": N6,
"quiz": [
{"q": "“归根到底，健康最重要” — ý chốt là gì?", "o": ["Sức khỏe là quan trọng nhất", "Tiền là quan trọng nhất", "Thời gian không quan trọng", "Học tập không quan trọng"], "a": 0, "why": "归根到底 chốt ý chính: 健康最重要."},
{"q": "归根到底 thường đứng ở đâu?", "o": ["Đầu câu kết luận", "Cuối câu hỏi", "Giữa hai động từ", "Sau lượng từ"], "a": 0, "why": "归根到底 mở đầu câu kết luận."},
{"q": "“归根到底，时间比钱更宝贵” nghĩa là gì?", "o": ["Rốt cuộc, thời gian quý hơn tiền", "Tiền quý hơn thời gian", "Thời gian và tiền bằng nhau", "Không cần thời gian"], "a": 0, "why": "时间比钱更宝贵 là thời gian quý hơn tiền."},
{"q": "归根到底 đọc là gì?", "o": ["guī gēn dào dǐ", "guǐ gēn dào dǐ", "guī gèn dào dǐ", "guī gēn dào dì"], "a": 0, "why": "归 1, 根 1, 到 4, 底 3: guī gēn dào dǐ."},
{"q": "Câu nào dùng 归根到底 đúng?", "o": ["归根到底，城市和农村都需要年轻人", "城市归根到底和农村都需要年轻人", "归根到底年轻人，城市和农村都需", "归根到底需要，城市和农村年轻人"], "a": 0, "why": "归根到底 đứng đầu câu kết luận."},
{"q": "Muốn chốt đoạn lập luận bằng “rốt cuộc” dùng từ nào?", "o": ["归根到底", "一边", "与其", "不得不"], "a": 0, "why": "归根到底 là “rốt cuộc / xét cho cùng”."}
]
},
{
"id": "p3-s6-g-tongshi", "stage": 6, "title": "与此同时 — đồng thời (cùng lúc đó, ở phía khác)",
"hook": "“城市在发展，与此同时，农村也在变化” — thành phố đang phát triển, đồng thời nông thôn cũng đang thay đổi: hai chuyện song song.",
"examples": [
"城市在发展，与此同时，农村也在变化。(Chéngshì zài fāzhǎn, yǔ cǐ tóngshí, nóngcūn yě zài biànhuà.) — Thành phố đang phát triển, đồng thời nông thôn cũng đang thay đổi.",
"他在北京工作，与此同时，他还在网上学习。(Tā zài Běijīng gōngzuò, yǔ cǐ tóngshí, tā hái zài wǎngshang xuéxí.) — Anh ấy làm việc ở Bắc Kinh, đồng thời còn học trên mạng.",
"年轻人去城市找工作，与此同时，家乡需要他们回来。(Niánqīng rén qù chéngshì zhǎo gōngzuò, yǔ cǐ tóngshí, jiāxiāng xūyào tāmen huí lái.) — Người trẻ đi thành phố tìm việc, đồng thời quê nhà cần họ trở về.",
"网课越来越多，与此同时，学生也需要学会自己安排时间。(Wǎngkè yuè lái yuè duō, yǔ cǐ tóngshí, xuésheng yě xūyào xué huì zìjǐ ānpái shíjiān.) — Lớp học online ngày càng nhiều, đồng thời học sinh cũng cần học cách tự sắp xếp thời gian."
],
"speak": "城市在发展，与此同时，农村也在变化。他在北京工作，与此同时，他还在网上学习。年轻人去城市找工作，与此同时，家乡需要他们回来。网课越来越多，与此同时，学生也需要学会自己安排时间。",
"rule": "与此同时 nối hai sự việc song song, thường ở đầu vế sau, sau dấu phẩy. Đọc yǔ cǐ tóngshí: 与 thanh 3, 此 thanh 3, 同 thanh 2, 时 thanh 2.",
"tip": "Phân biệt: 一边…一边… là một người làm hai việc; 与此同时 là hai sự việc song song, có thể khác chủ thể.",
"note": N6,
"quiz": [
{"q": "“城市在发展，与此同时，农村也在变化” — hai chuyện nào song song?", "o": ["Thành phố phát triển và nông thôn thay đổi", "Thành phố phát triển và thành phố thay đổi", "Nông thôn phát triển và thành phố đứng yên", "Chỉ nông thôn thay đổi"], "a": 0, "why": "与此同时 nối hai sự việc song song."},
{"q": "与此同时 thường đứng ở đâu?", "o": ["Đầu vế sau, sau dấu phẩy", "Cuối câu hỏi", "Giữa chủ ngữ và lượng từ", "Trước chủ ngữ đầu tiên"], "a": 0, "why": "与此同时 mở đầu vế sau."},
{"q": "“他在北京工作，与此同时，他还在网上学习” nghĩa là gì?", "o": ["Anh ấy làm việc ở Bắc Kinh, đồng thời còn học trên mạng", "Anh ấy nghỉ làm để học", "Anh ấy chỉ học, không làm", "Anh ấy rời Bắc Kinh"], "a": 0, "why": "与此同时 là đồng thời, hai việc song song."},
{"q": "与此同时 đọc là gì?", "o": ["yǔ cǐ tóngshí", "yú cǐ tóngshí", "yǔ cì tóngshí", "yǔ cǐ tōngshí"], "a": 0, "why": "与 3, 此 3, 同 2, 时 2: yǔ cǐ tóngshí."},
{"q": "Câu nào dùng 与此同时 đúng?", "o": ["网课越来越多，与此同时，学生也需要学会自己安排时间", "网课与此同时越来越多，学生也需要学会自己安排时间", "网课越来越多，学生与此同时也需要学会自己安排时间不对", "与此同时网课越来越多学生也需要学会自己安排时间"], "a": 0, "why": "与此同时 đứng đầu vế sau."},
{"q": "Muốn nối hai sự việc song song của hai chủ thể khác nhau dùng từ nào?", "o": ["与此同时", "一边…一边…", "先…再…", "与其…不如…"], "a": 0, "why": "Hai sự việc song song dùng 与此同时; một người hai việc dùng 一边…一边…."}
]
}
]);

ZH_READING.push.apply(ZH_READING, [
{
"id": "p3-s2-r-cho", "stage": 2, "title": "Chợ buổi sáng ở Hà Nội", "topic": "Đi chợ",
"text": "早上，妈妈去市场买菜。市场里有很多人。青菜很新鲜，鸡蛋也不贵。妈妈买了青菜、鸡蛋和水果。回家以后，妈妈做饭给我们吃。我们都说妈妈做的饭很好吃。",
"pinyin": "Zǎoshang, māma qù shìchǎng mǎi cài. Shìchǎng lǐ yǒu hěn duō rén. Qīngcài hěn xīnxiān, jīdàn yě bú guì. Māma mǎi le qīngcài, jīdàn hé shuǐguǒ. Huí jiā yǐhòu, māma zuò fàn gěi wǒmen chī. Wǒmen dōu shuō māma zuò de fàn hěn hǎochī.",
"vi": "Buổi sáng, mẹ đi chợ mua đồ ăn. Trong chợ có rất nhiều người. Rau xanh rất tươi, trứng gà cũng không đắt. Mẹ mua rau xanh, trứng gà và hoa quả. Sau khi về nhà, mẹ nấu cơm cho chúng tôi ăn. Chúng tôi đều nói cơm mẹ nấu rất ngon.",
"note": N2,
"questions": [
{"q": "Buổi sáng mẹ đi đâu?", "o": ["Đi chợ", "Đi trường", "Đi làm", "Đi công viên"], "a": 0, "why": "妈妈去市场买菜: mẹ đi chợ mua đồ ăn."},
{"q": "Trong chợ có gì?", "o": ["Rất nhiều người", "Rất ít người", "Không có ai", "Chỉ có mẹ"], "a": 0, "why": "市场里有很多人: trong chợ có rất nhiều người."},
{"q": "Rau xanh thế nào?", "o": ["Rất tươi", "Rất cũ", "Rất đắt", "Rất ít"], "a": 0, "why": "青菜很新鲜: rau xanh rất tươi."},
{"q": "Mẹ mua những gì?", "o": ["Rau xanh, trứng gà và hoa quả", "Chỉ mua rau xanh", "Chỉ mua trứng gà", "Quần áo và sách"], "a": 0, "why": "妈妈买了青菜、鸡蛋和水果."},
{"q": "Chúng tôi nói cơm mẹ nấu thế nào?", "o": ["Rất ngon", "Không ngon", "Rất mặn", "Chưa ăn"], "a": 0, "why": "妈妈做的饭很好吃: cơm mẹ nấu rất ngon."}
]
},
{
"id": "p3-s2-r-xebuyt", "stage": 2, "title": "Đi xe buýt đi học", "topic": "Đi xe buýt",
"text": "我每天坐公共汽车去学校。公共汽车站离我家不远。早上，车上有很多学生。七点半，我上车去学校。车上，我和同学聊天。八点，我到学校，开始上课。",
"pinyin": "Wǒ měitiān zuò gōnggòng qìchē qù xuéxiào. Gōnggòng qìchē zhàn lí wǒ jiā bù yuǎn. Zǎoshang, chē shang yǒu hěn duō xuésheng. Qī diǎn bàn, wǒ shàng chē qù xuéxiào. Chē shang, wǒ hé tóngxué liáo tiān. Bā diǎn, wǒ dào xuéxiào, kāishǐ shàngkè.",
"vi": "Mỗi ngày tôi đi xe buýt tới trường. Trạm xe buýt không xa nhà tôi. Buổi sáng, trên xe có nhiều học sinh. 7 giờ rưỡi, tôi lên xe đi học. Trên xe, tôi và bạn học trò chuyện. 8 giờ, tôi tới trường, bắt đầu học.",
"note": N2,
"questions": [
{"q": "Tôi đi học bằng gì?", "o": ["Xe buýt", "Xe đạp", "Tàu điện ngầm", "Đi bộ"], "a": 0, "why": "坐公共汽车去学校: đi xe buýt tới trường."},
{"q": "Trạm xe buýt cách nhà thế nào?", "o": ["Không xa", "Rất xa", "Ở trường", "Ở chợ"], "a": 0, "why": "公共汽车站离我家不远: trạm xe buýt không xa nhà tôi."},
{"q": "Mấy giờ tôi lên xe?", "o": ["7 giờ rưỡi", "7 giờ", "8 giờ", "6 giờ rưỡi"], "a": 0, "why": "七点半，我上车: 7 giờ rưỡi tôi lên xe."},
{"q": "Trên xe tôi làm gì?", "o": ["Trò chuyện với bạn học", "Ngủ", "Ăn cơm", "Đọc báo"], "a": 0, "why": "车上，我和同学聊天: trên xe tôi trò chuyện với bạn học."},
{"q": "Mấy giờ tôi tới trường?", "o": ["8 giờ", "7 giờ rưỡi", "9 giờ", "7 giờ"], "a": 0, "why": "八点，我到学校: 8 giờ tôi tới trường."}
]
},
{
"id": "p3-s3-r-que", "stage": 3, "title": "Quê nhà ở miền Bắc", "topic": "Quê nhà",
"text": "我的家乡在越南北部的一个村子里。村子前面有一条小河，后面有很多田地。爷爷奶奶住在村子里，他们种青菜，也养鸡。每年夏天，我回老家看爷爷奶奶。早上，我和爷爷去田地里走路。晚上，我们一家人吃饭，聊天，很开心。",
"pinyin": "Wǒ de jiāxiāng zài Yuènán běibù de yí ge cūnzi lǐ. Cūnzi qiánmiàn yǒu yì tiáo xiǎo hé, hòumiàn yǒu hěn duō tiándì. Yéye nǎinai zhù zài cūnzi lǐ, tāmen zhòng qīngcài, yě yǎng jī. Měi nián xiàtiān, wǒ huí lǎojiā kàn yéye nǎinai. Zǎoshang, wǒ hé yéye qù tiándì lǐ zǒu lù. Wǎnshang, wǒmen yì jiā rén chī fàn, liáo tiān, hěn kāixīn.",
"vi": "Quê tôi ở một làng thuộc miền Bắc Việt Nam. Trước làng có một con sông nhỏ, sau làng có nhiều ruộng. Ông bà sống ở làng, ông bà trồng rau xanh, cũng nuôi gà. Mỗi năm mùa hè, tôi về quê thăm ông bà. Buổi sáng, tôi và ông đi bộ ra ruộng. Buổi tối, cả nhà ăn cơm, trò chuyện, rất vui.",
"note": N3,
"questions": [
{"q": "Quê của tôi ở đâu?", "o": ["Một làng ở miền Bắc Việt Nam", "Một thành phố ở miền Nam", "Ở Bắc Kinh", "Ở Thượng Hải"], "a": 0, "why": "我的家乡在越南北部的一个村子里."},
{"q": "Trước làng có gì?", "o": ["Một con sông nhỏ", "Một con đường lớn", "Một trường học", "Một siêu thị"], "a": 0, "why": "村子前面有一条小河."},
{"q": "Ông bà ở quê làm gì?", "o": ["Trồng rau xanh và nuôi gà", "Chỉ nuôi gà", "Chỉ trồng rau", "Đi làm ở thành phố"], "a": 0, "why": "他们种青菜，也养鸡."},
{"q": "Mùa nào tôi về quê?", "o": ["Mùa hè", "Mùa đông", "Mùa xuân", "Mùa thu"], "a": 0, "why": "每年夏天，我回老家."},
{"q": "Buổi tối cả nhà làm gì?", "o": ["Ăn cơm và trò chuyện", "Đi chợ", "Đi học", "Đi xe buýt"], "a": 0, "why": "晚上，我们一家人吃饭，聊天."}
]
},
{
"id": "p3-s3-r-hocline", "stage": 3, "title": "Một buổi học online", "topic": "Học online",
"text": "今天晚上，我在家里上网课。老师在电脑里讲课，同学也在网上听课。开始的时候，网络不太好，我听不清楚。后来，网络好了，我能听清楚老师的话。下课以后，我做作业，还复习今天的课。我觉得上网课很方便，不用去学校。",
"pinyin": "Jīntiān wǎnshang, wǒ zài jiā lǐ shàng wǎngkè. Lǎoshī zài diànnǎo lǐ jiǎngkè, tóngxué yě zài wǎngshang tīngkè. Kāishǐ de shíhou, wǎngluò bú tài hǎo, wǒ tīng bù qīngchu. Hòulái, wǎngluò hǎo le, wǒ néng tīng qīngchu lǎoshī de huà. Xiàkè yǐhòu, wǒ zuò zuòyè, hái fùxí jīntiān de kè. Wǒ juéde shàng wǎngkè hěn fāngbiàn, bú yòng qù xuéxiào.",
"vi": "Tối nay, tôi học online ở nhà. Cô giáo giảng bài trên máy tính, bạn học cũng nghe giảng trên mạng. Lúc bắt đầu, mạng không tốt lắm, tôi nghe không rõ. Sau đó, mạng tốt rồi, tôi có thể nghe rõ lời cô giáo. Sau giờ học, tôi làm bài tập, còn ôn bài hôm nay. Tôi thấy học online rất tiện, không cần tới trường.",
"note": N3,
"questions": [
{"q": "Tối nay tôi học ở đâu?", "o": ["Ở nhà", "Ở trường", "Ở công viên", "Ở nhà bạn"], "a": 0, "why": "我在家里上网课: tôi học online ở nhà."},
{"q": "Lúc bắt đầu mạng thế nào?", "o": ["Không tốt lắm", "Rất tốt", "Không có mạng", "Rất nhanh"], "a": 0, "why": "开始的时候，网络不太好."},
{"q": "Sau đó tôi nghe thế nào?", "o": ["Nghe rõ lời cô giáo", "Vẫn nghe không rõ", "Không nghe gì", "Không học nữa"], "a": 0, "why": "后来，网络好了，我能听清楚老师的话."},
{"q": "Sau giờ học tôi làm gì?", "o": ["Làm bài tập và ôn bài", "Chỉ chơi điện thoại", "Đi chợ", "Đi ngủ ngay"], "a": 0, "why": "下课以后，我做作业，还复习今天的课."},
{"q": "Tôi thấy học online thế nào?", "o": ["Rất tiện, không cần tới trường", "Rất bất tiện", "Rất khó", "Không thích"], "a": 0, "why": "我觉得上网课很方便，不用去学校."}
]
},
{
"id": "p3-s3-r-thoitiet", "stage": 3, "title": "Thời tiết miền Bắc đổi mùa", "topic": "Thời tiết miền Bắc",
"text": "河内的冬天很冷，有时候还下小雨。早上出门的时候，要穿外套，还要带雨伞。妈妈说，天气冷的时候要多穿衣服，不要感冒。下午，雨停了，但是风很大。晚上，家里很暖和，我们喝热水，吃热饭。我喜欢冬天，因为可以穿好看的毛衣。",
"pinyin": "Hénèi de dōngtiān hěn lěng, yǒu shíhou hái xià xiǎoyǔ. Zǎoshang chūmén de shíhou, yào chuān wàitào, hái yào dài yǔsǎn. Māma shuō, tiānqì lěng de shíhou yào duō chuān yīfu, bú yào gǎnmào. Xiàwǔ, yǔ tíng le, dànshì fēng hěn dà. Wǎnshang, jiā lǐ hěn nuǎnhuo, wǒmen hē rè shuǐ, chī rè fàn. Wǒ xǐhuan dōngtiān, yīnwèi kěyǐ chuān hǎokàn de máoyī.",
"vi": "Mùa đông Hà Nội rất lạnh, có lúc còn mưa nhỏ. Buổi sáng lúc ra khỏi nhà, phải mặc áo khoác, còn phải mang ô. Mẹ nói, lúc trời lạnh phải mặc nhiều áo, đừng để bị cảm. Buổi chiều, mưa tạnh rồi, nhưng gió rất to. Buổi tối, trong nhà rất ấm, chúng tôi uống nước nóng, ăn cơm nóng. Tôi thích mùa đông, vì có thể mặc áo len đẹp.",
"note": N3,
"questions": [
{"q": "Mùa đông Hà Nội thế nào?", "o": ["Rất lạnh, có lúc mưa nhỏ", "Rất nóng", "Không mưa", "Rất ấm"], "a": 0, "why": "河内的冬天很冷，有时候还下小雨."},
{"q": "Buổi sáng ra ngoài cần gì?", "o": ["Áo khoác và ô", "Chỉ cần ô", "Chỉ cần áo len", "Không cần gì"], "a": 0, "why": "要穿外套，还要带雨伞."},
{"q": "Mẹ dặn gì khi trời lạnh?", "o": ["Mặc nhiều áo, đừng để bị cảm", "Mặc ít áo", "Không cần mặc áo", "Ra ngoài chơi"], "a": 0, "why": "要多穿衣服，不要感冒."},
{"q": "Buổi chiều thế nào?", "o": ["Mưa tạnh nhưng gió rất to", "Vẫn mưa to", "Không có gió", "Trời nóng"], "a": 0, "why": "下午，雨停了，但是风很大."},
{"q": "Vì sao tôi thích mùa đông?", "o": ["Vì có thể mặc áo len đẹp", "Vì trời nóng", "Vì không cần mặc áo", "Vì được nghỉ học"], "a": 0, "why": "我喜欢冬天，因为可以穿好看的毛衣."}
]
}
]);

ZH_READING.push.apply(ZH_READING, [
{
"id": "p3-s4-r-tro", "stage": 4, "title": "Thuê trọ chung với bạn", "topic": "Ở trọ",
"text": "小王在河内上大学，他和一个同学合租一个房间。房间不大，但是很干净，离学校也不远。每个月，他们一起付房租，还一起付水电费。住进来以前，他们和房东签了一个合同。合同上写了房租、水电费和住的时间。小王说，合租可以省钱，还可以和同学一起学习。",
"pinyin": "Xiǎo Wáng zài Hénèi shàng dàxué, tā hé yí ge tóngxué hézū yí ge fángjiān. Fángjiān bù dà, dànshì hěn gānjìng, lí xuéxiào yě bù yuǎn. Měi ge yuè, tāmen yìqǐ fù fángzū, hái yìqǐ fù shuǐdiànfèi. Zhù jìnlái yǐqián, tāmen hé fángdōng qiān le yí ge hétong. Hétong shang xiě le fángzū, shuǐdiànfèi hé zhù de shíjiān. Xiǎo Wáng shuō, hézū kěyǐ shěng qián, hái kěyǐ hé tóngxué yìqǐ xuéxí.",
"vi": "Tiểu Vương học đại học ở Hà Nội, cậu ấy thuê chung một phòng với một bạn học. Phòng không lớn, nhưng rất sạch, cũng không xa trường. Mỗi tháng, họ cùng trả tiền thuê phòng, còn cùng trả tiền nước điện. Trước khi dọn vào ở, họ và chủ nhà ký một hợp đồng. Trên hợp đồng viết tiền thuê phòng, tiền nước điện và thời gian ở. Tiểu Vương nói, thuê chung có thể tiết kiệm tiền, còn có thể cùng bạn học học tập.",
"note": N4,
"questions": [
{"q": "Tiểu Vương thuê phòng với ai?", "o": ["Một bạn học", "Một mình", "Với bố mẹ", "Với thầy giáo"], "a": 0, "why": "他和一个同学合租一个房间."},
{"q": "Phòng thế nào?", "o": ["Không lớn nhưng rất sạch, không xa trường", "Rất lớn và rất xa trường", "Rất bẩn", "Ở quê"], "a": 0, "why": "房间不大，但是很干净，离学校也不远."},
{"q": "Mỗi tháng họ cùng trả gì?", "o": ["Tiền thuê phòng và tiền nước điện", "Chỉ tiền thuê phòng", "Chỉ tiền nước điện", "Tiền ăn"], "a": 0, "why": "他们一起付房租，还一起付水电费."},
{"q": "Trước khi dọn vào ở họ làm gì?", "o": ["Ký hợp đồng với chủ nhà", "Mua phòng", "Trả tiền ăn", "Chuyển trường"], "a": 0, "why": "他们和房东签了一个合同."},
{"q": "Theo Tiểu Vương, thuê chung có lợi gì?", "o": ["Tiết kiệm tiền và cùng bạn học học tập", "Tốn nhiều tiền hơn", "Không được học", "Phải ở xa trường"], "a": 0, "why": "合租可以省钱，还可以和同学一起学习."}
]
},
{
"id": "p3-s4-r-trungquoc", "stage": 4, "title": "Một tuần ở Thượng Hải", "topic": "Cuộc sống ở Trung Quốc",
"text": "小李去上海玩了一个星期。上海很大，人很多，地铁也很方便。早上，他坐地铁去外滩，看黄浦江。下午，他去市场买东西，还吃了上海的小吃。晚上，他在路边散步，看很高的楼。他说，上海很热闹，但是生活也很快，早上大家都很忙。",
"pinyin": "Xiǎo Lǐ qù Shànghǎi wán le yí ge xīngqī. Shànghǎi hěn dà, rén hěn duō, dìtiě yě hěn fāngbiàn. Zǎoshang, tā zuò dìtiě qù Wàitān, kàn Huángpǔ Jiāng. Xiàwǔ, tā qù shìchǎng mǎi dōngxi, hái chī le Shànghǎi de xiǎochī. Wǎnshang, tā zài lùbiān sànbù, kàn hěn gāo de lóu. Tā shuō, Shànghǎi hěn rènao, dànshì shēnghuó yě hěn kuài, zǎoshang dàjiā dōu hěn máng.",
"vi": "Tiểu Lý đi Thượng Hải chơi một tuần. Thượng Hải rất lớn, người rất đông, tàu điện ngầm cũng rất tiện. Buổi sáng, cậu ấy đi tàu điện ngầm tới bến Ngoại Than, ngắm sông Hoàng Phố. Buổi chiều, cậu ấy đi chợ mua đồ, còn ăn đồ ăn vặt Thượng Hải. Buổi tối, cậu ấy đi dạo bên đường, ngắm những tòa nhà rất cao. Cậu ấy nói, Thượng Hải rất nhộn nhịp, nhưng cuộc sống cũng rất nhanh, buổi sáng mọi người đều rất bận.",
"note": N4,
"questions": [
{"q": "Tiểu Lý đi Thượng Hải bao lâu?", "o": ["Một tuần", "Một ngày", "Một tháng", "Một năm"], "a": 0, "why": "小李去上海玩了一个星期."},
{"q": "Đi lại ở Thượng Hải bằng gì thì tiện?", "o": ["Tàu điện ngầm", "Xe đạp", "Đi bộ", "Máy bay"], "a": 0, "why": "地铁也很方便."},
{"q": "Buổi sáng cậu ấy làm gì?", "o": ["Đi tàu điện ngầm tới Ngoại Than, ngắm sông Hoàng Phố", "Đi chợ", "Ăn đồ ăn vặt", "Đi dạo bên đường"], "a": 0, "why": "早上，他坐地铁去外滩，看黄浦江."},
{"q": "Buổi chiều cậu ấy làm gì?", "o": ["Đi chợ mua đồ và ăn đồ ăn vặt Thượng Hải", "Ngắm sông", "Đi dạo bên đường", "Về nhà"], "a": 0, "why": "下午，他去市场买东西，还吃了上海的小吃."},
{"q": "Cậu ấy cảm nhận gì về Thượng Hải?", "o": ["Rất nhộn nhịp nhưng cuộc sống rất nhanh, buổi sáng mọi người đều bận", "Rất vắng và chậm", "Không có tàu điện ngầm", "Buổi sáng mọi người đều rảnh"], "a": 0, "why": "上海很热闹，但是生活也很快，早上大家都很忙."}
]
},
{
"id": "p3-s5-r-hocline", "stage": 5, "title": "Học online: lợi và hại", "topic": "Học online",
"text": "现在，越来越多学生上网课。网课有一个很大的优点：不用去学校，在家里就能上课，还可以看很多次。但是，网课也有缺点。有的学生不认真听课，一边上课一边玩手机。还有的学生家里网络不好，听不清楚老师的话。所以，老师说，上网课的时候，学生要自己安排时间，认真听课，才能学好。",
"pinyin": "Xiànzài, yuè lái yuè duō xuésheng shàng wǎngkè. Wǎngkè yǒu yí ge hěn dà de yōudiǎn: bú yòng qù xuéxiào, zài jiā lǐ jiù néng shàngkè, hái kěyǐ kàn hěn duō cì. Dànshì, wǎngkè yě yǒu quēdiǎn. Yǒude xuésheng bú rènzhēn tīngkè, yìbiān shàngkè yìbiān wán shǒujī. Hái yǒude xuésheng jiā lǐ wǎngluò bù hǎo, tīng bù qīngchu lǎoshī de huà. Suǒyǐ, lǎoshī shuō, shàng wǎngkè de shíhou, xuésheng yào zìjǐ ānpái shíjiān, rènzhēn tīngkè, cái néng xué hǎo.",
"vi": "Hiện nay, ngày càng nhiều học sinh học online. Học online có một ưu điểm rất lớn: không cần tới trường, ở nhà là có thể học, còn có thể xem nhiều lần. Nhưng học online cũng có khuyết điểm. Có học sinh không nghe giảng nghiêm túc, vừa học vừa chơi điện thoại. Còn có học sinh nhà mạng không tốt, nghe không rõ lời thầy cô. Vì vậy, thầy cô nói, khi học online, học sinh phải tự sắp xếp thời gian, nghe giảng nghiêm túc, mới có thể học tốt.",
"note": N5,
"questions": [
{"q": "Ưu điểm lớn của học online là gì?", "o": ["Không cần tới trường, ở nhà là có thể học", "Phải tới trường mỗi ngày", "Không được xem lại bài", "Phải đi xe buýt"], "a": 0, "why": "不用去学校，在家里就能上课."},
{"q": "Bài học online có thể xem mấy lần?", "o": ["Nhiều lần", "Chỉ một lần", "Không xem lại được", "Chỉ xem ở trường"], "a": 0, "why": "还可以看很多次."},
{"q": "Một khuyết điểm là gì?", "o": ["Có học sinh vừa học vừa chơi điện thoại", "Học sinh nào cũng nghiêm túc", "Không có bài tập", "Không có thầy cô"], "a": 0, "why": "有的学生不认真听课，一边上课一边玩手机."},
{"q": "Một khuyết điểm khác là gì?", "o": ["Nhà mạng không tốt, nghe không rõ lời thầy cô", "Mạng lúc nào cũng tốt", "Không có điện thoại", "Không có máy tính"], "a": 0, "why": "家里网络不好，听不清楚老师的话."},
{"q": "Thầy cô khuyên học sinh thế nào khi học online?", "o": ["Tự sắp xếp thời gian, nghe giảng nghiêm túc", "Vừa học vừa chơi điện thoại", "Không cần làm bài tập", "Không cần nghe giảng"], "a": 0, "why": "学生要自己安排时间，认真听课，才能学好."}
]
},
{
"id": "p3-s5-r-que", "stage": 5, "title": "Quê nhà đang thay đổi", "topic": "Quê nhà",
"text": "小王的家乡在变。以前，村子里只有一条小路，现在有了一条大路，公共汽车可以直接开到村子里。以前，年轻人都要去城市找工作，现在，有的年轻人回来开小店，还在网上卖家乡的东西。但是，村子里的老人还是住在老房子里，他们希望孩子多回家看看。小王说，家乡变好了，可是家乡的人情没有变。",
"pinyin": "Xiǎo Wáng de jiāxiāng zài biàn. Yǐqián, cūnzi lǐ zhǐyǒu yì tiáo xiǎo lù, xiànzài yǒu le yì tiáo dà lù, gōnggòng qìchē kěyǐ zhíjiē kāi dào cūnzi lǐ. Yǐqián, niánqīng rén dōu yào qù chéngshì zhǎo gōngzuò, xiànzài, yǒude niánqīng rén huí lái kāi xiǎo diàn, hái zài wǎngshang mài jiāxiāng de dōngxi. Dànshì, cūnzi lǐ de lǎorén háishi zhù zài lǎo fángzi lǐ, tāmen xīwàng háizi duō huí jiā kànkan. Xiǎo Wáng shuō, jiāxiāng biàn hǎo le, kěshì jiāxiāng de rénqíng méiyǒu biàn.",
"vi": "Quê của Tiểu Vương đang thay đổi. Trước đây, trong làng chỉ có một con đường nhỏ, bây giờ có một con đường lớn, xe buýt có thể chạy thẳng vào làng. Trước đây, người trẻ đều phải đi thành phố tìm việc, bây giờ, có người trẻ trở về mở cửa hàng nhỏ, còn bán đồ của quê nhà trên mạng. Nhưng người già trong làng vẫn sống trong nhà cũ, họ mong con cái về nhà thăm nhiều hơn. Tiểu Vương nói, quê đã tốt lên, nhưng tình người ở quê không thay đổi.",
"note": N5,
"questions": [
{"q": "Trước đây đường trong làng thế nào?", "o": ["Chỉ có một con đường nhỏ", "Đã có đường lớn", "Không có đường", "Có nhiều đường lớn"], "a": 0, "why": "以前，村子里只有一条小路."},
{"q": "Bây giờ xe buýt thế nào?", "o": ["Có thể chạy thẳng vào làng", "Không vào được làng", "Chỉ chạy ở thành phố", "Không có xe buýt"], "a": 0, "why": "公共汽车可以直接开到村子里."},
{"q": "Bây giờ có người trẻ làm gì ở quê?", "o": ["Trở về mở cửa hàng nhỏ và bán đồ quê trên mạng", "Chỉ đi thành phố", "Không làm gì", "Chỉ ở nhà cũ"], "a": 0, "why": "有的年轻人回来开小店，还在网上卖家乡的东西."},
{"q": "Người già trong làng mong gì?", "o": ["Con cái về nhà thăm nhiều hơn", "Con cái đi thành phố", "Dọn ra thành phố", "Mở cửa hàng"], "a": 0, "why": "他们希望孩子多回家看看."},
{"q": "Tiểu Vương kết luận gì?", "o": ["Quê đã tốt lên, nhưng tình người ở quê không thay đổi", "Quê không thay đổi gì", "Tình người ở quê đã thay đổi", "Quê xấu đi"], "a": 0, "why": "家乡变好了，可是家乡的人情没有变."}
]
},
{
"id": "p3-s6-r-thoitiet", "stage": 6, "title": "Khí hậu miền Bắc thay đổi và đời sống", "topic": "Thời tiết và sức khỏe",
"text": "最近几年，河内的天气变化很大。夏天越来越热，有时候热得让人不想出门。冬天有时候很冷，还下雨，老人和孩子容易感冒。天气变化的时候，很多人不舒服，医生说要注意保暖，多喝热水，还要多运动。归根到底，天气我们不能改变，但是我们可以改变自己的生活习惯：早睡早起，少吃冷的东西，多吃热的饭菜。这样，身体才会更健康。",
"pinyin": "Zuìjìn jǐ nián, Hénèi de tiānqì biànhuà hěn dà. Xiàtiān yuè lái yuè rè, yǒu shíhou rè de ràng rén bù xiǎng chūmén. Dōngtiān yǒu shíhou hěn lěng, hái xià yǔ, lǎorén hé háizi róngyì gǎnmào. Tiānqì biànhuà de shíhou, hěn duō rén bù shūfu, yīshēng shuō yào zhùyì bǎonuǎn, duō hē rè shuǐ, hái yào duō yùndòng. Guī gēn dào dǐ, tiānqì wǒmen bù néng gǎibiàn, dànshì wǒmen kěyǐ gǎibiàn zìjǐ de shēnghuó xíguàn: zǎo shuì zǎo qǐ, shǎo chī lěng de dōngxi, duō chī rè de fàncài. Zhèyàng, shēntǐ cái huì gèng jiànkāng.",
"vi": "Mấy năm gần đây, thời tiết Hà Nội thay đổi rất lớn. Mùa hè ngày càng nóng, có lúc nóng tới mức khiến người ta không muốn ra khỏi nhà. Mùa đông có lúc rất lạnh, còn mưa, người già và trẻ em dễ bị cảm. Khi thời tiết thay đổi, nhiều người không khỏe, bác sĩ nói phải chú ý giữ ấm, uống nhiều nước nóng, còn phải vận động nhiều. Rốt cuộc, thời tiết chúng ta không thể thay đổi, nhưng chúng ta có thể thay đổi thói quen sống của mình: ngủ sớm dậy sớm, ăn ít đồ lạnh, ăn nhiều cơm nóng. Như vậy, cơ thể mới khỏe hơn.",
"note": N6,
"questions": [
{"q": "Mấy năm gần đây thời tiết Hà Nội thế nào?", "o": ["Thay đổi rất lớn", "Không thay đổi", "Chỉ nóng lên một chút", "Chỉ lạnh đi"], "a": 0, "why": "河内的天气变化很大."},
{"q": "Mùa hè thế nào?", "o": ["Ngày càng nóng, có lúc nóng tới mức không muốn ra khỏi nhà", "Ngày càng lạnh", "Không thay đổi", "Chỉ mưa"], "a": 0, "why": "夏天越来越热，有时候热得让人不想出门."},
{"q": "Mùa đông ai dễ bị cảm?", "o": ["Người già và trẻ em", "Chỉ người trẻ", "Chỉ người đi làm", "Không ai"], "a": 0, "why": "老人和孩子容易感冒."},
{"q": "Bác sĩ khuyên gì khi thời tiết thay đổi?", "o": ["Chú ý giữ ấm, uống nhiều nước nóng, vận động nhiều", "Ăn nhiều đồ lạnh", "Thức khuya", "Không vận động"], "a": 0, "why": "要注意保暖，多喝热水，还要多运动."},
{"q": "Kết luận “rốt cuộc” của bài là gì?", "o": ["Không thay đổi được thời tiết, nhưng thay đổi được thói quen sống của mình", "Không làm gì được cả", "Chỉ cần uống thuốc", "Thời tiết không ảnh hưởng sức khỏe"], "a": 0, "why": "天气我们不能改变，但是我们可以改变自己的生活习惯."}
]
},
{
"id": "p3-s6-r-trungquoc", "stage": 6, "title": "Cuộc sống nhanh ở thành phố lớn Trung Quốc", "topic": "Cuộc sống ở Trung Quốc",
"text": "在北京和上海这样的大城市，生活很快。早上，地铁里有很多人，大家都赶着去上班。白天，工作很忙，有时候中午只能吃很快的外卖。晚上，有的人还要加班，或者在网上学习。但是，与此同时，也有很多人开始注意健康：早上跑步，晚上散步，周末去公园。城市生活给了年轻人很多机会，也给了他们很多压力。怎么在机会和压力之间找到平衡，是每个年轻人都想知道的问题。",
"pinyin": "Zài Běijīng hé Shànghǎi zhèyàng de dà chéngshì, shēnghuó hěn kuài. Zǎoshang, dìtiě lǐ yǒu hěn duō rén, dàjiā dōu gǎnzhe qù shàngbān. Báitiān, gōngzuò hěn máng, yǒu shíhou zhōngwǔ zhǐ néng chī hěn kuài de wàimài. Wǎnshang, yǒude rén hái yào jiābān, huòzhě zài wǎngshang xuéxí. Dànshì, yǔ cǐ tóngshí, yě yǒu hěn duō rén kāishǐ zhùyì jiànkāng: zǎoshang pǎobù, wǎnshang sànbù, zhōumò qù gōngyuán. Chéngshì shēnghuó gěi le niánqīng rén hěn duō jīhuì, yě gěi le tāmen hěn duō yālì. Zěnme zài jīhuì hé yālì zhījiān zhǎo dào pínghéng, shì měi ge niánqīng rén dōu xiǎng zhīdào de wèntí.",
"vi": "Ở những thành phố lớn như Bắc Kinh và Thượng Hải, cuộc sống rất nhanh. Buổi sáng, trong tàu điện ngầm có rất nhiều người, mọi người đều vội đi làm. Ban ngày, công việc rất bận, có lúc buổi trưa chỉ có thể ăn đồ giao nhanh. Buổi tối, có người còn phải làm thêm, hoặc học trên mạng. Nhưng đồng thời, cũng có nhiều người bắt đầu chú ý sức khỏe: sáng chạy bộ, tối đi dạo, cuối tuần đi công viên. Cuộc sống thành phố cho người trẻ nhiều cơ hội, cũng cho họ nhiều áp lực. Làm sao tìm được cân bằng giữa cơ hội và áp lực, là câu hỏi mà mỗi người trẻ đều muốn biết.",
"note": N6,
"questions": [
{"q": "Buổi sáng trong tàu điện ngầm thế nào?", "o": ["Có rất nhiều người, mọi người đều vội đi làm", "Rất vắng", "Không có ai", "Mọi người đều rảnh"], "a": 0, "why": "早上，地铁里有很多人，大家都赶着去上班."},
{"q": "Ban ngày bận thì buổi trưa ăn gì?", "o": ["Đồ giao nhanh", "Cơm nhà nấu kỹ", "Không ăn", "Đồ ăn vặt ở chợ"], "a": 0, "why": "有时候中午只能吃很快的外卖."},
{"q": "Đồng thời, nhiều người chú ý sức khỏe bằng cách nào?", "o": ["Sáng chạy bộ, tối đi dạo, cuối tuần đi công viên", "Chỉ làm thêm", "Chỉ học trên mạng", "Không vận động"], "a": 0, "why": "早上跑步，晚上散步，周末去公园."},
{"q": "Cuộc sống thành phố cho người trẻ những gì?", "o": ["Nhiều cơ hội và nhiều áp lực", "Chỉ cơ hội", "Chỉ áp lực", "Không có gì"], "a": 0, "why": "城市生活给了年轻人很多机会，也给了他们很多压力."},
{"q": "Câu hỏi cuối của bài là gì?", "o": ["Làm sao tìm được cân bằng giữa cơ hội và áp lực", "Làm sao đi làm nhanh hơn", "Làm sao ăn nhanh hơn", "Làm sao nghỉ việc"], "a": 0, "why": "怎么在机会和压力之间找到平衡."}
]
}
]);

ZH_LISTENING.push.apply(ZH_LISTENING, [
{
"id": "p3-s2-l-tro", "stage": 2, "title": "Hỏi thuê phòng trọ", "topic": "Ở trọ",
"lines": [
{"sp": "A", "han": "你好，我想租一个房间。", "py": "Nǐ hǎo, wǒ xiǎng zū yí ge fángjiān.", "vi": "Chào bạn, tôi muốn thuê một phòng."},
{"sp": "B", "han": "你好，房间在三楼，离学校很近。", "py": "Nǐ hǎo, fángjiān zài sān lóu, lí xuéxiào hěn jìn.", "vi": "Chào bạn, phòng ở tầng 3, gần trường."},
{"sp": "A", "han": "房租一个月多少钱？", "py": "Fángzū yí ge yuè duōshao qián?", "vi": "Tiền thuê một tháng bao nhiêu?"},
{"sp": "B", "han": "一个月两千块，水电费另外付。", "py": "Yí ge yuè liǎng qiān kuài, shuǐdiànfèi lìngwài fù.", "vi": "Một tháng 2000 tệ, tiền nước điện trả riêng."},
{"sp": "A", "han": "房间里有几个人住？", "py": "Fángjiān lǐ yǒu jǐ ge rén zhù?", "vi": "Trong phòng có mấy người ở?"},
{"sp": "B", "han": "两个人，你可以和一个同学一起住。", "py": "Liǎng ge rén, nǐ kěyǐ hé yí ge tóngxué yìqǐ zhù.", "vi": "Hai người, bạn có thể ở chung với một bạn học."},
{"sp": "A", "han": "明天上午我可以去看看吗？", "py": "Míngtiān shàngwǔ wǒ kěyǐ qù kànkan ma?", "vi": "Sáng mai tôi có thể tới xem không?"},
{"sp": "B", "han": "可以，十点我在楼下等你。", "py": "Kěyǐ, shí diǎn wǒ zài lóu xià děng nǐ.", "vi": "Được, 10 giờ tôi đợi bạn dưới nhà."}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK2 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "Phòng ở tầng mấy?", "o": ["Tầng 3", "Tầng 2", "Tầng 4", "Tầng 1"], "a": 0, "why": "房间在三楼: phòng ở tầng 3."},
{"q": "Tiền thuê một tháng bao nhiêu?", "o": ["2000 tệ", "1000 tệ", "3000 tệ", "1500 tệ"], "a": 0, "why": "一个月两千块."},
{"q": "Tiền nước điện thế nào?", "o": ["Trả riêng", "Đã gồm trong tiền thuê", "Miễn phí", "Không cần trả"], "a": 0, "why": "水电费另外付: tiền nước điện trả riêng."},
{"q": "Hẹn xem phòng lúc mấy giờ?", "o": ["10 giờ sáng mai", "9 giờ sáng mai", "10 giờ tối", "3 giờ chiều"], "a": 0, "why": "十点我在楼下等你: 10 giờ tôi đợi bạn dưới nhà."}
]
},
{
"id": "p3-s2-l-thoitiet", "stage": 2, "title": "Thời tiết miền Bắc ngày mai", "topic": "Thời tiết miền Bắc",
"lines": [
{"sp": "A", "han": "明天河内的天气怎么样？", "py": "Míngtiān Hénèi de tiānqì zěnmeyàng?", "vi": "Ngày mai thời tiết Hà Nội thế nào?"},
{"sp": "B", "han": "明天很冷，还下小雨。", "py": "Míngtiān hěn lěng, hái xià xiǎoyǔ.", "vi": "Ngày mai rất lạnh, còn mưa nhỏ."},
{"sp": "A", "han": "我要穿什么衣服？", "py": "Wǒ yào chuān shénme yīfu?", "vi": "Tôi phải mặc quần áo gì?"},
{"sp": "B", "han": "你要穿外套，还要穿毛衣。", "py": "Nǐ yào chuān wàitào, hái yào chuān máoyī.", "vi": "Bạn phải mặc áo khoác, còn phải mặc áo len."},
{"sp": "A", "han": "我要带雨伞吗？", "py": "Wǒ yào dài yǔsǎn ma?", "vi": "Tôi có phải mang ô không?"},
{"sp": "B", "han": "要带，明天上午下雨，下午雨停了。", "py": "Yào dài, míngtiān shàngwǔ xià yǔ, xiàwǔ yǔ tíng le.", "vi": "Phải mang, sáng mai mưa, chiều mưa tạnh."},
{"sp": "A", "han": "谢谢，我知道了。", "py": "Xièxie, wǒ zhīdào le.", "vi": "Cảm ơn, tôi biết rồi."},
{"sp": "B", "han": "不客气，早上出门要多穿衣服。", "py": "Bú kèqi, zǎoshang chūmén yào duō chuān yīfu.", "vi": "Không có gì, sáng ra ngoài phải mặc nhiều áo."}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK2 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "Ngày mai Hà Nội thế nào?", "o": ["Rất lạnh, còn mưa nhỏ", "Rất nóng", "Không mưa", "Rất ấm"], "a": 0, "why": "明天很冷，还下小雨."},
{"q": "Phải mặc gì?", "o": ["Áo khoác và áo len", "Chỉ áo len", "Chỉ áo khoác", "Áo ngắn tay"], "a": 0, "why": "你要穿外套，还要穿毛衣."},
{"q": "Có phải mang ô không?", "o": ["Phải mang", "Không cần mang", "Chỉ mang buổi chiều", "Chỉ mang buổi tối"], "a": 0, "why": "要带: phải mang."},
{"q": "Buổi chiều thế nào?", "o": ["Mưa tạnh", "Mưa to hơn", "Bắt đầu mưa", "Có tuyết"], "a": 0, "why": "下午雨停了: chiều mưa tạnh."}
]
},
{
"id": "p3-s3-l-cho", "stage": 3, "title": "Mặc cả ở chợ", "topic": "Đi chợ",
"lines": [
{"sp": "A", "han": "这个青菜多少钱一斤？", "py": "Zhège qīngcài duōshao qián yì jīn?", "vi": "Rau này bao nhiêu tiền một cân?"},
{"sp": "B", "han": "五块钱一斤。", "py": "Wǔ kuài qián yì jīn.", "vi": "5 tệ một cân."},
{"sp": "A", "han": "有点儿贵，四块钱可以吗？", "py": "Yǒu diǎnr guì, sì kuài qián kěyǐ ma?", "vi": "Hơi đắt, 4 tệ được không?"},
{"sp": "B", "han": "四块钱不行，五块钱已经很便宜了。", "py": "Sì kuài qián bù xíng, wǔ kuài qián yǐjīng hěn piányi le.", "vi": "4 tệ không được, 5 tệ đã rất rẻ rồi."},
{"sp": "A", "han": "那我买两斤，还要一斤鸡蛋。", "py": "Nà wǒ mǎi liǎng jīn, hái yào yì jīn jīdàn.", "vi": "Vậy tôi mua 2 cân, còn muốn 1 cân trứng."},
{"sp": "B", "han": "好，青菜十块钱，鸡蛋八块钱，一共十八块钱。", "py": "Hǎo, qīngcài shí kuài qián, jīdàn bā kuài qián, yígòng shíbā kuài qián.", "vi": "Được, rau 10 tệ, trứng 8 tệ, tổng cộng 18 tệ."},
{"sp": "A", "han": "给你二十块钱。", "py": "Gěi nǐ èrshí kuài qián.", "vi": "Gửi bạn 20 tệ."},
{"sp": "B", "han": "找你两块钱，谢谢！", "py": "Zhǎo nǐ liǎng kuài qián, xièxie!", "vi": "Trả lại bạn 2 tệ, cảm ơn!"}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK3 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "Rau bao nhiêu tiền một cân?", "o": ["5 tệ", "4 tệ", "8 tệ", "10 tệ"], "a": 0, "why": "五块钱一斤."},
{"q": "A trả giá bao nhiêu?", "o": ["4 tệ", "3 tệ", "5 tệ", "6 tệ"], "a": 0, "why": "四块钱可以吗: 4 tệ được không?"},
{"q": "A mua những gì?", "o": ["2 cân rau và 1 cân trứng", "Chỉ rau", "Chỉ trứng", "2 cân trứng"], "a": 0, "why": "我买两斤，还要一斤鸡蛋."},
{"q": "Tổng cộng bao nhiêu tiền, trả lại bao nhiêu?", "o": ["Tổng 18 tệ, trả lại 2 tệ", "Tổng 20 tệ, trả lại 2 tệ", "Tổng 18 tệ, trả lại 0 tệ", "Tổng 10 tệ, trả lại 10 tệ"], "a": 0, "why": "一共十八块钱，找你两块钱."}
]
},
{
"id": "p3-s3-l-xebuyt", "stage": 3, "title": "Xe buýt đông buổi sáng", "topic": "Đi xe buýt",
"lines": [
{"sp": "A", "han": "去学校坐几路公共汽车？", "py": "Qù xuéxiào zuò jǐ lù gōnggòng qìchē?", "vi": "Đi trường đi xe buýt số mấy?"},
{"sp": "B", "han": "坐三路车，在学校门口下车。", "py": "Zuò sān lù chē, zài xuéxiào ménkǒu xià chē.", "vi": "Đi xe số 3, xuống ở cổng trường."},
{"sp": "A", "han": "早上车上人多吗？", "py": "Zǎoshang chē shang rén duō ma?", "vi": "Buổi sáng trên xe đông người không?"},
{"sp": "B", "han": "很多，有时候没有位子。", "py": "Hěn duō, yǒu shíhou méiyǒu wèizi.", "vi": "Rất đông, có lúc không có chỗ ngồi."},
{"sp": "A", "han": "那我要早一点出门。", "py": "Nà wǒ yào zǎo yìdiǎn chūmén.", "vi": "Vậy tôi phải ra khỏi nhà sớm hơn một chút."},
{"sp": "B", "han": "对，七点出门，八点以前可以到学校。", "py": "Duì, qī diǎn chūmén, bā diǎn yǐqián kěyǐ dào xuéxiào.", "vi": "Đúng, 7 giờ ra khỏi nhà, trước 8 giờ có thể tới trường."},
{"sp": "A", "han": "下车以后走路远吗？", "py": "Xià chē yǐhòu zǒu lù yuǎn ma?", "vi": "Sau khi xuống xe đi bộ có xa không?"},
{"sp": "B", "han": "不远，走五分钟就到了。", "py": "Bù yuǎn, zǒu wǔ fēnzhōng jiù dào le.", "vi": "Không xa, đi 5 phút là tới."}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK3 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "Đi trường đi xe buýt số mấy?", "o": ["Số 3", "Số 5", "Số 7", "Số 8"], "a": 0, "why": "坐三路车."},
{"q": "Xuống xe ở đâu?", "o": ["Cổng trường", "Cổng chợ", "Cổng công viên", "Nhà của A"], "a": 0, "why": "在学校门口下车."},
{"q": "Buổi sáng trên xe thế nào?", "o": ["Rất đông, có lúc không có chỗ ngồi", "Rất vắng", "Không có ai", "Chỉ có học sinh"], "a": 0, "why": "很多，有时候没有位子."},
{"q": "Xuống xe đi bộ bao lâu tới trường?", "o": ["5 phút", "10 phút", "15 phút", "30 phút"], "a": 0, "why": "走五分钟就到了."}
]
},
{
"id": "p3-s3-l-que", "stage": 3, "title": "Gọi điện về quê", "topic": "Quê nhà",
"lines": [
{"sp": "A", "han": "妈妈，你在家吗？", "py": "Māma, nǐ zài jiā ma?", "vi": "Mẹ, mẹ ở nhà không?"},
{"sp": "B", "han": "我在家，你最近怎么样？", "py": "Wǒ zài jiā, nǐ zuìjìn zěnmeyàng?", "vi": "Mẹ ở nhà, dạo này con thế nào?"},
{"sp": "A", "han": "我很好，学校里有很多作业。", "py": "Wǒ hěn hǎo, xuéxiào lǐ yǒu hěn duō zuòyè.", "vi": "Con rất tốt, ở trường có nhiều bài tập."},
{"sp": "B", "han": "你要认真学习，也要注意身体。", "py": "Nǐ yào rènzhēn xuéxí, yě yào zhùyì shēntǐ.", "vi": "Con phải học nghiêm túc, cũng phải chú ý sức khỏe."},
{"sp": "A", "han": "爷爷奶奶身体好吗？", "py": "Yéye nǎinai shēntǐ hǎo ma?", "vi": "Ông bà sức khỏe có tốt không?"},
{"sp": "B", "han": "他们都很好，爷爷每天去田地里走路。", "py": "Tāmen dōu hěn hǎo, yéye měitiān qù tiándì lǐ zǒu lù.", "vi": "Ông bà đều rất tốt, ông mỗi ngày đi bộ ra ruộng."},
{"sp": "A", "han": "夏天我回家看你们。", "py": "Xiàtiān wǒ huí jiā kàn nǐmen.", "vi": "Mùa hè con về nhà thăm mọi người."},
{"sp": "B", "han": "好，我们在家里等你。", "py": "Hǎo, wǒmen zài jiā lǐ děng nǐ.", "vi": "Được, bố mẹ ở nhà đợi con."}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK3 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "A ở trường thế nào?", "o": ["Rất tốt, có nhiều bài tập", "Không tốt", "Không có bài tập", "Đã nghỉ học"], "a": 0, "why": "我很好，学校里有很多作业."},
{"q": "Mẹ dặn A gì?", "o": ["Học nghiêm túc và chú ý sức khỏe", "Chỉ học, không cần sức khỏe", "Nghỉ học", "Về quê ngay"], "a": 0, "why": "你要认真学习，也要注意身体."},
{"q": "Ông bà sức khỏe thế nào?", "o": ["Đều rất tốt", "Không tốt", "Ông không tốt", "Bà không tốt"], "a": 0, "why": "他们都很好."},
{"q": "Mùa nào A về nhà?", "o": ["Mùa hè", "Mùa đông", "Mùa xuân", "Mùa thu"], "a": 0, "why": "夏天我回家看你们."}
]
}
]);

ZH_LISTENING.push.apply(ZH_LISTENING, [
{
"id": "p3-s4-l-hocline", "stage": 4, "title": "Nhóm học online làm bài tập", "topic": "Học online",
"lines": [
{"sp": "A", "han": "明天晚上我们一起上网课做作业，好吗？", "py": "Míngtiān wǎnshang wǒmen yìqǐ shàng wǎngkè zuò zuòyè, hǎo ma?", "vi": "Tối mai chúng mình cùng học online làm bài tập nhé?"},
{"sp": "B", "han": "好，几点开始？", "py": "Hǎo, jǐ diǎn kāishǐ?", "vi": "Được, mấy giờ bắt đầu?"},
{"sp": "A", "han": "八点开始，先讨论问题，再一起写。", "py": "Bā diǎn kāishǐ, xiān tǎolùn wèntí, zài yìqǐ xiě.", "vi": "8 giờ bắt đầu, thảo luận vấn đề trước, rồi cùng viết."},
{"sp": "B", "han": "好，我先看课文，再想问题。", "py": "Hǎo, wǒ xiān kàn kèwén, zài xiǎng wèntí.", "vi": "Được, tôi đọc bài trước, rồi nghĩ vấn đề."},
{"sp": "A", "han": "网络不好的时候，我们怎么办？", "py": "Wǎngluò bù hǎo de shíhou, wǒmen zěnme bàn?", "vi": "Khi mạng không tốt, chúng mình làm sao?"},
{"sp": "B", "han": "网络不好就关电脑，再重新进来。", "py": "Wǎngluò bù hǎo jiù guān diànnǎo, zài chóngxīn jìnlái.", "vi": "Mạng không tốt thì tắt máy tính, rồi vào lại."},
{"sp": "A", "han": "好，明天八点在网上见。", "py": "Hǎo, míngtiān bā diǎn zài wǎngshang jiàn.", "vi": "Được, mai 8 giờ gặp trên mạng."},
{"sp": "B", "han": "好，不见不散。", "py": "Hǎo, bú jiàn bú sàn.", "vi": "Được, không gặp không về."}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK4 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "Mấy giờ bắt đầu học nhóm?", "o": ["8 giờ tối mai", "7 giờ tối mai", "8 giờ sáng mai", "9 giờ tối mai"], "a": 0, "why": "八点开始: 8 giờ bắt đầu."},
{"q": "Nhóm làm theo thứ tự nào?", "o": ["Thảo luận vấn đề trước, rồi cùng viết", "Viết trước, rồi thảo luận", "Chỉ viết, không thảo luận", "Chỉ thảo luận, không viết"], "a": 0, "why": "先讨论问题，再一起写."},
{"q": "Mạng không tốt thì làm sao?", "o": ["Tắt máy tính, rồi vào lại", "Không học nữa", "Đi tới trường", "Gọi điện cho thầy cô"], "a": 0, "why": "网络不好就关电脑，再重新进来."},
{"q": "Hai người hẹn gặp ở đâu?", "o": ["Trên mạng", "Ở trường", "Ở nhà của A", "Ở chợ"], "a": 0, "why": "明天八点在网上见: mai 8 giờ gặp trên mạng."}
]
},
{
"id": "p3-s4-l-xebuyt", "stage": 4, "title": "Đi xe buýt giờ cao điểm", "topic": "Đi xe buýt",
"lines": [
{"sp": "A", "han": "现在去学校要多长时间？", "py": "Xiànzài qù xuéxiào yào duō cháng shíjiān?", "vi": "Bây giờ đi trường mất bao lâu?"},
{"sp": "B", "han": "现在是高峰时间，路上很堵车。", "py": "Xiànzài shì gāofēng shíjiān, lù shang hěn dǔchē.", "vi": "Bây giờ là giờ cao điểm, trên đường rất tắc."},
{"sp": "A", "han": "坐公共汽车要一个小时吗？", "py": "Zuò gōnggòng qìchē yào yí ge xiǎoshí ma?", "vi": "Đi xe buýt mất một tiếng không?"},
{"sp": "B", "han": "差不多，有时候要一个多小时。", "py": "Chàbuduō, yǒu shíhou yào yí ge duō xiǎoshí.", "vi": "Gần như vậy, có lúc mất hơn một tiếng."},
{"sp": "A", "han": "那我坐地铁去，地铁快一点。", "py": "Nà wǒ zuò dìtiě qù, dìtiě kuài yìdiǎn.", "vi": "Vậy tôi đi tàu điện ngầm, tàu điện nhanh hơn một chút."},
{"sp": "B", "han": "对，坐地铁只要半个小时。", "py": "Duì, zuò dìtiě zhǐ yào bàn ge xiǎoshí.", "vi": "Đúng, đi tàu điện chỉ mất nửa tiếng."},
{"sp": "A", "han": "地铁站离学校远吗？", "py": "Dìtiě zhàn lí xuéxiào yuǎn ma?", "vi": "Ga tàu điện cách trường có xa không?"},
{"sp": "B", "han": "不远，出站走十分钟就到了。", "py": "Bù yuǎn, chū zhàn zǒu shí fēnzhōng jiù dào le.", "vi": "Không xa, ra ga đi 10 phút là tới."}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK4 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "Bây giờ là giờ gì?", "o": ["Giờ cao điểm", "Giờ thấp điểm", "Buổi tối", "Cuối tuần"], "a": 0, "why": "现在是高峰时间."},
{"q": "Đi xe buýt mất bao lâu?", "o": ["Khoảng một tiếng, có lúc hơn một tiếng", "Nửa tiếng", "10 phút", "2 tiếng"], "a": 0, "why": "差不多，有时候要一个多小时."},
{"q": "Đi tàu điện mất bao lâu?", "o": ["Nửa tiếng", "Một tiếng", "Hơn một tiếng", "10 phút"], "a": 0, "why": "坐地铁只要半个小时."},
{"q": "Ra ga đi bộ bao lâu tới trường?", "o": ["10 phút", "5 phút", "30 phút", "1 tiếng"], "a": 0, "why": "出站走十分钟就到了."}
]
},
{
"id": "p3-s5-l-hocline", "stage": 5, "title": "Tranh luận: học online hay tới trường", "topic": "Học online",
"lines": [
{"sp": "A", "han": "你觉得上网课好，还是去学校上课好？", "py": "Nǐ juéde shàng wǎngkè hǎo, háishi qù xuéxiào shàngkè hǎo?", "vi": "Bạn thấy học online tốt, hay tới trường học tốt?"},
{"sp": "B", "han": "我觉得上网课很方便，在家里就能上课。", "py": "Wǒ juéde shàng wǎngkè hěn fāngbiàn, zài jiā lǐ jiù néng shàngkè.", "vi": "Tôi thấy học online rất tiện, ở nhà là có thể học."},
{"sp": "A", "han": "可是，在家里上课容易不认真，还想玩手机。", "py": "Kěshì, zài jiā lǐ shàngkè róngyì bù rènzhēn, hái xiǎng wán shǒujī.", "vi": "Nhưng ở nhà học dễ không nghiêm túc, còn muốn chơi điện thoại."},
{"sp": "B", "han": "对，这是一个缺点。可是，去学校要花很多时间在路上。", "py": "Duì, zhè shì yí ge quēdiǎn. Kěshì, qù xuéxiào yào huā hěn duō shíjiān zài lù shang.", "vi": "Đúng, đó là một khuyết điểm. Nhưng tới trường phải tốn nhiều thời gian trên đường."},
{"sp": "A", "han": "我同意，路上时间太长了。", "py": "Wǒ tóngyì, lù shang shíjiān tài cháng le.", "vi": "Tôi đồng ý, thời gian trên đường quá dài."},
{"sp": "B", "han": "所以，我觉得两种课都有优点和缺点。", "py": "Suǒyǐ, wǒ juéde liǎng zhǒng kè dōu yǒu yōudiǎn hé quēdiǎn.", "vi": "Vì vậy, tôi thấy hai loại lớp học đều có ưu điểm và khuyết điểm."},
{"sp": "A", "han": "那我们怎么办？", "py": "Nà wǒmen zěnme bàn?", "vi": "Vậy chúng mình làm sao?"},
{"sp": "B", "han": "我们可以自己安排时间，认真听课，不管在哪儿上课。", "py": "Wǒmen kěyǐ zìjǐ ānpái shíjiān, rènzhēn tīngkè, bùguǎn zài nǎr shàngkè.", "vi": "Chúng mình có thể tự sắp xếp thời gian, nghe giảng nghiêm túc, dù học ở đâu."}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK5 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "B thấy học online tiện vì sao?", "o": ["Ở nhà là có thể học", "Không có bài tập", "Không cần thầy cô", "Không cần mạng"], "a": 0, "why": "在家里就能上课."},
{"q": "A phản đối học ở nhà vì sao?", "o": ["Dễ không nghiêm túc, còn muốn chơi điện thoại", "Phải tốn thời gian trên đường", "Không có máy tính", "Không có bạn học"], "a": 0, "why": "在家里上课容易不认真，还想玩手机."},
{"q": "B nói tới trường tốn gì?", "o": ["Nhiều thời gian trên đường", "Nhiều tiền ăn", "Nhiều bài tập", "Nhiều thời gian chơi"], "a": 0, "why": "去学校要花很多时间在路上."},
{"q": "Kết luận chung của hai người là gì?", "o": ["Hai loại lớp học đều có ưu điểm và khuyết điểm; tự sắp xếp thời gian và nghe giảng nghiêm túc mới quan trọng", "Chỉ học online mới tốt", "Chỉ tới trường mới tốt", "Không cần học nữa"], "a": 0, "why": "两种课都有优点和缺点…自己安排时间，认真听课."}
]
},
{
"id": "p3-s5-l-thoitiet", "stage": 5, "title": "Thời tiết thay đổi và sức khỏe", "topic": "Thời tiết và sức khỏe",
"lines": [
{"sp": "A", "han": "医生，我最近不舒服，天气一变我就感冒。", "py": "Yīshēng, wǒ zuìjìn bù shūfu, tiānqì yí biàn wǒ jiù gǎnmào.", "vi": "Bác sĩ, dạo này tôi không khỏe, thời tiết vừa thay đổi là tôi bị cảm."},
{"sp": "B", "han": "你平时运动吗？", "py": "Nǐ píngshí yùndòng ma?", "vi": "Bình thường bạn có vận động không?"},
{"sp": "A", "han": "我不常运动，每天都在家里上网课。", "py": "Wǒ bù cháng yùndòng, měitiān dōu zài jiā lǐ shàng wǎngkè.", "vi": "Tôi không thường vận động, mỗi ngày đều ở nhà học online."},
{"sp": "B", "han": "你要多运动，早上跑步，晚上散步。", "py": "Nǐ yào duō yùndòng, zǎoshang pǎobù, wǎnshang sànbù.", "vi": "Bạn phải vận động nhiều, sáng chạy bộ, tối đi dạo."},
{"sp": "A", "han": "天气冷的时候，我要注意什么？", "py": "Tiānqì lěng de shíhou, wǒ yào zhùyì shénme?", "vi": "Khi trời lạnh, tôi phải chú ý gì?"},
{"sp": "B", "han": "要注意保暖，多穿衣服，多喝热水。", "py": "Yào zhùyì bǎonuǎn, duō chuān yīfu, duō hē rè shuǐ.", "vi": "Phải chú ý giữ ấm, mặc nhiều áo, uống nhiều nước nóng."},
{"sp": "A", "han": "我还要早睡早起吗？", "py": "Wǒ hái yào zǎo shuì zǎo qǐ ma?", "vi": "Tôi còn phải ngủ sớm dậy sớm không?"},
{"sp": "B", "han": "对，早睡早起，身体才会更健康。", "py": "Duì, zǎo shuì zǎo qǐ, shēntǐ cái huì gèng jiànkāng.", "vi": "Đúng, ngủ sớm dậy sớm, cơ thể mới khỏe hơn."}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK5 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "A bị gì?", "o": ["Thời tiết vừa thay đổi là bị cảm", "Bị đau chân", "Bị đau răng", "Không bị gì"], "a": 0, "why": "天气一变我就感冒."},
{"q": "Bình thường A có vận động không?", "o": ["Không thường vận động", "Mỗi ngày chạy bộ", "Mỗi ngày đi dạo", "Chơi thể thao ở trường"], "a": 0, "why": "我不常运动."},
{"q": "Trời lạnh phải chú ý gì?", "o": ["Giữ ấm, mặc nhiều áo, uống nhiều nước nóng", "Mặc ít áo", "Uống nước lạnh", "Không ra khỏi nhà cả ngày"], "a": 0, "why": "要注意保暖，多穿衣服，多喝热水."},
{"q": "Bác sĩ khuyên ngủ thế nào?", "o": ["Ngủ sớm dậy sớm", "Thức khuya dậy muộn", "Ngủ trưa dài", "Không cần ngủ sớm"], "a": 0, "why": "早睡早起，身体才会更健康."}
]
},
{
"id": "p3-s6-l-que", "stage": 6, "title": "Người trẻ muốn về quê làm việc", "topic": "Quê nhà",
"lines": [
{"sp": "A", "han": "听说你想回老家工作，是真的吗？", "py": "Tīngshuō nǐ xiǎng huí lǎojiā gōngzuò, shì zhēn de ma?", "vi": "Nghe nói bạn muốn về quê làm việc, có thật không?"},
{"sp": "B", "han": "是真的，我在城市工作了五年，现在想回家。", "py": "Shì zhēn de, wǒ zài chéngshì gōngzuò le wǔ nián, xiànzài xiǎng huí jiā.", "vi": "Thật, tôi làm việc ở thành phố 5 năm rồi, bây giờ muốn về nhà."},
{"sp": "A", "han": "为什么想回家？城市不是机会更多吗？", "py": "Wèishénme xiǎng huí jiā? Chéngshì bú shì jīhuì gèng duō ma?", "vi": "Vì sao muốn về nhà? Thành phố không phải cơ hội nhiều hơn sao?"},
{"sp": "B", "han": "城市机会多，可是压力也很大，我每天都很累。", "py": "Chéngshì jīhuì duō, kěshì yālì yě hěn dà, wǒ měitiān dōu hěn lèi.", "vi": "Thành phố cơ hội nhiều, nhưng áp lực cũng rất lớn, tôi mỗi ngày đều rất mệt."},
{"sp": "A", "han": "回家以后你想做什么？", "py": "Huí jiā yǐhòu nǐ xiǎng zuò shénme?", "vi": "Sau khi về nhà bạn muốn làm gì?"},
{"sp": "B", "han": "我想开一个小店，在网上卖家乡的东西。", "py": "Wǒ xiǎng kāi yí ge xiǎo diàn, zài wǎngshang mài jiāxiāng de dōngxi.", "vi": "Tôi muốn mở một cửa hàng nhỏ, bán đồ quê nhà trên mạng."},
{"sp": "A", "han": "家里人同意吗？", "py": "Jiā lǐ rén tóngyì ma?", "vi": "Người nhà có đồng ý không?"},
{"sp": "B", "han": "他们都同意，还说回家也是一种选择。", "py": "Tāmen dōu tóngyì, hái shuō huí jiā yě shì yì zhǒng xuǎnzé.", "vi": "Họ đều đồng ý, còn nói về nhà cũng là một lựa chọn."}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK6 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "B làm việc ở thành phố bao lâu?", "o": ["5 năm", "3 năm", "1 năm", "10 năm"], "a": 0, "why": "我在城市工作了五年."},
{"q": "Vì sao B muốn về quê?", "o": ["Thành phố áp lực rất lớn, mỗi ngày đều rất mệt", "Thành phố không có cơ hội", "Quê không có việc", "B không thích làm việc"], "a": 0, "why": "城市机会多，可是压力也很大，我每天都很累."},
{"q": "Về quê B muốn làm gì?", "o": ["Mở cửa hàng nhỏ, bán đồ quê nhà trên mạng", "Đi làm ở thành phố khác", "Nghỉ ngơi không làm gì", "Đi học lại"], "a": 0, "why": "我想开一个小店，在网上卖家乡的东西."},
{"q": "Người nhà của B thế nào?", "o": ["Đều đồng ý, nói về nhà cũng là một lựa chọn", "Không đồng ý", "Muốn B ở lại thành phố", "Không nói gì"], "a": 0, "why": "他们都同意，还说回家也是一种选择."}
]
},
{
"id": "p3-s6-l-hocline", "stage": 6, "title": "Giáo dục online trong tương lai", "topic": "Học online",
"lines": [
{"sp": "A", "han": "你觉得以后的网课会怎么样？", "py": "Nǐ juéde yǐhòu de wǎngkè huì zěnmeyàng?", "vi": "Bạn thấy lớp học online sau này sẽ thế nào?"},
{"sp": "B", "han": "我觉得网课会越来越多，因为很方便。", "py": "Wǒ juéde wǎngkè huì yuè lái yuè duō, yīnwèi hěn fāngbiàn.", "vi": "Tôi thấy lớp học online sẽ ngày càng nhiều, vì rất tiện."},
{"sp": "A", "han": "可是，网课不能代替所有的课。", "py": "Kěshì, wǎngkè bù néng dàitì suǒyǒu de kè.", "vi": "Nhưng lớp học online không thể thay thế tất cả các lớp học."},
{"sp": "B", "han": "对，有的课要在学校上，比如做实验的课。", "py": "Duì, yǒude kè yào zài xuéxiào shàng, bǐrú zuò shíyàn de kè.", "vi": "Đúng, có lớp phải học ở trường, ví dụ lớp làm thí nghiệm."},
{"sp": "A", "han": "学生自己安排时间也很重要。", "py": "Xuésheng zìjǐ ānpái shíjiān yě hěn zhòngyào.", "vi": "Học sinh tự sắp xếp thời gian cũng rất quan trọng."},
{"sp": "B", "han": "对，老师也要学会在网上教课。", "py": "Duì, lǎoshī yě yào xué huì zài wǎngshang jiāo kè.", "vi": "Đúng, thầy cô cũng phải học cách dạy trên mạng."},
{"sp": "A", "han": "归根到底，网课好不好，要看怎么用。", "py": "Guī gēn dào dǐ, wǎngkè hǎo bu hǎo, yào kàn zěnme yòng.", "vi": "Rốt cuộc, lớp học online tốt hay không, phải xem dùng thế nào."},
{"sp": "B", "han": "我同意，用得好，网课就是一个好工具。", "py": "Wǒ tóngyì, yòng de hǎo, wǎngkè jiù shì yí ge hǎo gōngjù.", "vi": "Tôi đồng ý, dùng tốt thì lớp học online là một công cụ tốt."}
],
"note": "Đoạn hội thoại tự soạn theo chủ đề đời sống trình độ HSK6 (hệ 6 cấp cũ); lời thoại và câu hỏi tự viết, không trích nguyên văn giáo trình. Nghe bằng giọng đọc máy zh-CN, không phải audio thu sẵn. Nhãn HSK là mức đặt theo chủ đề/trình độ.",
"questions": [
{"q": "B dự đoán lớp học online sau này thế nào?", "o": ["Ngày càng nhiều, vì rất tiện", "Ngày càng ít", "Không thay đổi", "Biến mất"], "a": 0, "why": "网课会越来越多，因为很方便."},
{"q": "A phản đối điểm nào?", "o": ["Lớp học online không thể thay thế tất cả các lớp học", "Lớp học online không tiện", "Không ai học online", "Học online quá đắt"], "a": 0, "why": "网课不能代替所有的课."},
{"q": "Ví dụ lớp phải học ở trường là lớp nào?", "o": ["Lớp làm thí nghiệm", "Lớp học online", "Lớp tự học", "Lớp thể dục"], "a": 0, "why": "比如做实验的课."},
{"q": "Kết luận “rốt cuộc” của hai người là gì?", "o": ["Lớp học online tốt hay không, phải xem dùng thế nào", "Lớp học online lúc nào cũng tốt", "Lớp học online lúc nào cũng xấu", "Không nên dùng lớp học online"], "a": 0, "why": "归根到底，网课好不好，要看怎么用."}
]
}
]);

ZH_SPEAK.push.apply(ZH_SPEAK, [
{
"id": "p3-s2-s-cho", "stage": 2, "title": "Mua rau ở chợ", "topic": "Đi chợ",
"hook": "“这个青菜多少钱一斤？” — hỏi giá rau theo cân là câu đầu tiên khi đi chợ.",
"lines": [
{"sp": "A", "han": "这个青菜多少钱一斤？", "py": "Zhège qīngcài duōshao qián yì jīn?", "vi": "Rau này bao nhiêu tiền một cân?"},
{"sp": "B", "han": "五块钱一斤，很新鲜。", "py": "Wǔ kuài qián yì jīn, hěn xīnxiān.", "vi": "5 tệ một cân, rất tươi."},
{"sp": "A", "han": "我要两斤，还要一斤鸡蛋。", "py": "Wǒ yào liǎng jīn, hái yào yì jīn jīdàn.", "vi": "Tôi muốn 2 cân, còn muốn 1 cân trứng."},
{"sp": "B", "han": "好，一共十八块钱。", "py": "Hǎo, yígòng shíbā kuài qián.", "vi": "Được, tổng cộng 18 tệ."},
{"sp": "A", "han": "给你二十块钱。", "py": "Gěi nǐ èrshí kuài qián.", "vi": "Gửi bạn 20 tệ."},
{"sp": "B", "han": "找你两块钱，谢谢！", "py": "Zhǎo nǐ liǎng kuài qián, xièxie!", "vi": "Trả lại bạn 2 tệ, cảm ơn!"},
{"sp": "A", "han": "谢谢，明天我再来。", "py": "Xièxie, míngtiān wǒ zài lái.", "vi": "Cảm ơn, mai tôi lại tới."},
{"sp": "B", "han": "好，明天见！", "py": "Hǎo, míngtiān jiàn!", "vi": "Được, mai gặp!"}
],
"note": spNote(2)
},
{
"id": "p3-s2-s-hocline", "stage": 2, "title": "Học online buổi tối", "topic": "Học online",
"hook": "“今天晚上你上网课吗？” — hỏi tối nay bạn có học online không là cách mở chuyện về buổi học tối.",
"lines": [
{"sp": "A", "han": "今天晚上你上网课吗？", "py": "Jīntiān wǎnshang nǐ shàng wǎngkè ma?", "vi": "Tối nay bạn học online không?"},
{"sp": "B", "han": "上，八点开始，你呢？", "py": "Shàng, bā diǎn kāishǐ, nǐ ne?", "vi": "Học, 8 giờ bắt đầu, còn bạn?"},
{"sp": "A", "han": "我也上，我们一起做作业吧。", "py": "Wǒ yě shàng, wǒmen yìqǐ zuò zuòyè ba.", "vi": "Tôi cũng học, chúng mình cùng làm bài tập nhé."},
{"sp": "B", "han": "好，你先看课文，我先想问题。", "py": "Hǎo, nǐ xiān kàn kèwén, wǒ xiān xiǎng wèntí.", "vi": "Được, bạn đọc bài trước, tôi nghĩ vấn đề trước."},
{"sp": "A", "han": "网络不好的时候怎么办？", "py": "Wǎngluò bù hǎo de shíhou zěnme bàn?", "vi": "Khi mạng không tốt thì làm sao?"},
{"sp": "B", "han": "网络不好就重新进来，不用担心。", "py": "Wǎngluò bù hǎo jiù chóngxīn jìnlái, bú yòng dānxīn.", "vi": "Mạng không tốt thì vào lại, không cần lo."},
{"sp": "A", "han": "好，晚上八点在网上见。", "py": "Hǎo, wǎnshang bā diǎn zài wǎngshang jiàn.", "vi": "Được, tối 8 giờ gặp trên mạng."},
{"sp": "B", "han": "好，不见不散。", "py": "Hǎo, bú jiàn bú sàn.", "vi": "Được, không gặp không về."}
],
"note": spNote(2)
},
{
"id": "p3-s3-s-tro", "stage": 3, "title": "Nói về phòng trọ với bạn", "topic": "Ở trọ",
"hook": "“你的房间离学校远吗？” — hỏi phòng có xa trường không là câu đầu tiên khi nói về phòng trọ.",
"lines": [
{"sp": "A", "han": "你的房间离学校远吗？", "py": "Nǐ de fángjiān lí xuéxiào yuǎn ma?", "vi": "Phòng của bạn cách trường có xa không?"},
{"sp": "B", "han": "不远，走路十分钟就到了。", "py": "Bù yuǎn, zǒu lù shí fēnzhōng jiù dào le.", "vi": "Không xa, đi bộ 10 phút là tới."},
{"sp": "A", "han": "房租一个月多少钱？", "py": "Fángzū yí ge yuè duōshao qián?", "vi": "Tiền thuê một tháng bao nhiêu?"},
{"sp": "B", "han": "一个月两千块，我和一个同学一起住。", "py": "Yí ge yuè liǎng qiān kuài, wǒ hé yí ge tóngxué yìqǐ zhù.", "vi": "Một tháng 2000 tệ, tôi ở chung với một bạn học."},
{"sp": "A", "han": "房间干净吗？", "py": "Fángjiān gānjìng ma?", "vi": "Phòng có sạch không?"},
{"sp": "B", "han": "很干净，房东每个星期都来看一次。", "py": "Hěn gānjìng, fángdōng měi ge xīngqī dōu lái kàn yí cì.", "vi": "Rất sạch, chủ nhà mỗi tuần đều tới xem một lần."},
{"sp": "A", "han": "真不错，有空我去看看。", "py": "Zhēn búcuò, yǒu kòng wǒ qù kànkan.", "vi": "Thật tốt, rảnh tôi qua xem."},
{"sp": "B", "han": "好，星期六上午我带你去看。", "py": "Hǎo, Xīngqīliù shàngwǔ wǒ dài nǐ qù kàn.", "vi": "Được, sáng thứ bảy tôi dẫn bạn đi xem."}
],
"note": spNote(3)
},
{
"id": "p3-s3-s-que", "stage": 3, "title": "Kể về quê nhà", "topic": "Quê nhà",
"hook": "“你的家乡在哪儿？” — hỏi quê bạn ở đâu là cách mở chuyện về quê nhà.",
"lines": [
{"sp": "A", "han": "你的家乡在哪儿？", "py": "Nǐ de jiāxiāng zài nǎr?", "vi": "Quê của bạn ở đâu?"},
{"sp": "B", "han": "我的家乡在越南北部的一个村子里。", "py": "Wǒ de jiāxiāng zài Yuènán běibù de yí ge cūnzi lǐ.", "vi": "Quê tôi ở một làng thuộc miền Bắc Việt Nam."},
{"sp": "A", "han": "村子里有什么？", "py": "Cūnzi lǐ yǒu shénme?", "vi": "Trong làng có gì?"},
{"sp": "B", "han": "村子前面有一条小河，后面有很多田地。", "py": "Cūnzi qiánmiàn yǒu yì tiáo xiǎo hé, hòumiàn yǒu hěn duō tiándì.", "vi": "Trước làng có một con sông nhỏ, sau làng có nhiều ruộng."},
{"sp": "A", "han": "你夏天回家吗？", "py": "Nǐ xiàtiān huí jiā ma?", "vi": "Mùa hè bạn về nhà không?"},
{"sp": "B", "han": "回家，我回家看爷爷奶奶。", "py": "Huí jiā, wǒ huí jiā kàn yéye nǎinai.", "vi": "Về, tôi về nhà thăm ông bà."},
{"sp": "A", "han": "真好，我也想去你的家乡看看。", "py": "Zhēn hǎo, wǒ yě xiǎng qù nǐ de jiāxiāng kànkan.", "vi": "Thật tốt, tôi cũng muốn tới quê bạn xem thử."},
{"sp": "B", "han": "好，夏天我们一起回家。", "py": "Hǎo, xiàtiān wǒmen yìqǐ huí jiā.", "vi": "Được, mùa hè chúng mình cùng về nhà."}
],
"note": spNote(3)
},
{
"id": "p3-s3-s-thoitiet", "stage": 3, "title": "Trời lạnh thì mặc gì", "topic": "Thời tiết miền Bắc",
"hook": "“明天很冷，你穿什么衣服？” — hỏi mai lạnh thì mặc gì là câu mở chuyện về thời tiết miền Bắc.",
"lines": [
{"sp": "A", "han": "明天很冷，你穿什么衣服？", "py": "Míngtiān hěn lěng, nǐ chuān shénme yīfu?", "vi": "Ngày mai rất lạnh, bạn mặc quần áo gì?"},
{"sp": "B", "han": "我穿外套，还穿毛衣。", "py": "Wǒ chuān wàitào, hái chuān máoyī.", "vi": "Tôi mặc áo khoác, còn mặc áo len."},
{"sp": "A", "han": "你带雨伞吗？明天还下小雨。", "py": "Nǐ dài yǔsǎn ma? Míngtiān hái xià xiǎoyǔ.", "vi": "Bạn mang ô không? Ngày mai còn mưa nhỏ."},
{"sp": "B", "han": "带，明天上午下雨，下午雨停了。", "py": "Dài, míngtiān shàngwǔ xià yǔ, xiàwǔ yǔ tíng le.", "vi": "Mang, sáng mai mưa, chiều mưa tạnh."},
{"sp": "A", "han": "早上出门要多穿衣服，不要感冒。", "py": "Zǎoshang chūmén yào duō chuān yīfu, bú yào gǎnmào.", "vi": "Sáng ra ngoài phải mặc nhiều áo, đừng để bị cảm."},
{"sp": "B", "han": "对，我还要带围巾。", "py": "Duì, wǒ hái yào dài wéijīn.", "vi": "Đúng, tôi còn phải mang khăn quàng."},
{"sp": "A", "han": "好，明天早上我们一起去学校。", "py": "Hǎo, míngtiān zǎoshang wǒmen yìqǐ qù xuéxiào.", "vi": "Được, sáng mai chúng mình cùng đi học."},
{"sp": "B", "han": "好，八点在学校门口见。", "py": "Hǎo, bā diǎn zài xuéxiào ménkǒu jiàn.", "vi": "Được, 8 giờ gặp ở cổng trường."}
],
"note": spNote(3)
}
]);

ZH_SPEAK.push.apply(ZH_SPEAK, [
{
"id": "p3-s4-s-tro", "stage": 4, "title": "Bàn chuyện thuê trọ chung", "topic": "Ở trọ",
"hook": "“我们一起合租，好吗？” — rủ bạn thuê chung là câu mở chuyện bàn chuyện ở trọ.",
"lines": [
{"sp": "A", "han": "我们一起合租，好吗？", "py": "Wǒmen yìqǐ hézū, hǎo ma?", "vi": "Chúng mình thuê chung nhé?"},
{"sp": "B", "han": "好，租在哪儿？", "py": "Hǎo, zū zài nǎr?", "vi": "Được, thuê ở đâu?"},
{"sp": "A", "han": "租在学校附近，走路十分钟就到了。", "py": "Zū zài xuéxiào fùjìn, zǒu lù shí fēnzhōng jiù dào le.", "vi": "Thuê gần trường, đi bộ 10 phút là tới."},
{"sp": "B", "han": "房租一个月多少钱？", "py": "Fángzū yí ge yuè duōshao qián?", "vi": "Tiền thuê một tháng bao nhiêu?"},
{"sp": "A", "han": "一个月四千块，我们两个人一起付。", "py": "Yí ge yuè sì qiān kuài, wǒmen liǎng ge rén yìqǐ fù.", "vi": "Một tháng 4000 tệ, hai chúng mình cùng trả."},
{"sp": "B", "han": "水电费怎么付？", "py": "Shuǐdiànfèi zěnme fù?", "vi": "Tiền nước điện trả thế nào?"},
{"sp": "A", "han": "水电费也一起付，每个月一起算。", "py": "Shuǐdiànfèi yě yìqǐ fù, měi ge yuè yìqǐ suàn.", "vi": "Tiền nước điện cũng cùng trả, mỗi tháng cùng tính."},
{"sp": "B", "han": "好，明天我们一起去看房间。", "py": "Hǎo, míngtiān wǒmen yìqǐ qù kàn fángjiān.", "vi": "Được, mai chúng mình cùng đi xem phòng."}
],
"note": spNote(4)
},
{
"id": "p3-s4-s-trungquoc", "stage": 4, "title": "Tàu điện ngầm Thượng Hải", "topic": "Cuộc sống ở Trung Quốc",
"hook": "“上海的地铁方便吗？” — hỏi tàu điện ngầm Thượng Hải có tiện không là cách mở chuyện về thành phố Trung Quốc.",
"lines": [
{"sp": "A", "han": "上海的地铁方便吗？", "py": "Shànghǎi de dìtiě fāngbiàn ma?", "vi": "Tàu điện ngầm Thượng Hải có tiện không?"},
{"sp": "B", "han": "很方便，早上坐地铁去哪儿都很快。", "py": "Hěn fāngbiàn, zǎoshang zuò dìtiě qù nǎr dōu hěn kuài.", "vi": "Rất tiện, sáng đi tàu điện đi đâu cũng rất nhanh."},
{"sp": "A", "han": "早上地铁里人多吗？", "py": "Zǎoshang dìtiě lǐ rén duō ma?", "vi": "Sáng trong tàu điện đông người không?"},
{"sp": "B", "han": "很多，大家都赶着去上班。", "py": "Hěn duō, dàjiā dōu gǎnzhe qù shàngbān.", "vi": "Rất đông, mọi người đều vội đi làm."},
{"sp": "A", "han": "你去外滩坐几号线？", "py": "Nǐ qù Wàitān zuò jǐ hào xiàn?", "vi": "Bạn đi Ngoại Than đi tuyến số mấy?"},
{"sp": "B", "han": "我坐二号线，在外滩站下车。", "py": "Wǒ zuò èr hào xiàn, zài Wàitān zhàn xià chē.", "vi": "Tôi đi tuyến số 2, xuống ở ga Ngoại Than."},
{"sp": "A", "han": "下午你还去哪儿？", "py": "Xiàwǔ nǐ hái qù nǎr?", "vi": "Chiều bạn còn đi đâu?"},
{"sp": "B", "han": "下午我去市场买东西，晚上在路边散步。", "py": "Xiàwǔ wǒ qù shìchǎng mǎi dōngxi, wǎnshang zài lùbiān sànbù.", "vi": "Chiều tôi đi chợ mua đồ, tối đi dạo bên đường."}
],
"note": spNote(4)
},
{
"id": "p3-s5-s-hocline", "stage": 5, "title": "Ý kiến: học online có tốt không", "topic": "Học online",
"hook": "“你觉得上网课好不好？” — hỏi bạn thấy học online tốt không là cách mở chuyện nêu ý kiến.",
"lines": [
{"sp": "A", "han": "你觉得上网课好不好？", "py": "Nǐ juéde shàng wǎngkè hǎo bu hǎo?", "vi": "Bạn thấy học online tốt không?"},
{"sp": "B", "han": "我觉得上网课很方便，在家里就能上课。", "py": "Wǒ juéde shàng wǎngkè hěn fāngbiàn, zài jiā lǐ jiù néng shàngkè.", "vi": "Tôi thấy học online rất tiện, ở nhà là có thể học."},
{"sp": "A", "han": "可是，在家里上课容易不认真。", "py": "Kěshì, zài jiā lǐ shàngkè róngyì bù rènzhēn.", "vi": "Nhưng ở nhà học dễ không nghiêm túc."},
{"sp": "B", "han": "对，这是一个缺点。可是，去学校要花很多时间在路上。", "py": "Duì, zhè shì yí ge quēdiǎn. Kěshì, qù xuéxiào yào huā hěn duō shíjiān zài lù shang.", "vi": "Đúng, đó là một khuyết điểm. Nhưng tới trường phải tốn nhiều thời gian trên đường."},
{"sp": "A", "han": "所以，两种课都有优点和缺点。", "py": "Suǒyǐ, liǎng zhǒng kè dōu yǒu yōudiǎn hé quēdiǎn.", "vi": "Vì vậy, hai loại lớp học đều có ưu điểm và khuyết điểm."},
{"sp": "B", "han": "对，我们可以自己安排时间，认真听课。", "py": "Duì, wǒmen kěyǐ zìjǐ ānpái shíjiān, rènzhēn tīngkè.", "vi": "Đúng, chúng mình có thể tự sắp xếp thời gian, nghe giảng nghiêm túc."},
{"sp": "A", "han": "与其抱怨，不如想办法学好。", "py": "Yǔqí bàoyuàn, bùrú xiǎng bànfǎ xué hǎo.", "vi": "Thay vì than phiền, chi bằng nghĩ cách học tốt."},
{"sp": "B", "han": "我同意，今天晚上我们一起上网课吧。", "py": "Wǒ tóngyì, jīntiān wǎnshang wǒmen yìqǐ shàng wǎngkè ba.", "vi": "Tôi đồng ý, tối nay chúng mình cùng học online nhé."}
],
"note": spNote(5)
},
{
"id": "p3-s5-s-que", "stage": 5, "title": "Quê nhà thay đổi ra sao", "topic": "Quê nhà",
"hook": "“你的家乡变了吗？” — hỏi quê bạn có thay đổi không là cách mở chuyện về quê nhà đổi thay.",
"lines": [
{"sp": "A", "han": "你的家乡变了吗？", "py": "Nǐ de jiāxiāng biàn le ma?", "vi": "Quê của bạn có thay đổi không?"},
{"sp": "B", "han": "变了，以前只有一条小路，现在有了一条大路。", "py": "Biàn le, yǐqián zhǐyǒu yì tiáo xiǎo lù, xiànzài yǒu le yì tiáo dà lù.", "vi": "Thay đổi rồi, trước đây chỉ có một con đường nhỏ, bây giờ có một con đường lớn."},
{"sp": "A", "han": "年轻人还去城市找工作吗？", "py": "Niánqīng rén hái qù chéngshì zhǎo gōngzuò ma?", "vi": "Người trẻ còn đi thành phố tìm việc không?"},
{"sp": "B", "han": "有的年轻人回来开小店，还在网上卖家乡的东西。", "py": "Yǒude niánqīng rén huí lái kāi xiǎo diàn, hái zài wǎngshang mài jiāxiāng de dōngxi.", "vi": "Có người trẻ trở về mở cửa hàng nhỏ, còn bán đồ quê nhà trên mạng."},
{"sp": "A", "han": "村子里的老人住在哪儿？", "py": "Cūnzi lǐ de lǎorén zhù zài nǎr?", "vi": "Người già trong làng sống ở đâu?"},
{"sp": "B", "han": "他们还是住在老房子里，希望孩子多回家看看。", "py": "Tāmen háishi zhù zài lǎo fángzi lǐ, xīwàng háizi duō huí jiā kànkan.", "vi": "Họ vẫn sống trong nhà cũ, mong con cái về nhà thăm nhiều hơn."},
{"sp": "A", "han": "家乡变好了，可是家乡的人情没有变，对吗？", "py": "Jiāxiāng biàn hǎo le, kěshì jiāxiāng de rénqíng méiyǒu biàn, duì ma?", "vi": "Quê đã tốt lên, nhưng tình người ở quê không thay đổi, đúng không?"},
{"sp": "B", "han": "对，这就是我最喜欢家乡的地方。", "py": "Duì, zhè jiù shì wǒ zuì xǐhuan jiāxiāng de dìfang.", "vi": "Đúng, đó chính là điều tôi thích nhất ở quê nhà."}
],
"note": spNote(5)
},
{
"id": "p3-s6-s-thoitiet", "stage": 6, "title": "Biện luận: thời tiết thay đổi ảnh hưởng đời sống ra sao", "topic": "Thời tiết và sức khỏe",
"hook": "“天气变化对生活有什么影响？” — hỏi thời tiết thay đổi ảnh hưởng đời sống ra sao là cách mở đầu một bài biện luận.",
"lines": [
{"sp": "A", "han": "天气变化对生活有什么影响？", "py": "Tiānqì biànhuà duì shēnghuó yǒu shénme yǐngxiǎng?", "vi": "Thời tiết thay đổi ảnh hưởng đời sống ra sao?"},
{"sp": "B", "han": "夏天越来越热，有时候热得让人不想出门。", "py": "Xiàtiān yuè lái yuè rè, yǒu shíhou rè de ràng rén bù xiǎng chūmén.", "vi": "Mùa hè ngày càng nóng, có lúc nóng tới mức khiến người ta không muốn ra khỏi nhà."},
{"sp": "A", "han": "冬天呢？", "py": "Dōngtiān ne?", "vi": "Còn mùa đông?"},
{"sp": "B", "han": "冬天有时候很冷，还下雨，老人和孩子容易感冒。", "py": "Dōngtiān yǒu shíhou hěn lěng, hái xià yǔ, lǎorén hé háizi róngyì gǎnmào.", "vi": "Mùa đông có lúc rất lạnh, còn mưa, người già và trẻ em dễ bị cảm."},
{"sp": "A", "han": "我们能做什么？", "py": "Wǒmen néng zuò shénme?", "vi": "Chúng ta có thể làm gì?"},
{"sp": "B", "han": "我们要注意保暖，多喝热水，还要多运动。", "py": "Wǒmen yào zhùyì bǎonuǎn, duō hē rè shuǐ, hái yào duō yùndòng.", "vi": "Chúng ta phải chú ý giữ ấm, uống nhiều nước nóng, còn phải vận động nhiều."},
{"sp": "A", "han": "归根到底，天气我们不能改变，但是我们可以改变自己的生活习惯。", "py": "Guī gēn dào dǐ, tiānqì wǒmen bù néng gǎibiàn, dànshì wǒmen kěyǐ gǎibiàn zìjǐ de shēnghuó xíguàn.", "vi": "Rốt cuộc, thời tiết chúng ta không thể thay đổi, nhưng chúng ta có thể thay đổi thói quen sống của mình."},
{"sp": "B", "han": "对，早睡早起，身体才会更健康。", "py": "Duì, zǎo shuì zǎo qǐ, shēntǐ cái huì gèng jiànkāng.", "vi": "Đúng, ngủ sớm dậy sớm, cơ thể mới khỏe hơn."}
],
"note": spNote(6)
},
{
"id": "p3-s6-s-que", "stage": 6, "title": "Thành phố hay quê nhà tốt hơn cho người trẻ", "topic": "Quê nhà",
"hook": "“年轻人应该去城市，还是留在家乡？” — hỏi người trẻ nên đi thành phố hay ở lại quê nhà là cách mở một bài biện luận.",
"lines": [
{"sp": "A", "han": "年轻人应该去城市，还是留在家乡？", "py": "Niánqīng rén yīnggāi qù chéngshì, háishi liú zài jiāxiāng?", "vi": "Người trẻ nên đi thành phố, hay ở lại quê nhà?"},
{"sp": "B", "han": "城市机会多，可是压力也很大。", "py": "Chéngshì jīhuì duō, kěshì yālì yě hěn dà.", "vi": "Thành phố cơ hội nhiều, nhưng áp lực cũng rất lớn."},
{"sp": "A", "han": "家乡呢？", "py": "Jiāxiāng ne?", "vi": "Còn quê nhà?"},
{"sp": "B", "han": "家乡生活慢一点，可是工作机会少一点。", "py": "Jiāxiāng shēnghuó màn yìdiǎn, kěshì gōngzuò jīhuì shǎo yìdiǎn.", "vi": "Quê nhà cuộc sống chậm hơn một chút, nhưng cơ hội việc làm ít hơn một chút."},
{"sp": "A", "han": "与此同时，家乡也在变化，年轻人可以回来开小店。", "py": "Yǔ cǐ tóngshí, jiāxiāng yě zài biànhuà, niánqīng rén kěyǐ huí lái kāi xiǎo diàn.", "vi": "Đồng thời, quê nhà cũng đang thay đổi, người trẻ có thể trở về mở cửa hàng nhỏ."},
{"sp": "B", "han": "对，在网上卖家乡的东西也是一种工作。", "py": "Duì, zài wǎngshang mài jiāxiāng de dōngxi yě shì yì zhǒng gōngzuò.", "vi": "Đúng, bán đồ quê nhà trên mạng cũng là một công việc."},
{"sp": "A", "han": "归根到底，城市和农村都需要年轻人。", "py": "Guī gēn dào dǐ, chéngshì hé nóngcūn dōu xūyào niánqīng rén.", "vi": "Rốt cuộc, thành phố và nông thôn đều cần người trẻ."},
{"sp": "B", "han": "对，不管在哪儿，都要认真工作，好好生活。", "py": "Duì, bùguǎn zài nǎr, dōu yào rènzhēn gōngzuò, hǎohāo shēnghuó.", "vi": "Đúng, dù ở đâu, đều phải làm việc nghiêm túc, sống thật tốt."}
],
"note": spNote(6)
}
]);

ZH_ROLE.push.apply(ZH_ROLE, [
{
"id": "p3-s2-ro-xebuyt", "stage": 2, "title": "Trên xe buýt hỏi đường", "setting": "Trên xe buýt",
"you": "Hành khách", "partner": "Người đi xe cùng",
"goal": "Hỏi xe đi đâu, xuống ở đâu.",
"turns": [
{"from": "partner", "han": "请问，你去哪儿？", "py": "Qǐngwèn, nǐ qù nǎr?", "vi": "Xin hỏi, bạn đi đâu?"},
{"from": "you", "han": "我去学校，坐这辆车对吗？", "py": "Wǒ qù xuéxiào, zuò zhè liàng chē duì ma?", "vi": "Tôi đi trường, đi xe này đúng không?"},
{"from": "partner", "han": "对，这辆车去学校，在学校门口下车。", "py": "Duì, zhè liàng chē qù xuéxiào, zài xuéxiào ménkǒu xià chē.", "vi": "Đúng, xe này đi trường, xuống ở cổng trường."},
{"from": "you", "han": "车上人多吗？", "py": "Chē shang rén duō ma?", "vi": "Trên xe đông người không?"},
{"from": "partner", "han": "早上人很多，有时候没有位子。", "py": "Zǎoshang rén hěn duō, yǒu shíhou méiyǒu wèizi.", "vi": "Buổi sáng rất đông, có lúc không có chỗ ngồi."},
{"from": "you", "han": "谢谢，我知道了。", "py": "Xièxie, wǒ zhīdào le.", "vi": "Cảm ơn, tôi biết rồi."},
{"from": "partner", "han": "不客气，学校门口到了，你下车吧。", "py": "Bú kèqi, xuéxiào ménkǒu dào le, nǐ xià chē ba.", "vi": "Không có gì, cổng trường tới rồi, bạn xuống xe đi."}
],
"chunks": ["坐这辆车对吗？ (Zuò zhè liàng chē duì ma?) — Đi xe này đúng không?", "在学校门口下车。 (Zài xuéxiào ménkǒu xià chē.) — Xuống ở cổng trường.", "谢谢，我知道了。 (Xièxie, wǒ zhīdào le.) — Cảm ơn, tôi biết rồi."],
"tip": RO_TIP, "note": roNote(2)
},
{
"id": "p3-s2-ro-tro", "stage": 2, "title": "Xem phòng trọ với chủ nhà", "setting": "Phòng trọ cho thuê",
"you": "Người muốn thuê phòng", "partner": "Chủ nhà",
"goal": "Hỏi giá, xem phòng, hẹn ngày dọn vào.",
"turns": [
{"from": "partner", "han": "你好，你想看房间吗？", "py": "Nǐ hǎo, nǐ xiǎng kàn fángjiān ma?", "vi": "Chào bạn, bạn muốn xem phòng không?"},
{"from": "you", "han": "想看，房间在几楼？", "py": "Xiǎng kàn, fángjiān zài jǐ lóu?", "vi": "Muốn xem, phòng ở tầng mấy?"},
{"from": "partner", "han": "在三楼，离学校很近。", "py": "Zài sān lóu, lí xuéxiào hěn jìn.", "vi": "Ở tầng 3, gần trường."},
{"from": "you", "han": "房租一个月多少钱？", "py": "Fángzū yí ge yuè duōshao qián?", "vi": "Tiền thuê một tháng bao nhiêu?"},
{"from": "partner", "han": "一个月两千块，水电费另外付。", "py": "Yí ge yuè liǎng qiān kuài, shuǐdiànfèi lìngwài fù.", "vi": "Một tháng 2000 tệ, tiền nước điện trả riêng."},
{"from": "you", "han": "我可以和一个同学一起住吗？", "py": "Wǒ kěyǐ hé yí ge tóngxué yìqǐ zhù ma?", "vi": "Tôi có thể ở chung với một bạn học không?"},
{"from": "partner", "han": "可以，两个人一起住。", "py": "Kěyǐ, liǎng ge rén yìqǐ zhù.", "vi": "Được, hai người ở chung."},
{"from": "you", "han": "好，明天上午我来看房间。", "py": "Hǎo, míngtiān shàngwǔ wǒ lái kàn fángjiān.", "vi": "Được, sáng mai tôi tới xem phòng."}
],
"chunks": ["房间在几楼？ (Fángjiān zài jǐ lóu?) — Phòng ở tầng mấy?", "房租一个月多少钱？ (Fángzū yí ge yuè duōshao qián?) — Tiền thuê một tháng bao nhiêu?", "明天上午我来看房间。 (Míngtiān shàngwǔ wǒ lái kàn fángjiān.) — Sáng mai tôi tới xem phòng."],
"tip": RO_TIP, "note": roNote(2)
},
{
"id": "p3-s3-ro-cho", "stage": 3, "title": "Mua rau, mặc cả ở chợ", "setting": "Chợ buổi sáng",
"you": "Người đi chợ", "partner": "Người bán rau",
"goal": "Hỏi giá, mặc cả, mua rau và trứng, tính tiền.",
"turns": [
{"from": "partner", "han": "你要买什么？", "py": "Nǐ yào mǎi shénme?", "vi": "Bạn muốn mua gì?"},
{"from": "you", "han": "我要买青菜，这个青菜多少钱一斤？", "py": "Wǒ yào mǎi qīngcài, zhège qīngcài duōshao qián yì jīn?", "vi": "Tôi muốn mua rau, rau này bao nhiêu tiền một cân?"},
{"from": "partner", "han": "五块钱一斤，很新鲜。", "py": "Wǔ kuài qián yì jīn, hěn xīnxiān.", "vi": "5 tệ một cân, rất tươi."},
{"from": "you", "han": "有点儿贵，四块钱可以吗？", "py": "Yǒu diǎnr guì, sì kuài qián kěyǐ ma?", "vi": "Hơi đắt, 4 tệ được không?"},
{"from": "partner", "han": "四块钱不行，五块钱已经很便宜了。", "py": "Sì kuài qián bù xíng, wǔ kuài qián yǐjīng hěn piányi le.", "vi": "4 tệ không được, 5 tệ đã rất rẻ rồi."},
{"from": "you", "han": "那我买两斤，还要一斤鸡蛋。", "py": "Nà wǒ mǎi liǎng jīn, hái yào yì jīn jīdàn.", "vi": "Vậy tôi mua 2 cân, còn muốn 1 cân trứng."},
{"from": "partner", "han": "好，一共十八块钱。", "py": "Hǎo, yígòng shíbā kuài qián.", "vi": "Được, tổng cộng 18 tệ."},
{"from": "you", "han": "给你二十块钱。", "py": "Gěi nǐ èrshí kuài qián.", "vi": "Gửi bạn 20 tệ."}
],
"chunks": ["这个青菜多少钱一斤？ (Zhège qīngcài duōshao qián yì jīn?) — Rau này bao nhiêu tiền một cân?", "有点儿贵，四块钱可以吗？ (Yǒu diǎnr guì, sì kuài qián kěyǐ ma?) — Hơi đắt, 4 tệ được không?", "一共十八块钱。 (Yígòng shíbā kuài qián.) — Tổng cộng 18 tệ."],
"tip": RO_TIP, "note": roNote(3)
},
{
"id": "p3-s3-ro-hocline", "stage": 3, "title": "Hỏi bài trong lớp học online", "setting": "Lớp học online",
"you": "Học sinh", "partner": "Thầy giáo dạy online",
"goal": "Nói mạng không tốt, hỏi lại bài, hẹn ôn lại.",
"turns": [
{"from": "you", "han": "老师，我听不清楚，你可以再说一次吗？", "py": "Lǎoshī, wǒ tīng bù qīngchu, nǐ kěyǐ zài shuō yí cì ma?", "vi": "Thầy ơi, em nghe không rõ, thầy có thể nói lại một lần không?"},
{"from": "partner", "han": "可以，你哪儿听不清楚？", "py": "Kěyǐ, nǐ nǎr tīng bù qīngchu?", "vi": "Được, em chỗ nào nghe không rõ?"},
{"from": "you", "han": "网络不好，刚才的话我没有听清楚。", "py": "Wǎngluò bù hǎo, gāngcái de huà wǒ méiyǒu tīng qīngchu.", "vi": "Mạng không tốt, lời vừa rồi em không nghe rõ."},
{"from": "partner", "han": "好，我再说一次，你认真听。", "py": "Hǎo, wǒ zài shuō yí cì, nǐ rènzhēn tīng.", "vi": "Được, thầy nói lại một lần, em nghe nghiêm túc nhé."},
{"from": "you", "han": "谢谢老师，下课以后我再复习一次。", "py": "Xièxie lǎoshī, xiàkè yǐhòu wǒ zài fùxí yí cì.", "vi": "Cảm ơn thầy, sau giờ học em ôn lại một lần nữa."},
{"from": "partner", "han": "好，有问题你再问我。", "py": "Hǎo, yǒu wèntí nǐ zài wèn wǒ.", "vi": "Được, có vấn đề em lại hỏi thầy."},
{"from": "you", "han": "好，老师再见！", "py": "Hǎo, lǎoshī zàijiàn!", "vi": "Được, chào thầy!"},
{"from": "partner", "han": "再见！", "py": "Zàijiàn!", "vi": "Tạm biệt!"}
],
"chunks": ["我听不清楚，你可以再说一次吗？ (Wǒ tīng bù qīngchu, nǐ kěyǐ zài shuō yí cì ma?) — Em nghe không rõ, thầy nói lại một lần được không?", "网络不好。 (Wǎngluò bù hǎo.) — Mạng không tốt.", "下课以后我再复习一次。 (Xiàkè yǐhòu wǒ zài fùxí yí cì.) — Sau giờ học em ôn lại một lần nữa."],
"tip": RO_TIP, "note": roNote(3)
},
{
"id": "p3-s3-ro-que", "stage": 3, "title": "Về quê mua quà cho ông bà", "setting": "Chợ quê",
"you": "Người về quê thăm nhà", "partner": "Người bán hàng ở quê",
"goal": "Mua quà cho ông bà, hỏi giá, tính tiền.",
"turns": [
{"from": "partner", "han": "你要买什么？", "py": "Nǐ yào mǎi shénme?", "vi": "Bạn muốn mua gì?"},
{"from": "you", "han": "我回家看爷爷奶奶，想买一点水果。", "py": "Wǒ huí jiā kàn yéye nǎinai, xiǎng mǎi yìdiǎn shuǐguǒ.", "vi": "Tôi về nhà thăm ông bà, muốn mua một ít hoa quả."},
{"from": "partner", "han": "苹果很新鲜，十块钱一斤。", "py": "Píngguǒ hěn xīnxiān, shí kuài qián yì jīn.", "vi": "Táo rất tươi, 10 tệ một cân."},
{"from": "you", "han": "我买两斤苹果，还要一斤香蕉。", "py": "Wǒ mǎi liǎng jīn píngguǒ, hái yào yì jīn xiāngjiāo.", "vi": "Tôi mua 2 cân táo, còn muốn 1 cân chuối."},
{"from": "partner", "han": "好，一共二十八块钱。", "py": "Hǎo, yígòng èrshíbā kuài qián.", "vi": "Được, tổng cộng 28 tệ."},
{"from": "you", "han": "给你三十块钱。", "py": "Gěi nǐ sānshí kuài qián.", "vi": "Gửi bạn 30 tệ."},
{"from": "partner", "han": "找你两块钱，谢谢！", "py": "Zhǎo nǐ liǎng kuài qián, xièxie!", "vi": "Trả lại bạn 2 tệ, cảm ơn!"},
{"from": "you", "han": "谢谢，再见！", "py": "Xièxie, zàijiàn!", "vi": "Cảm ơn, tạm biệt!"}
],
"chunks": ["我回家看爷爷奶奶。 (Wǒ huí jiā kàn yéye nǎinai.) — Tôi về nhà thăm ông bà.", "我买两斤苹果。 (Wǒ mǎi liǎng jīn píngguǒ.) — Tôi mua 2 cân táo.", "一共二十八块钱。 (Yígòng èrshíbā kuài qián.) — Tổng cộng 28 tệ."],
"tip": RO_TIP, "note": roNote(3)
}
]);

ZH_ROLE.push.apply(ZH_ROLE, [
{
"id": "p3-s4-ro-tro", "stage": 4, "title": "Ký hợp đồng thuê phòng", "setting": "Phòng trọ, ký hợp đồng",
"you": "Người thuê phòng", "partner": "Chủ nhà",
"goal": "Hỏi rõ tiền thuê, tiền nước điện, thời gian ở, rồi ký hợp đồng.",
"turns": [
{"from": "partner", "han": "你想租这个房间吗？", "py": "Nǐ xiǎng zū zhège fángjiān ma?", "vi": "Bạn muốn thuê phòng này không?"},
{"from": "you", "han": "想租，房租一个月多少钱？", "py": "Xiǎng zū, fángzū yí ge yuè duōshao qián?", "vi": "Muốn thuê, tiền thuê một tháng bao nhiêu?"},
{"from": "partner", "han": "一个月两千块，水电费另外付。", "py": "Yí ge yuè liǎng qiān kuài, shuǐdiànfèi lìngwài fù.", "vi": "Một tháng 2000 tệ, tiền nước điện trả riêng."},
{"from": "you", "han": "合同上写了什么？", "py": "Hétong shang xiě le shénme?", "vi": "Trên hợp đồng viết gì?"},
{"from": "partner", "han": "合同上写了房租、水电费和住的时间。", "py": "Hétong shang xiě le fángzū, shuǐdiànfèi hé zhù de shíjiān.", "vi": "Trên hợp đồng viết tiền thuê, tiền nước điện và thời gian ở."},
{"from": "you", "han": "我可以住一年吗？", "py": "Wǒ kěyǐ zhù yì nián ma?", "vi": "Tôi có thể ở một năm không?"},
{"from": "partner", "han": "可以，一年以后你还可以再租。", "py": "Kěyǐ, yì nián yǐhòu nǐ hái kěyǐ zài zū.", "vi": "Được, sau một năm bạn còn có thể thuê tiếp."},
{"from": "you", "han": "好，我签合同。", "py": "Hǎo, wǒ qiān hétong.", "vi": "Được, tôi ký hợp đồng."},
{"from": "partner", "han": "好，钥匙给你，欢迎你住进来。", "py": "Hǎo, yàoshi gěi nǐ, huānyíng nǐ zhù jìnlái.", "vi": "Được, chìa khóa gửi bạn, chào mừng bạn dọn vào ở."}
],
"chunks": ["合同上写了什么？ (Hétong shang xiě le shénme?) — Trên hợp đồng viết gì?", "我可以住一年吗？ (Wǒ kěyǐ zhù yì nián ma?) — Tôi có thể ở một năm không?", "好，我签合同。 (Hǎo, wǒ qiān hétong.) — Được, tôi ký hợp đồng."],
"tip": RO_TIP, "note": roNote(4)
},
{
"id": "p3-s4-ro-xebuyt", "stage": 4, "title": "Hỏi xe ở bến xe buýt", "setting": "Bến xe buýt",
"you": "Hành khách", "partner": "Nhân viên bến xe",
"goal": "Hỏi xe đi trường, so sánh xe buýt và tàu điện, chọn cách đi nhanh hơn.",
"turns": [
{"from": "partner", "han": "请问，你去哪儿？", "py": "Qǐngwèn, nǐ qù nǎr?", "vi": "Xin hỏi, bạn đi đâu?"},
{"from": "you", "han": "我去学校，坐几路车？", "py": "Wǒ qù xuéxiào, zuò jǐ lù chē?", "vi": "Tôi đi trường, đi xe số mấy?"},
{"from": "partner", "han": "坐三路车，在学校门口下车。", "py": "Zuò sān lù chē, zài xuéxiào ménkǒu xià chē.", "vi": "Đi xe số 3, xuống ở cổng trường."},
{"from": "you", "han": "早上车上人多吗？", "py": "Zǎoshang chē shang rén duō ma?", "vi": "Buổi sáng trên xe đông người không?"},
{"from": "partner", "han": "很多，现在是高峰时间，路上很堵车。", "py": "Hěn duō, xiànzài shì gāofēng shíjiān, lù shang hěn dǔchē.", "vi": "Rất đông, bây giờ là giờ cao điểm, trên đường rất tắc."},
{"from": "you", "han": "那我坐地铁去，地铁快一点，对吗？", "py": "Nà wǒ zuò dìtiě qù, dìtiě kuài yìdiǎn, duì ma?", "vi": "Vậy tôi đi tàu điện, tàu điện nhanh hơn một chút, đúng không?"},
{"from": "partner", "han": "对，坐地铁只要半个小时。", "py": "Duì, zuò dìtiě zhǐ yào bàn ge xiǎoshí.", "vi": "Đúng, đi tàu điện chỉ mất nửa tiếng."},
{"from": "you", "han": "谢谢，我去坐地铁。", "py": "Xièxie, wǒ qù zuò dìtiě.", "vi": "Cảm ơn, tôi đi tàu điện."},
{"from": "partner", "han": "不客气，路上小心。", "py": "Bú kèqi, lù shang xiǎoxīn.", "vi": "Không có gì, trên đường cẩn thận."}
],
"chunks": ["我去学校，坐几路车？ (Wǒ qù xuéxiào, zuò jǐ lù chē?) — Tôi đi trường, đi xe số mấy?", "现在是高峰时间。 (Xiànzài shì gāofēng shíjiān.) — Bây giờ là giờ cao điểm.", "坐地铁只要半个小时。 (Zuò dìtiě zhǐ yào bàn ge xiǎoshí.) — Đi tàu điện chỉ mất nửa tiếng."],
"tip": RO_TIP, "note": roNote(4)
},
{
"id": "p3-s5-ro-hocline", "stage": 5, "title": "Nhóm học online phân công bài tập", "setting": "Nhóm học online",
"you": "Nhóm trưởng", "partner": "Bạn học trong nhóm",
"goal": "Chia việc làm bài tập nhóm, hẹn giờ nộp.",
"turns": [
{"from": "you", "han": "明天晚上我们一起做作业，好吗？", "py": "Míngtiān wǎnshang wǒmen yìqǐ zuò zuòyè, hǎo ma?", "vi": "Tối mai chúng mình cùng làm bài tập nhé?"},
{"from": "partner", "han": "好，作业有几个问题？", "py": "Hǎo, zuòyè yǒu jǐ ge wèntí?", "vi": "Được, bài tập có mấy vấn đề?"},
{"from": "you", "han": "有三个问题，我做第一个，你做第二个，好吗？", "py": "Yǒu sān ge wèntí, wǒ zuò dì yí ge, nǐ zuò dì èr ge, hǎo ma?", "vi": "Có 3 vấn đề, tôi làm vấn đề thứ nhất, bạn làm vấn đề thứ hai, được không?"},
{"from": "partner", "han": "好，第三个问题谁做？", "py": "Hǎo, dì sān ge wèntí shéi zuò?", "vi": "Được, vấn đề thứ ba ai làm?"},
{"from": "you", "han": "第三个问题我们一起讨论，再一起写。", "py": "Dì sān ge wèntí wǒmen yìqǐ tǎolùn, zài yìqǐ xiě.", "vi": "Vấn đề thứ ba chúng mình cùng thảo luận, rồi cùng viết."},
{"from": "partner", "han": "好，什么时候交作业？", "py": "Hǎo, shénme shíhou jiāo zuòyè?", "vi": "Được, khi nào nộp bài tập?"},
{"from": "you", "han": "后天上午交，明天晚上八点我们再见。", "py": "Hòutiān shàngwǔ jiāo, míngtiān wǎnshang bā diǎn wǒmen zài jiàn.", "vi": "Sáng ngày kia nộp, tối mai 8 giờ chúng mình lại gặp."},
{"from": "partner", "han": "好，不见不散。", "py": "Hǎo, bú jiàn bú sàn.", "vi": "Được, không gặp không về."}
],
"chunks": ["我做第一个，你做第二个。 (Wǒ zuò dì yí ge, nǐ zuò dì èr ge.) — Tôi làm vấn đề thứ nhất, bạn làm vấn đề thứ hai.", "第三个问题我们一起讨论。 (Dì sān ge wèntí wǒmen yìqǐ tǎolùn.) — Vấn đề thứ ba chúng mình cùng thảo luận.", "后天上午交。 (Hòutiān shàngwǔ jiāo.) — Sáng ngày kia nộp."],
"tip": RO_TIP, "note": roNote(5)
},
{
"id": "p3-s5-ro-tro", "stage": 5, "title": "Thương lượng tiền trọ với chủ nhà", "setting": "Phòng trọ, thương lượng giá",
"you": "Người thuê phòng", "partner": "Chủ nhà",
"goal": "Xin giảm tiền thuê, nói rõ ở lâu dài, chốt giá.",
"turns": [
{"from": "you", "han": "房租一个月三千块，有点儿贵，可以便宜一点吗？", "py": "Fángzū yí ge yuè sān qiān kuài, yǒu diǎnr guì, kěyǐ piányi yìdiǎn ma?", "vi": "Tiền thuê một tháng 3000 tệ, hơi đắt, có thể rẻ hơn một chút không?"},
{"from": "partner", "han": "三千块已经很便宜了，房间离学校很近。", "py": "Sān qiān kuài yǐjīng hěn piányi le, fángjiān lí xuéxiào hěn jìn.", "vi": "3000 tệ đã rất rẻ rồi, phòng gần trường."},
{"from": "you", "han": "我想住一年，每个月都按时付房租。", "py": "Wǒ xiǎng zhù yì nián, měi ge yuè dōu ànshí fù fángzū.", "vi": "Tôi muốn ở một năm, mỗi tháng đều trả tiền thuê đúng giờ."},
{"from": "partner", "han": "你住一年，我可以便宜两百块。", "py": "Nǐ zhù yì nián, wǒ kěyǐ piányi liǎng bǎi kuài.", "vi": "Bạn ở một năm, tôi có thể rẻ 200 tệ."},
{"from": "you", "han": "两千八百块，好吗？", "py": "Liǎng qiān bā bǎi kuài, hǎo ma?", "vi": "2800 tệ, được không?"},
{"from": "partner", "han": "好，两千八百块，我们签合同。", "py": "Hǎo, liǎng qiān bā bǎi kuài, wǒmen qiān hétong.", "vi": "Được, 2800 tệ, chúng ta ký hợp đồng."},
{"from": "you", "han": "好，谢谢！", "py": "Hǎo, xièxie!", "vi": "Được, cảm ơn!"},
{"from": "partner", "han": "不客气，欢迎你住进来。", "py": "Bú kèqi, huānyíng nǐ zhù jìnlái.", "vi": "Không có gì, chào mừng bạn dọn vào ở."}
],
"chunks": ["可以便宜一点吗？ (Kěyǐ piányi yìdiǎn ma?) — Có thể rẻ hơn một chút không?", "我想住一年。 (Wǒ xiǎng zhù yì nián.) — Tôi muốn ở một năm.", "两千八百块，好吗？ (Liǎng qiān bā bǎi kuài, hǎo ma?) — 2800 tệ, được không?"],
"tip": RO_TIP, "note": roNote(5)
},
{
"id": "p3-s6-ro-hocline", "stage": 6, "title": "Họp nhóm quyết định học online hay trực tiếp", "setting": "Họp nhóm học tập",
"you": "Nhóm trưởng", "partner": "Bạn học trong nhóm",
"goal": "Quyết định học online hay trực tiếp cho dự án, chia việc, chốt ngày nộp.",
"turns": [
{"from": "you", "han": "我们的项目应该在网上做，还是在学校做？", "py": "Wǒmen de xiàngmù yīnggāi zài wǎngshang zuò, háishi zài xuéxiào zuò?", "vi": "Dự án của chúng mình nên làm trên mạng, hay làm ở trường?"},
{"from": "partner", "han": "在网上做很方便，可是在学校讨论更清楚。", "py": "Zài wǎngshang zuò hěn fāngbiàn, kěshì zài xuéxiào tǎolùn gèng qīngchu.", "vi": "Làm trên mạng rất tiện, nhưng thảo luận ở trường rõ hơn."},
{"from": "you", "han": "对，两种办法都有优点和缺点。", "py": "Duì, liǎng zhǒng bànfǎ dōu yǒu yōudiǎn hé quēdiǎn.", "vi": "Đúng, hai cách đều có ưu điểm và khuyết điểm."},
{"from": "partner", "han": "与其一直讨论，不如先在网上做，再去学校讨论。", "py": "Yǔqí yìzhí tǎolùn, bùrú xiān zài wǎngshang zuò, zài qù xuéxiào tǎolùn.", "vi": "Thay vì thảo luận mãi, chi bằng làm trên mạng trước, rồi tới trường thảo luận."},
{"from": "you", "han": "我同意，你先做第一个问题，我做第二个问题。", "py": "Wǒ tóngyì, nǐ xiān zuò dì yí ge wèntí, wǒ zuò dì èr ge wèntí.", "vi": "Tôi đồng ý, bạn làm vấn đề thứ nhất trước, tôi làm vấn đề thứ hai."},
{"from": "partner", "han": "好，第三个问题我们一起讨论。", "py": "Hǎo, dì sān ge wèntí wǒmen yìqǐ tǎolùn.", "vi": "Được, vấn đề thứ ba chúng mình cùng thảo luận."},
{"from": "you", "han": "归根到底，项目做好最重要，不管在哪儿做。", "py": "Guī gēn dào dǐ, xiàngmù zuò hǎo zuì zhòngyào, bùguǎn zài nǎr zuò.", "vi": "Rốt cuộc, làm tốt dự án là quan trọng nhất, dù làm ở đâu."},
{"from": "partner", "han": "对，后天上午我们一起交项目。", "py": "Duì, hòutiān shàngwǔ wǒmen yìqǐ jiāo xiàngmù.", "vi": "Đúng, sáng ngày kia chúng mình cùng nộp dự án."}
],
"chunks": ["我们的项目应该在网上做，还是在学校做？ (Wǒmen de xiàngmù yīnggāi zài wǎngshang zuò, háishi zài xuéxiào zuò?) — Dự án nên làm trên mạng hay ở trường?", "与其一直讨论，不如先在网上做。 (Yǔqí yìzhí tǎolùn, bùrú xiān zài wǎngshang zuò.) — Thay vì thảo luận mãi, chi bằng làm trên mạng trước.", "归根到底，项目做好最重要。 (Guī gēn dào dǐ, xiàngmù zuò hǎo zuì zhòngyào.) — Rốt cuộc, làm tốt dự án là quan trọng nhất."],
"tip": RO_TIP, "note": roNote(6)
},
{
"id": "p3-s6-ro-tro", "stage": 6, "title": "Tư vấn cho bạn mới thuê trọ ở Hà Nội", "setting": "Hà Nội, tư vấn thuê trọ",
"you": "Bạn mới tới Hà Nội", "partner": "Bạn đã ở Hà Nội lâu",
"goal": "Hỏi kinh nghiệm thuê trọ: giá, vị trí, hợp đồng, ở chung.",
"turns": [
{"from": "you", "han": "我刚来河内，想租一个房间，你有什么建议？", "py": "Wǒ gāng lái Hénèi, xiǎng zū yí ge fángjiān, nǐ yǒu shénme jiànyì?", "vi": "Tôi mới tới Hà Nội, muốn thuê một phòng, bạn có gợi ý gì?"},
{"from": "partner", "han": "对你来说，住在学校附近最方便。", "py": "Duì nǐ lái shuō, zhù zài xuéxiào fùjìn zuì fāngbiàn.", "vi": "Đối với bạn, sống gần trường là tiện nhất."},
{"from": "you", "han": "房租一个月大概多少钱？", "py": "Fángzū yí ge yuè dàgài duōshao qián?", "vi": "Tiền thuê một tháng khoảng bao nhiêu?"},
{"from": "partner", "han": "大概两千到三千块，合租可以省钱。", "py": "Dàgài liǎng qiān dào sān qiān kuài, hézū kěyǐ shěng qián.", "vi": "Khoảng 2000 tới 3000 tệ, thuê chung có thể tiết kiệm tiền."},
{"from": "you", "han": "签合同的时候要注意什么？", "py": "Qiān hétong de shíhou yào zhùyì shénme?", "vi": "Khi ký hợp đồng phải chú ý gì?"},
{"from": "partner", "han": "要注意房租、水电费和住的时间，都要写清楚。", "py": "Yào zhùyì fángzū, shuǐdiànfèi hé zhù de shíjiān, dōu yào xiě qīngchu.", "vi": "Phải chú ý tiền thuê, tiền nước điện và thời gian ở, đều phải viết rõ."},
{"from": "you", "han": "归根到底，安全和方便最重要，对吗？", "py": "Guī gēn dào dǐ, ānquán hé fāngbiàn zuì zhòngyào, duì ma?", "vi": "Rốt cuộc, an toàn và tiện lợi là quan trọng nhất, đúng không?"},
{"from": "partner", "han": "对，看清楚再签合同。", "py": "Duì, kàn qīngchu zài qiān hétong.", "vi": "Đúng, xem rõ rồi hãy ký hợp đồng."}
],
"chunks": ["你有什么建议？ (Nǐ yǒu shénme jiànyì?) — Bạn có gợi ý gì?", "对你来说，住在学校附近最方便。 (Duì nǐ lái shuō, zhù zài xuéxiào fùjìn zuì fāngbiàn.) — Đối với bạn, sống gần trường là tiện nhất.", "看清楚再签合同。 (Kàn qīngchu zài qiān hétong.) — Xem rõ rồi hãy ký hợp đồng."],
"tip": RO_TIP, "note": roNote(6)
}
]);

ZH_WRITE.push.apply(ZH_WRITE, [
{
"id": "p3-s2-w-cho", "stage": 2, "title": "Sắp xếp: Hôm nay mẹ đi chợ mua rau", "kind": "order",
"prompt": "Sắp xếp các từ thành câu đúng: hôm nay mẹ đi chợ mua rau xanh.",
"words": ["今天", "妈妈", "去", "市场", "买青菜"],
"why": "Câu đúng: 今天妈妈去市场买青菜。(Jīntiān māma qù shìchǎng mǎi qīngcài.) — Hôm nay mẹ đi chợ mua rau xanh. Trật tự đúng: thời gian 今天 → chủ ngữ 妈妈 → động từ 去 → nơi chốn 市场 → việc 买青菜.",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK2 (hệ 6 cấp cũ); câu và từ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách."
},
{
"id": "p3-s2-w-hocline", "stage": 2, "title": "Điền từ: Học online", "kind": "fill",
"prompt": "Chọn từ đúng điền vào chỗ trống trong các câu về học online.",
"questions": [
{"q": "我在家里___。(Wǒ zài jiā lǐ ___ . — Tôi học online ở nhà.)", "o": ["上网课", "去学校", "买菜", "看电视"], "a": 0, "why": "上网课 là học online; 在家里上网课 là học online ở nhà."},
{"q": "老师在___里讲课。(Lǎoshī zài ___ lǐ jiǎngkè. — Cô giáo giảng bài trên máy tính.)", "o": ["电脑", "市场", "学校门口", "公共汽车"], "a": 0, "why": "电脑 là máy tính."},
{"q": "网络不好的时候，我听___。(Wǎngluò bù hǎo de shíhou, wǒ tīng ___. — Khi mạng không tốt, tôi nghe không rõ.)", "o": ["不清楚", "很清楚", "很快", "很好"], "a": 0, "why": "听不清楚 là nghe không rõ."}
],
"why": "Ba câu đều về buổi học online ở nhà: học online (上网课), giảng trên máy tính (电脑), mạng xấu thì nghe không rõ (听不清楚).",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK2 (hệ 6 cấp cũ); câu và đáp án tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách."
},
{
"id": "p3-s3-w-yibian", "stage": 3, "title": "Sắp xếp: Vừa học online vừa ghi chép", "kind": "order",
"prompt": "Sắp xếp các từ thành câu đúng: tôi vừa học online vừa ghi chép.",
"words": ["我", "一边", "上网课", "一边", "记笔记"],
"why": "Câu đúng: 我一边上网课，一边记笔记。(Wǒ yìbiān shàng wǎngkè, yìbiān jì bǐjì.) — Tôi vừa học online vừa ghi chép. Trật tự đúng: chủ ngữ 我 → 一边 + việc 1 上网课 → 一边 + việc 2 记笔记.",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK3 (hệ 6 cấp cũ); câu và từ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách."
},
{
"id": "p3-s3-w-xianzai", "stage": 3, "title": "Sắp xếp: Đi chợ trước, rồi về nhà nấu cơm", "kind": "order",
"prompt": "Sắp xếp các từ thành câu đúng: tôi đi chợ trước, rồi về nhà nấu cơm.",
"words": ["我", "先", "去市场", "再", "回家做饭"],
"why": "Câu đúng: 我先去市场，再回家做饭。(Wǒ xiān qù shìchǎng, zài huí jiā zuò fàn.) — Tôi đi chợ trước, rồi về nhà nấu cơm. Trật tự đúng: chủ ngữ 我 → 先 + việc trước 去市场 → 再 + việc sau 回家做饭.",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK3 (hệ 6 cấp cũ); câu và từ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách."
},
{
"id": "p3-s3-w-cho", "stage": 3, "title": "Điền từ: Đi chợ", "kind": "fill",
"prompt": "Chọn từ đúng điền vào chỗ trống trong các câu về đi chợ.",
"questions": [
{"q": "这个青菜多少钱___？(Zhège qīngcài duōshao qián ___? — Rau này bao nhiêu tiền một cân?)", "o": ["一斤", "一个", "一本", "一张"], "a": 0, "why": "一斤 là một cân."},
{"q": "一共___块钱。(Yígòng ___ kuài qián. — Tổng cộng 18 tệ.)", "o": ["十八", "八十", "八", "十"], "a": 0, "why": "十八 là 18."},
{"q": "找你___块钱。(Zhǎo nǐ ___ kuài qián. — Trả lại bạn 2 tệ.)", "o": ["两", "十", "二十", "十八"], "a": 0, "why": "两块钱 là 2 tệ."}
],
"why": "Ba câu đều về mua bán ở chợ: giá theo cân (一斤), tổng tiền 18 tệ (十八), tiền trả lại 2 tệ (两块钱).",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK3 (hệ 6 cấp cũ); câu và đáp án tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách."
},
{
"id": "p3-s3-w-que", "stage": 3, "title": "Viết: Kể về quê nhà", "kind": "free",
"prompt": "Viết một đoạn ngắn 4–5 câu kể về quê nhà của bạn: quê ở đâu, trước làng/sau làng có gì, ông bà làm gì, bạn về quê khi nào, cảm thấy thế nào.",
"model": "我的家乡在越南北部的一个村子里。村子前面有一条小河，后面有很多田地。爷爷奶奶住在村子里，他们种青菜，也养鸡。每年夏天，我回老家看爷爷奶奶。我觉得家乡很好，我很喜欢家乡。",
"modelPy": "Wǒ de jiāxiāng zài Yuènán běibù de yí ge cūnzi lǐ. Cūnzi qiánmiàn yǒu yì tiáo xiǎo hé, hòumiàn yǒu hěn duō tiándì. Yéye nǎinai zhù zài cūnzi lǐ, tāmen zhòng qīngcài, yě yǎng jī. Měi nián xiàtiān, wǒ huí lǎojiā kàn yéye nǎinai. Wǒ juéde jiāxiāng hěn hǎo, wǒ hěn xǐhuan jiāxiāng.",
"modelVi": "Quê tôi ở một làng thuộc miền Bắc Việt Nam. Trước làng có một con sông nhỏ, sau làng có nhiều ruộng. Ông bà sống ở làng, ông bà trồng rau xanh, cũng nuôi gà. Mỗi năm mùa hè, tôi về quê thăm ông bà. Tôi thấy quê nhà rất tốt, tôi rất thích quê nhà.",
"analysis": "Bài mẫu kể theo thứ tự: quê ở đâu → trước/sau làng có gì → ông bà làm gì → khi nào về quê → cảm nghĩ ở câu cuối.",
"phrases": ["我的家乡在…… (Wǒ de jiāxiāng zài……) — Quê của tôi ở……", "村子前面有…… (Cūnzi qiánmiàn yǒu……) — Trước làng có……", "我觉得家乡很好。 (Wǒ juéde jiāxiāng hěn hǎo.) — Tôi thấy quê nhà rất tốt."],
"why": "Bài mẫu dùng đủ 5 ý trong đề: vị trí quê → cảnh trước/sau làng → việc của ông bà → mùa hè về quê → cảm nghĩ. Viết đủ 5 ý, mỗi ý một câu ngắn là đạt yêu cầu đối chiếu.",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK3 (hệ 6 cấp cũ); đề và bài mẫu tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Phần này chỉ đối chiếu bài mẫu, chưa có AI chấm tiếng Trung — AI chấm đang chờ nâng cấp, không có điểm, không tính đạt cũng không tính chưa đạt."
},
{
"id": "p3-s4-w-duilaishuo", "stage": 4, "title": "Sắp xếp: Đối với tôi, sống ở Hà Nội rất tiện", "kind": "order",
"prompt": "Sắp xếp các từ thành câu đúng: đối với tôi, sống ở Hà Nội rất tiện.",
"words": ["对", "我", "来说", "住在河内", "很方便"],
"why": "Câu đúng: 对我来说，住在河内很方便。(Duì wǒ lái shuō, zhù zài Hénèi hěn fāngbiàn.) — Đối với tôi, sống ở Hà Nội rất tiện. Trật tự đúng: 对 + người 我 + 来说 → nhận xét 住在河内很方便.",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK4 (hệ 6 cấp cũ); câu và từ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách."
},
{
"id": "p3-s4-w-tro", "stage": 4, "title": "Điền từ: Thuê trọ", "kind": "fill",
"prompt": "Chọn từ đúng điền vào chỗ trống trong các câu về thuê trọ.",
"questions": [
{"q": "房间离学校___。(Fángjiān lí xuéxiào ___. — Phòng không xa trường.)", "o": ["不远", "很远", "很大", "很小"], "a": 0, "why": "不远 là không xa."},
{"q": "每个月一起付___和水电费。(Měi ge yuè yìqǐ fù ___ hé shuǐdiànfèi. — Mỗi tháng cùng trả tiền thuê phòng và tiền nước điện.)", "o": ["房租", "作业", "衣服", "水果"], "a": 0, "why": "房租 là tiền thuê phòng."},
{"q": "住进来以前，和房东签一个___。(Zhù jìnlái yǐqián, hé fángdōng qiān yí ge ___. — Trước khi dọn vào ở, ký một hợp đồng với chủ nhà.)", "o": ["合同", "课文", "作业", "问题"], "a": 0, "why": "合同 là hợp đồng."}
],
"why": "Ba câu đều về thuê trọ: phòng không xa trường (不远), tiền thuê phòng (房租), hợp đồng với chủ nhà (合同).",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK4 (hệ 6 cấp cũ); câu và đáp án tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách."
},
{
"id": "p3-s5-w-yuqi", "stage": 5, "title": "Sắp xếp: Thay vì ở nhà chờ, chi bằng đi chợ xem thử", "kind": "order",
"prompt": "Sắp xếp các từ thành câu đúng: thay vì ở nhà chờ, chi bằng đi chợ xem thử.",
"words": ["与其", "在家等", "不如", "去市场看看"],
"why": "Câu đúng: 与其在家等，不如去市场看看。(Yǔqí zài jiā děng, bùrú qù shìchǎng kànkan.) — Thay vì ở nhà chờ, chi bằng đi chợ xem thử. Trật tự đúng: 与其 + phương án bỏ 在家等 → 不如 + phương án chọn 去市场看看.",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK5 (hệ 6 cấp cũ); câu và từ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách."
},
{
"id": "p3-s5-w-hocline", "stage": 5, "title": "Viết: Ý kiến của bạn về học online", "kind": "free",
"prompt": "Viết một đoạn ngắn 5–6 câu nêu ý kiến của bạn: học online có tốt không, ưu điểm là gì, khuyết điểm là gì, kết luận của bạn là gì.",
"model": "我觉得上网课很方便。在家里就能上课，还可以看很多次。但是，在家里上课容易不认真，还想玩手机。所以，学生要自己安排时间，认真听课。与其抱怨，不如想办法学好。我觉得两种课都有优点和缺点。",
"modelPy": "Wǒ juéde shàng wǎngkè hěn fāngbiàn. Zài jiā lǐ jiù néng shàngkè, hái kěyǐ kàn hěn duō cì. Dànshì, zài jiā lǐ shàngkè róngyì bù rènzhēn, hái xiǎng wán shǒujī. Suǒyǐ, xuésheng yào zìjǐ ānpái shíjiān, rènzhēn tīngkè. Yǔqí bàoyuàn, bùrú xiǎng bànfǎ xué hǎo. Wǒ juéde liǎng zhǒng kè dōu yǒu yōudiǎn hé quēdiǎn.",
"modelVi": "Tôi thấy học online rất tiện. Ở nhà là có thể học, còn có thể xem nhiều lần. Nhưng ở nhà học dễ không nghiêm túc, còn muốn chơi điện thoại. Vì vậy, học sinh phải tự sắp xếp thời gian, nghe giảng nghiêm túc. Thay vì than phiền, chi bằng nghĩ cách học tốt. Tôi thấy hai loại lớp học đều có ưu điểm và khuyết điểm.",
"analysis": "Bài mẫu nêu ý kiến theo thứ tự: mở đầu ý kiến → ưu điểm → khuyết điểm → cách khắc phục (dùng 与其…不如…) → kết luận hai mặt.",
"phrases": ["我觉得…… (Wǒ juéde……) — Tôi thấy……", "在家里就能上课。 (Zài jiā lǐ jiù néng shàngkè.) — Ở nhà là có thể học.", "两种课都有优点和缺点。 (Liǎng zhǒng kè dōu yǒu yōudiǎn hé quēdiǎn.) — Hai loại lớp học đều có ưu điểm và khuyết điểm."],
"why": "Bài mẫu dùng đủ 4 ý trong đề: ý kiến mở đầu → ưu điểm → khuyết điểm → kết luận hai mặt, kèm một câu 与其…不如… để nêu cách khắc phục.",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK5 (hệ 6 cấp cũ); đề và bài mẫu tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Phần này chỉ đối chiếu bài mẫu, chưa có AI chấm tiếng Trung — AI chấm đang chờ nâng cấp, không có điểm, không tính đạt cũng không tính chưa đạt."
},
{
"id": "p3-s6-w-guigen", "stage": 6, "title": "Sắp xếp: Rốt cuộc, thời tiết chúng ta không thể thay đổi", "kind": "order",
"prompt": "Sắp xếp các từ thành câu đúng: rốt cuộc, thời tiết chúng ta không thể thay đổi.",
"words": ["归根到底", "天气", "我们", "不能改变"],
"why": "Câu đúng: 归根到底，天气我们不能改变。(Guī gēn dào dǐ, tiānqì wǒmen bù néng gǎibiàn.) — Rốt cuộc, thời tiết chúng ta không thể thay đổi. Trật tự đúng: 归根到底 mở đầu câu kết luận → chủ đề 天气 → chủ ngữ 我们 → 不能改变.",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK6 (hệ 6 cấp cũ); câu và từ tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Chấm đúng/sai ngay theo đáp án; câu sai vào Sổ lỗi sai để ôn giãn cách."
},
{
"id": "p3-s6-w-thoitiet", "stage": 6, "title": "Viết: Lập luận về thời tiết thay đổi và sức khỏe", "kind": "free",
"prompt": "Viết một đoạn ngắn 5–6 câu lập luận: thời tiết thay đổi ảnh hưởng đời sống ra sao, mùa hè và mùa đông khác nhau thế nào, chúng ta nên làm gì, kết luận “rốt cuộc” của bạn là gì.",
"model": "最近几年，河内的天气变化很大。夏天越来越热，有时候热得让人不想出门。冬天有时候很冷，还下雨，老人和孩子容易感冒。我们要注意保暖，多喝热水，还要多运动。归根到底，天气我们不能改变，但是我们可以改变自己的生活习惯。这样，身体才会更健康。",
"modelPy": "Zuìjìn jǐ nián, Hénèi de tiānqì biànhuà hěn dà. Xiàtiān yuè lái yuè rè, yǒu shíhou rè de ràng rén bù xiǎng chūmén. Dōngtiān yǒu shíhou hěn lěng, hái xià yǔ, lǎorén hé háizi róngyì gǎnmào. Wǒmen yào zhùyì bǎonuǎn, duō hē rè shuǐ, hái yào duō yùndòng. Guī gēn dào dǐ, tiānqì wǒmen bù néng gǎibiàn, dànshì wǒmen kěyǐ gǎibiàn zìjǐ de shēnghuó xíguàn. Zhèyàng, shēntǐ cái huì gèng jiànkāng.",
"modelVi": "Mấy năm gần đây, thời tiết Hà Nội thay đổi rất lớn. Mùa hè ngày càng nóng, có lúc nóng tới mức khiến người ta không muốn ra khỏi nhà. Mùa đông có lúc rất lạnh, còn mưa, người già và trẻ em dễ bị cảm. Chúng ta phải chú ý giữ ấm, uống nhiều nước nóng, còn phải vận động nhiều. Rốt cuộc, thời tiết chúng ta không thể thay đổi, nhưng chúng ta có thể thay đổi thói quen sống của mình. Như vậy, cơ thể mới khỏe hơn.",
"analysis": "Bài mẫu lập luận theo thứ tự: nhận xét chung → mùa hè → mùa đông → nên làm gì → kết luận 归根到底 → hệ quả ở câu cuối.",
"phrases": ["最近几年，河内的天气变化很大。 (Zuìjìn jǐ nián, Hénèi de tiānqì biànhuà hěn dà.) — Mấy năm gần đây, thời tiết Hà Nội thay đổi rất lớn.", "归根到底，天气我们不能改变。 (Guī gēn dào dǐ, tiānqì wǒmen bù néng gǎibiàn.) — Rốt cuộc, thời tiết chúng ta không thể thay đổi.", "这样，身体才会更健康。 (Zhèyàng, shēntǐ cái huì gèng jiànkāng.) — Như vậy, cơ thể mới khỏe hơn."],
"why": "Bài mẫu dùng đủ 4 ý trong đề: ảnh hưởng chung → hè/đông đối chiếu → nên làm gì → kết luận 归根到底, mỗi ý rõ ràng, không lan man.",
"note": "Bài tự soạn theo chủ đề đời sống trình độ HSK6 (hệ 6 cấp cũ); đề và bài mẫu tự viết, không trích nguyên văn giáo trình. Nhãn HSK là mức đặt theo chủ đề/trình độ, không phải xác nhận từng từ nằm trong khung từ vựng HSK 2.0 chính thức. Phần này chỉ đối chiếu bài mẫu, chưa có AI chấm tiếng Trung — AI chấm đang chờ nâng cấp, không có điểm, không tính đạt cũng không tính chưa đạt."
}
]);
})();
