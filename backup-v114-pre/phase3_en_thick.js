// ============================================================
//  phase3_en_thick.js — VÒNG BỔ SUNG PHA 3 (tiếng Anh, chương 5.0–7.5+)
//  Nạp SAU content-new.js. Chỉ append vào cuối các mảng CONTENT
//  (push.apply), không sửa nội dung cũ, không chèn giữa.
//  Nội dung tự soạn 100%, tiếng Việt đơn giản, ví dụ trước — quy tắc sau.
//  Band ghi trong bài là nhãn chương của web (chuẩn nội bộ), không phải
//  điểm thi thật. Không sao chép đề thi thật hay sách có bản quyền.
// ============================================================
(function () {
  if (typeof CONTENT === "undefined") return;

  // ---------------- Band 5.0 — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, [
    {
      topic: "Ăn sáng ở quán nhỏ",
      level: "Band 5.0",
      title: "A Breakfast Stall That Opens Before Sunrise",
      text: "Every morning, long before most shops open, Mrs Hoa opens her small breakfast stall at the corner of the street. She sells hot rice porridge, boiled eggs and warm soy milk. Her stall has only four small tables, but it is always full before seven o'clock.\n\nMost of her customers are people who live nearby. Workers stop for a quick breakfast before they go to work. School children buy warm soy milk on cold mornings. Old people come slowly, sit down and talk to each other while they eat.\n\nMrs Hoa wakes up at four o'clock every morning. She cooks the porridge herself and buys fresh eggs from a farm near her house. She says good food does not need to be expensive. It only needs to be fresh, hot and clean.\n\nThe price is also very low. A bowl of porridge costs less than a bus ticket. Because of this, even students with little money can eat well in the morning. Mrs Hoa sometimes gives a free egg to a child who has no money that day.\n\nPeople like the stall not only for the food, but also for the warm feeling. Mrs Hoa remembers the name of every regular customer. She asks about their family and their work. For many people, her small stall is the best way to start the day.",
      questions: [
        { type: "MC", q: "What does Mrs Hoa sell at her stall?", o: ["Rice porridge, boiled eggs and warm soy milk", "Bread, coffee and cakes", "Noodles, fish and vegetables", "Fruit juice and sandwiches"], options: ["Rice porridge, boiled eggs and warm soy milk", "Bread, coffee and cakes", "Noodles, fish and vegetables", "Fruit juice and sandwiches"], a: 0, why: "Đoạn 1: quán bán cháo nóng, trứng luộc và sữa đậu nành ấm → đáp án đầu tiên đúng." },
        { type: "TFNG", q: "Mrs Hoa buys her eggs from a farm near her house.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 0, why: "Đoạn 3: cô Hoa mua trứng tươi từ một trang trại gần nhà → câu này đúng." },
        { type: "MATCH", q: "Who sometimes gets a free egg from Mrs Hoa?", o: ["A worker in a hurry", "A child who has no money that day", "A school teacher"], options: ["A worker in a hurry", "A child who has no money that day", "A school teacher"], a: 1, why: "Đoạn 4: cô Hoa thỉnh thoảng tặng một quả trứng miễn phí cho một đứa trẻ không có tiền hôm đó." },
        { type: "COMP", q: "Mrs Hoa wakes up at ___ o'clock every morning.", answer: "four|4", why: "Đoạn 3: cô Hoa thức dậy lúc 4 giờ mỗi sáng để nấu cháo." },
        { type: "MC", q: "Why do people like the stall, besides the food?", o: ["Because it is very big", "Because Mrs Hoa remembers her customers and talks to them", "Because it sells food all day", "Because it is near a bus station"], options: ["Because it is very big", "Because Mrs Hoa remembers her customers and talks to them", "Because it sells food all day", "Because it is near a bus station"], a: 1, why: "Đoạn 5: mọi người thích quán không chỉ vì đồ ăn mà còn vì cảm giác ấm áp — cô Hoa nhớ tên từng khách quen và hỏi thăm họ." }
      ],
      translation: "Cô Hoa mở quán ăn sáng nhỏ ở góc phố từ rất sớm, bán cháo nóng, trứng luộc và sữa đậu nành ấm. Khách quen là người dân quanh đó: công nhân, học sinh và người già. Cô dậy từ 4 giờ sáng, tự nấu cháo, mua trứng tươi gần nhà và bán giá rất rẻ. Mọi người thích quán không chỉ vì đồ ăn mà còn vì cô Hoa nhớ tên và hỏi thăm từng khách quen.",
      phrases: [
        { en: "before sunrise", vi: "trước khi mặt trời mọc" },
        { en: "regular customer", vi: "khách quen" },
        { en: "fresh, hot and clean", vi: "tươi, nóng và sạch" },
        { en: "less than a bus ticket", vi: "rẻ hơn một vé xe buýt" },
        { en: "start the day", vi: "bắt đầu ngày mới" }
      ]
    },
    {
      topic: "Ăn tối cùng gia đình",
      level: "Band 5.0",
      title: "Why Many Families Still Eat Dinner Together",
      text: "In many families today, every person has a different plan. Parents work late. Children have evening classes. Teenagers spend hours on their phones. Because of this, eating dinner together is not easy.\n\nHowever, many families still try to keep this habit. They cook a simple meal at home and sit at the same table. The meal does not need to be big or special. Sometimes it is only rice, vegetables and soup. What matters is that everyone is there.\n\nAt the dinner table, people talk about their day. A child tells a funny story from school. A parent talks about a problem at work. Grandparents give advice in a quiet way. These small talks help family members understand each other better.\n\nDoctors and teachers also say family dinners are good for children. Children who eat with their family often feel safer and happier. They also learn how to listen and how to wait for their turn to speak. These are useful skills for life.\n\nOf course, no family is perfect. Sometimes people are tired and do not want to talk. Sometimes the food is late or not very good. But most families agree on one thing: a shared dinner, even a short one, keeps the family close.",
      questions: [
        { type: "MC", q: "Why is eating dinner together not easy for many families today?", o: ["Because food is too expensive", "Because each person has a different plan", "Because families do not like cooking", "Because children do not like rice"], options: ["Because food is too expensive", "Because each person has a different plan", "Because families do not like cooking", "Because children do not like rice"], a: 1, why: "Đoạn 1: mỗi người có một lịch trình khác nhau — bố mẹ làm muộn, trẻ học tối, thanh thiếu niên dùng điện thoại — nên ăn tối cùng nhau không dễ." },
        { type: "TFNG", q: "A family dinner must be a big and special meal.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 2: bữa ăn không cần to hay đặc biệt, đôi khi chỉ là cơm, rau và canh → câu phát biểu sai." },
        { type: "MATCH", q: "Who gives advice in a quiet way at the dinner table?", o: ["Children", "Grandparents", "Teachers"], options: ["Children", "Grandparents", "Teachers"], a: 1, why: "Đoạn 3: ông bà đưa ra lời khuyên một cách nhẹ nhàng trong bữa tối." },
        { type: "COMP", q: "Children who eat with their family often feel safer and ___.", answer: "happier", why: "Đoạn 4: trẻ ăn cùng gia đình thường cảm thấy an toàn hơn và vui vẻ hơn." },
        { type: "MC", q: "What is the main idea of the last paragraph?", o: ["Family dinners are always perfect", "A short shared dinner still keeps the family close", "Families should eat out more often", "Children should cook dinner alone"], options: ["Family dinners are always perfect", "A short shared dinner still keeps the family close", "Families should eat out more often", "Children should cook dinner alone"], a: 1, why: "Đoạn 5: không gia đình nào hoàn hảo, nhưng một bữa tối chung dù ngắn vẫn giữ gia đình gắn bó." }
      ],
      translation: "Ngày nay mỗi người trong gia đình có một lịch trình khác nhau nên ăn tối cùng nhau không dễ. Tuy vậy nhiều gia đình vẫn giữ thói quen nấu một bữa đơn giản và ngồi cùng bàn. Trong bữa tối, mọi người kể chuyện trong ngày và hiểu nhau hơn. Trẻ ăn cùng gia đình thường cảm thấy an toàn, vui vẻ và học cách lắng nghe. Dù không hoàn hảo, một bữa tối chung dù ngắn vẫn giữ gia đình gắn bó.",
      phrases: [
        { en: "eat dinner together", vi: "ăn tối cùng nhau" },
        { en: "what matters is", vi: "điều quan trọng là" },
        { en: "take turns to speak", vi: "lần lượt nói" },
        { en: "understand each other better", vi: "hiểu nhau hơn" },
        { en: "keep the family close", vi: "giữ gia đình gắn bó" }
      ]
    },
    {
      topic: "Tài xế xe buýt thân thiện",
      level: "Band 5.0",
      title: "The Bus Driver Who Knows Everyone's Name",
      text: "Mr Tuan drives bus number 12 through a small town every day. The bus goes from the market to the hospital, and it stops at the school on the way. Many people take his bus in the morning and in the evening.\n\nMr Tuan is different from other drivers. He says good morning to every passenger. He waits a little longer for an old woman who walks slowly. He helps a mother with a baby to find a safe seat. He never shouts, even when the road is busy.\n\nAfter many years, Mr Tuan knows the names of most regular passengers. He knows that Lan goes to school at seven o'clock. He knows that Mrs Binh goes to the market on Tuesdays. He knows that Mr Hung works at the hospital and finishes work at six.\n\nOne rainy morning, the bus was late. The passengers were worried because they might be late for work and school. Mr Tuan said sorry in a calm voice and drove carefully on the wet road. Nobody was angry, because they knew he always tried his best.\n\nPeople in the town say Mr Tuan is more than a driver. He is a friendly face at the start and the end of the day. His small acts of kindness make a normal bus ride feel warm and safe.",
      questions: [
        { type: "MC", q: "Which bus does Mr Tuan drive?", o: ["Bus number 21", "Bus number 12", "Bus number 2", "Bus number 10"], options: ["Bus number 21", "Bus number 12", "Bus number 2", "Bus number 10"], a: 1, why: "Đoạn 1: ông Tuấn lái xe buýt số 12 chạy từ chợ tới bệnh viện, có dừng ở trường học." },
        { type: "TFNG", q: "Mr Tuan shouts at passengers when the road is busy.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 2: ông không bao giờ quát, ngay cả khi đường đông → câu phát biểu sai." },
        { type: "MATCH", q: "Who goes to the market on Tuesdays?", o: ["Lan", "Mrs Binh", "Mr Hung"], options: ["Lan", "Mrs Binh", "Mr Hung"], a: 1, why: "Đoạn 3: ông Tuấn biết bà Bình đi chợ vào thứ Ba." },
        { type: "COMP", q: "Mr Hung works at the ___ and finishes work at six.", answer: "hospital", why: "Đoạn 3: ông Hùng làm việc ở bệnh viện và tan làm lúc 6 giờ." },
        { type: "MC", q: "Why was nobody angry when the bus was late on a rainy morning?", o: ["Because the bus was free that day", "Because they knew Mr Tuan always tried his best", "Because it was a holiday", "Because the passengers did not need to go to work"], options: ["Because the bus was free that day", "Because they knew Mr Tuan always tried his best", "Because it was a holiday", "Because the passengers did not need to go to work"], a: 1, why: "Đoạn 4: không ai giận vì họ biết ông Tuấn luôn cố gắng hết sức và đã xin lỗi bằng giọng bình tĩnh." }
      ],
      translation: "Ông Tuấn lái xe buýt số 12 từ chợ tới bệnh viện, có dừng ở trường học. Khác với các tài xế khác, ông chào buổi sáng từng hành khách, chờ người già đi chậm và giúp bà mẹ bế con tìm ghế an toàn. Sau nhiều năm, ông nhớ tên hầu hết khách quen và biết lịch trình của họ. Một sáng mưa xe tới muộn nhưng không ai giận vì họ biết ông luôn cố gắng hết sức. Người dân coi ông không chỉ là tài xế mà còn là gương mặt thân thiện đầu và cuối ngày.",
      phrases: [
        { en: "regular passenger", vi: "hành khách quen" },
        { en: "wait a little longer", vi: "chờ lâu hơn một chút" },
        { en: "try one's best", vi: "cố gắng hết sức" },
        { en: "a friendly face", vi: "một gương mặt thân thiện" },
        { en: "acts of kindness", vi: "hành động tử tế" }
      ]
    }
  ]);

  // ---------------- Band 5.0 — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, [
    {
      wtype: "Biểu đồ cột",
      type: "Task 1",
      band: "Band 5.0",
      title: "Biểu đồ cột: thời gian học sinh dùng điện thoại mỗi ngày",
      prompt: "The chart below shows how many hours per day students in three age groups use their phones. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      dataDesc: "Dữ kiện của biểu đồ (cột): Nhóm 12-14 tuổi: 2 giờ mỗi ngày. Nhóm 15-17 tuổi: 4 giờ mỗi ngày. Nhóm 18-20 tuổi: 3 giờ mỗi ngày. Nhóm 15-17 tuổi dùng điện thoại nhiều nhất, gấp đôi nhóm 12-14 tuổi.",
      model: "The bar chart shows how many hours per day students in three age groups use their phones.\n\nOverall, students aged 15 to 17 use their phones the most, while the youngest students use theirs the least. The time is different in each group, but all three groups use a phone for at least two hours a day.\n\nStudents aged 12 to 14 use their phones for 2 hours a day. This is the lowest figure. In contrast, students aged 15 to 17 use their phones for 4 hours a day, which is double the figure for the youngest group.\n\nThe oldest group, aged 18 to 20, uses a phone for 3 hours a day. This is one hour less than the 15-17 group, but one hour more than the 12-14 group. In short, phone use rises from the youngest group to the middle group, and then falls a little in the oldest group.",
      analysis: "Cấu trúc 4 đoạn đơn giản cho Band 5.0: (1) Paraphrase đề bài. (2) Overview: nêu nhóm cao nhất và nhóm thấp nhất, không chi tiết. (3) So sánh nhóm trẻ nhất và nhóm giữa. (4) Nói về nhóm lớn nhất và chốt xu hướng chung. Điểm ngôn ngữ đáng học: the most / the least để nói cao nhất và thấp nhất; double the figure để nói gấp đôi; in contrast để đối chiếu hai nhóm.",
      phrases: [
        { en: "use their phones the most", vi: "dùng điện thoại nhiều nhất" },
        { en: "the lowest figure", vi: "con số thấp nhất" },
        { en: "double the figure", vi: "gấp đôi con số" },
        { en: "one hour less than", vi: "ít hơn một giờ so với" },
        { en: "in short", vi: "tóm lại" }
      ]
    },
    {
      wtype: "Ý kiến",
      type: "Task 2",
      band: "Band 5.0",
      title: "Ý kiến: trẻ em nên giúp việc nhà",
      prompt: "Some people think that children should help with housework from a young age. Others think children should only focus on studying. Discuss both views and give your own opinion. (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: hai quan điểm trái ngược về việc trẻ em làm việc nhà. Dàn ý: mở bài nêu hai quan điểm; thân bài 1: lợi ích của việc giúp việc nhà (kỹ năng sống, trách nhiệm); thân bài 2: lý do chỉ nên tập trung học (thời gian, áp lực); kết bài: quan điểm của người viết — giúp việc nhà nhẹ nhàng cùng với học tập.",
      model: "Some people believe children should help with housework from a young age, while others think children should only study. In my opinion, children should do a little housework, but studying should still come first.\n\nOn the one hand, helping with housework teaches children useful life skills. When children wash dishes or clean their room, they learn to be tidy and responsible. They also understand that their parents work hard at home. These skills will help them a lot when they live alone in the future.\n\nOn the other hand, studying is the main job of a child. School lessons take a lot of time, and children also need time to rest and play. If children spend too many hours on housework, they may feel tired and have no time for homework.\n\nIn conclusion, I think a balance is best. Children can help with small jobs, such as washing dishes or tidying their room, for 20 or 30 minutes a day. This way, they learn responsibility without losing time for study.",
      analysis: "Cấu trúc 4 đoạn cho Band 5.0: (1) Mở bài nêu hai quan điểm và quan điểm của người viết. (2) Thân bài 1: lợi ích của việc nhà. (3) Thân bài 2: lý do chỉ nên học. (4) Kết bài: cân bằng — việc nhà nhẹ nhàng mỗi ngày. Điểm ngôn ngữ đáng học: On the one hand / On the other hand để trình bày hai chiều; a balance is best để đưa ra giải pháp dung hòa; such as để đưa ví dụ cụ thể.",
      phrases: [
        { en: "from a young age", vi: "từ khi còn nhỏ" },
        { en: "on the one hand", vi: "một mặt" },
        { en: "on the other hand", vi: "mặt khác" },
        { en: "a balance is best", vi: "cân bằng là tốt nhất" },
        { en: "such as", vi: "chẳng hạn như" }
      ]
    },
    {
      wtype: "Ưu và nhược điểm",
      type: "Task 2",
      band: "Band 5.0",
      title: "Ưu và nhược điểm: học nhóm hay học một mình",
      prompt: "Some students prefer to study in groups, while others prefer to study alone. What are the advantages and disadvantages of studying in a group? (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: học nhóm so với học một mình. Dàn ý: mở bài nêu vấn đề; thân bài 1: ưu điểm của học nhóm (giải thích cho nhau, động lực); thân bài 2: nhược điểm (dễ mất tập trung, tốc độ khác nhau); kết bài: chọn cách phù hợp với từng môn học và từng người.",
      model: "Many students study in groups, but others like to study alone. Studying in a group has both advantages and disadvantages, and students should choose the way that suits them best.\n\nOne advantage of group study is that students can help each other. When one student does not understand a lesson, another student can explain it in a simple way. Group study also gives students more motivation, because they do not want to be late or unprepared when their friends are waiting.\n\nHowever, group study also has disadvantages. First, it is easy to lose focus. Friends may start to talk about films or games instead of lessons. Second, students learn at different speeds. A fast student may feel bored, while a slow student may feel stressed.\n\nIn conclusion, group study is good for discussing ideas and checking understanding, but it is not good for every subject. For subjects that need quiet thinking, such as writing, studying alone may be better. The best choice depends on the student and the subject.",
      analysis: "Cấu trúc 4 đoạn cho Band 5.0: (1) Mở bài nêu chủ đề và ý chung. (2) Thân bài 1: hai ưu điểm của học nhóm. (3) Thân bài 2: hai nhược điểm, dùng First / Second để liệt kê. (4) Kết bài: chọn cách phù hợp với môn học và người học. Điểm ngôn ngữ đáng học: both advantages and disadvantages để mở bài dạng ưu-nhược; lose focus để nói mất tập trung; depends on để nói tùy thuộc vào.",
      phrases: [
        { en: "both advantages and disadvantages", vi: "cả ưu điểm và nhược điểm" },
        { en: "lose focus", vi: "mất tập trung" },
        { en: "at different speeds", vi: "với tốc độ khác nhau" },
        { en: "depends on", vi: "tùy thuộc vào" },
        { en: "suits them best", vi: "phù hợp với họ nhất" }
      ]
    }
  ]);

  // ---------------- Band 5.0 — Nhập vai (3) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, [
    {
      title: "Returning a Faulty Phone Charger - Đổi cục sạc điện thoại bị lỗi",
      setting: "Bạn mua một cục sạc điện thoại hôm qua nhưng nó không hoạt động. Bạn mang nó tới cửa hàng, giải thích vấn đề và xin đổi sang cục sạc khác một cách lịch sự.",
      partner: "Nhân viên cửa hàng",
      goal: "Giải thích rõ vấn đề, xin đổi hàng và kiểm tra cục sạc mới trước khi về.",
      band: "Band 5.0",
      chunks: ["I bought this charger yesterday", "It does not work", "Can I change it, please", "Can I try the new one here", "Thank you very much"],
      turns: [
        { from: "partner", text: "Good morning. How can I help you?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi sáng. Hôm qua tôi đã mua cục sạc này ở đây, nhưng nó không hoạt động.", expect: "Good morning. I bought this charger yesterday, but it does not work.", keywords: ["bought", "charger", "yesterday", "work"], hint: "Good morning. I bought...", tip: "Câu but nối hai ý trái ngược: đã mua nhưng không dùng được. Nhấn vào yesterday và does not work." , chunks: ["I bought this charger yesterday", "It does not work"] },
        { from: "partner", text: "I am sorry about that. Do you still have the receipt?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, đây là hóa đơn. Tôi có thể đổi sang cục sạc khác được không ạ?", expect: "Yes, here is the receipt. Can I change it, please?", keywords: ["receipt", "change"], hint: "Yes, here is...", tip: "Câu hỏi Can I... lên giọng nhẹ ở cuối để nghe lịch sự. Receipt đọc là /rɪˈsiːt/, âm t cuối không bật mạnh.", chunks: ["Can I change it, please"] },
        { from: "partner", text: "Of course. Here is a new charger. Would you like to try it here?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, làm ơn. Tôi muốn thử cục sạc mới ở đây. Cảm ơn bạn rất nhiều.", expect: "Yes, please. Can I try the new one here? Thank you very much.", keywords: ["try", "new", "thank"], hint: "Yes, please. Can I try...", tip: "Thử hàng tại chỗ là thói quen tốt: nói rõ try the new one here trước khi rời cửa hàng.", chunks: ["Can I try the new one here", "Thank you very much"] }
      ]
    },
    {
      title: "Ordering Lunch at a Small Restaurant - Gọi món trưa ở quán ăn nhỏ",
      setting: "Bạn vào một quán ăn nhỏ với một người bạn. Bạn gọi hai món, hỏi về món cay và xin thêm nước, rồi thanh toán lịch sự.",
      partner: "Nhân viên phục vụ",
      goal: "Gọi món rõ ràng, hỏi về độ cay và thanh toán lịch sự.",
      band: "Band 5.0",
      chunks: ["We would like two bowls of noodles", "Is this dish spicy", "Can we have more water, please", "Can I have the bill, please", "Thank you very much"],
      turns: [
        { from: "partner", text: "Good afternoon. What would you like to order?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi chiều. Chúng tôi muốn hai bát phở, làm ơn.", expect: "Good afternoon. We would like two bowls of noodles, please.", keywords: ["would", "like", "bowls", "noodles"], hint: "Good afternoon. We would like...", tip: "Would like lịch sự hơn want khi gọi món. Nhấn vào two để nhân viên nghe rõ số lượng.", chunks: ["We would like two bowls of noodles"] },
        { from: "partner", text: "Would you like the spicy soup or the normal soup?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Món này có cay không ạ? Bạn tôi không ăn được cay.", expect: "Is this dish spicy? My friend cannot eat spicy food.", keywords: ["dish", "spicy", "friend"], hint: "Is this dish...", tip: "Hỏi Is this dish spicy trước khi gọi giúp bạn tránh món cay. Spicy đọc rõ âm s đầu và âm i ngắn.", chunks: ["Is this dish spicy"] },
        { from: "partner", text: "This one is not spicy. Here is your food. Enjoy your meal!" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Chúng tôi có thể xin thêm nước được không? Và cho tôi xin hóa đơn, làm ơn.", expect: "Thank you. Can we have more water, please? And can I have the bill, please?", keywords: ["water", "bill"], hint: "Thank you. Can we have...", tip: "Hai yêu cầu nối bằng And: xin thêm nước rồi xin hóa đơn. Bill là hóa đơn ở nhà hàng.", chunks: ["Can we have more water, please", "Can I have the bill, please", "Thank you very much"] }
      ]
    },
    {
      title: "Asking a Neighbour to Look After a Cat - Nhờ hàng xóm trông mèo",
      setting: "Bạn sắp đi thăm gia đình ở quê hai ngày. Bạn sang nhà hàng xóm, nhờ họ cho mèo ăn và tưới cây, rồi cảm ơn và hẹn ngày về.",
      partner: "Hàng xóm",
      goal: "Nhờ giúp đỡ rõ ràng, nói rõ ngày đi và ngày về, và cảm ơn chân thành.",
      band: "Band 5.0",
      chunks: ["I am going to visit my family", "Could you feed my cat, please", "I will come back on Sunday", "Here is the key", "Thank you so much"],
      turns: [
        { from: "partner", text: "Hello! Nice to see you. What is new?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn. Tôi sắp về quê thăm gia đình hai ngày. Bạn có thể giúp tôi một việc được không?", expect: "Hello. I am going to visit my family for two days. Could you help me with something?", keywords: ["visit", "family", "help"], hint: "Hello. I am going to...", tip: "Mở đầu bằng kế hoạch rồi mới nhờ giúp: người nghe hiểu bối cảnh trước khi nghe yêu cầu.", chunks: ["I am going to visit my family"] },
        { from: "partner", text: "Of course. What do you need?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Bạn có thể cho mèo của tôi ăn và tưới cây giúp tôi được không? Tôi sẽ về vào Chủ nhật.", expect: "Could you feed my cat and water the plants, please? I will come back on Sunday.", keywords: ["feed", "cat", "plants", "sunday"], hint: "Could you feed...", tip: "Could you lịch sự hơn Can you khi nhờ hàng xóm. Nói rõ ngày về (Sunday) để họ biết giúp trong bao lâu.", chunks: ["Could you feed my cat, please", "I will come back on Sunday"] },
        { from: "partner", text: "No problem. I am happy to help." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Đây là chìa khóa nhà tôi. Cảm ơn bạn rất nhiều.", expect: "Here is the key to my house. Thank you so much.", keywords: ["key", "thank"], hint: "Here is the key...", tip: "Giao chìa khóa thì nói rõ key to my house để tránh nhầm. Cảm ơn bằng Thank you so much nghe chân thành hơn Thank you đơn thuần.", chunks: ["Here is the key", "Thank you so much"] }
      ]
    }
  ]);

  // ---------------- Band 5.0 — Nghe dài (3) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, [
    {
      section: "Section 1",
      band: "Band 5.0",
      topic: "Đăng ký thẻ thư viện khu phố",
      text: "A: Good morning. I would like to join the library, please. B: Good morning. Welcome to Green Street Library. Can I have your name, please? A: My name is Lan Anh, and I live at 45 Green Street. B: Thank you, Lan Anh. The library is open from 8 o'clock in the morning to 8 o'clock in the evening, from Monday to Saturday. A: Is it open on Sunday? B: No, it is closed on Sunday. With a library card, you can borrow three books for two weeks. A: That is good. How much is the card? B: The card is free for students, and it costs 50000 dong a year for other people. A: I am a student, so my card is free. B: Yes. Please bring your student card and a photo next time. You can collect your library card on Friday. A: Thank you very much. B: You are welcome. Enjoy reading!",
      questions: [
        { type: "MC", q: "Where does Lan Anh live?", o: ["At 45 Green Street", "At 54 Green Street", "At 45 Park Street", "At 15 Green Street"], a: 0, why: "Lan Anh nói cô ấy sống ở số 45 đường Green khi đăng ký thẻ thư viện." },
        { type: "MC", q: "When is the library closed?", o: ["On Monday", "On Saturday", "On Sunday", "On Friday"], a: 2, why: "Thư viện đóng cửa vào Chủ nhật vì nhân viên nói rõ thư viện đóng cửa ngày Chủ nhật." },
        { type: "MATCH", q: "How many books can a member borrow at one time?", o: ["Two books", "Three books", "Five books"], a: 1, why: "Với thẻ thư viện, bạn có thể mượn ba cuốn sách trong hai tuần." },
        { type: "COMP", q: "You can collect your library card on ___.", answer: "Friday", why: "Nhân viên dặn Lan Anh có thể lấy thẻ thư viện vào thứ Sáu." },
        { type: "TF", q: "Lan Anh must pay 50000 dong for her card.", o: ["True", "False"], a: 1, why: "Câu này sai vì thẻ miễn phí cho học sinh, và Lan Anh là học sinh nên thẻ của cô ấy miễn phí." }
      ]
    },
    {
      section: "Section 1",
      band: "Band 5.0",
      topic: "Hỏi về lớp học bơi cho trẻ em",
      text: "A: Good afternoon. I would like some information about swimming classes for children, please. B: Good afternoon. We have classes for children from 6 to 12 years old. The classes are on Saturday and Sunday mornings. A: What time do they start? B: The Saturday class starts at 8 o'clock, and the Sunday class starts at 9 o'clock. Each class lasts one hour. A: How many children are in one class? B: There are ten children in one class, and two teachers help them in the water. A: That sounds safe. How much is one month? B: One month costs 400000 dong, and this includes a swimming cap and goggles. A: My daughter is 8 years old. Can she join the Saturday class? B: Yes, of course. Please bring her to the pool at 7:45 on Saturday, and do not forget a towel and a bottle of water. A: Thank you very much.",
      questions: [
        { type: "MC", q: "Who are the swimming classes for?", o: ["Adults only", "Children from 6 to 12 years old", "Children under 5 years old", "Teenagers only"], a: 1, why: "Lớp học bơi dành cho trẻ từ 6 đến 12 tuổi vì nhân viên nói rõ độ tuổi này." },
        { type: "MC", q: "What time does the Sunday class start?", o: ["At 7:45", "At 8 o'clock", "At 9 o'clock", "At 10 o'clock"], a: 2, why: "Lớp Chủ nhật bắt đầu lúc 9 giờ, trong khi lớp thứ Bảy bắt đầu lúc 8 giờ." },
        { type: "MATCH", q: "How many teachers help the children in the water?", o: ["One teacher", "Two teachers", "Three teachers"], a: 1, why: "Có hai giáo viên giúp các em trong nước, cùng với 10 em trong một lớp." },
        { type: "COMP", q: "One month costs ___ dong.", answer: "400000", why: "Học phí một tháng là 400000 đồng, đã gồm mũ bơi và kính bơi." },
        { type: "TF", q: "The daughter must bring a towel and a bottle of water.", o: ["True", "False"], a: 0, why: "Câu này đúng vì nhân viên dặn mang theo khăn tắm và một chai nước khi tới hồ bơi." }
      ]
    },
    {
      section: "Section 2",
      band: "Band 5.0",
      topic: "Hướng dẫn tham quan nhà văn hóa khu phố",
      text: "Welcome to our community house. This is a place where people in our neighbourhood meet, learn and have fun together. The community house is open every day from 8 o'clock in the morning to 9 o'clock in the evening. On the ground floor, there is a large room for meetings and parties. On the first floor, there are three classrooms. In the morning, children come here for drawing and singing classes. In the afternoon, old people come here to play chess and read newspapers. In the evening, there are English classes and dance classes for adults. Every month, we also have a free health check for old people in the neighbourhood. If you want to join a class, please write your name on the list at the front desk. Our staff are happy to help you. Thank you, and welcome to our community house!",
      questions: [
        { type: "MC", q: "What is the community house for?", o: ["Only for meetings", "Only for children", "For people to meet, learn and have fun together", "Only for English classes"], a: 2, why: "Nhà văn hóa là nơi người dân gặp gỡ, học tập và vui chơi cùng nhau, như lời giới thiệu mở đầu." },
        { type: "MC", q: "What do old people do in the afternoon?", o: ["Learn English", "Play chess and read newspapers", "Dance", "Draw pictures"], a: 1, why: "Buổi chiều người già tới đây chơi cờ và đọc báo, theo phần giới thiệu tầng một." },
        { type: "MATCH", q: "Where should people write their name to join a class?", o: ["On the classroom door", "At the front desk", "In the large room"], a: 1, why: "Người muốn tham gia lớp học phải ghi tên vào danh sách ở quầy lễ tân." },
        { type: "COMP", q: "The community house is open from 8 o'clock in the morning to ___ o'clock in the evening.", answer: "9", why: "Nhà văn hóa mở cửa từ 8 giờ sáng đến 9 giờ tối mỗi ngày." },
        { type: "TF", q: "There is a free health check for old people every month.", o: ["True", "False"], a: 0, why: "Câu này đúng vì mỗi tháng nhà văn hóa có một buổi kiểm tra sức khỏe miễn phí cho người già trong khu phố." }
      ]
    }
  ]);

  // ---------------- Band 5.0 — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, [
    {
      partNum: 1,
      topicStd: "Đời sống hằng ngày",
      part: "Part 1",
      topic: "Weekends - Cuối tuần",
      band: "Band 5.0",
      lines: [
        { who: "Examiner", en: "What do you usually do at the weekend?", vi: "Cuối tuần bạn thường làm gì?" },
        { who: "Candidate", en: "At the weekend, I usually visit my grandparents and help my mother cook lunch. In the afternoon, I meet my friends and we play football in the park.", vi: "Cuối tuần tôi thường thăm ông bà và giúp mẹ nấu bữa trưa. Buổi chiều tôi gặp bạn bè và chúng tôi chơi bóng đá trong công viên." },
        { who: "Examiner", en: "Do you prefer to stay at home or go out at the weekend?", vi: "Cuối tuần bạn thích ở nhà hay ra ngoài hơn?" },
        { who: "Candidate", en: "I prefer to go out, because I can meet my friends and enjoy fresh air. But on rainy days, I like to stay at home and read books.", vi: "Tôi thích ra ngoài hơn vì tôi có thể gặp bạn bè và hít thở không khí trong lành. Nhưng vào ngày mưa, tôi thích ở nhà và đọc sách." },
        { who: "Examiner", en: "What did you do last weekend?", vi: "Cuối tuần trước bạn đã làm gì?" },
        { who: "Candidate", en: "Last weekend, I went to the market with my mother in the morning. Then we cooked a big lunch for the whole family.", vi: "Cuối tuần trước tôi đã đi chợ với mẹ vào buổi sáng. Sau đó chúng tôi nấu một bữa trưa thịnh soạn cho cả gia đình." }
      ],
      quiz: [
        { q: "Cụm 'fresh air' trong bài có nghĩa là gì?", o: ["không khí trong lành", "thức ăn tươi", "nước sạch"], a: 0, why: "Fresh air nghĩa là không khí trong lành — Candidate nói đi ra ngoài để enjoy fresh air." },
        { q: "Câu nào dùng thì quá khứ đơn để kể cuối tuần trước?", o: ["I usually visit my grandparents", "Last weekend, I went to the market", "I prefer to go out"], a: 1, why: "Went là dạng quá khứ của go, dùng để kể việc đã làm cuối tuần trước." },
        { q: "Khi trời mưa, Candidate thích làm gì?", o: ["Chơi bóng đá", "Ở nhà và đọc sách", "Đi thăm ông bà"], a: 1, why: "Candidate nói: on rainy days, I like to stay at home and read books." }
      ]
    },
    {
      partNum: 2,
      topicStd: "Thức ăn và sức khỏe",
      part: "Part 2",
      topic: "Describe a meal you cooked yourself - Mô tả một bữa ăn bạn tự nấu",
      band: "Band 5.0",
      lines: [
        { who: "Cue card", en: "Describe a meal you cooked yourself. You should say: what the meal was, when you cooked it, who you cooked it for, and explain how you felt about it.", vi: "Hãy mô tả một bữa ăn bạn tự nấu. Bạn nên nói: bữa ăn đó là gì, bạn nấu khi nào, bạn nấu cho ai, và giải thích bạn cảm thấy thế nào về nó." },
        { who: "Candidate", en: "I would like to talk about a simple lunch I cooked for my family last Sunday.", vi: "Tôi muốn nói về một bữa trưa đơn giản tôi đã nấu cho gia đình vào Chủ nhật tuần trước." },
        { who: "Candidate", en: "I cooked fried rice with eggs and vegetables, and a clear vegetable soup.", vi: "Tôi đã nấu cơm rang với trứng và rau, cùng một bát canh rau thanh mát." },
        { who: "Candidate", en: "I started at ten o'clock in the morning. First, I washed the vegetables and cut them into small pieces. Then I fried the rice with eggs.", vi: "Tôi bắt đầu lúc mười giờ sáng. Đầu tiên tôi rửa rau và cắt chúng thành miếng nhỏ. Sau đó tôi rang cơm với trứng." },
        { who: "Candidate", en: "My parents were very happy, and they said the food was tasty. I felt proud because it was the first time I cooked a whole meal alone.", vi: "Bố mẹ tôi rất vui và nói đồ ăn ngon. Tôi cảm thấy tự hào vì đó là lần đầu tiên tôi tự nấu cả một bữa ăn." }
      ],
      quiz: [
        { q: "Candidate đã nấu món gì?", o: ["Phở gà", "Cơm rang với trứng và rau, cùng canh rau", "Bánh mì kẹp"], a: 1, why: "Candidate nói: I cooked fried rice with eggs and vegetables, and a clear vegetable soup." },
        { q: "Từ 'proud' trong bài gần nghĩa với từ nào?", o: ["tự hào", "mệt mỏi", "buồn"], a: 0, why: "Proud nghĩa là tự hào — Candidate cảm thấy tự hào vì lần đầu tự nấu cả bữa ăn." },
        { q: "Cấu trúc mở bài Part 2 nào được dùng?", o: ["'In my opinion...'", "'I would like to talk about...'", "'First of all...'"], a: 1, why: "Câu đầu: 'I would like to talk about a simple lunch...' là cách mở bài Part 2 đơn giản." }
      ]
    },
    {
      partNum: 3,
      topicStd: "Gia đình và xã hội",
      part: "Part 3",
      topic: "Family Time - Thời gian gia đình",
      band: "Band 5.0",
      lines: [
        { who: "Examiner", en: "Do families in your country spend a lot of time together?", vi: "Các gia đình ở nước bạn có dành nhiều thời gian bên nhau không?" },
        { who: "Candidate", en: "I think many families try to spend time together, especially at dinner and at the weekend. But some parents work very late, so they have little time for their children.", vi: "Tôi nghĩ nhiều gia đình cố gắng dành thời gian bên nhau, nhất là vào bữa tối và cuối tuần. Nhưng một số bố mẹ làm việc rất muộn nên họ có ít thời gian cho con cái." },
        { who: "Examiner", en: "Why is it important for families to eat together?", vi: "Vì sao gia đình ăn cùng nhau lại quan trọng?" },
        { who: "Candidate", en: "When families eat together, they can talk about their day and understand each other better. Children also learn good manners, like waiting for their turn to speak.", vi: "Khi gia đình ăn cùng nhau, họ có thể kể về ngày của mình và hiểu nhau hơn. Trẻ em cũng học phép lịch sự, như chờ đến lượt mình nói." },
        { who: "Examiner", en: "How has family life changed in recent years?", vi: "Đời sống gia đình đã thay đổi như thế nào trong những năm gần đây?" },
        { who: "Candidate", en: "In the past, many families lived together with grandparents. Now, more young families live in small flats in cities, so they see their grandparents less often.", vi: "Trước đây nhiều gia đình sống chung với ông bà. Bây giờ nhiều gia đình trẻ sống trong căn hộ nhỏ ở thành phố nên họ gặp ông bà ít thường xuyên hơn." }
      ],
      quiz: [
        { q: "Theo Candidate, vì sao một số bố mẹ có ít thời gian cho con?", o: ["Vì họ làm việc rất muộn", "Vì họ không thích con cái", "Vì họ sống ở nông thôn"], a: 0, why: "Candidate nói: some parents work very late, so they have little time for their children." },
        { q: "Trẻ học được gì khi ăn cùng gia đình, theo bài?", o: ["Học nấu ăn ngon", "Học phép lịch sự như chờ đến lượt nói", "Học ngoại ngữ"], a: 1, why: "Candidate nói trẻ học good manners, like waiting for their turn to speak." },
        { q: "Cụm 'less often' có nghĩa là gì?", o: ["thường xuyên hơn", "ít thường xuyên hơn", "không bao giờ"], a: 1, why: "Less often nghĩa là ít thường xuyên hơn — các gia đình trẻ gặp ông bà less often." }
      ]
    }
  ]);

  // ---------------- Band 5.0 — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, [
    {
      fam: "Thì và thể của động từ",
      hook: "Muốn kể chuyện đã xảy ra hôm qua, chỉ cần đổi động từ sang dạng quá khứ: went, watched, cooked.",
      level: "Band 5.0",
      name: "Thì quá khứ đơn với yesterday và last week",
      explain: "Nhìn hai câu này trước nhé: I watched a film yesterday. (Hôm qua tôi đã xem một bộ phim.) She cooked lunch last Sunday. (Chủ nhật tuần trước cô ấy đã nấu bữa trưa.) Sau ví dụ là quy tắc: kể việc đã xong trong quá khứ thì dùng quá khứ đơn. Động từ có quy tắc thêm -ed (watched, cooked), động từ bất quy tắc đổi hẳn dạng (go thành went, see thành saw). Dấu hiệu thường gặp: yesterday, last week, last Sunday, ago.",
      examples: ["I watched a film yesterday.", "She cooked lunch last Sunday.", "We went to the market last week."],
      tip: "Hãy tưởng tượng yesterday và last week như hai tấm vé quay ngược thời gian — thấy chúng là biết câu phải ở quá khứ.",
      model: "A: What did you do last weekend? B: I went to the market with my mother. We bought vegetables and cooked a big lunch.",
      modelVi: "A: Cuối tuần trước bạn đã làm gì? B: Tôi đã đi chợ với mẹ. Chúng tôi mua rau và nấu một bữa trưa thịnh soạn.",
      quiz: [
        { q: "I ___ a film yesterday.", o: ["watch", "watched", "watching"], a: 1, why: "Yesterday là dấu hiệu quá khứ đơn: watched." },
        { q: "She ___ lunch last Sunday.", o: ["cooks", "cook", "cooked"], a: 2, why: "Last Sunday là quá khứ đơn: cooked." },
        { q: "We ___ to the market last week.", o: ["go", "went", "going"], a: 1, why: "Go là động từ bất quy tắc, quá khứ là went." },
        { q: "He ___ his friend yesterday.", o: ["saw", "see", "sees"], a: 0, why: "See đổi thành saw ở quá khứ đơn." },
        { q: "They ___ football two days ago.", o: ["play", "played", "playing"], a: 1, why: "Ago là dấu hiệu quá khứ đơn: played." },
        { q: "Chọn câu đúng:", o: ["I watched TV last night.", "I watch TV last night.", "I watching TV last night."], a: 0, why: "Last night là quá khứ nên dùng watched." },
        { q: "Câu nào sai?", o: ["She went home yesterday.", "She goed home yesterday.", "She cooked dinner yesterday."], a: 1, why: "Goed là sai — quá khứ của go là went, không thêm -ed." },
        { q: "I ___ my homework last evening.", o: ["do", "did", "doing"], a: 1, why: "Do đổi thành did ở quá khứ đơn." }
      ]
    },
    {
      fam: "Câu hỏi và câu trả lời",
      hook: "Muốn hỏi ai đó, chỉ cần đặt do, does hoặc did lên đầu câu: Do you like...? Did you go...?",
      level: "Band 5.0",
      name: "Câu hỏi Yes/No và Wh- với do, does, did",
      explain: "Nhìn hai câu này trước nhé: Do you like football? (Bạn có thích bóng đá không?) Where did you go last weekend? (Cuối tuần trước bạn đã đi đâu?) Sau ví dụ là quy tắc: hỏi ở hiện tại thì dùng Do với I/you/we/they và Does với he/she/it; hỏi ở quá khứ thì dùng Did cho mọi chủ ngữ, và động từ chính trở về dạng gốc (go, không phải went). Câu hỏi Wh- thì đặt từ hỏi (where, when, what, who) lên trước do/does/did.",
      examples: ["Do you like football?", "Does she work on Sunday?", "Where did you go last weekend?"],
      tip: "Hãy nhớ: did đã mang nghĩa quá khứ rồi nên động từ sau nó phải về dạng gốc — Did you go, không phải Did you went.",
      model: "A: Do you like cooking? B: Yes, I do. A: What did you cook yesterday? B: I cooked fried rice.",
      modelVi: "A: Bạn có thích nấu ăn không? B: Có, tôi thích. A: Hôm qua bạn đã nấu gì? B: Tôi đã nấu cơm rang.",
      quiz: [
        { q: "___ you like football?", o: ["Do", "Does", "Did"], a: 0, why: "Chủ ngữ you dùng Do ở hiện tại." },
        { q: "___ she work on Sunday?", o: ["Do", "Does", "Did"], a: 1, why: "Chủ ngữ she dùng Does ở hiện tại." },
        { q: "Where ___ you go last weekend?", o: ["do", "does", "did"], a: 2, why: "Last weekend là quá khứ nên dùng did, và go giữ dạng gốc." },
        { q: "___ you go to school yesterday?", o: ["Do", "Did", "Does"], a: 1, why: "Yesterday là quá khứ nên dùng Did." },
        { q: "What ___ he eat for lunch?", o: ["do", "does", "did"], a: 1, why: "Hiện tại với he dùng does, động từ eat giữ dạng gốc." },
        { q: "Chọn câu đúng:", o: ["Did you went home?", "Did you go home?", "Did you goes home?"], a: 1, why: "Sau did, động từ phải về dạng gốc: go." },
        { q: "Câu hỏi về nơi chốn bắt đầu bằng:", o: ["When", "Where", "Who"], a: 1, why: "Where dùng để hỏi về nơi chốn." },
        { q: "___ does your mother work?", o: ["When", "Where", "What"], a: 1, why: "Hỏi nơi làm việc thì dùng Where." }
      ]
    }
  ]);

  // ---------------- Band 5.0 — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, [
    {
      band: "Band 5.0",
      kind: "combine",
      title: "Nối câu bằng and và but: thói quen buổi sáng",
      prompt: "Nối hai câu thành một câu bằng and hoặc but. / Combine the sentences with and or but.",
      given: "I get up early. / I feel tired in the morning.",
      model: "I get up early, but I feel tired in the morning.",
      note: "Kỹ thuật này dùng but để nối hai ý trái ngược trong một câu: dậy sớm nhưng vẫn mệt vào buổi sáng."
    },
    {
      band: "Band 5.0",
      kind: "order",
      title: "Sắp xếp thành câu về cuối tuần",
      prompt: "Sắp xếp các từ thành một câu đúng. / Put the words in the correct order.",
      given: "weekend / at / friends / meet / I / my / the",
      model: "I meet my friends at the weekend.",
      note: "Kỹ thuật này bám vào trật tự chủ ngữ, động từ, tân ngữ rồi trạng ngữ thời gian ở cuối câu."
    }
  ]);
  CONTENT.typing.push.apply(CONTENT.typing, [
    {
      level: "Band 5.0",
      title: "Câu về đời sống gia đình",
      sentences: [
        "My family eats dinner together every evening.",
        "My mother cooks rice and vegetables for lunch.",
        "My father goes to work at seven o'clock in the morning.",
        "My little sister helps me wash the dishes after dinner.",
        "We visit our grandparents every Sunday afternoon.",
        "My brother and I clean our room on Saturday morning.",
        "My grandmother tells us funny stories after dinner.",
        "We watch the news together before we go to bed.",
        "My family likes to walk in the park at the weekend.",
        "I love my family very much."
      ]
    },
    {
      level: "Band 5.0",
      title: "Câu mô tả ngày cuối tuần",
      sentences: [
        "On Saturday morning, I go to the market with my mother.",
        "In the afternoon, I meet my friends in the park.",
        "We play football for one hour and then we rest under a tree.",
        "On Sunday, my family cooks a big lunch together.",
        "After lunch, I read a book and listen to music.",
        "In the evening, we watch a film together at home.",
        "My weekend is simple, but I feel happy and relaxed.",
        "I go to bed early on Sunday night.",
        "On Monday morning, I feel ready for a new week.",
        "A good weekend helps me study better in the next week."
      ]
    }
  ]);

  // ---------------- Band 5.5 — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, [
    {
      topic: "Chợ đêm và người trẻ",
      level: "Band 5.5",
      title: "Why Night Markets Attract Young People",
      text: "When the sun goes down, many streets in big cities come alive. Small stalls open along the pavement, selling food, clothes and handmade gifts. These night markets are now one of the most popular places for young people to spend their evening.\n\nThe first reason is the food. At a night market, visitors can try many different dishes in one evening. They can eat a bowl of noodles, taste a sweet dessert and drink fresh fruit juice, all at a low price. For students with little money, this is much cheaper than eating in a restaurant.\n\nThe second reason is the feeling of freedom. Unlike a shopping centre, a night market is open and noisy. Friends can walk slowly, stop anywhere and talk without any rules. They can also take photos of colourful lights and share them online at once.\n\nHowever, night markets also have problems. The streets can become very crowded, and rubbish is sometimes left on the ground after the market closes. Some sellers also sell low-quality goods at high prices to visitors who do not know the area.\n\nIn spite of these problems, most young people still love night markets. They see them not only as places to buy things, but also as places to meet friends and enjoy the city at night. As long as markets stay clean and honest, they will remain a favourite evening choice.",
      questions: [
        { type: "MC", q: "Why is food at night markets popular with students?", o: ["Because it is free", "Because they can try many dishes at a low price", "Because it is served in restaurants", "Because it is only sweet food"], options: ["Because it is free", "Because they can try many dishes at a low price", "Because it is served in restaurants", "Because it is only sweet food"], a: 1, why: "Đoạn 2: ở chợ đêm, khách có thể thử nhiều món trong một buổi tối với giá thấp, rẻ hơn ăn ở nhà hàng." },
        { type: "TFNG", q: "Night markets are quiet places with strict rules.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 3: chợ đêm mở, ồn ào, bạn bè đi chậm, dừng ở đâu cũng được và nói chuyện không có quy tắc → câu phát biểu sai." },
        { type: "MATCH", q: "Which problem is mentioned about some sellers?", o: ["They close too early", "They sell low-quality goods at high prices", "They refuse to sell food"], options: ["They close too early", "They sell low-quality goods at high prices", "They refuse to sell food"], a: 1, why: "Đoạn 4: một số người bán bán hàng chất lượng thấp với giá cao cho khách không biết khu vực." },
        { type: "COMP", q: "Friends can take photos of colourful ___ and share them online.", answer: "lights", why: "Đoạn 3: bạn bè có thể chụp ảnh những ánh đèn đầy màu sắc và chia sẻ lên mạng ngay." },
        { type: "MC", q: "What is the writer's final opinion?", o: ["Night markets should be closed", "Night markets will stay popular if they stay clean and honest", "Young people should only shop in centres", "Night markets are only for tourists"], options: ["Night markets should be closed", "Night markets will stay popular if they stay clean and honest", "Young people should only shop in centres", "Night markets are only for tourists"], a: 1, why: "Đoạn 5: chỉ cần chợ giữ sạch và trung thực, chúng sẽ vẫn là lựa chọn buổi tối được yêu thích." }
      ],
      translation: "Khi mặt trời lặn, nhiều con phố ở thành phố lớn trở nên nhộn nhịp với các gian hàng bán đồ ăn, quần áo và quà thủ công. Chợ đêm thu hút người trẻ trước hết vì đồ ăn: thử nhiều món trong một buổi tối với giá thấp. Thứ hai là cảm giác tự do: không gian mở, ồn ào, có thể đi chậm, dừng ở đâu cũng được và chụp ảnh đèn màu chia sẻ ngay. Tuy vậy chợ đêm cũng có vấn đề đông đúc, rác và hàng kém chất lượng giá cao. Dù vậy, chỉ cần giữ sạch và trung thực, chợ đêm sẽ vẫn là lựa chọn buổi tối được yêu thích.",
      phrases: [
        { en: "come alive", vi: "trở nên nhộn nhịp" },
        { en: "at a low price", vi: "với giá thấp" },
        { en: "a feeling of freedom", vi: "cảm giác tự do" },
        { en: "low-quality goods", vi: "hàng chất lượng thấp" },
        { en: "in spite of these problems", vi: "bất chấp những vấn đề này" }
      ]
    },
    {
      topic: "Hiệu sách cũ",
      level: "Band 5.5",
      title: "How Second-hand Bookshops Survive",
      text: "In a time when many people read on phones and computers, second-hand bookshops might seem old-fashioned. Yet in many cities, these small shops are still open, and some are even busier than before.\n\nOne reason is price. A new book can be expensive, especially for students. In a second-hand shop, the same book may cost half the price, or even less. Students can buy three or four books for the price of one new book, and then sell them back when they finish reading.\n\nAnother reason is the joy of discovery. In a big online shop, people usually search for a book they already know. In a small second-hand shop, they walk between tall shelves, pick up a book by chance and find a story they never expected. Many readers say this surprise is the best part of visiting the shop.\n\nSecond-hand shops also help the environment in a simple way. When a book is read again by a new person, fewer new books need to be printed. This saves paper and reduces waste. Some shops also give old books to schools and libraries instead of throwing them away.\n\nOf course, these shops face real difficulties. Rent in city centres is high, and fewer people walk past small shops than in the past. But shop owners who organise reading clubs, story evenings and book exchanges often keep their regular customers. For many readers, a second-hand bookshop is not just a shop. It is a quiet corner of the city where stories find new readers.",
      questions: [
        { type: "MC", q: "Why do students like second-hand bookshops?", o: ["Because the books are new", "Because the books are much cheaper", "Because the shops are very large", "Because they can read online there"], options: ["Because the books are new", "Because the books are much cheaper", "Because the shops are very large", "Because they can read online there"], a: 1, why: "Đoạn 2: sách cũ có thể rẻ bằng một nửa giá sách mới, sinh viên mua được ba bốn cuốn với giá một cuốn mới." },
        { type: "TFNG", q: "In a second-hand shop, readers usually search for a book they already know.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 3: ngược lại, ở cửa hàng trực tuyến lớn người ta mới thường tìm sách đã biết; ở hiệu sách cũ, người đọc tình cờ nhặt một cuốn và tìm thấy câu chuyện bất ngờ." },
        { type: "MATCH", q: "What do some shops do with old books instead of throwing them away?", o: ["Burn them", "Give them to schools and libraries", "Sell them online only"], options: ["Burn them", "Give them to schools and libraries", "Sell them online only"], a: 1, why: "Đoạn 4: một số hiệu sách tặng sách cũ cho trường học và thư viện thay vì vứt đi." },
        { type: "COMP", q: "Rent in city centres is ___.", answer: "high", why: "Đoạn 5: tiền thuê ở trung tâm thành phố cao là một khó khăn thật sự của các hiệu sách này." },
        { type: "MC", q: "How do some shop owners keep regular customers?", o: ["By selling only new books", "By organising reading clubs, story evenings and book exchanges", "By closing in the evening", "By raising prices"], options: ["By selling only new books", "By organising reading clubs, story evenings and book exchanges", "By closing in the evening", "By raising prices"], a: 1, why: "Đoạn 5: chủ hiệu tổ chức câu lạc bộ đọc, buổi kể chuyện và đổi sách thường giữ được khách quen." }
      ],
      translation: "Vào thời nhiều người đọc trên điện thoại và máy tính, hiệu sách cũ có vẻ lỗi thời nhưng ở nhiều thành phố chúng vẫn mở cửa, thậm chí đông hơn trước. Lý do đầu tiên là giá: sách cũ có thể rẻ bằng một nửa sách mới, đọc xong còn bán lại được. Lý do thứ hai là niềm vui khám phá tình cờ giữa các kệ cao, khác với việc tìm sách đã biết trên mạng. Sách được đọc lại còn giúp môi trường vì in ít sách mới hơn, tiết kiệm giấy và giảm rác. Dù tiền thuê cao và ít người đi ngang qua, các chủ hiệu tổ chức câu lạc bộ đọc và đổi sách vẫn giữ được khách quen.",
      phrases: [
        { en: "old-fashioned", vi: "lỗi thời" },
        { en: "the joy of discovery", vi: "niềm vui khám phá" },
        { en: "by chance", vi: "tình cờ" },
        { en: "sell them back", vi: "bán lại chúng" },
        { en: "find new readers", vi: "tìm độc giả mới" }
      ]
    },
    {
      topic: "Viết nhật ký mỗi ngày",
      level: "Band 5.5",
      title: "Why People Keep a Daily Diary",
      text: "Keeping a diary is a very old habit. In the past, people wrote in paper notebooks with a pen. Today, many people still write every day, but they often use a phone or a computer instead. The tool has changed, but the reason for writing has stayed the same.\n\nFor many people, a diary is a safe place for thoughts. They can write about a happy day, a difficult problem or a small worry without fear. Nobody else reads these words, so writers can be honest about how they really feel. After writing, many people say they feel calmer and clearer in their mind.\n\nA diary is also a record of life. A short note about a meal with friends, a first day at a new job or a trip to a new city may seem unimportant at the time. Years later, these notes become precious memories. People can read them again and remember details they would otherwise forget.\n\nWriting a diary can also help people learn. When students write about what they studied, they remember it better. When workers write about a mistake at work, they can think about what to do differently next time. In this way, a diary is not only about the past. It also helps people plan for the future.\n\nExperts advise beginners to start small. Five minutes a day is enough. Writers do not need perfect grammar or beautiful words. They only need to be honest and regular. After a few weeks, many beginners find that writing has become a pleasant part of their daily routine.",
      questions: [
        { type: "MC", q: "What has changed about keeping a diary?", o: ["The reason for writing", "The tool people use", "The length of entries", "The language people write in"], options: ["The reason for writing", "The tool people use", "The length of entries", "The language people write in"], a: 1, why: "Đoạn 1: công cụ đã thay đổi — trước đây là sổ giấy và bút, nay thường là điện thoại hoặc máy tính — nhưng lý do viết vẫn như cũ." },
        { type: "TFNG", q: "After writing in a diary, many people feel calmer and clearer in their mind.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 0, why: "Đoạn 2: sau khi viết, nhiều người nói họ cảm thấy bình tĩnh hơn và đầu óc rõ ràng hơn." },
        { type: "MATCH", q: "Who can remember lessons better by writing about what they studied?", o: ["Workers", "Students", "Doctors"], options: ["Workers", "Students", "Doctors"], a: 1, why: "Đoạn 4: khi học sinh viết về những gì đã học, họ nhớ tốt hơn." },
        { type: "COMP", q: "Experts advise beginners to start small: ___ minutes a day is enough.", answer: "Five|5", why: "Đoạn 5: chuyên gia khuyên người mới bắt đầu nhỏ thôi — năm phút mỗi ngày là đủ." },
        { type: "MC", q: "What do beginners need for diary writing, according to the passage?", o: ["Perfect grammar and beautiful words", "Honesty and regularity", "A paper notebook only", "A teacher's help"], options: ["Perfect grammar and beautiful words", "Honesty and regularity", "A paper notebook only", "A teacher's help"], a: 1, why: "Đoạn 5: người viết không cần ngữ pháp hoàn hảo hay từ ngữ đẹp, chỉ cần trung thực và đều đặn." }
      ],
      translation: "Viết nhật ký là thói quen rất cũ: trước đây người ta viết vào sổ giấy bằng bút, nay thường dùng điện thoại hoặc máy tính, nhưng lý do viết vẫn như cũ. Với nhiều người, nhật ký là nơi an toàn để viết về ngày vui, vấn đề khó hay nỗi lo nhỏ mà không sợ ai đọc, nhờ đó họ trung thực với cảm xúc thật và cảm thấy bình tĩnh, rõ ràng hơn. Nhật ký cũng là bản ghi cuộc sống: ghi chú ngắn về bữa ăn với bạn bè hay ngày đầu ở việc mới sau nhiều năm trở thành kỷ niệm quý. Viết nhật ký còn giúp học tập: học sinh viết về bài đã học thì nhớ tốt hơn, người đi làm viết về sai lầm thì nghĩ được cách làm khác lần sau. Chuyên gia khuyên người mới bắt đầu nhỏ thôi: năm phút mỗi ngày, không cần ngữ pháp hoàn hảo, chỉ cần trung thực và đều đặn.",
      phrases: [
        { en: "a safe place for thoughts", vi: "một nơi an toàn cho suy nghĩ" },
        { en: "feel calmer and clearer", vi: "cảm thấy bình tĩnh và rõ ràng hơn" },
        { en: "a record of life", vi: "bản ghi cuộc sống" },
        { en: "precious memories", vi: "kỷ niệm quý giá" },
        { en: "start small", vi: "bắt đầu nhỏ thôi" }
      ]
    }
  ]);

  // ---------------- Band 5.5 — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, [
    {
      wtype: "Bảng số liệu",
      type: "Task 1",
      band: "Band 5.5",
      title: "Bảng số liệu: thời gian dùng mạng xã hội theo độ tuổi",
      prompt: "The table below shows the average time per day spent on social media by people in different age groups. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      dataDesc: "Dữ kiện của bảng: Nhóm 15-24 tuổi: 3,5 giờ mỗi ngày. Nhóm 25-34 tuổi: 2,5 giờ. Nhóm 35-49 tuổi: 1,5 giờ. Nhóm 50 tuổi trở lên: 0,5 giờ. Thời gian giảm dần theo độ tuổi, nhóm trẻ nhất dùng gấp 7 lần nhóm lớn tuổi nhất.",
      model: "The table shows the average time per day that people in four age groups spend on social media.\n\nOverall, younger people spend much more time on social media than older people. The time falls steadily as age rises, from three and a half hours a day in the youngest group to only half an hour a day in the oldest group.\n\nPeople aged 15 to 24 spend the most time, at 3.5 hours a day. This is one hour more than the 25-34 group, who spend 2.5 hours a day. The gap between the youngest group and the oldest group is very large: the youngest group spends seven times as much time as the oldest group.\n\nIn the older groups, the figures are much lower. People aged 35 to 49 spend 1.5 hours a day, while people aged 50 and over spend only 0.5 hours a day. In short, social media use is highest among teenagers and young adults and lowest among people over 50.",
      analysis: "Cấu trúc 4 đoạn cho Band 5.5: (1) Paraphrase đề bài. (2) Overview: xu hướng giảm dần theo tuổi + hai con số cực trị. (3) So sánh nhóm trẻ nhất và nhóm 25-34, nhấn mạnh gấp 7 lần. (4) Nói về hai nhóm lớn tuổi và chốt lại. Điểm ngôn ngữ đáng học: falls steadily as age rises để mô tả xu hướng giảm dần; seven times as much as để nói gấp 7 lần; the gap is very large để nói khoảng cách lớn.",
      phrases: [
        { en: "falls steadily as age rises", vi: "giảm đều khi độ tuổi tăng" },
        { en: "seven times as much as", vi: "gấp 7 lần so với" },
        { en: "the gap is very large", vi: "khoảng cách rất lớn" },
        { en: "aged 50 and over", vi: "từ 50 tuổi trở lên" },
        { en: "in short", vi: "tóm lại" }
      ]
    },
    {
      wtype: "Thảo luận hai chiều",
      type: "Task 2",
      band: "Band 5.5",
      title: "Thảo luận hai chiều: sống ở thành phố hay nông thôn",
      prompt: "Some people prefer to live in cities, while others prefer to live in the countryside. Discuss both views and give your own opinion. (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: hai quan điểm về nơi sống. Dàn ý: mở bài nêu hai quan điểm; thân bài 1: lợi ích của thành phố (việc làm, dịch vụ); thân bài 2: lợi ích của nông thôn (không khí, yên tĩnh, chi phí thấp); kết bài: quan điểm của người viết — thành phố cho người trẻ, nông thôn cho người muốn yên tĩnh.",
      model: "Some people like city life, while others prefer the countryside. Both places have clear advantages, and the best choice depends on what a person needs at each stage of life.\n\nOn the one hand, cities offer more jobs and better services. Young people can find work in offices, shops and factories, and they can study at good universities. Cities also have hospitals, cinemas and public transport, which makes daily life convenient. For many young adults, these advantages are the main reason to move to a city.\n\nOn the other hand, the countryside offers a healthier and quieter life. The air is cleaner, the streets are less crowded, and the cost of living is lower. People in villages often know their neighbours well and help each other. For families with small children and for old people, this peaceful life can be more attractive than busy city life.\n\nIn my opinion, there is no single best answer. Young people who need jobs and education may prefer cities, while people who want peace and fresh air may prefer the countryside. The most important thing is to choose a place that fits your work, your family and your health.",
      analysis: "Cấu trúc 4 đoạn cho Band 5.5: (1) Mở bài nêu hai quan điểm và ý chung: tùy nhu cầu từng giai đoạn đời. (2) Thân bài 1: lợi ích thành phố với ví dụ việc làm, dịch vụ. (3) Thân bài 2: lợi ích nông thôn với ví dụ không khí, chi phí, hàng xóm. (4) Kết bài: không có đáp án duy nhất, chọn nơi phù hợp với công việc, gia đình và sức khỏe. Điểm ngôn ngữ đáng học: depends on để nói tùy thuộc; at each stage of life để nói từng giai đoạn đời; fits your work, family and health để kết bài có chiều sâu.",
      phrases: [
        { en: "depends on what a person needs", vi: "tùy thuộc vào nhu cầu của mỗi người" },
        { en: "at each stage of life", vi: "ở từng giai đoạn của cuộc đời" },
        { en: "the cost of living is lower", vi: "chi phí sinh hoạt thấp hơn" },
        { en: "no single best answer", vi: "không có đáp án duy nhất tốt nhất" },
        { en: "fits your work, your family and your health", vi: "phù hợp với công việc, gia đình và sức khỏe của bạn" }
      ]
    },
    {
      wtype: "Nguyên nhân và giải pháp",
      type: "Task 2",
      band: "Band 5.5",
      title: "Nguyên nhân và giải pháp: người trẻ ngủ quá ít",
      prompt: "Many young people today do not get enough sleep. What are the causes of this problem, and what solutions can you suggest? (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: người trẻ thiếu ngủ. Dàn ý: mở bài nêu vấn đề; thân bài 1: nguyên nhân (điện thoại buổi tối, áp lực học tập và công việc, giờ giấc không đều); thân bài 2: giải pháp (không dùng điện thoại một giờ trước khi ngủ, lịch ngủ đều, trường học và công ty bắt đầu muộn hơn); kết bài: cần cả thay đổi cá nhân và thay đổi lịch trình.",
      model: "Many young people today sleep too little, and this is a serious problem for their health and study. There are two main causes, and both can be reduced with simple changes.\n\nThe first cause is the use of phones and computers late at night. Many young people watch videos or chat with friends in bed, and the bright light from screens makes it hard to fall asleep. The second cause is pressure from study and work. Students have a lot of homework, and young workers often work overtime, so they go to bed late and wake up early.\n\nOne solution is to build a healthy evening routine. Young people should stop using phones one hour before bed and read a book instead. They should also go to bed and wake up at the same time every day, even at the weekend. In addition, schools and companies could start later in the morning, so that young people have more time to sleep.\n\nIn conclusion, lack of sleep among young people is caused mainly by screens at night and heavy pressure during the day. If young people change their evening habits and if schools and companies allow later starts, this problem can be greatly reduced.",
      analysis: "Cấu trúc 4 đoạn cho Band 5.5: (1) Mở bài nêu vấn đề và hứa hẹn nguyên nhân + giải pháp. (2) Thân bài 1: hai nguyên nhân — màn hình buổi tối và áp lực học tập, công việc. (3) Thân bài 2: ba giải pháp — thói quen buổi tối, lịch ngủ đều, bắt đầu muộn hơn. (4) Kết bài: tóm lại nguyên nhân và điều kiện cải thiện. Điểm ngôn ngữ đáng học: makes it hard to fall asleep để nói khó ngủ; in addition để thêm giải pháp; can be greatly reduced để kết bài dạng bị động.",
      phrases: [
        { en: "get enough sleep", vi: "ngủ đủ giấc" },
        { en: "makes it hard to fall asleep", vi: "khiến khó ngủ" },
        { en: "a healthy evening routine", vi: "thói quen buổi tối lành mạnh" },
        { en: "in addition", vi: "thêm vào đó" },
        { en: "can be greatly reduced", vi: "có thể giảm đi rất nhiều" }
      ]
    }
  ]);

  // ---------------- Band 5.5 — Nhập vai (3) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, [
    {
      title: "Booking a Birthday Party Room - Đặt phòng tiệc sinh nhật",
      setting: "Bạn muốn tổ chức sinh nhật cho em gái vào thứ Bảy tới. Bạn gọi điện tới một nhà hàng, hỏi về phòng trống, giá tiền và đồ ăn, rồi đặt phòng.",
      partner: "Nhân viên nhà hàng",
      goal: "Hỏi rõ phòng trống, giá và thực đơn, rồi đặt phòng cho thứ Bảy tới.",
      band: "Band 5.5",
      chunks: ["I would like to book a room", "How many people can the room hold", "What food do you serve", "I would like to book it for next Saturday", "Thank you very much"],
      turns: [
        { from: "partner", text: "Good afternoon. Sunny Restaurant. How can I help you?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi chiều. Tôi muốn đặt một phòng cho tiệc sinh nhật của em gái tôi.", expect: "Good afternoon. I would like to book a room for my sister's birthday party.", keywords: ["book", "room", "sister", "birthday"], hint: "Good afternoon. I would like to book...", tip: "Nói rõ mục đích ngay từ đầu (birthday party) giúp nhân viên tư vấn phòng phù hợp.", chunks: ["I would like to book a room"] },
        { from: "partner", text: "We have a small room and a large room. How many guests will come?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Khoảng 15 người. Phòng nhỏ chứa được bao nhiêu người ạ? Và nhà hàng phục vụ những món ăn gì?", expect: "About fifteen people. How many people can the small room hold? And what food do you serve?", keywords: ["fifteen", "small", "hold", "food"], hint: "About fifteen people. How many...", tip: "Hai câu hỏi nối bằng And: sức chứa rồi thực đơn. Hold ở đây nghĩa là chứa được bao nhiêu người.", chunks: ["How many people can the room hold", "What food do you serve"] },
        { from: "partner", text: "The small room holds 20 people. We serve noodles, fried rice and fresh fruit. The price is 200000 dong per person." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Nghe rất tốt. Tôi muốn đặt phòng nhỏ cho thứ Bảy tới, lúc 6 giờ tối. Cảm ơn bạn rất nhiều.", expect: "That sounds good. I would like to book the small room for next Saturday at 6 o'clock in the evening. Thank you very much.", keywords: ["book", "small", "saturday"], hint: "That sounds good. I would like to book...", tip: "Chốt đặt phòng phải có đủ ba thông tin: phòng nào, ngày nào, giờ nào.", chunks: ["I would like to book it for next Saturday", "Thank you very much"] }
      ]
    },
    {
      title: "Asking for Help at a Train Station - Nhờ giúp đỡ ở ga tàu",
      setting: "Bạn lần đầu tới một ga tàu lớn và không biết tàu của mình ở sân ga nào. Bạn hỏi một nhân viên, xác nhận lại thông tin và cảm ơn.",
      partner: "Nhân viên ga tàu",
      goal: "Hỏi rõ sân ga và giờ tàu chạy, xác nhận lại rồi cảm ơn.",
      band: "Band 5.5",
      chunks: ["Excuse me, which platform", "What time does the train leave", "Let me check: platform 4, at 9:20", "Thank you very much"],
      turns: [
        { from: "partner", text: "Good morning. Can I help you?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin lỗi, tàu đi River Town ở sân ga nào ạ?", expect: "Excuse me, which platform is the train to River Town on?", keywords: ["platform", "train", "river"], hint: "Excuse me, which platform...", tip: "Hỏi sân ga dùng which platform. Tên địa danh River Town giữ nguyên trong câu hỏi.", chunks: ["Excuse me, which platform"] },
        { from: "partner", text: "The train to River Town leaves from platform 4 at 9:20." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tàu chạy lúc mấy giờ ạ? Để tôi kiểm tra lại: sân ga 4, lúc 9 giờ 20, đúng không ạ?", expect: "What time does the train leave? Let me check: platform 4, at 9:20, right?", keywords: ["time", "leave", "platform"], hint: "What time does the train leave?...", tip: "Xác nhận lại bằng Let me check + right ở cuối là thói quen tốt ở ga tàu: nghe lại số sân ga và giờ tàu.", chunks: ["What time does the train leave", "Let me check: platform 4, at 9:20"] },
        { from: "partner", text: "Yes, that is right. Have a good journey!" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn rất nhiều. Chúc bạn một ngày tốt lành.", expect: "Thank you very much. Have a nice day.", keywords: ["thank", "nice", "day"], hint: "Thank you very much...", tip: "Đáp lại lời chúc Have a good journey bằng Have a nice day nghe tự nhiên và lịch sự.", chunks: ["Thank you very much"] }
      ]
    },
    {
      title: "Changing a Flight Ticket by Phone - Đổi vé máy bay qua điện thoại",
      setting: "Bạn cần đổi vé máy bay từ thứ Sáu sang Chủ nhật vì lịch làm việc thay đổi. Bạn gọi điện tới hãng hàng không, nêu mã đặt chỗ và hỏi về phí đổi vé.",
      partner: "Nhân viên hãng hàng không",
      goal: "Nêu rõ mã đặt chỗ, xin đổi ngày bay và hỏi về phí đổi vé.",
      band: "Band 5.5",
      chunks: ["I would like to change my flight", "My booking number is", "Is there a fee for changing", "Sunday instead of Friday", "Thank you for your help"],
      turns: [
        { from: "partner", text: "Good morning. Sky Airlines. How can I help you?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào buổi sáng. Tôi muốn đổi chuyến bay của tôi từ thứ Sáu sang Chủ nhật. Mã đặt chỗ của tôi là AB123.", expect: "Good morning. I would like to change my flight from Friday to Sunday. My booking number is AB123.", keywords: ["change", "flight", "friday", "sunday", "booking"], hint: "Good morning. I would like to change...", tip: "Đổi vé phải nói đủ: từ ngày nào sang ngày nào + mã đặt chỗ. Booking number đọc từng chữ và số: A B one two three.", chunks: ["I would like to change my flight", "My booking number is", "Sunday instead of Friday"] },
        { from: "partner", text: "Let me check. Yes, there is a flight on Sunday at 10 o'clock in the morning." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tốt quá. Đổi vé có mất phí không ạ?", expect: "That is great. Is there a fee for changing the ticket?", keywords: ["fee", "changing", "ticket"], hint: "That is great. Is there a fee...", tip: "Fee nghĩa là phí. Hỏi phí đổi vé trước khi xác nhận là bước quan trọng để tránh bất ngờ.", chunks: ["Is there a fee for changing"] },
        { from: "partner", text: "The fee is 300000 dong. Would you like me to change it now?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, làm ơn đổi giúp tôi. Cảm ơn bạn đã giúp đỡ.", expect: "Yes, please change it for me. Thank you for your help.", keywords: ["change", "thank", "help"], hint: "Yes, please change it...", tip: "Xác nhận đổi vé bằng Yes, please + động từ: ngắn gọn và rõ ràng qua điện thoại.", chunks: ["Thank you for your help"] }
      ]
    }
  ]);

  // ---------------- Band 5.5 — Nghe dài (4) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, [
    {
      section: "Section 1",
      band: "Band 5.5",
      topic: "Đặt bàn ở nhà hàng cho gia đình",
      text: "A: Good evening. Green Garden Restaurant. How can I help you? B: Good evening. I would like to book a table for six people on Saturday evening, please. A: We have tables free at 6 o'clock and at 8 o'clock. Which time would you prefer? B: 6 o'clock, please. We have two small children, so we want to eat early. A: No problem. Can I have your name and phone number, please? B: My name is Thu Trang, and my number is 0987654321. A: Thank you, Thu Trang. Your table is near the window, and it is table number 12. B: That is lovely. Do you have vegetarian food for my mother? A: Yes, we have five vegetarian dishes, including vegetable soup and fried tofu. B: Perfect. Thank you very much. A: You are welcome. We look forward to seeing you on Saturday.",
      questions: [
        { type: "MC", q: "How many people will come to the restaurant?", o: ["Four people", "Five people", "Six people", "Twelve people"], a: 2, why: "Thu Trang đặt bàn cho sáu người vào tối thứ Bảy." },
        { type: "MC", q: "Which time does Thu Trang choose?", o: ["At 5 o'clock", "At 6 o'clock", "At 7 o'clock", "At 8 o'clock"], a: 1, why: "Thu Trang chọn lúc 6 giờ vì gia đình có hai trẻ nhỏ nên muốn ăn sớm." },
        { type: "MATCH", q: "Which table number is booked?", o: ["Table 6", "Table 12", "Table 21"], a: 1, why: "Bàn đã đặt nằm gần cửa sổ và mang số 12." },
        { type: "COMP", q: "The restaurant has ___ vegetarian dishes.", answer: "five|5", why: "Nhà hàng có năm món chay, gồm canh rau và đậu phụ chiên." },
        { type: "TF", q: "Thu Trang's phone number is 0987654321.", o: ["True", "False"], a: 0, why: "Câu này đúng vì Thu Trang đọc số điện thoại này khi đặt bàn." }
      ]
    },
    {
      section: "Section 2",
      band: "Band 5.5",
      topic: "Thông báo lịch mở cửa bể bơi khu phố",
      text: "Good morning, everyone. This is an announcement about Blue Pool, our neighbourhood swimming pool. From next Monday, the pool will open earlier in the morning. On weekdays, the pool will open at 6 o'clock and close at 9 o'clock in the evening. On Saturday and Sunday, it will open at 7 o'clock and close at 8 o'clock in the evening. There are swimming classes for children on Saturday mornings, and there is a free swimming hour for old people on Sunday mornings from 8 to 9 o'clock. The entrance fee is 30000 dong for adults and 15000 dong for children under 12. Please bring your own towel, and please do not bring food into the pool area. If you have any questions, please ask our staff at the front desk. Thank you, and enjoy swimming at Blue Pool!",
      questions: [
        { type: "MC", q: "From next Monday, what time does the pool open on weekdays?", o: ["At 5 o'clock", "At 6 o'clock", "At 7 o'clock", "At 8 o'clock"], a: 1, why: "Từ thứ Hai tới, các ngày trong tuần bể bơi mở cửa lúc 6 giờ sáng và đóng cửa lúc 9 giờ tối." },
        { type: "MC", q: "When is the free swimming hour for old people?", o: ["On Saturday mornings", "On Sunday mornings from 8 to 9 o'clock", "On weekday evenings", "On Sunday afternoons"], a: 1, why: "Giờ bơi miễn phí cho người già là sáng Chủ nhật từ 8 đến 9 giờ." },
        { type: "MATCH", q: "How much is the entrance fee for children under 12?", o: ["30000 dong", "15000 dong", "Free"], a: 1, why: "Vé vào cửa cho trẻ dưới 12 tuổi là 15000 đồng, trong khi người lớn là 30000 đồng." },
        { type: "COMP", q: "Please bring your own ___.", answer: "towel", why: "Thông báo dặn khách mang theo khăn tắm của mình và không mang đồ ăn vào khu vực bể bơi." },
        { type: "TF", q: "Visitors can bring food into the pool area.", o: ["True", "False"], a: 1, why: "Câu này sai vì thông báo dặn không mang đồ ăn vào khu vực bể bơi." }
      ]
    },
    {
      section: "Section 2",
      band: "Band 5.5",
      topic: "Giới thiệu lớp học vẽ cuối tuần cho người lớn",
      text: "Welcome to the Weekend Art Club. Our club meets every Saturday afternoon in Room 3 of the community house. The class starts at 2 o'clock and finishes at 4:30. You do not need any experience to join. Our teacher, Miss Lan, will teach you step by step, from drawing simple shapes to painting with watercolours. Each month has a different topic. In May, we will paint flowers and trees. In June, we will draw street scenes and old houses. The monthly fee is 250000 dong, and this includes paper and paint. You only need to bring your own brushes. At the end of each month, we put the best paintings on the wall of the community house for everyone to see. If you want to join, please come to Room 3 next Saturday and speak to Miss Lan. We look forward to meeting you.",
      questions: [
        { type: "MC", q: "When does the art club meet?", o: ["Every Saturday afternoon", "Every Sunday morning", "Every Friday evening", "Every weekday"], a: 0, why: "Câu lạc bộ gặp nhau vào chiều thứ Bảy hàng tuần ở phòng 3 của nhà văn hóa." },
        { type: "MC", q: "What will members paint in May?", o: ["Street scenes and old houses", "Flowers and trees", "People and animals", "Boats and rivers"], a: 1, why: "Tháng Năm, các thành viên sẽ vẽ hoa và cây; tháng Sáu mới vẽ cảnh phố và nhà cũ." },
        { type: "MATCH", q: "What should members bring themselves?", o: ["Paper and paint", "Their own brushes", "Watercolours"], a: 1, why: "Học phí đã gồm giấy và màu, thành viên chỉ cần mang theo cọ vẽ của mình." },
        { type: "COMP", q: "The class finishes at ___.", answer: "4:30", why: "Lớp học bắt đầu lúc 2 giờ và kết thúc lúc 4 giờ 30." },
        { type: "TF", q: "You need experience to join the club.", o: ["True", "False"], a: 1, why: "Câu này sai vì lời giới thiệu nói bạn không cần kinh nghiệm gì để tham gia." }
      ]
    },
    {
      section: "Section 3",
      band: "Band 5.5",
      topic: "Hai sinh viên bàn kế hoạch dã ngoại cuối tuần",
      text: "A: Have you heard about the class picnic next Sunday? B: Yes, I have. Our teacher said we will go to Green Lake Park. A: That sounds nice. What time will we meet? B: We will meet at the school gate at 7:30 in the morning, and the bus will leave at 8 o'clock. A: What should we bring? B: We should bring food, water and a hat. The teacher also said we should wear comfortable shoes because we will walk around the lake. A: How long is the walk? B: The walk around the lake is about 3 kilometres, and it takes about one hour. A: That is fine. Will we have any games? B: Yes, after lunch we will play team games on the grass. A: Great. How much do we need to pay? B: Each student pays 50000 dong for the bus and lunch. A: OK. I will bring the money tomorrow. B: Good. Do not forget your hat. It may be sunny.",
      questions: [
        { type: "MC", q: "Where will the class picnic go?", o: ["To Green Lake Park", "To the beach", "To the museum", "To the mountains"], a: 0, why: "Buổi dã ngoại của lớp sẽ tới công viên hồ Green, theo lời bạn học kể lại lời cô giáo." },
        { type: "MC", q: "What time will the bus leave?", o: ["At 7:30", "At 8 o'clock", "At 9 o'clock", "At 7 o'clock"], a: 1, why: "Mọi người tập trung ở cổng trường lúc 7 giờ 30 và xe buýt rời đi lúc 8 giờ." },
        { type: "MATCH", q: "How long is the walk around the lake?", o: ["About 3 kilometres", "About 5 kilometres", "About 1 kilometre"], a: 0, why: "Đoạn đi bộ quanh hồ dài khoảng 3 km và mất khoảng một giờ." },
        { type: "COMP", q: "Each student pays ___ dong for the bus and lunch.", answer: "50000", why: "Mỗi học sinh đóng 50000 đồng cho tiền xe buýt và bữa trưa." },
        { type: "TF", q: "Students should wear comfortable shoes for the walk.", o: ["True", "False"], a: 0, why: "Câu này đúng vì cô giáo dặn mang giày thoải mái do cả lớp sẽ đi bộ quanh hồ." }
      ]
    }
  ]);

  // ---------------- Band 5.5 — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, [
    {
      partNum: 1,
      topicStd: "Thức ăn và sức khỏe",
      part: "Part 1",
      topic: "Cooking at Home - Nấu ăn ở nhà",
      band: "Band 5.5",
      lines: [
        { who: "Examiner", en: "Do you like cooking?", vi: "Bạn có thích nấu ăn không?" },
        { who: "Candidate", en: "Yes, I do. I like cooking simple meals at home, especially fried rice and vegetable soup. Cooking helps me relax after a long day.", vi: "Có, tôi thích. Tôi thích nấu những bữa ăn đơn giản ở nhà, nhất là cơm rang và canh rau. Nấu ăn giúp tôi thư giãn sau một ngày dài." },
        { who: "Examiner", en: "Who usually cooks in your family?", vi: "Trong gia đình bạn, ai thường nấu ăn?" },
        { who: "Candidate", en: "My mother usually cooks dinner, but at the weekend I often help her. Sometimes my father cooks a special dish for the whole family.", vi: "Mẹ tôi thường nấu bữa tối, nhưng cuối tuần tôi thường giúp mẹ. Thỉnh thoảng bố tôi nấu một món đặc biệt cho cả gia đình." },
        { who: "Examiner", en: "Do you think it is important for young people to learn to cook?", vi: "Bạn có nghĩ người trẻ nên học nấu ăn không?" },
        { who: "Candidate", en: "Yes, I think so. When young people can cook, they can eat healthily and save money. They also do not need to depend on fast food every day.", vi: "Vâng, tôi nghĩ vậy. Khi người trẻ biết nấu ăn, họ có thể ăn uống lành mạnh và tiết kiệm tiền. Họ cũng không cần phụ thuộc vào đồ ăn nhanh mỗi ngày." }
      ],
      quiz: [
        { q: "Candidate thích nấu món gì ở nhà?", o: ["Phở và bánh mì", "Cơm rang và canh rau", "Bánh ngọt và chè"], a: 1, why: "Candidate nói: I like cooking simple meals at home, especially fried rice and vegetable soup." },
        { q: "Theo Candidate, nấu ăn giúp người trẻ điều gì?", o: ["Ăn lành mạnh và tiết kiệm tiền", "Ngủ nhiều hơn", "Học ngoại ngữ nhanh hơn"], a: 0, why: "Candidate nói: they can eat healthily and save money." },
        { q: "Cụm 'depend on' có nghĩa là gì?", o: ["phụ thuộc vào", "thích thú với", "tránh xa"], a: 0, why: "Depend on nghĩa là phụ thuộc vào — do not need to depend on fast food." }
      ]
    },
    {
      partNum: 2,
      topicStd: "Bản thân và gia đình",
      part: "Part 2",
      topic: "Describe a neighbour you know well - Mô tả một người hàng xóm bạn biết rõ",
      band: "Band 5.5",
      lines: [
        { who: "Cue card", en: "Describe a neighbour you know well. You should say: who this person is, how long you have known them, what you do together, and explain why you like this neighbour.", vi: "Hãy mô tả một người hàng xóm bạn biết rõ. Bạn nên nói: người đó là ai, bạn biết người đó bao lâu rồi, các bạn cùng làm gì với nhau, và giải thích vì sao bạn thích người hàng xóm này." },
        { who: "Candidate", en: "I would like to talk about Mrs Binh, who lives next door to my family.", vi: "Tôi muốn nói về bà Bình, người sống ngay cạnh nhà gia đình tôi." },
        { who: "Candidate", en: "I have known her for about ten years, since my family moved to this street.", vi: "Tôi đã biết bà khoảng mười năm, từ khi gia đình tôi chuyển tới con phố này." },
        { who: "Candidate", en: "We often talk in the morning when we water our plants, and sometimes she gives my family vegetables from her small garden.", vi: "Chúng tôi thường trò chuyện vào buổi sáng khi tưới cây, và thỉnh thoảng bà tặng gia đình tôi rau từ khu vườn nhỏ của bà." },
        { who: "Candidate", en: "I like her because she is kind and always ready to help. When my parents are away, she looks after our house and feeds our cat.", vi: "Tôi thích bà vì bà tốt bụng và luôn sẵn sàng giúp đỡ. Khi bố mẹ tôi đi vắng, bà trông nhà và cho mèo của chúng tôi ăn." }
      ],
      quiz: [
        { q: "Candidate đã biết bà Bình bao lâu?", o: ["Khoảng 5 năm", "Khoảng 10 năm", "Khoảng 2 năm"], a: 1, why: "Candidate nói: I have known her for about ten years." },
        { q: "Bà Bình tặng gia đình Candidate thứ gì từ vườn của bà?", o: ["Hoa", "Rau", "Trái cây"], a: 1, why: "Candidate nói: she gives my family vegetables from her small garden." },
        { q: "Cụm 'always ready to help' có nghĩa là gì?", o: ["luôn sẵn sàng giúp đỡ", "luôn muốn được giúp", "chỉ giúp khi rảnh"], a: 0, why: "Ready to help nghĩa là sẵn sàng giúp đỡ; always nhấn mạnh là luôn luôn." }
      ]
    },
    {
      partNum: 3,
      topicStd: "Sở thích và giải trí",
      part: "Part 3",
      topic: "Hobbies and Free Time - Sở thích và thời gian rảnh",
      band: "Band 5.5",
      lines: [
        { who: "Examiner", en: "Do young people today have enough free time?", vi: "Người trẻ ngày nay có đủ thời gian rảnh không?" },
        { who: "Candidate", en: "I do not think so. Many students have a lot of homework and extra classes, so they only have a little free time in the evening.", vi: "Tôi không nghĩ vậy. Nhiều học sinh có nhiều bài tập và lớp học thêm nên họ chỉ có một chút thời gian rảnh vào buổi tối." },
        { who: "Examiner", en: "What are the most popular hobbies among young people in your country?", vi: "Những sở thích phổ biến nhất trong giới trẻ ở nước bạn là gì?" },
        { who: "Candidate", en: "Playing sports, listening to music and watching films are very popular. In recent years, more young people have also started to enjoy cooking and gardening.", vi: "Chơi thể thao, nghe nhạc và xem phim rất phổ biến. Những năm gần đây, nhiều người trẻ cũng bắt đầu thích nấu ăn và làm vườn." },
        { who: "Examiner", en: "Do you think hobbies are important for a balanced life?", vi: "Bạn có nghĩ sở thích quan trọng cho một cuộc sống cân bằng không?" },
        { who: "Candidate", en: "Yes, I do. Hobbies help people relax and forget about stress for a while. They also help people meet friends who share the same interests.", vi: "Vâng, tôi nghĩ vậy. Sở thích giúp mọi người thư giãn và quên đi căng thẳng trong một lúc. Sở thích cũng giúp mọi người gặp bạn bè có cùng sở thích." }
      ],
      quiz: [
        { q: "Vì sao nhiều học sinh có ít thời gian rảnh, theo Candidate?", o: ["Vì họ ngủ quá nhiều", "Vì họ có nhiều bài tập và lớp học thêm", "Vì họ không thích sở thích"], a: 1, why: "Candidate nói: Many students have a lot of homework and extra classes." },
        { q: "Sở thích mới nào được nhắc tới trong những năm gần đây?", o: ["Nấu ăn và làm vườn", "Chơi cờ vua", "Đi du lịch nước ngoài"], a: 0, why: "Candidate nói: more young people have also started to enjoy cooking and gardening." },
        { q: "Cụm 'share the same interests' có nghĩa là gì?", o: ["có cùng sở thích", "chia sẻ tiền bạc", "sống cùng nhà"], a: 0, why: "Share the same interests nghĩa là có cùng sở thích." }
      ]
    }
  ]);

  // ---------------- Band 5.5 — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, [
    {
      fam: "Câu bị động",
      hook: "Muốn nói một việc được làm mà không cần nói ai làm, chỉ cần be + phân từ 2: is made, are grown.",
      level: "Band 5.5",
      name: "Bị động hiện tại đơn cho mô tả sự vật",
      explain: "Nhìn hai câu này trước nhé: Rice is grown in many parts of Vietnam. (Lúa được trồng ở nhiều vùng của Việt Nam.) These books are printed in Hanoi. (Những cuốn sách này được in ở Hà Nội.) Sau ví dụ là quy tắc: câu bị động hiện tại đơn có dạng be + phân từ 2 (is grown, are printed). Dùng bị động khi người làm không quan trọng, hoặc khi muốn nhấn mạnh đối tượng chịu tác động. Chủ ngữ số ít dùng is, chủ ngữ số nhiều dùng are.",
      examples: ["Rice is grown in many parts of Vietnam.", "These books are printed in Hanoi.", "English is spoken in many countries."],
      tip: "Hãy tưởng tượng bị động như đổi vai chính: đối tượng chịu tác động lên đầu câu, còn người làm có thể biến mất khỏi câu.",
      model: "A: Where is this coffee made? B: It is made in a small factory near my town. The beans are grown by local farmers.",
      modelVi: "A: Cà phê này được làm ở đâu? B: Nó được làm ở một nhà máy nhỏ gần thị trấn tôi. Hạt cà phê được trồng bởi nông dân địa phương.",
      quiz: [
        { q: "Rice ___ in many parts of Vietnam.", o: ["is grow", "is grown", "are grown"], a: 1, why: "Bị động hiện tại đơn: is + grown; rice là số ít nên dùng is." },
        { q: "These books ___ in Hanoi.", o: ["is printed", "are printed", "are print"], a: 1, why: "Chủ ngữ số nhiều books dùng are + printed." },
        { q: "English ___ in many countries.", o: ["is spoke", "is spoken", "are spoken"], a: 1, why: "Speak đổi thành spoken ở phân từ 2; English là số ít nên dùng is." },
        { q: "These houses ___ of brick and wood.", o: ["is built", "are built", "are build"], a: 1, why: "Houses số nhiều dùng are + built." },
        { q: "Chọn câu đúng:", o: ["Cars are make in Japan.", "Cars are made in Japan.", "Cars is made in Japan."], a: 1, why: "Cars số nhiều dùng are + made." },
        { q: "Câu nào sai?", o: ["Tea is grown in Asia.", "Tea are grown in Asia.", "Tea is drunk in many countries."], a: 1, why: "Tea là số ít nên phải dùng is, không dùng are." },
        { q: "The doors ___ every morning.", o: ["are opened", "is opened", "are open"], a: 0, why: "Doors số nhiều dùng are + opened." },
        { q: "Bread ___ from wheat.", o: ["is made", "are made", "is make"], a: 0, why: "Bread là số ít nên dùng is + made." }
      ]
    },
    {
      fam: "Mệnh đề quan hệ",
      hook: "Muốn nói rõ một người hay một vật là ai, là cái nào, chỉ cần thêm who, which hoặc that: the woman who helps me.",
      level: "Band 5.5",
      name: "Mệnh đề quan hệ who, which, that cơ bản",
      explain: "Nhìn hai câu này trước nhé: The woman who helps me is my neighbour. (Người phụ nữ giúp tôi là hàng xóm của tôi.) This is the book that I bought yesterday. (Đây là cuốn sách tôi đã mua hôm qua.) Sau ví dụ là quy tắc: who dùng cho người, which dùng cho vật, that dùng được cho cả người và vật. Mệnh đề quan hệ đứng ngay sau danh từ nó mô tả, và giúp câu nói rõ danh từ đó là ai hay là cái nào.",
      examples: ["The woman who helps me is my neighbour.", "This is the book that I bought yesterday.", "I like the park which is near my house."],
      tip: "Hãy nhớ: who cho người, which cho vật — nhầm hai từ này là lỗi hay gặp nhất ở mệnh đề quan hệ.",
      model: "A: Who is that man? B: He is the teacher who taught me English last year. He has a library which has many old books.",
      modelVi: "A: Người đàn ông đó là ai? B: Ông ấy là giáo viên đã dạy tôi tiếng Anh năm ngoái. Ông ấy có một thư viện có nhiều sách cũ.",
      quiz: [
        { q: "The woman ___ helps me is my neighbour.", o: ["who", "which", "what"], a: 0, why: "Woman là người nên dùng who." },
        { q: "This is the book ___ I bought yesterday.", o: ["who", "that", "where"], a: 1, why: "Book là vật, that dùng được cho vật và đứng trước mệnh đề mô tả cuốn sách." },
        { q: "I like the park ___ is near my house.", o: ["who", "which", "whose"], a: 1, why: "Park là vật nên dùng which." },
        { q: "The boy ___ lives next door is my friend.", o: ["which", "who", "that is"], a: 1, why: "Boy là người nên dùng who." },
        { q: "Chọn câu đúng:", o: ["The car who is red is mine.", "The car which is red is mine.", "The car where is red is mine."], a: 1, why: "Car là vật nên dùng which." },
        { q: "Câu nào sai?", o: ["The teacher who teaches me is kind.", "The teacher which teaches me is kind.", "The teacher that teaches me is kind."], a: 1, why: "Teacher là người nên không dùng which." },
        { q: "This is the house ___ my family lives in.", o: ["who", "which", "what"], a: 1, why: "House là vật nên dùng which (that cũng đúng, nhưng trong các lựa chọn thì which là đáp án)." },
        { q: "Do you know the girl ___ won the prize?", o: ["which", "who", "where"], a: 1, why: "Girl là người nên dùng who." }
      ]
    }
  ]);

  // ---------------- Band 5.5 — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, [
    {
      band: "Band 5.5",
      kind: "paraphrase",
      title: "Viết lại bằng too... to: quá mệt để học",
      prompt: "Viết lại câu giữ nguyên nghĩa, dùng cấu trúc too... to. / Paraphrase with too... to.",
      given: "He was very tired. He could not study.",
      model: "He was too tired to study.",
      note: "Kỹ thuật này gộp hai câu thành một câu too... to: quá mệt đến mức không thể học."
    },
    {
      band: "Band 5.5",
      kind: "combine",
      title: "Nối câu bằng when: đang nấu ăn thì bạn gọi",
      prompt: "Nối hai câu thành một câu bằng when. / Combine the sentences with when.",
      given: "I was cooking dinner. / My friend called me.",
      model: "I was cooking dinner when my friend called me.",
      note: "Kỹ thuật này dùng when để nối hành động đang diễn ra với hành động xen vào: đang nấu thì bạn gọi."
    }
  ]);
  CONTENT.typing.push.apply(CONTENT.typing, [
    {
      level: "Band 5.5",
      title: "Câu nêu ý kiến có lý do đơn giản",
      sentences: [
        "In my opinion, children should learn to cook from a young age.",
        "One reason is that cooking helps them eat more healthily.",
        "Another reason is that cooking saves money for the family.",
        "Some people think that young people have no time to cook.",
        "However, cooking a simple meal only takes thirty minutes.",
        "For example, fried rice with eggs is quick and easy to make.",
        "In addition, cooking together helps family members talk more.",
        "On the other hand, eating fast food every day is bad for health.",
        "In conclusion, learning to cook is a useful skill for life.",
        "I believe that schools should teach basic cooking skills."
      ]
    },
    {
      level: "Band 5.5",
      title: "Câu về kế hoạch cuối tuần và bạn bè",
      sentences: [
        "Next Saturday, my friends and I plan to visit the night market.",
        "We will meet at the school gate at six o'clock in the evening.",
        "First, we will try different kinds of street food together.",
        "Then we will walk slowly and look at the small shops.",
        "My friend Lan wants to buy a handmade gift for her mother.",
        "Although the market is crowded, we enjoy the lively feeling.",
        "We should bring enough money and a bottle of water.",
        "After the market, we will take photos of the colourful lights.",
        "We plan to go home before ten o'clock in the evening.",
        "It will be a fun weekend with my close friends."
      ]
    }
  ]);

  // ---------------- Band 6.0 — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, [
    {
      topic: "Tái chế nước mưa ở thành phố",
      level: "Band 6.0",
      title: "How Cities Recycle Rainwater",
      text: "In many cities, rain falls on roofs and roads and then flows straight into drains. This water is often wasted, even though cities need more water every year for parks, cleaning and toilets. A growing number of cities are now trying a simple idea: catch the rain where it falls and use it again.\n\nThe system is not complicated. Rainwater is collected from rooftops through pipes and stored in large tanks under buildings or parks. Before it is used, the water passes through filters that remove leaves, dust and dirt. The clean water is then used to water plants, wash streets and flush toilets in public buildings.\n\nSingapore is often mentioned as a good example. Because the country has little land for storing fresh water, it has built a network of drains, tanks and treatment plants that collect rain from across the island. As a result, rainwater now supplies a significant share of the water used for non-drinking purposes, such as cleaning and watering gardens.\n\nThere are, however, clear limits to this idea. Rainwater systems cost money to build and maintain, and they work best in places with regular rainfall. In dry seasons, tanks may stay empty for weeks. Moreover, rainwater is not normally safe to drink unless it goes through much stronger treatment.\n\nDespite these limits, experts argue that recycling rainwater is a sensible step for cities facing water shortages. It does not solve the whole problem, but it reduces pressure on rivers and reservoirs and makes cities less dependent on a single source of water. For a city that already receives heavy rain, letting that rain run away unused is, in their view, a waste of a valuable resource.",
      questions: [
        { type: "MC", q: "What is the main idea of the passage?", o: ["Cities should stop using rivers", "Cities can catch rainwater and use it again", "Rainwater is safe to drink everywhere", "Cities should build more drains only"], options: ["Cities should stop using rivers", "Cities can catch rainwater and use it again", "Rainwater is safe to drink everywhere", "Cities should build more drains only"], a: 1, why: "Toàn bài nói về ý tưởng thu nước mưa tại chỗ và dùng lại cho tưới cây, rửa đường và xả toilet." },
        { type: "TFNG", q: "Rainwater is normally safe to drink without strong treatment.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 4: nước mưa thường không an toàn để uống trừ khi qua xử lý mạnh hơn nhiều → câu phát biểu sai." },
        { type: "MATCH", q: "Which use of recycled rainwater is mentioned for public buildings?", o: ["Cooking meals", "Flushing toilets", "Washing clothes"], options: ["Cooking meals", "Flushing toilets", "Washing clothes"], a: 1, why: "Đoạn 2: nước sạch sau lọc được dùng để tưới cây, rửa đường và xả toilet trong các tòa nhà công cộng." },
        { type: "COMP", q: "Rainwater passes through ___ that remove leaves, dust and dirt.", answer: "filters", why: "Đoạn 2: trước khi dùng, nước đi qua các bộ lọc loại bỏ lá, bụi và đất bẩn." },
        { type: "MC", q: "What do experts conclude about recycling rainwater?", o: ["It solves the whole water problem", "It is a sensible step that reduces pressure on other sources", "It is too expensive to try anywhere", "It only works in Singapore"], options: ["It solves the whole water problem", "It is a sensible step that reduces pressure on other sources", "It is too expensive to try anywhere", "It only works in Singapore"], a: 1, why: "Đoạn 5: tái chế nước mưa là bước hợp lý giúp giảm áp lực lên sông và hồ chứa, dù không giải quyết toàn bộ vấn đề." }
      ],
      translation: "Ở nhiều thành phố, nước mưa rơi xuống mái nhà và đường rồi chảy thẳng vào cống và bị lãng phí, dù thành phố ngày càng cần nhiều nước cho công viên, vệ sinh và toilet. Ngày càng nhiều thành phố thử ý tưởng đơn giản: hứng mưa tại chỗ và dùng lại. Hệ thống không phức tạp: nước mưa từ mái nhà theo ống xuống bể lớn dưới tòa nhà hoặc công viên, qua bộ lọc loại bỏ lá, bụi và đất rồi dùng để tưới cây, rửa đường và xả toilet công cộng. Singapore được nhắc như ví dụ tốt vì ít đất trữ nước ngọt nên đã xây mạng lưới cống, bể và nhà máy xử lý thu mưa khắp đảo. Tuy vậy ý tưởng này có giới hạn: tốn tiền xây và bảo trì, hiệu quả nhất ở nơi mưa đều, mùa khô bể có thể trống nhiều tuần, và nước mưa thường không uống được nếu không xử lý mạnh. Dù vậy, chuyên gia cho rằng đây là bước hợp lý giúp giảm áp lực lên sông và hồ chứa.",
      phrases: [
        { en: "flows straight into drains", vi: "chảy thẳng vào cống" },
        { en: "catch the rain where it falls", vi: "hứng mưa ngay nơi nó rơi xuống" },
        { en: "a significant share", vi: "một phần đáng kể" },
        { en: "less dependent on a single source", vi: "ít phụ thuộc vào một nguồn duy nhất" },
        { en: "a valuable resource", vi: "một nguồn tài nguyên quý giá" }
      ]
    },
    {
      topic: "Học nghề vừa làm vừa học",
      level: "Band 6.0",
      title: "Apprenticeships: Learning a Job While You Work",
      text: "For many young people, the usual path after school is university. However, a growing number are choosing a different route: an apprenticeship. In this system, a young person works for a company for several days a week and spends the rest of the week studying at a college. At the end of the programme, they gain both work experience and a qualification.\n\nThe main advantage for learners is that they earn money while they learn. Unlike university students, who often finish their studies with large debts, apprentices receive a salary from their employer. They also learn practical skills that are hard to teach in a classroom, such as how to deal with real customers or how to fix a machine under time pressure.\n\nEmployers also benefit. By training apprentices, a company can teach them its own methods from the start, rather than trying to change the habits of an experienced worker later. Many companies say that apprentices who stay after their training become loyal and skilled staff.\n\nThere are, however, some drawbacks. Apprentices usually earn less than full-time workers, and their work can be repetitive in the first months. In addition, the choice of apprenticeships is still limited in some fields, such as medicine or law, where a university degree remains essential.\n\nDespite these drawbacks, apprenticeships are becoming more respected. Governments in several countries are now funding more places and encouraging schools to present apprenticeships as an equal choice, not as a second-best option. For a young person who prefers practical work to long academic study, this route may offer a faster and more direct path into a career.",
      questions: [
        { type: "MC", q: "How does an apprenticeship work?", o: ["Learners study full-time at college", "Learners work for a company and study at college during the week", "Learners work abroad for one year", "Learners only take online courses"], options: ["Learners study full-time at college", "Learners work for a company and study at college during the week", "Learners work abroad for one year", "Learners only take online courses"], a: 1, why: "Đoạn 1: người học làm việc cho công ty vài ngày mỗi tuần và dành phần còn lại để học ở trường cao đẳng." },
        { type: "TFNG", q: "Apprentices usually finish their programme with large debts.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 2: ngược lại, sinh viên đại học thường tốt nghiệp với khoản nợ lớn, còn học viên học nghề nhận lương từ chủ lao động." },
        { type: "MATCH", q: "Which benefit for employers is mentioned?", o: ["They pay lower taxes", "They can teach apprentices their own methods from the start", "They do not need to pay salaries"], options: ["They pay lower taxes", "They can teach apprentices their own methods from the start", "They do not need to pay salaries"], a: 1, why: "Đoạn 3: chủ lao động có thể dạy học viên phương pháp riêng của công ty ngay từ đầu." },
        { type: "COMP", q: "Apprentices usually earn ___ than full-time workers.", answer: "less", why: "Đoạn 4: học viên thường kiếm ít hơn công nhân toàn thời gian và công việc có thể lặp lại trong những tháng đầu." },
        { type: "MC", q: "What change is mentioned in the last paragraph?", o: ["Governments are funding more apprenticeship places", "Universities are closing apprenticeship programmes", "Companies no longer hire apprentices", "Apprenticeships are only for medicine and law"], options: ["Governments are funding more apprenticeship places", "Universities are closing apprenticeship programmes", "Companies no longer hire apprentices", "Apprenticeships are only for medicine and law"], a: 0, why: "Đoạn 5: chính phủ ở một số nước đang tài trợ thêm chỗ học nghề và khuyến khích trường học coi đó là lựa chọn ngang bằng, không phải lựa chọn hạng hai." }
      ],
      translation: "Sau phổ thông, con đường thường thấy là đại học, nhưng ngày càng nhiều người trẻ chọn học nghề: làm việc cho công ty vài ngày mỗi tuần và học ở trường cao đẳng phần còn lại, cuối chương trình vừa có kinh nghiệm làm việc vừa có bằng cấp. Lợi ích chính cho người học là vừa học vừa kiếm tiền, khác với sinh viên đại học thường tốt nghiệp với nợ lớn; họ còn học kỹ năng thực tế khó dạy trong lớp như xử lý khách hàng thật hay sửa máy dưới áp lực thời gian. Chủ lao động cũng có lợi vì dạy phương pháp riêng ngay từ đầu, và học viên ở lại sau đào tạo thường trở thành nhân viên trung thành, tay nghề cao. Nhược điểm là lương thường thấp hơn nhân viên toàn thời gian, công việc đầu có thể lặp lại, và lựa chọn học nghề còn hạn chế ở một số ngành như y hay luật vốn vẫn cần bằng đại học. Dù vậy học nghề ngày càng được tôn trọng, chính phủ tài trợ thêm chỗ và khuyến khích trường học coi đó là lựa chọn ngang bằng.",
      phrases: [
        { en: "earn money while they learn", vi: "vừa học vừa kiếm tiền" },
        { en: "practical skills", vi: "kỹ năng thực tế" },
        { en: "under time pressure", vi: "dưới áp lực thời gian" },
        { en: "a second-best option", vi: "lựa chọn hạng hai" },
        { en: "a direct path into a career", vi: "con đường trực tiếp vào nghề nghiệp" }
      ]
    },
    {
      topic: "Chi phí ẩn của việc trả hàng thời trang nhanh",
      level: "Band 6.0",
      title: "The Hidden Cost of Fast Fashion Returns",
      text: "Online shopping has made buying clothes easier than ever. With one click, a customer can order five shirts in different sizes, try them at home and send back the ones that do not fit. For shoppers, this feels free and convenient. For the environment, however, the cost is much higher than it appears.\n\nEvery returned item must travel again: from the home to a warehouse, then to a sorting centre, and sometimes to another country. Each journey uses fuel and produces carbon emissions. If the item is damaged, dirty or out of season, it may never be sold again. In many cases, returned clothes are thrown away or burned, even though they are almost new.\n\nThe problem is growing because returns have become a normal part of shopping. Some online shops report that one in three items of clothing is sent back. This habit is encouraged by free return policies, which make customers feel that there is no harm in ordering extra sizes just in case.\n\nSome companies are now trying to reduce returns. They offer better size guides, photos of clothes on different body types, and virtual tools that help shoppers choose the right size. Others charge a small fee for returns, so customers think more carefully before they order.\n\nExperts say shoppers also have a role to play. Checking measurements, reading reviews and ordering only what is really needed can cut returns sharply. A shirt that is kept and worn many times has a far smaller environmental impact than three shirts ordered, tried once and sent back. Convenience, they argue, should not hide the real cost of a return.",
      questions: [
        { type: "MC", q: "Why do many customers order extra sizes?", o: ["Because clothes are very cheap", "Because free return policies make it feel harmless", "Because shops force them to", "Because sizes are always wrong"], options: ["Because clothes are very cheap", "Because free return policies make it feel harmless", "Because shops force them to", "Because sizes are always wrong"], a: 1, why: "Đoạn 3: chính sách trả hàng miễn phí khiến khách cảm thấy không có hại gì khi đặt thêm cỡ dự phòng." },
        { type: "TFNG", q: "All returned clothes are resold to other customers.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 2: nếu hàng bị hỏng, bẩn hoặc hết mùa, nó có thể không bao giờ được bán lại; nhiều trường hợp quần áo trả lại bị vứt hoặc đốt dù gần như mới." },
        { type: "MATCH", q: "Which company measure helps shoppers choose the right size?", o: ["Free gifts with every order", "Virtual tools for choosing size", "Faster delivery"], options: ["Free gifts with every order", "Virtual tools for choosing size", "Faster delivery"], a: 1, why: "Đoạn 4: một số công ty cung cấp công cụ ảo giúp người mua chọn đúng cỡ." },
        { type: "COMP", q: "Some online shops report that one in ___ items of clothing is sent back.", answer: "three|3", why: "Đoạn 3: một số cửa hàng trực tuyến báo cáo cứ ba món quần áo thì một món bị trả lại." },
        { type: "MC", q: "What should shoppers do, according to the last paragraph?", o: ["Order three shirts and keep one", "Check measurements, read reviews and order only what is needed", "Only buy clothes in shops", "Never return any clothes"], options: ["Order three shirts and keep one", "Check measurements, read reviews and order only what is needed", "Only buy clothes in shops", "Never return any clothes"], a: 1, why: "Đoạn 5: kiểm tra số đo, đọc đánh giá và chỉ đặt những gì thật sự cần có thể giảm mạnh lượng trả hàng." }
      ],
      translation: "Mua sắm trực tuyến khiến mua quần áo dễ hơn bao giờ hết: một cú nhấp đặt năm áo nhiều cỡ, thử ở nhà và trả lại những chiếc không vừa. Với người mua, việc này có vẻ miễn phí và tiện lợi, nhưng với môi trường, chi phí cao hơn nhiều so với vẻ ngoài. Mỗi món trả lại phải di chuyển lại: từ nhà tới kho, rồi trung tâm phân loại, đôi khi sang nước khác; mỗi hành trình tốn nhiên liệu và thải carbon. Nếu hàng hỏng, bẩn hoặc hết mùa, nó có thể không bao giờ bán lại được; nhiều trường hợp quần áo trả lại bị vứt hoặc đốt dù gần như mới. Vấn đề ngày càng lớn vì trả hàng đã thành bình thường: một số cửa hàng báo cáo cứ ba món thì một món bị trả lại, và chính sách trả miễn phí khuyến khích thói quen này. Một số công ty đang cố giảm trả hàng bằng hướng dẫn cỡ tốt hơn, ảnh quần áo trên nhiều dáng người và công cụ ảo chọn cỡ; số khác thu phí nhỏ cho trả hàng. Chuyên gia nói người mua cũng có vai trò: kiểm tra số đo, đọc đánh giá và chỉ đặt những gì thật sự cần.",
      phrases: [
        { en: "just in case", vi: "đề phòng, dự phòng" },
        { en: "out of season", vi: "hết mùa" },
        { en: "free return policies", vi: "chính sách trả hàng miễn phí" },
        { en: "think more carefully before they order", vi: "suy nghĩ kỹ hơn trước khi đặt hàng" },
        { en: "the real cost of a return", vi: "chi phí thật sự của một lần trả hàng" }
      ]
    }
  ]);

  // ---------------- Band 6.0 — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, [
    {
      wtype: "Biểu đồ đường",
      type: "Task 1",
      band: "Band 6.0",
      title: "Biểu đồ đường: lượng rác tái chế ở một thành phố",
      prompt: "The chart below shows the amount of waste recycled in Green City between 2010 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      dataDesc: "Dữ kiện của biểu đồ (đường): Năm 2010: 20 nghìn tấn. Năm 2013: 28 nghìn tấn. Năm 2016: 35 nghìn tấn. Năm 2018: 33 nghìn tấn (giảm nhẹ). Năm 2020: 48 nghìn tấn. Xu hướng tăng chung, tăng nhanh nhất giai đoạn 2018-2020.",
      model: "The line graph shows the amount of waste recycled in Green City over the period from 2010 to 2020.\n\nOverall, recycling in Green City increased substantially during this decade, despite a small fall in 2018. By 2020, the amount recycled was more than double the figure in 2010.\n\nIn 2010, the city recycled 20 thousand tonnes of waste. This figure rose steadily to 28 thousand tonnes in 2013 and to 35 thousand tonnes in 2016. There was then a slight decrease to 33 thousand tonnes in 2018, which may reflect a temporary fall in collection.\n\nHowever, the final two years saw the sharpest growth. Recycling climbed rapidly to 48 thousand tonnes in 2020, the highest figure in the period. This suggests that recent campaigns and better sorting facilities have had a clear effect on recycling behaviour.",
      analysis: "Cấu trúc 4 đoạn cho Band 6.0: (1) Paraphrase đề bài. (2) Overview: tăng mạnh chung + ngoại lệ nhỏ năm 2018 + gấp hơn đôi. (3) Chi tiết giai đoạn đầu với tăng đều và giảm nhẹ, kèm từ nối However ở đoạn sau. (4) Giai đoạn cuối tăng mạnh nhất và bình luận hàm ý (campaigns, sorting facilities). Điểm ngôn ngữ đáng học: increased substantially, rose steadily, slight decrease, sharpest growth — dải từ mô tả xu hướng đa dạng; despite để nhượng bộ ngắn gọn.",
      phrases: [
        { en: "increased substantially", vi: "tăng đáng kể" },
        { en: "rose steadily", vi: "tăng đều" },
        { en: "a slight decrease", vi: "mức giảm nhẹ" },
        { en: "the sharpest growth", vi: "mức tăng mạnh nhất" },
        { en: "more than double the figure", vi: "gấp hơn đôi con số" }
      ]
    },
    {
      wtype: "Ý kiến",
      type: "Task 2",
      band: "Band 6.0",
      title: "Ý kiến: đầu tư vào giao thông công cộng hay đường cao tốc",
      prompt: "Some people think governments should spend more money on public transport, while others think they should build more roads and motorways. Discuss both views and give your own opinion. (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: hai quan điểm về chi tiêu giao thông. Dàn ý: mở bài nêu hai quan điểm; thân bài 1: ủng hộ giao thông công cộng (giảm tắc đường, ô nhiễm, chi phí cho người thu nhập thấp); thân bài 2: ủng hộ đường bộ (vận chuyển hàng hóa, vùng nông thôn, xe cứu thương); kết bài: ưu tiên giao thông công cộng ở thành phố, đường bộ cho vùng xa.",
      model: "Governments face a difficult choice between investing in public transport and building more roads. While both options have merit, I believe public transport should receive priority in cities, with roads improved mainly for rural and freight transport.\n\nSupporters of public transport argue that buses and trains reduce traffic congestion and air pollution. When people can travel quickly by train, fewer people need to drive, which means fewer traffic jams and cleaner air. Public transport is also fairer, because it gives people on low incomes a cheap and reliable way to travel to work and school.\n\nOn the other hand, those who favour more roads point out that cars and lorries remain essential for many purposes. Goods must be delivered to shops and factories, often in areas that trains do not reach. In rural areas, where buses are rare, a good road may be the only link to a hospital or a market. Emergency vehicles also depend on clear, well-maintained roads.\n\nIn my view, the best approach is to combine both, but with a clear order of priority. In crowded cities, money should first go to buses, trains and cycling lanes. In remote areas, road improvement should come first, because there is no realistic alternative. This balanced plan serves both the environment and people who truly depend on roads.",
      analysis: "Cấu trúc 4 đoạn cho Band 6.0: (1) Mở bài nêu lựa chọn khó và quan điểm có điều kiện (ưu tiên theo nơi). (2) Thân bài 1: lợi ích giao thông công cộng — tắc đường, ô nhiễm, công bằng. (3) Thân bài 2: vai trò đường bộ — hàng hóa, nông thôn, xe cấp cứu. (4) Kết bài: kết hợp nhưng có thứ tự ưu tiên rõ ràng. Điểm ngôn ngữ đáng học: receive priority, remain essential, order of priority — từ ngữ học thuật mức 6.0; while để nhượng bộ ở mở bài.",
      phrases: [
        { en: "receive priority", vi: "được ưu tiên" },
        { en: "reduce traffic congestion", vi: "giảm tắc đường" },
        { en: "remain essential for", vi: "vẫn thiết yếu cho" },
        { en: "order of priority", vi: "thứ tự ưu tiên" },
        { en: "a balanced plan", vi: "một kế hoạch cân bằng" }
      ]
    },
    {
      wtype: "Ưu và nhược điểm",
      type: "Task 2",
      band: "Band 6.0",
      title: "Ưu và nhược điểm: học đại học ở nước khác",
      prompt: "Many students choose to study at university in another country. What are the advantages and disadvantages of this choice? (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: học đại học ở nước ngoài. Dàn ý: mở bài nêu xu hướng; thân bài 1: ưu điểm (ngôn ngữ, độc lập, cơ hội việc làm); thân bài 2: nhược điểm (chi phí cao, nhớ nhà, sốc văn hóa); kết bài: đáng giá nếu chuẩn bị tài chính và tâm lý tốt.",
      model: "Studying abroad has become a popular choice for many university students. Although this experience offers clear benefits, it also brings serious challenges that students should consider carefully.\n\nOne major advantage is language and personal growth. Students who live in another country must use a foreign language every day, which improves their skills far faster than classroom study alone. Living far from family also teaches independence: students learn to manage money, cook and solve problems on their own.\n\nHowever, the disadvantages should not be ignored. The cost of tuition, housing and travel can be very high, and some students must work part-time to support themselves, which leaves less time for study. In addition, homesickness and culture shock can affect mental health, especially in the first few months, when everything feels unfamiliar.\n\nIn conclusion, studying in another country can be a valuable experience, but only if students prepare well. Those with a clear budget, basic language skills and realistic expectations are more likely to enjoy the benefits and cope with the difficulties.",
      analysis: "Cấu trúc 4 đoạn cho Band 6.0: (1) Mở bài nêu xu hướng + cân bằng lợi ích và thách thức. (2) Thân bài 1: ưu điểm — ngôn ngữ và trưởng thành cá nhân, kèm so sánh với học trên lớp. (3) Thân bài 2: nhược điểm — chi phí, nhớ nhà, sốc văn hóa, dùng However và In addition. (4) Kết bài có điều kiện: đáng giá nếu chuẩn bị tốt. Điểm ngôn ngữ đáng học: should not be ignored để nhấn mạnh nhược điểm; cope with để nói đối phó với khó khăn; realistic expectations để nói kỳ vọng thực tế.",
      phrases: [
        { en: "should not be ignored", vi: "không nên bị bỏ qua" },
        { en: "culture shock", vi: "sốc văn hóa" },
        { en: "homesickness", vi: "nỗi nhớ nhà" },
        { en: "realistic expectations", vi: "kỳ vọng thực tế" },
        { en: "cope with the difficulties", vi: "đối phó với khó khăn" }
      ]
    }
  ]);

  // ---------------- Band 6.0 — Nhập vai (3) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, [
    {
      title: "Negotiating a Salary for a First Job - Đàm phán lương cho công việc đầu tiên",
      setting: "Bạn vừa được nhận vào một công ty sau khi thực tập. Bạn gặp quản lý để trao đổi về mức lương khởi điểm, giờ làm việc và cơ hội đào tạo, một cách tự tin nhưng lịch sự.",
      partner: "Quản lý nhân sự",
      goal: "Nêu rõ mong muốn về lương và đào tạo, lắng nghe đề nghị và chốt thỏa thuận lịch sự.",
      band: "Band 6.0",
      chunks: ["Thank you for offering me this job", "I was hoping for a slightly higher salary", "What training opportunities are there", "I am happy to accept", "Thank you for your time"],
      turns: [
        { from: "partner", text: "Congratulations! We would like to offer you the job, with a starting salary of 8 million dong a month." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn đã giao cho tôi công việc này. Tôi rất vui khi nhận được lời mời. Tôi hy vọng mức lương có thể cao hơn một chút vì tôi đã thực tập ở đây ba tháng.", expect: "Thank you for offering me this job. I am delighted to receive the offer. I was hoping for a slightly higher salary because I interned here for three months.", keywords: ["offering", "delighted", "salary", "interned"], hint: "Thank you for offering...", tip: "Đàm phán lương nên bắt đầu bằng lời cảm ơn, rồi mới nêu mong muốn bằng I was hoping for — mềm mại hơn I want.", chunks: ["Thank you for offering me this job", "I was hoping for a slightly higher salary"] },
        { from: "partner", text: "We can offer 9 million dong. What else is important to you?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Công ty có những cơ hội đào tạo nào cho nhân viên mới ạ?", expect: "Thank you. What training opportunities are there for new staff?", keywords: ["training", "opportunities", "staff"], hint: "Thank you. What training...", tip: "Hỏi về đào tạo cho thấy bạn quan tâm tới phát triển lâu dài, không chỉ lương.", chunks: ["What training opportunities are there"] },
        { from: "partner", text: "We offer a training course in the first month and a mentor for the first six months." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Nghe rất tốt. Tôi vui vẻ chấp nhận lời mời. Cảm ơn bạn đã dành thời gian.", expect: "That sounds great. I am happy to accept the offer. Thank you for your time.", keywords: ["happy", "accept", "offer", "time"], hint: "That sounds great. I am happy...", tip: "Chốt thỏa thuận bằng I am happy to accept + cảm ơn thời gian của đối phương.", chunks: ["I am happy to accept", "Thank you for your time"] }
      ]
    },
    {
      title: "Asking a Professor for an Extension - Xin giảng viên gia hạn nộp bài",
      setting: "Bạn bị ốm một tuần và không kịp nộp bài luận đúng hạn. Bạn gặp giảng viên, giải thích tình hình, xin gia hạn một tuần và cam kết nộp bài đúng ngày mới.",
      partner: "Giảng viên",
      goal: "Giải thích lý do chính đáng, xin gia hạn cụ thể và cam kết ngày nộp mới.",
      band: "Band 6.0",
      chunks: ["I am afraid I cannot submit on time", "I was ill last week", "Could I have one more week, please", "I will submit it next Friday", "Thank you for understanding"],
      turns: [
        { from: "partner", text: "Hello. How can I help you?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào thầy. Em e rằng em không thể nộp bài đúng hạn vì tuần trước em bị ốm.", expect: "Hello, professor. I am afraid I cannot submit the essay on time because I was ill last week.", keywords: ["afraid", "submit", "time", "ill"], hint: "Hello, professor. I am afraid...", tip: "I am afraid mở đầu lời xin lỗi một cách lịch sự trong môi trường học thuật.", chunks: ["I am afraid I cannot submit on time", "I was ill last week"] },
        { from: "partner", text: "I am sorry to hear that. How much more time do you need?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Thầy có thể cho em thêm một tuần được không ạ? Em sẽ nộp bài vào thứ Sáu tới.", expect: "Could I have one more week, please? I will submit it next Friday.", keywords: ["week", "submit", "friday"], hint: "Could I have one more week...", tip: "Xin gia hạn phải nêu con số cụ thể (one more week) và ngày nộp mới (next Friday) thì mới thuyết phục.", chunks: ["Could I have one more week, please", "I will submit it next Friday"] },
        { from: "partner", text: "That is fine. Please submit it by next Friday." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn thầy đã thông cảm. Em sẽ nộp bài đúng hạn mới.", expect: "Thank you for understanding. I will submit it by the new deadline.", keywords: ["thank", "understanding", "deadline"], hint: "Thank you for understanding...", tip: "Kết thúc bằng lời cảm ơn sự thông cảm và nhắc lại cam kết nộp đúng hạn mới.", chunks: ["Thank you for understanding"] }
      ]
    },
    {
      title: "Reporting a Problem with a Rented Flat - Báo sự cố ở nhà thuê",
      setting: "Vòi nước trong nhà bạn thuê bị rò rỉ hai ngày nay. Bạn gọi điện cho chủ nhà, mô tả sự cố, hỏi khi nào thợ tới sửa và xác nhận lại lịch hẹn.",
      partner: "Chủ nhà",
      goal: "Mô tả sự cố rõ ràng, hỏi lịch sửa chữa và xác nhận lại lịch hẹn.",
      band: "Band 6.0",
      chunks: ["There is a leak in the bathroom", "It started two days ago", "When can a plumber come", "Thursday morning is fine", "Thank you very much"],
      turns: [
        { from: "partner", text: "Hello. This is Mr Hung, your landlord. What is the problem?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào ông Hùng. Vòi nước trong phòng tắm bị rò rỉ. Sự cố bắt đầu từ hai ngày trước.", expect: "Hello, Mr Hung. There is a leak in the bathroom tap. It started two days ago.", keywords: ["leak", "bathroom", "started", "days"], hint: "Hello, Mr Hung. There is a leak...", tip: "Báo sự cố phải nói rõ: cái gì hỏng, ở đâu, từ khi nào.", chunks: ["There is a leak in the bathroom", "It started two days ago"] },
        { from: "partner", text: "I am sorry about that. When can a plumber come to fix it?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Thợ sửa ống nước có thể tới khi nào ạ? Sáng thứ Năm tôi ở nhà.", expect: "When can a plumber come to fix it? I am at home on Thursday morning.", keywords: ["plumber", "fix", "thursday", "morning"], hint: "When can a plumber come...", tip: "Sau khi hỏi lịch, nêu luôn thời gian bạn ở nhà để chủ nhà xếp lịch nhanh hơn.", chunks: ["When can a plumber come"] },
        { from: "partner", text: "The plumber can come on Thursday morning at 9 o'clock. Is that OK?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Sáng thứ Năm được ạ. Cảm ơn ông rất nhiều.", expect: "Thursday morning is fine. Thank you very much.", keywords: ["thursday", "morning", "fine", "thank"], hint: "Thursday morning is fine...", tip: "Xác nhận lịch bằng is fine + cảm ơn: ngắn gọn và rõ ràng qua điện thoại.", chunks: ["Thursday morning is fine", "Thank you very much"] }
      ]
    }
  ]);

  // ---------------- Band 6.0 — Nghe dài (3) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, [
    {
      section: "Section 2",
      band: "Band 6.0",
      topic: "Giới thiệu chương trình thực tập hè ở công ty công nghệ",
      text: "Good morning, everyone. I would like to introduce our summer internship programme at BrightTech, a technology company in the city centre. The programme lasts eight weeks, from the 1st of July to the 25th of August. Interns work in small teams of four people, and each team works on a real project, such as designing an app or testing a new website. Interns are not asked to make coffee or copy documents. Instead, they join team meetings, present their ideas and receive feedback from experienced engineers. The programme is open to second-year and third-year university students who study computer science or a related subject. Applicants should send their CV and a short letter explaining why they want to join. The deadline is the 30th of April. Successful applicants will receive 5 million dong a month and a certificate at the end of the programme. If you have any questions, please visit our website or speak to our staff after this talk. Thank you.",
      questions: [
        { type: "MC", q: "How long does the internship last?", o: ["Four weeks", "Six weeks", "Eight weeks", "Twelve weeks"], a: 2, why: "Chương trình thực tập kéo dài tám tuần, từ ngày 1 tháng 7 đến ngày 25 tháng 8." },
        { type: "MC", q: "What do interns work on?", o: ["Making coffee and copying documents", "A real project in a small team", "Only online courses", "Testing phones at home"], a: 1, why: "Thực tập sinh làm việc trong nhóm nhỏ bốn người trên một dự án thật, như thiết kế ứng dụng hoặc kiểm tra trang web mới." },
        { type: "MATCH", q: "Who can apply for the programme?", o: ["First-year students only", "Second-year and third-year students in computer science or a related subject", "High school students"], a: 1, why: "Chương trình mở cho sinh viên năm hai và năm ba học khoa học máy tính hoặc ngành liên quan." },
        { type: "COMP", q: "The deadline for applications is the 30th of ___.", answer: "April", why: "Hạn nộp hồ sơ là ngày 30 tháng 4." },
        { type: "TF", q: "Successful applicants receive a certificate at the end.", o: ["True", "False"], a: 0, why: "Câu này đúng vì ứng viên thành công sẽ nhận 5 triệu đồng một tháng và một chứng chỉ khi kết thúc chương trình." }
      ]
    },
    {
      section: "Section 3",
      band: "Band 6.0",
      topic: "Sinh viên bàn về khảo sát thói quen dùng điện thoại",
      text: "A: How is your survey about phone use going? B: It is going well. I have collected answers from 120 students so far. A: That is a good number. What is the most surprising result? B: The most surprising result is that students check their phones more than 80 times a day on average. A: Really? That seems very high. Do they know they check so often? B: Most of them do not. When I asked them to guess, they said 20 or 30 times. The real number is much higher. A: Why do you think they check so often? B: I think notifications are the main reason. Every message or update makes people pick up their phones, even when they are studying. A: What will you suggest in your report? B: I will suggest turning off notifications during study time and keeping phones in another room. A: That sounds sensible. When do you need to finish the report? B: I need to finish it by Friday, and I will present the results to the class next Monday. A: Good luck. I look forward to hearing your results.",
      questions: [
        { type: "MC", q: "How many students have answered the survey so far?", o: ["80 students", "100 students", "120 students", "200 students"], a: 2, why: "Người làm khảo sát đã thu thập câu trả lời từ 120 sinh viên cho tới nay." },
        { type: "MC", q: "How often do students check their phones on average?", o: ["20 or 30 times a day", "50 times a day", "More than 80 times a day", "10 times a day"], a: 2, why: "Kết quả đáng ngạc nhiên nhất là sinh viên kiểm tra điện thoại trung bình hơn 80 lần mỗi ngày." },
        { type: "MATCH", q: "What is the main reason students check so often?", o: ["Boredom", "Notifications", "Lack of homework"], a: 1, why: "Người làm khảo sát cho rằng thông báo là lý do chính: mỗi tin nhắn hay cập nhật khiến người ta cầm điện thoại lên, ngay cả khi đang học." },
        { type: "COMP", q: "The report must be finished by ___.", answer: "Friday", why: "Báo cáo cần hoàn thành trước thứ Sáu và trình bày trước lớp vào thứ Hai tới." },
        { type: "TF", q: "Students guessed their phone checks correctly.", o: ["True", "False"], a: 1, why: "Câu này sai vì khi được hỏi đoán, sinh viên nói 20 hoặc 30 lần, trong khi con số thật cao hơn nhiều." }
      ]
    },
    {
      section: "Section 4",
      band: "Band 6.0",
      topic: "Bài giảng về cách thành phố giảm rác thực phẩm",
      text: "Today, I would like to talk about a problem that affects every city: food waste. In many cities, a large amount of food is thrown away every day by shops, restaurants and households. Some of this food is still good to eat, but it is wasted because it is close to its sell-by date or because people buy more than they need. This waste is a problem for two reasons. First, producing food uses land, water and energy, so throwing food away also wastes these resources. Second, when food rots in landfill sites, it produces a gas that contributes to climate change. Several cities are now trying to reduce food waste in practical ways. Some have created apps that let shops sell food at a lower price near closing time, instead of throwing it away. Others have set up food banks, where supermarkets donate unsold food to people in need. Schools are also teaching children to plan meals and to understand the difference between a sell-by date and a use-by date. These steps do not solve the problem completely, but they show that food waste can be reduced when shops, schools and households work together.",
      questions: [
        { type: "MC", q: "Why is food waste a problem, according to the lecture?", o: ["Because food is too expensive", "Because producing food uses resources and rotting food produces a harmful gas", "Because shops have too much food", "Because people do not like cooking"], a: 1, why: "Bài giảng nêu hai lý do: sản xuất thực phẩm tốn đất, nước và năng lượng nên vứt thực phẩm cũng lãng phí các tài nguyên này; và thực phẩm thối rữa ở bãi chôn lấp tạo ra khí góp phần gây biến đổi khí hậu." },
        { type: "MC", q: "What do some apps let shops do?", o: ["Sell food at a lower price near closing time", "Give food away for free only", "Close earlier", "Buy more food"], a: 0, why: "Một số ứng dụng cho phép cửa hàng bán thực phẩm với giá thấp hơn gần giờ đóng cửa thay vì vứt đi." },
        { type: "MATCH", q: "What do food banks receive from supermarkets?", o: ["Money", "Unsold food for people in need", "New equipment"], a: 1, why: "Ngân hàng thực phẩm là nơi siêu thị tặng thực phẩm chưa bán cho người cần." },
        { type: "COMP", q: "Schools teach children to plan ___ and understand date labels.", answer: "meals", why: "Trường học dạy trẻ lập kế hoạch bữa ăn và hiểu sự khác nhau giữa hạn bán và hạn sử dụng." },
        { type: "TF", q: "These steps solve the food waste problem completely.", o: ["True", "False"], a: 1, why: "Câu này sai vì bài giảng nói các bước này không giải quyết hoàn toàn vấn đề, nhưng cho thấy rác thực phẩm có thể giảm khi các bên cùng làm việc." }
      ]
    }
  ]);

  // ---------------- Band 6.0 — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, [
    {
      partNum: 1,
      topicStd: "Học tập và giáo dục",
      part: "Part 1",
      topic: "Study Habits - Thói quen học tập",
      band: "Band 6.0",
      lines: [
        { who: "Examiner", en: "Do you have a regular study routine?", vi: "Bạn có thói quen học tập đều đặn không?" },
        { who: "Candidate", en: "Yes, I try to study for two hours every evening. I usually start by reviewing my notes, and then I do exercises or write a short summary.", vi: "Có, tôi cố gắng học hai giờ mỗi tối. Tôi thường bắt đầu bằng cách ôn lại ghi chép, sau đó làm bài tập hoặc viết một bản tóm tắt ngắn." },
        { who: "Examiner", en: "Where do you prefer to study?", vi: "Bạn thích học ở đâu hơn?" },
        { who: "Candidate", en: "I prefer the library, because it is quiet and I can concentrate better there. At home, I am easily distracted by my phone.", vi: "Tôi thích thư viện hơn vì ở đó yên tĩnh và tôi tập trung tốt hơn. Ở nhà, tôi dễ bị điện thoại làm mất tập trung." },
        { who: "Examiner", en: "Has your study routine changed recently?", vi: "Thói quen học tập của bạn có thay đổi gần đây không?" },
        { who: "Candidate", en: "Yes, it has. I used to study late at night, but now I study in the early evening and go to bed earlier. I feel more awake the next morning.", vi: "Có, đã thay đổi. Trước đây tôi thường học khuya, nhưng giờ tôi học vào đầu buổi tối và đi ngủ sớm hơn. Sáng hôm sau tôi cảm thấy tỉnh táo hơn." }
      ],
      quiz: [
        { q: "Candidate thường bắt đầu buổi học bằng việc gì?", o: ["Làm bài tập", "Ôn lại ghi chép", "Viết tóm tắt dài"], a: 1, why: "Candidate nói: I usually start by reviewing my notes." },
        { q: "Vì sao Candidate thích thư viện hơn ở nhà?", o: ["Vì thư viện gần nhà", "Vì thư viện yên tĩnh và giúp tập trung tốt hơn", "Vì thư viện có nhiều bạn bè"], a: 1, why: "Candidate nói: it is quiet and I can concentrate better there." },
        { q: "Cụm 'easily distracted by' có nghĩa là gì?", o: ["dễ bị làm mất tập trung bởi", "dễ dàng tập trung vào", "không quan tâm tới"], a: 0, why: "Easily distracted by nghĩa là dễ bị làm mất tập trung bởi — ở nhà, Candidate dễ bị điện thoại làm mất tập trung." }
      ]
    },
    {
      partNum: 2,
      topicStd: "Công việc và nghề nghiệp",
      part: "Part 2",
      topic: "Describe a job you would like to have in the future - Mô tả một công việc bạn muốn làm trong tương lai",
      band: "Band 6.0",
      lines: [
        { who: "Cue card", en: "Describe a job you would like to have in the future. You should say: what the job is, what skills it needs, why you are interested in it, and explain how you plan to get this job.", vi: "Hãy mô tả một công việc bạn muốn làm trong tương lai. Bạn nên nói: công việc đó là gì, nó cần những kỹ năng nào, vì sao bạn quan tâm tới nó, và giải thích bạn dự định làm thế nào để có công việc này." },
        { who: "Candidate", en: "I would like to work as a software engineer for a company that develops educational apps.", vi: "Tôi muốn làm kỹ sư phần mềm cho một công ty phát triển ứng dụng giáo dục." },
        { who: "Candidate", en: "This job needs good programming skills, logical thinking and the ability to work well in a team.", vi: "Công việc này cần kỹ năng lập trình tốt, tư duy logic và khả năng làm việc nhóm tốt." },
        { who: "Candidate", en: "I am interested in it because I enjoy solving problems, and I believe educational technology can help students in remote areas learn better.", vi: "Tôi quan tâm tới nó vì tôi thích giải quyết vấn đề, và tôi tin công nghệ giáo dục có thể giúp học sinh ở vùng xa học tốt hơn." },
        { who: "Candidate", en: "To get this job, I plan to finish my computer science degree, build a small portfolio of apps and apply for an internship next summer.", vi: "Để có công việc này, tôi dự định hoàn thành bằng khoa học máy tính, xây dựng một hồ sơ nhỏ gồm các ứng dụng và nộp đơn thực tập vào mùa hè tới." }
      ],
      quiz: [
        { q: "Candidate muốn làm việc cho công ty phát triển loại ứng dụng nào?", o: ["Ứng dụng trò chơi", "Ứng dụng giáo dục", "Ứng dụng mua sắm"], a: 1, why: "Candidate nói: a company that develops educational apps." },
        { q: "Kỹ năng nào KHÔNG được nhắc tới?", o: ["Kỹ năng lập trình", "Tư duy logic", "Kỹ năng bán hàng"], a: 2, why: "Candidate nhắc tới programming skills, logical thinking và teamwork — không nhắc tới bán hàng." },
        { q: "Candidate dự định làm gì vào mùa hè tới?", o: ["Đi du lịch", "Nộp đơn thực tập", "Mở công ty riêng"], a: 1, why: "Candidate nói: apply for an internship next summer." }
      ]
    },
    {
      partNum: 3,
      topicStd: "Công việc và công nghệ",
      part: "Part 3",
      topic: "Work and Technology - Công việc và công nghệ",
      band: "Band 6.0",
      lines: [
        { who: "Examiner", en: "How has technology changed the way people work?", vi: "Công nghệ đã thay đổi cách mọi người làm việc như thế nào?" },
        { who: "Candidate", en: "Technology has made work much more flexible. Many people can now work from home, attend meetings online and share documents instantly, without travelling to an office every day.", vi: "Công nghệ đã khiến công việc linh hoạt hơn nhiều. Nhiều người giờ có thể làm việc ở nhà, họp trực tuyến và chia sẻ tài liệu ngay lập tức mà không cần tới văn phòng mỗi ngày." },
        { who: "Examiner", en: "Do you think technology will replace many jobs in the future?", vi: "Bạn có nghĩ công nghệ sẽ thay thế nhiều công việc trong tương lai không?" },
        { who: "Candidate", en: "Some routine jobs may be replaced, but I do not think technology can replace jobs that need creativity, care and human judgement. New jobs will also appear as technology develops.", vi: "Một số công việc lặp lại có thể bị thay thế, nhưng tôi không nghĩ công nghệ có thể thay thế những việc cần sáng tạo, sự chăm sóc và phán đoán của con người. Công việc mới cũng sẽ xuất hiện khi công nghệ phát triển." },
        { who: "Examiner", en: "What skills will workers need in the future?", vi: "Người lao động sẽ cần những kỹ năng nào trong tương lai?" },
        { who: "Candidate", en: "In my opinion, workers will need to keep learning throughout their lives. Digital skills are important, but communication, teamwork and problem-solving will remain equally important.", vi: "Theo ý kiến của tôi, người lao động sẽ cần tiếp tục học hỏi suốt đời. Kỹ năng số quan trọng, nhưng giao tiếp, làm việc nhóm và giải quyết vấn đề vẫn quan trọng không kém." }
      ],
      quiz: [
        { q: "Theo Candidate, công nghệ đã làm cho công việc trở nên thế nào?", o: ["Khó khăn hơn", "Linh hoạt hơn", "Ít quan trọng hơn"], a: 1, why: "Candidate nói: Technology has made work much more flexible." },
        { q: "Công việc nào khó bị công nghệ thay thế, theo Candidate?", o: ["Công việc lặp lại", "Công việc cần sáng tạo, chăm sóc và phán đoán con người", "Công việc văn phòng"], a: 1, why: "Candidate nói technology cannot replace jobs that need creativity, care and human judgement." },
        { q: "Cụm 'throughout their lives' có nghĩa là gì?", o: ["trong một thời gian ngắn", "suốt đời", "khi còn trẻ"], a: 1, why: "Throughout their lives nghĩa là suốt đời — keep learning throughout their lives." }
      ]
    }
  ]);

  // ---------------- Band 6.0 — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, [
    {
      fam: "Mệnh đề danh từ",
      hook: "Muốn đưa một câu hỏi vào trong câu khẳng định, chỉ cần đổi thứ tự: What surprises me is that prices rose.",
      level: "Band 6.0",
      name: "Mệnh đề danh từ với what và that trong Task 2",
      explain: "Nhìn hai câu này trước nhé: What surprises me is that prices rose so quickly. (Điều làm tôi ngạc nhiên là giá đã tăng nhanh đến vậy.) I believe that education should be free. (Tôi tin rằng giáo dục nên miễn phí.) Sau ví dụ là quy tắc: mệnh đề danh từ đóng vai trò chủ ngữ hoặc tân ngữ trong câu. Khi mệnh đề bắt đầu bằng what, nó giữ thứ tự khẳng định (what surprises me, không phải what does surprise me). Khi mệnh đề bắt đầu bằng that sau động từ như believe, think, argue, that có thể lược bỏ trong văn nói nhưng nên giữ trong văn viết học thuật.",
      examples: ["What surprises me is that prices rose so quickly.", "I believe that education should be free.", "What matters most is not speed but accuracy."],
      tip: "Hãy nhớ: mệnh đề danh từ không giữ thứ tự câu hỏi — What you need is practice, không phải What do you need is practice.",
      model: "What worries many parents is that children spend too much time online. I argue that schools should teach digital skills from an early age.",
      modelVi: "Điều khiến nhiều phụ huynh lo lắng là trẻ em dành quá nhiều thời gian trực tuyến. Tôi cho rằng trường học nên dạy kỹ năng số từ sớm.",
      quiz: [
        { q: "What surprises me ___ that prices rose so quickly.", o: ["is", "are", "does"], a: 0, why: "Mệnh đề what làm chủ ngữ số ít nên động từ là is." },
        { q: "I believe ___ education should be free.", o: ["what", "that", "which"], a: 1, why: "Sau believe dùng mệnh đề that: I believe that education should be free." },
        { q: "What matters most ___ not speed but accuracy.", o: ["is", "are", "be"], a: 0, why: "What matters most là chủ ngữ số ít nên dùng is." },
        { q: "Chọn câu đúng:", o: ["What do you need is practice.", "What you need is practice.", "What you needs is practice."], a: 1, why: "Mệnh đề danh từ giữ thứ tự khẳng định: what you need." },
        { q: "She thinks ___ public transport should be cheaper.", o: ["what", "that", "who"], a: 1, why: "Sau thinks dùng mệnh đề that." },
        { q: "Câu nào sai?", o: ["What I like is this book.", "What does I like is this book.", "I know that he is busy."], a: 1, why: "Mệnh đề danh từ không dùng trợ động từ does và không đảo thứ tự." },
        { q: "What concerns me ___ the amount of time children spend online.", o: ["is", "are", "were"], a: 0, why: "What concerns me là chủ ngữ số ít nên dùng is." },
        { q: "He argues ___ governments should invest more in schools.", o: ["what", "that", "where"], a: 1, why: "Sau argues dùng mệnh đề that." }
      ]
    },
    {
      fam: "Tính từ, trạng từ và so sánh",
      hook: "Muốn nói càng... càng..., chỉ cần the more... the more...: The more you practise, the better you become.",
      level: "Band 6.0",
      name: "So sánh kép: the more... the more...",
      explain: "Nhìn hai câu này trước nhé: The more you practise, the better you become. (Bạn càng luyện tập, bạn càng giỏi.) The earlier we start, the easier the task becomes. (Chúng ta bắt đầu càng sớm, nhiệm vụ càng trở nên dễ dàng.) Sau ví dụ là quy tắc: so sánh kép có hai vế, mỗi vế bắt đầu bằng the + dạng so sánh hơn (more, better, earlier, easier). Vế đầu nêu điều kiện thay đổi, vế sau nêu kết quả thay đổi theo. Hai vế đều không có động từ be thừa và không dùng than.",
      examples: ["The more you practise, the better you become.", "The earlier we start, the easier the task becomes.", "The more crowded the city is, the higher the rents are."],
      tip: "Hãy tưởng tượng so sánh kép như một cái cân hai đầu: một đầu nặng lên thì đầu kia cũng thay đổi theo.",
      model: "The more time students spend reading, the richer their vocabulary becomes. The less sleep they get, the harder it is to concentrate.",
      modelVi: "Học sinh càng dành nhiều thời gian đọc, vốn từ của họ càng phong phú. Họ càng ngủ ít, việc tập trung càng khó.",
      quiz: [
        { q: "The more you practise, the ___ you become.", o: ["good", "better", "best"], a: 1, why: "Vế sau của so sánh kép dùng dạng so sánh hơn: better." },
        { q: "The earlier we start, the ___ the task becomes.", o: ["easy", "easier", "easiest"], a: 1, why: "So sánh kép dùng easier, không dùng easy hay easiest." },
        { q: "The more crowded the city is, the ___ the rents are.", o: ["high", "higher", "highest"], a: 1, why: "Vế sau dùng dạng so sánh hơn: higher." },
        { q: "Chọn câu đúng:", o: ["The more you read, the more you know.", "More you read, more you know.", "The more you read, than more you know."], a: 0, why: "Cả hai vế đều bắt đầu bằng the + so sánh hơn, không dùng than." },
        { q: "The less sleep they get, the ___ it is to concentrate.", o: ["hard", "harder", "hardest"], a: 1, why: "Vế sau dùng harder." },
        { q: "Câu nào sai?", o: ["The more she works, the more she earns.", "The more she works, the most she earns.", "The longer you wait, the colder it gets."], a: 1, why: "So sánh kép dùng more ở cả hai vế, không dùng most." },
        { q: "The ___ books you read, the wider your vocabulary is.", o: ["more", "most", "many"], a: 0, why: "Vế đầu dùng more + danh từ: more books." },
        { q: "The faster you drive, the ___ dangerous it is.", o: ["more", "most", "much"], a: 0, why: "Vế sau dùng more + tính từ dài: more dangerous." }
      ]
    }
  ]);

  // ---------------- Band 6.0 — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, [
    {
      band: "Band 6.0",
      kind: "paraphrase",
      title: "Viết lại bằng not only... but also",
      prompt: "Viết lại câu giữ nguyên nghĩa, dùng cấu trúc not only... but also. / Paraphrase with not only... but also.",
      given: "Public transport is cheap. It is also good for the environment.",
      model: "Public transport is not only cheap but also good for the environment.",
      note: "Kỹ thuật này gộp hai ưu điểm vào một câu not only... but also, giúp câu viết có nhịp điệu học thuật hơn."
    },
    {
      band: "Band 6.0",
      kind: "combine",
      title: "Nối câu bằng whereas: đối chiếu hai thành phố",
      prompt: "Nối hai câu thành một câu bằng whereas. / Combine the sentences with whereas.",
      given: "City A has clean air. / City B has serious pollution.",
      model: "City A has clean air, whereas City B has serious pollution.",
      note: "Kỹ thuật này dùng whereas để đối chiếu hai sự thật trái ngược trong cùng một câu, phù hợp với Task 1 và Task 2 mức 6.0."
    }
  ]);
  CONTENT.typing.push.apply(CONTENT.typing, [
    {
      level: "Band 6.0",
      title: "Câu về làm việc nhóm và quản lý thời gian",
      sentences: [
        "Working in a team helps students share ideas and solve problems faster.",
        "However, a team only works well when every member does their part.",
        "To manage time better, I make a list of tasks every morning.",
        "First, I finish the most important task before checking my phone.",
        "Although group discussions take time, they often lead to better decisions.",
        "Whereas some students prefer to work alone, others learn best in groups.",
        "A clear plan helps a team avoid confusion and wasted time.",
        "If a member is late, the whole team should adjust the plan together.",
        "In my experience, regular short meetings keep a project on track.",
        "Good teamwork requires patience, clear communication and mutual respect."
      ]
    },
    {
      level: "Band 6.0",
      title: "Câu mô tả xu hướng công nghệ và môi trường",
      sentences: [
        "The number of people using electric cars has risen sharply in recent years.",
        "Whereas petrol cars produce harmful gases, electric cars produce far less pollution.",
        "Recycling rates in many cities have increased steadily since 2015.",
        "The amount of plastic waste, however, remains a serious problem.",
        "More households now separate their waste into different bins.",
        "Online shopping has grown rapidly, but it has also increased packaging waste.",
        "The more people shop online, the more delivery vehicles appear on the roads.",
        "Governments should encourage companies to use less plastic packaging.",
        "In conclusion, technology can help the environment only if people use it wisely.",
        "Small changes in daily habits can have a large effect over time."
      ]
    }
  ]);

  // ---------------- Band 6.5 — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, [
    {
      topic: "Làm việc sâu trong văn phòng mở",
      level: "Band 6.5",
      title: "Why Deep Work Is Hard in an Open Office",
      text: "Open-plan offices were designed to encourage communication. By removing walls, companies hoped that employees would share ideas more easily and work as a team. In practice, however, many workers report that open offices make one important kind of work much harder: deep work, the focused effort needed to solve a complex problem or write a difficult report.\n\nThe main obstacle is interruption. Research on office behaviour consistently shows that workers in open spaces are interrupted far more often than those in private rooms, by questions, phone calls and background conversations. Each interruption may last only a few minutes, but returning to a complex task can take much longer. As a result, workers often feel busy all day without making real progress on their most important tasks.\n\nNoise is a second problem, but not in the way many people assume. It is not loud noise that causes most damage, but unpredictable noise: a sudden laugh, a phone ringing nearby, or a conversation that is just clear enough to follow. The human brain is naturally drawn to speech, so even quiet talk can pull attention away from a task that requires concentration.\n\nSome companies have responded by creating quiet zones, where talking is discouraged, or by allowing employees to work from home on certain days. Others provide noise-cancelling headphones or bookable focus rooms. These measures help, but they also reveal a tension at the heart of open offices: the same design that supports quick collaboration can undermine the quiet concentration that complex work requires.\n\nThe lesson is not that open offices should be abandoned entirely. Rather, workplaces need a balance between spaces for collaboration and spaces for concentration. When employees can choose the right environment for each task, both teamwork and deep work can flourish. Without that choice, the office may look modern and collaborative while quietly reducing the quality of the work done inside it.",
      questions: [
        { type: "MC", q: "What is deep work, according to the passage?", o: ["Quick chatting with colleagues", "Focused effort to solve a complex problem or write a difficult report", "Working overtime in the evening", "Attending many meetings"], options: ["Quick chatting with colleagues", "Focused effort to solve a complex problem or write a difficult report", "Working overtime in the evening", "Attending many meetings"], a: 1, why: "Đoạn 1: deep work là nỗ lực tập trung cần thiết để giải quyết vấn đề phức tạp hoặc viết báo cáo khó." },
        { type: "TFNG", q: "Returning to a complex task after an interruption is usually quick.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 2: mỗi lần gián đoạn chỉ kéo dài vài phút, nhưng quay lại nhiệm vụ phức tạp có thể mất lâu hơn nhiều → câu phát biểu sai." },
        { type: "MATCH", q: "Which kind of noise causes most damage, according to the passage?", o: ["Constant loud music", "Unpredictable noise such as a sudden laugh or a nearby phone", "Traffic noise outside"], options: ["Constant loud music", "Unpredictable noise such as a sudden laugh or a nearby phone", "Traffic noise outside"], a: 1, why: "Đoạn 3: không phải tiếng ồn lớn gây hại nhiều nhất mà là tiếng ồn khó đoán: tiếng cười đột ngột, điện thoại reo gần đó, hay cuộc trò chuyện vừa đủ rõ để theo dõi." },
        { type: "COMP", q: "Some companies have created ___ zones, where talking is discouraged.", answer: "quiet", why: "Đoạn 4: một số công ty đã tạo ra khu vực yên tĩnh, nơi việc nói chuyện không được khuyến khích." },
        { type: "MC", q: "What is the writer's conclusion?", o: ["Open offices should be abandoned entirely", "Workplaces need a balance between collaboration and concentration spaces", "Employees should always work from home", "Noise-cancelling headphones solve the whole problem"], options: ["Open offices should be abandoned entirely", "Workplaces need a balance between collaboration and concentration spaces", "Employees should always work from home", "Noise-cancelling headphones solve the whole problem"], a: 1, why: "Đoạn 5: bài học không phải bỏ hẳn văn phòng mở, mà nơi làm việc cần cân bằng giữa không gian hợp tác và không gian tập trung." }
      ],
      translation: "Văn phòng mở được thiết kế để khuyến khích giao tiếp: bỏ tường ngăn với hy vọng nhân viên chia sẻ ý tưởng dễ hơn và làm việc nhóm. Trên thực tế, nhiều người cho rằng văn phòng mở khiến một loại công việc quan trọng khó hơn nhiều: làm việc sâu — nỗ lực tập trung để giải quyết vấn đề phức tạp hay viết báo cáo khó. Trở ngại chính là gián đoạn: nhân viên ở không gian mở bị ngắt quãng thường xuyên hơn nhiều so với phòng riêng, và quay lại nhiệm vụ phức tạp có thể mất lâu hơn nhiều, khiến họ cảm thấy bận rộn cả ngày mà không tiến triển thật sự. Vấn đề thứ hai là tiếng ồn, nhưng không phải tiếng ồn lớn mà là tiếng ồn khó đoán: tiếng cười đột ngột, điện thoại reo gần đó, hay cuộc trò chuyện vừa đủ rõ để theo dõi — não người tự nhiên bị hút về lời nói. Một số công ty đã đáp lại bằng khu vực yên tĩnh, ngày làm việc ở nhà, tai nghe chống ồn hoặc phòng tập trung đặt trước. Những biện pháp này giúp ích nhưng cũng lộ ra căng thẳng cốt lõi: cùng một thiết kế hỗ trợ hợp tác nhanh lại có thể làm suy yếu sự tập trung yên tĩnh mà công việc phức tạp cần. Bài học không phải bỏ hẳn văn phòng mở, mà cần cân bằng giữa không gian hợp tác và không gian tập trung.",
      phrases: [
        { en: "deep work", vi: "làm việc sâu, tập trung" },
        { en: "returning to a complex task", vi: "quay lại một nhiệm vụ phức tạp" },
        { en: "unpredictable noise", vi: "tiếng ồn khó đoán" },
        { en: "noise-cancelling headphones", vi: "tai nghe chống ồn" },
        { en: "a balance between collaboration and concentration", vi: "sự cân bằng giữa hợp tác và tập trung" }
      ]
    },
    {
      topic: "Nước biển thành nước uống",
      level: "Band 6.5",
      title: "How Seawater Can Become Drinking Water",
      text: "For coastal cities with little fresh water, the sea looks like an obvious solution. It is vast, it is nearby, and it never runs dry. Turning seawater into drinking water, however, is far more difficult and expensive than it first appears.\n\nThe most common method is reverse osmosis. In this process, seawater is pushed at high pressure through a very fine membrane, a thin layer with holes so small that salt molecules cannot pass through, while water molecules can. The result is fresh water on one side and very salty water, called brine, on the other side.\n\nThe main challenge is energy. Pushing water through membranes at high pressure requires large amounts of electricity. In the past, this made desalination too expensive for most cities. Recently, however, the cost has fallen, thanks to more efficient membranes and to the use of renewable energy, such as solar power, to run the plants.\n\nA second challenge is what to do with the brine. If it is poured back into the sea in large amounts, it can harm marine life, because the water near the outlet becomes much saltier than normal. Some plants now dilute the brine before release, or use it to extract useful minerals, such as magnesium and lithium.\n\nDespite these challenges, desalination is growing rapidly, particularly in dry coastal regions. Experts stress that it should not be seen as a single solution. It works best when combined with saving water, recycling wastewater and protecting natural water sources. Used in this balanced way, the sea can become a reliable backup source, rather than a wasteful replacement for careful water management.",
      questions: [
        { type: "MC", q: "What is reverse osmosis?", o: ["Boiling seawater until salt disappears", "Pushing seawater at high pressure through a fine membrane that blocks salt", "Freezing seawater and removing ice", "Mixing seawater with fresh water"], options: ["Boiling seawater until salt disappears", "Pushing seawater at high pressure through a fine membrane that blocks salt", "Freezing seawater and removing ice", "Mixing seawater with fresh water"], a: 1, why: "Đoạn 2: nước biển được đẩy với áp suất cao qua màng rất mịn mà phân tử muối không qua được, chỉ phân tử nước qua được." },
        { type: "TFNG", q: "Desalination has become cheaper recently.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 0, why: "Đoạn 3: gần đây chi phí đã giảm nhờ màng hiệu quả hơn và dùng năng lượng tái tạo như điện mặt trời để vận hành nhà máy." },
        { type: "MATCH", q: "What is brine?", o: ["Fresh water after treatment", "Very salty water left after desalination", "Water from a river"], options: ["Fresh water after treatment", "Very salty water left after desalination", "Water from a river"], a: 1, why: "Đoạn 2: kết quả là nước ngọt một bên và nước rất mặn, gọi là brine, ở bên còn lại." },
        { type: "COMP", q: "Some plants now dilute the brine before ___ or extract useful minerals from it.", answer: "release", why: "Đoạn 4: một số nhà máy pha loãng brine trước khi xả ra, hoặc dùng nó để chiết xuất khoáng chất hữu ích như magie và liti." },
        { type: "MC", q: "What do experts recommend about desalination?", o: ["Use it as the only water source", "Combine it with saving water, recycling wastewater and protecting natural sources", "Stop building desalination plants", "Use it only in rainy regions"], options: ["Use it as the only water source", "Combine it with saving water, recycling wastewater and protecting natural sources", "Stop building desalination plants", "Use it only in rainy regions"], a: 1, why: "Đoạn 5: khử mặn hiệu quả nhất khi kết hợp với tiết kiệm nước, tái chế nước thải và bảo vệ nguồn nước tự nhiên." }
      ],
      translation: "Với thành phố ven biển ít nước ngọt, biển trông như giải pháp hiển nhiên: mênh mông, ở gần và không bao giờ cạn. Nhưng biến nước biển thành nước uống khó và tốn kém hơn nhiều so với vẻ ngoài. Phương pháp phổ biến nhất là thẩm thấu ngược: nước biển được đẩy với áp suất cao qua màng rất mịn mà phân tử muối không qua được, chỉ phân tử nước qua được; kết quả là nước ngọt một bên và nước rất mặn gọi là brine ở bên còn lại. Thách thức chính là năng lượng: đẩy nước qua màng với áp suất cao cần nhiều điện, trước đây khiến khử mặn quá đắt với hầu hết thành phố; gần đây chi phí đã giảm nhờ màng hiệu quả hơn và dùng năng lượng tái tạo như điện mặt trời. Thách thức thứ hai là xử lý brine: đổ trở lại biển với lượng lớn có thể hại sinh vật biển vì nước gần cửa xả mặn hơn bình thường nhiều; một số nhà máy pha loãng brine trước khi xả hoặc dùng nó chiết xuất khoáng chất hữu ích như magie và liti. Dù vậy khử mặn đang tăng nhanh, nhất là ở vùng ven biển khô hạn; chuyên gia nhấn mạnh không nên coi đó là giải pháp duy nhất mà nên kết hợp với tiết kiệm nước, tái chế nước thải và bảo vệ nguồn nước tự nhiên.",
      phrases: [
        { en: "reverse osmosis", vi: "thẩm thấu ngược" },
        { en: "a fine membrane", vi: "màng lọc rất mịn" },
        { en: "very salty water, called brine", vi: "nước rất mặn, gọi là brine" },
        { en: "dilute the brine before release", vi: "pha loãng brine trước khi xả ra" },
        { en: "a reliable backup source", vi: "một nguồn dự phòng đáng tin cậy" }
      ]
    },
    {
      topic: "Quán cà phê sửa chữa",
      level: "Band 6.5",
      title: "The Quiet Rise of Repair Cafes",
      text: "When a toaster stops working or a chair leg breaks, most people throw the item away and buy a new one. In a growing number of towns, however, a different habit is taking hold. Once a month, volunteers open a repair cafe: a free meeting place where visitors bring broken items and learn how to fix them.\n\nThe idea is simple. Visitors sit with experienced repairers, who show them how to diagnose the problem and use basic tools. A broken lamp may need only a new wire. A jacket with a torn pocket may need only a few stitches. Many visitors are surprised to discover that the repair takes less than an hour and costs almost nothing.\n\nThe benefits go beyond saving money. Repairing an item keeps it out of landfill and reduces the demand for new products, which in turn saves materials and energy. Repair cafes also build community: neighbours meet, share skills and talk while they work. For older volunteers, the cafe is a chance to pass on practical knowledge that younger generations may never have learned.\n\nThere are, of course, limits. Some items, especially modern electronics with glued parts, are deliberately hard to repair. Volunteers cannot fix everything, and visitors sometimes leave disappointed. Safety is another concern: electrical repairs must follow clear rules, and dangerous items are turned away.\n\nNevertheless, the movement is spreading, from small villages to large cities. Supporters argue that repair cafes do more than fix toasters. They quietly challenge a throwaway culture by showing that many broken things are not really broken beyond repair. In a world that buys and discards at high speed, that small lesson may be the most valuable repair of all.",
      questions: [
        { type: "MC", q: "What is a repair cafe?", o: ["A shop that sells new tools", "A free meeting place where visitors learn to fix broken items", "A cafe that serves only repaired food", "A factory that recycles metal"], options: ["A shop that sells new tools", "A free meeting place where visitors learn to fix broken items", "A cafe that serves only repaired food", "A factory that recycles metal"], a: 1, why: "Đoạn 1: quán cà phê sửa chữa là nơi gặp gỡ miễn phí, nơi khách mang đồ hỏng tới và học cách sửa chúng." },
        { type: "TFNG", q: "Most repairs at a repair cafe take less than an hour.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 0, why: "Đoạn 2: nhiều khách ngạc nhiên khi phát hiện việc sửa chữa mất chưa tới một giờ và gần như không tốn gì." },
        { type: "MATCH", q: "Which example of a simple repair is given?", o: ["A broken lamp needing only a new wire", "A broken phone needing a new screen", "A broken car needing a new engine"], options: ["A broken lamp needing only a new wire", "A broken phone needing a new screen", "A broken car needing a new engine"], a: 0, why: "Đoạn 2: đèn hỏng có thể chỉ cần một đoạn dây mới; áo khoác rách túi có thể chỉ cần vài mũi khâu." },
        { type: "COMP", q: "Repairing an item keeps it out of ___ and reduces demand for new products.", answer: "landfill", why: "Đoạn 3: sửa chữa một món đồ giúp nó không bị đưa tới bãi chôn lấp và giảm nhu cầu sản phẩm mới." },
        { type: "MC", q: "What is the writer's final point?", o: ["Repair cafes can fix everything", "Repair cafes challenge a throwaway culture by showing many broken things can be repaired", "Repair cafes should charge high fees", "Modern electronics are easy to repair"], options: ["Repair cafes can fix everything", "Repair cafes challenge a throwaway culture by showing many broken things can be repaired", "Repair cafes should charge high fees", "Modern electronics are easy to repair"], a: 1, why: "Đoạn 5: những người ủng hộ cho rằng quán cà phê sửa chữa lặng lẽ thách thức văn hóa vứt bỏ bằng cách cho thấy nhiều đồ hỏng thật ra không hỏng tới mức không sửa được." }
      ],
      translation: "Khi máy nướng bánh mì hỏng hay chân ghế gãy, hầu hết mọi người vứt món đồ đi và mua mới. Ở ngày càng nhiều thị trấn, một thói quen khác đang hình thành: mỗi tháng một lần, tình nguyện viên mở quán cà phê sửa chữa — nơi gặp gỡ miễn phí, nơi khách mang đồ hỏng tới và học cách sửa. Ý tưởng rất đơn giản: khách ngồi cùng thợ sửa có kinh nghiệm, được chỉ cách chẩn đoán vấn đề và dùng dụng cụ cơ bản. Đèn hỏng có thể chỉ cần đoạn dây mới; áo khoác rách túi có thể chỉ cần vài mũi khâu; nhiều khách ngạc nhiên khi việc sửa mất chưa tới một giờ và gần như không tốn gì. Lợi ích vượt xa tiết kiệm tiền: sửa đồ giúp đồ không bị đưa tới bãi chôn lấp và giảm nhu cầu sản phẩm mới, từ đó tiết kiệm vật liệu và năng lượng; quán còn xây dựng cộng đồng khi hàng xóm gặp gỡ, chia sẻ kỹ năng và trò chuyện trong lúc làm việc; với tình nguyện viên lớn tuổi, đây là cơ hội truyền lại kiến thức thực tế mà thế hệ trẻ có thể chưa từng học. Tất nhiên có giới hạn: một số món, nhất là đồ điện tử hiện đại với linh kiện dán keo, cố tình khó sửa; tình nguyện viên không sửa được mọi thứ và khách đôi khi ra về thất vọng; an toàn cũng là vấn đề khi sửa điện phải theo quy tắc rõ ràng và đồ nguy hiểm bị từ chối. Tuy vậy phong trào đang lan rộng từ làng nhỏ tới thành phố lớn, và người ủng hộ cho rằng quán cà phê sửa chữa còn hơn cả sửa máy nướng bánh mì: chúng lặng lẽ thách thức văn hóa vứt bỏ.",
      phrases: [
        { en: "taking hold", vi: "đang hình thành, lan rộng" },
        { en: "diagnose the problem", vi: "chẩn đoán vấn đề" },
        { en: "keeps it out of landfill", vi: "giúp nó không bị đưa tới bãi chôn lấp" },
        { en: "a throwaway culture", vi: "văn hóa vứt bỏ" },
        { en: "beyond repair", vi: "tới mức không sửa được" }
      ]
    }
  ]);

  // ---------------- Band 6.5 — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, [
    {
      wtype: "Quy trình",
      type: "Task 1",
      band: "Band 6.5",
      title: "Quy trình: sản xuất điện từ gió ngoài khơi",
      prompt: "The diagram below shows how electricity is produced from offshore wind. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      dataDesc: "Dữ kiện của quy trình: (1) Gió thổi làm quay cánh quạt của tuabin ngoài khơi. (2) Chuyển động quay chạy máy phát điện trong thân tuabin, tạo ra điện. (3) Điện đi qua cáp ngầm dưới biển tới trạm trên bờ. (4) Trạm tăng điện áp rồi đưa vào lưới điện quốc gia, tới nhà dân và nhà máy.",
      model: "The diagram illustrates how electricity is generated from wind turbines located offshore.\n\nOverall, the process involves four main stages, from capturing wind energy at sea to delivering electricity to homes and factories on land. No fuel is burned at any stage, which makes the process relatively clean.\n\nIn the first stage, wind turns the large blades of an offshore turbine. This rotation drives a generator inside the turbine, which converts the movement into electricity. The electricity produced at sea is then sent through cables laid on the seabed towards the shore.\n\nOnce on land, the electricity enters a substation, where its voltage is increased so that it can travel efficiently over long distances. Finally, the electricity is distributed through the national grid to households and factories. In short, offshore wind transforms a natural, renewable resource into usable power through a continuous chain of conversion and transmission.",
      analysis: "Cấu trúc 4 đoạn cho Band 6.5: (1) Paraphrase đề bài. (2) Overview: bốn giai đoạn + không đốt nhiên liệu. (3) Hai giai đoạn đầu: gió quay cánh, máy phát tạo điện, cáp ngầm. (4) Hai giai đoạn cuối: trạm tăng áp, lưới điện phân phối + câu chốt khái quát hóa (transforms, continuous chain). Điểm ngôn ngữ đáng học: converts... into, laid on the seabed, voltage is increased (bị động quy trình), distributed through — từ ngữ quy trình mức 6.5.",
      phrases: [
        { en: "converts the movement into electricity", vi: "chuyển chuyển động thành điện" },
        { en: "cables laid on the seabed", vi: "cáp đặt dưới đáy biển" },
        { en: "its voltage is increased", vi: "điện áp của nó được tăng lên" },
        { en: "distributed through the national grid", vi: "phân phối qua lưới điện quốc gia" },
        { en: "a continuous chain of conversion and transmission", vi: "một chuỗi liên tục gồm chuyển đổi và truyền tải" }
      ]
    },
    {
      wtype: "Thảo luận hai chiều",
      type: "Task 2",
      band: "Band 6.5",
      title: "Thảo luận hai chiều: chính phủ hay cá nhân chịu trách nhiệm về môi trường",
      prompt: "Some people think governments should take most of the responsibility for protecting the environment, while others think individuals should take most of the responsibility. Discuss both views and give your own opinion. (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: trách nhiệm môi trường thuộc về chính phủ hay cá nhân. Dàn ý: mở bài nêu hai quan điểm; thân bài 1: vai trò chính phủ (luật, thuế, đầu tư hạ tầng); thân bài 2: vai trò cá nhân (tiêu dùng, tái chế, đi lại); kết bài: chính phủ tạo khung, cá nhân hành động trong khung đó — cả hai đều cần.",
      model: "Protecting the environment requires action at every level, but there is disagreement about who should bear most of the responsibility: governments or individuals. In my view, both are essential, but governments must take the lead by creating the rules and systems within which individuals can act effectively.\n\nThose who place responsibility on governments argue that only governments have the power to change systems. A government can introduce laws to limit pollution, tax harmful products and invest in public transport and renewable energy. Without such measures, individual efforts remain small and scattered, because people cannot easily choose green options that do not exist or are too expensive.\n\nOn the other hand, supporters of individual responsibility point out that governments cannot control daily choices. Individuals decide what to buy, how much to waste and whether to drive or cycle. If millions of people change these small habits, the total effect is enormous. Moreover, public pressure from responsible citizens often pushes governments to act in the first place.\n\nIn conclusion, the two levels of responsibility reinforce each other. Governments should set clear targets, provide affordable green choices and penalise serious polluters. Within that framework, individuals should take responsibility for their consumption, waste and travel. Neither side can succeed alone, but together they can produce lasting change.",
      analysis: "Cấu trúc 4 đoạn cho Band 6.5: (1) Mở bài nêu bất đồng + quan điểm có điều kiện (chính phủ dẫn dắt, cá nhân hành động trong khung). (2) Thân bài 1: sức mạnh hệ thống của chính phủ — luật, thuế, đầu tư; nỗ lực cá nhân rời rạc nếu thiếu hệ thống. (3) Thân bài 2: lựa chọn hằng ngày của cá nhân + áp lực công chúng thúc đẩy chính phủ. (4) Kết bài: hai cấp độ củng cố lẫn nhau + phân công cụ thể. Điểm ngôn ngữ đáng học: bear most of the responsibility, remain small and scattered, reinforce each other, penalise serious polluters — từ ngữ lập luận mức 6.5.",
      phrases: [
        { en: "bear most of the responsibility", vi: "gánh phần lớn trách nhiệm" },
        { en: "remain small and scattered", vi: "vẫn nhỏ lẻ và rời rạc" },
        { en: "reinforce each other", vi: "củng cố lẫn nhau" },
        { en: "penalise serious polluters", vi: "xử phạt những đối tượng gây ô nhiễm nghiêm trọng" },
        { en: "within that framework", vi: "trong khuôn khổ đó" }
      ]
    },
    {
      wtype: "Ý kiến",
      type: "Task 2",
      band: "Band 6.5",
      title: "Ý kiến: đại học nên dạy kỹ năng mềm ngang với chuyên môn",
      prompt: "Some people think universities should teach soft skills, such as communication and teamwork, as much as academic subjects. Others think universities should focus only on academic knowledge. Discuss both views and give your own opinion. (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: dạy kỹ năng mềm ở đại học. Dàn ý: mở bài nêu hai quan điểm; thân bài 1: ủng hộ dạy kỹ năng mềm (nhà tuyển dụng cần, làm việc nhóm, thuyết trình); thân bài 2: ủng hộ chỉ tập trung chuyên môn (thời gian có hạn, kỹ năng mềm học qua thực tế); kết bài: lồng ghép kỹ năng mềm vào môn chuyên môn thay vì môn riêng.",
      model: "There is an ongoing debate about whether universities should give soft skills, such as communication and teamwork, the same weight as academic subjects. While academic knowledge remains the core purpose of a university, I believe soft skills should be developed alongside it, rather than treated as an optional extra.\n\nAdvocates of teaching soft skills argue that employers value them as highly as technical knowledge. A graduate who can present ideas clearly, work in a team and handle disagreement is more likely to succeed at work than a graduate who knows theory but cannot communicate. Furthermore, many workplace failures are caused not by lack of knowledge, but by poor communication and weak teamwork.\n\nCritics, however, argue that university time is limited and should be devoted to deep academic study. In their view, soft skills are best learned through part-time jobs, internships and everyday life, not through lectures. They also warn that adding soft-skills courses could reduce the time available for specialist subjects, which are the main reason students attend university.\n\nIn my opinion, the best solution is integration rather than separation. Instead of creating separate courses, universities can build communication and teamwork into academic work itself: through group projects, presentations and peer feedback. This way, students develop both kinds of skills at the same time, without sacrificing academic depth.",
      analysis: "Cấu trúc 4 đoạn cho Band 6.5: (1) Mở bài nêu tranh luận + quan điểm dung hòa (phát triển song song, không phải môn tự chọn thêm). (2) Thân bài 1: nhà tuyển dụng coi trọng kỹ năng mềm ngang kiến thức kỹ thuật; thất bại nơi làm việc do giao tiếp kém. (3) Thân bài 2: phản biện — thời gian có hạn, kỹ năng mềm học qua việc làm thêm và thực tập. (4) Kết bài: giải pháp lồng ghép — dự án nhóm, thuyết trình, phản hồi bạn học. Điểm ngôn ngữ đáng học: give... the same weight as, an optional extra, devoted to, integration rather than separation — từ ngữ lập luận mức 6.5.",
      phrases: [
        { en: "give soft skills the same weight as", vi: "coi trọng kỹ năng mềm ngang với" },
        { en: "an optional extra", vi: "một phần thêm không bắt buộc" },
        { en: "devoted to deep academic study", vi: "dành cho nghiên cứu học thuật sâu" },
        { en: "integration rather than separation", vi: "lồng ghép thay vì tách riêng" },
        { en: "without sacrificing academic depth", vi: "mà không hy sinh chiều sâu học thuật" }
      ]
    }
  ]);

  // ---------------- Band 6.5 — Nhập vai (4) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, [
    {
      title: "Defending a Project Proposal in a Meeting - Bảo vệ đề xuất dự án trong cuộc họp",
      setting: "Bạn trình bày đề xuất giảm rác nhựa ở trường học trước ban giám hiệu. Một thành viên phản đối vì chi phí. Bạn bảo vệ đề xuất bằng số liệu và giải pháp tiết kiệm, rồi đề nghị thử nghiệm một tháng.",
      partner: "Thành viên ban giám hiệu",
      goal: "Trình bày đề xuất rõ ràng, đáp lại phản đối về chi phí và đề nghị thử nghiệm.",
      band: "Band 6.5",
      chunks: ["Our proposal aims to reduce plastic waste", "The main cost is for reusable bottles", "We can start with a one-month trial", "We will measure the results", "Thank you for considering our proposal"],
      turns: [
        { from: "partner", text: "Thank you for your proposal. Can you summarise the main idea?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Đề xuất của chúng tôi nhằm giảm rác nhựa ở trường bằng cách khuyến khích học sinh dùng bình nước tái sử dụng.", expect: "Our proposal aims to reduce plastic waste at school by encouraging students to use reusable bottles.", keywords: ["proposal", "reduce", "plastic", "reusable"], hint: "Our proposal aims to...", tip: "Mở đầu bảo vệ đề xuất bằng aims to + mục tiêu: ngắn gọn và mang tính học thuật.", chunks: ["Our proposal aims to reduce plastic waste"] },
        { from: "partner", text: "That sounds good, but I am worried about the cost. Who will pay for the bottles?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chi phí chính là cho bình tái sử dụng, nhưng chúng tôi có thể bắt đầu với thử nghiệm một tháng ở hai lớp trước.", expect: "The main cost is for reusable bottles, but we can start with a one-month trial in two classes first.", keywords: ["cost", "reusable", "trial", "classes"], hint: "The main cost is...", tip: "Đáp lại lo ngại về chi phí bằng but + giải pháp thu hẹp phạm vi: thử nghiệm một tháng ở hai lớp.", chunks: ["The main cost is for reusable bottles", "We can start with a one-month trial"] },
        { from: "partner", text: "A trial sounds reasonable. How will you know if it works?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng tôi sẽ đo kết quả bằng cách đếm số chai nhựa trong thùng rác mỗi tuần. Cảm ơn bạn đã cân nhắc đề xuất của chúng tôi.", expect: "We will measure the results by counting the number of plastic bottles in the bins each week. Thank you for considering our proposal.", keywords: ["measure", "results", "counting", "bottles"], hint: "We will measure the results...", tip: "Đề xuất thử nghiệm phải kèm cách đo kết quả cụ thể: đếm số chai mỗi tuần.", chunks: ["We will measure the results", "Thank you for considering our proposal"] }
      ]
    },
    {
      title: "Discussing a Research Finding with a Supervisor - Trao đổi kết quả nghiên cứu với giảng viên hướng dẫn",
      setting: "Bạn vừa phân tích khảo sát về thói quen đọc sách của sinh viên. Bạn gặp giảng viên hướng dẫn, trình bày kết quả bất ngờ, thừa nhận giới hạn của khảo sát và xin lời khuyên cho bước tiếp theo.",
      partner: "Giảng viên hướng dẫn",
      goal: "Trình bày kết quả rõ ràng, thừa nhận giới hạn và xin lời khuyên cụ thể.",
      band: "Band 6.5",
      chunks: ["The most surprising finding is", "However, our sample was quite small", "What would you suggest for the next step", "I will revise the questionnaire", "Thank you for your advice"],
      turns: [
        { from: "partner", text: "So, what did your survey find?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Kết quả đáng ngạc nhiên nhất là sinh viên đọc sách giấy nhiều hơn sách điện tử, trái với giả thuyết ban đầu của chúng tôi.", expect: "The most surprising finding is that students read paper books more than e-books, contrary to our initial hypothesis.", keywords: ["surprising", "finding", "paper", "hypothesis"], hint: "The most surprising finding is...", tip: "Trình bày kết quả nghiên cứu bằng finding is that + mệnh đề that; contrary to dùng để đối chiếu với giả thuyết.", chunks: ["The most surprising finding is"] },
        { from: "partner", text: "Interesting. Are there any limitations to your survey?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Có ạ. Tuy nhiên, mẫu của chúng tôi khá nhỏ, chỉ 80 sinh viên từ một khoa.", expect: "Yes. However, our sample was quite small, only 80 students from one department.", keywords: ["sample", "small", "students", "department"], hint: "Yes. However, our sample...", tip: "Thừa nhận giới hạn bằng However + sample was quite small là dấu hiệu của tư duy nghiên cứu trung thực.", chunks: ["However, our sample was quite small"] },
        { from: "partner", text: "That is an honest point. You could expand the sample next time." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Thầy gợi ý gì cho bước tiếp theo ạ? Tôi sẽ sửa lại bảng câu hỏi và mở rộng mẫu.", expect: "What would you suggest for the next step? I will revise the questionnaire and expand the sample.", keywords: ["suggest", "revise", "questionnaire", "expand"], hint: "What would you suggest...", tip: "Xin lời khuyên bằng What would you suggest + hành động cụ thể bạn sẽ làm (revise, expand).", chunks: ["What would you suggest for the next step", "I will revise the questionnaire", "Thank you for your advice"] }
      ]
    },
    {
      title: "Negotiating Flexible Working Hours - Đàm phán giờ làm linh hoạt",
      setting: "Bạn muốn xin làm việc từ 8 giờ sáng tới 4 giờ chiều thay vì 9 giờ tới 5 giờ để kịp đón con. Bạn gặp quản lý, nêu lý do, cam kết vẫn hoàn thành công việc và đề nghị thử nghiệm hai tuần.",
      partner: "Quản lý",
      goal: "Nêu lý do cá nhân chính đáng, cam kết hiệu quả công việc và đề nghị thử nghiệm.",
      band: "Band 6.5",
      chunks: ["I would like to discuss my working hours", "I need to pick up my child", "I will still complete all my tasks", "Could we try it for two weeks", "Thank you for considering my request"],
      turns: [
        { from: "partner", text: "Hello. What would you like to discuss today?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi muốn trao đổi về giờ làm việc của mình. Tôi cần đón con lúc 4 giờ 30 chiều.", expect: "I would like to discuss my working hours. I need to pick up my child at 4:30 in the afternoon.", keywords: ["discuss", "working", "hours", "child"], hint: "I would like to discuss...", tip: "Mở đầu đàm phán bằng I would like to discuss + chủ đề, rồi nêu lý do cụ thể ngay sau đó.", chunks: ["I would like to discuss my working hours", "I need to pick up my child"] },
        { from: "partner", text: "I understand. But will your work still be finished on time?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, tôi vẫn sẽ hoàn thành mọi nhiệm vụ. Tôi sẽ bắt đầu sớm hơn một giờ vào buổi sáng.", expect: "Yes, I will still complete all my tasks. I will start one hour earlier in the morning.", keywords: ["complete", "tasks", "earlier", "morning"], hint: "Yes, I will still complete...", tip: "Đáp lại lo ngại về hiệu quả bằng cam kết still complete + giải pháp bù giờ (start earlier).", chunks: ["I will still complete all my tasks"] },
        { from: "partner", text: "That could work. How shall we proceed?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng ta có thể thử trong hai tuần được không ạ? Cảm ơn bạn đã cân nhắc yêu cầu của tôi.", expect: "Could we try it for two weeks? Thank you for considering my request.", keywords: ["try", "weeks", "considering", "request"], hint: "Could we try it...", tip: "Đề nghị thử nghiệm có thời hạn (two weeks) giúp quản lý dễ đồng ý hơn là thay đổi vĩnh viễn ngay.", chunks: ["Could we try it for two weeks", "Thank you for considering my request"] }
      ]
    },
    {
      title: "Handling a Customer Complaint as a Team Leader - Xử lý khiếu nại khách hàng với vai trò trưởng nhóm",
      setting: "Một khách hàng phàn nàn vì đơn hàng giao trễ ba ngày và sản phẩm bị lỗi. Với vai trò trưởng nhóm, bạn xin lỗi, đề nghị đổi hàng và giao nhanh miễn phí, rồi cam kết kiểm tra quy trình.",
      partner: "Khách hàng",
      goal: "Xin lỗi chân thành, đề nghị giải pháp cụ thể và cam kết cải thiện.",
      band: "Band 6.5",
      chunks: ["I sincerely apologise for the delay", "We will replace the faulty item", "We will deliver the replacement free of charge", "I will look into our delivery process", "Thank you for your patience"],
      turns: [
        { from: "partner", text: "I am very unhappy. My order arrived three days late, and the item is faulty." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi thành thật xin lỗi vì sự chậm trễ và bất tiện này. Tôi hiểu điều này gây khó chịu như thế nào.", expect: "I sincerely apologise for the delay and the inconvenience. I understand how frustrating this is.", keywords: ["apologise", "delay", "inconvenience", "frustrating"], hint: "I sincerely apologise...", tip: "Xin lỗi với vai trò trưởng nhóm dùng sincerely apologise + nêu rõ delay và inconvenience, rồi thừa nhận cảm xúc khách hàng.", chunks: ["I sincerely apologise for the delay"] },
        { from: "partner", text: "What are you going to do about it?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng tôi sẽ đổi món hàng lỗi và giao hàng thay thế miễn phí vào ngày mai.", expect: "We will replace the faulty item and deliver the replacement free of charge tomorrow.", keywords: ["replace", "faulty", "deliver", "replacement"], hint: "We will replace...", tip: "Giải pháp phải cụ thể: đổi hàng gì, giao khi nào, có mất phí không (free of charge).", chunks: ["We will replace the faulty item", "We will deliver the replacement free of charge"] },
        { from: "partner", text: "That is acceptable. But how will you prevent this next time?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi sẽ kiểm tra quy trình giao hàng của chúng tôi và báo lại cho bạn. Cảm ơn bạn đã kiên nhẫn.", expect: "I will look into our delivery process and follow up with you. Thank you for your patience.", keywords: ["look", "delivery", "process", "patience"], hint: "I will look into...", tip: "Kết thúc xử lý khiếu nại bằng cam kết cải thiện quy trình (look into) + follow up + cảm ơn sự kiên nhẫn.", chunks: ["I will look into our delivery process", "Thank you for your patience"] }
      ]
    }
  ]);

  // ---------------- Band 6.5 — Nghe dài (3) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, [
    {
      section: "Section 3",
      band: "Band 6.5",
      topic: "Nhóm sinh viên bàn về thí nghiệm tiết kiệm nước ở ký túc xá",
      text: "A: How is your water-saving experiment going? B: It is going quite well. We installed water-saving shower heads in 40 rooms in the dormitory last month. A: Have you seen any difference yet? B: Yes. In the first two weeks, water use in those rooms fell by about 20 percent compared with the same period last year. A: That is impressive. Did students notice any change in water pressure? B: Some students said the pressure felt a little lower at first, but most of them got used to it within a few days. A: What about the cost? B: Each shower head costs 150000 dong, so the total cost was 6 million dong. We think the dormitory will save that amount in water bills within one year. A: That sounds like a good investment. What is the next step? B: We plan to survey the students about their experience and then write a report for the dormitory manager. If the results are positive, the manager may install the shower heads in all 200 rooms. A: I hope the project expands. It is a simple idea with a clear benefit.",
      questions: [
        { type: "MC", q: "How many rooms received water-saving shower heads?", o: ["20 rooms", "40 rooms", "200 rooms", "80 rooms"], a: 1, why: "Nhóm đã lắp vòi sen tiết kiệm nước ở 40 phòng trong ký túc xá tháng trước." },
        { type: "MC", q: "By how much did water use fall in the first two weeks?", o: ["By about 10 percent", "By about 20 percent", "By about 30 percent", "By about 40 percent"], a: 1, why: "Trong hai tuần đầu, lượng nước dùng ở các phòng đó giảm khoảng 20% so với cùng kỳ năm ngoái." },
        { type: "MATCH", q: "How long will it take to recover the total cost?", o: ["Within one month", "Within six months", "Within one year"], a: 2, why: "Tổng chi phí 6 triệu đồng, và nhóm nghĩ ký túc xá sẽ tiết kiệm được số tiền đó trong hóa đơn nước trong vòng một năm." },
        { type: "COMP", q: "Each shower head costs ___ dong.", answer: "150000", why: "Mỗi vòi sen giá 150000 đồng, tổng chi phí là 6 triệu đồng cho 40 phòng." },
        { type: "TF", q: "The manager may install the shower heads in all 200 rooms if results are positive.", o: ["True", "False"], a: 0, why: "Câu này đúng vì nếu kết quả tích cực, quản lý có thể lắp vòi sen ở cả 200 phòng." }
      ]
    },
    {
      section: "Section 4",
      band: "Band 6.5",
      topic: "Bài giảng về trí tuệ nhân tạo trong tuyển dụng",
      text: "Today, I would like to discuss a growing trend in recruitment: the use of artificial intelligence to screen job applications. In many large companies, the first stage of hiring is now handled by software, not by people. The software scans CVs for keywords, checks qualifications and ranks candidates before any human sees the applications. Supporters argue that this process is faster and fairer. A computer, they say, does not get tired and does not favour candidates from a particular university. It can review thousands of applications in a few hours, which saves a great deal of time. However, critics raise serious concerns. The software learns from past hiring data, and if that data reflects old biases, the software may repeat them. For example, if a company hired mostly men in the past, the system may rank male candidates higher without any human intending this. There is also a lack of transparency: candidates often do not know why they were rejected. In conclusion, artificial intelligence can support recruitment, but it should not make final decisions alone. Human judgement remains essential, especially when fairness and individual circumstances are at stake.",
      questions: [
        { type: "MC", q: "What does recruitment software do first?", o: ["Interview candidates", "Scan CVs for keywords, check qualifications and rank candidates", "Check references", "Negotiate salaries"], a: 1, why: "Phần mềm quét CV tìm từ khóa, kiểm tra bằng cấp và xếp hạng ứng viên trước khi con người xem hồ sơ." },
        { type: "MC", q: "What advantage do supporters mention?", o: ["It is cheaper than human staff", "It is faster and does not get tired or favour one university", "It can interview candidates", "It always finds the best candidate"], a: 1, why: "Người ủng hộ cho rằng quy trình này nhanh hơn và công bằng hơn: máy tính không mệt và không thiên vị ứng viên từ một trường đại học cụ thể." },
        { type: "MATCH", q: "What risk is mentioned about past hiring data?", o: ["It is too large to store", "It may reflect old biases that the software repeats", "It is always out of date"], a: 1, why: "Phần mềm học từ dữ liệu tuyển dụng quá khứ, và nếu dữ liệu đó phản ánh thiên kiến cũ, phần mềm có thể lặp lại chúng." },
        { type: "COMP", q: "Candidates often do not know why they were ___.", answer: "rejected", why: "Bài giảng nói thiếu minh bạch: ứng viên thường không biết vì sao họ bị loại." },
        { type: "TF", q: "The lecturer concludes that AI should make final hiring decisions alone.", o: ["True", "False"], a: 1, why: "Câu này sai vì kết luận là AI có thể hỗ trợ tuyển dụng nhưng không nên tự đưa ra quyết định cuối cùng; phán đoán con người vẫn thiết yếu." }
      ]
    },
    {
      section: "Section 2",
      band: "Band 6.5",
      topic: "Giới thiệu khóa đào tạo kỹ năng thuyết trình cho nhân viên",
      text: "Good afternoon, everyone. I would like to tell you about a new training course on presentation skills for staff in our company. The course runs for six weeks, with one two-hour session every Wednesday afternoon, starting on the 5th of May. Each session focuses on a different skill. In the first two weeks, participants learn how to structure a talk with a clear opening, main points and conclusion. In weeks three and four, they practise voice control, eye contact and body language. In the final two weeks, they give a short presentation to the group and receive detailed feedback. The course is limited to 20 participants, so please register early. The fee is 2 million dong, but the company will pay half for staff who complete the course. To register, please send an email to the training team before the 20th of April, with your name, department and one topic you would like to present. I hope many of you will join us.",
      questions: [
        { type: "MC", q: "How often are the training sessions?", o: ["Every day", "Once a week on Wednesday afternoons", "Twice a week", "Once a month"], a: 1, why: "Khóa học kéo dài sáu tuần, mỗi chiều thứ Tư một buổi hai giờ, bắt đầu ngày 5 tháng 5." },
        { type: "MC", q: "What do participants practise in weeks three and four?", o: ["Structuring a talk", "Voice control, eye contact and body language", "Writing reports", "Using presentation software"], a: 1, why: "Tuần ba và bốn, học viên luyện kiểm soát giọng nói, giao tiếp bằng mắt và ngôn ngữ cơ thể." },
        { type: "MATCH", q: "How many participants can join the course?", o: ["10 participants", "20 participants", "30 participants"], a: 1, why: "Khóa học giới hạn 20 học viên nên cần đăng ký sớm." },
        { type: "COMP", q: "To register, send an email before the 20th of ___.", answer: "April", why: "Để đăng ký, gửi email cho nhóm đào tạo trước ngày 20 tháng 4, kèm tên, phòng ban và một chủ đề muốn thuyết trình." },
        { type: "TF", q: "The company will pay the full fee for all staff.", o: ["True", "False"], a: 1, why: "Câu này sai vì công ty chỉ trả một nửa học phí cho nhân viên hoàn thành khóa học, không phải toàn bộ." }
      ]
    }
  ]);

  // ---------------- Band 6.5 — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, [
    {
      partNum: 1,
      topicStd: "Công nghệ và truyền thông",
      part: "Part 1",
      topic: "Social Media Use - Dùng mạng xã hội",
      band: "Band 6.5",
      lines: [
        { who: "Examiner", en: "How often do you use social media?", vi: "Bạn dùng mạng xã hội thường xuyên như thế nào?" },
        { who: "Candidate", en: "I use it every day, mainly to keep in touch with friends and to follow news about technology. However, I try to limit myself to about one hour in the evening.", vi: "Tôi dùng mỗi ngày, chủ yếu để giữ liên lạc với bạn bè và theo dõi tin tức công nghệ. Tuy nhiên, tôi cố gắng giới hạn khoảng một giờ vào buổi tối." },
        { who: "Examiner", en: "Do you think social media has more advantages or disadvantages for young people?", vi: "Bạn nghĩ mạng xã hội có nhiều ưu điểm hay nhược điểm hơn với người trẻ?" },
        { who: "Candidate", en: "I think it depends on how people use it. It can help young people learn and connect, but it can also waste a lot of time and affect their confidence if they compare themselves with others too much.", vi: "Tôi nghĩ điều đó tùy thuộc vào cách mọi người dùng nó. Nó có thể giúp người trẻ học hỏi và kết nối, nhưng cũng có thể lãng phí nhiều thời gian và ảnh hưởng tới sự tự tin nếu họ so sánh bản thân với người khác quá nhiều." },
        { who: "Examiner", en: "Has your use of social media changed in recent years?", vi: "Việc dùng mạng xã hội của bạn có thay đổi trong những năm gần đây không?" },
        { who: "Candidate", en: "Yes, it has. I used to scroll without thinking, but now I am more selective. I unfollow accounts that make me feel stressed and follow accounts that teach me something useful.", vi: "Có, đã thay đổi. Trước đây tôi thường lướt vô thức, nhưng giờ tôi chọn lọc hơn. Tôi bỏ theo dõi các tài khoản khiến tôi căng thẳng và theo dõi các tài khoản dạy tôi điều gì đó hữu ích." }
      ],
      quiz: [
        { q: "Candidate giới hạn dùng mạng xã hội trong bao lâu mỗi tối?", o: ["Khoảng 30 phút", "Khoảng một giờ", "Khoảng ba giờ"], a: 1, why: "Candidate nói: I try to limit myself to about one hour in the evening." },
        { q: "Theo Candidate, mạng xã hội ảnh hưởng tới sự tự tin khi nào?", o: ["Khi dùng để học tập", "Khi so sánh bản thân với người khác quá nhiều", "Khi dùng để giữ liên lạc"], a: 1, why: "Candidate nói: it can affect their confidence if they compare themselves with others too much." },
        { q: "Từ 'selective' trong bài gần nghĩa với từ nào?", o: ["chọn lọc", "vô thức", "thường xuyên"], a: 0, why: "Selective nghĩa là có chọn lọc — now I am more selective." }
      ]
    },
    {
      partNum: 2,
      topicStd: "Bản thân và thay đổi",
      part: "Part 2",
      topic: "Describe a change you would like to make in your daily routine - Mô tả một thay đổi bạn muốn thực hiện trong thói quen hằng ngày",
      band: "Band 6.5",
      lines: [
        { who: "Cue card", en: "Describe a change you would like to make in your daily routine. You should say: what the change is, why you want to make it, how you plan to make it, and explain how it would improve your life.", vi: "Hãy mô tả một thay đổi bạn muốn thực hiện trong thói quen hằng ngày. Bạn nên nói: thay đổi đó là gì, vì sao bạn muốn thực hiện nó, bạn dự định thực hiện nó như thế nào, và giải thích nó sẽ cải thiện cuộc sống của bạn ra sao." },
        { who: "Candidate", en: "I would like to change my evening routine by going to bed earlier and reading instead of using my phone.", vi: "Tôi muốn thay đổi thói quen buổi tối bằng cách đi ngủ sớm hơn và đọc sách thay vì dùng điện thoại." },
        { who: "Candidate", en: "At the moment, I often stay up late watching videos, and I feel tired and unfocused the next morning.", vi: "Hiện tại tôi thường thức khuya xem video, và sáng hôm sau tôi cảm thấy mệt mỏi và khó tập trung." },
        { who: "Candidate", en: "My plan is simple: I will put my phone in another room at 10 o'clock and read for 30 minutes before sleep. I will also set a regular wake-up time.", vi: "Kế hoạch của tôi rất đơn giản: tôi sẽ để điện thoại ở phòng khác lúc 10 giờ và đọc sách 30 phút trước khi ngủ. Tôi cũng sẽ đặt một giờ thức dậy cố định." },
        { who: "Candidate", en: "If I succeed, I will sleep better, concentrate better at work and feel more energetic during the day.", vi: "Nếu tôi thành công, tôi sẽ ngủ ngon hơn, tập trung tốt hơn trong công việc và cảm thấy tràn đầy năng lượng hơn trong ngày." }
      ],
      quiz: [
        { q: "Candidate muốn thay đổi thói quen buổi tối như thế nào?", o: ["Xem nhiều video hơn", "Đi ngủ sớm hơn và đọc sách thay vì dùng điện thoại", "Thức khuya hơn"], a: 1, why: "Candidate nói: going to bed earlier and reading instead of using my phone." },
        { q: "Candidate sẽ để điện thoại ở đâu lúc 10 giờ?", o: ["Dưới gối", "Ở phòng khác", "Trong túi áo"], a: 1, why: "Candidate nói: I will put my phone in another room at 10 o'clock." },
        { q: "Từ 'unfocused' trong bài gần nghĩa với từ nào?", o: ["khó tập trung", "tràn đầy năng lượng", "buồn ngủ"], a: 0, why: "Unfocused nghĩa là khó tập trung, không tập trung được." }
      ]
    },
    {
      partNum: 3,
      topicStd: "Giáo dục và việc làm",
      part: "Part 3",
      topic: "Education and the Job Market - Giáo dục và thị trường việc làm",
      band: "Band 6.5",
      lines: [
        { who: "Examiner", en: "Do you think a university degree is still necessary to get a good job?", vi: "Bạn có nghĩ bằng đại học vẫn cần thiết để có công việc tốt không?" },
        { who: "Candidate", en: "In many fields, such as medicine and engineering, a degree is still essential. However, in areas like technology and design, employers increasingly value a strong portfolio and practical experience as much as a degree.", vi: "Ở nhiều lĩnh vực như y học và kỹ thuật, bằng cấp vẫn thiết yếu. Tuy nhiên, ở các lĩnh vực như công nghệ và thiết kế, nhà tuyển dụng ngày càng coi trọng hồ sơ năng lực tốt và kinh nghiệm thực tế ngang với bằng cấp." },
        { who: "Examiner", en: "How should schools prepare students for jobs that do not exist yet?", vi: "Trường học nên chuẩn bị cho học sinh những công việc chưa tồn tại như thế nào?" },
        { who: "Candidate", en: "Schools should focus less on memorising facts and more on teaching students how to learn, adapt and solve new problems. These skills remain useful even when specific jobs disappear.", vi: "Trường học nên ít tập trung vào ghi nhớ sự kiện hơn và tập trung nhiều hơn vào việc dạy học sinh cách học, thích nghi và giải quyết vấn đề mới. Những kỹ năng này vẫn hữu ích ngay cả khi công việc cụ thể biến mất." },
        { who: "Examiner", en: "Do you think people will need to change careers more often in the future?", vi: "Bạn có nghĩ mọi người sẽ cần đổi nghề thường xuyên hơn trong tương lai không?" },
        { who: "Candidate", en: "Yes, I think so. As technology changes rapidly, some jobs will disappear and new ones will appear. People who are willing to retrain and learn new skills will adapt more easily.", vi: "Vâng, tôi nghĩ vậy. Khi công nghệ thay đổi nhanh chóng, một số công việc sẽ biến mất và công việc mới sẽ xuất hiện. Những người sẵn sàng đào tạo lại và học kỹ năng mới sẽ thích nghi dễ dàng hơn." }
      ],
      quiz: [
        { q: "Theo Candidate, ở lĩnh vực nào nhà tuyển dụng coi trọng hồ sơ năng lực ngang bằng cấp?", o: ["Y học và kỹ thuật", "Công nghệ và thiết kế", "Luật và tài chính"], a: 1, why: "Candidate nói: in areas like technology and design, employers increasingly value a strong portfolio and practical experience as much as a degree." },
        { q: "Trường học nên tập trung dạy học sinh điều gì, theo Candidate?", o: ["Ghi nhớ sự kiện", "Cách học, thích nghi và giải quyết vấn đề mới", "Chỉ học ngoại ngữ"], a: 1, why: "Candidate nói: teaching students how to learn, adapt and solve new problems." },
        { q: "Cụm 'willing to retrain' có nghĩa là gì?", o: ["sẵn sàng đào tạo lại", "không muốn học thêm", "muốn nghỉ việc"], a: 0, why: "Willing to retrain nghĩa là sẵn sàng đào tạo lại." }
      ]
    }
  ]);

  // ---------------- Band 6.5 — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, [
    {
      fam: "Câu điều kiện và giả định",
      hook: "Muốn ước về hiện tại bằng quá khứ, chỉ cần wish + quá khứ đơn: I wish I had more time.",
      level: "Band 6.5",
      name: "Câu giả định với wish ở hiện tại và quá khứ",
      explain: "Nhìn hai câu này trước nhé: I wish I had more time. (Ước gì tôi có nhiều thời gian hơn.) I wish I had started earlier. (Ước gì tôi đã bắt đầu sớm hơn.) Sau ví dụ là quy tắc: wish + quá khứ đơn diễn tả ước muốn trái với hiện tại (had more time, trong khi thực tế là không có nhiều thời gian). Wish + quá khứ hoàn thành (had started) diễn tả sự tiếc nuối về quá khứ, việc đã không xảy ra. Chú ý: với wish, ngôi I/he/she dùng were trong văn trang trọng (I wish I were taller), nhưng was cũng được chấp nhận trong văn nói.",
      examples: ["I wish I had more time.", "I wish I had started earlier.", "I wish I were taller."],
      tip: "Hãy nhớ công thức lùi một thì: ước hiện tại thì lùi về quá khứ đơn, tiếc quá khứ thì lùi về quá khứ hoàn thành.",
      model: "A: Are you happy with your English? B: Not really. I wish I spoke more fluently. I wish I had practised speaking every day last year.",
      modelVi: "A: Bạn có hài lòng với tiếng Anh của mình không? B: Không hẳn. Ước gì tôi nói trôi chảy hơn. Ước gì năm ngoái tôi đã luyện nói mỗi ngày.",
      quiz: [
        { q: "I wish I ___ more time.", o: ["have", "had", "has"], a: 1, why: "Ước về hiện tại dùng quá khứ đơn: had." },
        { q: "I wish I ___ started earlier.", o: ["have", "had", "has"], a: 1, why: "Tiếc về quá khứ dùng quá khứ hoàn thành: had started." },
        { q: "I wish I ___ taller.", o: ["am", "were", "be"], a: 1, why: "Với wish, dạng trang trọng là were: I wish I were taller." },
        { q: "She wishes she ___ speak French.", o: ["can", "could", "cans"], a: 1, why: "Ước về khả năng ở hiện tại dùng could." },
        { q: "Chọn câu đúng:", o: ["I wish I have more money.", "I wish I had more money.", "I wish I has more money."], a: 1, why: "Ước hiện tại lùi về quá khứ đơn: had." },
        { q: "Câu nào diễn tả tiếc nuối về quá khứ?", o: ["I wish I had more time.", "I wish I had studied harder.", "I wish I were rich."], a: 1, why: "Had studied là quá khứ hoàn thành, diễn tả tiếc nuối về việc đã không học chăm hơn." },
        { q: "I wish it ___ rain tomorrow.", o: ["does not", "would not", "did not"], a: 1, why: "Ước về tương lai, phàn nàn về thời tiết, dùng would not." },
        { q: "He wishes he ___ not missed the bus yesterday.", o: ["has", "had", "have"], a: 1, why: "Tiếc về hôm qua dùng quá khứ hoàn thành: had not missed." }
      ]
    },
    {
      fam: "Câu tường thuật",
      hook: "Muốn tường thuật ý kiến một cách học thuật, đừng chỉ dùng said — hãy dùng argue, claim, suggest: Researchers argue that...",
      level: "Band 6.5",
      name: "Câu tường thuật với động từ tường thuật đa dạng",
      explain: "Nhìn hai câu này trước nhé: Researchers argue that sleep improves memory. (Các nhà nghiên cứu cho rằng giấc ngủ cải thiện trí nhớ.) The report suggests that cities should invest in cycling lanes. (Báo cáo đề xuất rằng thành phố nên đầu tư vào làn đường xe đạp.) Sau ví dụ là quy tắc: động từ tường thuật mang sắc thái riêng — argue là lập luận có bằng chứng, claim là khẳng định (có thể chưa chứng minh), suggest là đề xuất, warn là cảnh báo. Sau các động từ này thường là mệnh đề that. Chọn đúng động từ giúp bài viết Task 2 và bài nói Part 3 nghe học thuật và chính xác hơn là chỉ dùng said.",
      examples: ["Researchers argue that sleep improves memory.", "The report suggests that cities should invest in cycling lanes.", "Critics warn that the plan may increase costs."],
      tip: "Hãy tưởng tượng mỗi động từ tường thuật là một mức độ chắc chắn khác nhau: suggest nhẹ nhất, argue mạnh hơn, warn mang tính cảnh báo.",
      model: "A recent study claims that short naps improve concentration. However, doctors warn that long naps can disturb night sleep.",
      modelVi: "Một nghiên cứu gần đây khẳng định rằng giấc ngủ ngắn cải thiện sự tập trung. Tuy nhiên, các Bác sĩ cảnh báo rằng ngủ trưa dài có thể làm rối loạn giấc ngủ ban đêm.",
      quiz: [
        { q: "Researchers ___ that sleep improves memory.", o: ["argue", "argues", "arguing"], a: 0, why: "Chủ ngữ số nhiều researchers dùng argue." },
        { q: "The report ___ that cities should invest in cycling lanes.", o: ["suggest", "suggests", "suggesting"], a: 1, why: "Chủ ngữ số ít report dùng suggests." },
        { q: "Critics ___ that the plan may increase costs.", o: ["warn", "warns", "warning"], a: 0, why: "Chủ ngữ số nhiều critics dùng warn." },
        { q: "Động từ nào mang nghĩa cảnh báo?", o: ["suggest", "claim", "warn"], a: 2, why: "Warn nghĩa là cảnh báo." },
        { q: "Động từ nào mang nghĩa đề xuất?", o: ["argue", "suggest", "warn"], a: 1, why: "Suggest nghĩa là đề xuất." },
        { q: "Chọn câu đúng:", o: ["The study claims that naps help.", "The study claim that naps help.", "The study claiming that naps help."], a: 0, why: "Chủ ngữ số ít study dùng claims." },
        { q: "Doctors ___ that long naps can disturb night sleep.", o: ["warn", "warns", "warning"], a: 0, why: "Chủ ngữ số nhiều doctors dùng warn." },
        { q: "A recent study ___ that short naps improve concentration.", o: ["claim", "claims", "claiming"], a: 1, why: "Chủ ngữ số ít study dùng claims." }
      ]
    }
  ]);

  // ---------------- Band 6.5 — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, [
    {
      band: "Band 6.5",
      kind: "paraphrase",
      title: "Viết lại bằng although thành despite",
      prompt: "Viết lại câu giữ nguyên nghĩa, đổi although thành despite. / Paraphrase although with despite.",
      given: "Although it was raining, we went for a walk.",
      model: "Despite the rain, we went for a walk.",
      note: "Kỹ thuật này đổi mệnh đề although + câu thành despite + danh từ: although it was raining thành despite the rain."
    },
    {
      band: "Band 6.5",
      kind: "order",
      title: "Sắp xếp đoạn lập luận có phản biện",
      prompt: "Sắp xếp các câu thành đoạn lập luận có phản biện. / Put the sentences in a logical argument order.",
      given: "However, this view ignores the cost. / Some people argue that electric cars are the answer. / Therefore, a balanced policy is needed.",
      model: "Some people argue that electric cars are the answer. However, this view ignores the cost. Therefore, a balanced policy is needed.",
      note: "Kỹ thuật này xếp đoạn lập luận theo trình tự: nêu quan điểm, phản biện bằng however, rồi kết luận bằng therefore."
    }
  ]);
  CONTENT.typing.push.apply(CONTENT.typing, [
    {
      level: "Band 6.5",
      title: "Câu lập luận có nhượng bộ và bằng chứng",
      sentences: [
        "Although electric cars are expensive, they are becoming more popular every year.",
        "However, this view ignores the high cost of building charging stations.",
        "Researchers argue that short naps can improve concentration in the afternoon.",
        "Nevertheless, long naps may disturb sleep at night and should be avoided.",
        "What matters most is not speed but the quality of the final result.",
        "Having finished the report, she presented her findings to the whole team.",
        "If I had studied harder at school, I would have more choices now.",
        "The evidence suggests that regular exercise reduces stress and improves memory.",
        "On the whole, the benefits of the new policy outweigh its drawbacks.",
        "Critics warn that the plan may increase costs for small businesses."
      ]
    },
    {
      level: "Band 6.5",
      title: "Câu về công nghệ và việc làm tương lai",
      sentences: [
        "Artificial intelligence is changing the way companies recruit new staff.",
        "Software can now scan thousands of CVs in a few hours.",
        "However, human judgement remains essential when fairness is at stake.",
        "Jobs that require creativity and care are less likely to disappear.",
        "Workers who are willing to retrain will adapt more easily to change.",
        "Remote work has made it possible to hire people from different countries.",
        "Nevertheless, remote teams need clear communication to work well together.",
        "In the future, lifelong learning will become a normal part of working life.",
        "Companies that invest in training keep their staff longer and perform better.",
        "Technology should support workers rather than replace them entirely."
      ]
    }
  ]);

  // ---------------- Band 7.0 — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, [
    {
      topic: "Thuật toán định hình những gì chúng ta đọc",
      level: "Band 7.0",
      title: "How Algorithms Shape What We Read",
      text: "Most readers believe they choose what to read. In practice, a large part of that choice is made for them, by algorithms that decide which articles, videos and posts appear first on their screens. These systems do not simply reflect taste; they actively shape it, by showing us more of what we have already looked at and less of what we have not.\n\nThe mechanism is straightforward. When a reader clicks on an article, watches a video to the end or lingers on a post, the system records this as a sign of interest. It then recommends similar content, on the assumption that past behaviour predicts future preference. Over time, the reader's feed becomes narrower, not because the reader has become less curious, but because the system has learned to play safe.\n\nThis narrowing has subtle consequences. A reader who follows political news from one perspective may gradually see fewer opposing views, not because those views have disappeared, but because the algorithm has judged them less likely to attract a click. The result is not censorship in the traditional sense; no one has banned the opposing articles. Yet the practical effect is similar: the reader encounters a smaller, more agreeable world.\n\nDefenders of these systems argue that personalisation is a service, not a threat. With millions of articles published every day, they say, readers need help to find what matters to them. Without filtering, the sheer volume of information would be overwhelming. From this perspective, the algorithm is a helpful guide, not a hidden editor.\n\nCritics respond that a guide which only shows familiar paths is a poor guide. They argue that a healthy information diet, like a healthy food diet, requires variety, including material that challenges existing views. Some propose simple remedies: a button to see a random selection, or a feed that deliberately mixes perspectives. Whether such remedies will be adopted depends less on technology than on incentives. As long as platforms earn money from attention, they will favour content that keeps readers clicking, even if that content narrows what readers see.",
      questions: [
        { type: "MC", q: "What is the main argument of the passage?", o: ["Algorithms simply reflect readers' taste", "Algorithms actively shape what readers see by favouring familiar content", "Readers have become less curious", "Opposing views have been banned"], options: ["Algorithms simply reflect readers' taste", "Algorithms actively shape what readers see by favouring familiar content", "Readers have become less curious", "Opposing views have been banned"], a: 1, why: "Đoạn 1: thuật toán không chỉ phản ánh thị hiếu mà còn chủ động định hình nó bằng cách cho thấy nhiều hơn những gì ta đã xem và ít hơn những gì ta chưa xem." },
        { type: "TFNG", q: "The narrowing of a feed happens because readers have become less curious.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 2: nguồn tin trở nên hẹp hơn không phải vì người đọc kém tò mò hơn mà vì hệ thống đã học cách chơi an toàn." },
        { type: "MATCH", q: "Which remedy do critics propose?", o: ["Banning personalised feeds", "A button to see a random selection or a feed mixing perspectives", "Charging readers for news"], options: ["Banning personalised feeds", "A button to see a random selection or a feed mixing perspectives", "Charging readers for news"], a: 1, why: "Đoạn 5: một số người đề xuất biện pháp đơn giản như nút xem lựa chọn ngẫu nhiên hoặc nguồn tin cố tình trộn nhiều góc nhìn." },
        { type: "COMP", q: "Defenders argue that without filtering, the sheer ___ of information would be overwhelming.", answer: "volume", why: "Đoạn 4: người bảo vệ hệ thống nói rằng nếu không lọc, khối lượng thông tin khổng lồ sẽ gây choáng ngợp." },
        { type: "MC", q: "Why might platforms resist remedies, according to the last paragraph?", o: ["Because the technology does not exist", "Because they earn money from attention and favour content that keeps readers clicking", "Because readers oppose random feeds", "Because governments forbid changes"], options: ["Because the technology does not exist", "Because they earn money from attention and favour content that keeps readers clicking", "Because readers oppose random feeds", "Because governments forbid changes"], a: 1, why: "Đoạn 5: chỉ cần nền tảng còn kiếm tiền từ sự chú ý, chúng sẽ ưu tiên nội dung giữ chân người đọc nhấp tiếp, ngay cả khi nội dung đó thu hẹp những gì người đọc thấy." }
      ],
      translation: "Hầu hết độc giả tin rằng họ tự chọn những gì mình đọc, nhưng trên thực tế phần lớn lựa chọn đó do thuật toán quyết định: thuật toán chọn bài viết, video và bài đăng nào xuất hiện trước trên màn hình. Các hệ thống này không chỉ phản ánh thị hiếu mà còn chủ động định hình thị hiếu bằng cách cho thấy nhiều hơn những gì ta đã xem và ít hơn những gì ta chưa xem. Cơ chế rất thẳng: khi độc giả nhấp vào bài viết, xem hết video hay dừng lâu ở một bài đăng, hệ thống ghi nhận đó là dấu hiệu quan tâm rồi đề xuất nội dung tương tự, giả định hành vi quá khứ dự đoán sở thích tương lai; theo thời gian nguồn tin trở nên hẹp hơn không phải vì độc giả kém tò mò mà vì hệ thống học cách chơi an toàn. Hệ quả tinh tế là độc giả theo dõi tin chính trị từ một góc nhìn có thể dần thấy ít quan điểm đối lập hơn, không phải vì các quan điểm đó biến mất mà vì thuật toán đánh giá chúng ít khả năng thu hút cú nhấp; kết quả không phải kiểm duyệt truyền thống nhưng hiệu quả thực tế tương tự: độc giả gặp một thế giới nhỏ hơn và dễ chịu hơn. Người bảo vệ hệ thống cho rằng cá nhân hóa là dịch vụ chứ không phải mối đe dọa: với hàng triệu bài viết mỗi ngày, độc giả cần trợ giúp tìm điều quan trọng; nếu không lọc, khối lượng thông tin khổng lồ sẽ gây choáng ngợp. Người phê bình đáp lại rằng hướng dẫn viên chỉ cho thấy lối quen thuộc là hướng dẫn viên tồi: chế độ thông tin lành mạnh như chế độ ăn lành mạnh cần đa dạng, kể cả tài liệu thách thức quan điểm hiện có; một số đề xuất nút xem ngẫu nhiên hoặc nguồn tin trộn góc nhìn. Việc các biện pháp này có được áp dụng hay không phụ thuộc ít vào công nghệ hơn vào động lực kinh tế: chỉ cần nền tảng kiếm tiền từ sự chú ý, chúng sẽ ưu tiên nội dung giữ chân người đọc.",
      phrases: [
        { en: "actively shape taste", vi: "chủ động định hình thị hiếu" },
        { en: "play safe", vi: "chơi an toàn" },
        { en: "a smaller, more agreeable world", vi: "một thế giới nhỏ hơn và dễ chịu hơn" },
        { en: "the sheer volume of information", vi: "khối lượng thông tin khổng lồ" },
        { en: "a healthy information diet", vi: "chế độ thông tin lành mạnh" }
      ]
    },
    {
      topic: "Kinh tế của việc giữ lại tòa nhà cũ",
      level: "Band 7.0",
      title: "The Economics of Keeping Old Buildings",
      text: "When a city decides what to do with an old building, the argument is usually framed as a choice between history and progress. Preservationists speak of heritage and identity; developers speak of jobs and housing. In economic terms, however, the choice is rarely so simple, because old buildings carry costs and benefits that are easy to overlook.\n\nThe most obvious cost is maintenance. Old structures often need specialist repairs, from replacing original timber to strengthening foundations, and these repairs can be far more expensive than building anew. In addition, old buildings may be less energy-efficient, with thin walls and single-glazed windows that lose heat in winter. For a developer, demolition followed by new construction can therefore look like the rational option.\n\nYet demolition also has hidden costs. The first is environmental: demolishing a building wastes the energy and materials already invested in it, often called embodied energy, and sends tonnes of rubble to landfill. A new building, however efficient, must first repay this environmental debt before it can claim to be greener than the building it replaced.\n\nThe second hidden cost is economic in a broader sense. Old buildings often attract visitors, support small businesses and give a district a distinctive character that new developments struggle to imitate. A street of uniform glass towers may offer modern offices, but it rarely offers the sense of place that draws tourists, artists and independent shops. When that character is lost, the long-term economic value of an area can fall, even if the short-term value of a single plot rises.\n\nThe most successful approaches, therefore, tend to combine preservation with adaptation. An old warehouse becomes offices with its brick walls intact; a former school becomes housing with its hall kept as a shared space. Such projects are seldom cheap or simple, but they preserve both the embodied energy of the building and the character of the district. In this view, keeping an old building is not nostalgia. It is a practical calculation, one that weighs immediate construction costs against long-term environmental and economic value.",
      questions: [
        { type: "MC", q: "Why can demolition look rational to a developer?", o: ["Because old buildings are always unsafe", "Because specialist repairs can cost far more than building anew", "Because tourists dislike old buildings", "Because new buildings need no maintenance"], options: ["Because old buildings are always unsafe", "Because specialist repairs can cost far more than building anew", "Because tourists dislike old buildings", "Because new buildings need no maintenance"], a: 1, why: "Đoạn 2: sửa chữa chuyên biệt cho công trình cũ có thể tốn kém hơn nhiều so với xây mới." },
        { type: "TFNG", q: "A new building is immediately greener than the building it replaced.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 3: tòa nhà mới dù hiệu quả tới đâu cũng phải trả trước món nợ môi trường này rồi mới có thể tự nhận xanh hơn tòa nhà nó thay thế." },
        { type: "MATCH", q: "What is embodied energy?", o: ["Energy used to heat a building", "Energy and materials already invested in a building", "Energy saved by new windows"], options: ["Energy used to heat a building", "Energy and materials already invested in a building", "Energy saved by new windows"], a: 1, why: "Đoạn 3: phá dỡ lãng phí năng lượng và vật liệu đã đầu tư vào tòa nhà, thường gọi là embodied energy." },
        { type: "COMP", q: "An old warehouse becomes offices with its brick walls ___.", answer: "intact", why: "Đoạn 5: kho cũ thành văn phòng mà tường gạch vẫn nguyên vẹn; trường cũ thành nhà ở mà hội trường được giữ làm không gian chung." },
        { type: "MC", q: "What is the writer's conclusion?", o: ["Preservation is only nostalgia", "Keeping an old building is a practical calculation weighing immediate costs against long-term value", "Demolition is always cheaper in the long term", "New glass towers always attract more tourists"], options: ["Preservation is only nostalgia", "Keeping an old building is a practical calculation weighing immediate costs against long-term value", "Demolition is always cheaper in the long term", "New glass towers always attract more tourists"], a: 1, why: "Đoạn 5: giữ tòa nhà cũ không phải hoài niệm mà là phép tính thực tế, cân nhắc chi phí xây dựng trước mắt với giá trị môi trường và kinh tế dài hạn." }
      ],
      translation: "Khi thành phố quyết định xử lý tòa nhà cũ, tranh luận thường được đặt thành lựa chọn giữa lịch sử và tiến bộ: người bảo tồn nói về di sản và bản sắc, nhà phát triển nói về việc làm và nhà ở. Về kinh tế, lựa chọn hiếm khi đơn giản như vậy vì tòa nhà cũ mang chi phí và lợi ích dễ bị bỏ qua. Chi phí rõ nhất là bảo trì: công trình cũ thường cần sửa chữa chuyên biệt, từ thay gỗ nguyên bản tới gia cố móng, và có thể tốn kém hơn nhiều so với xây mới; ngoài ra tòa nhà cũ có thể kém hiệu quả năng lượng với tường mỏng và cửa sổ kính đơn thất thoát nhiệt mùa đông, nên phá dỡ rồi xây mới có vẻ là lựa chọn hợp lý với nhà phát triển. Tuy vậy phá dỡ cũng có chi phí ẩn: thứ nhất là môi trường — phá dỡ lãng phí năng lượng và vật liệu đã đầu tư vào tòa nhà, thường gọi là embodied energy, và đưa hàng tấn gạch vụn tới bãi chôn lấp; tòa nhà mới dù hiệu quả tới đâu cũng phải trả trước món nợ môi trường này rồi mới có thể tự nhận xanh hơn tòa nhà nó thay thế. Chi phí ẩn thứ hai mang tính kinh tế rộng hơn: tòa nhà cũ thường thu hút khách, hỗ trợ doanh nghiệp nhỏ và tạo bản sắc riêng cho khu vực mà công trình mới khó bắt chước; phố toàn tháp kính đồng nhất có thể có văn phòng hiện đại nhưng hiếm khi có cảm giác về nơi chốn thu hút du khách, nghệ sĩ và cửa hàng độc lập; khi bản sắc đó mất đi, giá trị kinh tế dài hạn của khu vực có thể giảm dù giá trị ngắn hạn của một lô đất tăng. Vì vậy cách tiếp cận thành công nhất thường kết hợp bảo tồn với thích ứng: kho cũ thành văn phòng mà tường gạch vẫn nguyên vẹn, trường cũ thành nhà ở mà hội trường được giữ làm không gian chung. Những dự án như vậy hiếm khi rẻ hay đơn giản, nhưng chúng bảo tồn cả năng lượng hàm chứa của tòa nhà lẫn bản sắc khu vực. Theo quan điểm này, giữ tòa nhà cũ không phải hoài niệm mà là phép tính thực tế.",
      phrases: [
        { en: "framed as a choice between", vi: "được đặt thành lựa chọn giữa" },
        { en: "embodied energy", vi: "năng lượng hàm chứa" },
        { en: "repay this environmental debt", vi: "trả món nợ môi trường này" },
        { en: "a sense of place", vi: "cảm giác về nơi chốn" },
        { en: "preservation with adaptation", vi: "bảo tồn kết hợp với thích ứng" }
      ]
    },
    {
      topic: "Thành phố mất bầu trời đêm",
      level: "Band 7.0",
      title: "Why Cities Are Losing Their Night Skies",
      text: "A century ago, a child in almost any town could look up and see thousands of stars. Today, in most large cities, only a few dozen are visible, and the Milky Way has vanished entirely. The cause is not clouds or pollution in the usual sense, but light itself: street lamps, advertising screens and office windows that shine upwards and outwards all night.\n\nThis loss is often dismissed as a minor aesthetic complaint, a pity for stargazers but hardly a serious problem. In fact, artificial light at night disrupts far more than astronomy. Many species depend on darkness to navigate, hunt or reproduce. Sea turtle hatchlings, for instance, instinctively crawl towards the brightest horizon, which was once the moonlit sea but is now often a coastal road. Migrating birds, confused by illuminated towers, circle until they collapse from exhaustion.\n\nHumans are affected too, though more subtly. The human body uses darkness as a signal to produce melatonin, a hormone that regulates sleep. When bedrooms are flooded with light from outside, or when people stare at bright screens late at night, this signal is weakened. The result is poorer sleep, which in turn is linked to reduced concentration, weaker immunity and a higher risk of several health problems.\n\nSolutions exist, and they are surprisingly simple. Shielded lamps direct light downwards, where it is needed, instead of upwards into the sky. Motion sensors switch lights off when no one is present. Some cities have adopted curfews for advertising screens after midnight. None of these measures requires giving up safety or convenience; they require only that light be used where and when it is needed.\n\nThe deeper question is cultural. For centuries, darkness was a shared experience, a nightly reminder of humanity's small place in a vast universe. As cities grow brighter, that experience is becoming rare, available only to those who can travel far from urban light. Protecting the night sky, therefore, is not only about stars. It is about preserving a form of darkness that both wildlife and human health quietly depend on.",
      questions: [
        { type: "MC", q: "What is the main cause of losing night skies in cities?", o: ["Clouds", "Artificial light shining upwards and outwards all night", "Air pollution from cars", "Tall buildings blocking the view"], options: ["Clouds", "Artificial light shining upwards and outwards all night", "Air pollution from cars", "Tall buildings blocking the view"], a: 1, why: "Đoạn 1: nguyên nhân không phải mây hay ô nhiễm theo nghĩa thường mà chính là ánh sáng: đèn đường, màn hình quảng cáo và cửa sổ văn phòng chiếu lên trên và ra ngoài suốt đêm." },
        { type: "TFNG", q: "Light pollution only affects astronomers.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 2: mất mát này thường bị coi nhẹ, nhưng ánh sáng nhân tạo ban đêm phá vỡ nhiều hơn thiên văn học: nhiều loài phụ thuộc vào bóng tối để định hướng, săn mồi hay sinh sản." },
        { type: "MATCH", q: "Why do sea turtle hatchlings crawl towards roads?", o: ["Because they follow food", "Because they instinctively crawl towards the brightest horizon, now often a coastal road", "Because they are attracted by noise"], options: ["Because they follow food", "Because they instinctively crawl towards the brightest horizon, now often a coastal road", "Because they are attracted by noise"], a: 1, why: "Đoạn 2: rùa con theo bản năng bò về phía chân trời sáng nhất, xưa là biển dưới ánh trăng nhưng nay thường là đường ven biển." },
        { type: "COMP", q: "Shielded lamps direct light ___, where it is needed.", answer: "downwards", why: "Đoạn 4: đèn có chắn hướng ánh sáng xuống dưới, nơi cần thiết, thay vì lên trời." },
        { type: "MC", q: "What is the writer's deeper point in the last paragraph?", o: ["Darkness is only useful for astronomy", "Protecting the night sky preserves a form of darkness that wildlife and human health depend on", "Cities should turn off all lights", "Travelling far from cities is the only solution"], options: ["Darkness is only useful for astronomy", "Protecting the night sky preserves a form of darkness that wildlife and human health depend on", "Cities should turn off all lights", "Travelling far from cities is the only solution"], a: 1, why: "Đoạn 5: bảo vệ bầu trời đêm không chỉ về sao mà còn về việc giữ một dạng bóng tối mà cả động vật hoang dã và sức khỏe con người đều lặng lẽ phụ thuộc vào." }
      ],
      translation: "Một thế kỷ trước, trẻ em ở hầu hết thị trấn đều có thể ngước lên và thấy hàng nghìn ngôi sao; nay ở hầu hết thành phố lớn chỉ thấy vài chục ngôi sao và Dải Ngân hà đã biến mất hoàn toàn. Nguyên nhân không phải mây hay ô nhiễm theo nghĩa thường mà chính là ánh sáng: đèn đường, màn hình quảng cáo và cửa sổ văn phòng chiếu lên trên và ra ngoài suốt đêm. Mất mát này thường bị coi là phàn nàn thẩm mỹ nhỏ, đáng tiếc cho người ngắm sao nhưng không phải vấn đề nghiêm trọng; thực tế ánh sáng nhân tạo ban đêm phá vỡ nhiều hơn thiên văn học: nhiều loài phụ thuộc vào bóng tối để định hướng, săn mồi hay sinh sản — rùa con theo bản năng bò về phía chân trời sáng nhất, xưa là biển dưới ánh trăng nhưng nay thường là đường ven biển; chim di cư bối rối vì tháp sáng, bay vòng cho tới khi kiệt sức mà ngã. Con người cũng bị ảnh hưởng, dù tinh tế hơn: cơ thể dùng bóng tối làm tín hiệu sản xuất melatonin, hormone điều hòa giấc ngủ; khi phòng ngủ ngập ánh sáng từ ngoài hoặc khi người ta nhìn màn hình sáng khuya, tín hiệu này suy yếu, dẫn tới ngủ kém hơn, kéo theo giảm tập trung, miễn dịch yếu hơn và nguy cơ cao hơn với một số vấn đề sức khỏe. Giải pháp tồn tại và đơn giản đến ngạc nhiên: đèn có chắn hướng ánh sáng xuống dưới nơi cần thiết thay vì lên trời; cảm biến chuyển động tắt đèn khi không có ai; một số thành phố áp dụng giờ giới nghiêm cho màn hình quảng cáo sau nửa đêm; không biện pháp nào đòi hỏi từ bỏ an toàn hay tiện lợi, chỉ đòi hỏi dùng ánh sáng đúng nơi và đúng lúc cần. Câu hỏi sâu hơn mang tính văn hóa: trong nhiều thế kỷ bóng tối là trải nghiệm chung, lời nhắc hằng đêm về vị trí nhỏ bé của con người trong vũ trụ bao la; khi thành phố sáng hơn, trải nghiệm đó trở nên hiếm, chỉ còn với những ai có thể đi xa khỏi ánh sáng đô thị. Vì vậy bảo vệ bầu trời đêm không chỉ về sao mà còn về việc giữ một dạng bóng tối mà cả động vật hoang dã và sức khỏe con người đều lặng lẽ phụ thuộc vào.",
      phrases: [
        { en: "vanished entirely", vi: "biến mất hoàn toàn" },
        { en: "dismissed as a minor complaint", vi: "bị coi nhẹ như một phàn nàn nhỏ" },
        { en: "the brightest horizon", vi: "chân trời sáng nhất" },
        { en: "shielded lamps", vi: "đèn có chắn sáng" },
        { en: "a shared experience", vi: "một trải nghiệm chung" }
      ]
    }
  ]);

  // ---------------- Band 7.0 — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, [
    {
      wtype: "Bản đồ",
      type: "Task 1",
      band: "Band 7.0",
      title: "Bản đồ: khuôn viên trường đại học thay đổi",
      prompt: "The maps below show a university campus in 2005 and in 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      dataDesc: "Dữ kiện của bản đồ: Năm 2005: thư viện ở phía bắc, bãi đỗ xe ở phía đông, sân thể thao ở phía nam, khu nhà giảng đường ở phía tây, không có trung tâm sinh viên. Năm 2025: thư viện mở rộng về phía đông, bãi đỗ xe chuyển xuống phía nam, sân thể thao thu hẹp nhưng có thêm hồ bơi, trung tâm sinh viên mới ở trung tâm, khu giảng đường giữ nguyên vị trí nhưng thêm hai tòa nhà.",
      model: "The maps illustrate how a university campus changed over a twenty-year period, from 2005 to 2025.\n\nOverall, the campus became more student-centred and compact. The most striking change is the appearance of a new student centre in the middle of the campus, while parking was moved away from the academic core and sports facilities were partly replaced by new buildings.\n\nIn 2005, the library stood in the north, lecture buildings occupied the west, a car park filled the east, and a large sports field covered the south. There was no dedicated student centre, and the layout was spread out, with considerable empty space between buildings.\n\nBy 2025, the picture had changed considerably. The library had expanded eastwards into part of the former car park, which itself had been relocated to the south. The sports field had shrunk to make room for a new swimming pool, and two additional lecture buildings had been added in the west. Above all, a new student centre now stands at the heart of the campus, bringing social and academic life together in one place.",
      analysis: "Cấu trúc 4 đoạn cho Band 7.0: (1) Paraphrase đề bài. (2) Overview: trở nên hướng tới sinh viên và gọn hơn + hai thay đổi nổi bật nhất, không chi tiết. (3) Mô tả 2005 theo bốn hướng với thì quá khứ đơn và từ vị trí. (4) Mô tả 2025 với quá khứ hoàn thành (had expanded, had been relocated, had shrunk) để so sánh với trạng thái trước, chốt bằng ý tổng hợp (bringing... together). Điểm ngôn ngữ đáng học: thì quá khứ hoàn thành cho thay đổi so với trước; relocated, shrunk, expanded eastwards — động từ mô tả bản đồ mức 7.0.",
      phrases: [
        { en: "more student-centred and compact", vi: "hướng tới sinh viên hơn và gọn hơn" },
        { en: "had been relocated to the south", vi: "đã được chuyển xuống phía nam" },
        { en: "had shrunk to make room for", vi: "đã thu hẹp để nhường chỗ cho" },
        { en: "at the heart of the campus", vi: "ở trung tâm khuôn viên" },
        { en: "bringing social and academic life together", vi: "gắn kết đời sống xã hội và học thuật" }
      ]
    },
    {
      wtype: "Thảo luận hai chiều",
      type: "Task 2",
      band: "Band 7.0",
      title: "Thảo luận hai chiều: trí tuệ nhân tạo trong chấm thi",
      prompt: "Some people think artificial intelligence should be used to mark students' exams, while others think only human teachers should mark exams. Discuss both views and give your own opinion. (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: AI chấm thi hay giáo viên chấm thi. Dàn ý: mở bài nêu hai quan điểm; thân bài 1: ủng hộ AI (nhanh, nhất quán, phản hồi ngay); thân bài 2: ủng hộ giáo viên (hiểu ngữ cảnh, sáng tạo, công bằng cho bài mở); kết bài: AI chấm câu đóng và kiểm tra, giáo viên chấm bài mở và quyết định cuối.",
      model: "As artificial intelligence becomes more capable, some argue that it should take over the marking of exams, while others insist that assessment must remain in human hands. In my view, the strongest model is a hybrid one: AI can handle routine marking efficiently, but human teachers must retain responsibility for open-ended work and final judgements.\n\nSupporters of AI marking emphasise speed and consistency. A computer can mark thousands of multiple-choice papers in minutes, apply the same criteria to every student and return results immediately. This consistency is valuable, because human markers, however careful, can vary with fatigue or unconscious bias. For large-scale tests, AI also frees teachers to spend more time on teaching rather than administration.\n\nCritics, however, argue that assessment is not merely a technical task. A good essay or project may be original in ways that a machine struggles to recognise, and a student who misunderstands a question in an interesting way may still deserve partial credit. Human teachers can also consider context, such as a student's progress over time, which no algorithm can fully capture. Moreover, when students feel judged by a machine, trust in the fairness of assessment may decline.\n\nIn conclusion, neither extreme is satisfactory. AI is well suited to closed questions and to checking factual accuracy, where consistency matters most. For essays, presentations and creative work, however, human judgement remains indispensable. A system that combines both — AI for efficiency, teachers for interpretation — would be faster than the current system without sacrificing the human qualities that make assessment fair.",
      analysis: "Cấu trúc 4 đoạn cho Band 7.0: (1) Mở bài nêu hai quan điểm + mô hình lai (hybrid) làm quan điểm. (2) Thân bài 1: tốc độ, nhất quán, giải phóng giáo viên khỏi hành chính. (3) Thân bài 2: phản biện — bài mở cần nhận biết tính độc đáo, ngữ cảnh, tín chỉ một phần, lòng tin vào công bằng. (4) Kết bài: phân công theo loại câu hỏi — AI cho câu đóng, giáo viên cho diễn giải. Điểm ngôn ngữ đáng học: retain responsibility, unconscious bias, partial credit, indispensable — từ ngữ lập luận mức 7.0; however careful để nhượng bộ trong mệnh đề.",
      phrases: [
        { en: "a hybrid model", vi: "mô hình lai, kết hợp" },
        { en: "retain responsibility for", vi: "giữ trách nhiệm với" },
        { en: "unconscious bias", vi: "thiên kiến vô thức" },
        { en: "deserve partial credit", vi: "xứng đáng được điểm một phần" },
        { en: "remains indispensable", vi: "vẫn không thể thiếu" }
      ]
    },
    {
      wtype: "Nguyên nhân và giải pháp",
      type: "Task 2",
      band: "Band 7.0",
      title: "Nguyên nhân và giải pháp: kiệt sức ở nhân viên y tế",
      prompt: "Healthcare workers in many countries suffer from burnout. What are the causes of this problem, and what solutions can you suggest? (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: kiệt sức ở nhân viên y tế. Dàn ý: mở bài nêu vấn đề; thân bài 1: nguyên nhân (ca dài, thiếu nhân lực, áp lực cảm xúc, thủ tục hành chính); thân bài 2: giải pháp (giới hạn giờ làm, tuyển thêm, hỗ trợ tâm lý, giảm giấy tờ bằng công nghệ); kết bài: giải pháp phải mang tính hệ thống, không chỉ khuyên cá nhân nghỉ ngơi.",
      model: "Burnout among healthcare workers has become a pressing concern in many countries, affecting both staff wellbeing and the quality of patient care. The causes are largely systemic, and any lasting solution must therefore address working conditions, not merely advise individuals to rest more.\n\nThe most immediate cause is workload. Many healthcare workers regularly work shifts of twelve hours or more, often with too few colleagues to share the burden. On top of clinical duties, they must complete extensive paperwork, which reduces the time available for patients and adds to a sense of frustration. In addition, the emotional weight of the job — caring for seriously ill patients and supporting distressed families — accumulates over time, especially when there is little opportunity to discuss difficult cases with colleagues.\n\nSeveral solutions follow directly from these causes. First, hospitals should enforce limits on consecutive shifts and hire enough staff to make those limits realistic. Second, administrative work should be streamlined, for example by using digital systems that reduce duplicate forms. Third, structured support, such as regular team discussions and access to counselling, should be treated as part of the job, not as a sign of weakness.\n\nIn conclusion, burnout is not simply a personal failure to cope. It is the predictable result of sustained overload combined with emotional strain and bureaucratic burden. Only by reducing hours, increasing staffing and normalising psychological support can healthcare systems protect the people on whom patients most depend.",
      analysis: "Cấu trúc 4 đoạn cho Band 7.0: (1) Mở bài nêu vấn đề + luận điểm: nguyên nhân mang tính hệ thống. (2) Thân bài 1: ba nguyên nhân — ca dài thiếu nhân lực, giấy tờ, gánh nặng cảm xúc tích lũy. (3) Thân bài 2: ba giải pháp tương ứng — giới hạn ca, tinh gọn hành chính, hỗ trợ có cấu trúc. (4) Kết bài: kiệt sức không phải thất bại cá nhân mà là kết quả có thể dự đoán của quá tải kéo dài. Điểm ngôn ngữ đáng học: systemic, accumulates, streamlined, normalising psychological support — từ ngữ học thuật mức 7.0; not merely để phủ định giải pháp hời hợt.",
      phrases: [
        { en: "a pressing concern", vi: "một mối lo cấp bách" },
        { en: "largely systemic", vi: "phần lớn mang tính hệ thống" },
        { en: "the emotional weight of the job", vi: "gánh nặng cảm xúc của công việc" },
        { en: "streamlined", vi: "được tinh gọn" },
        { en: "not simply a personal failure to cope", vi: "không đơn thuần là thất bại cá nhân trong việc đối phó" }
      ]
    }
  ]);

  // ---------------- Band 7.0 — Nhập vai (4) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, [
    {
      title: "Chairing a Debate on Remote Work - Điều hành tranh luận về làm việc từ xa",
      setting: "Bạn điều hành một buổi tranh luận ở công ty về việc có nên cho phép làm việc từ xa ba ngày mỗi tuần hay không. Bạn mở đầu công bằng, mời hai phía phát biểu, tóm tắt và đề nghị bỏ phiếu.",
      partner: "Đồng nghiệp tham gia tranh luận",
      goal: "Điều hành công bằng: mở đầu trung lập, mời cả hai phía và chốt bằng bỏ phiếu.",
      band: "Band 7.0",
      chunks: ["Welcome to today's debate", "Let us hear arguments from both sides", "Thank you. Now the opposing view", "To summarise, both sides raise valid points", "Let us take a vote"],
      turns: [
        { from: "partner", text: "Are we ready to start the debate?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào mừng mọi người tới buổi tranh luận hôm nay. Chủ đề là: công ty có nên cho phép làm việc từ xa ba ngày mỗi tuần hay không?", expect: "Welcome to today's debate. Our topic is: should the company allow remote work three days a week?", keywords: ["welcome", "debate", "topic", "remote"], hint: "Welcome to today's debate...", tip: "Người điều hành mở đầu trung lập: chào mừng + nêu chủ đề dưới dạng câu hỏi, không bộc lộ quan điểm.", chunks: ["Welcome to today's debate"] },
        { from: "partner", text: "I support remote work. It saves commuting time and helps parents." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Bây giờ chúng ta hãy nghe quan điểm đối lập.", expect: "Thank you. Now let us hear the opposing view.", keywords: ["thank", "opposing", "view"], hint: "Thank you. Now let us hear...", tip: "Chuyển phía bằng Thank you + Now let us hear the opposing view: công bằng và gọn.", chunks: ["Thank you. Now the opposing view"] },
        { from: "partner", text: "I disagree. Remote work weakens teamwork and makes new staff feel isolated." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Để tóm tắt, cả hai phía đều nêu những điểm hợp lý. Chúng ta hãy bỏ phiếu.", expect: "To summarise, both sides raise valid points. Let us take a vote.", keywords: ["summarise", "valid", "points", "vote"], hint: "To summarise, both sides...", tip: "Kết thúc điều hành bằng tóm tắt trung lập (both sides raise valid points) rồi chuyển sang bỏ phiếu.", chunks: ["To summarise, both sides raise valid points", "Let us take a vote"] }
      ]
    },
    {
      title: "Pitching a Start-up Idea to Investors - Thuyết trình ý tưởng khởi nghiệp với nhà đầu tư",
      setting: "Bạn trình bày ý tưởng ứng dụng giúp người dân chia sẻ đồ dùng ít dùng với hàng xóm. Bạn nêu vấn đề, giải pháp, thị trường và lời kêu gọi đầu tư, rồi đáp lại câu hỏi về lợi nhuận.",
      partner: "Nhà đầu tư",
      goal: "Trình bày ý tưởng thuyết phục: vấn đề, giải pháp, thị trường và đáp lại câu hỏi về lợi nhuận.",
      band: "Band 7.0",
      chunks: ["The problem is that many useful items sit unused", "Our app connects neighbours", "Our target market is young families in cities", "We plan to earn revenue from a small fee", "Thank you for your time and consideration"],
      turns: [
        { from: "partner", text: "You have five minutes. What is your idea?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vấn đề là nhiều đồ dùng hữu ích nằm không dùng trong khi hàng xóm lại cần chúng. Ứng dụng của chúng tôi kết nối hàng xóm để chia sẻ đồ dùng.", expect: "The problem is that many useful items sit unused while neighbours need them. Our app connects neighbours so they can share items.", keywords: ["problem", "unused", "neighbours", "share"], hint: "The problem is that...", tip: "Bài thuyết trình khởi nghiệp mở bằng problem + solution trong hai câu đầu: vấn đề rồi giải pháp.", chunks: ["The problem is that many useful items sit unused", "Our app connects neighbours"] },
        { from: "partner", text: "Who will use this app?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Thị trường mục tiêu của chúng tôi là các gia đình trẻ ở thành phố, những người sống trong căn hộ nhỏ và ít không gian lưu trữ.", expect: "Our target market is young families in cities, who live in small flats with little storage space.", keywords: ["target", "market", "families", "cities"], hint: "Our target market is...", tip: "Nêu thị trường mục tiêu kèm đặc điểm cụ thể (small flats, little storage space) thì thuyết phục hơn chỉ nói young people.", chunks: ["Our target market is young families in cities"] },
        { from: "partner", text: "How will you make money?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng tôi dự định kiếm doanh thu từ một khoản phí nhỏ cho mỗi lần mượn thành công. Cảm ơn bạn đã dành thời gian và cân nhắc.", expect: "We plan to earn revenue from a small fee for each successful borrow. Thank you for your time and consideration.", keywords: ["revenue", "fee", "borrow", "consideration"], hint: "We plan to earn revenue...", tip: "Trả lời câu hỏi lợi nhuận bằng revenue from a small fee + cảm ơn thời gian và sự cân nhắc của nhà đầu tư.", chunks: ["We plan to earn revenue from a small fee", "Thank you for your time and consideration"] }
      ]
    },
    {
      title: "Mediating a Disagreement Between Two Colleagues - Hòa giải bất đồng giữa hai đồng nghiệp",
      setting: "Hai đồng nghiệp bất đồng về cách chia công việc trong dự án. Với vai trò trung gian, bạn lắng nghe cả hai, nêu điểm chung, đề nghị phân công mới và xin cả hai xác nhận.",
      partner: "Đồng nghiệp",
      goal: "Hòa giải: lắng nghe, nêu điểm chung, đề nghị phân công mới và xin xác nhận.",
      band: "Band 7.0",
      chunks: ["I understand both of you feel overloaded", "You both agree the deadline is tight", "What if we redistribute the tasks", "Would you both accept this plan", "Thank you for being open"],
      turns: [
        { from: "partner", text: "We cannot agree on who should do the report. I already have too much work." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi hiểu cả hai bạn đều cảm thấy quá tải. Cả hai bạn đều đồng ý rằng hạn chót rất gấp.", expect: "I understand both of you feel overloaded. You both agree the deadline is tight.", keywords: ["understand", "overloaded", "agree", "deadline"], hint: "I understand both of you...", tip: "Hòa giải bắt đầu bằng thừa nhận cảm xúc cả hai (both feel overloaded) rồi nêu điểm chung (both agree).", chunks: ["I understand both of you feel overloaded", "You both agree the deadline is tight"] },
        { from: "partner", text: "Yes, that is true. But what should we do?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Nếu chúng ta phân chia lại nhiệm vụ thì sao? Một người viết báo cáo, người còn lại chuẩn bị bài thuyết trình.", expect: "What if we redistribute the tasks? One person writes the report, and the other prepares the presentation.", keywords: ["redistribute", "tasks", "report", "presentation"], hint: "What if we redistribute...", tip: "Đề nghị giải pháp bằng What if + phân công cụ thể cho từng người.", chunks: ["What if we redistribute the tasks"] },
        { from: "partner", text: "That seems fair to me." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cả hai bạn có chấp nhận kế hoạch này không? Cảm ơn hai bạn đã cởi mở.", expect: "Would you both accept this plan? Thank you for being open.", keywords: ["accept", "plan", "open"], hint: "Would you both accept...", tip: "Kết thúc hòa giải bằng câu hỏi xác nhận cả hai phía (both accept) + cảm ơn sự cởi mở.", chunks: ["Would you both accept this plan", "Thank you for being open"] }
      ]
    },
    {
      title: "Explaining a Complex Policy to New Staff - Giải thích chính sách phức tạp cho nhân viên mới",
      setting: "Bạn giải thích chính sách làm việc linh hoạt mới cho nhân viên mới: ai được áp dụng, cách đăng ký, giới hạn số ngày làm từ xa và cách đo hiệu quả. Bạn kiểm tra xem họ đã hiểu chưa.",
      partner: "Nhân viên mới",
      goal: "Giải thích chính sách rõ ràng theo bốn bước và kiểm tra mức độ hiểu.",
      band: "Band 7.0",
      chunks: ["Let me walk you through the new policy", "The policy applies to staff who have completed three months", "You need to submit a request one week in advance", "You can work remotely up to two days a week", "Does that make sense"],
      turns: [
        { from: "partner", text: "Could you explain the new flexible working policy?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Để tôi hướng dẫn bạn qua chính sách mới. Chính sách áp dụng cho nhân viên đã hoàn thành ba tháng làm việc.", expect: "Let me walk you through the new policy. The policy applies to staff who have completed three months.", keywords: ["walk", "policy", "applies", "months"], hint: "Let me walk you through...", tip: "Giải thích chính sách bắt đầu bằng walk you through (hướng dẫn từng bước) rồi nêu đối tượng áp dụng.", chunks: ["Let me walk you through the new policy", "The policy applies to staff who have completed three months"] },
        { from: "partner", text: "How do I apply, and how many days can I work remotely?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Bạn cần gửi yêu cầu trước một tuần. Bạn có thể làm việc từ xa tối đa hai ngày mỗi tuần.", expect: "You need to submit a request one week in advance. You can work remotely up to two days a week.", keywords: ["submit", "request", "remotely", "days"], hint: "You need to submit...", tip: "Trả lời hai câu hỏi theo đúng thứ tự: cách đăng ký trước, giới hạn số ngày sau.", chunks: ["You need to submit a request one week in advance", "You can work remotely up to two days a week"] },
        { from: "partner", text: "I see. And how is performance measured?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Hiệu quả được đo bằng kết quả công việc, không phải số giờ ngồi ở văn phòng. Điều này có rõ ràng không ạ?", expect: "Performance is measured by work outcomes, not by hours spent in the office. Does that make sense?", keywords: ["performance", "measured", "outcomes", "sense"], hint: "Performance is measured by...", tip: "Kết thúc giải thích bằng câu kiểm tra hiểu: Does that make sense? — lịch sự và mở ra cho câu hỏi tiếp theo.", chunks: ["Does that make sense"] }
      ]
    }
  ]);

  // ---------------- Band 7.0 — Nghe dài (3) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, [
    {
      section: "Section 3",
      band: "Band 7.0",
      topic: "Trao đổi về khảo sát mức độ hài lòng của sinh viên",
      text: "A: Have you finished analysing the student satisfaction survey? B: Almost. We received responses from 850 students, which is about 60 percent of all students in the faculty. A: That is a good response rate. What are the main findings? B: Overall satisfaction is quite high: 78 percent of students say they are satisfied or very satisfied with their courses. However, there is a clear difference between years. First-year students are the most satisfied, at 86 percent, while final-year students are the least satisfied, at 68 percent. A: Why do you think final-year students are less satisfied? B: The open comments suggest two reasons: pressure from final projects and limited access to supervisors, who are very busy at this time of year. A: That makes sense. What will you recommend? B: I will recommend more structured supervision meetings in the final semester and clearer guidance on project deadlines. A: Will you present these results to the faculty board? B: Yes, next Thursday. I will also publish a short summary for students, so they can see what action will follow from their feedback.",
      questions: [
        { type: "MC", q: "What proportion of students responded to the survey?", o: ["About 40 percent", "About 60 percent", "About 78 percent", "About 86 percent"], a: 1, why: "Khảo sát nhận phản hồi từ 850 sinh viên, tương đương khoảng 60% tổng số sinh viên của khoa." },
        { type: "MC", q: "Which group is the least satisfied?", o: ["First-year students", "Second-year students", "Final-year students", "Postgraduate students"], a: 2, why: "Sinh viên năm cuối ít hài lòng nhất, ở mức 68%, trong khi sinh viên năm nhất hài lòng nhất ở mức 86%." },
        { type: "MATCH", q: "Which reason for final-year dissatisfaction is mentioned?", o: ["High tuition fees", "Limited access to busy supervisors", "Poor library facilities"], a: 1, why: "Bình luận mở cho thấy hai lý do: áp lực từ đồ án cuối khóa và hạn chế tiếp cận giảng viên hướng dẫn, những người rất bận vào thời điểm này trong năm." },
        { type: "COMP", q: "Results will be presented to the faculty board next ___.", answer: "Thursday", why: "Kết quả sẽ được trình bày trước hội đồng khoa vào thứ Năm tới, kèm bản tóm tắt ngắn cho sinh viên." },
        { type: "TF", q: "Overall, 78 percent of students are satisfied or very satisfied.", o: ["True", "False"], a: 0, why: "Câu này đúng vì mức hài lòng chung khá cao: 78% sinh viên nói hài lòng hoặc rất hài lòng với khóa học." }
      ]
    },
    {
      section: "Section 4",
      band: "Band 7.0",
      topic: "Bài giảng về kinh tế chia sẻ và sở hữu",
      text: "Today, I would like to examine the sharing economy: the idea that access to a product can be more valuable than ownership of it. Instead of buying a car that sits unused for most of the day, a person can borrow one for a few hours. Instead of owning every tool, a household can borrow tools from neighbours. Digital platforms have made this kind of sharing much easier by matching people who have spare capacity with people who need it. The benefits are clear. Sharing reduces the number of products that need to be manufactured, which saves materials and energy. It can also save money for users and create income for owners. However, the sharing economy also raises difficult questions. When a person rents out a room or a car regularly, are they still a private individual, or have they become a business? Should they pay the same taxes and follow the same safety rules as hotels and taxi companies? Different countries have answered these questions differently, which creates confusion for both users and providers. In my view, the sharing economy is neither a revolution nor a passing fashion. It is a useful addition to traditional ownership, but it needs clear rules so that its benefits are shared fairly and its risks are properly managed.",
      questions: [
        { type: "MC", q: "What is the central idea of the sharing economy, according to the lecture?", o: ["Owning as many products as possible", "Access to a product can be more valuable than ownership", "Sharing is only for poor people", "Digital platforms replace all shops"], a: 1, why: "Bài giảng mở đầu: ý tưởng của kinh tế chia sẻ là quyền sử dụng sản phẩm có thể giá trị hơn sở hữu nó." },
        { type: "MC", q: "What have digital platforms made easier?", o: ["Manufacturing more products", "Matching people with spare capacity to people who need it", "Paying taxes", "Building hotels"], a: 1, why: "Nền tảng số giúp việc chia sẻ dễ hơn nhiều bằng cách kết nối người có năng lực dư thừa với người cần nó." },
        { type: "MATCH", q: "Which difficult question is raised?", o: ["Whether regular renters are private individuals or businesses", "Whether sharing saves time", "Whether cars are expensive"], a: 0, why: "Bài giảng đặt câu hỏi: khi một người cho thuê phòng hay xe thường xuyên, họ vẫn là cá nhân hay đã trở thành doanh nghiệp?" },
        { type: "COMP", q: "Sharing reduces the number of products that need to be ___.", answer: "manufactured", why: "Chia sẻ giảm số sản phẩm cần sản xuất, nhờ đó tiết kiệm vật liệu và năng lượng." },
        { type: "TF", q: "The lecturer calls the sharing economy a revolution.", o: ["True", "False"], a: 1, why: "Câu này sai vì giảng viên nói kinh tế chia sẻ không phải cuộc cách mạng cũng không phải mốt nhất thời, mà là bổ sung hữu ích cho sở hữu truyền thống." }
      ]
    },
    {
      section: "Section 4",
      band: "Band 7.0",
      topic: "Bài giảng về biến đổi khí hậu và di cư",
      text: "Climate change is often discussed in terms of temperature and sea level, but it also has a profound effect on where people live. When farmland becomes too dry to support crops, or when coastal areas flood repeatedly, families may have no choice but to move. Researchers call this climate-related migration, and they expect it to grow in the coming decades. It is important to distinguish this movement from traditional migration. Traditional migrants often move to seek better jobs or education, and they may plan their journey over months or years. Climate-related migrants, by contrast, may move suddenly after a flood or drought, with little time to prepare and few resources to support themselves in a new place. This makes them particularly vulnerable. Cities that receive climate migrants face their own challenges. They must provide housing, jobs and services for new arrivals, often with limited budgets. If planning is poor, new arrivals may end up in crowded, unsafe areas, which creates further problems. However, with early planning, migration can also bring benefits: new workers, new skills and new cultural energy. The key question for policymakers, therefore, is not whether climate migration will happen, but whether societies will prepare for it in advance or react only after it has already begun.",
      questions: [
        { type: "MC", q: "What is climate-related migration?", o: ["Moving to seek better jobs", "Moving because farmland becomes too dry or coastal areas flood repeatedly", "Moving for education", "Moving for holidays"], a: 1, why: "Bài giảng định nghĩa: khi đất nông nghiệp quá khô không trồng được, hoặc vùng ven biển ngập lụt liên tục, gia đình có thể buộc phải di chuyển — đó là di cư liên quan tới khí hậu." },
        { type: "MC", q: "How does climate-related migration differ from traditional migration?", o: ["It is always planned over years", "It may happen suddenly, with little time to prepare and few resources", "It only affects rich countries", "It never involves families"], a: 1, why: "Khác với di cư truyền thống thường lên kế hoạch nhiều tháng hay nhiều năm, di cư do khí hậu có thể xảy ra đột ngột sau lũ lụt hay hạn hán, ít thời gian chuẩn bị và ít nguồn lực." },
        { type: "MATCH", q: "Which benefit of migration is mentioned?", o: ["Lower house prices", "New workers, new skills and new cultural energy", "Less traffic"], a: 1, why: "Với quy hoạch sớm, di cư cũng có thể mang lại lợi ích: lao động mới, kỹ năng mới và năng lượng văn hóa mới." },
        { type: "COMP", q: "Climate-related migrants are particularly ___.", answer: "vulnerable", why: "Di cư đột ngột, ít chuẩn bị và ít nguồn lực khiến nhóm này đặc biệt dễ bị tổn thương." },
        { type: "TF", q: "The key question is whether climate migration will happen.", o: ["True", "False"], a: 1, why: "Câu này sai vì câu hỏi then chốt với nhà hoạch định chính sách không phải liệu di cư khí hậu có xảy ra hay không, mà là xã hội sẽ chuẩn bị trước hay chỉ phản ứng sau khi nó đã bắt đầu." }
      ]
    }
  ]);

  // ---------------- Band 7.0 — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, [
    {
      partNum: 1,
      topicStd: "Truyền thông và xã hội",
      part: "Part 1",
      topic: "News and Current Affairs - Tin tức và thời sự",
      band: "Band 7.0",
      lines: [
        { who: "Examiner", en: "How do you usually get news?", vi: "Bạn thường nhận tin tức bằng cách nào?" },
        { who: "Candidate", en: "I mainly read news on my phone, through a couple of reliable news apps. I also listen to a short news podcast while I travel to work.", vi: "Tôi chủ yếu đọc tin trên điện thoại qua một vài ứng dụng tin tức đáng tin cậy. Tôi cũng nghe một podcast tin ngắn khi đi làm." },
        { who: "Examiner", en: "Do you trust the news you read online?", vi: "Bạn có tin vào tin tức bạn đọc trên mạng không?" },
        { who: "Candidate", en: "Not completely. I try to check important stories in at least two different sources, because a single source may be biased or incomplete.", vi: "Không hoàn toàn. Tôi cố gắng kiểm tra các tin quan trọng ở ít nhất hai nguồn khác nhau, vì một nguồn duy nhất có thể thiên vị hoặc không đầy đủ." },
        { who: "Examiner", en: "Has the way you follow news changed over time?", vi: "Cách bạn theo dõi tin tức có thay đổi theo thời gian không?" },
        { who: "Candidate", en: "Yes, it has. I used to watch television news every evening, but now I prefer short, on-demand updates that I can read whenever I have a few free minutes.", vi: "Có, đã thay đổi. Trước đây tôi xem tin truyền hình mỗi tối, nhưng giờ tôi thích các bản cập nhật ngắn, xem khi cần, mà tôi có thể đọc bất cứ khi nào có vài phút rảnh." }
      ],
      quiz: [
        { q: "Candidate chủ yếu nhận tin qua đâu?", o: ["Truyền hình", "Ứng dụng tin tức trên điện thoại và podcast tin ngắn", "Báo giấy"], a: 1, why: "Candidate nói: I mainly read news on my phone, through news apps, and listen to a short news podcast." },
        { q: "Vì sao Candidate kiểm tra tin ở ít nhất hai nguồn?", o: ["Vì một nguồn có thể thiên vị hoặc không đầy đủ", "Vì tin tức luôn sai", "Vì hai nguồn nhanh hơn"], a: 0, why: "Candidate nói: a single source may be biased or incomplete." },
        { q: "Cụm 'on-demand updates' gần nghĩa với cụm nào?", o: ["bản cập nhật xem khi cần", "bản tin truyền hình buổi tối", "bản tin in hàng ngày"], a: 0, why: "On-demand nghĩa là xem khi cần, theo nhu cầu của người dùng." }
      ]
    },
    {
      partNum: 2,
      topicStd: "Xã hội và pháp luật",
      part: "Part 2",
      topic: "Describe a law or rule you think is important - Mô tả một luật hoặc quy định bạn cho là quan trọng",
      band: "Band 7.0",
      lines: [
        { who: "Cue card", en: "Describe a law or rule you think is important. You should say: what the law or rule is, who it affects, why it was introduced, and explain why you think it is important.", vi: "Hãy mô tả một luật hoặc quy định bạn cho là quan trọng. Bạn nên nói: luật hoặc quy định đó là gì, nó ảnh hưởng tới ai, vì sao nó được ban hành, và giải thích vì sao bạn cho rằng nó quan trọng." },
        { who: "Candidate", en: "I would like to talk about the law that requires motorbike riders to wear helmets.", vi: "Tôi muốn nói về luật yêu cầu người đi xe máy phải đội mũ bảo hiểm." },
        { who: "Candidate", en: "This law affects almost everyone in my country, because motorbikes are the most common means of transport.", vi: "Luật này ảnh hưởng tới hầu hết mọi người ở nước tôi, vì xe máy là phương tiện giao thông phổ biến nhất." },
        { who: "Candidate", en: "It was introduced to reduce deaths and serious head injuries in road accidents, which used to be extremely common.", vi: "Nó được ban hành để giảm số người chết và chấn thương đầu nghiêm trọng trong tai nạn giao thông, vốn trước đây cực kỳ phổ biến." },
        { who: "Candidate", en: "I think it is important because it is a simple measure that saves lives every day. It also shows that a small change in behaviour, enforced consistently, can have a very large effect on public safety.", vi: "Tôi cho rằng nó quan trọng vì đây là biện pháp đơn giản cứu sống người mỗi ngày. Nó cũng cho thấy một thay đổi nhỏ trong hành vi, khi được thực thi nhất quán, có thể có tác động rất lớn tới an toàn công cộng." }
      ],
      quiz: [
        { q: "Candidate nói về luật nào?", o: ["Luật cấm hút thuốc", "Luật bắt buộc đội mũ bảo hiểm khi đi xe máy", "Luật giới hạn tốc độ"], a: 1, why: "Candidate nói: the law that requires motorbike riders to wear helmets." },
        { q: "Luật này được ban hành để làm gì?", o: ["Để giảm ùn tắc", "Để giảm số người chết và chấn thương đầu nghiêm trọng trong tai nạn", "Để tăng thuế"], a: 1, why: "Candidate nói: to reduce deaths and serious head injuries in road accidents." },
        { q: "Cụm 'enforced consistently' có nghĩa là gì?", o: ["được thực thi nhất quán", "được ban hành một lần", "được mọi người tự nguyện tuân theo"], a: 0, why: "Enforced consistently nghĩa là được thực thi một cách nhất quán, đều đặn." }
      ]
    },
    {
      partNum: 3,
      topicStd: "Công nghệ và xã hội",
      part: "Part 3",
      topic: "Technology and Privacy - Công nghệ và quyền riêng tư",
      band: "Band 7.0",
      lines: [
        { who: "Examiner", en: "Do people worry enough about their privacy online?", vi: "Mọi người có lo lắng đủ về quyền riêng tư trực tuyến của mình không?" },
        { who: "Candidate", en: "I do not think so. Most people accept privacy policies without reading them, because they want to use an app quickly. They only start to worry when their personal data is misused.", vi: "Tôi không nghĩ vậy. Hầu hết mọi người chấp nhận chính sách riêng tư mà không đọc chúng, vì họ muốn dùng ứng dụng nhanh chóng. Họ chỉ bắt đầu lo lắng khi dữ liệu cá nhân của họ bị lạm dụng." },
        { who: "Examiner", en: "Should companies be allowed to collect personal data for free services?", vi: "Các công ty có nên được phép thu thập dữ liệu cá nhân để cung cấp dịch vụ miễn phí không?" },
        { who: "Candidate", en: "To some extent, yes, but only with clear consent and strong protection. Users should know exactly what is collected, why it is needed and how long it will be kept.", vi: "Ở một mức độ nào đó, có, nhưng chỉ khi có sự đồng ý rõ ràng và biện pháp bảo vệ mạnh mẽ. Người dùng nên biết chính xác dữ liệu nào được thu thập, vì sao cần nó và nó sẽ được giữ trong bao lâu." },
        { who: "Examiner", en: "How might attitudes to privacy change in the future?", vi: "Thái độ với quyền riêng tư có thể thay đổi như thế nào trong tương lai?" },
        { who: "Candidate", en: "I suspect people will become more careful as data leaks become more common. At the same time, younger generations, who have grown up sharing online, may accept less privacy as a normal price for convenience.", vi: "Tôi ngờ rằng mọi người sẽ cẩn thận hơn khi rò rỉ dữ liệu trở nên phổ biến hơn. Đồng thời, thế hệ trẻ, những người lớn lên cùng việc chia sẻ trực tuyến, có thể chấp nhận ít riêng tư hơn như một cái giá bình thường cho sự tiện lợi." }
      ],
      quiz: [
        { q: "Theo Candidate, khi nào mọi người mới bắt đầu lo về dữ liệu?", o: ["Khi đọc chính sách riêng tư", "Khi dữ liệu cá nhân bị lạm dụng", "Khi dùng ứng dụng mới"], a: 1, why: "Candidate nói: They only start to worry when their personal data is misused." },
        { q: "Người dùng nên biết những gì về dữ liệu của mình, theo Candidate?", o: ["Chỉ biết tên công ty", "Biết chính xác dữ liệu nào được thu thập, vì sao cần và giữ trong bao lâu", "Chỉ biết giá dịch vụ"], a: 1, why: "Candidate nói: Users should know exactly what is collected, why it is needed and how long it will be kept." },
        { q: "Từ 'consent' trong bài gần nghĩa với từ nào?", o: ["sự đồng ý", "sự từ chối", "sự nghi ngờ"], a: 0, why: "Consent nghĩa là sự đồng ý — only with clear consent." }
      ]
    }
  ]);

  // ---------------- Band 7.0 — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, [
    {
      fam: "Mệnh đề quan hệ",
      hook: "Muốn thêm thông tin phụ vào câu mà không làm đứt ý chính, chỉ cần mệnh đề quan hệ không xác định giữa hai dấu phẩy: my brother, who lives in Hanoi, ...",
      level: "Band 7.0",
      name: "Mệnh đề quan hệ không xác định và rút gọn",
      explain: "Nhìn hai câu này trước nhé: My brother, who lives in Hanoi, is a doctor. (Anh trai tôi, người sống ở Hà Nội, là Bác sĩ.) The book written in 2020 is still popular. (Cuốn sách được viết năm 2020 vẫn phổ biến.) Sau ví dụ là quy tắc: mệnh đề quan hệ không xác định thêm thông tin phụ về danh từ đã xác định, đặt giữa hai dấu phẩy và không dùng that. Bỏ mệnh đề này đi, câu chính vẫn đầy đủ nghĩa. Dạng rút gọn bỏ đại từ quan hệ và trợ động từ be: the book which was written in 2020 thành the book written in 2020; the students who are studying abroad thành the students studying abroad.",
      examples: ["My brother, who lives in Hanoi, is a doctor.", "The book written in 2020 is still popular.", "The students studying abroad will return next year."],
      tip: "Hãy kiểm tra bằng cách bỏ mệnh đề giữa hai dấu phẩy: nếu câu chính vẫn trọn nghĩa thì đó là mệnh đề không xác định, dùng đúng rồi.",
      model: "Hanoi, which is the capital of Vietnam, attracts millions of visitors. The report published last month highlights the same problem.",
      modelVi: "Hà Nội, thủ đô của Việt Nam, thu hút hàng triệu du khách. Báo cáo được công bố tháng trước nhấn mạnh cùng một vấn đề.",
      quiz: [
        { q: "My brother, ___ lives in Hanoi, is a doctor.", o: ["that", "who", "which"], a: 1, why: "Mệnh đề không xác định về người dùng who và đặt giữa hai dấu phẩy; that không dùng trong mệnh đề không xác định." },
        { q: "Hanoi, ___ is the capital of Vietnam, attracts millions of visitors.", o: ["who", "which", "that"], a: 1, why: "Hanoi là nơi chốn đã xác định, mệnh đề phụ dùng which giữa hai dấu phẩy." },
        { q: "The book ___ in 2020 is still popular.", o: ["written", "writing", "writes"], a: 0, why: "Dạng rút gọn bị động: the book written in 2020 (which was written in 2020)." },
        { q: "The students ___ abroad will return next year.", o: ["study", "studied", "studying"], a: 2, why: "Dạng rút gọn chủ động: the students studying abroad (who are studying abroad)." },
        { q: "Chọn câu đúng:", o: ["My teacher, that lives near me, is kind.", "My teacher, who lives near me, is kind.", "My teacher who lives near me, is kind."], a: 1, why: "Mệnh đề không xác định dùng who và có dấu phẩy ở cả hai đầu." },
        { q: "Câu nào sai?", o: ["The report, which was published last month, is useful.", "The report that was published last month is useful.", "The report, that was published last month, is useful."], a: 2, why: "Mệnh đề giữa hai dấu phẩy là không xác định nên không dùng that." },
        { q: "Bỏ mệnh đề giữa hai dấu phẩy trong 'My brother, who lives in Hanoi, is a doctor', câu còn lại là:", o: ["My brother is a doctor.", "My brother lives in Hanoi.", "My brother is Hanoi."], a: 0, why: "Mệnh đề không xác định chỉ thêm thông tin phụ; bỏ nó đi, câu chính vẫn đầy đủ: My brother is a doctor." },
        { q: "The report ___ last month highlights the same problem.", o: ["publishing", "published", "publish"], a: 1, why: "Dạng rút gọn bị động: the report published last month." }
      ]
    },
    {
      fam: "Động từ khuyết thiếu",
      hook: "Muốn nói mức độ chắc chắn một cách tinh tế, đừng chỉ dùng must — hãy phân biệt must, should và ought to.",
      level: "Band 7.0",
      name: "Sắc thái động từ khuyết thiếu trong lập luận",
      explain: "Nhìn hai câu này trước nhé: Governments must act now. (Chính phủ phải hành động ngay.) Governments should consider the cost. (Chính phủ nên cân nhắc chi phí.) Sau ví dụ là quy tắc: must diễn tả bắt buộc mạnh hoặc kết luận chắc chắn; should diễn tả lời khuyên hoặc kỳ vọng hợp lý, nhẹ hơn must; ought to gần nghĩa với should nhưng trang trọng hơn và ít dùng trong văn nói. Trong lập luận Task 2, dùng must cho mọi đề xuất nghe áp đặt; xen kẽ should và ought to giúp giọng văn cân bằng và thuyết phục hơn.",
      examples: ["Governments must act now.", "Governments should consider the cost.", "Students ought to read widely, not only for exams."],
      tip: "Hãy xếp mức độ mạnh dần: could (có thể) — should/ought to (nên) — must (phải) — và chọn đúng mức cho từng lập luận.",
      model: "Cities must protect green spaces. At the same time, planners should listen to residents, and developers ought to explain their plans clearly.",
      modelVi: "Thành phố phải bảo vệ không gian xanh. Đồng thời, nhà quy hoạch nên lắng nghe cư dân, và nhà phát triển nên giải thích kế hoạch của mình một cách rõ ràng.",
      quiz: [
        { q: "Governments ___ act now. (bắt buộc mạnh)", o: ["should", "must", "could"], a: 1, why: "Must diễn tả bắt buộc mạnh." },
        { q: "Governments ___ consider the cost. (lời khuyên)", o: ["must", "should", "have to"], a: 1, why: "Should diễn tả lời khuyên, nhẹ hơn must." },
        { q: "Students ___ to read widely. (trang trọng, gần nghĩa should)", o: ["ought", "must", "can"], a: 0, why: "Ought to gần nghĩa với should nhưng trang trọng hơn." },
        { q: "Động từ nào nhẹ nhất trong ba từ: could, should, must?", o: ["must", "should", "could"], a: 2, why: "Could chỉ khả năng, nhẹ nhất; should là nên; must là phải." },
        { q: "Chọn câu đúng:", o: ["Students ought read widely.", "Students ought to read widely.", "Students ought reading widely."], a: 1, why: "Ought luôn đi với to: ought to read." },
        { q: "Câu nào nghe áp đặt nhất?", o: ["Cities should protect green spaces.", "Cities must protect green spaces.", "Cities could protect green spaces."], a: 1, why: "Must mạnh nhất trong ba câu." },
        { q: "Planners ___ listen to residents. (lời khuyên)", o: ["must", "should", "will"], a: 1, why: "Lời khuyên dùng should." },
        { q: "Động từ nào diễn tả kết luận chắc chắn từ bằng chứng?", o: ["must", "could", "might"], a: 0, why: "Must còn dùng để diễn tả kết luận chắc chắn, ví dụ: He must be tired after such a long day." }
      ]
    }
  ]);

  // ---------------- Band 7.0 — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, [
    {
      band: "Band 7.0",
      kind: "combine",
      title: "Nối câu bằng mệnh đề quan hệ không xác định (which)",
      prompt: "Nối hai câu thành một câu bằng mệnh đề quan hệ không xác định với which. / Combine with a non-defining which clause.",
      given: "Hanoi is the capital of Vietnam. / It attracts millions of visitors.",
      model: "Hanoi, which is the capital of Vietnam, attracts millions of visitors.",
      note: "Kỹ thuật này gộp câu thứ hai thành mệnh đề phụ giữa hai dấu phẩy, giúp câu viết mức 7.0 gọn và tinh tế hơn."
    },
    {
      band: "Band 7.0",
      kind: "paraphrase",
      title: "Viết lại bằng cấu trúc đảo ngữ với Not only",
      prompt: "Viết lại câu giữ nguyên nghĩa, dùng cấu trúc đảo ngữ với Not only. / Paraphrase with Not only inversion.",
      given: "The policy saves money. It also protects the environment.",
      model: "Not only does the policy save money, but it also protects the environment.",
      note: "Kỹ thuật này đảo trợ động từ lên trước chủ ngữ sau Not only, tạo nhịp nhấn mạnh cho mở bài và kết bài Task 2."
    }
  ]);
  CONTENT.typing.push.apply(CONTENT.typing, [
    {
      level: "Band 7.0",
      title: "Câu phản biện cân bằng cho Task 2 band 7",
      sentences: [
        "While artificial intelligence can mark tests quickly, it cannot judge creativity fairly.",
        "Supporters argue that online learning is flexible, whereas critics warn about isolation.",
        "On the one hand, cities offer more opportunities; on the other hand, they bring stress and pollution.",
        "It is widely believed that education should prepare students for jobs that do not exist yet.",
        "What matters most is not the technology itself but how teachers use it.",
        "Not only does regular reading improve vocabulary, but it also broadens general knowledge.",
        "However careful human markers are, they can vary with fatigue or unconscious bias.",
        "A system that combines both approaches would be faster without sacrificing fairness.",
        "Neither extreme is satisfactory when the issue affects millions of students.",
        "In conclusion, the strongest argument is for balance rather than a single solution."
      ]
    },
    {
      level: "Band 7.0",
      title: "Câu về dữ liệu và hàm ý cho Task 1 band 7",
      sentences: [
        "The figure rose steadily from 20 thousand tonnes in 2010 to 48 thousand tonnes in 2020.",
        "Despite a slight decrease in 2018, the overall trend was clearly upward.",
        "By 2020, the amount recycled was more than double the figure in 2010.",
        "The library had expanded eastwards into part of the former car park.",
        "Whereas the sports field shrank, the new student centre became the heart of the campus.",
        "This suggests that recent campaigns have had a clear effect on recycling behaviour.",
        "The most striking feature is the sharp growth in the final two years.",
        "In terms of location, the north of the campus changed the least.",
        "Overall, the campus became more student-centred and compact over twenty years.",
        "These changes reflect a shift from car use towards shared and social spaces."
      ]
    }
  ]);

  // ---------------- Band 7.5+ — Đọc (3) ----------------
  CONTENT.reading.push.apply(CONTENT.reading, [
    {
      topic: "Sự chú ý trở thành tài nguyên khan hiếm",
      level: "Band 7.5+",
      title: "Why Attention Has Become a Scarce Resource",
      text: "Economists have long treated land, labour and capital as scarce resources. In the digital age, a fourth scarcity has quietly joined them: human attention. Information, once expensive and hard to obtain, is now abundant and almost free. Attention, by contrast, remains strictly limited. A person has only so many waking hours, and only a fraction of them can be devoted to focused thought. When supply explodes and the capacity to absorb it does not, attention becomes the bottleneck of the whole system.\n\nThis shift explains much of the design of modern media. If attention is scarce, then the rational strategy for a platform is not to inform, but to capture. Headlines become more dramatic, notifications more frequent, and feeds more personalised — not because readers have asked for drama, but because drama reliably holds the eye for a few seconds longer. The competition is no longer between true and false, but between engaging and boring, and engagement is a poor proxy for importance.\n\nThe consequences extend beyond wasted time. Sustained attention is a precondition for deep reading, careful judgement and democratic deliberation. When attention is fragmented into short bursts, complex arguments become harder to follow, not because people are less intelligent, but because the environment rewards skimming over sustained focus. A society that cannot attend for long may still be well informed in the narrow sense of knowing many facts, while becoming less capable of weighing them.\n\nIt would be a mistake, however, to treat this as a purely technological problem with a purely technological fix. Attention has always been contested: newspapers once competed with church bells, and television once competed with books. What is new is the scale and precision of the competition. Modern systems do not merely attract attention; they measure it in real time and adjust their tactics accordingly, learning which stimuli work on which individuals.\n\nThe most promising responses, therefore, are likely to be cultural as much as technical. They include redesigning feeds to reward depth rather than speed, teaching readers to notice when their attention is being harvested, and protecting spaces — classrooms, libraries, quiet hours — where sustained focus is the norm rather than the exception. Attention, in this view, is not merely a personal virtue. It is a shared resource, and like clean air or clean water, it deteriorates when everyone is free to exploit it without restraint.",
      questions: [
        { type: "MC", q: "Why has attention become scarce, according to the passage?", o: ["Because people have less free time than before", "Because information supply exploded while the capacity to absorb it did not", "Because newspapers disappeared", "Because people became less intelligent"], options: ["Because people have less free time than before", "Because information supply exploded while the capacity to absorb it did not", "Because newspapers disappeared", "Because people became less intelligent"], a: 1, why: "Đoạn 1: thông tin nay dồi dào và gần như miễn phí, trong khi sự chú ý vẫn bị giới hạn nghiêm ngặt; khi nguồn cung bùng nổ mà khả năng tiếp nhận không tăng, sự chú ý trở thành nút thắt của toàn hệ thống." },
        { type: "TFNG", q: "Complex arguments become harder to follow because people are less intelligent.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 3: lập luận phức tạp trở nên khó theo dõi hơn không phải vì con người kém thông minh hơn mà vì môi trường thưởng cho việc đọc lướt hơn là tập trung bền bỉ." },
        { type: "MATCH", q: "Which historical comparison is made about attention?", o: ["Newspapers once competed with church bells, and television once competed with books", "Radio once competed with cinema", "Letters once competed with telegrams"], options: ["Newspapers once competed with church bells, and television once competed with books", "Radio once competed with cinema", "Letters once competed with telegrams"], a: 0, why: "Đoạn 4: sự chú ý luôn bị tranh giành — báo chí từng cạnh tranh với chuông nhà thờ, và truyền hình từng cạnh tranh với sách." },
        { type: "COMP", q: "Engagement is a poor ___ for importance.", answer: "proxy", why: "Đoạn 2: cuộc cạnh tranh không còn giữa đúng và sai mà giữa hấp dẫn và nhàm chán, và mức độ hấp dẫn là chỉ báo thay thế kém cho tầm quan trọng." },
        { type: "MC", q: "What is the writer's final view of attention?", o: ["It is merely a personal virtue", "It is a shared resource that deteriorates when exploited without restraint", "It can be fixed by technology alone", "It is no longer scarce"], options: ["It is merely a personal virtue", "It is a shared resource that deteriorates when exploited without restraint", "It can be fixed by technology alone", "It is no longer scarce"], a: 1, why: "Đoạn 5: sự chú ý không chỉ là đức tính cá nhân mà là tài nguyên chung, và giống như không khí hay nước sạch, nó suy thoái khi ai cũng được tự do khai thác mà không kiềm chế." }
      ],
      translation: "Các nhà kinh tế từ lâu coi đất đai, lao động và vốn là tài nguyên khan hiếm; trong thời đại số, một sự khan hiếm thứ tư đã lặng lẽ gia nhập: sự chú ý của con người. Thông tin, xưa đắt đỏ và khó có được, nay dồi dào và gần như miễn phí; sự chú ý ngược lại vẫn bị giới hạn nghiêm ngặt — con người chỉ có bấy nhiêu giờ thức, và chỉ một phần trong đó dành được cho tư duy tập trung; khi nguồn cung bùng nổ mà khả năng tiếp nhận không tăng, sự chú ý trở thành nút thắt của toàn hệ thống. Sự dịch chuyển này giải thích phần lớn thiết kế của truyền thông hiện đại: nếu sự chú ý khan hiếm thì chiến lược hợp lý của nền tảng không phải thông tin mà là chiếm giữ — tiêu đề trở nên kịch tính hơn, thông báo thường xuyên hơn, nguồn tin cá nhân hóa hơn, không phải vì độc giả yêu cầu kịch tính mà vì kịch tính giữ mắt nhìn lâu hơn vài giây một cách đáng tin cậy; cuộc cạnh tranh không còn giữa đúng và sai mà giữa hấp dẫn và nhàm chán, và mức độ hấp dẫn là chỉ báo thay thế kém cho tầm quan trọng. Hệ quả vượt xa thời gian lãng phí: sự chú ý bền bỉ là điều kiện tiên quyết cho đọc sâu, phán đoán cẩn thận và thảo luận dân chủ; khi sự chú ý bị phân mảnh thành từng đợt ngắn, lập luận phức tạp trở nên khó theo dõi hơn không phải vì con người kém thông minh mà vì môi trường thưởng cho đọc lướt hơn tập trung bền bỉ; một xã hội không thể chú ý lâu vẫn có thể biết nhiều sự kiện theo nghĩa hẹp, trong khi kém khả năng cân nhắc chúng hơn. Tuy vậy sẽ là sai lầm nếu coi đây thuần túy là vấn đề công nghệ với giải pháp thuần túy công nghệ: sự chú ý luôn bị tranh giành — báo chí từng cạnh tranh với chuông nhà thờ, truyền hình từng cạnh tranh với sách; điều mới là quy mô và độ chính xác của cuộc cạnh tranh — hệ thống hiện đại không chỉ thu hút sự chú ý mà còn đo lường nó theo thời gian thực và điều chỉnh chiến thuật tương ứng, học xem kích thích nào hiệu quả với cá nhân nào. Vì vậy phản ứng triển vọng nhất có lẽ vừa mang tính văn hóa vừa mang tính kỹ thuật: thiết kế lại nguồn tin để thưởng cho chiều sâu thay vì tốc độ, dạy độc giả nhận ra khi sự chú ý của mình đang bị khai thác, và bảo vệ những không gian — lớp học, thư viện, giờ yên tĩnh — nơi tập trung bền bỉ là chuẩn mực chứ không phải ngoại lệ. Theo quan điểm này, sự chú ý không chỉ là đức tính cá nhân mà là tài nguyên chung, và giống như không khí hay nước sạch, nó suy thoái khi ai cũng được tự do khai thác mà không kiềm chế.",
      phrases: [
        { en: "a scarce resource", vi: "một tài nguyên khan hiếm" },
        { en: "the bottleneck of the whole system", vi: "nút thắt của toàn hệ thống" },
        { en: "a poor proxy for importance", vi: "một chỉ báo thay thế kém cho tầm quan trọng" },
        { en: "sustained attention", vi: "sự chú ý bền bỉ" },
        { en: "without restraint", vi: "mà không kiềm chế" }
      ]
    },
    {
      topic: "Tuyến thương mại cổ xưa định hình thành phố",
      level: "Band 7.5+",
      title: "How Ancient Trade Routes Still Shape Cities",
      text: "Modern maps suggest that cities grow where geography dictates: at river crossings, natural harbours or fertile plains. History tells a subtler story. Many cities that seem geographically unremarkable owe their existence to routes that no longer exist — caravan trails, pilgrimage paths and imperial roads whose original purpose has vanished, but whose urban legacy remains.\n\nThe mechanism is one of path dependence. A route, once established, attracts inns, markets, warehouses and workshops. These, in turn, attract people, who build houses, temples and schools. Even when the route itself declines — because a new port opens, a border moves or a faster road is built elsewhere — the settlement it created does not simply disappear. Its buildings, institutions and networks persist, and new activities grow around the old core.\n\nConsider a desert oasis town that once served camel caravans. The caravans are gone, but the town's wells, storage buildings and reputation as a safe stopping place remain. Modern tourists arrive by bus rather than by camel, yet they follow a strikingly similar pattern: they stop, rest, buy supplies and move on. The town has adapted its old function — serving travellers — to a new kind of traveller.\n\nThe same logic applies to port cities whose harbours have silted up and to railway towns bypassed by high-speed lines. In each case, the initial advantage was temporary, but the urban infrastructure it generated proved durable. Streets laid out for carts now carry delivery vans; warehouses built for grain now house studios and start-ups. The past, in this sense, is not merely preserved in museums. It is embedded in street plans, building stock and commercial habits.\n\nThis perspective has practical implications for urban planning. A city that understands its own history is less likely to erase it casually in the name of modernisation. New roads and districts work best when they connect to existing patterns of movement rather than ignoring them. Conversely, a city that treats its past as an obstacle may discover, too late, that it has destroyed the very qualities — centrality, familiarity, a sense of place — that made it attractive in the first place.",
      questions: [
        { type: "MC", q: "What is path dependence, as described in the passage?", o: ["Roads always follow rivers", "A route attracts buildings and people, and the settlement persists even after the route declines", "Cities only grow at harbours", "Old routes are always preserved as museums"], options: ["Roads always follow rivers", "A route attracts buildings and people, and the settlement persists even after the route declines", "Cities only grow at harbours", "Old routes are always preserved as museums"], a: 1, why: "Đoạn 2: tuyến đường một khi hình thành sẽ thu hút quán trọ, chợ, kho và xưởng; rồi thu hút con người xây nhà, đền và trường; ngay cả khi tuyến đường suy tàn, khu định cư nó tạo ra không đơn giản biến mất." },
        { type: "TFNG", q: "Modern tourists in the oasis town follow a completely different pattern from old caravans.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 3: du khách hiện đại tới bằng xe buýt thay vì lạc đà, nhưng họ theo mô hình tương tự một cách đáng kể: dừng lại, nghỉ ngơi, mua đồ dùng và đi tiếp." },
        { type: "MATCH", q: "Which modern use of old warehouses is mentioned?", o: ["Museums only", "Studios and start-ups", "Car parks"], options: ["Museums only", "Studios and start-ups", "Car parks"], a: 1, why: "Đoạn 4: kho xây cho ngũ cốc nay chứa studio và công ty khởi nghiệp; đường kẻ cho xe ngựa nay chở xe tải giao hàng." },
        { type: "COMP", q: "Streets laid out for carts now carry delivery ___.", answer: "vans", why: "Đoạn 4: đường kẻ cho xe ngựa nay chở xe tải giao hàng." },
        { type: "MC", q: "What planning implication does the writer draw?", o: ["Cities should erase their past for modernisation", "New roads and districts work best when they connect to existing patterns of movement", "History should only be preserved in museums", "Old cities cannot adapt to new travellers"], options: ["Cities should erase their past for modernisation", "New roads and districts work best when they connect to existing patterns of movement", "History should only be preserved in museums", "Old cities cannot adapt to new travellers"], a: 1, why: "Đoạn 5: đường và quận mới hoạt động tốt nhất khi kết nối với mô hình di chuyển hiện có thay vì phớt lờ chúng." }
      ],
      translation: "Bản đồ hiện đại gợi ý thành phố mọc lên nơi địa lý quy định: chỗ qua sông, cảng tự nhiên hay đồng bằng màu mỡ. Lịch sử kể câu chuyện tinh tế hơn: nhiều thành phố trông không có gì đặc biệt về địa lý lại tồn tại nhờ các tuyến đường không còn nữa — đường mòn đoàn lữ hành, đường hành hương và đường đế quốc mà mục đích ban đầu đã biến mất, nhưng di sản đô thị vẫn còn. Cơ chế là phụ thuộc vào lộ trình: tuyến đường một khi hình thành sẽ thu hút quán trọ, chợ, kho và xưởng; rồi thu hút con người xây nhà, đền và trường; ngay cả khi tuyến đường suy tàn — vì cảng mới mở, biên giới dịch chuyển hay đường nhanh hơn xây ở nơi khác — khu định cư nó tạo ra không đơn giản biến mất; công trình, thể chế và mạng lưới của nó tồn tại, và hoạt động mới mọc lên quanh lõi cũ. Hãy xét thị trấn ốc đảo sa mạc từng phục vụ đoàn lạc đà: đoàn lữ hành đã đi rồi, nhưng giếng nước, nhà kho và danh tiếng là điểm dừng an toàn vẫn còn; du khách hiện đại tới bằng xe buýt thay vì lạc đà, nhưng họ theo mô hình tương tự một cách đáng kể: dừng lại, nghỉ ngơi, mua đồ dùng và đi tiếp; thị trấn đã thích ứng chức năng cũ — phục vụ lữ khách — với loại lữ khách mới. Logic tương tự áp dụng cho thành phố cảng mà bến cảng đã bồi lấp và thị trấn đường sắt bị tuyến cao tốc bỏ qua: lợi thế ban đầu chỉ tạm thời, nhưng hạ tầng đô thị nó tạo ra lại bền bỉ — đường kẻ cho xe ngựa nay chở xe tải giao hàng, kho xây cho ngũ cốc nay chứa studio và công ty khởi nghiệp; quá khứ theo nghĩa này không chỉ được bảo tồn trong bảo tàng mà còn gắn trong quy hoạch đường phố, kho công trình và thói quen thương mại. Quan điểm này có hàm ý thực tiễn cho quy hoạch đô thị: thành phố hiểu lịch sử của mình ít có khả năng xóa nó một cách tùy tiện nhân danh hiện đại hóa; đường và quận mới hoạt động tốt nhất khi kết nối với mô hình di chuyển hiện có thay vì phớt lờ chúng; ngược lại, thành phố coi quá khứ là trở ngại có thể phát hiện quá muộn rằng mình đã phá hủy chính những phẩm chất — vị trí trung tâm, sự quen thuộc, cảm giác về nơi chốn — vốn khiến nó hấp dẫn ngay từ đầu.",
      phrases: [
        { en: "path dependence", vi: "phụ thuộc vào lộ trình" },
        { en: "urban legacy", vi: "di sản đô thị" },
        { en: "a safe stopping place", vi: "một điểm dừng an toàn" },
        { en: "embedded in street plans", vi: "gắn trong quy hoạch đường phố" },
        { en: "a sense of place", vi: "cảm giác về nơi chốn" }
      ]
    },
    {
      topic: "Lao động ẩn sau điện thoại thông minh",
      level: "Band 7.5+",
      title: "The Hidden Labour Behind Your Smartphone",
      text: "A smartphone feels weightless and clean: a smooth screen, a silent chip, a battery that charges overnight. Its supply chain tells a different story. Before a phone reaches a shop, it passes through dozens of hands and places, many of them invisible to the person who eventually holds it. To understand the true cost of a phone, it is necessary to follow it backwards, from the shop to the mine.\n\nThe journey begins with raw materials. A single phone contains dozens of elements, including cobalt, lithium and rare earth metals, extracted in mines across several continents. Mining is dangerous, poorly paid work in many regions, and it carries severe environmental costs: rivers polluted by chemical runoff, forests cleared for access roads, and communities displaced by expanding pits. The metals are then refined and shipped to factories, where the environmental burden shifts but does not disappear.\n\nIn factories, the work is different but no less demanding. Assembly lines run around the clock, and workers repeat the same precise task thousands of times a day. The pressure to meet launch deadlines can lead to excessive overtime and intense surveillance. Although factory conditions have improved in some places, audits repeatedly find gaps between company codes of conduct and daily reality, particularly for temporary workers who have the least bargaining power.\n\nBeyond factories lies a third, often overlooked workforce: the people who moderate content, label data and clean up the digital world that phones connect to. These workers review disturbing material, tag images to train algorithms and answer support queries, often for low pay and with little recognition. Their labour makes the phone feel intelligent and safe, yet it is rarely mentioned in product launches.\n\nNone of this means that smartphones should be abandoned. They have brought education, healthcare and connection to millions of people. It does mean, however, that the price on the box is an incomplete measure of cost. A fairer assessment would include the health of miners, the working hours of assemblers and the wellbeing of digital moderators. Until companies, regulators and consumers take that fuller accounting seriously, the phone will remain, in an important sense, too cheap — not because it costs too little money, but because others pay the difference.",
      questions: [
        { type: "MC", q: "What does the writer mean by following a phone backwards?", o: ["Returning a faulty phone", "Tracing it from the shop to the mine to understand its true cost", "Recycling old phones", "Reading the user manual"], options: ["Returning a faulty phone", "Tracing it from the shop to the mine to understand its true cost", "Recycling old phones", "Reading the user manual"], a: 1, why: "Đoạn 1: để hiểu chi phí thật sự của điện thoại, cần lần theo nó ngược lại, từ cửa hàng tới mỏ." },
        { type: "TFNG", q: "Factory conditions always match company codes of conduct.", o: ["True", "False", "Not Given"], options: ["True", "False", "Not Given"], a: 1, why: "Đoạn 3: kiểm toán liên tục phát hiện khoảng cách giữa quy tắc ứng xử của công ty và thực tế hằng ngày, nhất là với lao động tạm thời." },
        { type: "MATCH", q: "Which group is described as the third, often overlooked workforce?", o: ["Miners", "Factory assemblers", "Content moderators, data labellers and support workers"], options: ["Miners", "Factory assemblers", "Content moderators, data labellers and support workers"], a: 2, why: "Đoạn 4: ngoài nhà máy còn lực lượng lao động thứ ba thường bị bỏ qua: người kiểm duyệt nội dung, gắn nhãn dữ liệu và dọn dẹp thế giới số mà điện thoại kết nối tới." },
        { type: "COMP", q: "The price on the box is an ___ measure of cost.", answer: "incomplete", why: "Đoạn 5: giá trên hộp là thước đo chi phí chưa đầy đủ." },
        { type: "MC", q: "What is the writer's conclusion?", o: ["Smartphones should be abandoned", "The phone remains too cheap in an important sense because others pay the difference", "Supply chains are fully transparent", "Only miners bear the hidden cost"], options: ["Smartphones should be abandoned", "The phone remains too cheap in an important sense because others pay the difference", "Supply chains are fully transparent", "Only miners bear the hidden cost"], a: 1, why: "Đoạn 5: điện thoại vẫn còn, theo một nghĩa quan trọng, quá rẻ — không phải vì nó tốn quá ít tiền mà vì người khác trả phần chênh lệch." }
      ],
      translation: "Điện thoại thông minh có cảm giác nhẹ và sạch: màn hình mịn, chip im lặng, pin sạc qua đêm. Chuỗi cung ứng của nó kể câu chuyện khác: trước khi tới cửa hàng, điện thoại đi qua hàng chục bàn tay và địa điểm, nhiều nơi vô hình với người cuối cùng cầm nó. Để hiểu chi phí thật sự, cần lần theo nó ngược lại, từ cửa hàng tới mỏ. Hành trình bắt đầu với nguyên liệu thô: một chiếc điện thoại chứa hàng chục nguyên tố, gồm coban, liti và kim loại đất hiếm, khai thác ở mỏ trên nhiều châu lục. Khai mỏ là công việc nguy hiểm, trả lương thấp ở nhiều vùng, và mang chi phí môi trường nghiêm trọng: sông ô nhiễm do nước thải hóa chất, rừng bị phá để mở đường, cộng đồng bị di dời do hố mỏ mở rộng. Kim loại sau đó được tinh chế và vận chuyển tới nhà máy, nơi gánh nặng môi trường chuyển dịch chứ không biến mất. Trong nhà máy, công việc khác đi nhưng không kém phần đòi hỏi: dây chuyền lắp ráp chạy suốt ngày đêm, công nhân lặp lại cùng một thao tác chính xác hàng nghìn lần mỗi ngày; áp lực đáp ứng hạn ra mắt có thể dẫn tới tăng ca quá mức và giám sát gắt gao; dù điều kiện nhà máy đã cải thiện ở một số nơi, kiểm toán liên tục phát hiện khoảng cách giữa quy tắc ứng xử của công ty và thực tế hằng ngày, nhất là với lao động tạm thời có sức thương lượng thấp nhất. Ngoài nhà máy còn lực lượng lao động thứ ba thường bị bỏ qua: người kiểm duyệt nội dung, gắn nhãn dữ liệu và dọn dẹp thế giới số mà điện thoại kết nối tới — họ xem xét tài liệu gây khó chịu, gắn thẻ hình ảnh để huấn luyện thuật toán và trả lời yêu cầu hỗ trợ, thường với lương thấp và ít được công nhận; lao động của họ khiến điện thoại có vẻ thông minh và an toàn, nhưng hiếm khi được nhắc tới trong buổi ra mắt sản phẩm. Không điều nào trong số này có nghĩa điện thoại nên bị bỏ đi: chúng đã mang giáo dục, y tế và kết nối tới hàng triệu người. Nhưng điều đó có nghĩa giá trên hộp là thước đo chi phí chưa đầy đủ: đánh giá công bằng hơn sẽ gồm sức khỏe thợ mỏ, giờ làm của công nhân lắp ráp và phúc lợi của người kiểm duyệt số. Cho tới khi công ty, cơ quan quản lý và người tiêu dùng coi trọng cách tính đầy đủ hơn này, điện thoại sẽ vẫn còn, theo một nghĩa quan trọng, quá rẻ — không phải vì nó tốn quá ít tiền mà vì người khác trả phần chênh lệch.",
      phrases: [
        { en: "follow it backwards", vi: "lần theo nó ngược lại" },
        { en: "from the shop to the mine", vi: "từ cửa hàng tới mỏ" },
        { en: "the least bargaining power", vi: "sức thương lượng thấp nhất" },
        { en: "an incomplete measure of cost", vi: "một thước đo chi phí chưa đầy đủ" },
        { en: "others pay the difference", vi: "người khác trả phần chênh lệch" }
      ]
    }
  ]);

  // ---------------- Band 7.5+ — Viết (3) ----------------
  CONTENT.writing.push.apply(CONTENT.writing, [
    {
      wtype: "Quy trình",
      type: "Task 1",
      band: "Band 7.5+",
      title: "Quy trình: tái chế pin điện thoại cũ",
      prompt: "The diagram below shows how old phone batteries are recycled. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
      dataDesc: "Dữ kiện của quy trình: (1) Thu gom pin cũ từ cửa hàng và điểm thu gom. (2) Tháo vỏ và tách các bộ phận, loại bỏ nhựa và kim loại thường. (3) Nghiền phần lõi thành bột đen chứa kim loại quý. (4) Chiết xuất coban, liti và niken bằng hóa chất. (5) Tinh chế kim loại và dùng lại để sản xuất pin mới, giảm nhu cầu khai mỏ.",
      model: "The diagram illustrates the stages involved in recycling old phone batteries.\n\nOverall, the process transforms waste that would otherwise go to landfill into valuable raw materials for new batteries. It is a closed loop in the sense that the output of the final stage feeds directly back into manufacturing, thereby reducing the need for fresh mining.\n\nThe process begins with collection: used batteries are gathered from shops and collection points and transported to a recycling plant. There, the outer cases are removed, and ordinary plastics and metals are separated for separate treatment. The remaining core is then crushed into a fine black powder, which contains the valuable metals in concentrated form.\n\nIn the subsequent chemical stage, cobalt, lithium and nickel are extracted from this powder using chemical solutions. These metals are then refined to a purity suitable for reuse. Finally, the recovered metals are supplied to battery manufacturers, who use them to produce new batteries. The cycle is thus complete: a material that began its life in one phone can begin a second life in another, with considerably less environmental damage than mining the same metals anew.",
      analysis: "Cấu trúc 4 đoạn cho Band 7.5+: (1) Paraphrase đề bài. (2) Overview khái quát hóa: vòng kín (closed loop), đầu ra của giai đoạn cuối quay lại sản xuất, giảm nhu cầu khai mỏ. (3) Hai giai đoạn đầu: thu gom, tháo tách, nghiền thành bột đen. (4) Giai đoạn hóa học + tinh chế + cung cấp cho nhà sản xuất + câu chốt vòng đời thứ hai. Điểm ngôn ngữ đáng học: a closed loop, in concentrated form, in the subsequent chemical stage, considerably less environmental damage — từ ngữ quy trình mức cao, kết hợp bị động và danh hóa.",
      phrases: [
        { en: "a closed loop", vi: "một vòng kín" },
        { en: "in concentrated form", vi: "ở dạng cô đặc" },
        { en: "in the subsequent chemical stage", vi: "ở giai đoạn hóa học tiếp theo" },
        { en: "to a purity suitable for reuse", vi: "tới độ tinh khiết phù hợp để tái sử dụng" },
        { en: "begin a second life", vi: "bắt đầu một vòng đời thứ hai" }
      ]
    },
    {
      wtype: "Ý kiến",
      type: "Task 2",
      band: "Band 7.5+",
      title: "Ý kiến: thuế carbon có phải cách công bằng nhất để giảm khí thải",
      prompt: "Some people think a carbon tax is the fairest way to reduce greenhouse gas emissions. Others think it unfairly burdens low-income households. Discuss both views and give your own opinion. (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: thuế carbon công bằng hay không. Dàn ý: mở bài nêu hai quan điểm; thân bài 1: ủng hộ thuế carbon (người gây ô nhiễm trả tiền, khuyến khích tiết kiệm, doanh thu đầu tư xanh); thân bài 2: phản đối (hộ thu nhập thấp chịu tỷ lệ cao hơn, vùng xa ít lựa chọn); kết bài: thuế carbon công bằng chỉ khi kèm hoàn trả cho hộ nghèo và đầu tư giao thông công cộng.",
      model: "Putting a price on carbon is often presented as the most efficient way to cut emissions, but its fairness is hotly contested. While a carbon tax has clear advantages over blunt regulation, it can only be considered fair if its burden is deliberately offset for those least able to bear it.\n\nAdvocates argue that a carbon tax embodies a simple principle: the polluter pays. By making fossil fuels more expensive, it gives every household and company a direct incentive to use less energy, switch to cleaner alternatives and invest in efficiency. Unlike a ban, which treats all users alike regardless of need, a tax allows people to choose how to respond. Moreover, the revenue it raises can be invested in renewable energy and public transport, thereby accelerating the very transition it encourages.\n\nCritics, however, point to a regressive flaw. Low-income households spend a larger share of their income on heating, cooking and transport, so a flat carbon tax takes proportionally more from them than from the wealthy. The problem is sharpest in rural areas, where public transport is scarce and residents have little choice but to drive. For these households, the tax may feel less like an incentive and more like a penalty for circumstances beyond their control.\n\nIn my view, the fairest design combines the tax with compensation. Part of the revenue should be returned directly to low-income households, and part should fund affordable public transport in underserved areas. Under such a design, the price signal remains — polluting activities still cost more — but the distributional harm is substantially reduced. A carbon tax, on its own, is efficient but incomplete; paired with redistribution, it can be both efficient and fair.",
      analysis: "Cấu trúc 4 đoạn cho Band 7.5+: (1) Mở bài nêu tranh luận + quan điểm có điều kiện (chỉ công bằng khi bù đắp có chủ đích). (2) Thân bài 1: nguyên tắc người gây ô nhiễm trả tiền, khuyến khích trực tiếp, doanh thu đầu tư chuyển đổi. (3) Thân bài 2: phản biện — tính lũy thoái, hộ nghèo chi tỷ lệ thu nhập cao hơn, vùng xa ít lựa chọn, cảm giác như hình phạt. (4) Kết bài: thiết kế kết hợp thuế + hoàn trả + đầu tư giao thông, giữ tín hiệu giá nhưng giảm tác hại phân phối. Điểm ngôn ngữ đáng học: embodies a simple principle, a regressive flaw, distributional harm, paired with redistribution — từ ngữ lập luận mức cao; hotly contested để mở bài.",
      phrases: [
        { en: "the polluter pays", vi: "người gây ô nhiễm trả tiền" },
        { en: "a regressive flaw", vi: "một khiếm khuyết lũy thoái" },
        { en: "a flat carbon tax", vi: "thuế carbon đồng mức" },
        { en: "deliberately offset", vi: "được bù đắp một cách có chủ đích" },
        { en: "paired with redistribution", vi: "kết hợp với phân phối lại" }
      ]
    },
    {
      wtype: "Câu hỏi hai phần",
      type: "Task 2",
      band: "Band 7.5+",
      title: "Câu hỏi hai phần: vì sao người trẻ ít đọc báo in và điều này có đáng lo",
      prompt: "Fewer young people read printed newspapers than in the past. Why is this the case, and is this a positive or negative development? (Band ước lượng nội bộ của web, không phải điểm thi thật.)",
      dataDesc: "Tình huống: người trẻ ít đọc báo in. Dàn ý: mở bài nêu xu hướng; thân bài 1: nguyên nhân (tin miễn phí tức thì trên điện thoại, báo in chậm và tốn tiền, thói quen video ngắn); thân bài 2: đánh giá — mặt tích cực (tiếp cận rộng, đa dạng nguồn) và mặt tiêu cực (đọc lướt, tin giả, mất báo chí điều tra sâu); kết bài: xu hướng trung tính về hình thức nhưng tiêu cực nếu đọc sâu biến mất.",
      model: "The decline of printed newspapers among young readers is one of the clearest media trends of recent decades. It is driven less by a loss of interest in news than by a transformation in how news is delivered and consumed, and its significance depends on what replaces print rather than on the decline itself.\n\nThe causes are largely practical. News on a phone is immediate, free and constantly updated, whereas a printed paper is fixed at the moment of printing and costs money. Young readers, who have grown up with on-demand media, naturally prefer a format that fits into short gaps in the day. In addition, video and social feeds have trained many readers to expect news in brief, visual form, which print, with its long articles and static layout, does not easily provide.\n\nWhether this shift is positive or negative is more complex. On the positive side, digital news is more accessible and diverse: a young reader can compare several sources in minutes and follow stories from around the world that a local paper would never cover. On the negative side, the shift encourages skimming rather than sustained reading, and it exposes readers to misinformation that spreads faster than corrections. Perhaps most seriously, the business model that once funded in-depth investigative reporting — advertising in print — has weakened, and no digital model has fully replaced it.\n\nIn conclusion, the move away from print is, in itself, neither good nor bad; it is a change of medium. It becomes negative only to the extent that it erodes deep reading and investigative journalism. If digital platforms can preserve those qualities — through subscriptions, public funding or new formats for long-form reporting — then young readers may lose paper without losing the public benefits that newspapers once provided.",
      analysis: "Cấu trúc 4 đoạn cho Band 7.5+: (1) Mở bài nêu xu hướng + luận điểm: ý nghĩa phụ thuộc vào thứ thay thế báo in, không phải sự suy giảm tự thân. (2) Thân bài 1: nguyên nhân thực tiễn — tức thì, miễn phí, cập nhật liên tục so với báo in cố định và tốn tiền; thói quen video ngắn. (3) Thân bài 2: đánh giá hai mặt — tích cực (tiếp cận, đa dạng) và tiêu cực (đọc lướt, tin giả, mô hình kinh doanh báo chí điều tra suy yếu). (4) Kết bài có điều kiện: thay đổi phương tiện tự thân trung tính, chỉ tiêu cực khi đọc sâu và báo chí điều tra bị xói mòn + điều kiện bảo tồn qua thuê bao, tài trợ công hay định dạng mới. Điểm ngôn ngữ đáng học: to the extent that, erodes deep reading, in itself neither good nor bad — cấu trúc lập luận mức cao.",
      phrases: [
        { en: "on-demand media", vi: "truyền thông xem khi cần" },
        { en: "in brief, visual form", vi: "ở dạng ngắn gọn, trực quan" },
        { en: "in-depth investigative reporting", vi: "báo chí điều tra chuyên sâu" },
        { en: "to the extent that", vi: "tới mức mà" },
        { en: "erodes deep reading", vi: "xói mòn việc đọc sâu" }
      ]
    }
  ]);

  // ---------------- Band 7.5+ — Nhập vai (4) ----------------
  CONTENT.roleplay.push.apply(CONTENT.roleplay, [
    {
      title: "Negotiating a Research Partnership Between Two Universities - Đàm phán hợp tác nghiên cứu giữa hai trường đại học",
      setting: "Bạn đại diện cho trường mình đàm phán hợp tác nghiên cứu với một trường đối tác: chia sẻ dữ liệu, phân chia kinh phí và quyền tác giả. Bạn đề nghị nguyên tắc chung, đáp lại lo ngại về dữ liệu nhạy cảm và chốt biên bản ghi nhớ.",
      partner: "Đại diện trường đối tác",
      goal: "Đàm phán: nêu nguyên tắc chung, xử lý lo ngại về dữ liệu và chốt biên bản ghi nhớ.",
      band: "Band 7.5+",
      chunks: ["Our proposal is based on three principles", "Data sharing must follow strict safeguards", "We suggest splitting the funding equally", "Authorship will reflect actual contribution", "Let us record this in a memorandum"],
      turns: [
        { from: "partner", text: "Thank you for coming. What principles should guide our partnership?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Đề xuất của chúng tôi dựa trên ba nguyên tắc: minh bạch, chia sẻ công bằng và tôn trọng quyền tác giả.", expect: "Our proposal is based on three principles: transparency, fair sharing and respect for authorship.", keywords: ["proposal", "principles", "transparency", "authorship"], hint: "Our proposal is based on...", tip: "Đàm phán cấp cao mở bằng nguyên tắc chung trước khi bàn chi tiết: transparency, fair sharing, respect for authorship.", chunks: ["Our proposal is based on three principles"] },
        { from: "partner", text: "We agree on principles. But we are concerned about sharing sensitive data." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Việc chia sẻ dữ liệu phải tuân theo biện pháp bảo vệ nghiêm ngặt, và chỉ dữ liệu đã ẩn danh mới được chia sẻ.", expect: "Data sharing must follow strict safeguards, and only anonymised data will be shared.", keywords: ["sharing", "safeguards", "anonymised", "shared"], hint: "Data sharing must follow...", tip: "Đáp lại lo ngại bằng must follow strict safeguards + giới hạn rõ (only anonymised data).", chunks: ["Data sharing must follow strict safeguards"] },
        { from: "partner", text: "That addresses our concern. What about funding and authorship?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng tôi đề nghị chia kinh phí đều nhau. Quyền tác giả sẽ phản ánh đóng góp thực tế. Chúng ta hãy ghi lại điều này trong biên bản ghi nhớ.", expect: "We suggest splitting the funding equally. Authorship will reflect actual contribution. Let us record this in a memorandum.", keywords: ["splitting", "funding", "authorship", "memorandum"], hint: "We suggest splitting...", tip: "Chốt đàm phán bằng ba câu ngắn: chia kinh phí, quyền tác giả, ghi vào biên bản ghi nhớ.", chunks: ["We suggest splitting the funding equally", "Authorship will reflect actual contribution", "Let us record this in a memorandum"] }
      ]
    },
    {
      title: "Presenting a Policy Brief to Senior Officials - Trình bày bản tóm tắt chính sách với quan chức cấp cao",
      setting: "Bạn trình bày bản tóm tắt chính sách về giảm rác thực phẩm với quan chức cấp cao: nêu vấn đề trong một phút, đề xuất ba giải pháp theo thứ tự ưu tiên và xin quyết định về bước đầu tiên.",
      partner: "Quan chức cấp cao",
      goal: "Trình bày ngắn gọn: vấn đề, ba giải pháp theo thứ tự ưu tiên và xin quyết định.",
      band: "Band 7.5+",
      chunks: ["The core problem is food waste in cities", "Our first recommendation is", "Our second and third recommendations are", "We seek a decision on the first step", "Thank you for your attention"],
      turns: [
        { from: "partner", text: "You have three minutes. What is the core problem?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vấn đề cốt lõi là rác thực phẩm ở thành phố: thực phẩm tốt vẫn bị vứt trong khi nhiều người cần nó.", expect: "The core problem is food waste in cities: good food is still thrown away while many people need it.", keywords: ["core", "problem", "waste", "cities"], hint: "The core problem is...", tip: "Trình bày với quan chức cấp cao mở bằng core problem trong một câu, kèm nghịch lý (good food thrown away while people need it).", chunks: ["The core problem is food waste in cities"] },
        { from: "partner", text: "What do you recommend?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Khuyến nghị đầu tiên của chúng tôi là cho phép cửa hàng bán thực phẩm giảm giá gần giờ đóng cửa. Khuyến nghị thứ hai và thứ ba là mở rộng ngân hàng thực phẩm và dạy lập kế hoạch bữa ăn ở trường học.", expect: "Our first recommendation is to allow shops to sell food at a reduced price near closing time. Our second and third recommendations are to expand food banks and to teach meal planning in schools.", keywords: ["recommendation", "reduced", "banks", "planning"], hint: "Our first recommendation is...", tip: "Nêu giải pháp theo thứ tự ưu tiên: first recommendation rồi second and third — quan chức thấy rõ đâu là bước đầu tiên.", chunks: ["Our first recommendation is", "Our second and third recommendations are"] },
        { from: "partner", text: "These are sensible. What do you need from us?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng tôi xin quyết định về bước đầu tiên trong tháng này. Cảm ơn bạn đã lắng nghe.", expect: "We seek a decision on the first step within this month. Thank you for your attention.", keywords: ["decision", "step", "month", "attention"], hint: "We seek a decision...", tip: "Kết thúc trình bày chính sách bằng lời xin quyết định cụ thể (first step, within this month) thay vì chỉ cảm ơn chung chung.", chunks: ["We seek a decision on the first step", "Thank you for your attention"] }
      ]
    },
    {
      title: "Handling a Media Interview After a Crisis - Trả lời phỏng vấn báo chí sau khủng hoảng",
      setting: "Sau sự cố rò rỉ dữ liệu nhỏ ở công ty, bạn trả lời phỏng vấn báo chí: thừa nhận sự cố, nêu rõ phạm vi ảnh hưởng, giải thích biện pháp khắc phục và cam kết minh bạch, không đổ lỗi hay suy đoán.",
      partner: "Phóng viên",
      goal: "Trả lời khủng hoảng: thừa nhận, nêu phạm vi, giải thích khắc phục và cam kết minh bạch.",
      band: "Band 7.5+",
      chunks: ["We acknowledge that an incident occurred", "The incident affected a limited number of accounts", "We have taken immediate steps to secure the system", "We will keep the public informed", "Thank you for your questions"],
      turns: [
        { from: "partner", text: "Can you confirm reports of a data leak at your company?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng tôi thừa nhận đã xảy ra sự cố. Sự cố ảnh hưởng tới một số lượng tài khoản hạn chế.", expect: "We acknowledge that an incident occurred. The incident affected a limited number of accounts.", keywords: ["acknowledge", "incident", "affected", "accounts"], hint: "We acknowledge that...", tip: "Trả lời khủng hoảng mở bằng acknowledge (thừa nhận) + phạm vi hạn chế (limited number) — không phủ nhận, không phóng đại.", chunks: ["We acknowledge that an incident occurred", "The incident affected a limited number of accounts"] },
        { from: "partner", text: "What have you done about it?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng tôi đã thực hiện các bước ngay lập tức để bảo mật hệ thống và thông báo cho những người dùng bị ảnh hưởng.", expect: "We have taken immediate steps to secure the system and to notify the affected users.", keywords: ["immediate", "steps", "secure", "notify"], hint: "We have taken immediate steps...", tip: "Nêu biện pháp khắc phục bằng have taken immediate steps + hai hành động: secure the system, notify users.", chunks: ["We have taken immediate steps to secure the system"] },
        { from: "partner", text: "Will you keep the public informed?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vâng, chúng tôi sẽ liên tục thông tin cho công chúng khi có thêm thông tin. Cảm ơn bạn đã đặt câu hỏi.", expect: "Yes, we will keep the public informed as more information becomes available. Thank you for your questions.", keywords: ["public", "informed", "information", "questions"], hint: "Yes, we will keep...", tip: "Kết thúc phỏng vấn khủng hoảng bằng cam kết minh bạch liên tục (keep informed as more information becomes available).", chunks: ["We will keep the public informed", "Thank you for your questions"] }
      ]
    },
    {
      title: "Chairing an International Conference Panel - Điều hành phiên thảo luận hội nghị quốc tế",
      setting: "Bạn điều hành phiên thảo luận quốc tế về giáo dục và công nghệ với ba diễn giả. Bạn giới thiệu chủ đề, mời từng diễn giả phát biểu ngắn, mời câu hỏi từ khán giả và tóm tắt kết luận.",
      partner: "Diễn giả hội nghị",
      goal: "Điều hành hội nghị: giới thiệu, mời diễn giả, mời câu hỏi và tóm tắt.",
      band: "Band 7.5+",
      chunks: ["Welcome to this panel on education and technology", "Our first speaker will address", "We now open the floor to questions", "To conclude, our speakers agree that", "Thank you to our speakers and audience"],
      turns: [
        { from: "partner", text: "Good afternoon. Shall we begin the panel?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào mừng mọi người tới phiên thảo luận về giáo dục và công nghệ. Diễn giả đầu tiên của chúng ta sẽ trình bày về học tập trực tuyến.", expect: "Welcome to this panel on education and technology. Our first speaker will address online learning.", keywords: ["welcome", "panel", "education", "technology"], hint: "Welcome to this panel...", tip: "Điều hành hội nghị mở bằng Welcome to this panel on + chủ đề, rồi giới thiệu diễn giả đầu tiên và chủ đề của họ.", chunks: ["Welcome to this panel on education and technology", "Our first speaker will address"] },
        { from: "partner", text: "Thank you. Online learning can expand access, but it cannot replace teachers." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Bây giờ chúng ta mở sàn cho câu hỏi từ khán giả.", expect: "Thank you. We now open the floor to questions from the audience.", keywords: ["open", "floor", "questions", "audience"], hint: "Thank you. We now open...", tip: "Chuyển sang phần hỏi đáp bằng open the floor to questions from the audience — cụm từ chuẩn của điều hành hội nghị.", chunks: ["We now open the floor to questions"] },
        { from: "partner", text: "A question from the audience: will technology replace teachers?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Để kết luận, các diễn giả của chúng ta đồng ý rằng công nghệ nên hỗ trợ giáo viên chứ không thay thế họ. Cảm ơn các diễn giả và khán giả.", expect: "To conclude, our speakers agree that technology should support teachers rather than replace them. Thank you to our speakers and audience.", keywords: ["conclude", "agree", "support", "audience"], hint: "To conclude, our speakers agree...", tip: "Kết thúc phiên thảo luận bằng To conclude + điểm đồng thuận (agree that) + cảm ơn cả diễn giả và khán giả.", chunks: ["To conclude, our speakers agree that", "Thank you to our speakers and audience"] }
      ]
    }
  ]);

  // ---------------- Band 7.5+ — Nghe dài (3) ----------------
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, [
    {
      section: "Section 4",
      band: "Band 7.5+",
      topic: "Bài giảng về đạo đức của chỉnh sửa gene",
      text: "Today, I would like to discuss one of the most difficult ethical questions in modern science: should we edit the genes of future children? The technology, known as gene editing, allows scientists to change specific parts of DNA with remarkable precision. In principle, it could prevent serious inherited diseases before a child is even born. That prospect explains much of the enthusiasm for the technology. However, the same precision raises profound concerns. A change made to an embryo would be passed on to all future generations, who cannot consent to it. Moreover, the line between preventing disease and enhancing traits — such as intelligence or appearance — is far from clear. Once the technology is permitted for medical reasons, pressure to use it for enhancement may be difficult to resist. Different societies have responded differently. Some have banned heritable gene editing entirely, while others allow research under strict conditions. What is striking is that there is no global agreement, even though the consequences of a decision in one country could affect the whole human gene pool. In my view, the debate should not focus only on what is technically possible. It should focus on what kind of future we want to create, and who should have the right to decide it.",
      questions: [
        { type: "MC", q: "What could gene editing prevent in principle?", o: ["All diseases", "Serious inherited diseases before a child is born", "Ageing", "Injuries"], a: 1, why: "Bài giảng nói về nguyên tắc, chỉnh sửa gene có thể ngăn ngừa bệnh di truyền nghiêm trọng trước khi đứa trẻ ra đời." },
        { type: "MC", q: "Why is editing an embryo particularly concerning?", o: ["Because it is expensive", "Because the change would be passed to all future generations who cannot consent", "Because it is slow", "Because it only works on adults"], a: 1, why: "Thay đổi ở phôi sẽ được truyền cho mọi thế hệ tương lai, những người không thể đồng ý với nó." },
        { type: "MATCH", q: "Which distinction is described as far from clear?", o: ["Between research and teaching", "Between preventing disease and enhancing traits", "Between medicine and surgery"], a: 1, why: "Ranh giới giữa ngăn ngừa bệnh và tăng cường đặc điểm — như trí thông minh hay ngoại hình — còn xa mới rõ ràng." },
        { type: "COMP", q: "Some countries have banned heritable gene editing ___.", answer: "entirely", why: "Một số nước đã cấm hoàn toàn chỉnh sửa gene di truyền, trong khi số khác cho phép nghiên cứu với điều kiện nghiêm ngặt." },
        { type: "TF", q: "There is a global agreement on heritable gene editing.", o: ["True", "False"], a: 1, why: "Câu này sai vì điều đáng chú ý là không có thỏa thuận toàn cầu, dù hậu quả của quyết định ở một nước có thể ảnh hưởng tới toàn bộ vốn gene con người." }
      ]
    },
    {
      section: "Section 4",
      band: "Band 7.5+",
      topic: "Bài giảng về nền kinh tế ban đêm và thành phố 24 giờ",
      text: "We usually think of a city's economy as daytime: offices, shops and factories. Yet a growing share of economic activity now takes place after dark. Restaurants, theatres, hospitals, transport and delivery all operate through the night, creating what researchers call the night-time economy. This economy has clear benefits. It provides jobs for people who prefer or need to work at night, and it offers services to residents whose lives do not follow a standard daytime schedule. A city that functions at night can also feel safer, because streets with people, lights and open businesses tend to deter crime more effectively than empty, dark streets. However, the night-time economy also creates tensions. Residents who live near busy nightlife areas may suffer from noise and disturbed sleep, which can affect their health and work. Night workers themselves may face health risks from disrupted sleep patterns and limited access to services that close at night, such as childcare. Policymakers, therefore, face a balancing act. They must support the benefits of a 24-hour city while protecting residents' and workers' sleep. Some cities have appointed night mayors to mediate between businesses, residents and workers. Whether this model succeeds may determine whether the 24-hour city becomes a sign of vitality or a source of chronic conflict.",
      questions: [
        { type: "MC", q: "What is the night-time economy?", o: ["Only bars and clubs", "Economic activity after dark, including restaurants, theatres, hospitals, transport and delivery", "Only night markets", "Only emergency services"], a: 1, why: "Bài giảng liệt kê: nhà hàng, nhà hát, bệnh viện, dịch vụ vận tải và mạng lưới giao hàng đều hoạt động suốt đêm, tạo nên nền kinh tế ban đêm." },
        { type: "MC", q: "Why can a city functioning at night feel safer?", o: ["Because police work more at night", "Because streets with people, lights and open businesses deter crime more effectively", "Because criminals sleep at night", "Because cameras work better at night"], a: 1, why: "Thành phố hoạt động về đêm có thể cảm thấy an toàn hơn vì đường phố có người, ánh sáng và cửa hàng mở có xu hướng ngăn chặn tội phạm hiệu quả hơn đường phố trống và tối." },
        { type: "MATCH", q: "Which health risk for night workers is mentioned?", o: ["Back pain", "Health risks from disrupted sleep patterns", "Eye strain"], a: 1, why: "Người làm việc ban đêm có thể đối mặt rủi ro sức khỏe từ mô hình giấc ngủ bị phá vỡ và hạn chế tiếp cận dịch vụ đóng cửa về đêm như giữ trẻ." },
        { type: "COMP", q: "Some cities have appointed night ___ to mediate between businesses, residents and workers.", answer: "mayors", why: "Một số thành phố đã bổ nhiệm thị trưởng ban đêm để hòa giải giữa doanh nghiệp, cư dân và người lao động." },
        { type: "TF", q: "The night-time economy has only benefits and no tensions.", o: ["True", "False"], a: 1, why: "Câu này sai vì nền kinh tế ban đêm cũng tạo ra căng thẳng: cư dân gần khu vực giải trí về đêm có thể chịu tiếng ồn và giấc ngủ bị quấy rầy." }
      ]
    },
    {
      section: "Section 3",
      band: "Band 7.5+",
      topic: "Trao đổi học thuật về độ tin cậy của khảo sát trực tuyến",
      text: "A: I am worried about the reliability of our online survey. We received 2000 responses in two days, which seems too fast. B: That speed is suspicious, but it does not necessarily mean the data is useless. What concerns you most? A: First, we cannot verify who responded. The same person could answer several times, and we have no way to check their age or background. B: That is a valid concern for open online surveys. However, we can look for patterns: identical answers in a very short time, or responses from the same device, may indicate duplicates. A: We did find 150 responses that were completed in under one minute, which is almost impossible for a 30-question survey. B: Those should probably be excluded. What about the rest of the data? A: The remaining responses show a consistent pattern across age groups, which suggests that most respondents took the survey seriously. B: That is reassuring. Still, we should acknowledge the limitation in our report. We can state clearly that the sample was self-selected, not random, and therefore the results cannot be generalised to the whole population. A: I agree. Transparency about limitations is better than pretending the data is perfect. B: Exactly. A survey with honest limitations is far more credible than one that hides them.",
      questions: [
        { type: "MC", q: "Why is the researcher worried about the survey?", o: ["Because too few people responded", "Because 2000 responses arrived in two days, which seems too fast", "Because the survey was too long", "Because nobody answered"], a: 1, why: "Nhà nghiên cứu lo lắng vì khảo sát nhận 2000 phản hồi trong hai ngày, có vẻ quá nhanh." },
        { type: "MC", q: "Which responses should probably be excluded?", o: ["Responses from old people", "150 responses completed in under one minute", "Responses from students", "The first 100 responses"], a: 1, why: "Nhóm tìm thấy 150 phản hồi hoàn thành dưới một phút, gần như không thể với khảo sát 30 câu hỏi, nên có lẽ cần loại bỏ." },
        { type: "MATCH", q: "What suggests most respondents took the survey seriously?", o: ["The high number of responses", "A consistent pattern across age groups in the remaining responses", "The short completion time"], a: 1, why: "Các phản hồi còn lại cho thấy mô hình nhất quán giữa các nhóm tuổi, cho thấy hầu hết người trả lời đã làm khảo sát nghiêm túc." },
        { type: "COMP", q: "The sample was self-selected, not ___, so results cannot be generalised.", answer: "random", why: "Báo cáo nên nêu rõ mẫu tự chọn, không phải ngẫu nhiên, nên kết quả không thể khái quát cho toàn bộ dân số." },
        { type: "TF", q: "The researchers agree that hiding limitations makes a survey more credible.", o: ["True", "False"], a: 1, why: "Câu này sai vì hai người đồng ý rằng minh bạch về hạn chế tốt hơn giả vờ dữ liệu hoàn hảo, và khảo sát có hạn chế trung thực đáng tin hơn nhiều so với khảo sát che giấu chúng." }
      ]
    }
  ]);

  // ---------------- Band 7.5+ — Nói (3) ----------------
  CONTENT.speaking.push.apply(CONTENT.speaking, [
    {
      partNum: 2,
      topicStd: "Bản thân và giải quyết vấn đề",
      part: "Part 2",
      topic: "Describe a complex problem you solved - Mô tả một vấn đề phức tạp bạn đã giải quyết",
      band: "Band 7.5+",
      lines: [
        { who: "Cue card", en: "Describe a complex problem you solved. You should say: what the problem was, why it was complex, what steps you took, and explain what you learned from the experience.", vi: "Hãy mô tả một vấn đề phức tạp bạn đã giải quyết. Bạn nên nói: vấn đề đó là gì, vì sao nó phức tạp, bạn đã thực hiện những bước nào, và giải thích bạn đã học được gì từ trải nghiệm đó." },
        { who: "Candidate", en: "I would like to talk about a project at work where our team had to reduce delivery delays without increasing costs.", vi: "Tôi muốn nói về một dự án ở nơi làm việc, nơi nhóm của tôi phải giảm chậm giao hàng mà không tăng chi phí." },
        { who: "Candidate", en: "The problem was complex because it involved several departments, each with its own priorities, and because any change in one area affected the others.", vi: "Vấn đề phức tạp vì nó liên quan tới nhiều phòng ban, mỗi phòng có ưu tiên riêng, và vì bất kỳ thay đổi nào ở một khu vực cũng ảnh hưởng tới các khu vực khác." },
        { who: "Candidate", en: "We began by mapping the whole delivery process and identifying the two stages where delays were longest. Then we tested a small change in one warehouse before applying it more widely.", vi: "Chúng tôi bắt đầu bằng cách vẽ toàn bộ quy trình giao hàng và xác định hai giai đoạn chậm nhất. Sau đó chúng tôi thử một thay đổi nhỏ ở một kho trước khi áp dụng rộng rãi hơn." },
        { who: "Candidate", en: "The result was a 20 percent reduction in delays within three months. What I learned is that complex problems are best tackled by breaking them into smaller parts and testing solutions on a small scale first.", vi: "Kết quả là chậm giao hàng giảm 20% trong ba tháng. Điều tôi học được là vấn đề phức tạp nên được xử lý tốt nhất bằng cách chia thành phần nhỏ hơn và thử giải pháp ở quy mô nhỏ trước." }
      ],
      quiz: [
        { q: "Vì sao vấn đề phức tạp, theo Candidate?", o: ["Vì thiếu tiền", "Vì liên quan nhiều phòng ban với ưu tiên riêng, và thay đổi ở một khu vực ảnh hưởng tới khu vực khác", "Vì thiếu nhân viên"], a: 1, why: "Candidate nói: it involved several departments, each with its own priorities, and any change in one area affected the others." },
        { q: "Nhóm đã bắt đầu bằng bước nào?", o: ["Tăng chi phí", "Vẽ toàn bộ quy trình giao hàng và xác định hai giai đoạn chậm nhất", "Sa thải nhân viên"], a: 1, why: "Candidate nói: We began by mapping the whole delivery process and identifying the two stages where delays were longest." },
        { q: "Cụm 'tackled by breaking them into smaller parts' có nghĩa là gì?", o: ["xử lý bằng cách chia thành phần nhỏ hơn", "bỏ qua vấn đề", "giao vấn đề cho người khác"], a: 0, why: "Tackled by breaking into smaller parts nghĩa là xử lý bằng cách chia thành phần nhỏ hơn." }
      ]
    },
    {
      partNum: 3,
      topicStd: "Toàn cầu hóa và văn hóa",
      part: "Part 3",
      topic: "Globalisation and Local Identity - Toàn cầu hóa và bản sắc địa phương",
      band: "Band 7.5+",
      lines: [
        { who: "Examiner", en: "Does globalisation threaten local cultures?", vi: "Toàn cầu hóa có đe dọa văn hóa địa phương không?" },
        { who: "Candidate", en: "It can, but the effect is not uniform. In some places, global brands and media have displaced local traditions. In others, global platforms have actually helped local artists reach a wider audience than ever before.", vi: "Nó có thể, nhưng tác động không đồng đều. Ở một số nơi, thương hiệu và truyền thông toàn cầu đã thay thế truyền thống địa phương. Ở nơi khác, nền tảng toàn cầu thực tế đã giúp nghệ sĩ địa phương tiếp cận khán giả rộng hơn bao giờ hết." },
        { who: "Examiner", en: "Should governments protect local cultures?", vi: "Chính phủ có nên bảo vệ văn hóa địa phương không?" },
        { who: "Candidate", en: "To some extent, yes — for example, by funding local arts and teaching local languages in schools. However, protection should not become isolation. A culture that never changes risks becoming a museum piece rather than a living tradition.", vi: "Ở một mức độ nào đó, có — chẳng hạn bằng cách tài trợ nghệ thuật địa phương và dạy ngôn ngữ địa phương ở trường học. Tuy nhiên, bảo vệ không nên trở thành cô lập. Một nền văn hóa không bao giờ thay đổi có nguy cơ trở thành hiện vật bảo tàng thay vì truyền thống sống." },
        { who: "Examiner", en: "Will local identities survive in a globalised world?", vi: "Bản sắc địa phương có tồn tại được trong thế giới toàn cầu hóa không?" },
        { who: "Candidate", en: "I believe they will, but in changed form. Identities have always adapted to new influences, and globalisation is simply the latest, albeit the fastest, wave of influence. The local cultures that survive will be those that adapt without losing their core values.", vi: "Tôi tin chúng sẽ tồn tại, nhưng dưới hình thức đã thay đổi. Bản sắc luôn thích nghi với ảnh hưởng mới, và toàn cầu hóa đơn giản là làn sóng ảnh hưởng mới nhất, dù là nhanh nhất. Văn hóa địa phương tồn tại được sẽ là những văn hóa thích nghi mà không đánh mất giá trị cốt lõi." }
      ],
      quiz: [
        { q: "Theo Candidate, tác động của toàn cầu hóa lên văn hóa địa phương như thế nào?", o: ["Luôn tiêu cực", "Không đồng đều: có nơi truyền thống bị thay thế, có nơi nghệ sĩ địa phương tiếp cận khán giả rộng hơn", "Không có tác động gì"], a: 1, why: "Candidate nói: the effect is not uniform — có nơi global brands displaced local traditions, có nơi global platforms helped local artists reach a wider audience." },
        { q: "Theo Candidate, bảo vệ văn hóa không nên trở thành điều gì?", o: ["Tài trợ nghệ thuật", "Sự cô lập", "Dạy ngôn ngữ địa phương"], a: 1, why: "Candidate nói: protection should not become isolation." },
        { q: "Cụm 'a museum piece rather than a living tradition' có nghĩa là gì?", o: ["hiện vật bảo tàng thay vì truyền thống sống", "truyền thống sống động", "bảo tàng nghệ thuật"], a: 0, why: "Cụm này đối chiếu a museum piece (hiện vật bảo tàng, tĩnh) với a living tradition (truyền thống sống)." }
      ]
    },
    {
      partNum: 3,
      topicStd: "Khoa học và đạo đức",
      part: "Part 3",
      topic: "Science, Ethics and Society - Khoa học, đạo đức và xã hội",
      band: "Band 7.5+",
      lines: [
        { who: "Examiner", en: "Should there be limits on scientific research?", vi: "Có nên đặt giới hạn cho nghiên cứu khoa học không?" },
        { who: "Candidate", en: "Yes, but the limits should be based on risk and consent, not on fear alone. Research that could cause irreversible harm, or that affects people who cannot consent, needs particularly careful oversight.", vi: "Có, nhưng giới hạn nên dựa trên rủi ro và sự đồng ý, chứ không chỉ dựa trên nỗi sợ. Nghiên cứu có thể gây hại không thể đảo ngược, hoặc ảnh hưởng tới những người không thể đồng ý, cần được giám sát đặc biệt cẩn thận." },
        { who: "Examiner", en: "Who should decide these limits: scientists, governments or the public?", vi: "Ai nên quyết định các giới hạn này: nhà khoa học, chính phủ hay công chúng?" },
        { who: "Candidate", en: "No single group should decide alone. Scientists understand the technical risks, governments can enforce rules, and the public has a legitimate stake in decisions that affect future generations. A balanced process needs all three.", vi: "Không nhóm đơn lẻ nào nên tự quyết định. Nhà khoa học hiểu rủi ro kỹ thuật, chính phủ có thể thực thi quy tắc, và công chúng có lợi ích chính đáng trong các quyết định ảnh hưởng tới thế hệ tương lai. Một quy trình cân bằng cần cả ba." },
        { who: "Examiner", en: "Does the public understand science well enough to take part in such decisions?", vi: "Công chúng có hiểu khoa học đủ để tham gia các quyết định như vậy không?" },
        { who: "Candidate", en: "Not always in technical detail, but the public does not need to understand every mechanism to judge values: whether a technology is fair, who benefits and who bears the risk. Those are ethical questions, not purely technical ones.", vi: "Không phải lúc nào cũng ở chi tiết kỹ thuật, nhưng công chúng không cần hiểu mọi cơ chế để phán xét giá trị: liệu công nghệ có công bằng không, ai hưởng lợi và ai chịu rủi ro. Đó là câu hỏi đạo đức, không thuần túy kỹ thuật." }
      ],
      quiz: [
        { q: "Theo Candidate, giới hạn nghiên cứu nên dựa trên điều gì?", o: ["Chỉ dựa trên nỗi sợ", "Dựa trên rủi ro và sự đồng ý", "Dựa trên chi phí"], a: 1, why: "Candidate nói: limits should be based on risk and consent, not on fear alone." },
        { q: "Theo Candidate, ai nên quyết định giới hạn?", o: ["Chỉ nhà khoa học", "Chỉ chính phủ", "Cả ba: nhà khoa học, chính phủ và công chúng"], a: 2, why: "Candidate nói: No single group should decide alone; a balanced process needs all three." },
        { q: "Công chúng không cần hiểu mọi cơ chế để phán xét điều gì, theo Candidate?", o: ["Chi tiết kỹ thuật", "Giá trị: công nghệ có công bằng không, ai hưởng lợi và ai chịu rủi ro", "Cách viết báo cáo"], a: 1, why: "Candidate nói: the public does not need to understand every mechanism to judge values: whether a technology is fair, who benefits and who bears the risk." }
      ]
    }
  ]);

  // ---------------- Band 7.5+ — Ngữ pháp (2) ----------------
  CONTENT.grammar.push.apply(CONTENT.grammar, [
    {
      fam: "Cấu trúc nhấn mạnh và đặc biệt",
      hook: "Muốn viết câu phức nhiều tầng mà không làm người đọc lạc, chỉ cần giữ một ý chính và để các mệnh đề phụ phục vụ nó.",
      level: "Band 7.5+",
      name: "Câu phức nhiều tầng với mệnh đề lồng nhau",
      explain: "Nhìn hai câu này trước nhé: The policy, which was introduced to reduce waste, failed because shops, which feared losing customers, refused to cooperate. (Chính sách, vốn được đưa ra để giảm rác, đã thất bại vì các cửa hàng, vốn sợ mất khách, từ chối hợp tác.) The book that I bought yesterday, which my friend recommended, is about cities that grew along ancient trade routes. (Cuốn sách tôi mua hôm qua, mà bạn tôi giới thiệu, nói về các thành phố mọc lên dọc tuyến thương mại cổ.) Sau ví dụ là quy tắc: câu nhiều tầng lồng mệnh đề quan hệ vào trong mệnh đề chính. Để câu không rối, mỗi mệnh đề phụ phải bám sát danh từ ngay trước nó, và ý chính của câu (policy failed; book is about cities) phải đọc được ngay khi bỏ các mệnh đề phụ đi. Lỗi hay gặp nhất là lồng quá nhiều tầng khiến người đọc quên mất chủ ngữ chính là ai.",
      examples: ["The policy, which was introduced to reduce waste, failed because shops refused to cooperate.", "The book that I bought yesterday is about cities that grew along ancient trade routes.", "Cities that understand their history are less likely to erase it."],
      tip: "Hãy kiểm tra bằng cách bỏ mọi mệnh đề phụ: nếu câu chính còn lại vẫn trọn nghĩa và rõ ràng thì câu nhiều tầng của bạn đã đạt.",
      model: "The attention that readers give to news, which is now fragmented by feeds, shapes what journalists choose to publish.",
      modelVi: "Sự chú ý độc giả dành cho tin tức, vốn nay bị phân mảnh bởi nguồn tin, định hình những gì nhà báo chọn đăng.",
      quiz: [
        { q: "Trong câu 'The policy, which was introduced to reduce waste, failed', ý chính là:", o: ["The policy was introduced", "The policy failed", "Waste was reduced"], a: 1, why: "Bỏ mệnh đề phụ which was introduced to reduce waste, câu chính còn lại là The policy failed." },
        { q: "Mệnh đề 'which feared losing customers' trong ví dụ mô tả danh từ nào?", o: ["policy", "shops", "customers"], a: 1, why: "Mệnh đề quan hệ đứng ngay sau danh từ nó mô tả: shops, which feared losing customers." },
        { q: "Trong câu 'The book that I bought yesterday is about cities', mệnh đề 'that I bought yesterday' mô tả:", o: ["cities", "book", "yesterday"], a: 1, why: "That I bought yesterday đứng sau và mô tả book." },
        { q: "Lỗi hay gặp nhất khi viết câu nhiều tầng là:", o: ["Dùng quá ít mệnh đề", "Lồng quá nhiều tầng khiến người đọc quên chủ ngữ chính", "Dùng câu quá ngắn"], a: 1, why: "Phần explain nêu rõ lỗi hay gặp nhất là lồng quá nhiều tầng khiến người đọc quên mất chủ ngữ chính là ai." },
        { q: "Chọn câu nhiều tầng đúng:", o: ["The city that grew along the river, which traders used, is now a port.", "The city that grew along the river which traders used is now a port, which.", "The city, that grew along the river, is now a port."], a: 0, why: "Mệnh đề that grew along the river xác định city, mệnh đề which traders used phụ thêm về river và đặt giữa dấu phẩy đúng cách." },
        { q: "Câu nào sai?", o: ["Cities that understand their history are less likely to erase it.", "Cities, that understand their history, are less likely to erase it.", "The book, which my friend recommended, is excellent."], a: 1, why: "Mệnh đề that understand their history là xác định (xác định cities nào) nên không đặt giữa hai dấu phẩy." },
        { q: "Bỏ mệnh đề phụ trong 'The attention that readers give to news shapes publishing', câu chính là:", o: ["The attention shapes publishing.", "Readers give attention.", "News shapes publishing."], a: 0, why: "Bỏ that readers give to news, câu chính còn lại là The attention shapes publishing." },
        { q: "Mệnh đề quan hệ nên đứng ở đâu?", o: ["Ở cuối câu, xa danh từ nó mô tả", "Ngay sau danh từ nó mô tả", "Ở đầu câu, trước chủ ngữ"], a: 1, why: "Quy tắc: mỗi mệnh đề phụ phải bám sát danh từ ngay trước nó." }
      ]
    },
    {
      fam: "Giới từ và liên từ",
      hook: "Muốn nối ý một cách tinh tế ở band cao, đừng chỉ dùng but và however — hãy dùng nevertheless, notwithstanding và albeit.",
      level: "Band 7.5+",
      name: "Từ nối học thuật tinh tế: nevertheless, notwithstanding, albeit",
      explain: "Nhìn ba câu này trước nhé: The plan is expensive. Nevertheless, it is worth trying. (Kế hoạch tốn kém. Tuy vậy, nó đáng thử.) Notwithstanding the cost, the plan is worth trying. (Bất chấp chi phí, kế hoạch đáng thử.) The plan, albeit expensive, is worth trying. (Kế hoạch, dù tốn kém, đáng thử.) Sau ví dụ là quy tắc: nevertheless là trạng từ nối, đứng đầu câu hoặc sau chủ ngữ, nghĩa là tuy vậy; notwithstanding là giới từ, đứng trước danh từ hoặc cụm danh từ, nghĩa là bất chấp; albeit là liên từ rút gọn, đứng trước tính từ hoặc cụm tính từ, nghĩa là dù. Ba từ này cùng diễn tả nhượng bộ nhưng khác nhau về vị trí và dạng từ đi kèm — nhầm vị trí là lỗi hay gặp nhất.",
      examples: ["The plan is expensive. Nevertheless, it is worth trying.", "Notwithstanding the cost, the plan is worth trying.", "The plan, albeit expensive, is worth trying."],
      tip: "Hãy nhớ theo dạng từ đi kèm: nevertheless + cả câu, notwithstanding + danh từ, albeit + tính từ.",
      model: "The survey, albeit limited in size, provides useful insights. Notwithstanding its limitations, the report is widely cited. Nevertheless, its conclusions should be treated with care.",
      modelVi: "Khảo sát, dù quy mô hạn chế, cung cấp thông tin hữu ích. Bất chấp hạn chế của nó, báo cáo được trích dẫn rộng rãi. Tuy vậy, kết luận của nó nên được xử lý thận trọng.",
      quiz: [
        { q: "The plan is expensive. ___, it is worth trying.", o: ["Albeit", "Notwithstanding", "Nevertheless"], a: 2, why: "Nevertheless là trạng từ nối đứng đầu câu thứ hai, nghĩa là tuy vậy." },
        { q: "___ the cost, the plan is worth trying.", o: ["Nevertheless", "Notwithstanding", "Albeit"], a: 1, why: "Notwithstanding là giới từ đứng trước danh từ the cost, nghĩa là bất chấp." },
        { q: "The plan, ___ expensive, is worth trying.", o: ["nevertheless", "notwithstanding", "albeit"], a: 2, why: "Albeit đứng trước tính từ expensive trong mệnh đề rút gọn." },
        { q: "The survey, ___ limited in size, provides useful insights.", o: ["albeit", "nevertheless", "notwithstanding the"], a: 0, why: "Albeit + cụm tính từ limited in size." },
        { q: "Chọn câu đúng:", o: ["Albeit the cost, the plan is worth trying.", "Notwithstanding the cost, the plan is worth trying.", "Nevertheless the cost, the plan is worth trying."], a: 1, why: "Trước danh từ the cost phải dùng giới từ notwithstanding." },
        { q: "Câu nào sai?", o: ["Nevertheless, the report is widely cited.", "Notwithstanding its limitations, the report is widely cited.", "The report, nevertheless expensive, is widely cited."], a: 2, why: "Trước tính từ expensive phải dùng albeit, không dùng nevertheless." },
        { q: "Từ nào có nghĩa là bất chấp và đi với danh từ?", o: ["nevertheless", "notwithstanding", "albeit"], a: 1, why: "Notwithstanding nghĩa là bất chấp và là giới từ đi với danh từ." },
        { q: "Từ nào có nghĩa là tuy vậy và đứng đầu câu?", o: ["albeit", "notwithstanding", "nevertheless"], a: 2, why: "Nevertheless nghĩa là tuy vậy và thường đứng đầu câu thứ hai." }
      ]
    }
  ]);

  // ---------------- Band 7.5+ — Luyện viết (2) + Gõ câu (2) ----------------
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, [
    {
      band: "Band 7.5+",
      kind: "combine",
      title: "Nối câu bằng notwithstanding: nhượng bộ tinh tế",
      prompt: "Nối hai câu thành một câu bằng notwithstanding. / Combine the sentences with notwithstanding.",
      given: "The plan is expensive. / It is worth trying.",
      model: "Notwithstanding the cost, the plan is worth trying.",
      note: "Kỹ thuật này đổi câu 'The plan is expensive' thành cụm danh từ the cost sau notwithstanding, tạo câu nhượng bộ tinh tế mức band cao."
    },
    {
      band: "Band 7.5+",
      kind: "order",
      title: "Sắp xếp câu phức nhiều tầng",
      prompt: "Sắp xếp các mảnh thành câu phức nhiều tầng đúng. / Put the parts in the correct order for a multi-clause sentence.",
      given: "is about cities / The book / that I bought yesterday / that grew along ancient trade routes",
      model: "The book that I bought yesterday is about cities that grew along ancient trade routes.",
      note: "Kỹ thuật này đặt mỗi mệnh đề quan hệ ngay sau danh từ nó mô tả: that I bought yesterday sau book, that grew along ancient trade routes sau cities."
    }
  ]);
  CONTENT.typing.push.apply(CONTENT.typing, [
    {
      level: "Band 7.5+",
      title: "Câu học thuật sắc thái và nhượng bộ tinh tế",
      sentences: [
        "Notwithstanding the cost, the plan is worth trying for its long-term benefits.",
        "The policy, albeit expensive, nevertheless deserves serious consideration.",
        "Attention, in this view, is not merely a personal virtue but a shared resource.",
        "What is striking is that there is no global agreement on this question.",
        "The past is not merely preserved in museums but embedded in street plans.",
        "A culture that never changes risks becoming a museum piece rather than a living tradition.",
        "It would be a mistake to treat this as a purely technological problem.",
        "The most promising responses are likely to be cultural as much as technical.",
        "Until companies take fuller accounting seriously, the price will remain incomplete.",
        "In conclusion, the fairest design combines efficiency with deliberate compensation."
      ]
    },
    {
      level: "Band 7.5+",
      title: "Câu kết luận có chiều sâu cho Task 2 band cao",
      sentences: [
        "In conclusion, neither extreme is satisfactory when the issue affects millions of people.",
        "A system that combines both approaches would be faster without sacrificing fairness.",
        "The move away from print is, in itself, neither good nor bad; it is a change of medium.",
        "It becomes negative only to the extent that it erodes deep reading and investigative journalism.",
        "On the whole, the benefits of the policy outweigh its drawbacks when compensation is included.",
        "Whether this model succeeds may determine whether the city becomes vibrant or divided.",
        "The key question is not whether change will happen but whether societies will prepare for it.",
        "A fairer assessment would include the health of workers throughout the supply chain.",
        "Such a design preserves efficiency while substantially reducing distributional harm.",
        "Ultimately, lasting change requires both clear rules and responsible individual action."
      ]
    }
  ]);

})();
