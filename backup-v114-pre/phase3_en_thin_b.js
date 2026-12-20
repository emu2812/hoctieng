// ============================================================
// phase3_en_thin_b.js — BATCH BỔ SUNG PHA 3 (vòng thin_b)
// Chương IELTS mỏng nhất đo ngày 27/10/2026: Band 3.5, Band 4.0, Band 4.5.
// Mỗi chương +34 bước: từ vựng 6 bộ, ngữ pháp 3 trạm, đọc 4 bài,
// nghe dài 3 bài, nói 4 kịch bản, nhập vai 4, viết 3, luyện viết 3,
// gõ câu 4 bộ. Nội dung tự soạn 100%, tiếng Việt đơn giản,
// ví dụ trước quy tắc sau. Chỉ append vào CONTENT, không sửa file chính.
// ============================================================
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.vocab.push.apply(CONTENT.vocab, [
    // ---------- BAND 3.5 — TỪ VỰNG ----------
    { topic: "Người hàng xóm thân thiện", theme: "Người hàng xóm thân thiện - Friendly Neighbours", band: "Band 3.5", cards: [
      { w: "neighbour", ipa: "/ˈneɪbə/", vi: "hàng xóm", col: "a kind neighbour", ex: "Mrs Lan is a kind neighbour.", exv: "Bà Lan là một người hàng xóm tốt bụng." },
      { w: "kind", ipa: "/kaɪnd/", vi: "tốt bụng", col: "a kind smile", ex: "He has a kind smile for everyone.", exv: "Anh ấy nở nụ cười hiền với mọi người." },
      { w: "smile", ipa: "/smaɪl/", vi: "nụ cười; mỉm cười", col: "a warm smile", ex: "Her warm smile makes guests feel welcome.", exv: "Nụ cười ấm áp của cô ấy khiến khách thấy thoải mái." },
      { w: "helpful", ipa: "/ˈhelpfl/", vi: "hay giúp đỡ", col: "a helpful friend", ex: "My neighbour is helpful when my bike breaks.", exv: "Hàng xóm của tôi hay giúp đỡ khi xe đạp của tôi hỏng." },
      { w: "polite", ipa: "/pəˈlaɪt/", vi: "lịch sự", col: "polite words", ex: "Please and thank you are polite words.", exv: "Làm ơn và cảm ơn là những lời lịch sự." },
      { w: "quiet", ipa: "/ˈkwaɪət/", vi: "yên tĩnh; ít nói", col: "a quiet street", ex: "Our street is quiet in the evening.", exv: "Phố của chúng tôi yên tĩnh vào buổi tối." },
      { w: "noisy", ipa: "/ˈnɔɪzi/", vi: "ồn ào", col: "a noisy dog", ex: "The noisy dog barks at night.", exv: "Con chó ồn ào sủa vào ban đêm." },
      { w: "tall", ipa: "/tɔːl/", vi: "cao", col: "a tall man", ex: "Mr Ba is a tall man with grey hair.", exv: "Bác Ba là người đàn ông cao với mái tóc bạc." },
      { w: "short", ipa: "/ʃɔːt/", vi: "thấp; ngắn", col: "short hair", ex: "She has short hair and big eyes.", exv: "Cô ấy có mái tóc ngắn và đôi mắt to." },
      { w: "slim", ipa: "/slɪm/", vi: "mảnh mai", col: "a slim girl", ex: "The slim girl runs fast in the morning.", exv: "Cô gái mảnh mai chạy nhanh vào buổi sáng." },
      { w: "curly", ipa: "/ˈkɜːli/", vi: "xoăn", col: "curly hair", ex: "My sister has curly hair.", exv: "Em gái tôi có mái tóc xoăn." },
      { w: "beard", ipa: "/bɪəd/", vi: "râu", col: "a short beard", ex: "Grandpa has a short beard.", exv: "Ông tôi có bộ râu ngắn." },
      { w: "glasses", ipa: "/ˈɡlɑːsɪz/", vi: "kính mắt", col: "wear glasses", ex: "My father wears glasses when he reads.", exv: "Bố tôi đeo kính khi đọc sách." },
      { w: "voice", ipa: "/vɔɪs/", vi: "giọng nói", col: "a soft voice", ex: "She speaks in a soft voice.", exv: "Cô ấy nói bằng giọng nhẹ nhàng." },
      { w: "laugh", ipa: "/lɑːf/", vi: "tiếng cười; cười", col: "a happy laugh", ex: "His happy laugh fills the small yard.", exv: "Tiếng cười vui vẻ của anh ấy vang khắp sân nhỏ." },
      { w: "wave", ipa: "/weɪv/", vi: "vẫy tay", col: "wave hello", ex: "We wave hello to our neighbours every morning.", exv: "Chúng tôi vẫy tay chào hàng xóm mỗi sáng." },
      { w: "greet", ipa: "/ɡriːt/", vi: "chào hỏi", col: "greet a guest", ex: "Children greet guests at the gate.", exv: "Trẻ con chào khách ở cổng." },
      { w: "chat", ipa: "/tʃæt/", vi: "trò chuyện", col: "chat with friends", ex: "Old friends chat under the big tree.", exv: "Các cụ bạn già trò chuyện dưới gốc cây to." },
      { w: "borrow", ipa: "/ˈbɒrəʊ/", vi: "mượn", col: "borrow a book", ex: "I borrow a book from Mrs Lan.", exv: "Tôi mượn một cuốn sách của bà Lan." },
      { w: "lend", ipa: "/lend/", vi: "cho mượn", col: "lend a hand", ex: "Neighbours lend a hand when we move house.", exv: "Hàng xóm giúp một tay khi nhà tôi chuyển nhà." }
    ] },
    { topic: "Căn bếp nhà mình", theme: "Căn bếp nhà mình - Our Kitchen", band: "Band 3.5", cards: [
      { w: "kitchen", ipa: "/ˈkɪtʃɪn/", vi: "nhà bếp", col: "in the kitchen", ex: "Mum cooks in the kitchen every morning.", exv: "Mẹ nấu ăn trong bếp mỗi sáng." },
      { w: "cooker", ipa: "/ˈkʊkə/", vi: "bếp nấu", col: "turn on the cooker", ex: "Turn on the cooker and boil the water.", exv: "Bật bếp lên và đun sôi nước." },
      { w: "fridge", ipa: "/frɪdʒ/", vi: "tủ lạnh", col: "in the fridge", ex: "The eggs are in the fridge.", exv: "Trứng ở trong tủ lạnh." },
      { w: "pan", ipa: "/pæn/", vi: "chảo", col: "a hot pan", ex: "Put some oil in the hot pan.", exv: "Cho một ít dầu vào chảo nóng." },
      { w: "pot", ipa: "/pɒt/", vi: "nồi", col: "a big pot", ex: "Grandma cooks soup in a big pot.", exv: "Bà nấu canh trong một chiếc nồi to." },
      { w: "spoon", ipa: "/spuːn/", vi: "thìa", col: "a small spoon", ex: "Stir the soup with a small spoon.", exv: "Khuấy canh bằng một chiếc thìa nhỏ." },
      { w: "bowl", ipa: "/bəʊl/", vi: "bát", col: "a bowl of rice", ex: "I eat a bowl of rice for lunch.", exv: "Tôi ăn một bát cơm vào bữa trưa." },
      { w: "plate", ipa: "/pleɪt/", vi: "đĩa", col: "a clean plate", ex: "Put the fish on a clean plate.", exv: "Đặt cá lên một chiếc đĩa sạch." },
      { w: "chopsticks", ipa: "/ˈtʃɒpstɪks/", vi: "đũa", col: "eat with chopsticks", ex: "We eat rice with chopsticks.", exv: "Chúng tôi ăn cơm bằng đũa." },
      { w: "towel", ipa: "/ˈtaʊəl/", vi: "khăn lau", col: "a dry towel", ex: "Dry your hands with a dry towel.", exv: "Lau tay bằng khăn khô." },
      { w: "sink", ipa: "/sɪŋk/", vi: "bồn rửa", col: "wash in the sink", ex: "Wash the bowls in the sink.", exv: "Rửa bát trong bồn rửa." },
      { w: "soap", ipa: "/səʊp/", vi: "xà phòng", col: "wash with soap", ex: "Wash your hands with soap.", exv: "Rửa tay bằng xà phòng." },
      { w: "steam", ipa: "/stiːm/", vi: "hơi nước", col: "hot steam", ex: "Hot steam comes from the pot.", exv: "Hơi nước nóng bốc lên từ nồi." },
      { w: "boil", ipa: "/bɔɪl/", vi: "đun sôi", col: "boil some water", ex: "Please boil some water for tea.", exv: "Hãy đun sôi một ít nước để pha trà." },
      { w: "fry", ipa: "/fraɪ/", vi: "chiên, rán", col: "fry an egg", ex: "Mum fries an egg for breakfast.", exv: "Mẹ rán một quả trứng cho bữa sáng." },
      { w: "slice", ipa: "/slaɪs/", vi: "thái lát", col: "slice the bread", ex: "Slice the bread and share it with us.", exv: "Thái lát bánh mì và chia cho chúng tôi." },
      { w: "peel", ipa: "/piːl/", vi: "gọt vỏ", col: "peel a banana", ex: "The little boy peels a banana himself.", exv: "Cậu bé tự bóc một quả chuối." },
      { w: "taste", ipa: "/teɪst/", vi: "nếm; vị", col: "taste the soup", ex: "Taste the soup and tell me if it is good.", exv: "Nếm canh và nói cho tôi biết có ngon không." },
      { w: "salty", ipa: "/ˈsɔːlti/", vi: "mặn", col: "too salty", ex: "This soup is too salty for me.", exv: "Bát canh này quá mặn với tôi." },
      { w: "sweet", ipa: "/swiːt/", vi: "ngọt", col: "sweet tea", ex: "Grandpa likes sweet tea after lunch.", exv: "Ông thích trà ngọt sau bữa trưa." }
    ] },
    { topic: "Buổi sáng ở quê", theme: "Buổi sáng ở quê - A Morning in the Village", band: "Band 3.5", cards: [
      { w: "dawn", ipa: "/dɔːn/", vi: "bình minh", col: "at dawn", ex: "Farmers wake up at dawn.", exv: "Nông dân thức dậy lúc bình minh." },
      { w: "mist", ipa: "/mɪst/", vi: "sương mù", col: "morning mist", ex: "Morning mist covers the small pond.", exv: "Sương sớm phủ lên ao nhỏ." },
      { w: "cock", ipa: "/kɒk/", vi: "gà trống", col: "the cock crows", ex: "The cock crows before the sun rises.", exv: "Gà trống gáy trước khi mặt trời mọc." },
      { w: "hen", ipa: "/hen/", vi: "gà mái", col: "a brown hen", ex: "A brown hen walks with her chicks.", exv: "Một con gà mái nâu đi cùng đàn gà con." },
      { w: "pond", ipa: "/pɒnd/", vi: "ao", col: "near the pond", ex: "Children play near the pond after school.", exv: "Trẻ con chơi gần ao sau giờ học." },
      { w: "bamboo", ipa: "/bæmˈbuː/", vi: "tre", col: "a bamboo fence", ex: "A bamboo fence stands around the garden.", exv: "Hàng rào tre dựng quanh vườn." },
      { w: "straw", ipa: "/strɔː/", vi: "rơm", col: "a straw hat", ex: "She wears a straw hat in the field sun.", exv: "Cô ấy đội nón rơm dưới nắng đồng." },
      { w: "lane", ipa: "/leɪn/", vi: "ngõ, đường làng nhỏ", col: "a quiet lane", ex: "We walk home along a quiet lane.", exv: "Chúng tôi đi bộ về nhà dọc ngõ yên tĩnh." },
      { w: "gate", ipa: "/ɡeɪt/", vi: "cổng", col: "open the gate", ex: "Open the gate and come in, please.", exv: "Hãy mở cổng và vào nhà nhé." },
      { w: "fence", ipa: "/fens/", vi: "hàng rào", col: "over the fence", ex: "The ball flies over the fence.", exv: "Quả bóng bay qua hàng rào." },
      { w: "yard", ipa: "/jɑːd/", vi: "sân", col: "in the yard", ex: "Grandma dries rice in the yard.", exv: "Bà phơi thóc ngoài sân." },
      { w: "harvest", ipa: "/ˈhɑːvɪst/", vi: "thu hoạch; vụ mùa", col: "the rice harvest", ex: "The rice harvest keeps the whole village busy.", exv: "Vụ thu hoạch lúa khiến cả làng bận rộn." },
      { w: "plant", ipa: "/plɑːnt/", vi: "trồng (cây)", col: "plant some beans", ex: "We plant some beans behind the house.", exv: "Chúng tôi trồng một ít đậu sau nhà." },
      { w: "feed", ipa: "/fiːd/", vi: "cho ăn", col: "feed the chickens", ex: "My brother feeds the chickens every morning.", exv: "Em trai tôi cho gà ăn mỗi sáng." },
      { w: "breeze", ipa: "/briːz/", vi: "gió nhẹ", col: "morning breeze", ex: "A morning breeze cools the village lane.", exv: "Gió sớm mát lành thổi qua ngõ làng." },
      { w: "crow", ipa: "/krəʊ/", vi: "quạ; tiếng gáy (gà)", col: "the cock crows", ex: "At dawn the cock crows and the village wakes.", exv: "Lúc bình minh gà trống gáy và làng thức dậy." },
      { w: "mud", ipa: "/mʌd/", vi: "bùn", col: "mud on shoes", ex: "There is mud on my shoes after the rain.", exv: "Có bùn trên giày của tôi sau cơn mưa." },
      { w: "bicycle", ipa: "/ˈbaɪsɪkl/", vi: "xe đạp", col: "ride a bicycle", ex: "Children ride bicycles to school.", exv: "Trẻ con đạp xe tới trường." },
      { w: "path", ipa: "/pɑːθ/", vi: "lối đi, đường mòn", col: "along the path", ex: "Walk along the path to the small temple.", exv: "Đi dọc lối đi tới ngôi đền nhỏ." },
      { w: "dew", ipa: "/djuː/", vi: "sương (trên lá)", col: "morning dew", ex: "Morning dew shines on the green leaves.", exv: "Sương sớm long lanh trên lá xanh." }
    ] },
    { topic: "Chợ quê buổi sớm", theme: "Chợ quê buổi sớm - The Early Village Market", band: "Band 3.5", cards: [
      { w: "vendor", ipa: "/ˈvendə/", vi: "người bán hàng", col: "a friendly vendor", ex: "A friendly vendor sells flowers at the gate.", exv: "Một người bán hàng thân thiện bán hoa ở cổng chợ." },
      { w: "stall", ipa: "/stɔːl/", vi: "quầy hàng", col: "a fruit stall", ex: "The fruit stall opens at five in the morning.", exv: "Quầy hoa quả mở cửa lúc năm giờ sáng." },
      { w: "scale", ipa: "/skeɪl/", vi: "cái cân", col: "weigh on a scale", ex: "The vendor weighs the pork on a scale.", exv: "Người bán cân thịt lợn trên cân." },
      { w: "bargain", ipa: "/ˈbɑːɡɪn/", vi: "trả giá", col: "bargain a little", ex: "Mum bargains a little at the market.", exv: "Mẹ trả giá một chút ở chợ." },
      { w: "change", ipa: "/tʃeɪndʒ/", vi: "tiền thừa", col: "give change", ex: "The vendor gives me my change.", exv: "Người bán đưa lại tiền thừa cho tôi." },
      { w: "ripe", ipa: "/raɪp/", vi: "chín", col: "ripe mangoes", ex: "These mangoes are ripe and sweet.", exv: "Những quả xoài này chín và ngọt." },
      { w: "herbs", ipa: "/hɜːbz/", vi: "rau thơm", col: "fresh herbs", ex: "Mum buys fresh herbs for the soup.", exv: "Mẹ mua rau thơm tươi cho bát canh." },
      { w: "tofu", ipa: "/ˈtəʊfuː/", vi: "đậu phụ", col: "soft tofu", ex: "Soft tofu is good in hot soup.", exv: "Đậu phụ mềm rất hợp với canh nóng." },
      { w: "pork", ipa: "/pɔːk/", vi: "thịt lợn", col: "a kilo of pork", ex: "We buy a kilo of pork for dinner.", exv: "Chúng tôi mua một cân thịt lợn cho bữa tối." },
      { w: "shrimp", ipa: "/ʃrɪmp/", vi: "tôm", col: "fresh shrimp", ex: "Fresh shrimp is dear today.", exv: "Tôm tươi hôm nay khá đắt." },
      { w: "crab", ipa: "/kræb/", vi: "cua", col: "a big crab", ex: "Grandpa catches a big crab in the pond.", exv: "Ông bắt được một con cua to ở ao." },
      { w: "lotus", ipa: "/ˈləʊtəs/", vi: "sen", col: "lotus flowers", ex: "Lotus flowers bloom in the summer pond.", exv: "Hoa sen nở trong ao vào mùa hè." },
      { w: "banana", ipa: "/bəˈnɑːnə/", vi: "chuối", col: "a bunch of bananas", ex: "Buy a bunch of bananas for the children.", exv: "Mua một nải chuối cho bọn trẻ." },
      { w: "papaya", ipa: "/pəˈpaɪə/", vi: "đu đủ", col: "green papaya", ex: "Green papaya is good for salad.", exv: "Đu đủ xanh rất hợp để làm nộm." },
      { w: "mango", ipa: "/ˈmæŋɡəʊ/", vi: "xoài", col: "a sweet mango", ex: "This mango is sweet and soft.", exv: "Quả xoài này ngọt và mềm." },
      { w: "coconut", ipa: "/ˈkəʊkənʌt/", vi: "dừa", col: "coconut water", ex: "Coconut water is cool on a hot day.", exv: "Nước dừa mát lạnh trong ngày nóng." },
      { w: "peanut", ipa: "/ˈpiːnʌt/", vi: "lạc", col: "roasted peanuts", ex: "Roasted peanuts smell very good.", exv: "Lạc rang thơm lắm." },
      { w: "sesame", ipa: "/ˈsesəmi/", vi: "vừng", col: "sesame seeds", ex: "Sprinkle sesame seeds on the cake.", exv: "Rắc vừng lên bánh." },
      { w: "ginger", ipa: "/ˈdʒɪndʒə/", vi: "gừng", col: "ginger tea", ex: "Ginger tea warms you on cold days.", exv: "Trà gừng làm ấm người trong ngày lạnh." },
      { w: "lime", ipa: "/laɪm/", vi: "chanh xanh", col: "a slice of lime", ex: "Add a slice of lime to the fish sauce.", exv: "Thêm một lát chanh vào nước chấm." }
    ] },
    { topic: "Việc nhà mỗi ngày", theme: "Việc nhà mỗi ngày - Daily Housework", band: "Band 3.5", cards: [
      { w: "sweep", ipa: "/swiːp/", vi: "quét", col: "sweep the floor", ex: "I sweep the floor every morning.", exv: "Tôi quét nhà mỗi sáng." },
      { w: "mop", ipa: "/mɒp/", vi: "lau (bằng cây lau)", col: "mop the floor", ex: "Mum mops the floor after lunch.", exv: "Mẹ lau nhà sau bữa trưa." },
      { w: "dust", ipa: "/dʌst/", vi: "lau bụi", col: "dust the table", ex: "Please dust the table before guests come.", exv: "Hãy lau bụi bàn trước khi khách tới." },
      { w: "fold", ipa: "/fəʊld/", vi: "gấp", col: "fold the clothes", ex: "Fold the clothes and put them away.", exv: "Gấp quần áo và cất đi." },
      { w: "iron", ipa: "/ˈaɪən/", vi: "là (quần áo)", col: "iron a shirt", ex: "Dad irons his shirt for work.", exv: "Bố là áo sơ mi để đi làm." },
      { w: "laundry", ipa: "/ˈlɔːndri/", vi: "quần áo giặt", col: "do the laundry", ex: "We do the laundry on Sunday.", exv: "Chúng tôi giặt giũ vào Chủ nhật." },
      { w: "detergent", ipa: "/dɪˈtɜːdʒənt/", vi: "bột giặt", col: "a spoon of detergent", ex: "Add a spoon of detergent to the water.", exv: "Cho một thìa bột giặt vào nước." },
      { w: "bucket", ipa: "/ˈbʌkɪt/", vi: "xô", col: "a bucket of water", ex: "Carry a bucket of water to the garden.", exv: "Xách một xô nước ra vườn." },
      { w: "broom", ipa: "/bruːm/", vi: "chổi", col: "a new broom", ex: "Mum buys a new broom at the market.", exv: "Mẹ mua một cây chổi mới ở chợ." },
      { w: "cloth", ipa: "/klɒθ/", vi: "khăn vải", col: "a clean cloth", ex: "Wipe the table with a clean cloth.", exv: "Lau bàn bằng khăn vải sạch." },
      { w: "window", ipa: "/ˈwɪndəʊ/", vi: "cửa sổ", col: "open the window", ex: "Open the window and let the air in.", exv: "Mở cửa sổ cho thoáng khí." },
      { w: "curtain", ipa: "/ˈkɜːtn/", vi: "rèm", col: "draw the curtain", ex: "Draw the curtain when the sun is strong.", exv: "Kéo rèm khi nắng gắt." },
      { w: "pillow", ipa: "/ˈpɪləʊ/", vi: "gối", col: "a soft pillow", ex: "I sleep on a soft pillow.", exv: "Tôi ngủ trên một chiếc gối mềm." },
      { w: "blanket", ipa: "/ˈblæŋkɪt/", vi: "chăn", col: "a warm blanket", ex: "Cover yourself with a warm blanket.", exv: "Đắp chăn ấm vào." },
      { w: "mattress", ipa: "/ˈmætrəs/", vi: "đệm", col: "a hard mattress", ex: "Grandpa likes a hard mattress.", exv: "Ông thích nằm đệm cứng." },
      { w: "shelf", ipa: "/ʃelf/", vi: "giá, kệ", col: "on the shelf", ex: "The books are on the shelf.", exv: "Sách ở trên giá." },
      { w: "drawer", ipa: "/drɔː/", vi: "ngăn kéo", col: "in the drawer", ex: "The keys are in the drawer.", exv: "Chìa khóa ở trong ngăn kéo." },
      { w: "tidy", ipa: "/ˈtaɪdi/", vi: "gọn gàng", col: "a tidy room", ex: "Keep your room tidy every day.", exv: "Hãy giữ phòng gọn gàng mỗi ngày." },
      { w: "scrub", ipa: "/skrʌb/", vi: "cọ rửa", col: "scrub the pan", ex: "Scrub the pan well after cooking.", exv: "Cọ chảo thật sạch sau khi nấu." },
      { w: "rinse", ipa: "/rɪns/", vi: "tráng, xả nước", col: "rinse the cups", ex: "Rinse the cups and put them away.", exv: "Tráng cốc rồi cất đi." }
    ] },
    { topic: "Chơi cùng em nhỏ", theme: "Chơi cùng em nhỏ - Playing with Little Children", band: "Band 3.5", cards: [
      { w: "kite", ipa: "/kaɪt/", vi: "diều", col: "fly a kite", ex: "Children fly kites in the open field.", exv: "Trẻ con thả diều ngoài đồng trống." },
      { w: "marbles", ipa: "/ˈmɑːblz/", vi: "bi (trò chơi bi)", col: "play marbles", ex: "The boys play marbles after school.", exv: "Các cậu bé chơi bi sau giờ học." },
      { w: "skipping", ipa: "/ˈskɪpɪŋ/", vi: "nhảy dây", col: "a skipping rope", ex: "She jumps with a skipping rope.", exv: "Cô bé nhảy bằng dây nhảy." },
      { w: "hide", ipa: "/haɪd/", vi: "trốn", col: "hide behind a tree", ex: "The little girl hides behind a tree.", exv: "Cô bé trốn sau gốc cây." },
      { w: "seek", ipa: "/siːk/", vi: "tìm", col: "seek and find", ex: "We seek our friends in the garden.", exv: "Chúng tôi tìm bạn trong vườn." },
      { w: "swing", ipa: "/swɪŋ/", vi: "xích đu; đu đưa", col: "on the swing", ex: "The baby laughs on the swing.", exv: "Em bé cười trên xích đu." },
      { w: "slide", ipa: "/slaɪd/", vi: "cầu trượt", col: "down the slide", ex: "He goes down the slide again and again.", exv: "Cậu bé trượt cầu trượt hết lần này tới lần khác." },
      { w: "sand", ipa: "/sænd/", vi: "cát", col: "play in the sand", ex: "Children play in the sand at the park.", exv: "Trẻ con chơi cát ở công viên." },
      { w: "spade", ipa: "/speɪd/", vi: "xẻng nhỏ", col: "a small spade", ex: "Dig the sand with a small spade.", exv: "Đào cát bằng xẻng nhỏ." },
      { w: "doll", ipa: "/dɒl/", vi: "búp bê", col: "a pretty doll", ex: "Grandma gives her a pretty doll.", exv: "Bà tặng cô bé một con búp bê xinh." },
      { w: "balloon", ipa: "/bəˈluːn/", vi: "bóng bay", col: "a red balloon", ex: "The red balloon flies up to the sky.", exv: "Quả bóng bay đỏ bay lên trời." },
      { w: "bubble", ipa: "/ˈbʌbl/", vi: "bong bóng", col: "blow bubbles", ex: "Children blow bubbles in the yard.", exv: "Trẻ con thổi bong bóng ngoài sân." },
      { w: "puzzle", ipa: "/ˈpʌzl/", vi: "trò xếp hình", col: "a picture puzzle", ex: "We finish a picture puzzle together.", exv: "Chúng tôi cùng xếp xong một bức tranh xếp hình." },
      { w: "crayon", ipa: "/ˈkreɪən/", vi: "bút sáp màu", col: "draw with crayons", ex: "Draw a house with crayons.", exv: "Vẽ một ngôi nhà bằng bút sáp màu." },
      { w: "paint", ipa: "/peɪnt/", vi: "sơn; vẽ màu", col: "paint a picture", ex: "She paints a picture of her family.", exv: "Cô bé vẽ một bức tranh về gia đình mình." },
      { w: "draw", ipa: "/drɔː/", vi: "vẽ", col: "draw a cat", ex: "Draw a cat and colour it orange.", exv: "Vẽ một con mèo và tô màu cam." },
      { w: "sing", ipa: "/sɪŋ/", vi: "hát", col: "sing a song", ex: "We sing a song before lunch.", exv: "Chúng tôi hát một bài hát trước bữa trưa." },
      { w: "dance", ipa: "/dɑːns/", vi: "nhảy, múa", col: "dance together", ex: "Children dance together at the party.", exv: "Trẻ con cùng nhảy múa trong buổi liên hoan." },
      { w: "clap", ipa: "/klæp/", vi: "vỗ tay", col: "clap your hands", ex: "Clap your hands for the little singer.", exv: "Vỗ tay cho ca sĩ nhí." },
      { w: "cheer", ipa: "/tʃɪə/", vi: "reo hò, cổ vũ", col: "cheer for friends", ex: "We cheer for our friends in the race.", exv: "Chúng tôi cổ vũ bạn trong cuộc đua." }
    ] }
  ]);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.vocab.push.apply(CONTENT.vocab, [
    // ---------- BAND 4.0 — TỪ VỰNG ----------
    { topic: "Thuê phòng trọ", theme: "Thuê phòng trọ - Renting a Room", band: "Band 4.0", cards: [
      { w: "landlord", ipa: "/ˈlændlɔːd/", vi: "chủ nhà trọ", col: "ask the landlord", ex: "Ask the landlord before you paint the room.", exv: "Hãy hỏi chủ nhà trước khi sơn phòng." },
      { w: "deposit", ipa: "/dɪˈpɒzɪt/", vi: "tiền đặt cọc", col: "pay a deposit", ex: "We pay a deposit of one month's rent.", exv: "Chúng tôi đóng tiền cọc bằng một tháng tiền thuê." },
      { w: "rent", ipa: "/rent/", vi: "tiền thuê; thuê", col: "pay the rent", ex: "Pay the rent on the first day of the month.", exv: "Đóng tiền thuê vào ngày đầu tháng." },
      { w: "contract", ipa: "/ˈkɒntrækt/", vi: "hợp đồng", col: "sign a contract", ex: "Read the contract before you sign it.", exv: "Hãy đọc hợp đồng trước khi ký." },
      { w: "bill", ipa: "/bɪl/", vi: "hóa đơn", col: "the electricity bill", ex: "The electricity bill comes every month.", exv: "Hóa đơn tiền điện tới mỗi tháng." },
      { w: "meter", ipa: "/ˈmiːtə/", vi: "đồng hồ (điện, nước)", col: "read the meter", ex: "Read the meter on the last day.", exv: "Ghi số đồng hồ vào ngày cuối tháng." },
      { w: "faucet", ipa: "/ˈfɔːsɪt/", vi: "vòi nước", col: "a leaking faucet", ex: "A leaking faucet wastes a lot of water.", exv: "Vòi nước rò rỉ làm lãng phí nhiều nước." },
      { w: "leak", ipa: "/liːk/", vi: "rò rỉ", col: "a leak in the roof", ex: "There is a leak in the roof when it rains.", exv: "Mái nhà bị dột khi trời mưa." },
      { w: "repair", ipa: "/rɪˈpeə/", vi: "sửa chữa", col: "repair the door", ex: "The landlord will repair the door this week.", exv: "Chủ nhà sẽ sửa cửa trong tuần này." },
      { w: "lock", ipa: "/lɒk/", vi: "khóa", col: "lock the door", ex: "Always lock the door when you go out.", exv: "Hãy luôn khóa cửa khi ra ngoài." },
      { w: "roommate", ipa: "/ˈruːmmeɪt/", vi: "bạn cùng phòng", col: "a kind roommate", ex: "My roommate cooks dinner on Sundays.", exv: "Bạn cùng phòng của tôi nấu tối vào Chủ nhật." },
      { w: "balcony", ipa: "/ˈbælkəni/", vi: "ban công", col: "on the balcony", ex: "We grow flowers on the balcony.", exv: "Chúng tôi trồng hoa ngoài ban công." },
      { w: "corridor", ipa: "/ˈkɒrɪdɔː/", vi: "hành lang", col: "along the corridor", ex: "Please keep quiet along the corridor.", exv: "Hãy giữ yên lặng dọc hành lang." },
      { w: "elevator", ipa: "/ˈelɪveɪtə/", vi: "thang máy", col: "take the elevator", ex: "Take the elevator to the fifth floor.", exv: "Đi thang máy lên tầng năm." },
      { w: "parking", ipa: "/ˈpɑːkɪŋ/", vi: "chỗ đỗ xe", col: "free parking", ex: "The building has free parking for bikes.", exv: "Tòa nhà có chỗ đỗ xe đạp miễn phí." },
      { w: "notice", ipa: "/ˈnəʊtɪs/", vi: "thông báo", col: "a notice on the board", ex: "Read the notice on the board every week.", exv: "Hãy đọc thông báo trên bảng mỗi tuần." },
      { w: "receipt", ipa: "/rɪˈsiːt/", vi: "biên lai", col: "keep the receipt", ex: "Keep the receipt after you pay.", exv: "Hãy giữ biên lai sau khi trả tiền." },
      { w: "refund", ipa: "/ˈriːfʌnd/", vi: "tiền hoàn lại", col: "ask for a refund", ex: "Ask for a refund if you move out early.", exv: "Hãy xin hoàn tiền nếu bạn chuyển đi sớm." },
      { w: "tenant", ipa: "/ˈtenənt/", vi: "người thuê nhà", col: "a new tenant", ex: "A new tenant moves in next Monday.", exv: "Người thuê mới sẽ chuyển tới vào thứ Hai tới." },
      { w: "furnish", ipa: "/ˈfɜːnɪʃ/", vi: "trang bị nội thất", col: "furnish a room", ex: "They furnish the room with a bed and a desk.", exv: "Họ trang bị cho phòng một chiếc giường và bàn học." }
    ] },
    { topic: "Đi xe buýt trong phố", theme: "Đi xe buýt trong phố - Taking the City Bus", band: "Band 4.0", cards: [
      { w: "stop", ipa: "/stɒp/", vi: "điểm dừng", col: "at the bus stop", ex: "Wait for me at the bus stop.", exv: "Hãy đợi tôi ở điểm dừng xe buýt." },
      { w: "route", ipa: "/ruːt/", vi: "tuyến đường", col: "bus route 32", ex: "Bus route 32 goes past our school.", exv: "Tuyến xe buýt 32 đi qua trường chúng tôi." },
      { w: "timetable", ipa: "/ˈtaɪmteɪbl/", vi: "lịch trình", col: "check the timetable", ex: "Check the timetable before you leave.", exv: "Hãy xem lịch trình trước khi đi." },
      { w: "fare", ipa: "/feə/", vi: "tiền vé", col: "the bus fare", ex: "The bus fare is seven thousand dong.", exv: "Tiền vé xe buýt là bảy nghìn đồng." },
      { w: "card", ipa: "/kɑːd/", vi: "thẻ", col: "a bus card", ex: "I pay with a bus card.", exv: "Tôi trả tiền bằng thẻ xe buýt." },
      { w: "swipe", ipa: "/swaɪp/", vi: "quẹt (thẻ)", col: "swipe your card", ex: "Swipe your card when you get on.", exv: "Quẹt thẻ khi bạn lên xe." },
      { w: "seat", ipa: "/siːt/", vi: "ghế ngồi", col: "take a seat", ex: "Take a seat near the window.", exv: "Ngồi vào ghế gần cửa sổ." },
      { w: "aisle", ipa: "/aɪl/", vi: "lối đi giữa xe", col: "stand in the aisle", ex: "Do not stand in the aisle, please.", exv: "Xin đừng đứng ở lối đi." },
      { w: "rush", ipa: "/rʌʃ/", vi: "giờ cao điểm (rush hour)", col: "rush hour", ex: "Buses are full in rush hour.", exv: "Xe buýt rất đông vào giờ cao điểm." },
      { w: "delay", ipa: "/dɪˈleɪ/", vi: "chậm trễ", col: "a long delay", ex: "Rain causes a long delay today.", exv: "Mưa gây chậm trễ dài hôm nay." },
      { w: "announce", ipa: "/əˈnaʊns/", vi: "thông báo", col: "announce the next stop", ex: "The driver announces the next stop.", exv: "Tài xế thông báo điểm dừng tiếp theo." },
      { w: "board", ipa: "/bɔːd/", vi: "lên xe", col: "board the bus", ex: "Board the bus at the front door.", exv: "Lên xe buýt bằng cửa trước." },
      { w: "alight", ipa: "/əˈlaɪt/", vi: "xuống xe", col: "alight here", ex: "Please alight here for the museum.", exv: "Hãy xuống xe ở đây để tới bảo tàng." },
      { w: "transfer", ipa: "/trænsˈfɜː/", vi: "chuyển tuyến", col: "transfer to route 12", ex: "Transfer to route 12 at the crossroads.", exv: "Chuyển sang tuyến 12 ở ngã tư." },
      { w: "terminal", ipa: "/ˈtɜːmɪnl/", vi: "bến cuối", col: "the bus terminal", ex: "The bus terminal is near the market.", exv: "Bến xe cuối ở gần chợ." },
      { w: "shelter", ipa: "/ˈʃeltə/", vi: "mái che điểm dừng", col: "under the shelter", ex: "Wait under the shelter when it rains.", exv: "Hãy đợi dưới mái che khi trời mưa." },
      { w: "queue", ipa: "/kjuː/", vi: "xếp hàng", col: "join the queue", ex: "Join the queue and wait your turn.", exv: "Xếp hàng và đợi tới lượt mình." },
      { w: "crowded", ipa: "/ˈkraʊdɪd/", vi: "đông đúc", col: "a crowded bus", ex: "The bus is crowded on Monday morning.", exv: "Xe buýt đông đúc vào sáng thứ Hai." },
      { w: "punctual", ipa: "/ˈpʌŋktʃuəl/", vi: "đúng giờ", col: "always punctual", ex: "Route 32 is always punctual.", exv: "Tuyến 32 luôn đúng giờ." },
      { w: "exit", ipa: "/ˈeksɪt/", vi: "lối ra", col: "the back exit", ex: "Get off by the back exit.", exv: "Xuống xe bằng lối ra phía sau." }
    ] },
    { topic: "Học nhóm ở thư viện", theme: "Học nhóm ở thư viện - Group Study at the Library", band: "Band 4.0", cards: [
      { w: "librarian", ipa: "/laɪˈbreəriən/", vi: "thủ thư", col: "ask the librarian", ex: "Ask the librarian for help with the catalogue.", exv: "Hãy hỏi thủ thư để được giúp tra mục lục." },
      { w: "catalogue", ipa: "/ˈkætəlɒɡ/", vi: "mục lục sách", col: "search the catalogue", ex: "Search the catalogue for the book you need.", exv: "Tra mục lục để tìm cuốn sách bạn cần." },
      { w: "reserve", ipa: "/rɪˈzɜːv/", vi: "đặt trước", col: "reserve a book", ex: "You can reserve a book online.", exv: "Bạn có thể đặt trước sách trên mạng." },
      { w: "return", ipa: "/rɪˈtɜːn/", vi: "trả lại", col: "return the book", ex: "Return the book before Friday.", exv: "Trả sách trước thứ Sáu." },
      { w: "overdue", ipa: "/ˌəʊvəˈdjuː/", vi: "quá hạn", col: "an overdue book", ex: "An overdue book costs a small fine.", exv: "Sách quá hạn phải nộp phạt nhỏ." },
      { w: "fine", ipa: "/faɪn/", vi: "tiền phạt", col: "pay a fine", ex: "Pay a fine if you return the book late.", exv: "Nộp phạt nếu bạn trả sách muộn." },
      { w: "copy", ipa: "/ˈkɒpi/", vi: "bản sao; sao chép", col: "make a copy", ex: "Make a copy of the important page.", exv: "Sao chép trang quan trọng." },
      { w: "print", ipa: "/prɪnt/", vi: "in", col: "print the notes", ex: "Print the notes before the lesson.", exv: "In ghi chú trước giờ học." },
      { w: "scan", ipa: "/skæn/", vi: "quét (tài liệu)", col: "scan the page", ex: "Scan the page and send it to me.", exv: "Quét trang đó và gửi cho tôi." },
      { w: "chapter", ipa: "/ˈtʃæptə/", vi: "chương (sách)", col: "chapter three", ex: "Read chapter three for tomorrow.", exv: "Đọc chương ba cho ngày mai." },
      { w: "index", ipa: "/ˈɪndeks/", vi: "chỉ mục cuối sách", col: "look in the index", ex: "Look in the index for the word you need.", exv: "Tra chỉ mục để tìm từ bạn cần." },
      { w: "glossary", ipa: "/ˈɡlɒsəri/", vi: "bảng giải thích từ", col: "in the glossary", ex: "New words are in the glossary.", exv: "Từ mới nằm trong bảng giải thích từ." },
      { w: "summary", ipa: "/ˈsʌməri/", vi: "bản tóm tắt", col: "write a summary", ex: "Write a summary of the lesson.", exv: "Viết bản tóm tắt bài học." },
      { w: "outline", ipa: "/ˈaʊtlaɪn/", vi: "dàn ý", col: "make an outline", ex: "Make an outline before you write.", exv: "Lập dàn ý trước khi viết." },
      { w: "draft", ipa: "/drɑːft/", vi: "bản nháp", col: "a first draft", ex: "This is only a first draft.", exv: "Đây mới chỉ là bản nháp đầu tiên." },
      { w: "revise", ipa: "/rɪˈvaɪz/", vi: "ôn lại; sửa lại", col: "revise the notes", ex: "Revise the notes with your group.", exv: "Ôn lại ghi chú cùng nhóm của bạn." },
      { w: "deadline", ipa: "/ˈdedlaɪn/", vi: "hạn chót", col: "meet the deadline", ex: "We must meet the deadline on Friday.", exv: "Chúng tôi phải kịp hạn chót vào thứ Sáu." },
      { w: "submit", ipa: "/səbˈmɪt/", vi: "nộp (bài)", col: "submit your work", ex: "Submit your work to the teacher today.", exv: "Nộp bài cho thầy cô hôm nay." },
      { w: "archive", ipa: "/ˈɑːkaɪv/", vi: "kho lưu trữ", col: "in the archive", ex: "Old newspapers are in the archive.", exv: "Báo cũ nằm trong kho lưu trữ." },
      { w: "section", ipa: "/ˈsekʃn/", vi: "khu vực (trong thư viện)", col: "the study section", ex: "The study section is quiet all day.", exv: "Khu tự học yên tĩnh cả ngày." }
    ] },
    { topic: "Nấu cơm cho cả nhà", theme: "Nấu cơm cho cả nhà - Cooking for the Family", band: "Band 4.0", cards: [
      { w: "recipe", ipa: "/ˈresəpi/", vi: "công thức nấu ăn", col: "follow a recipe", ex: "Follow the recipe and the soup will be good.", exv: "Làm theo công thức thì canh sẽ ngon." },
      { w: "ingredient", ipa: "/ɪnˈɡriːdiənt/", vi: "nguyên liệu", col: "fresh ingredients", ex: "Buy fresh ingredients in the morning.", exv: "Mua nguyên liệu tươi vào buổi sáng." },
      { w: "portion", ipa: "/ˈpɔːʃn/", vi: "phần ăn", col: "a small portion", ex: "Give Grandpa a small portion of rice.", exv: "Cho ông một phần cơm nhỏ." },
      { w: "simmer", ipa: "/ˈsɪmə/", vi: "ninh nhỏ lửa", col: "simmer the soup", ex: "Simmer the soup for twenty minutes.", exv: "Ninh canh nhỏ lửa trong hai mươi phút." },
      { w: "stir", ipa: "/stɜː/", vi: "khuấy, đảo", col: "stir well", ex: "Stir well so the sauce does not burn.", exv: "Khuấy đều để nước sốt không bị cháy." },
      { w: "season", ipa: "/ˈsiːzn/", vi: "nêm gia vị", col: "season to taste", ex: "Season the fish to taste.", exv: "Nêm cá vừa miệng." },
      { w: "sauce", ipa: "/sɔːs/", vi: "nước sốt", col: "fish sauce", ex: "Fish sauce is on every Vietnamese table.", exv: "Nước mắm có trên mọi bàn ăn Việt Nam." },
      { w: "garlic", ipa: "/ˈɡɑːlɪk/", vi: "tỏi", col: "crush the garlic", ex: "Crush the garlic before you fry it.", exv: "Đập tỏi trước khi phi." },
      { w: "chilli", ipa: "/ˈtʃɪli/", vi: "ớt", col: "a little chilli", ex: "Add a little chilli if you like it hot.", exv: "Thêm một chút ớt nếu bạn thích ăn cay." },
      { w: "pepper", ipa: "/ˈpepə/", vi: "hạt tiêu", col: "black pepper", ex: "Black pepper makes the soup warm.", exv: "Hạt tiêu đen làm canh ấm bụng." },
      { w: "vinegar", ipa: "/ˈvɪnɪɡə/", vi: "giấm", col: "a spoon of vinegar", ex: "Add a spoon of vinegar to the salad.", exv: "Thêm một thìa giấm vào rau trộn." },
      { w: "sugar", ipa: "/ˈʃʊɡə/", vi: "đường", col: "a little sugar", ex: "A little sugar makes the sauce soft.", exv: "Một chút đường làm nước sốt dịu lại." },
      { w: "salt", ipa: "/sɔːlt/", vi: "muối", col: "a pinch of salt", ex: "Add a pinch of salt to the soup.", exv: "Thêm một nhúm muối vào canh." },
      { w: "oil", ipa: "/ɔɪl/", vi: "dầu ăn", col: "cooking oil", ex: "Heat the cooking oil first.", exv: "Đun nóng dầu ăn trước." },
      { w: "rice", ipa: "/raɪs/", vi: "cơm; gạo", col: "a bowl of rice", ex: "We eat a bowl of rice with fish.", exv: "Chúng tôi ăn một bát cơm với cá." },
      { w: "noodle", ipa: "/ˈnuːdl/", vi: "mì, bún", col: "a bowl of noodles", ex: "A bowl of noodles costs little and fills you up.", exv: "Một bát bún rẻ mà no bụng." },
      { w: "soup", ipa: "/suːp/", vi: "canh, súp", col: "hot soup", ex: "Hot soup is good on rainy days.", exv: "Canh nóng rất hợp trong ngày mưa." },
      { w: "salad", ipa: "/ˈsæləd/", vi: "rau trộn", col: "a green salad", ex: "Mum makes a green salad for lunch.", exv: "Mẹ làm rau trộn cho bữa trưa." },
      { w: "dessert", ipa: "/dɪˈzɜːt/", vi: "món tráng miệng", col: "a sweet dessert", ex: "Fruit is a sweet dessert after dinner.", exv: "Trái cây là món tráng miệng ngọt sau bữa tối." },
      { w: "snack", ipa: "/snæk/", vi: "đồ ăn vặt", col: "an evening snack", ex: "An evening snack of fruit is a good idea.", exv: "Ăn vặt buổi tối bằng trái cây là ý hay." }
    ] },
    { topic: "Chăm sóc cây trong sân", theme: "Chăm sóc cây trong sân - Caring for Plants in the Yard", band: "Band 4.0", cards: [
      { w: "trowel", ipa: "/ˈtraʊəl/", vi: "bay nhỏ (làm vườn)", col: "a small trowel", ex: "Dig a small hole with a trowel.", exv: "Đào một lỗ nhỏ bằng bay làm vườn." },
      { w: "compost", ipa: "/ˈkɒmpɒst/", vi: "phân ủ", col: "make compost", ex: "We make compost from dry leaves.", exv: "Chúng tôi ủ phân từ lá khô." },
      { w: "seedling", ipa: "/ˈsiːdlɪŋ/", vi: "cây con", col: "a tiny seedling", ex: "A tiny seedling grows in the pot.", exv: "Một cây con nhỏ mọc trong chậu." },
      { w: "sprout", ipa: "/spraʊt/", vi: "nảy mầm", col: "sprout in spring", ex: "Beans sprout in spring rain.", exv: "Đậu nảy mầm trong mưa xuân." },
      { w: "prune", ipa: "/pruːn/", vi: "tỉa cành", col: "prune the rose", ex: "Prune the rose after it blooms.", exv: "Tỉa hồng sau khi hoa nở." },
      { w: "watering", ipa: "/ˈwɔːtərɪŋ/", vi: "việc tưới nước", col: "morning watering", ex: "Morning watering keeps plants fresh.", exv: "Tưới nước buổi sáng giúp cây tươi." },
      { w: "sunlight", ipa: "/ˈsʌnlaɪt/", vi: "ánh nắng", col: "in full sunlight", ex: "Roses need full sunlight to bloom.", exv: "Hoa hồng cần đủ nắng để nở." },
      { w: "shade", ipa: "/ʃeɪd/", vi: "bóng râm", col: "in the shade", ex: "Ferns grow well in the shade.", exv: "Dương xỉ mọc tốt trong bóng râm." },
      { w: "root", ipa: "/ruːt/", vi: "rễ", col: "deep roots", ex: "Old trees have deep roots.", exv: "Cây cổ thụ có rễ sâu." },
      { w: "stem", ipa: "/stem/", vi: "thân cây", col: "a strong stem", ex: "A strong stem holds the flower up.", exv: "Thân cây khỏe giữ hoa đứng thẳng." },
      { w: "petal", ipa: "/ˈpetl/", vi: "cánh hoa", col: "soft petals", ex: "The rose has soft pink petals.", exv: "Hoa hồng có cánh mềm màu hồng." },
      { w: "blossom", ipa: "/ˈblɒsəm/", vi: "hoa nở", col: "in blossom", ex: "The peach tree is in blossom.", exv: "Cây đào đang nở hoa." },
      { w: "insect", ipa: "/ˈɪnsekt/", vi: "côn trùng", col: "a small insect", ex: "A small insect sits on the leaf.", exv: "Một con côn trùng nhỏ đậu trên lá." },
      { w: "ant", ipa: "/ænt/", vi: "kiến", col: "a line of ants", ex: "A line of ants walks to the sugar.", exv: "Một hàng kiến bò tới chỗ đường." },
      { w: "worm", ipa: "/wɜːm/", vi: "giun", col: "earthworms in soil", ex: "Earthworms in soil help plants grow.", exv: "Giun đất giúp cây mọc tốt." },
      { w: "fertiliser", ipa: "/ˈfɜːtəlaɪzə/", vi: "phân bón", col: "a little fertiliser", ex: "Add a little fertiliser once a month.", exv: "Bón một chút phân mỗi tháng một lần." },
      { w: "pick", ipa: "/pɪk/", vi: "hái", col: "pick the tomatoes", ex: "Pick the tomatoes when they turn red.", exv: "Hái cà chua khi chúng chuyển đỏ." },
      { w: "garden", ipa: "/ˈɡɑːdn/", vi: "vườn", col: "in the garden", ex: "Grandma works in the garden all morning.", exv: "Bà làm vườn cả buổi sáng." },
      { w: "hose", ipa: "/həʊz/", vi: "vòi tưới", col: "water with a hose", ex: "Water the yard with a hose.", exv: "Tưới sân bằng vòi nước." },
      { w: "weed", ipa: "/wiːd/", vi: "cỏ dại; nhổ cỏ", col: "pull up weeds", ex: "Pull up weeds before they spread.", exv: "Nhổ cỏ dại trước khi chúng lan ra." }
    ] },
    { topic: "Sinh nhật ở nhà", theme: "Sinh nhật ở nhà - A Birthday at Home", band: "Band 4.0", cards: [
      { w: "candle", ipa: "/ˈkændl/", vi: "nến", col: "blow out candles", ex: "Blow out the candles and make a wish.", exv: "Thổi nến và ước một điều." },
      { w: "ribbon", ipa: "/ˈrɪbən/", vi: "ruy băng", col: "tie a ribbon", ex: "Tie a ribbon around the gift box.", exv: "Buộc ruy băng quanh hộp quà." },
      { w: "gift", ipa: "/ɡɪft/", vi: "món quà", col: "a small gift", ex: "A small gift from a friend means a lot.", exv: "Món quà nhỏ của bạn có ý nghĩa lớn." },
      { w: "wrap", ipa: "/ræp/", vi: "gói (quà)", col: "wrap a gift", ex: "Wrap the gift in bright paper.", exv: "Gói quà bằng giấy màu tươi." },
      { w: "greeting", ipa: "/ˈɡriːtɪŋ/", vi: "lời chúc (thiệp chúc mừng)", col: "a greeting card", ex: "Write your name in the greeting card.", exv: "Viết tên bạn vào thiệp chúc mừng." },
      { w: "toast", ipa: "/təʊst/", vi: "nâng ly chúc mừng", col: "raise a toast", ex: "We raise a toast to good health.", exv: "Chúng tôi nâng ly chúc sức khỏe." },
      { w: "cake", ipa: "/keɪk/", vi: "bánh", col: "a birthday cake", ex: "Mum bakes a birthday cake for me.", exv: "Mẹ nướng bánh sinh nhật cho tôi." },
      { w: "icing", ipa: "/ˈaɪsɪŋ/", vi: "lớp kem phủ bánh", col: "pink icing", ex: "The cake has pink icing and flowers.", exv: "Bánh có lớp kem hồng và hoa." },
      { w: "serve", ipa: "/sɜːv/", vi: "dọn, phục vụ", col: "serve the cake", ex: "Serve the cake after dinner.", exv: "Dọn bánh sau bữa tối." },
      { w: "guest", ipa: "/ɡest/", vi: "khách", col: "welcome the guests", ex: "Welcome the guests at the door.", exv: "Đón khách ở cửa." },
      { w: "host", ipa: "/həʊst/", vi: "chủ nhà (người tổ chức)", col: "a kind host", ex: "Lan is a kind host to her friends.", exv: "Lan là chủ nhà tốt bụng với bạn bè." },
      { w: "decorate", ipa: "/ˈdekəreɪt/", vi: "trang trí", col: "decorate the room", ex: "Decorate the room with balloons.", exv: "Trang trí phòng bằng bóng bay." },
      { w: "invite", ipa: "/ɪnˈvaɪt/", vi: "mời", col: "invite your friends", ex: "Invite your friends to lunch on Sunday.", exv: "Mời bạn bè tới ăn trưa vào Chủ nhật." },
      { w: "celebrate", ipa: "/ˈselɪbreɪt/", vi: "ăn mừng", col: "celebrate together", ex: "We celebrate together at home.", exv: "Chúng tôi cùng ăn mừng ở nhà." },
      { w: "memory", ipa: "/ˈmeməri/", vi: "kỷ niệm", col: "a happy memory", ex: "That day is a happy memory for us.", exv: "Ngày đó là kỷ niệm vui của chúng tôi." },
      { w: "photo", ipa: "/ˈfəʊtəʊ/", vi: "ảnh", col: "take a photo", ex: "Take a photo of the whole family.", exv: "Chụp một tấm ảnh cả gia đình." },
      { w: "album", ipa: "/ˈælbəm/", vi: "album ảnh", col: "in the album", ex: "Old photos live in the album.", exv: "Ảnh cũ nằm trong album." },
      { w: "song", ipa: "/sɒŋ/", vi: "bài hát", col: "a birthday song", ex: "We sing a birthday song for Lan.", exv: "Chúng tôi hát bài hát sinh nhật cho Lan." },
      { w: "wish", ipa: "/wɪʃ/", vi: "lời chúc; ước", col: "make a wish", ex: "Make a wish before you blow the candles.", exv: "Hãy ước một điều trước khi thổi nến." },
      { w: "cheerful", ipa: "/ˈtʃɪəfl/", vi: "vui vẻ", col: "a cheerful room", ex: "Music makes the room cheerful.", exv: "Âm nhạc khiến căn phòng vui vẻ." }
    ] }
  ]);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.vocab.push.apply(CONTENT.vocab, [
    // ---------- BAND 4.5 — TỪ VỰNG ----------
    { topic: "Sống xanh trong khu phố", theme: "Sống xanh trong khu phố - Green Living in the Neighbourhood", band: "Band 4.5", cards: [
      { w: "sorting", ipa: "/ˈsɔːtɪŋ/", vi: "việc phân loại", col: "sorting rubbish", ex: "Sorting rubbish helps the collectors a lot.", exv: "Phân loại rác giúp người thu gom rất nhiều." },
      { w: "bin", ipa: "/bɪn/", vi: "thùng rác", col: "a green bin", ex: "Put paper in the green bin.", exv: "Bỏ giấy vào thùng xanh." },
      { w: "reuse", ipa: "/riːˈjuːz/", vi: "tái sử dụng", col: "reuse a bottle", ex: "Reuse a bottle instead of buying a new one.", exv: "Dùng lại chai thay vì mua chai mới." },
      { w: "reduce", ipa: "/rɪˈdjuːs/", vi: "giảm bớt", col: "reduce plastic bags", ex: "Reduce plastic bags when you shop.", exv: "Giảm túi ni lông khi đi mua sắm." },
      { w: "refill", ipa: "/riːˈfɪl/", vi: "đổ đầy lại", col: "refill a bottle", ex: "Refill a bottle at the water shop.", exv: "Đổ đầy lại chai ở cửa hàng nước." },
      { w: "bottle", ipa: "/ˈbɒtl/", vi: "chai", col: "a glass bottle", ex: "A glass bottle lasts longer than a plastic one.", exv: "Chai thủy tinh dùng được lâu hơn chai nhựa." },
      { w: "bag", ipa: "/bæɡ/", vi: "túi", col: "a cloth bag", ex: "Carry a cloth bag to the market.", exv: "Mang túi vải đi chợ." },
      { w: "secondhand", ipa: "/ˌsekəndˈhænd/", vi: "đồ cũ đã qua sử dụng", col: "a secondhand bike", ex: "A secondhand bike costs much less.", exv: "Xe đạp cũ rẻ hơn nhiều." },
      { w: "donate", ipa: "/dəʊˈneɪt/", vi: "tặng, quyên góp", col: "donate old books", ex: "Donate old books to the school library.", exv: "Tặng sách cũ cho thư viện trường." },
      { w: "mend", ipa: "/mend/", vi: "vá, sửa", col: "mend a shirt", ex: "Grandma mends my shirt with care.", exv: "Bà vá áo cho tôi cẩn thận." },
      { w: "swap", ipa: "/swɒp/", vi: "đổi cho nhau", col: "swap books", ex: "Friends swap books at the end of term.", exv: "Bạn bè đổi sách cho nhau vào cuối học kỳ." },
      { w: "save", ipa: "/seɪv/", vi: "tiết kiệm", col: "save water", ex: "Save water when you brush your teeth.", exv: "Tiết kiệm nước khi đánh răng." },
      { w: "electricity", ipa: "/ɪˌlekˈtrɪsəti/", vi: "điện", col: "save electricity", ex: "Turn off the light to save electricity.", exv: "Tắt đèn để tiết kiệm điện." },
      { w: "tap", ipa: "/tæp/", vi: "vòi nước", col: "turn off the tap", ex: "Turn off the tap while you wash your hands.", exv: "Khóa vòi nước trong khi rửa tay." },
      { w: "shower", ipa: "/ˈʃaʊə/", vi: "vòi hoa sen; tắm vòi sen", col: "a short shower", ex: "A short shower saves a lot of water.", exv: "Tắm vòi sen ngắn tiết kiệm nhiều nước." },
      { w: "bike", ipa: "/baɪk/", vi: "xe đạp", col: "ride a bike", ex: "Ride a bike to school when the weather is fine.", exv: "Đạp xe tới trường khi trời đẹp." },
      { w: "walk", ipa: "/wɔːk/", vi: "đi bộ", col: "walk to the market", ex: "We walk to the market every morning.", exv: "Chúng tôi đi bộ ra chợ mỗi sáng." },
      { w: "local", ipa: "/ˈləʊkl/", vi: "ở địa phương", col: "local food", ex: "Buy local food to help farmers near you.", exv: "Mua đồ ăn địa phương để giúp nông dân quanh bạn." },
      { w: "community", ipa: "/kəˈmjuːnəti/", vi: "cộng đồng", col: "our community", ex: "Our community cleans the park every month.", exv: "Cộng đồng của chúng tôi dọn công viên mỗi tháng." },
      { w: "habit", ipa: "/ˈhæbɪt/", vi: "thói quen", col: "a good habit", ex: "Sorting rubbish is a good habit.", exv: "Phân loại rác là thói quen tốt." }
    ] },
    { topic: "Đọc sách và thói quen tốt", theme: "Đọc sách và thói quen tốt - Reading and Good Habits", band: "Band 4.5", cards: [
      { w: "novel", ipa: "/ˈnɒvl/", vi: "tiểu thuyết", col: "a short novel", ex: "I read a short novel every month.", exv: "Tôi đọc một cuốn tiểu thuyết ngắn mỗi tháng." },
      { w: "author", ipa: "/ˈɔːθə/", vi: "tác giả", col: "a famous author", ex: "The author writes about village life.", exv: "Tác giả viết về đời sống làng quê." },
      { w: "preface", ipa: "/ˈprefəs/", vi: "lời mở đầu", col: "read the preface", ex: "Read the preface to know the main idea.", exv: "Đọc lời mở đầu để biết ý chính." },
      { w: "plot", ipa: "/plɒt/", vi: "cốt truyện", col: "a simple plot", ex: "The novel has a simple plot.", exv: "Cuốn tiểu thuyết có cốt truyện đơn giản." },
      { w: "character", ipa: "/ˈkærəktə/", vi: "nhân vật", col: "the main character", ex: "The main character is a kind teacher.", exv: "Nhân vật chính là một thầy giáo tốt bụng." },
      { w: "ending", ipa: "/ˈendɪŋ/", vi: "kết thúc", col: "a happy ending", ex: "The story has a happy ending.", exv: "Câu chuyện có kết thúc vui." },
      { w: "bookmark", ipa: "/ˈbʊkmɑːk/", vi: "thẻ đánh dấu sách", col: "use a bookmark", ex: "Use a bookmark so you do not lose your place.", exv: "Dùng thẻ đánh dấu để khỏi mất chỗ đang đọc." },
      { w: "bookcase", ipa: "/ˈbʊkkeɪs/", vi: "tủ sách", col: "a wooden bookcase", ex: "Our bookcase holds two hundred books.", exv: "Tủ sách của chúng tôi chứa hai trăm cuốn sách." },
      { w: "diary", ipa: "/ˈdaɪəri/", vi: "nhật ký", col: "keep a diary", ex: "Keep a diary in English every day.", exv: "Viết nhật ký bằng tiếng Anh mỗi ngày." },
      { w: "essay", ipa: "/ˈeseɪ/", vi: "bài luận ngắn", col: "write an essay", ex: "Write an essay about your hometown.", exv: "Viết một bài luận ngắn về quê hương bạn." },
      { w: "poem", ipa: "/ˈpəʊɪm/", vi: "bài thơ", col: "a short poem", ex: "Mum reads a short poem to us at night.", exv: "Mẹ đọc cho chúng tôi một bài thơ ngắn vào buổi tối." },
      { w: "verse", ipa: "/vɜːs/", vi: "câu thơ", col: "a lovely verse", ex: "I remember a lovely verse from school.", exv: "Tôi nhớ một câu thơ hay từ thời đi học." },
      { w: "library", ipa: "/ˈlaɪbrəri/", vi: "thư viện", col: "the school library", ex: "The school library opens at seven.", exv: "Thư viện trường mở cửa lúc bảy giờ." },
      { w: "silent", ipa: "/ˈsaɪlənt/", vi: "yên lặng", col: "a silent room", ex: "The reading room is silent and cool.", exv: "Phòng đọc yên lặng và mát mẻ." },
      { w: "focus", ipa: "/ˈfəʊkəs/", vi: "tập trung", col: "focus on reading", ex: "Focus on reading for twenty minutes.", exv: "Tập trung đọc trong hai mươi phút." },
      { w: "routine", ipa: "/ruːˈtiːn/", vi: "thói quen hằng ngày", col: "a morning routine", ex: "Reading is part of my morning routine.", exv: "Đọc sách là một phần thói quen buổi sáng của tôi." },
      { w: "morning", ipa: "/ˈmɔːnɪŋ/", vi: "buổi sáng", col: "every morning", ex: "Every morning I read ten pages.", exv: "Mỗi sáng tôi đọc mười trang sách." },
      { w: "evening", ipa: "/ˈiːvnɪŋ/", vi: "buổi tối", col: "in the evening", ex: "In the evening we read together.", exv: "Buổi tối chúng tôi cùng đọc sách." },
      { w: "page", ipa: "/peɪdʒ/", vi: "trang sách", col: "turn the page", ex: "Turn the page and keep reading.", exv: "Lật trang và đọc tiếp." },
      { w: "cover", ipa: "/ˈkʌvə/", vi: "bìa sách", col: "a blue cover", ex: "The book has a blue cover.", exv: "Cuốn sách có bìa màu xanh." }
    ] },
    { topic: "Thể thao cuối tuần", theme: "Thể thao cuối tuần - Weekend Sport", band: "Band 4.5", cards: [
      { w: "jog", ipa: "/dʒɒɡ/", vi: "chạy bộ chậm", col: "jog in the park", ex: "We jog in the park every Sunday.", exv: "Chúng tôi chạy bộ trong công viên mỗi Chủ nhật." },
      { w: "stretch", ipa: "/stretʃ/", vi: "giãn cơ", col: "stretch your legs", ex: "Stretch your legs before you run.", exv: "Giãn cơ chân trước khi chạy." },
      { w: "warm", ipa: "/wɔːm/", vi: "khởi động (warm up)", col: "warm up first", ex: "Warm up first or you may hurt your legs.", exv: "Khởi động trước nếu không bạn có thể đau chân." },
      { w: "coach", ipa: "/kəʊtʃ/", vi: "huấn luyện viên", col: "our coach", ex: "Our coach teaches us to play fair.", exv: "Huấn luyện viên dạy chúng tôi chơi đẹp." },
      { w: "team", ipa: "/tiːm/", vi: "đội", col: "a football team", ex: "Our team practises on Saturday.", exv: "Đội của chúng tôi tập luyện vào thứ Bảy." },
      { w: "match", ipa: "/mætʃ/", vi: "trận đấu", col: "win the match", ex: "We hope to win the match on Sunday.", exv: "Chúng tôi mong thắng trận đấu vào Chủ nhật." },
      { w: "score", ipa: "/skɔː/", vi: "ghi bàn; tỉ số", col: "score a goal", ex: "Lan scores a goal in the last minute.", exv: "Lan ghi bàn ở phút cuối." },
      { w: "goal", ipa: "/ɡəʊl/", vi: "bàn thắng", col: "the first goal", ex: "The first goal comes after ten minutes.", exv: "Bàn thắng đầu tiên tới sau mười phút." },
      { w: "court", ipa: "/kɔːt/", vi: "sân (bóng rổ, cầu lông)", col: "on the court", ex: "We play badminton on the court near school.", exv: "Chúng tôi chơi cầu lông trên sân gần trường." },
      { w: "racket", ipa: "/ˈrækɪt/", vi: "vợt", col: "a new racket", ex: "Dad buys me a new racket.", exv: "Bố mua cho tôi một cây vợt mới." },
      { w: "net", ipa: "/net/", vi: "lưới", col: "over the net", ex: "Hit the ball over the net.", exv: "Đánh bóng qua lưới." },
      { w: "referee", ipa: "/ˌrefəˈriː/", vi: "trọng tài", col: "the referee blows", ex: "The referee blows the whistle.", exv: "Trọng tài thổi còi." },
      { w: "whistle", ipa: "/ˈwɪsl/", vi: "còi", col: "blow the whistle", ex: "Blow the whistle to start the game.", exv: "Thổi còi để bắt đầu trận đấu." },
      { w: "jersey", ipa: "/ˈdʒɜːzi/", vi: "áo đấu", col: "a blue jersey", ex: "Our team wears blue jerseys.", exv: "Đội chúng tôi mặc áo đấu xanh." },
      { w: "sneakers", ipa: "/ˈsniːkəz/", vi: "giày thể thao", col: "wear sneakers", ex: "Wear sneakers when you run.", exv: "Mang giày thể thao khi chạy." },
      { w: "sweat", ipa: "/swet/", vi: "mồ hôi", col: "covered in sweat", ex: "After the game we are covered in sweat.", exv: "Sau trận đấu chúng tôi đẫm mồ hôi." },
      { w: "stamina", ipa: "/ˈstæmɪnə/", vi: "sức bền", col: "build stamina", ex: "Running every week builds stamina.", exv: "Chạy bộ mỗi tuần giúp tăng sức bền." },
      { w: "train", ipa: "/treɪn/", vi: "luyện tập", col: "train hard", ex: "We train hard for the school cup.", exv: "Chúng tôi tập luyện chăm chỉ cho cúp trường." },
      { w: "victory", ipa: "/ˈvɪktəri/", vi: "chiến thắng", col: "a sweet victory", ex: "It is a sweet victory for our small team.", exv: "Đó là chiến thắng ngọt ngào cho đội nhỏ của chúng tôi." },
      { w: "defeat", ipa: "/dɪˈfiːt/", vi: "thất bại", col: "learn from defeat", ex: "We learn from defeat and play better next time.", exv: "Chúng tôi học từ thất bại và chơi tốt hơn lần sau." }
    ] },
    { topic: "Việc làm thêm của sinh viên", theme: "Việc làm thêm của sinh viên - Student Part-Time Jobs", band: "Band 4.5", cards: [
      { w: "shift", ipa: "/ʃɪft/", vi: "ca làm", col: "a morning shift", ex: "I work a morning shift on Saturdays.", exv: "Tôi làm ca sáng vào thứ Bảy." },
      { w: "schedule", ipa: "/ˈʃedjuːl/", vi: "lịch làm việc", col: "check the schedule", ex: "Check the schedule before you plan your week.", exv: "Xem lịch làm việc trước khi sắp xếp tuần của bạn." },
      { w: "uniform", ipa: "/ˈjuːnɪfɔːm/", vi: "đồng phục", col: "wear a uniform", ex: "Staff wear a uniform at the shop.", exv: "Nhân viên mặc đồng phục ở cửa hàng." },
      { w: "apron", ipa: "/ˈeɪprən/", vi: "tạp dề", col: "tie an apron", ex: "Tie an apron before you cook.", exv: "Buộc tạp dề trước khi nấu." },
      { w: "trainee", ipa: "/treɪˈniː/", vi: "người đang học việc", col: "a new trainee", ex: "A new trainee learns from the older staff.", exv: "Người học việc mới học hỏi từ nhân viên lớn tuổi hơn." },
      { w: "supervisor", ipa: "/ˈsuːpəvaɪzə/", vi: "người giám sát", col: "ask your supervisor", ex: "Ask your supervisor if you are unsure.", exv: "Hãy hỏi người giám sát nếu bạn chưa chắc." },
      { w: "break", ipa: "/breɪk/", vi: "giờ nghỉ", col: "a lunch break", ex: "We get a lunch break at noon.", exv: "Chúng tôi được nghỉ trưa lúc giữa trưa." },
      { w: "overtime", ipa: "/ˈəʊvətaɪm/", vi: "làm thêm giờ", col: "work overtime", ex: "Students rarely work overtime at school.", exv: "Học sinh hiếm khi làm thêm giờ ở trường." },
      { w: "wage", ipa: "/weɪdʒ/", vi: "tiền công theo giờ", col: "an hourly wage", ex: "The hourly wage is thirty thousand dong.", exv: "Tiền công theo giờ là ba mươi nghìn đồng." },
      { w: "tip", ipa: "/tɪp/", vi: "tiền boa", col: "leave a tip", ex: "Happy guests sometimes leave a tip.", exv: "Khách vui vẻ đôi khi để lại tiền boa." },
      { w: "cashier", ipa: "/kæˈʃɪə/", vi: "thu ngân", col: "pay the cashier", ex: "Pay the cashier at the front desk.", exv: "Trả tiền cho thu ngân ở quầy trước." },
      { w: "waiter", ipa: "/ˈweɪtə/", vi: "nhân viên phục vụ (nam)", col: "a polite waiter", ex: "A polite waiter brings the menu quickly.", exv: "Nhân viên phục vụ lịch sự mang thực đơn tới nhanh." },
      { w: "deliver", ipa: "/dɪˈlɪvə/", vi: "giao hàng", col: "deliver food", ex: "Students deliver food by bike in the evening.", exv: "Sinh viên giao đồ ăn bằng xe đạp vào buổi tối." },
      { w: "order", ipa: "/ˈɔːdə/", vi: "đơn hàng; gọi món", col: "take an order", ex: "Take the order and repeat it back.", exv: "Nhận đơn hàng và nhắc lại cho chắc." },
      { w: "menu", ipa: "/ˈmenjuː/", vi: "thực đơn", col: "read the menu", ex: "Read the menu before you choose.", exv: "Đọc thực đơn trước khi chọn món." },
      { w: "client", ipa: "/ˈklaɪənt/", vi: "khách hàng", col: "serve a client", ex: "Serve every client with a smile.", exv: "Phục vụ mọi khách hàng bằng nụ cười." },
      { w: "interview", ipa: "/ˈɪntəvjuː/", vi: "buổi phỏng vấn", col: "a job interview", ex: "My first job interview lasts twenty minutes.", exv: "Buổi phỏng vấn việc làm đầu tiên của tôi kéo dài hai mươi phút." },
      { w: "apply", ipa: "/əˈplaɪ/", vi: "nộp đơn xin việc", col: "apply for a job", ex: "Apply for a job at the bookshop.", exv: "Nộp đơn xin việc ở hiệu sách." },
      { w: "resume", ipa: "/ˈrezjuːmeɪ/", vi: "bản tóm tắt hồ sơ xin việc", col: "write a resume", ex: "Write a short resume with your skills.", exv: "Viết bản hồ sơ ngắn ghi kỹ năng của bạn." },
      { w: "vacancy", ipa: "/ˈveɪkənsi/", vi: "vị trí còn trống", col: "a vacancy in summer", ex: "There is a vacancy in summer at the cafe.", exv: "Có một vị trí trống vào mùa hè ở quán cà phê." }
    ] },
    { topic: "Du lịch bụi trong nước", theme: "Du lịch bụi trong nước - Backpacking Around the Country", band: "Band 4.5", cards: [
      { w: "backpack", ipa: "/ˈbækpæk/", vi: "ba lô", col: "pack a backpack", ex: "Pack a backpack with water and a raincoat.", exv: "Xếp ba lô với nước và áo mưa." },
      { w: "hostel", ipa: "/ˈhɒstl/", vi: "nhà nghỉ giá rẻ", col: "stay at a hostel", ex: "We stay at a hostel near the station.", exv: "Chúng tôi ở nhà nghỉ giá rẻ gần ga." },
      { w: "homestay", ipa: "/ˈhəʊmsteɪ/", vi: "nhà dân cho khách ở", col: "a village homestay", ex: "A village homestay teaches you local life.", exv: "Ở nhà dân trong làng giúp bạn hiểu đời sống địa phương." },
      { w: "trek", ipa: "/trek/", vi: "đi bộ đường dài", col: "trek in the hills", ex: "We trek in the hills for two days.", exv: "Chúng tôi đi bộ đường núi trong hai ngày." },
      { w: "trail", ipa: "/treɪl/", vi: "đường mòn", col: "follow the trail", ex: "Follow the trail to the waterfall.", exv: "Đi theo đường mòn tới thác nước." },
      { w: "waterfall", ipa: "/ˈwɔːtəfɔːl/", vi: "thác nước", col: "a tall waterfall", ex: "A tall waterfall falls into a green pool.", exv: "Thác nước cao đổ xuống hồ nước xanh." },
      { w: "cave", ipa: "/keɪv/", vi: "hang động", col: "a dark cave", ex: "Bring a lamp into the dark cave.", exv: "Mang đèn vào hang tối." },
      { w: "temple", ipa: "/ˈtempl/", vi: "đền", col: "an old temple", ex: "An old temple stands on the hill.", exv: "Một ngôi đền cổ đứng trên đồi." },
      { w: "pagoda", ipa: "/pəˈɡəʊdə/", vi: "chùa", col: "visit a pagoda", ex: "We visit a pagoda in the morning.", exv: "Chúng tôi thăm chùa vào buổi sáng." },
      { w: "village", ipa: "/ˈvɪlɪdʒ/", vi: "làng", col: "a quiet village", ex: "The quiet village has one small market.", exv: "Làng yên tĩnh có một chợ nhỏ." },
      { w: "harbour", ipa: "/ˈhɑːbə/", vi: "cảng", col: "at the harbour", ex: "Boats wait at the harbour in the morning.", exv: "Thuyền đợi ở cảng vào buổi sáng." },
      { w: "ferry", ipa: "/ˈferi/", vi: "phà", col: "take a ferry", ex: "Take a ferry across the wide river.", exv: "Đi phà qua sông rộng." },
      { w: "sunset", ipa: "/ˈsʌnset/", vi: "hoàng hôn", col: "watch the sunset", ex: "We watch the sunset from the beach.", exv: "Chúng tôi ngắm hoàng hôn từ bãi biển." },
      { w: "camp", ipa: "/kæmp/", vi: "cắm trại", col: "camp by the lake", ex: "We camp by the lake for one night.", exv: "Chúng tôi cắm trại bên hồ một đêm." },
      { w: "tent", ipa: "/tent/", vi: "lều", col: "put up a tent", ex: "Put up a tent before it gets dark.", exv: "Dựng lều trước khi trời tối." },
      { w: "guide", ipa: "/ɡaɪd/", vi: "hướng dẫn viên", col: "a local guide", ex: "A local guide shows us the old streets.", exv: "Hướng dẫn viên địa phương dẫn chúng tôi thăm phố cổ." },
      { w: "souvenir", ipa: "/ˌsuːvəˈnɪə/", vi: "quà lưu niệm", col: "buy a souvenir", ex: "Buy a souvenir for your family.", exv: "Mua quà lưu niệm cho gia đình bạn." },
      { w: "haggle", ipa: "/ˈhæɡl/", vi: "mặc cả", col: "haggle politely", ex: "Haggle politely and smile at the vendor.", exv: "Mặc cả lịch sự và mỉm cười với người bán." },
      { w: "explore", ipa: "/ɪkˈsplɔː/", vi: "khám phá", col: "explore the town", ex: "We explore the town on foot.", exv: "Chúng tôi khám phá thị trấn bằng cách đi bộ." },
      { w: "adventure", ipa: "/ədˈventʃə/", vi: "chuyến phiêu lưu", col: "a small adventure", ex: "Every trip is a small adventure.", exv: "Mỗi chuyến đi là một cuộc phiêu lưu nhỏ." }
    ] },
    { topic: "Mạng xã hội và đời sống", theme: "Mạng xã hội và đời sống - Social Media and Daily Life", band: "Band 4.5", cards: [
      { w: "post", ipa: "/pəʊst/", vi: "bài đăng", col: "write a post", ex: "Write a post about your weekend trip.", exv: "Viết một bài đăng về chuyến đi cuối tuần của bạn." },
      { w: "follow", ipa: "/ˈfɒləʊ/", vi: "theo dõi", col: "follow a teacher", ex: "I follow a teacher who shares study tips.", exv: "Tôi theo dõi một thầy giáo hay chia sẻ mẹo học." },
      { w: "share", ipa: "/ʃeə/", vi: "chia sẻ", col: "share a photo", ex: "Share a photo of your garden.", exv: "Chia sẻ ảnh vườn của bạn." },
      { w: "comment", ipa: "/ˈkɒment/", vi: "bình luận", col: "leave a comment", ex: "Leave a kind comment on her post.", exv: "Để lại bình luận tử tế dưới bài đăng của cô ấy." },
      { w: "like", ipa: "/laɪk/", vi: "lượt thích; thích", col: "press like", ex: "Press like if the video helps you.", exv: "Bấm thích nếu video giúp ích cho bạn." },
      { w: "upload", ipa: "/ʌpˈləʊd/", vi: "tải lên", col: "upload a video", ex: "Upload a video of your class garden.", exv: "Tải lên video về vườn của lớp bạn." },
      { w: "download", ipa: "/ˌdaʊnˈləʊd/", vi: "tải xuống", col: "download the app", ex: "Download the app before the lesson.", exv: "Tải ứng dụng trước giờ học." },
      { w: "password", ipa: "/ˈpɑːswɜːd/", vi: "mật khẩu", col: "a strong password", ex: "Use a strong password for your account.", exv: "Dùng mật khẩu mạnh cho tài khoản của bạn." },
      { w: "account", ipa: "/əˈkaʊnt/", vi: "tài khoản", col: "open an account", ex: "Open an account with your own name.", exv: "Mở tài khoản bằng tên thật của bạn." },
      { w: "profile", ipa: "/ˈprəʊfaɪl/", vi: "trang cá nhân", col: "a simple profile", ex: "Keep your profile simple and true.", exv: "Giữ trang cá nhân đơn giản và thật." },
      { w: "timeline", ipa: "/ˈtaɪmlaɪn/", vi: "dòng thời gian (bảng tin)", col: "scroll the timeline", ex: "Do not scroll the timeline all night.", exv: "Đừng lướt dòng thời gian cả đêm." },
      { w: "story", ipa: "/ˈstɔːri/", vi: "tin ngắn (24 giờ)", col: "post a story", ex: "Post a story about your morning run.", exv: "Đăng tin ngắn về buổi chạy sáng của bạn." },
      { w: "message", ipa: "/ˈmesɪdʒ/", vi: "tin nhắn", col: "send a message", ex: "Send a message to your group.", exv: "Gửi tin nhắn cho nhóm của bạn." },
      { w: "inbox", ipa: "/ˈɪnbɒks/", vi: "hộp thư đến", col: "check your inbox", ex: "Check your inbox for the teacher's note.", exv: "Kiểm tra hộp thư đến để xem ghi chú của thầy cô." },
      { w: "video", ipa: "/ˈvɪdiəʊ/", vi: "video", col: "a short video", ex: "Watch a short video about the lesson.", exv: "Xem video ngắn về bài học." },
      { w: "channel", ipa: "/ˈtʃænl/", vi: "kênh", col: "a study channel", ex: "This study channel posts every Sunday.", exv: "Kênh học tập này đăng bài mỗi Chủ nhật." },
      { w: "subscribe", ipa: "/səbˈskraɪb/", vi: "đăng ký kênh", col: "subscribe to the channel", ex: "Subscribe to the channel if it helps you.", exv: "Đăng ký kênh nếu nó giúp ích cho bạn." },
      { w: "notification", ipa: "/ˌnəʊtɪfɪˈkeɪʃn/", vi: "thông báo", col: "turn off notifications", ex: "Turn off notifications when you study.", exv: "Tắt thông báo khi bạn học." },
      { w: "privacy", ipa: "/ˈprɪvəsi/", vi: "quyền riêng tư", col: "protect your privacy", ex: "Protect your privacy and do not share your address.", exv: "Bảo vệ riêng tư và đừng chia sẻ địa chỉ của bạn." },
      { w: "block", ipa: "/blɒk/", vi: "chặn", col: "block a rude user", ex: "Block a rude user and tell an adult.", exv: "Chặn người dùng thô lỗ và nói với người lớn." }
    ] }
  ]);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.grammar.push.apply(CONTENT.grammar, [
    // ---------- BAND 3.5 — NGỮ PHÁP ----------
    { fam: "Câu hỏi và câu trả lời", hook: "Muốn người nghe gật đầu đồng ý, hãy thêm một cái đuôi nhỏ cuối câu như thêm dấu hỏi nhẹ vào cuối lời nói.", level: "Band 3.5", name: "Câu hỏi đuôi đơn giản - ...isn't it? / ...don't you?",
      explain: "Nghe hai câu này trước: You like pho, don't you? (Bạn thích phở, đúng không?) She is kind, isn't she? (Cô ấy tốt bụng, đúng không?) Sau ví dụ là quy tắc. Câu hỏi đuôi là một đuôi ngắn cuối câu để hỏi lại cho chắc. Câu chính khẳng định thì đuôi phủ định: like thành don't you, is thành isn't she. Câu chính phủ định thì đuôi khẳng định: You do not like tea, do you? Đuôi luôn dùng trợ động từ giống câu chính và chủ ngữ là đại từ: you, she, he, they.",
      examples: ["You like pho, don't you?", "She is kind, isn't she?"],
      tip: "Hãy tưởng tượng đuôi câu như một cái gương: câu chính sáng thì gương tối, câu chính tối thì gương sáng — khẳng định đối phủ định, phủ định đối khẳng định.",
      model: "A: This park is beautiful, isn't it? B: Yes, it is. We walk here every morning.",
      modelVi: "A: Công viên này đẹp, đúng không? B: Vâng, đúng vậy. Chúng tôi đi dạo ở đây mỗi sáng.",
      quiz: [
        { q: "You like pho, ___?", o: ["do you", "don't you", "are you", "isn't you"], a: 1, why: "Câu chính khẳng định với like nên đuôi phủ định là don't you." },
        { q: "She is kind, ___?", o: ["is she", "isn't she", "does she", "don't she"], a: 1, why: "Câu chính khẳng định với is nên đuôi phủ định là isn't she." },
        { q: "They live near here, ___?", o: ["do they", "don't they", "are they", "isn't they"], a: 1, why: "Câu chính khẳng định với live nên đuôi phủ định là don't they." },
        { q: "You do not like tea, ___?", o: ["do you", "don't you", "are you", "isn't you"], a: 0, why: "Câu chính phủ định nên đuôi khẳng định là do you." },
        { q: "He is not late, ___?", o: ["is he", "isn't he", "does he", "don't he"], a: 0, why: "Câu chính phủ định với is not nên đuôi khẳng định là is he." },
        { q: "Lan can swim, ___?", o: ["can she", "can't she", "does she", "isn't she"], a: 1, why: "Câu chính khẳng định với can nên đuôi phủ định là can't she." },
        { q: "We are early, ___?", o: ["are we", "aren't we", "do we", "don't we"], a: 1, why: "Câu chính khẳng định với are nên đuôi phủ định là aren't we." },
        { q: "It is a sunny day, ___?", o: ["is it", "isn't it", "does it", "don't it"], a: 1, why: "Câu chính khẳng định với is nên đuôi phủ định là isn't it." }
      ] },
    { fam: "Miêu tả người và vật", hook: "Khi thấy điều gì đẹp hay đáng yêu, người Anh thường bật ra một câu cảm thán ngắn như tiếng reo lên.", level: "Band 3.5", name: "Câu cảm thán What a...! / How...!",
      explain: "Nghe hai câu này trước: What a beautiful garden! (Khu vườn đẹp làm sao!) How kind she is! (Cô ấy tốt bụng làm sao!) Sau ví dụ là quy tắc. Khen một vật thì dùng What + a/an + tính từ + danh từ: What a nice day! What a kind teacher! Khen một tính chất thì dùng How + tính từ + chủ ngữ + động từ: How tall he is! How fast she runs! Câu cảm thán luôn có dấu chấm than ở cuối.",
      examples: ["What a beautiful garden!", "How kind she is!"],
      tip: "Hãy nhớ: What đi với danh từ (What a...), How đi với tính từ (How...). Thấy danh từ thì chọn What, thấy tính từ đứng một mình thì chọn How.",
      model: "What a lovely morning! How fresh the air is! We walk to the market together.",
      modelVi: "Buổi sáng đáng yêu làm sao! Không khí trong lành làm sao! Chúng tôi cùng đi bộ ra chợ.",
      quiz: [
        { q: "___ a beautiful flower!", o: ["How", "What", "Which", "Why"], a: 1, why: "Khen một vật (flower) nên dùng What + a + tính từ + danh từ." },
        { q: "___ kind she is!", o: ["What", "How", "Which", "Who"], a: 1, why: "Khen tính chất (kind) với chủ ngữ và động từ nên dùng How." },
        { q: "___ a tall boy!", o: ["How", "What", "When", "Where"], a: 1, why: "Tall boy là danh từ nên dùng What a tall boy." },
        { q: "___ fast he runs!", o: ["What", "How", "Which", "Why"], a: 1, why: "Khen tính chất fast với chủ ngữ và động từ nên dùng How." },
        { q: "___ a lovely song!", o: ["How", "What", "Who", "When"], a: 1, why: "Song là danh từ nên dùng What a lovely song." },
        { q: "___ happy they are!", o: ["What", "How", "Which", "Who"], a: 1, why: "Khen tính chất happy với chủ ngữ nên dùng How." },
        { q: "___ an interesting book!", o: ["How", "What", "When", "Where"], a: 1, why: "Book là danh từ, interesting đứng trước danh từ nên dùng What an interesting book." },
        { q: "___ big this house is!", o: ["What", "How", "Which", "Why"], a: 1, why: "Khen tính chất big với chủ ngữ và động từ nên dùng How." }
      ] },
    { fam: "Giới từ và phương hướng", hook: "Đi qua cầu, đi dọc sông, đi xuyên rừng — mỗi đường đi có một giới từ riêng như mỗi con đường có một biển chỉ dẫn riêng.", level: "Band 3.5", name: "Giới từ chỉ di chuyển - across, along, through, past",
      explain: "Nghe hai câu này trước: We walk across the bridge. (Chúng tôi đi qua cầu.) We walk along the river. (Chúng tôi đi dọc bờ sông.) Sau ví dụ là quy tắc. Across là đi qua mặt phẳng hoặc từ bên này sang bên kia: across the bridge, across the street. Along là đi dọc theo một đường dài: along the river, along the lane. Through là đi xuyên qua bên trong: through the forest, through the gate. Past là đi ngang qua một vật mà không dừng lại: past the temple, past my house.",
      examples: ["We walk across the bridge.", "We walk along the river."],
      tip: "Hãy vẽ trong đầu: across là gạch ngang qua cầu, along là đường thẳng dọc sông, through là mũi tên xuyên qua rừng, past là đi ngang qua mà không ghé vào.",
      model: "We walk along the river, across the small bridge, and past the old temple to my grandma's house.",
      modelVi: "Chúng tôi đi dọc bờ sông, qua cây cầu nhỏ, và đi ngang ngôi đền cổ tới nhà bà tôi.",
      quiz: [
        { q: "We walk ___ the bridge to the other side.", o: ["along", "across", "past", "through"], a: 1, why: "Đi từ bên này sang bên kia cầu nên dùng across." },
        { q: "We walk ___ the river every morning.", o: ["across", "along", "through", "past"], a: 1, why: "Đi dọc bờ sông nên dùng along." },
        { q: "The road goes ___ the forest.", o: ["along", "past", "through", "across"], a: 2, why: "Đi xuyên qua bên trong rừng nên dùng through." },
        { q: "We walk ___ the temple but we do not stop.", o: ["through", "across", "past", "along"], a: 2, why: "Đi ngang qua mà không dừng lại nên dùng past." },
        { q: "Swim ___ the pond to the other bank.", o: ["along", "across", "past", "through"], a: 1, why: "Bơi từ bờ này sang bờ kia nên dùng across." },
        { q: "Children run ___ the lane to school.", o: ["across", "along", "through", "past"], a: 1, why: "Chạy dọc theo ngõ nên dùng along." },
        { q: "The train goes ___ a long tunnel.", o: ["past", "along", "across", "through"], a: 3, why: "Đi xuyên qua bên trong đường hầm nên dùng through." },
        { q: "Walk ___ my house and turn left at the gate.", o: ["through", "past", "across", "along"], a: 1, why: "Đi ngang qua nhà tôi rồi rẽ trái nên dùng past." }
      ] },
    // ---------- BAND 4.0 — NGỮ PHÁP ----------
    { fam: "Câu hỏi trong câu", hook: "Hỏi một cách lịch sự giống như gõ cửa trước khi vào nhà: thêm Can you tell me... rồi mới hỏi điều mình cần.", level: "Band 4.0", name: "Câu hỏi gián tiếp đơn giản - Can you tell me...?",
      explain: "Nghe hai câu này trước: Can you tell me where the library is? (Bạn cho tôi biết thư viện ở đâu được không?) Do you know what time the bus comes? (Bạn có biết xe buýt tới lúc mấy giờ không?) Sau ví dụ là quy tắc. Trong câu hỏi gián tiếp, phần hỏi sau Can you tell me / Do you know trở về thứ tự câu kể: từ hỏi + chủ ngữ + động từ, không đảo trợ động từ lên trước chủ ngữ. Nói Where is the library? khi hỏi trực tiếp, nhưng nói where the library is khi hỏi gián tiếp.",
      examples: ["Can you tell me where the library is?", "Do you know what time the bus comes?"],
      tip: "Hãy nhớ: sau Can you tell me và Do you know, câu hỏi cởi áo dấu hỏi ra và mặc áo câu kể vào — chủ ngữ đứng trước động từ.",
      model: "Excuse me, can you tell me where the bus stop is? Do you know what time the next bus comes?",
      modelVi: "Xin lỗi, bạn cho tôi biết điểm dừng xe buýt ở đâu được không? Bạn có biết xe buýt tiếp theo tới lúc mấy giờ không?",
      quiz: [
        { q: "Can you tell me where the library ___?", o: ["is", "does", "are", "do"], a: 0, why: "Câu hỏi gián tiếp dùng thứ tự câu kể: where the library is." },
        { q: "Do you know what time the bus ___?", o: ["comes", "come", "does come", "coming"], a: 0, why: "Câu hỏi gián tiếp dùng thứ tự câu kể: what time the bus comes." },
        { q: "Can you tell me how much this book ___?", o: ["costs", "cost", "does cost", "costing"], a: 0, why: "Câu hỏi gián tiếp dùng thứ tự câu kể: how much this book costs." },
        { q: "Do you know where Lan ___?", o: ["lives", "live", "does live", "living"], a: 0, why: "Câu hỏi gián tiếp dùng thứ tự câu kể: where Lan lives." },
        { q: "Can you tell me when the shop ___?", o: ["opens", "open", "does open", "opening"], a: 0, why: "Câu hỏi gián tiếp dùng thứ tự câu kể: when the shop opens." },
        { q: "Do you know why he ___ late?", o: ["is", "are", "does", "be"], a: 0, why: "Câu hỏi gián tiếp dùng thứ tự câu kể: why he is late." },
        { q: "Can you tell me who ___ the room?", o: ["cleans", "clean", "does clean", "cleaning"], a: 0, why: "Câu hỏi gián tiếp dùng thứ tự câu kể: who cleans the room." },
        { q: "Do you know how old the temple ___?", o: ["is", "are", "does", "be"], a: 0, why: "Câu hỏi gián tiếp dùng thứ tự câu kể: how old the temple is." }
      ] },
    { fam: "Lượng và mức độ", hook: "Quá nóng thì không ăn được, đủ lớn thì tự nấu được — too và enough là hai cái cân đo mức độ vừa hay quá.", level: "Band 4.0", name: "Too...to và enough to - đủ và quá để làm gì",
      explain: "Nghe hai câu này trước: The soup is too hot to eat. (Canh quá nóng nên không ăn được.) She is old enough to cook alone. (Cô ấy đủ lớn để tự nấu ăn.) Sau ví dụ là quy tắc. Too + tính từ + to + động từ nghĩa là quá... nên không thể: too small to wear, too tired to walk. Tính từ + enough + to + động từ nghĩa là đủ... để: old enough to cook, strong enough to carry. Chú ý vị trí: too đứng trước tính từ, enough đứng sau tính từ.",
      examples: ["The soup is too hot to eat.", "She is old enough to cook alone."],
      tip: "Hãy nhớ: too là quá tải nên đứng trước tính từ, enough là vừa đủ nên đứng sau tính từ — too hot, hot enough.",
      model: "The bag is too heavy to carry, but my brother is strong enough to help me with it.",
      modelVi: "Chiếc túi quá nặng nên tôi không xách nổi, nhưng anh tôi đủ khỏe để giúp tôi xách nó.",
      quiz: [
        { q: "The soup is too hot ___ eat.", o: ["to", "for", "of", "with"], a: 0, why: "Cấu trúc là too + tính từ + to + động từ: too hot to eat." },
        { q: "She is old ___ to cook alone.", o: ["too", "enough", "very", "so"], a: 1, why: "Đủ lớn để tự nấu nên dùng tính từ + enough + to: old enough to cook." },
        { q: "The room is too small ___ all of us.", o: ["to hold", "holding", "hold", "to holding"], a: 0, why: "Cấu trúc là too + tính từ + to + động từ: too small to hold." },
        { q: "He is tall ___ to reach the shelf.", o: ["too", "enough", "very", "much"], a: 1, why: "Đủ cao để với tới giá nên dùng tall enough to reach." },
        { q: "It is too dark ___ read here.", o: ["to", "for", "of", "with"], a: 0, why: "Cấu trúc là too + tính từ + to + động từ: too dark to read." },
        { q: "Lan runs fast ___ to win the race.", o: ["too", "enough", "very", "so"], a: 1, why: "Đủ nhanh để thắng cuộc đua nên dùng fast enough to win." },
        { q: "The water is too cold ___ swim in.", o: ["to", "for", "of", "with"], a: 0, why: "Cấu trúc là too + tính từ + to + động từ: too cold to swim in." },
        { q: "My little brother is not strong ___ to carry this box.", o: ["too", "enough", "very", "much"], a: 1, why: "Chưa đủ khỏe để xách hộp nên dùng strong enough với not: not strong enough to carry." }
      ] },
    { fam: "Kể chuyện trước - sau", hook: "Kể chuyện giống như xếp hai tấm ảnh theo thứ tự thời gian: tấm ảnh cũ hơn đeo nhãn had + V3.", level: "Band 4.0", name: "Thì quá khứ hoàn thành mở đầu - had + V3",
      explain: "Nghe hai câu này trước: I had finished my homework before Mum came home. (Tôi đã làm xong bài tập trước khi mẹ về nhà.) She had never seen snow before that trip. (Cô ấy chưa bao giờ thấy tuyết trước chuyến đi đó.) Sau ví dụ là quy tắc. Quá khứ hoàn thành (had + V3) dùng cho việc xảy ra trước một việc khác trong quá khứ. Việc trước dùng had + V3, việc sau dùng quá khứ đơn. Dấu hiệu thường gặp: before, after, by the time, already, never... before.",
      examples: ["I had finished my homework before Mum came home.", "She had never seen snow before that trip."],
      tip: "Hãy nhớ: trong hai việc quá khứ, việc nào cũ hơn thì đeo nhãn had — had finished đứng trước came home.",
      model: "By the time the bus came, we had waited for half an hour and had read two chapters of our book.",
      modelVi: "Lúc xe buýt tới, chúng tôi đã đợi nửa giờ và đã đọc hai chương sách.",
      quiz: [
        { q: "I had finished my homework before Mum ___ home.", o: ["comes", "came", "come", "coming"], a: 1, why: "Việc sau trong quá khứ dùng quá khứ đơn: came, việc trước dùng had finished." },
        { q: "She ___ never seen snow before that trip.", o: ["has", "have", "had", "having"], a: 2, why: "Việc xảy ra trước một mốc trong quá khứ nên dùng had + V3: had seen." },
        { q: "By the time we arrived, the film ___.", o: ["starts", "started", "had started", "start"], a: 2, why: "Phim bắt đầu trước lúc chúng tôi tới nên dùng had started." },
        { q: "He was hungry because he ___ lunch.", o: ["skips", "skipped", "had skipped", "skip"], a: 2, why: "Bỏ bữa trưa xảy ra trước cảm giác đói nên dùng had skipped." },
        { q: "After Lan ___ the letter, she felt happy.", o: ["reads", "read", "had read", "reading"], a: 2, why: "Đọc thư xảy ra trước cảm giác vui nên dùng had read." },
        { q: "We had waited for an hour when the rain ___.", o: ["stops", "stopped", "had stopped", "stop"], a: 1, why: "Mưa tạnh là việc sau trong quá khứ nên dùng quá khứ đơn: stopped." },
        { q: "They ___ the room before the guests arrived.", o: ["clean", "cleaned", "had cleaned", "cleaning"], a: 2, why: "Dọn phòng xảy ra trước khi khách tới nên dùng had cleaned." },
        { q: "I recognised him because I ___ him before.", o: ["meet", "met", "had met", "meeting"], a: 2, why: "Gặp anh ấy xảy ra trước lúc nhận ra nên dùng had met." }
      ] },
    // ---------- BAND 4.5 — NGỮ PHÁP ----------
    { fam: "Câu bị động", hook: "Khi việc cần làm quan trọng hơn người làm, hãy để việc đứng lên trước: Homework should be finished.", level: "Band 4.5", name: "Bị động với động từ khuyết thiếu - should be done",
      explain: "Nghe hai câu này trước: Homework should be finished on time. (Bài tập nên được làm xong đúng hạn.) Rubbish should be sorted every day. (Rác nên được phân loại mỗi ngày.) Sau ví dụ là quy tắc. Câu bị động với động từ khuyết thiếu có dạng: chủ ngữ + can/could/should/must + be + V3. Người làm việc không quan trọng hoặc không cần nêu thì bỏ đi. So sánh: We should sort rubbish (chúng ta nên phân loại rác) với Rubbish should be sorted (rác nên được phân loại).",
      examples: ["Homework should be finished on time.", "Rubbish should be sorted every day."],
      tip: "Hãy nhớ công thức ba nhịp: động từ khuyết thiếu + be + V3 — should be done, must be kept, can be reused.",
      model: "Old books can be donated to the library, and plastic bottles should be reused, not thrown away.",
      modelVi: "Sách cũ có thể được tặng cho thư viện, và chai nhựa nên được dùng lại, không nên vứt đi.",
      quiz: [
        { q: "Homework should ___ on time.", o: ["finish", "be finished", "finishing", "finished"], a: 1, why: "Bị động với should có dạng should + be + V3: should be finished." },
        { q: "Rubbish must ___ every day.", o: ["sort", "be sorted", "sorting", "sorted"], a: 1, why: "Bị động với must có dạng must + be + V3: must be sorted." },
        { q: "Old bottles can ___ again.", o: ["use", "be used", "using", "used"], a: 1, why: "Bị động với can có dạng can + be + V3: can be used." },
        { q: "The room should ___ clean.", o: ["keep", "be kept", "keeping", "kept"], a: 1, why: "Bị động với should có dạng should + be + V3: should be kept." },
        { q: "This letter must ___ today.", o: ["send", "be sent", "sending", "sent"], a: 1, why: "Bị động với must có dạng must + be + V3: must be sent." },
        { q: "Books could ___ to poor children.", o: ["give", "be given", "giving", "given"], a: 1, why: "Bị động với could có dạng could + be + V3: could be given." },
        { q: "Water should not ___ wasted.", o: ["waste", "be wasted", "wasting", "wasted"], a: 1, why: "Bị động phủ định với should có dạng should not + be + V3: should not be wasted." },
        { q: "The rules must ___ by everyone.", o: ["follow", "be followed", "following", "followed"], a: 1, why: "Bị động với must có dạng must + be + V3: must be followed." }
      ] },
    { fam: "Thời gian và việc làm", hook: "Nói về thời gian giống như kể tiền tiêu: It takes... là trả bao lâu cho một việc, spend... là tiêu bao lâu vào một việc.", level: "Band 4.5", name: "It takes...to... và spend...V-ing - nói về thời gian",
      explain: "Nghe hai câu này trước: It takes me twenty minutes to walk to school. (Tôi mất hai mươi phút để đi bộ tới trường.) I spend two hours reading every evening. (Tôi dành hai giờ để đọc sách mỗi tối.) Sau ví dụ là quy tắc. It takes + người + khoảng thời gian + to + động từ: It takes us an hour to cook dinner. Spend + khoảng thời gian + V-ing: She spends thirty minutes jogging. Chú ý: sau spend là V-ing, sau to trong It takes là động từ nguyên thể.",
      examples: ["It takes me twenty minutes to walk to school.", "I spend two hours reading every evening."],
      tip: "Hãy nhớ: It takes... to... giống như trả tiền bằng thời gian, spend... V-ing giống như tiêu thời gian vào việc gì — takes đi với to, spend đi với V-ing.",
      model: "It takes me ten minutes to cycle to the market, and I spend an hour cooking dinner for my family.",
      modelVi: "Tôi mất mười phút đạp xe ra chợ, và tôi dành một giờ nấu bữa tối cho gia đình.",
      quiz: [
        { q: "It takes me twenty minutes ___ to school.", o: ["walk", "to walk", "walking", "walks"], a: 1, why: "Cấu trúc là It takes + người + thời gian + to + động từ: to walk." },
        { q: "I spend two hours ___ every evening.", o: ["read", "to read", "reading", "reads"], a: 2, why: "Sau spend + thời gian là V-ing: reading." },
        { q: "It takes us an hour ___ dinner.", o: ["cook", "to cook", "cooking", "cooks"], a: 1, why: "Cấu trúc là It takes + người + thời gian + to + động từ: to cook." },
        { q: "She spends thirty minutes ___ in the park.", o: ["jog", "to jog", "jogging", "jogs"], a: 2, why: "Sau spend + thời gian là V-ing: jogging." },
        { q: "It ___ him ten minutes to get to work.", o: ["take", "takes", "taking", "took"], a: 1, why: "Chủ ngữ It đi với takes ở hiện tại đơn: It takes him ten minutes." },
        { q: "We spend Sunday morning ___ the garden.", o: ["clean", "to clean", "cleaning", "cleans"], a: 2, why: "Sau spend + thời gian là V-ing: cleaning." },
        { q: "It takes Lan five minutes ___ a letter.", o: ["write", "to write", "writing", "writes"], a: 1, why: "Cấu trúc là It takes + người + thời gian + to + động từ: to write." },
        { q: "He spends an hour ___ English songs.", o: ["listen", "to listen", "listening", "listens"], a: 2, why: "Sau spend + thời gian là V-ing: listening." }
      ] },
    { fam: "So sánh đặc biệt", hook: "Càng đọc nhiều càng biết nhiều từ — so sánh kép nói về hai điều cùng tăng lên như hai đầu của một cái bập bênh.", level: "Band 4.5", name: "So sánh kép - The more...the more...",
      explain: "Nghe hai câu này trước: The more you read, the more words you learn. (Bạn càng đọc nhiều, bạn càng học được nhiều từ.) The earlier you start, the better you speak. (Bạn bắt đầu càng sớm, bạn nói càng tốt.) Sau ví dụ là quy tắc. So sánh kép có dạng: The + so sánh hơn + chủ ngữ + động từ, the + so sánh hơn + chủ ngữ + động từ. Hai vế đều bắt đầu bằng The và đều có dạng so sánh hơn: more, earlier, better, harder. Đây là cách nói rất hay trong bài viết ý kiến.",
      examples: ["The more you read, the more words you learn.", "The earlier you start, the better you speak."],
      tip: "Hãy nhớ: so sánh kép luôn có hai chữ The mở đầu hai vế — The more..., the more... — như hai cái cân cùng nặng lên.",
      model: "The more carefully you listen, the more clearly you understand, and the more you practise, the more confident you feel.",
      modelVi: "Bạn nghe càng cẩn thận thì hiểu càng rõ, và bạn luyện tập càng nhiều thì càng cảm thấy tự tin.",
      quiz: [
        { q: "The more you read, the ___ words you learn.", o: ["many", "more", "much", "most"], a: 1, why: "So sánh kép dùng dạng so sánh hơn ở cả hai vế: the more... the more." },
        { q: "The ___ you start, the better you speak.", o: ["early", "earlier", "earliest", "soon"], a: 1, why: "So sánh kép dùng dạng so sánh hơn: earlier, không dùng dạng gốc early." },
        { q: "The harder you practise, the ___ you play.", o: ["good", "well", "better", "best"], a: 2, why: "So sánh kép dùng dạng so sánh hơn của well là better." },
        { q: "The more water you drink, the ___ you feel.", o: ["healthy", "healthier", "healthiest", "health"], a: 1, why: "So sánh kép dùng dạng so sánh hơn: healthier." },
        { q: "The longer you wait, the ___ the bus seems.", o: ["late", "later", "latest", "lately"], a: 1, why: "So sánh kép dùng dạng so sánh hơn: later." },
        { q: "The more carefully you listen, the ___ you understand.", o: ["clear", "clearly", "more clearly", "most clearly"], a: 2, why: "So sánh kép dùng dạng so sánh hơn của clearly là more clearly." },
        { q: "The sooner you finish, the ___ you can rest.", o: ["early", "earlier", "earliest", "soon"], a: 1, why: "So sánh kép dùng dạng so sánh hơn ở cả hai vế: sooner... earlier." },
        { q: "The more books you read, the ___ your vocabulary becomes.", o: ["rich", "richer", "richest", "richly"], a: 1, why: "So sánh kép dùng dạng so sánh hơn: richer." }
      ] }
  ]);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.reading.push.apply(CONTENT.reading, [
    // ---------- BAND 3.5 — ĐỌC ----------
    { topic: "Người quen và hàng xóm", level: "Band 3.5", title: "My Neighbour Mrs Lan",
      text: "My name is Hoa. I live in a small lane in a village near Hanoi. My neighbour Mrs Lan lives next door. She is sixty years old, and she has a kind smile. Every morning she sweeps her yard and waters her flowers.\n\nMrs Lan knows everyone in our lane. When a new family moves in, she brings them a bowl of soup and shows them the market. She remembers every child's name and asks about school. People say she has a warm heart.\n\nLast week my bicycle broke on the way home. Mrs Lan saw me and called her son. Her son mended the wheel in ten minutes and did not take any money. I thanked them many times, but Mrs Lan only smiled and said, \"Neighbours help each other.\"\n\nOn Sundays Mrs Lan teaches children to plant flowers. She gives each child a small pot and some seeds. The children water the plants every day and watch them grow. At the end of the month, the lane is full of colour.\n\nI am lucky to live next to Mrs Lan. She teaches me that a good neighbour is like a good friend. When we help each other, our small lane feels like one big family.",
      translation: "Tôi tên là Hoa. Tôi sống trong một ngõ nhỏ ở làng gần Hà Nội. Hàng xóm của tôi là bà Lan sống ngay bên cạnh. Bà sáu mươi tuổi và có nụ cười hiền. Mỗi sáng bà quét sân và tưới hoa.\n\nBà Lan biết mọi người trong ngõ của chúng tôi. Khi một gia đình mới chuyển tới, bà mang cho họ một bát canh và chỉ cho họ chợ. Bà nhớ tên từng đứa trẻ và hỏi han chuyện học hành. Mọi người nói bà có tấm lòng ấm áp.\n\nTuần trước xe đạp của tôi hỏng trên đường về nhà. Bà Lan nhìn thấy tôi và gọi con trai bà. Con trai bà sửa bánh xe trong mười phút và không lấy tiền. Tôi cảm ơn họ nhiều lần, nhưng bà Lan chỉ mỉm cười và nói: \"Hàng xóm giúp đỡ nhau.\"\n\nVào Chủ nhật bà Lan dạy trẻ con trồng hoa. Bà cho mỗi đứa trẻ một chậu nhỏ và một ít hạt giống. Trẻ con tưới cây mỗi ngày và ngắm chúng lớn lên. Cuối tháng, ngõ đầy màu sắc.\n\nTôi thật may mắn khi sống cạnh bà Lan. Bà dạy tôi rằng hàng xóm tốt giống như bạn tốt. Khi chúng tôi giúp đỡ nhau, ngõ nhỏ của chúng tôi giống như một đại gia đình.",
      phrases: [{ en: "a kind smile", vi: "nụ cười hiền" }, { en: "sweeps her yard", vi: "quét sân của bà" }, { en: "Neighbours help each other", vi: "Hàng xóm giúp đỡ nhau" }, { en: "a small pot", vi: "một chậu nhỏ" }, { en: "one big family", vi: "một đại gia đình" }],
      questions: [
        { type: "MC", q: "Where does Hoa live?", o: ["In a small lane in a village near Hanoi", "In a big city", "On a farm far away", "Near the sea"], a: 0, why: "Bài viết: Hoa lives in a small lane in a village near Hanoi." },
        { type: "MC", q: "What does Mrs Lan bring a new family?", o: ["A bowl of soup", "A new bicycle", "A big cake", "Some flowers"], a: 0, why: "Bài viết: she brings them a bowl of soup." },
        { type: "MC", q: "What does Mrs Lan teach children on Sundays?", o: ["How to plant flowers", "How to swim", "How to play football", "How to sing songs"], a: 0, why: "Bài viết: On Sundays Mrs Lan teaches children to plant flowers." },
        { type: "TF", q: "Mrs Lan's son took money for mending the wheel.", o: ["True", "False"], a: 1, why: "Bài viết: her son mended the wheel and did not take any money, nên câu này sai." },
        { type: "COMP", q: "Mrs Lan says: ___ help each other.", answer: "Neighbours", why: "Bài viết: Mrs Lan says, Neighbours help each other." }
      ] },
    { topic: "Ẩm thực gia đình", level: "Band 3.5", title: "Cooking Rice with Grandma",
      text: "Every Sunday my grandma cooks rice for the whole family. She wakes up early and goes to the market. She buys fresh herbs, pork, and green papaya. Then she comes home with a full basket.\n\nIn the kitchen, Grandma washes the rice three times. She says clean water makes the rice white and soft. While the rice cooks, she cuts the pork into small pieces and fries it with garlic. The smell fills the whole house.\n\nMy job is to wash the herbs and peel the papaya. Grandma shows me how to slice the papaya thinly. She smiles when I do it well and says, \"Slow hands make good food.\" I feel proud when she praises me.\n\nAt noon the whole family sits down together. We eat rice, fried pork, and papaya salad. Grandpa tells stories about his childhood, and the children listen with big eyes. Nobody hurries, because Sunday lunch is a happy time.\n\nAfter lunch I wash the bowls and Grandma rests in a chair. She says cooking for family is her way of showing love. I think she is right, because her food always tastes like home.",
      translation: "Mỗi Chủ nhật bà tôi nấu cơm cho cả gia đình. Bà dậy sớm và đi chợ. Bà mua rau thơm tươi, thịt lợn và đu đủ xanh. Sau đó bà về nhà với một giỏ đầy.\n\nTrong bếp, bà vo gạo ba lần. Bà nói nước sạch làm gạo trắng và mềm. Trong khi cơm nấu, bà thái thịt lợn thành miếng nhỏ và rán với tỏi. Mùi thơm lan khắp nhà.\n\nViệc của tôi là rửa rau thơm và gọt đu đủ. Bà chỉ cho tôi cách thái đu đủ thật mỏng. Bà mỉm cười khi tôi làm tốt và nói: \"Tay chậm làm ra món ngon.\" Tôi thấy tự hào khi bà khen tôi.\n\nLúc trưa cả gia đình ngồi lại cùng nhau. Chúng tôi ăn cơm, thịt lợn rán và nộm đu đủ. Ông kể chuyện về thời thơ ấu của ông, và trẻ con lắng nghe với đôi mắt mở to. Không ai vội vàng, vì bữa trưa Chủ nhật là thời gian vui vẻ.\n\nSau bữa trưa tôi rửa bát và bà nghỉ ngơi trên ghế. Bà nói nấu ăn cho gia đình là cách bà thể hiện tình yêu. Tôi nghĩ bà nói đúng, vì món ăn của bà luôn có vị như ở nhà.",
      phrases: [{ en: "washes the rice three times", vi: "vo gạo ba lần" }, { en: "Slow hands make good food", vi: "Tay chậm làm ra món ngon" }, { en: "peel the papaya", vi: "gọt đu đủ" }, { en: "sits down together", vi: "ngồi lại cùng nhau" }, { en: "tastes like home", vi: "có vị như ở nhà" }],
      questions: [
        { type: "MC", q: "What does Grandma buy at the market?", o: ["Fresh herbs, pork, and green papaya", "Fish, eggs, and rice", "Fruit, milk, and bread", "Flowers, tea, and cake"], a: 0, why: "Bài viết: She buys fresh herbs, pork, and green papaya." },
        { type: "MC", q: "What is the child's job in the kitchen?", o: ["Wash the herbs and peel the papaya", "Fry the pork with garlic", "Wash the rice three times", "Buy food at the market"], a: 0, why: "Bài viết: My job is to wash the herbs and peel the papaya." },
        { type: "MC", q: "When does the whole family eat together?", o: ["At noon", "In the morning", "In the evening", "At midnight"], a: 0, why: "Bài viết: At noon the whole family sits down together." },
        { type: "TF", q: "Grandma says fast hands make good food.", o: ["True", "False"], a: 1, why: "Bài viết: Grandma says Slow hands make good food, nên câu này sai." },
        { type: "COMP", q: "Grandma says cooking for family is her way of showing ___.", answer: "love", why: "Bài viết: cooking for family is her way of showing love." }
      ] },
    { topic: "Lễ hội quê hương", level: "Band 3.5", title: "The Kite Festival in My Village",
      text: "Every spring my village holds a kite festival on the open field. Families come from near and far, and children carry kites of many colours. The sky fills with birds, fish, and dragons made of paper.\n\nMy father and I make our kite at home. We use bamboo sticks and thin paper. Father ties the string with care, and I paint a red fish on the paper. Our kite is not the biggest, but it is the brightest.\n\nOn festival day we wake up early. The wind is strong and cool. Father runs with the kite, and I hold the string. After three tries, our fish kite flies high into the blue sky. I shout with joy.\n\nIn the afternoon there is a kite contest. Judges look at the shape, the colour, and how high the kite flies. Our kite does not win the first prize, but it wins a prize for the most beautiful colour. We are very happy.\n\nIn the evening families eat together on the field. We share rice cakes and talk about the kites. The festival ends with music and laughter. I hope next spring will bring an even stronger wind.",
      translation: "Mỗi mùa xuân làng tôi tổ chức lễ hội thả diều trên cánh đồng trống. Các gia đình tới từ gần và xa, trẻ con mang theo diều nhiều màu sắc. Bầu trời đầy những con chim, con cá và con rồng làm bằng giấy.\n\nBố và tôi làm diều ở nhà. Chúng tôi dùng que tre và giấy mỏng. Bố buộc dây cẩn thận, và tôi vẽ một con cá đỏ lên giấy. Diều của chúng tôi không phải to nhất, nhưng là sáng màu nhất.\n\nVào ngày hội chúng tôi dậy sớm. Gió mạnh và mát. Bố chạy cùng diều, và tôi giữ dây. Sau ba lần thử, diều cá của chúng tôi bay cao lên bầu trời xanh. Tôi reo lên vui sướng.\n\nBuổi chiều có cuộc thi diều. Ban giám khảo xem hình dáng, màu sắc và diều bay cao thế nào. Diều của chúng tôi không giành giải nhất, nhưng giành giải màu đẹp nhất. Chúng tôi rất vui.\n\nBuổi tối các gia đình ăn cùng nhau trên đồng. Chúng tôi chia nhau bánh chưng và nói về những cánh diều. Lễ hội kết thúc bằng âm nhạc và tiếng cười. Tôi mong mùa xuân tới sẽ mang gió mạnh hơn nữa.",
      phrases: [{ en: "holds a kite festival", vi: "tổ chức lễ hội thả diều" }, { en: "made of paper", vi: "làm bằng giấy" }, { en: "ties the string", vi: "buộc dây" }, { en: "flies high", vi: "bay cao" }, { en: "the most beautiful colour", vi: "màu đẹp nhất" }],
      questions: [
        { type: "MC", q: "When does the village hold the kite festival?", o: ["Every spring", "Every summer", "Every autumn", "Every winter"], a: 0, why: "Bài viết: Every spring my village holds a kite festival." },
        { type: "MC", q: "What kite do the father and child make?", o: ["A red fish kite", "A blue bird kite", "A green dragon kite", "A yellow star kite"], a: 0, why: "Bài viết: I paint a red fish on the paper." },
        { type: "MC", q: "What prize does their kite win?", o: ["The most beautiful colour", "The biggest kite", "The highest flight", "The funniest shape"], a: 0, why: "Bài viết: it wins a prize for the most beautiful colour." },
        { type: "TF", q: "Their kite wins the first prize.", o: ["True", "False"], a: 1, why: "Bài viết: Our kite does not win the first prize, nên câu này sai." },
        { type: "COMP", q: "The festival ends with music and ___.", answer: "laughter", why: "Bài viết: The festival ends with music and laughter." }
      ] },
    { topic: "Thư từ và bạn bè", level: "Band 3.5", title: "A Letter from My Cousin in Da Lat",
      text: "Dear Hoa, How are you? I hope you and your family are well. I am writing from Da Lat, where I live with my aunt now. The weather here is cool all year, and flowers grow everywhere.\n\nMy school is near a small lake. Every morning I walk to school along the lake, and I see mist on the water. My new friends are kind, and my teacher, Mrs Mai, helps me with my lessons. I like my new class very much.\n\nLast Saturday my aunt and I visited a flower garden. We saw roses, sunflowers, and many orchids. I took photos for you, and I will send them with this letter. The garden smelled sweet, and I wished you were there.\n\nI miss our village and our kite games. Do you still fly kites on the field? Please write and tell me about your school and Mrs Lan. Give my love to Grandma and Grandpa.\n\nI hope you can visit Da Lat in the summer. We can walk around the lake and eat hot soup in the cool evening. Write back soon. Your cousin, Linh.",
      translation: "Hoa thân mến, Bạn có khỏe không? Mình mong bạn và gia đình vẫn khỏe. Mình viết thư từ Đà Lạt, nơi mình đang sống với dì. Thời tiết ở đây mát mẻ quanh năm, và hoa mọc khắp nơi.\n\nTrường của mình gần một hồ nhỏ. Mỗi sáng mình đi bộ tới trường dọc bờ hồ, và mình thấy sương trên mặt nước. Bạn mới của mình rất tốt bụng, và cô giáo của mình, cô Mai, giúp mình học bài. Mình rất thích lớp mới của mình.\n\nThứ Bảy tuần trước dì và mình thăm một vườn hoa. Chúng mình thấy hoa hồng, hoa hướng dương và nhiều hoa lan. Mình chụp ảnh cho bạn, và mình sẽ gửi kèm thư này. Vườn hoa thơm ngọt, và mình ước bạn ở đó.\n\nMình nhớ làng của chúng ta và trò thả diều. Bạn còn thả diều trên đồng không? Hãy viết thư và kể cho mình về trường của bạn và bà Lan. Cho mình gửi lời yêu thương tới ông bà.\n\nMình mong bạn có thể thăm Đà Lạt vào mùa hè. Chúng ta có thể đi dạo quanh hồ và ăn canh nóng trong buổi tối mát mẻ. Viết thư lại sớm nhé. Em họ của bạn, Linh.",
      phrases: [{ en: "cool all year", vi: "mát mẻ quanh năm" }, { en: "along the lake", vi: "dọc bờ hồ" }, { en: "took photos", vi: "chụp ảnh" }, { en: "I miss our village", vi: "Tôi nhớ làng của chúng ta" }, { en: "Write back soon", vi: "Viết thư lại sớm nhé" }],
      questions: [
        { type: "MC", q: "Where does Linh live now?", o: ["In Da Lat with her aunt", "In Hanoi with her grandma", "In a village near Hanoi", "In Ho Chi Minh City"], a: 0, why: "Bài viết: I am writing from Da Lat, where I live with my aunt now." },
        { type: "MC", q: "What does Linh see on the way to school?", o: ["Mist on the water", "Snow on the road", "A big market", "A kite festival"], a: 0, why: "Bài viết: I see mist on the water." },
        { type: "MC", q: "What did Linh visit last Saturday?", o: ["A flower garden", "A kite festival", "A new school", "A small lake"], a: 0, why: "Bài viết: Last Saturday my aunt and I visited a flower garden." },
        { type: "TF", q: "Linh's teacher is Mrs Lan.", o: ["True", "False"], a: 1, why: "Bài viết: my teacher, Mrs Mai, helps me — cô giáo là cô Mai, không phải bà Lan." },
        { type: "COMP", q: "Linh hopes Hoa can visit Da Lat in the ___.", answer: "summer", why: "Bài viết: I hope you can visit Da Lat in the summer." }
      ] }
  ]);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.reading.push.apply(CONTENT.reading, [
    // ---------- BAND 4.0 — ĐỌC ----------
    { topic: "Nhà ở và thuê phòng", level: "Band 4.0", title: "Renting a Small Room Near College",
      text: "My name is Tuan. I am a first-year student, and I need a small room near my college. My old room is far away, and the bus takes one hour every morning. I want a room I can walk from.\n\nLast Monday I saw a notice on the college board. A landlord has a small room on the second floor of a house near the market. The rent is two million dong a month, and water and electricity cost extra. The room has a bed, a desk, and a fan.\n\nOn Tuesday I visited the room with my friend Nam. The room is small but clean, and the window looks out on a quiet lane. The landlord is kind and says I can use the kitchen and the washing area. He asks for one month's deposit and a signed contract.\n\nI like the room, but I ask about two things. First, is the house quiet at night? Second, can I keep my bicycle inside? The landlord says yes to both, and shows me the parking place behind the house. I feel happy.\n\nOn Friday I sign the contract and pay the deposit. Now I walk to college in fifteen minutes and save one hour every day. A small room near college makes student life much easier.",
      translation: "Tôi tên là Tuấn. Tôi là sinh viên năm nhất, và tôi cần một phòng nhỏ gần trường. Phòng cũ của tôi ở xa, và xe buýt mất một giờ mỗi sáng. Tôi muốn một phòng mà tôi có thể đi bộ tới trường.\n\nThứ Hai tuần trước tôi thấy một thông báo trên bảng trường. Một chủ nhà có phòng nhỏ ở tầng hai của một ngôi nhà gần chợ. Tiền thuê là hai triệu đồng một tháng, tiền nước và điện trả thêm. Phòng có giường, bàn và quạt.\n\nThứ Ba tôi tới xem phòng cùng bạn Nam. Phòng nhỏ nhưng sạch, và cửa sổ nhìn ra ngõ yên tĩnh. Chủ nhà tốt bụng và nói tôi có thể dùng bếp và chỗ giặt. Ông yêu cầu tiền cọc một tháng và hợp đồng đã ký.\n\nTôi thích phòng, nhưng tôi hỏi hai điều. Thứ nhất, nhà có yên tĩnh vào ban đêm không? Thứ hai, tôi có thể để xe đạp trong nhà không? Chủ nhà đồng ý cả hai, và chỉ cho tôi chỗ đỗ xe sau nhà. Tôi thấy vui.\n\nThứ Sáu tôi ký hợp đồng và trả tiền cọc. Giờ tôi đi bộ tới trường trong mười lăm phút và tiết kiệm một giờ mỗi ngày. Phòng nhỏ gần trường khiến đời sống sinh viên dễ dàng hơn nhiều.",
      phrases: [{ en: "a first-year student", vi: "sinh viên năm nhất" }, { en: "on the college board", vi: "trên bảng trường" }, { en: "one month's deposit", vi: "tiền cọc một tháng" }, { en: "a signed contract", vi: "hợp đồng đã ký" }, { en: "save one hour", vi: "tiết kiệm một giờ" }],
      questions: [
        { type: "MC", q: "Where is the room Tuan finds?", o: ["On the second floor of a house near the market", "On the first floor of a house near the school", "In a flat near the bus terminal", "In a hostel near the lake"], a: 0, why: "Bài viết: a small room on the second floor of a house near the market." },
        { type: "MC", q: "How much is the rent a month?", o: ["Two million dong", "One million dong", "Three million dong", "Five hundred thousand dong"], a: 0, why: "Bài viết: The rent is two million dong a month." },
        { type: "MC", q: "What does the landlord ask for?", o: ["One month's deposit and a signed contract", "Two months' deposit only", "A photo and a student card", "Three months' rent in advance"], a: 0, why: "Bài viết: He asks for one month's deposit and a signed contract." },
        { type: "TF", q: "The bus from Tuan's old room takes fifteen minutes.", o: ["True", "False"], a: 1, why: "Bài viết: the bus takes one hour every morning; fifteen minutes is the walk from the new room." },
        { type: "COMP", q: "Now Tuan walks to college in fifteen ___.", answer: "minutes", why: "Bài viết: I walk to college in fifteen minutes." }
      ] },
    { topic: "Học tập ngoài lớp", level: "Band 4.0", title: "Our Class Garden Project",
      text: "Our class has a small garden behind the school. Last month our teacher, Mr Hung, asked us to grow vegetables there. We divided into four groups, and each group cares for one bed of soil.\n\nMy group grows tomatoes and herbs. First we cleaned the bed and pulled up weeds. Then we planted small seedlings and watered them every morning. We wrote the date and the height of each plant in a notebook.\n\nAt first some plants grew slowly because the soil was dry. Mr Hung showed us how to make compost from dry leaves. After two weeks with compost and water, the plants grew tall and green. We felt proud.\n\nLast Friday we picked our first tomatoes. They were small but red and sweet. We washed them and shared them with the whole class. Everyone said our tomatoes tasted better than shop tomatoes.\n\nThe garden project teaches us more than science. We learn to work together, to wait patiently, and to care for living things. Next term we will grow beans and morning glory, and I cannot wait.",
      translation: "Lớp chúng tôi có một khu vườn nhỏ sau trường. Tháng trước thầy Hùng, giáo viên của chúng tôi, bảo chúng tôi trồng rau ở đó. Chúng tôi chia thành bốn nhóm, và mỗi nhóm chăm sóc một luống đất.\n\nNhóm của tôi trồng cà chua và rau thơm. Đầu tiên chúng tôi dọn luống và nhổ cỏ dại. Sau đó chúng tôi trồng cây con và tưới nước mỗi sáng. Chúng tôi ghi ngày và chiều cao của từng cây vào sổ.\n\nLúc đầu một số cây mọc chậm vì đất khô. Thầy Hùng chỉ cho chúng tôi cách ủ phân từ lá khô. Sau hai tuần có phân ủ và nước, cây mọc cao và xanh. Chúng tôi thấy tự hào.\n\nThứ Sáu tuần trước chúng tôi hái những quả cà chua đầu tiên. Chúng nhỏ nhưng đỏ và ngọt. Chúng tôi rửa chúng và chia cho cả lớp. Mọi người nói cà chua của chúng tôi ngon hơn cà chua mua ở cửa hàng.\n\nDự án vườn dạy chúng tôi nhiều hơn môn khoa học. Chúng tôi học cách làm việc cùng nhau, chờ đợi kiên nhẫn, và chăm sóc sinh vật sống. Học kỳ tới chúng tôi sẽ trồng đậu và rau muống, và tôi rất mong chờ.",
      phrases: [{ en: "a bed of soil", vi: "một luống đất" }, { en: "pulled up weeds", vi: "nhổ cỏ dại" }, { en: "make compost", vi: "ủ phân" }, { en: "picked our first tomatoes", vi: "hái những quả cà chua đầu tiên" }, { en: "work together", vi: "làm việc cùng nhau" }],
      questions: [
        { type: "MC", q: "How many groups does the class divide into?", o: ["Four groups", "Two groups", "Three groups", "Five groups"], a: 0, why: "Bài viết: We divided into four groups." },
        { type: "MC", q: "What does the narrator's group grow?", o: ["Tomatoes and herbs", "Beans and morning glory", "Roses and sunflowers", "Rice and corn"], a: 0, why: "Bài viết: My group grows tomatoes and herbs." },
        { type: "MC", q: "Why did some plants grow slowly at first?", o: ["Because the soil was dry", "Because there was no sun", "Because insects ate the leaves", "Because nobody watered them"], a: 0, why: "Bài viết: some plants grew slowly because the soil was dry." },
        { type: "TF", q: "The first tomatoes were big.", o: ["True", "False"], a: 1, why: "Bài viết: They were small but red and sweet, nên câu này sai." },
        { type: "COMP", q: "Next term they will grow beans and morning ___.", answer: "glory", why: "Bài viết: Next term we will grow beans and morning glory." }
      ] },
    { topic: "Đi lại trong phố", level: "Band 4.0", title: "A Bus Ride Across the City",
      text: "Last Sunday my mother and I took a bus across the city to visit my aunt. We boarded route 32 at seven in the morning. The bus was not crowded, and we found seats near the window.\n\nThe bus stopped at the market, the school, and the old bridge. At each stop the driver announced the next stop clearly. An old man asked us for help with his bag, and my mother helped him find a seat.\n\nNear the city centre the bus became crowded. A young woman gave her seat to a pregnant lady, and everyone smiled. I thought about how kind strangers can be on a simple bus ride.\n\nAfter one hour we alighted at the terminal near my aunt's house. My aunt waited for us with hot tea and cakes. She laughed and said we looked tired after the long ride.\n\nOn the way home we talked about the trip. A bus ride is cheap and slow, but it shows you the whole city. I like the window seat best, because I can watch streets, shops, and people pass by.",
      translation: "Chủ nhật tuần trước mẹ và tôi đi xe buýt qua thành phố để thăm dì. Chúng tôi lên tuyến 32 lúc bảy giờ sáng. Xe buýt không đông, và chúng tôi tìm được ghế gần cửa sổ.\n\nXe buýt dừng ở chợ, trường học và cầu cũ. Ở mỗi điểm dừng tài xế thông báo điểm dừng tiếp theo rõ ràng. Một cụ già nhờ chúng tôi giúp xách túi, và mẹ tôi giúp cụ tìm ghế ngồi.\n\nGần trung tâm thành phố xe buýt trở nên đông đúc. Một cô gái trẻ nhường ghế cho một phụ nữ mang thai, và mọi người mỉm cười. Tôi nghĩ về việc người lạ có thể tốt bụng thế nào trên một chuyến xe buýt đơn giản.\n\nSau một giờ chúng tôi xuống xe ở bến cuối gần nhà dì. Dì đợi chúng tôi với trà nóng và bánh. Dì cười và nói chúng tôi trông mệt sau chuyến đi dài.\n\nTrên đường về chúng tôi nói về chuyến đi. Đi xe buýt rẻ và chậm, nhưng nó cho bạn thấy toàn thành phố. Tôi thích ghế cửa sổ nhất, vì tôi có thể ngắm phố, cửa hàng và người qua lại.",
      phrases: [{ en: "boarded route 32", vi: "lên tuyến 32" }, { en: "announced the next stop", vi: "thông báo điểm dừng tiếp theo" }, { en: "gave her seat", vi: "nhường ghế" }, { en: "alighted at the terminal", vi: "xuống xe ở bến cuối" }, { en: "watch streets pass by", vi: "ngắm phố phường trôi qua" }],
      questions: [
        { type: "MC", q: "Which bus route did they take?", o: ["Route 32", "Route 12", "Route 23", "Route 21"], a: 0, why: "Bài viết: We boarded route 32." },
        { type: "MC", q: "What time did they board the bus?", o: ["At seven in the morning", "At eight in the morning", "At nine in the morning", "At noon"], a: 0, why: "Bài viết: We boarded route 32 at seven in the morning." },
        { type: "MC", q: "Who did the young woman give her seat to?", o: ["A pregnant lady", "An old man", "A small child", "The driver"], a: 0, why: "Bài viết: A young woman gave her seat to a pregnant lady." },
        { type: "TF", q: "The bus was crowded at the start of the trip.", o: ["True", "False"], a: 1, why: "Bài viết: The bus was not crowded at the start; it became crowded near the city centre." },
        { type: "COMP", q: "After one hour they alighted at the ___.", answer: "terminal", why: "Bài viết: we alighted at the terminal near my aunt's house." }
      ] },
    { topic: "Ăn uống lành mạnh", level: "Band 4.0", title: "Healthy Lunches at School",
      text: "Our school canteen sells many kinds of lunch, but not all of them are healthy. Fried chicken and sweet drinks sell fast, while vegetables and fruit stay on the shelves. Our teacher says we should think before we choose.\n\nLast month our class made a healthy lunch plan. We learned that a good lunch has rice or noodles, one protein food like fish or tofu, and many vegetables. Water is better than sweet drinks, because sweet drinks have too much sugar.\n\nEvery Monday we bring a healthy lunch from home. My lunch is rice, fried fish, and boiled morning glory. My friend Mai brings rice, tofu, and papaya salad. We share our food and talk about new recipes.\n\nAfter one month, something changed. More students buy vegetables at the canteen, and fewer buy sweet drinks. The canteen now sells fruit at a low price, and the cook adds a vegetable dish every day.\n\nHealthy lunch is not about eating less or feeling hungry. It is about choosing a balance: enough rice, enough protein, and plenty of vegetables. When we eat well, we learn better and feel stronger in the afternoon.",
      translation: "Căng tin trường chúng tôi bán nhiều loại bữa trưa, nhưng không phải tất cả đều lành mạnh. Gà rán và đồ uống ngọt bán chạy, trong khi rau và trái cây còn nằm trên kệ. Thầy cô nói chúng tôi nên suy nghĩ trước khi chọn.\n\nTháng trước lớp chúng tôi lập kế hoạch bữa trưa lành mạnh. Chúng tôi học rằng bữa trưa tốt có cơm hoặc bún, một món giàu đạm như cá hoặc đậu phụ, và nhiều rau. Nước tốt hơn đồ uống ngọt, vì đồ uống ngọt có quá nhiều đường.\n\nMỗi thứ Hai chúng tôi mang bữa trưa lành mạnh từ nhà. Bữa trưa của tôi là cơm, cá rán và rau muống luộc. Bạn Mai mang cơm, đậu phụ và nộm đu đủ. Chúng tôi chia sẻ đồ ăn và nói về công thức mới.\n\nSau một tháng, có điều thay đổi. Nhiều học sinh mua rau ở căng tin hơn, và ít người mua đồ uống ngọt hơn. Căng tin giờ bán trái cây với giá rẻ, và đầu bếp thêm một món rau mỗi ngày.\n\nBữa trưa lành mạnh không phải là ăn ít hay cảm thấy đói. Đó là chọn sự cân bằng: đủ cơm, đủ đạm và nhiều rau. Khi ăn tốt, chúng tôi học tốt hơn và cảm thấy khỏe hơn vào buổi chiều.",
      phrases: [{ en: "sell fast", vi: "bán chạy" }, { en: "think before we choose", vi: "suy nghĩ trước khi chọn" }, { en: "a healthy lunch plan", vi: "kế hoạch bữa trưa lành mạnh" }, { en: "too much sugar", vi: "quá nhiều đường" }, { en: "a balance", vi: "sự cân bằng" }],
      questions: [
        { type: "MC", q: "What sells fast at the canteen?", o: ["Fried chicken and sweet drinks", "Vegetables and fruit", "Rice and tofu", "Milk and bread"], a: 0, why: "Bài viết: Fried chicken and sweet drinks sell fast." },
        { type: "MC", q: "What does a good lunch have?", o: ["Rice or noodles, one protein food, and many vegetables", "Only rice and sweet drinks", "Only fried chicken", "Only fruit"], a: 0, why: "Bài viết: a good lunch has rice or noodles, one protein food like fish or tofu, and many vegetables." },
        { type: "MC", q: "What does Mai bring for lunch?", o: ["Rice, tofu, and papaya salad", "Rice, fried fish, and morning glory", "Noodles and fried chicken", "Bread and milk"], a: 0, why: "Bài viết: My friend Mai brings rice, tofu, and papaya salad." },
        { type: "TF", q: "Water is worse than sweet drinks.", o: ["True", "False"], a: 1, why: "Bài viết: Water is better than sweet drinks, nên câu này sai." },
        { type: "COMP", q: "Healthy lunch is about choosing a ___.", answer: "balance", why: "Bài viết: It is about choosing a balance." }
      ] }
  ]);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.reading.push.apply(CONTENT.reading, [
    // ---------- BAND 4.5 — ĐỌC ----------
    { topic: "Sống xanh khu phố", level: "Band 4.5", title: "Sorting Rubbish in Our Street",
      text: "Our street has a new rule this year: every home must sort its rubbish. We have three bins: a green bin for paper and cardboard, a blue bin for plastic and cans, and a grey bin for other waste. A poster on the wall shows what goes where.\n\nAt first my family made many mistakes. My father put a plastic bottle in the green bin, and my little brother threw paper into the blue bin. My mother laughed and put a small picture above each bin. Now we rarely make mistakes.\n\nEvery Saturday morning the collectors come. They check the bins and thank homes that sort well. Last month our street won a small prize: ten new trees for the lane. We planted them together on Sunday, and children watered them every evening.\n\nSorting rubbish also saves money. Old paper and cans can be sold, and the money buys new bins and gloves. My neighbour Mrs Hoa says a clean street makes people happier and healthier. I agree with her.\n\nThe rule is simple, but it changes how we live. We buy fewer plastic bags, we reuse bottles, and we think before we throw things away. A small habit in one street can help the whole city breathe more easily.",
      translation: "Phố của chúng tôi có quy định mới trong năm nay: mỗi nhà phải phân loại rác. Chúng tôi có ba thùng: thùng xanh cho giấy và bìa, thùng xanh dương cho nhựa và lon, và thùng xám cho rác khác. Một tấm áp phích trên tường cho biết cái gì bỏ vào đâu.\n\nLúc đầu gia đình tôi nhầm nhiều. Bố tôi bỏ chai nhựa vào thùng xanh lá, và em trai tôi vứt giấy vào thùng xanh dương. Mẹ tôi cười và dán một hình nhỏ phía trên mỗi thùng. Giờ chúng tôi hiếm khi nhầm.\n\nMỗi sáng thứ Bảy người thu gom tới. Họ kiểm tra thùng và cảm ơn những nhà phân loại tốt. Tháng trước phố chúng tôi giành một giải thưởng nhỏ: mười cây mới cho ngõ. Chúng tôi cùng trồng chúng vào Chủ nhật, và trẻ con tưới nước mỗi tối.\n\nPhân loại rác cũng tiết kiệm tiền. Giấy và lon cũ có thể bán được, và tiền đó mua thùng và găng tay mới. Hàng xóm của tôi, bà Hoa, nói phố sạch khiến mọi người vui vẻ và khỏe mạnh hơn. Tôi đồng ý với bà.\n\nQuy định thì đơn giản, nhưng nó thay đổi cách chúng tôi sống. Chúng tôi mua ít túi ni lông hơn, dùng lại chai, và suy nghĩ trước khi vứt đồ đi. Một thói quen nhỏ ở một con phố có thể giúp cả thành phố thở dễ dàng hơn.",
      phrases: [{ en: "sort its rubbish", vi: "phân loại rác" }, { en: "what goes where", vi: "cái gì bỏ vào đâu" }, { en: "rarely make mistakes", vi: "hiếm khi nhầm" }, { en: "won a small prize", vi: "giành giải thưởng nhỏ" }, { en: "breathe more easily", vi: "thở dễ dàng hơn" }],
      questions: [
        { type: "MC", q: "What goes in the blue bin?", o: ["Plastic and cans", "Paper and cardboard", "Food waste", "Old clothes"], a: 0, why: "Bài viết: a blue bin for plastic and cans." },
        { type: "MC", q: "What prize did the street win last month?", o: ["Ten new trees for the lane", "Ten new bins", "A money prize", "A new poster"], a: 0, why: "Bài viết: our street won a small prize: ten new trees for the lane." },
        { type: "MC", q: "How does sorting rubbish save money?", o: ["Old paper and cans can be sold", "Collectors pay every home", "The city gives free bins", "Shops lower their prices"], a: 0, why: "Bài viết: Old paper and cans can be sold, and the money buys new bins and gloves." },
        { type: "TF", q: "At first the family never made mistakes.", o: ["True", "False"], a: 1, why: "Bài viết: At first my family made many mistakes, nên câu này sai." },
        { type: "COMP", q: "We buy fewer plastic ___.", answer: "bags", why: "Bài viết: We buy fewer plastic bags." }
      ] },
    { topic: "Thể thao cộng đồng", level: "Band 4.5", title: "A Weekend Football Team",
      text: "Every Sunday morning, a group of neighbours plays football on the school field. The team has no coach and no uniforms, but it has one rule: everyone plays, and everyone has fun. Players are from twelve to sixty years old.\n\nI joined the team last spring. At first I was afraid because I had never played in a team. An old player named Mr Tuan taught me to pass the ball and to run to open space. After one month, I scored my first goal, and the whole team cheered.\n\nThe team also helps the neighbourhood. After each game, players clean the field and pick up rubbish. Once a month, they collect money for poor children in the ward. Last month they bought books and school bags for ten children.\n\nPlaying football changes how I spend my weekend. I wake up early, I exercise, and I meet people I would never meet at work. My neighbour, who is a doctor, plays in goal, and a young student plays beside me in defence.\n\nWinning is nice, but it is not the main thing. The main thing is friendship, health, and a clean field for children. If you live near us, come and join on Sunday. Bring water, wear sneakers, and do not worry about skill.",
      translation: "Mỗi sáng Chủ nhật, một nhóm hàng xóm chơi bóng đá trên sân trường. Đội không có huấn luyện viên và không có đồng phục, nhưng có một quy định: ai cũng được chơi, và ai cũng vui vẻ. Cầu thủ từ mười hai tới sáu mươi tuổi.\n\nTôi tham gia đội vào mùa xuân năm ngoái. Lúc đầu tôi sợ vì tôi chưa bao giờ chơi trong một đội. Một cầu thủ lớn tuổi tên là bác Tuấn dạy tôi chuyền bóng và chạy tới chỗ trống. Sau một tháng, tôi ghi bàn đầu tiên, và cả đội reo hò.\n\nĐội cũng giúp đỡ khu phố. Sau mỗi trận đấu, cầu thủ dọn sân và nhặt rác. Mỗi tháng một lần, họ quyên tiền cho trẻ em nghèo trong phường. Tháng trước họ mua sách và cặp sách cho mười đứa trẻ.\n\nChơi bóng đá thay đổi cách tôi trải qua cuối tuần. Tôi dậy sớm, tập thể dục, và gặp những người tôi sẽ không bao giờ gặp ở nơi làm việc. Hàng xóm của tôi, một bác sĩ, chơi ở vị trí thủ môn, và một sinh viên trẻ chơi bên cạnh tôi ở hàng phòng ngự.\n\nThắng thì vui, nhưng đó không phải điều chính. Điều chính là tình bạn, sức khỏe, và sân sạch cho trẻ con. Nếu bạn sống gần chúng tôi, hãy tới tham gia vào Chủ nhật. Mang nước, mang giày thể thao, và đừng lo về kỹ năng.",
      phrases: [{ en: "everyone plays", vi: "ai cũng được chơi" }, { en: "pass the ball", vi: "chuyền bóng" }, { en: "scored my first goal", vi: "ghi bàn đầu tiên" }, { en: "pick up rubbish", vi: "nhặt rác" }, { en: "do not worry about skill", vi: "đừng lo về kỹ năng" }],
      questions: [
        { type: "MC", q: "What is the team's one rule?", o: ["Everyone plays, and everyone has fun", "Only good players can play", "Everyone must wear a uniform", "The team must always win"], a: 0, why: "Bài viết: it has one rule: everyone plays, and everyone has fun." },
        { type: "MC", q: "Who taught the narrator to pass the ball?", o: ["Mr Tuan", "The doctor", "A young student", "The coach"], a: 0, why: "Bài viết: An old player named Mr Tuan taught me to pass the ball." },
        { type: "MC", q: "What does the team do once a month?", o: ["Collect money for poor children in the ward", "Buy new uniforms", "Play against another city", "Clean the school"], a: 0, why: "Bài viết: Once a month, they collect money for poor children in the ward." },
        { type: "TF", q: "The team has a professional coach.", o: ["True", "False"], a: 1, why: "Bài viết: The team has no coach, nên câu này sai." },
        { type: "COMP", q: "Bring water, wear sneakers, and do not worry about ___.", answer: "skill", why: "Bài viết: Bring water, wear sneakers, and do not worry about skill." }
      ] },
    { topic: "Việc làm thêm", level: "Band 4.5", title: "A Student's Part-Time Job",
      text: "My name is Minh, and I am a second-year student. Last summer I looked for a part-time job to pay for my books. I applied to a small bookshop near my college, and after a short interview, I got the job.\n\nI work three evenings a week, from five to nine. My jobs are simple: I greet clients, I put new books on the shelves, and I help people find the books they want. My supervisor, Mrs Thu, is patient and shows me everything slowly.\n\nThe job teaches me more than money. I learn to speak politely to strangers, to work on time, and to solve small problems. Once a client could not find a book, so I searched the catalogue and called another shop. The client thanked me with a smile.\n\nOf course, the job is not always easy. On rainy evenings few clients come, and the shop feels quiet. Sometimes I am tired after classes, but my wage helps me buy books and pay for my bus card. My parents are proud of me.\n\nIf you want a part-time job, start with something you like. A job you like feels less like work and more like learning. For me, a bookshop is the best place, because I love books and I meet people who love them too.",
      translation: "Tôi tên là Minh, và tôi là sinh viên năm hai. Mùa hè năm ngoái tôi tìm việc làm thêm để trả tiền sách. Tôi nộp đơn vào một hiệu sách nhỏ gần trường, và sau một buổi phỏng vấn ngắn, tôi được nhận.\n\nTôi làm ba buổi tối mỗi tuần, từ năm giờ tới chín giờ. Công việc của tôi đơn giản: tôi chào khách hàng, xếp sách mới lên kệ, và giúp mọi người tìm sách họ muốn. Người giám sát của tôi, cô Thu, kiên nhẫn và chỉ cho tôi mọi thứ từ từ.\n\nCông việc dạy tôi nhiều hơn tiền bạc. Tôi học cách nói chuyện lịch sự với người lạ, làm việc đúng giờ, và giải quyết vấn đề nhỏ. Có lần một khách hàng không tìm thấy sách, nên tôi tra mục lục và gọi cho một cửa hàng khác. Khách hàng cảm ơn tôi bằng nụ cười.\n\nTất nhiên, công việc không phải lúc nào cũng dễ dàng. Vào buổi tối mưa ít khách tới, và cửa hàng cảm thấy yên tĩnh. Đôi khi tôi mệt sau giờ học, nhưng tiền công giúp tôi mua sách và trả tiền thẻ xe buýt. Bố mẹ tôi tự hào về tôi.\n\nNếu bạn muốn việc làm thêm, hãy bắt đầu với thứ bạn thích. Công việc bạn thích ít giống công việc hơn và giống học tập hơn. Với tôi, hiệu sách là nơi tốt nhất, vì tôi yêu sách và tôi gặp những người cũng yêu sách.",
      phrases: [{ en: "pay for my books", vi: "trả tiền sách" }, { en: "greet clients", vi: "chào khách hàng" }, { en: "solve small problems", vi: "giải quyết vấn đề nhỏ" }, { en: "on rainy evenings", vi: "vào buổi tối mưa" }, { en: "feels less like work", vi: "ít giống công việc hơn" }],
      questions: [
        { type: "MC", q: "Where does Minh work?", o: ["At a small bookshop near his college", "At a cafe near his college", "At a big supermarket", "At a library in the city"], a: 0, why: "Bài viết: I applied to a small bookshop near my college." },
        { type: "MC", q: "When does Minh work?", o: ["Three evenings a week, from five to nine", "Every evening, from six to ten", "Every morning, from seven to eleven", "Two days a week, from nine to five"], a: 0, why: "Bài viết: I work three evenings a week, from five to nine." },
        { type: "MC", q: "What did Minh do when a client could not find a book?", o: ["Searched the catalogue and called another shop", "Told the client to come back tomorrow", "Asked the client to buy another book", "Closed the shop early"], a: 0, why: "Bài viết: I searched the catalogue and called another shop." },
        { type: "TF", q: "Minh works every evening.", o: ["True", "False"], a: 1, why: "Bài viết: I work three evenings a week, nên câu này sai." },
        { type: "COMP", q: "My wage helps me buy books and pay for my bus ___.", answer: "card", why: "Bài viết: my wage helps me buy books and pay for my bus card." }
      ] },
    { topic: "Du lịch trong nước", level: "Band 4.5", title: "A Trip to Ha Long by Bus and Boat",
      text: "Last summer my family travelled to Ha Long by bus and boat. We left home at five in the morning and took a bus from the city terminal. The bus ride took four hours, and we watched rice fields and small towns pass by.\n\nAt noon we reached the harbour and boarded a small boat. The boat moved slowly between tall islands that rise from the sea. Our guide told us the names of the islands and stories about fishermen who live there.\n\nIn the afternoon we visited a big cave. Inside, the cave was cool and dark, and lamps showed strange rock shapes. The guide said one rock looks like a dragon and another looks like a turtle. We took many photos.\n\nIn the evening we ate seafood on the boat and watched the sunset. The sky turned orange and pink, and the water shone like glass. My little sister said it was the most beautiful evening of her life.\n\nThe trip was short, only two days, but it gave us many memories. Travelling together teaches a family to share, to wait, and to enjoy simple things. I hope we can travel together again next summer.",
      translation: "Mùa hè năm ngoái gia đình tôi đi Hạ Long bằng xe buýt và thuyền. Chúng tôi rời nhà lúc năm giờ sáng và bắt xe buýt từ bến xe thành phố. Chuyến xe buýt mất bốn giờ, và chúng tôi ngắm cánh đồng lúa và thị trấn nhỏ trôi qua.\n\nLúc trưa chúng tôi tới cảng và lên một chiếc thuyền nhỏ. Thuyền trôi chậm giữa những hòn đảo cao nhô lên từ biển. Hướng dẫn viên kể cho chúng tôi tên các đảo và chuyện về ngư dân sống ở đó.\n\nBuổi chiều chúng tôi thăm một hang động lớn. Bên trong, hang mát và tối, và đèn chiếu những hình đá kỳ lạ. Hướng dẫn viên nói một tảng đá trông giống rồng và một tảng khác trông giống rùa. Chúng tôi chụp nhiều ảnh.\n\nBuổi tối chúng tôi ăn hải sản trên thuyền và ngắm hoàng hôn. Bầu trời chuyển cam và hồng, và mặt nước sáng như gương. Em gái nhỏ của tôi nói đó là buổi tối đẹp nhất trong đời em.\n\nChuyến đi ngắn, chỉ hai ngày, nhưng mang lại cho chúng tôi nhiều kỷ niệm. Du lịch cùng nhau dạy gia đình biết chia sẻ, chờ đợi, và tận hưởng những điều giản dị. Tôi mong chúng tôi có thể cùng đi du lịch nữa vào mùa hè tới.",
      phrases: [{ en: "by bus and boat", vi: "bằng xe buýt và thuyền" }, { en: "rise from the sea", vi: "nhô lên từ biển" }, { en: "looks like a dragon", vi: "trông giống rồng" }, { en: "shone like glass", vi: "sáng như gương" }, { en: "many memories", vi: "nhiều kỷ niệm" }],
      questions: [
        { type: "MC", q: "How long did the bus ride take?", o: ["Four hours", "Two hours", "Three hours", "Five hours"], a: 0, why: "Bài viết: The bus ride took four hours." },
        { type: "MC", q: "What did they visit in the afternoon?", o: ["A big cave", "A small temple", "A flower garden", "A fishing village"], a: 0, why: "Bài viết: In the afternoon we visited a big cave." },
        { type: "MC", q: "What did the little sister say about the evening?", o: ["It was the most beautiful evening of her life", "It was too long and boring", "It was cold and dark", "It was the first time she saw the sea"], a: 0, why: "Bài viết: My little sister said it was the most beautiful evening of her life." },
        { type: "TF", q: "The trip lasted one week.", o: ["True", "False"], a: 1, why: "Bài viết: The trip was short, only two days, nên câu này sai." },
        { type: "COMP", q: "The sky turned orange and ___.", answer: "pink", why: "Bài viết: The sky turned orange and pink." }
      ] }
  ]);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.listeningPlus.push.apply(CONTENT.listeningPlus, [
    // ---------- BAND 3.5 — NGHE DÀI ----------
    { section: "Section 2", band: "Band 3.5", topic: "A neighbour helps a new family move in",
      text: "A: Good morning! I am Mrs Lan from next door. Welcome to our lane. B: Good morning! Thank you very much. We moved here yesterday, and we still have many boxes to open. A: Do not worry. My son can help you carry the big boxes this afternoon. B: That is very kind of you. Where is the nearest market, please? A: Walk to the end of the lane and turn left. The market is two hundred metres away, on the right side of the street. B: Thank you. And where can my son go to school? A: The primary school is behind the market. It opens at seven in the morning and closes at four in the afternoon. B: Good. My son is eight years old. A: Then he can walk with my grandson. They can go together every morning, and they can play together after school. B: That is wonderful. Thank you for all your help. A: Neighbours help each other. Please come for tea at my house this evening!",
      questions: [
        { type: "MC", q: "When did the new family move in?", o: ["Yesterday", "Last week", "This morning", "Last month"], a: 0, why: "Bài nghe: We moved here yesterday." },
        { type: "MC", q: "Where is the nearest market?", o: ["At the end of the lane, turn left, two hundred metres away", "Behind the school", "Next to the bus stop", "Across the river"], a: 0, why: "Bài nghe: Walk to the end of the lane and turn left. The market is two hundred metres away." },
        { type: "MC", q: "How old is the new family's son?", o: ["Eight years old", "Six years old", "Ten years old", "Twelve years old"], a: 0, why: "Bài nghe: My son is eight years old." },
        { type: "TF", q: "Mrs Lan invites the new family for tea this evening.", o: ["True", "False"], a: 0, why: "Bài nghe: Please come for tea at my house this evening." },
        { type: "COMP", q: "The primary school opens at ___ in the morning.", answer: "seven", why: "Bài nghe: It opens at seven in the morning." }
      ] },
    { section: "Section 2", band: "Band 3.5", topic: "Announcements at the weekend sports day",
      text: "Good morning, everyone, and welcome to our school sports day! The sports day starts at eight o'clock in the morning on the school field. First, we have a running race for children under ten. Then, at nine o'clock, older students run a longer race around the field. At ten o'clock, we have a tug of war between classes, and everyone can join and cheer. Lunch is at eleven thirty in the school yard. Please bring your own water bottle and wear a hat, because the sun is strong. In the afternoon, we have a football game between teachers and parents. It is always funny, and the children love to watch it. Prizes are given at four o'clock in the afternoon, near the main gate. Every child who joins a game gets a small gift. Please keep the field clean and put your rubbish in the bins. Thank you, and have a wonderful sports day!",
      questions: [
        { type: "MC", q: "What time does the sports day start?", o: ["At eight o'clock in the morning", "At nine o'clock", "At ten o'clock", "At seven o'clock"], a: 0, why: "Bài nghe: The sports day starts at eight o'clock in the morning." },
        { type: "MC", q: "What happens at ten o'clock?", o: ["A tug of war between classes", "A running race for children under ten", "A football game", "Prize giving"], a: 0, why: "Bài nghe: At ten o'clock, we have a tug of war between classes." },
        { type: "MC", q: "What should children bring?", o: ["Their own water bottle and a hat", "A football and a book", "A raincoat and gloves", "A camera and money"], a: 0, why: "Bài nghe: Please bring your own water bottle and wear a hat." },
        { type: "TF", q: "Prizes are given at four o'clock near the main gate.", o: ["True", "False"], a: 0, why: "Bài nghe: Prizes are given at four o'clock in the afternoon, near the main gate." },
        { type: "COMP", q: "Lunch is at eleven ___ in the school yard.", answer: "thirty", why: "Bài nghe: Lunch is at eleven thirty in the school yard." }
      ] },
    { section: "Section 2", band: "Band 3.5", topic: "A talk about the school lost-and-found box",
      text: "Hello, children. This is a message about our lost-and-found box. The box is near the school gate, next to the guard's room. If you lose something, please come and look in the box before Friday. This week the box has many things. There is a black umbrella with a broken handle. There is a red hat with a small star on it. There is a blue water bottle with the name Nam on it. There is also a notebook with drawings of fish, and a pair of white gloves. If one of these things is yours, please tell your teacher your name and your class. Your teacher will take you to the box after lunch. Please write your name on your things, so we can find the owner easily. Things that nobody takes after two weeks go to poor children in the ward. Thank you for listening, and please take care of your things.",
      questions: [
        { type: "MC", q: "Where is the lost-and-found box?", o: ["Near the school gate, next to the guard's room", "In the library", "In the classroom", "Behind the market"], a: 0, why: "Bài nghe: The box is near the school gate, next to the guard's room." },
        { type: "MC", q: "What name is on the blue water bottle?", o: ["Nam", "Lan", "Hoa", "Tuan"], a: 0, why: "Bài nghe: a blue water bottle with the name Nam on it." },
        { type: "MC", q: "What should children do if something is theirs?", o: ["Tell their teacher their name and class", "Take it home at once", "Buy a new one", "Ask the guard for money"], a: 0, why: "Bài nghe: please tell your teacher your name and your class." },
        { type: "TF", q: "Things nobody takes after two weeks go to poor children.", o: ["True", "False"], a: 0, why: "Bài nghe: Things that nobody takes after two weeks go to poor children in the ward." },
        { type: "COMP", q: "There is a red hat with a small ___ on it.", answer: "star", why: "Bài nghe: a red hat with a small star on it." }
      ] },
    // ---------- BAND 4.0 — NGHE DÀI ----------
    { section: "Section 2", band: "Band 4.0", topic: "A student asks about a part-time job at the library",
      text: "A: Good afternoon. I am a student, and I would like to ask about the part-time job at the library. B: Good afternoon. Yes, we need a student to work on Saturday and Sunday mornings. A: What would I do? B: You would put returned books back on the shelves, help visitors find books, and keep the reading room tidy. A: What time would I start and finish? B: You start at eight in the morning and finish at twelve at noon. That is four hours each day. A: How much is the pay? B: The pay is twenty-five thousand dong an hour, and you also get a free library card. A: That sounds good. Do I need experience? B: No, you do not need experience, but you must be careful, polite, and on time. A: I am careful, and I love books. When can I start? B: You can start next Saturday. Please bring your student card and come at half past seven for a short training. A: Thank you very much. I will come on time.",
      questions: [
        { type: "MC", q: "When does the library need a student?", o: ["On Saturday and Sunday mornings", "On Monday and Tuesday evenings", "Every afternoon", "On Friday nights"], a: 0, why: "Bài nghe: we need a student to work on Saturday and Sunday mornings." },
        { type: "MC", q: "What are the working hours?", o: ["From eight in the morning to twelve at noon", "From nine to five", "From one to six", "From seven to eleven"], a: 0, why: "Bài nghe: You start at eight in the morning and finish at twelve at noon." },
        { type: "MC", q: "How much is the pay an hour?", o: ["Twenty-five thousand dong", "Twenty thousand dong", "Thirty thousand dong", "Fifteen thousand dong"], a: 0, why: "Bài nghe: The pay is twenty-five thousand dong an hour." },
        { type: "TF", q: "The student needs experience for the job.", o: ["True", "False"], a: 1, why: "Bài nghe: No, you do not need experience." },
        { type: "COMP", q: "The student also gets a free library ___.", answer: "card", why: "Bài nghe: you also get a free library card." }
      ] },
    { section: "Section 2", band: "Band 4.0", topic: "A talk about saving water at home",
      text: "Good evening, everyone. Today I want to talk about saving water at home, because water is precious and easy to waste. First, take short showers. A shower of five minutes uses much less water than a shower of fifteen minutes. Second, turn off the tap while you brush your teeth. A running tap can waste six litres of water in one minute. Third, fix leaking taps quickly. One small leak can waste twenty litres a day, and that is a lot in one month. Fourth, reuse water when you can. Water from washing vegetables can water the plants in your garden. Finally, wash clothes only when you have a full load, not one or two shirts. If every family in our street saves a little water each day, we can save thousands of litres every month. Saving water also saves money, and it helps our city in the dry season. Thank you for listening, and start with one small habit tonight.",
      questions: [
        { type: "MC", q: "How much water can a running tap waste in one minute?", o: ["Six litres", "Two litres", "Ten litres", "Twenty litres"], a: 0, why: "Bài nghe: A running tap can waste six litres of water in one minute." },
        { type: "MC", q: "How much can one small leak waste a day?", o: ["Twenty litres", "Six litres", "Five litres", "Fifty litres"], a: 0, why: "Bài nghe: One small leak can waste twenty litres a day." },
        { type: "MC", q: "What can water from washing vegetables do?", o: ["Water the plants in the garden", "Wash the car", "Cook rice", "Clean the floor"], a: 0, why: "Bài nghe: Water from washing vegetables can water the plants in your garden." },
        { type: "TF", q: "A shower of five minutes uses more water than a shower of fifteen minutes.", o: ["True", "False"], a: 1, why: "Bài nghe: A shower of five minutes uses much less water than a shower of fifteen minutes." },
        { type: "COMP", q: "Wash clothes only when you have a full ___.", answer: "load", why: "Bài nghe: wash clothes only when you have a full load." }
      ] },
    { section: "Section 2", band: "Band 4.0", topic: "Two friends plan a charity book sale",
      text: "A: Lan, I have an idea. Let us hold a charity book sale at school next Saturday. B: A charity book sale? A: We ask students to donate old books they do not read any more. Then we sell the books cheaply in the school yard, and we give the money to poor children. B: That is a great idea! When do we start collecting books? A: We start on Monday. We put a big box near the library, and students put their books in it all week. B: How much do we sell each book for? A: Ten thousand dong for a small book, and twenty thousand for a big book. B: And what about posters? A: We make posters on Wednesday, and we put them on the school board and at the gate. B: Who helps on Saturday? A: Our group of six friends helps. Two friends sell books, two friends take money, and two friends help visitors. B: Good plan. Let us tell our teacher tomorrow and ask for her help. A: Yes, let us do it.",
      questions: [
        { type: "MC", q: "When is the charity book sale?", o: ["Next Saturday", "Next Sunday", "This Friday", "Next Monday"], a: 0, why: "Bài nghe: Let us hold a charity book sale at school next Saturday." },
        { type: "MC", q: "Where do students put donated books?", o: ["In a big box near the library", "In the classroom", "At the school gate", "In the canteen"], a: 0, why: "Bài nghe: We put a big box near the library." },
        { type: "MC", q: "How much is a big book?", o: ["Twenty thousand dong", "Ten thousand dong", "Thirty thousand dong", "Five thousand dong"], a: 0, why: "Bài nghe: twenty thousand for a big book." },
        { type: "TF", q: "The money goes to poor children.", o: ["True", "False"], a: 0, why: "Bài nghe: we give the money to poor children." },
        { type: "COMP", q: "We make posters on ___.", answer: "Wednesday", why: "Bài nghe: We make posters on Wednesday." }
      ] },
    // ---------- BAND 4.5 — NGHE DÀI ----------
    { section: "Section 3", band: "Band 4.5", topic: "Students discuss the results of a class survey about sleep",
      text: "A: Our survey is finished. Thirty students answered questions about sleep, and the results are surprising. B: What did you find? A: On average, students sleep only six hours a night, not eight. Most students go to bed after eleven o'clock, and many use their phones in bed for one more hour. B: That explains why so many students feel tired in the morning. A: Yes. Twenty students say they feel sleepy in the first lesson. Only five students say they sleep well every night. B: What do the five students do differently? A: They turn off their phones at nine o'clock, they read a book before bed, and they go to bed at the same time every night. B: That sounds simple, but it is hard to do. A: Our teacher suggests a small change: put the phone outside the bedroom and read for fifteen minutes. B: I will try that tonight. A: Good. Let us ask the class again in two weeks and see if the numbers change.",
      questions: [
        { type: "MC", q: "How many students answered the survey?", o: ["Thirty students", "Twenty students", "Forty students", "Fifteen students"], a: 0, why: "Bài nghe: Thirty students answered questions about sleep." },
        { type: "MC", q: "How many hours do students sleep on average?", o: ["Six hours", "Eight hours", "Seven hours", "Five hours"], a: 0, why: "Bài nghe: students sleep only six hours a night, not eight." },
        { type: "MC", q: "What do the five students who sleep well do?", o: ["Turn off phones at nine, read before bed, and sleep at the same time", "Drink coffee at night", "Watch films in bed", "Sleep in the afternoon"], a: 0, why: "Bài nghe: They turn off their phones at nine o'clock, they read a book before bed, and they go to bed at the same time every night." },
        { type: "TF", q: "Twenty students feel sleepy in the first lesson.", o: ["True", "False"], a: 0, why: "Bài nghe: Twenty students say they feel sleepy in the first lesson." },
        { type: "COMP", q: "Many students use their phones in bed for one more ___.", answer: "hour", why: "Bài nghe: many use their phones in bed for one more hour." }
      ] },
    { section: "Section 3", band: "Band 4.5", topic: "A talk about a new bike-sharing station",
      text: "Good morning. Today I want to tell you about our new bike-sharing station near the market. The station has twenty bikes, and anyone can use them. First, you need a card or an app on your phone. Put your card on the machine, or open the app and scan the code on the bike. Then, take the bike and ride. You can ride for one hour for ten thousand dong. If you ride longer, you pay five thousand dong for each extra hour. You must return the bike to any station in the city, not only this one. Lock the bike well, or you may pay for a lost bike. Children under fourteen must ride with an adult. The station opens at six in the morning and closes at ten at night. Please ride slowly in crowded streets and wear a helmet. Bike sharing is cheap, healthy, and good for our city, because it means fewer cars and cleaner air. Try it this weekend, and tell your friends about it.",
      questions: [
        { type: "MC", q: "How many bikes does the station have?", o: ["Twenty bikes", "Ten bikes", "Thirty bikes", "Fifteen bikes"], a: 0, why: "Bài nghe: The station has twenty bikes." },
        { type: "MC", q: "How much is one hour of riding?", o: ["Ten thousand dong", "Five thousand dong", "Twenty thousand dong", "Fifteen thousand dong"], a: 0, why: "Bài nghe: You can ride for one hour for ten thousand dong." },
        { type: "MC", q: "Where must you return the bike?", o: ["To any station in the city", "Only to this station", "To your home", "To the market"], a: 0, why: "Bài nghe: You must return the bike to any station in the city." },
        { type: "TF", q: "Children under fourteen must ride with an adult.", o: ["True", "False"], a: 0, why: "Bài nghe: Children under fourteen must ride with an adult." },
        { type: "COMP", q: "The station closes at ten at ___.", answer: "night", why: "Bài nghe: closes at ten at night." }
      ] },
    { section: "Section 3", band: "Band 4.5", topic: "An interview for a weekend job as a tour guide",
      text: "A: Good morning, and thank you for coming. You applied for the weekend job as a tour guide, is that right? B: Yes, good morning. I love my city, and I would like to show it to visitors. A: Tell me about your experience. B: Last summer I helped my uncle, who is a guide at the old quarter. I walked with small groups, told stories about old streets, and answered questions in English. A: Good. What languages do you speak? B: I speak Vietnamese and English. My English is not perfect, but visitors understand me well. A: When can you work? B: I can work on Saturdays and Sundays, from eight in the morning to five in the afternoon. A: The job pays forty thousand dong an hour, and you get free lunch on tour days. B: That sounds good. A: What do you do if a visitor is lost? B: I stay calm, call the visitor, and wait at a clear meeting point. A: Thank you. We will call you on Wednesday with our answer.",
      questions: [
        { type: "MC", q: "What job did the candidate apply for?", o: ["A weekend job as a tour guide", "A job as a bus driver", "A job at a bookshop", "A job as a teacher"], a: 0, why: "Bài nghe: You applied for the weekend job as a tour guide." },
        { type: "MC", q: "Where did the candidate help last summer?", o: ["At the old quarter with his uncle", "At a hotel", "At a school", "At a market"], a: 0, why: "Bài nghe: I helped my uncle, who is a guide at the old quarter." },
        { type: "MC", q: "How much is the pay an hour?", o: ["Forty thousand dong", "Thirty thousand dong", "Twenty-five thousand dong", "Fifty thousand dong"], a: 0, why: "Bài nghe: The job pays forty thousand dong an hour." },
        { type: "TF", q: "The candidate can work on Saturdays and Sundays.", o: ["True", "False"], a: 0, why: "Bài nghe: I can work on Saturdays and Sundays." },
        { type: "COMP", q: "We will call you on ___ with our answer.", answer: "Wednesday", why: "Bài nghe: We will call you on Wednesday with our answer." }
      ] }
  ]);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.speaking.push.apply(CONTENT.speaking, [
    // ---------- BAND 3.5 — NÓI ----------
    { partNum: 1, topicStd: "Thức ăn và gia đình", part: "Part 1", topic: "Daily Meals - Bữa ăn hằng ngày", band: "Band 3.5",
      lines: [
        { who: "Examiner", en: "Let us talk about daily meals. What do you usually eat for breakfast?", vi: "Chúng ta hãy nói về bữa ăn hằng ngày. Bạn thường ăn gì vào bữa sáng?" },
        { who: "Candidate", en: "I usually eat rice porridge with pork, or bread with eggs. I drink a glass of milk, too.", vi: "Tôi thường ăn cháo thịt lợn, hoặc bánh mì với trứng. Tôi cũng uống một ly sữa." },
        { who: "Examiner", en: "Who cooks meals in your family?", vi: "Ai nấu ăn trong gia đình bạn?" },
        { who: "Candidate", en: "My mother cooks most meals, and my grandmother helps her on Sundays.", vi: "Mẹ tôi nấu hầu hết các bữa ăn, và bà tôi giúp mẹ vào Chủ nhật." },
        { who: "Examiner", en: "Do you like eating at home or eating out?", vi: "Bạn thích ăn ở nhà hay ăn ngoài?" },
        { who: "Candidate", en: "I like eating at home, because home food is clean and full of love.", vi: "Tôi thích ăn ở nhà, vì đồ ăn ở nhà sạch sẽ và đầy tình yêu thương." }
      ],
      quiz: [
        { q: "Thí sinh thường ăn gì vào bữa sáng?", o: ["Cháo thịt lợn hoặc bánh mì với trứng", "Chỉ ăn trái cây", "Chỉ uống cà phê"], a: 0, why: "Thí sinh nói: I usually eat rice porridge with pork, or bread with eggs." },
        { q: "Ai nấu ăn trong gia đình thí sinh?", o: ["Mẹ nấu hầu hết các bữa, bà giúp vào Chủ nhật", "Chỉ có bố nấu", "Thí sinh tự nấu mọi bữa"], a: 0, why: "Thí sinh nói: My mother cooks most meals, and my grandmother helps her on Sundays." },
        { q: "Thí sinh thích ăn ở nhà hay ăn ngoài?", o: ["Ăn ở nhà", "Ăn ngoài", "Cả hai như nhau"], a: 0, why: "Thí sinh nói: I like eating at home, because home food is clean and full of love." }
      ] },
    { partNum: 1, topicStd: "Bạn bè và trường học", part: "Part 1", topic: "My Best Friend at School - Bạn thân ở trường", band: "Band 3.5",
      lines: [
        { who: "Examiner", en: "Let us talk about your best friend. Who is your best friend at school?", vi: "Chúng ta hãy nói về bạn thân của bạn. Ai là bạn thân của bạn ở trường?" },
        { who: "Candidate", en: "My best friend is Mai. She sits next to me in class, and we share books.", vi: "Bạn thân của tôi là Mai. Bạn ấy ngồi cạnh tôi trong lớp, và chúng tôi chia sẻ sách." },
        { who: "Examiner", en: "What do you do together after school?", vi: "Các bạn làm gì cùng nhau sau giờ học?" },
        { who: "Candidate", en: "We walk home together and do homework at her house. Sometimes we play badminton.", vi: "Chúng tôi cùng đi bộ về nhà và làm bài tập ở nhà bạn ấy. Đôi khi chúng tôi chơi cầu lông." },
        { who: "Examiner", en: "Why do you like her?", vi: "Vì sao bạn thích bạn ấy?" },
        { who: "Candidate", en: "Because she is kind and funny. She helps me when I do not understand a lesson.", vi: "Vì bạn ấy tốt bụng và vui tính. Bạn ấy giúp tôi khi tôi không hiểu bài." }
      ],
      quiz: [
        { q: "Bạn thân ở trường của thí sinh tên là gì?", o: ["Mai", "Lan", "Hoa"], a: 0, why: "Thí sinh nói: My best friend is Mai." },
        { q: "Hai bạn làm gì sau giờ học?", o: ["Cùng đi bộ về nhà và làm bài tập", "Đi chợ cùng nhau", "Học đàn cùng nhau"], a: 0, why: "Thí sinh nói: We walk home together and do homework at her house." },
        { q: "Vì sao thí sinh thích Mai?", o: ["Vì Mai tốt bụng, vui tính và hay giúp đỡ", "Vì Mai học giỏi nhất lớp", "Vì Mai nhà gần trường"], a: 0, why: "Thí sinh nói: Because she is kind and funny. She helps me when I do not understand a lesson." }
      ] },
    { partNum: 2, topicStd: "Bản thân và gia đình", part: "Part 2", topic: "Describe a person in your family you admire - Mô tả một người trong gia đình bạn ngưỡng mộ", band: "Band 3.5",
      lines: [
        { who: "Examiner", en: "Now I will give you a topic. Describe a person in your family you admire. You have one minute to prepare, then speak for one or two minutes.", vi: "Bây giờ tôi sẽ đưa cho bạn một chủ đề. Hãy mô tả một người trong gia đình bạn ngưỡng mộ. Bạn có một phút chuẩn bị, rồi nói trong một tới hai phút." },
        { who: "Candidate", en: "I admire my grandmother. She is seventy years old, and she lives in our village.", vi: "Tôi ngưỡng mộ bà tôi. Bà bảy mươi tuổi, và bà sống ở làng chúng tôi." },
        { who: "Examiner", en: "What does she do every day?", vi: "Bà làm gì mỗi ngày?" },
        { who: "Candidate", en: "She wakes up early, cooks for the family, and grows flowers in the garden.", vi: "Bà dậy sớm, nấu ăn cho gia đình, và trồng hoa trong vườn." },
        { who: "Examiner", en: "Why do you admire her?", vi: "Vì sao bạn ngưỡng mộ bà?" },
        { who: "Candidate", en: "Because she works hard and never complains. She teaches me to be kind and patient.", vi: "Vì bà làm việc chăm chỉ và không bao giờ than phiền. Bà dạy tôi sống tốt bụng và kiên nhẫn." }
      ],
      quiz: [
        { q: "Thí sinh ngưỡng mộ ai?", o: ["Bà của thí sinh", "Mẹ của thí sinh", "Cô giáo của thí sinh"], a: 0, why: "Thí sinh nói: I admire my grandmother." },
        { q: "Bà của thí sinh bao nhiêu tuổi?", o: ["Bảy mươi tuổi", "Sáu mươi tuổi", "Tám mươi tuổi"], a: 0, why: "Thí sinh nói: She is seventy years old." },
        { q: "Vì sao thí sinh ngưỡng mộ bà?", o: ["Vì bà chăm chỉ, không than phiền, dạy sống tốt bụng và kiên nhẫn", "Vì bà giàu có", "Vì bà sống ở thành phố"], a: 0, why: "Thí sinh nói: Because she works hard and never complains. She teaches me to be kind and patient." }
      ] },
    { partNum: 3, topicStd: "Xã hội và cộng đồng", part: "Part 3", topic: "Helping Neighbours - Giúp đỡ hàng xóm", band: "Band 3.5",
      lines: [
        { who: "Examiner", en: "Let us talk about helping neighbours. Why is it good to help neighbours?", vi: "Chúng ta hãy nói về giúp đỡ hàng xóm. Vì sao giúp đỡ hàng xóm là điều tốt?" },
        { who: "Candidate", en: "Because neighbours live close to us, and they can help us quickly when we need help.", vi: "Vì hàng xóm sống gần chúng ta, và họ có thể giúp chúng ta nhanh chóng khi chúng ta cần giúp đỡ." },
        { who: "Examiner", en: "Do young people help neighbours as much as old people?", vi: "Người trẻ có giúp đỡ hàng xóm nhiều như người già không?" },
        { who: "Candidate", en: "I think old people help more, because they have more time and know everyone in the lane.", vi: "Tôi nghĩ người già giúp đỡ nhiều hơn, vì họ có nhiều thời gian hơn và biết mọi người trong ngõ." },
        { who: "Examiner", en: "What can schools do to teach children to help others?", vi: "Trường học có thể làm gì để dạy trẻ em giúp đỡ người khác?" },
        { who: "Candidate", en: "Schools can organise clean-up days and visits to old people, so children learn by doing.", vi: "Trường học có thể tổ chức ngày dọn dẹp và chuyến thăm người già, để trẻ em học bằng cách làm thật." }
      ],
      quiz: [
        { q: "Vì sao giúp hàng xóm là điều tốt?", o: ["Vì hàng xóm sống gần và có thể giúp nhanh khi cần", "Vì hàng xóm giàu có", "Vì hàng xóm cho quà"], a: 0, why: "Thí sinh nói: neighbours live close to us, and they can help us quickly when we need help." },
        { q: "Theo thí sinh, ai giúp hàng xóm nhiều hơn?", o: ["Người già", "Người trẻ", "Cả hai như nhau"], a: 0, why: "Thí sinh nói: I think old people help more." },
        { q: "Trường học có thể làm gì để dạy trẻ giúp người khác?", o: ["Tổ chức ngày dọn dẹp và chuyến thăm người già", "Cho trẻ nghỉ học", "Tăng bài tập về nhà"], a: 0, why: "Thí sinh nói: Schools can organise clean-up days and visits to old people." }
      ] },
    // ---------- BAND 4.0 — NÓI ----------
    { partNum: 1, topicStd: "Thức ăn và gia đình", part: "Part 1", topic: "Cooking at Home - Nấu ăn ở nhà", band: "Band 4.0",
      lines: [
        { who: "Examiner", en: "Let us talk about cooking at home. Can you cook?", vi: "Chúng ta hãy nói về nấu ăn ở nhà. Bạn có biết nấu ăn không?" },
        { who: "Candidate", en: "Yes, I can cook simple food like fried rice, soup, and boiled vegetables.", vi: "Có, tôi có thể nấu món đơn giản như cơm rang, canh và rau luộc." },
        { who: "Examiner", en: "What did you cook last week?", vi: "Tuần trước bạn đã nấu gì?" },
        { who: "Candidate", en: "Last week I cooked chicken soup for my family, and everyone said it was tasty.", vi: "Tuần trước tôi nấu canh gà cho gia đình, và mọi người nói nó ngon." },
        { who: "Examiner", en: "Do you want to learn more recipes?", vi: "Bạn có muốn học thêm công thức nấu ăn không?" },
        { who: "Candidate", en: "Yes, I want to learn to cook fish and cakes, because my grandmother cooks them very well.", vi: "Có, tôi muốn học nấu cá và làm bánh, vì bà tôi nấu những món đó rất ngon." }
      ],
      quiz: [
        { q: "Thí sinh có thể nấu món gì?", o: ["Cơm rang, canh và rau luộc", "Chỉ nấu mì gói", "Nấu mọi món phức tạp"], a: 0, why: "Thí sinh nói: I can cook simple food like fried rice, soup, and boiled vegetables." },
        { q: "Tuần trước thí sinh nấu gì?", o: ["Canh gà cho gia đình", "Cơm rang cho bạn bè", "Bánh cho lớp học"], a: 0, why: "Thí sinh nói: Last week I cooked chicken soup for my family." },
        { q: "Thí sinh muốn học nấu gì thêm?", o: ["Cá và bánh", "Phở và bún chả", "Chè và kem"], a: 0, why: "Thí sinh nói: I want to learn to cook fish and cakes." }
      ] },
    { partNum: 1, topicStd: "Học tập và giáo dục", part: "Part 1", topic: "A Place to Study - Nơi học bài", band: "Band 4.0",
      lines: [
        { who: "Examiner", en: "Let us talk about studying. Where do you usually study?", vi: "Chúng ta hãy nói về học tập. Bạn thường học bài ở đâu?" },
        { who: "Candidate", en: "I usually study at the library, because it is quiet and cool.", vi: "Tôi thường học ở thư viện, vì ở đó yên tĩnh và mát mẻ." },
        { who: "Examiner", en: "Do you study alone or with friends?", vi: "Bạn học một mình hay cùng bạn bè?" },
        { who: "Candidate", en: "I study with two friends. We help each other and share notes.", vi: "Tôi học cùng hai người bạn. Chúng tôi giúp đỡ nhau và chia sẻ ghi chú." },
        { who: "Examiner", en: "Is it better to study in the morning or in the evening?", vi: "Học buổi sáng hay buổi tối tốt hơn?" },
        { who: "Candidate", en: "I think morning is better, because my mind is fresh and the library is not crowded.", vi: "Tôi nghĩ buổi sáng tốt hơn, vì đầu óc tôi tỉnh táo và thư viện không đông." }
      ],
      quiz: [
        { q: "Thí sinh thường học ở đâu?", o: ["Ở thư viện", "Ở quán cà phê", "Ở nhà"], a: 0, why: "Thí sinh nói: I usually study at the library." },
        { q: "Thí sinh học cùng mấy người bạn?", o: ["Hai người bạn", "Một người bạn", "Năm người bạn"], a: 0, why: "Thí sinh nói: I study with two friends." },
        { q: "Theo thí sinh, học buổi nào tốt hơn?", o: ["Buổi sáng", "Buổi tối", "Buổi trưa"], a: 0, why: "Thí sinh nói: I think morning is better." }
      ] },
    { partNum: 2, topicStd: "Thức ăn và gia đình", part: "Part 2", topic: "Describe a meal you cooked yourself - Mô tả một bữa ăn bạn tự nấu", band: "Band 4.0",
      lines: [
        { who: "Examiner", en: "Describe a meal you cooked yourself. What was it, and who did you cook for?", vi: "Hãy mô tả một bữa ăn bạn tự nấu. Đó là món gì, và bạn nấu cho ai?" },
        { who: "Candidate", en: "I cooked fried rice with eggs and vegetables for my family last Sunday.", vi: "Tôi nấu cơm rang với trứng và rau cho gia đình vào Chủ nhật tuần trước." },
        { who: "Examiner", en: "How did you cook it?", vi: "Bạn đã nấu nó như thế nào?" },
        { who: "Candidate", en: "First I fried garlic, then I added rice, eggs, and vegetables, and I seasoned it with fish sauce.", vi: "Đầu tiên tôi phi tỏi, rồi tôi cho cơm, trứng và rau vào, và tôi nêm bằng nước mắm." },
        { who: "Examiner", en: "How did your family feel about it?", vi: "Gia đình bạn cảm thấy thế nào về món đó?" },
        { who: "Candidate", en: "They were happy and finished everything. My father said I can cook lunch next Sunday, too.", vi: "Họ rất vui và ăn hết mọi thứ. Bố tôi nói tôi có thể nấu bữa trưa vào Chủ nhật tới nữa." }
      ],
      quiz: [
        { q: "Thí sinh nấu món gì?", o: ["Cơm rang với trứng và rau", "Canh gà", "Phở bò"], a: 0, why: "Thí sinh nói: I cooked fried rice with eggs and vegetables." },
        { q: "Thí sinh nêm món ăn bằng gì?", o: ["Nước mắm", "Muối", "Đường"], a: 0, why: "Thí sinh nói: I seasoned it with fish sauce." },
        { q: "Gia đình thí sinh phản ứng thế nào?", o: ["Vui vẻ và ăn hết mọi thứ", "Chê món ăn mặn", "Không ăn"], a: 0, why: "Thí sinh nói: They were happy and finished everything." }
      ] },
    { partNum: 3, topicStd: "Công việc và xã hội", part: "Part 3", topic: "Young People and Part-Time Work - Người trẻ và việc làm thêm", band: "Band 4.0",
      lines: [
        { who: "Examiner", en: "Let us talk about young people and part-time work. Should students do part-time jobs?", vi: "Chúng ta hãy nói về người trẻ và việc làm thêm. Học sinh có nên làm thêm không?" },
        { who: "Candidate", en: "Yes, if the job does not hurt their study. A small job teaches them about money and time.", vi: "Có, nếu công việc không ảnh hưởng tới học tập. Một công việc nhỏ dạy các em về tiền bạc và thời gian." },
        { who: "Examiner", en: "What jobs are good for students?", vi: "Công việc nào tốt cho học sinh?" },
        { who: "Candidate", en: "Jobs at libraries, bookshops, and cafes are good, because the hours are short and the work is simple.", vi: "Việc ở thư viện, hiệu sách và quán cà phê là tốt, vì giờ làm ngắn và công việc đơn giản." },
        { who: "Examiner", en: "What problems can part-time work cause?", vi: "Việc làm thêm có thể gây ra vấn đề gì?" },
        { who: "Candidate", en: "If students work too much, they feel tired and have no time for homework or sleep.", vi: "Nếu học sinh làm việc quá nhiều, các em sẽ mệt và không có thời gian làm bài tập hay ngủ." }
      ],
      quiz: [
        { q: "Theo thí sinh, học sinh có nên làm thêm không?", o: ["Có, nếu công việc không ảnh hưởng tới học tập", "Không, tuyệt đối không", "Chỉ sinh viên đại học mới nên làm"], a: 0, why: "Thí sinh nói: Yes, if the job does not hurt their study." },
        { q: "Công việc nào tốt cho học sinh?", o: ["Ở thư viện, hiệu sách và quán cà phê", "Ở công trường", "Ở nhà máy ban đêm"], a: 0, why: "Thí sinh nói: Jobs at libraries, bookshops, and cafes are good." },
        { q: "Việc làm thêm quá nhiều gây vấn đề gì?", o: ["Mệt và không có thời gian làm bài hay ngủ", "Học giỏi hơn", "Có nhiều bạn hơn"], a: 0, why: "Thí sinh nói: If students work too much, they feel tired and have no time for homework or sleep." }
      ] },
    // ---------- BAND 4.5 — NÓI ----------
    { partNum: 1, topicStd: "Công nghệ và đọc sách", part: "Part 1", topic: "Reading on Phones - Đọc trên điện thoại", band: "Band 4.5",
      lines: [
        { who: "Examiner", en: "Let us talk about reading on phones. Do you read on your phone?", vi: "Chúng ta hãy nói về đọc trên điện thoại. Bạn có đọc trên điện thoại không?" },
        { who: "Candidate", en: "Yes, I read short stories and news on my phone every evening.", vi: "Có, tôi đọc truyện ngắn và tin tức trên điện thoại mỗi tối." },
        { who: "Examiner", en: "Is reading on a phone as good as reading a paper book?", vi: "Đọc trên điện thoại có tốt bằng đọc sách giấy không?" },
        { who: "Candidate", en: "I think paper books are better for long stories, but phones are good for short news.", vi: "Tôi nghĩ sách giấy tốt hơn cho truyện dài, nhưng điện thoại tốt cho tin ngắn." },
        { who: "Examiner", en: "Do you think people read less now?", vi: "Bạn có nghĩ mọi người đọc ít hơn bây giờ không?" },
        { who: "Candidate", en: "No, people read more, but they read short posts, not long books.", vi: "Không, mọi người đọc nhiều hơn, nhưng họ đọc bài ngắn, không phải sách dài." }
      ],
      quiz: [
        { q: "Thí sinh đọc gì trên điện thoại?", o: ["Truyện ngắn và tin tức", "Chỉ xem video", "Chỉ chơi trò chơi"], a: 0, why: "Thí sinh nói: I read short stories and news on my phone every evening." },
        { q: "Theo thí sinh, sách giấy tốt hơn cho loại nào?", o: ["Truyện dài", "Tin ngắn", "Bài đăng mạng xã hội"], a: 0, why: "Thí sinh nói: paper books are better for long stories." },
        { q: "Theo thí sinh, mọi người bây giờ đọc nhiều hơn hay ít hơn?", o: ["Nhiều hơn, nhưng đọc bài ngắn", "Ít hơn hẳn", "Không đọc gì cả"], a: 0, why: "Thí sinh nói: people read more, but they read short posts, not long books." }
      ] },
    { partNum: 2, topicStd: "Thể thao và sức khỏe", part: "Part 2", topic: "Describe a sport you played with friends - Mô tả một môn thể thao bạn chơi cùng bạn bè", band: "Band 4.5",
      lines: [
        { who: "Examiner", en: "Describe a sport you played with friends. What sport was it?", vi: "Hãy mô tả một môn thể thao bạn chơi cùng bạn bè. Đó là môn gì?" },
        { who: "Candidate", en: "I played badminton with my friends on the school court last Saturday.", vi: "Tôi chơi cầu lông cùng bạn bè trên sân trường vào thứ Bảy tuần trước." },
        { who: "Examiner", en: "Who did you play with, and how did you feel?", vi: "Bạn chơi với ai, và bạn cảm thấy thế nào?" },
        { who: "Candidate", en: "I played with Lan and Mai. We laughed a lot, and I felt happy and healthy after the game.", vi: "Tôi chơi với Lan và Mai. Chúng tôi cười rất nhiều, và tôi cảm thấy vui vẻ và khỏe khoắn sau trận đấu." },
        { who: "Examiner", en: "Will you play again?", vi: "Bạn có chơi lại không?" },
        { who: "Candidate", en: "Yes, we plan to play every Sunday morning, because it is fun and good exercise.", vi: "Có, chúng tôi dự định chơi mỗi sáng Chủ nhật, vì nó vui và là bài tập tốt." }
      ],
      quiz: [
        { q: "Thí sinh chơi môn thể thao gì?", o: ["Cầu lông", "Bóng đá", "Bơi lội"], a: 0, why: "Thí sinh nói: I played badminton with my friends." },
        { q: "Thí sinh chơi với ai?", o: ["Lan và Mai", "Hoa và Tuan", "Một mình"], a: 0, why: "Thí sinh nói: I played with Lan and Mai." },
        { q: "Nhóm bạn dự định chơi khi nào?", o: ["Mỗi sáng Chủ nhật", "Mỗi tối thứ Sáu", "Mỗi tháng một lần"], a: 0, why: "Thí sinh nói: we plan to play every Sunday morning." }
      ] },
    { partNum: 2, topicStd: "Công việc và nghề nghiệp", part: "Part 2", topic: "Describe a job you would like to try - Mô tả một công việc bạn muốn thử", band: "Band 4.5",
      lines: [
        { who: "Examiner", en: "Describe a job you would like to try. What job is it?", vi: "Hãy mô tả một công việc bạn muốn thử. Đó là công việc gì?" },
        { who: "Candidate", en: "I would like to try being a tour guide in my city.", vi: "Tôi muốn thử làm hướng dẫn viên du lịch ở thành phố của mình." },
        { who: "Examiner", en: "Why do you want this job?", vi: "Vì sao bạn muốn công việc này?" },
        { who: "Candidate", en: "Because I love my city and I want to practise English with visitors.", vi: "Vì tôi yêu thành phố của mình và tôi muốn luyện tiếng Anh với du khách." },
        { who: "Examiner", en: "What skills do you need for this job?", vi: "Bạn cần kỹ năng gì cho công việc này?" },
        { who: "Candidate", en: "I need good English, a clear voice, and knowledge about old streets and food.", vi: "Tôi cần tiếng Anh tốt, giọng nói rõ ràng, và hiểu biết về phố cổ và ẩm thực." }
      ],
      quiz: [
        { q: "Thí sinh muốn thử công việc gì?", o: ["Hướng dẫn viên du lịch", "Giáo viên tiếng Anh", "Đầu bếp"], a: 0, why: "Thí sinh nói: I would like to try being a tour guide in my city." },
        { q: "Vì sao thí sinh muốn công việc này?", o: ["Vì yêu thành phố và muốn luyện tiếng Anh với du khách", "Vì lương cao", "Vì được đi nước ngoài"], a: 0, why: "Thí sinh nói: Because I love my city and I want to practise English with visitors." },
        { q: "Thí sinh cần kỹ năng gì?", o: ["Tiếng Anh tốt, giọng rõ ràng, hiểu biết về phố cổ và ẩm thực", "Biết lái xe tải", "Biết sửa máy tính"], a: 0, why: "Thí sinh nói: I need good English, a clear voice, and knowledge about old streets and food." }
      ] },
    { partNum: 3, topicStd: "Mua sắm và xã hội", part: "Part 3", topic: "Small Shops and Big Supermarkets - Cửa hàng nhỏ và siêu thị lớn", band: "Band 4.5",
      lines: [
        { who: "Examiner", en: "Let us talk about shops. Do people prefer small shops or big supermarkets?", vi: "Chúng ta hãy nói về cửa hàng. Mọi người thích cửa hàng nhỏ hay siêu thị lớn hơn?" },
        { who: "Candidate", en: "Many people prefer supermarkets, because they have many goods in one place.", vi: "Nhiều người thích siêu thị hơn, vì siêu thị có nhiều hàng hóa ở một nơi." },
        { who: "Examiner", en: "What are the problems of big supermarkets for small shops?", vi: "Siêu thị lớn gây ra vấn đề gì cho cửa hàng nhỏ?" },
        { who: "Candidate", en: "Small shops lose customers and may close, and streets lose their special character.", vi: "Cửa hàng nhỏ mất khách và có thể đóng cửa, và đường phố mất đi nét đặc biệt của mình." },
        { who: "Examiner", en: "What can people do to help small shops?", vi: "Mọi người có thể làm gì để giúp cửa hàng nhỏ?" },
        { who: "Candidate", en: "People can buy local food at small shops sometimes, and small shops can sell special goods that supermarkets do not have.", vi: "Mọi người thỉnh thoảng có thể mua đồ ăn địa phương ở cửa hàng nhỏ, và cửa hàng nhỏ có thể bán hàng đặc biệt mà siêu thị không có." }
      ],
      quiz: [
        { q: "Theo thí sinh, nhiều người thích loại cửa hàng nào hơn?", o: ["Siêu thị lớn", "Cửa hàng nhỏ", "Chợ truyền thống"], a: 0, why: "Thí sinh nói: Many people prefer supermarkets." },
        { q: "Siêu thị lớn gây vấn đề gì cho cửa hàng nhỏ?", o: ["Cửa hàng nhỏ mất khách, có thể đóng cửa", "Cửa hàng nhỏ bán đắt hơn", "Cửa hàng nhỏ hết hàng"], a: 0, why: "Thí sinh nói: Small shops lose customers and may close." },
        { q: "Mọi người có thể giúp cửa hàng nhỏ bằng cách nào?", o: ["Thỉnh thoảng mua đồ ăn địa phương ở cửa hàng nhỏ", "Không đi siêu thị nữa", "Mở thêm siêu thị"], a: 0, why: "Thí sinh nói: People can buy local food at small shops sometimes." }
      ] }
  ]);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.roleplay.push.apply(CONTENT.roleplay, [
    // ---------- BAND 3.5 — NHẬP VAI ----------
    { title: "Asking a Neighbour for Help - Nhờ hàng xóm giúp đỡ", setting: "Cuối tuần này bạn đi vắng. Bạn nhờ bác hàng xóm trông nhà và tưới cây giúp.", partner: "Bác hàng xóm", goal: "Nhờ hàng xóm trông nhà, tưới cây, và cảm ơn bác.", band: "Band 3.5",
      chunks: ["Excuse me", "look after my house", "water the plants", "I will be back on Sunday", "Thank you so much"],
      turns: [
        { from: "partner", text: "Hello! How can I help you?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, cuối tuần này tôi đi vắng, bác có thể trông nhà giúp tôi không?", expect: "Hello, I will be away this weekend. Can you look after my house, please?", keywords: ["hello", "away", "weekend", "look after", "house"], hint: "Hello, I will be away...", tip: "Nói nhẹ nhàng với please ở cuối để lời nhờ nghe lịch sự.", chunks: ["look after my house"] },
        { from: "partner", text: "Of course. What should I do?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Làm ơn tưới cây ngoài sân mỗi sáng.", expect: "Please water the plants in the yard every morning.", keywords: ["please", "water", "plants", "yard", "morning"], hint: "Please water the plants...", tip: "Nhấn vào every morning để bác biết việc làm mỗi ngày.", chunks: ["water the plants"] },
        { from: "partner", text: "No problem. I will do that." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bác nhiều. Tôi sẽ về vào Chủ nhật.", expect: "Thank you so much. I will be back on Sunday.", keywords: ["thank you", "back", "Sunday"], hint: "Thank you so much...", tip: "Giọng xuống ở cuối để lời cảm ơn nghe chân thành.", chunks: ["Thank you so much"] }
      ] },
    { title: "Borrowing a Ladder from a Neighbour - Mượn thang của hàng xóm", setting: "Bóng đèn trong bếp bị hỏng. Bạn sang nhà bác hàng xóm mượn thang để sửa.", partner: "Bác hàng xóm", goal: "Mượn thang, nói rõ lý do, và hứa trả thang vào tối nay.", band: "Band 3.5",
      chunks: ["borrow a ladder", "fix a lamp", "in the kitchen", "this evening", "Thank you"],
      turns: [
        { from: "partner", text: "Hi! What do you need?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, tôi có thể mượn thang của bác không?", expect: "Hello, can I borrow your ladder, please?", keywords: ["hello", "borrow", "ladder", "please"], hint: "Hello, can I borrow...", tip: "Can I borrow... là mẫu hỏi mượn lịch sự nhất ở trình độ này.", chunks: ["borrow a ladder"] },
        { from: "partner", text: "Yes, of course. What is it for?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi cần sửa bóng đèn trong bếp.", expect: "I need to fix a lamp in the kitchen.", keywords: ["need", "fix", "lamp", "kitchen"], hint: "I need to fix...", tip: "Nhấn vào lamp và kitchen để bác hiểu rõ việc bạn cần làm.", chunks: ["fix a lamp"] },
        { from: "partner", text: "Here it is. Be careful on it." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bác. Tôi sẽ trả thang vào tối nay.", expect: "Thank you. I will return the ladder this evening.", keywords: ["thank you", "return", "ladder", "evening"], hint: "Thank you. I will return...", tip: "Hứa rõ thời gian trả đồ khiến người cho mượn yên tâm.", chunks: ["this evening"] }
      ] },
    { title: "Asking the Way to the Post Office in a New Town - Hỏi đường tới bưu điện ở thị trấn mới", setting: "Bạn mới tới một thị trấn lạ. Bạn hỏi một người đi đường về bưu điện.", partner: "Người đi đường", goal: "Hỏi đường tới bưu điện, hỏi giờ mở cửa, và cảm ơn.", band: "Band 3.5",
      chunks: ["Excuse me", "where is the post office", "What time does it open", "at eight", "Thank you very much"],
      turns: [
        { from: "partner", text: "Hello! Can I help you?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin lỗi, bưu điện ở đâu ạ?", expect: "Excuse me, where is the post office, please?", keywords: ["excuse me", "where", "post office", "please"], hint: "Excuse me, where is...", tip: "Mở đầu bằng Excuse me khi hỏi người lạ ngoài đường.", chunks: ["where is the post office"] },
        { from: "partner", text: "Go straight and turn left at the market. It is next to the bank." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn. Bưu điện mở cửa lúc mấy giờ?", expect: "Thank you. What time does the post office open?", keywords: ["thank you", "what time", "post office", "open"], hint: "Thank you. What time does...", tip: "Hỏi giờ mở cửa ngay sau khi biết đường đi là cách hỏi tự nhiên.", chunks: ["What time does it open"] },
        { from: "partner", text: "It opens at eight in the morning." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn rất nhiều. Tôi sẽ tới đó ngay bây giờ.", expect: "Thank you very much. I will go there now.", keywords: ["thank you", "go", "now"], hint: "Thank you very much...", tip: "Kết thúc bằng lời cảm ơn và ý định rõ ràng.", chunks: ["Thank you very much"] }
      ] },
    { title: "Inviting a Friend to a Birthday Lunch - Mời bạn dự bữa trưa sinh nhật", setting: "Chủ nhật này là sinh nhật bạn. Bạn mời bạn Lan tới ăn trưa ở nhà.", partner: "Bạn Lan", goal: "Mời bạn dự bữa trưa sinh nhật, nói giờ và địa điểm, và cảm ơn bạn.", band: "Band 3.5",
      chunks: ["my birthday", "come for lunch", "at eleven o'clock", "at my house", "just come"],
      turns: [
        { from: "partner", text: "Hi! How are you?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào Lan, Chủ nhật này là sinh nhật tôi, bạn tới ăn trưa cùng nhé?", expect: "Hi Lan, this Sunday is my birthday. Would you like to come for lunch?", keywords: ["Sunday", "birthday", "come", "lunch"], hint: "Hi Lan, this Sunday is...", tip: "Lời mời dùng Would you like to... nghe lịch sự và thân thiện.", chunks: ["come for lunch"] },
        { from: "partner", text: "I would love to! What time?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Lúc mười một giờ trưa ở nhà tôi.", expect: "At eleven o'clock at my house.", keywords: ["eleven", "house"], hint: "At eleven o'clock...", tip: "Nói giờ trước, địa điểm sau là thứ tự tự nhiên.", chunks: ["at eleven o'clock"] },
        { from: "partner", text: "Great! Can I bring anything?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Không cần đâu, chỉ cần bạn tới thôi. Cảm ơn bạn!", expect: "No, just come. Thank you!", keywords: ["just come", "thank you"], hint: "No, just come...", tip: "Câu ngắn, giọng vui vẻ khiến lời mời nghe ấm áp.", chunks: ["just come"] }
      ] },
    // ---------- BAND 4.0 — NHẬP VAI ----------
    { title: "Reporting a Leaking Tap to the Landlord - Báo vòi nước rò rỉ cho chủ nhà", setting: "Vòi nước trong bếp bị rò rỉ. Bạn gọi điện báo cho chủ nhà.", partner: "Chủ nhà", goal: "Báo vòi nước rò rỉ, nói rõ từ khi nào, và hẹn người tới sửa.", band: "Band 4.0",
      chunks: ["the tap is leaking", "in the kitchen", "started yesterday", "water runs all day", "in the morning"],
      turns: [
        { from: "partner", text: "Hello, what is the problem?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, vòi nước trong bếp bị rò rỉ.", expect: "Hello, the tap in the kitchen is leaking.", keywords: ["hello", "tap", "kitchen", "leaking"], hint: "Hello, the tap...", tip: "Nói rõ đồ vật và nơi chốn ngay câu đầu để chủ nhà hiểu ngay.", chunks: ["the tap is leaking"] },
        { from: "partner", text: "I am sorry. When did it start?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Nó bắt đầu từ hôm qua, và nước chảy cả ngày.", expect: "It started yesterday, and water runs all day.", keywords: ["started", "yesterday", "water", "all day"], hint: "It started yesterday...", tip: "Thêm chi tiết thời gian giúp chủ nhà đánh giá mức độ gấp.", chunks: ["started yesterday"] },
        { from: "partner", text: "I will send someone tomorrow morning." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn ông. Tôi sẽ ở nhà vào buổi sáng.", expect: "Thank you. I will be at home in the morning.", keywords: ["thank you", "home", "morning"], hint: "Thank you. I will be...", tip: "Xác nhận bạn ở nhà để người sửa tới làm việc được.", chunks: ["in the morning"] }
      ] },
    { title: "Changing a Bus Ticket Time - Đổi giờ vé xe buýt", setting: "Bạn có vé xe buýt lúc tám giờ sáng nhưng muốn đi lúc ba giờ chiều. Bạn tới quầy vé để đổi.", partner: "Nhân viên bán vé", goal: "Đổi vé sáng thành vé chiều, xác nhận vé mới, và cảm ơn.", band: "Band 4.0",
      chunks: ["change my ticket", "morning bus ticket", "three in the afternoon", "new ticket", "Thank you very much"],
      turns: [
        { from: "partner", text: "Hello, how can I help?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, tôi muốn đổi vé xe buýt sáng thành vé chiều.", expect: "Hello, I would like to change my morning bus ticket to an afternoon one.", keywords: ["hello", "change", "morning", "afternoon", "ticket"], hint: "Hello, I would like to change...", tip: "I would like to... là mẫu yêu cầu lịch sự hơn I want.", chunks: ["change my ticket"] },
        { from: "partner", text: "What time is your ticket now?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vé của tôi lúc tám giờ sáng, tôi muốn đổi sang ba giờ chiều.", expect: "My ticket is at eight in the morning. I would like three in the afternoon, please.", keywords: ["eight", "morning", "three", "afternoon"], hint: "My ticket is at eight...", tip: "Nói giờ cũ trước, giờ mới sau để nhân viên đối chiếu dễ dàng.", chunks: ["three in the afternoon"] },
        { from: "partner", text: "That is fine. Here is your new ticket." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Cảm ơn bạn rất nhiều.", expect: "Thank you very much.", keywords: ["thank you"], hint: "Thank you very much.", tip: "Câu cảm ơn ngắn, giọng vui vẻ là đủ để kết thúc giao dịch.", chunks: ["Thank you very much"] }
      ] },
    { title: "Joining a Weekend Football Team - Xin vào đội bóng cuối tuần", setting: "Bạn muốn tham gia đội bóng đá cuối tuần của khu phố. Bạn nói chuyện với đội trưởng.", partner: "Đội trưởng đội bóng", goal: "Xin vào đội, nói kinh nghiệm của mình, và hẹn buổi tập Chủ nhật.", band: "Band 4.0",
      chunks: ["join your team", "weekend football team", "played at school", "not very good", "on Sunday morning"],
      turns: [
        { from: "partner", text: "Hi! Do you want to join our team?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn, tôi muốn tham gia đội bóng cuối tuần của bạn.", expect: "Hi, I would like to join your weekend football team.", keywords: ["join", "weekend", "football", "team"], hint: "Hi, I would like to join...", tip: "Nói rõ đội nào ngay câu đầu để đội trưởng hiểu bạn muốn gì.", chunks: ["join your team"] },
        { from: "partner", text: "Great! Have you played before?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi đã chơi ở trường, nhưng không giỏi lắm.", expect: "I played at school, but I am not very good.", keywords: ["played", "school", "not very good"], hint: "I played at school...", tip: "Nói thật về trình độ kèm thái độ khiêm tốn khiến đội dễ nhận bạn.", chunks: ["not very good"] },
        { from: "partner", text: "No problem. We practise on Sunday morning." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tuyệt vời. Tôi sẽ tới vào sáng Chủ nhật. Cảm ơn bạn!", expect: "Great! I will come on Sunday morning. Thank you!", keywords: ["come", "Sunday morning", "thank you"], hint: "Great! I will come...", tip: "Xác nhận thời gian cụ thể là cách chốt hẹn rõ ràng nhất.", chunks: ["on Sunday morning"] }
      ] },
    { title: "Apologising for a Late Homework - Xin lỗi vì nộp bài muộn", setting: "Bạn nộp bài muộn vì hôm qua bị ốm. Bạn xin lỗi cô giáo và hứa nộp vào ngày mai.", partner: "Cô giáo", goal: "Xin lỗi vì nộp bài muộn, giải thích lý do, và hứa nộp vào ngày mai.", band: "Band 4.0",
      chunks: ["I am sorry", "late homework", "I was ill", "could not finish", "tomorrow"],
      turns: [
        { from: "partner", text: "Hello, where is your homework?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Thưa cô, em xin lỗi vì nộp bài muộn.", expect: "Excuse me, teacher. I am sorry for my late homework.", keywords: ["sorry", "late", "homework"], hint: "Excuse me, teacher...", tip: "Xin lỗi trước, giải thích sau — thứ tự này khiến lời xin lỗi nghe chân thành.", chunks: ["I am sorry"] },
        { from: "partner", text: "Why is it late?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Hôm qua em bị ốm nên không làm xong.", expect: "I was ill yesterday, so I could not finish it.", keywords: ["ill", "yesterday", "could not finish"], hint: "I was ill yesterday...", tip: "Lý do ngắn gọn và thật, không kể dài dòng.", chunks: ["I was ill"] },
        { from: "partner", text: "I see. When will you finish it?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Em sẽ nộp vào ngày mai, thưa cô. Cảm ơn cô!", expect: "I will hand it in tomorrow, teacher. Thank you!", keywords: ["hand it in", "tomorrow", "thank you"], hint: "I will hand it in...", tip: "Hứa thời gian cụ thể thay vì nói chung chung là sẽ nộp sau.", chunks: ["tomorrow"] }
      ] },
    // ---------- BAND 4.5 — NHẬP VAI ----------
    { title: "Discussing a Group Project Delay - Thảo luận về bài nhóm bị chậm", setting: "Phần bài nhóm của bạn bị chậm vì tuần trước bạn ốm. Bạn bàn với bạn cùng nhóm cách xử lý.", partner: "Bạn cùng nhóm", goal: "Giải thích phần bài bị chậm, đề xuất cách làm tiếp, và chốt hạn hoàn thành.", band: "Band 4.5",
      chunks: ["my part is late", "I was ill", "finish by Wednesday", "help me check it", "by Friday"],
      turns: [
        { from: "partner", text: "Hi, how is our project going?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn, phần của tôi bị chậm vì tôi ốm tuần trước.", expect: "Hi, my part is late because I was ill last week.", keywords: ["part", "late", "ill", "last week"], hint: "Hi, my part is late...", tip: "Nói thẳng vấn đề và lý do ngay đầu để nhóm cùng tìm cách.", chunks: ["my part is late"] },
        { from: "partner", text: "What can we do now?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi sẽ làm xong phần của tôi vào thứ Tư, bạn có thể giúp tôi kiểm tra không?", expect: "I will finish my part by Wednesday. Can you help me check it?", keywords: ["finish", "Wednesday", "help", "check"], hint: "I will finish my part...", tip: "Đề xuất kèm thời hạn và lời nhờ giúp đỡ cụ thể.", chunks: ["finish by Wednesday"] },
        { from: "partner", text: "Of course. When do we finish everything?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng ta sẽ hoàn thành mọi thứ vào thứ Sáu. Cảm ơn bạn!", expect: "We will finish everything by Friday. Thank you!", keywords: ["finish", "everything", "Friday", "thank you"], hint: "We will finish everything...", tip: "Chốt hạn chung cho cả nhóm, không chỉ phần của mình.", chunks: ["by Friday"] }
      ] },
    { title: "Returning a Book and Paying a Small Fine - Trả sách và nộp phạt nhỏ", setting: "Bạn trả một cuốn sách quá hạn ở thư viện. Bạn hỏi tiền phạt và nộp phạt.", partner: "Thủ thư", goal: "Trả sách quá hạn, nộp tiền phạt, và cảm ơn thủ thư.", band: "Band 4.5",
      chunks: ["return this book", "it is overdue", "ten thousand dong", "I am sorry", "next week"],
      turns: [
        { from: "partner", text: "Hello, can I help you?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, tôi muốn trả cuốn sách này, nó đã quá hạn.", expect: "Hello, I would like to return this book. It is overdue.", keywords: ["return", "book", "overdue"], hint: "Hello, I would like to return...", tip: "Nói rõ sách quá hạn ngay đầu để thủ thư tính phạt nhanh.", chunks: ["it is overdue"] },
        { from: "partner", text: "The fine is ten thousand dong." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Đây là mười nghìn đồng. Tôi xin lỗi vì trả muộn.", expect: "Here is ten thousand dong. I am sorry for returning it late.", keywords: ["ten thousand", "sorry", "late"], hint: "Here is ten thousand dong...", tip: "Nộp tiền kèm lời xin lỗi ngắn gọn là đủ.", chunks: ["ten thousand dong"] },
        { from: "partner", text: "Thank you. Would you like to borrow another book?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Không, cảm ơn. Tôi sẽ quay lại tuần tới.", expect: "No, thank you. I will come back next week.", keywords: ["thank you", "come back", "next week"], hint: "No, thank you...", tip: "Từ chối lịch sự kèm hẹn quay lại giữ quan hệ tốt với thư viện.", chunks: ["next week"] }
      ] },
    { title: "Asking about a Part-Time Job at a Bookshop - Hỏi về việc làm thêm ở hiệu sách", setting: "Bạn tới một hiệu sách để hỏi về vị trí làm thêm cuối tuần.", partner: "Quản lý hiệu sách", goal: "Hỏi vị trí làm thêm, nói thời gian rảnh, và hẹn nộp đơn.", band: "Band 4.5",
      chunks: ["part-time vacancy", "on Saturday and Sunday mornings", "twenty-five thousand dong", "That sounds good", "apply tomorrow"],
      turns: [
        { from: "partner", text: "Hello, welcome to our bookshop." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Xin chào, hiệu sách còn vị trí làm thêm không ạ?", expect: "Hello, do you have a part-time vacancy at the bookshop?", keywords: ["part-time", "vacancy", "bookshop"], hint: "Hello, do you have...", tip: "Hỏi thẳng có vị trí trống không là cách hỏi việc nhanh nhất.", chunks: ["part-time vacancy"] },
        { from: "partner", text: "Yes, we need help on weekends. When can you work?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Tôi có thể làm vào thứ Bảy và Chủ nhật buổi sáng.", expect: "I can work on Saturday and Sunday mornings.", keywords: ["Saturday", "Sunday", "mornings"], hint: "I can work on...", tip: "Nói rõ ngày và buổi để quản lý xếp lịch ngay.", chunks: ["on Saturday and Sunday mornings"] },
        { from: "partner", text: "Good. The pay is twenty-five thousand dong an hour." },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Nghe tốt đấy ạ. Cảm ơn ông, tôi sẽ nộp đơn vào ngày mai.", expect: "That sounds good. Thank you. I will apply tomorrow.", keywords: ["sounds good", "thank you", "apply", "tomorrow"], hint: "That sounds good...", tip: "Tỏ ý hài lòng rồi hẹn nộp đơn cụ thể.", chunks: ["apply tomorrow"] }
      ] },
    { title: "Suggesting a Greener Office Habit - Đề xuất thói quen xanh ở văn phòng", setting: "Bạn đề xuất với đồng nghiệp dùng cốc riêng thay vì cốc nhựa ở văn phòng.", partner: "Đồng nghiệp", goal: "Đề xuất dùng cốc riêng, giải thích lợi ích, và chốt thời gian bắt đầu.", band: "Band 4.5",
      chunks: ["our own cups", "instead of plastic cups", "reduces plastic waste", "saves money", "start on Monday"],
      turns: [
        { from: "partner", text: "Hi, do you have an idea for our office?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chào bạn, tôi nghĩ chúng ta nên dùng cốc riêng thay vì cốc nhựa.", expect: "Hi, I think we should use our own cups instead of plastic cups.", keywords: ["should", "own cups", "instead", "plastic"], hint: "Hi, I think we should...", tip: "I think we should... là mẫu đề xuất nhẹ nhàng, không áp đặt.", chunks: ["our own cups"] },
        { from: "partner", text: "Why is that better?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Vì nó giảm rác nhựa và tiết kiệm tiền mỗi tháng.", expect: "Because it reduces plastic waste and saves money every month.", keywords: ["reduces", "plastic waste", "saves money"], hint: "Because it reduces...", tip: "Đưa hai lợi ích: một cho môi trường, một cho túi tiền.", chunks: ["reduces plastic waste"] },
        { from: "partner", text: "Good idea. When do we start?" },
        { from: "learner", prompt: "Lượt của bạn - hãy nói bằng tiếng Anh ý này: Chúng ta có thể bắt đầu từ thứ Hai. Cảm ơn bạn đã lắng nghe!", expect: "We can start on Monday. Thank you for listening!", keywords: ["start", "Monday", "thank you", "listening"], hint: "We can start on...", tip: "Chốt thời gian bắt đầu cụ thể để ý tưởng thành hành động.", chunks: ["start on Monday"] }
      ] }
  ]);
})();
(function () {
  if (typeof CONTENT === "undefined") return;
  CONTENT.writing.push.apply(CONTENT.writing, [
    // ---------- BAND 3.5 — VIẾT ----------
    { wtype: "Thư mời", type: "Task 1", band: "Band 3.5", title: "Thư mời bạn về quê chơi",
      prompt: "Write a letter to your friend Mai. Invite her to visit your village this Sunday, tell her what you will do together, and ask her to reply soon.",
      dataDesc: "Tình huống: bạn mời bạn Mai về quê chơi vào Chủ nhật. Dàn ý: mở thư hỏi thăm và nêu lời mời; thân thư kể kế hoạch đi chợ, thả diều và ăn trưa cùng gia đình; kết thư mong bạn nhận lời và nhờ trả lời sớm.",
      model: "Dear Mai,\n\nHow are you? I hope you are well. I am writing to invite you to visit my village this Sunday.\n\nIn the morning, we can walk to the market and buy fresh fruit. In the afternoon, we can fly kites on the open field with my little brother. At noon, my grandma will cook rice and fried fish for us. It will be a happy day.\n\nPlease tell me before Saturday if you can come. I really hope you say yes.\n\nBest wishes,\nHoa",
      analysis: "Cấu trúc thư rõ ràng: mở thư hỏi thăm và nêu lời mời; thân thư kể kế hoạch theo thời gian trong ngày (morning, afternoon, noon); kết thư nhờ trả lời sớm. Điểm ngôn ngữ đáng học: (1) mẫu mời I am writing to invite you to...; (2) will cho kế hoạch tương lai; (3) Please tell me before Saturday để hẹn thời gian trả lời.",
      phrases: [{ en: "I am writing to invite you to visit my village.", vi: "Tôi viết thư để mời bạn về thăm làng tôi." }, { en: "In the morning, we can walk to the market.", vi: "Buổi sáng, chúng ta có thể đi bộ ra chợ." }, { en: "My grandma will cook rice and fried fish for us.", vi: "Bà tôi sẽ nấu cơm và cá rán cho chúng ta." }, { en: "Please tell me before Saturday if you can come.", vi: "Hãy cho tôi biết trước thứ Bảy nếu bạn có thể tới." }, { en: "I really hope you say yes.", vi: "Tôi thật sự mong bạn đồng ý." }] },
    { wtype: "Đoạn văn ý kiến", type: "Task 2", band: "Band 3.5", title: "Vì sao nên giúp đỡ hàng xóm",
      prompt: "Write a short paragraph (5-7 sentences). Give your opinion: why should we help our neighbours?",
      dataDesc: "Tình huống: đoạn văn ý kiến ngắn cho người mới học viết. Dàn ý: mở đoạn nêu ý kiến (nên giúp hàng xóm); thân đoạn nêu hai lý do (sống gần nhau, giúp nhau lúc khó khăn) và một ví dụ (bà Lan giúp sửa xe); kết đoạn khẳng định lại ý kiến.",
      model: "In my opinion, we should help our neighbours. First, neighbours live close to us, so they can help us quickly when we have a problem. Second, helping others makes our street friendly and happy. For example, my neighbour Mrs Lan helped me when my bicycle broke, and her son mended it for free. When we help each other, we feel safe and cared for. So, helping neighbours is good for everyone.",
      analysis: "Cấu trúc mở - thân - kết rõ ràng: mở đoạn nêu ý kiến bằng In my opinion; thân đoạn nêu lý do bằng First, Second và ví dụ bằng For example; kết đoạn khẳng định lại bằng So. Điểm ngôn ngữ đáng học: (1) từ nối thứ tự First, Second; (2) mẫu câu lý do so they can...; (3) ví dụ cụ thể từ đời sống thật.",
      phrases: [{ en: "In my opinion, we should help our neighbours.", vi: "Theo ý kiến của tôi, chúng ta nên giúp đỡ hàng xóm." }, { en: "Neighbours live close to us.", vi: "Hàng xóm sống gần chúng ta." }, { en: "Helping others makes our street friendly.", vi: "Giúp đỡ người khác khiến phố của chúng ta thân thiện." }, { en: "For example, my neighbour helped me.", vi: "Ví dụ, hàng xóm của tôi đã giúp tôi." }, { en: "Helping neighbours is good for everyone.", vi: "Giúp đỡ hàng xóm tốt cho mọi người." }] },
    { wtype: "Mô tả bảng số liệu", type: "Task 1", band: "Band 3.5", title: "Bảng: học sinh tham gia câu lạc bộ",
      prompt: "The table shows the number of students in four school clubs: Football 25, Reading 18, Music 12, Art 10. Write a short paragraph to describe the table.",
      dataDesc: "Số liệu: câu lạc bộ bóng đá 25 học sinh, đọc sách 18, âm nhạc 12, mỹ thuật 10. Dàn ý: mở bài nêu chung bảng nói về gì; thân bài nêu cao nhất (bóng đá), tiếp theo (đọc sách), thấp nhất (mỹ thuật); kết bài nêu nhận xét chung (học sinh thích thể thao nhất).",
      model: "The table shows the number of students in four school clubs. Football has the most students, with 25 students. Reading comes second, with 18 students. Music has 12 students, and Art has the fewest students, with only 10 students. In general, more students like sport than art or music.",
      analysis: "Cấu trúc mô tả bảng đơn giản: mở bài nêu chung bảng nói về gì; thân bài đi từ cao xuống thấp; kết bài nêu nhận xét chung. Điểm ngôn ngữ đáng học: (1) the most và the fewest cho cao nhất và thấp nhất; (2) comes second cho vị trí thứ hai; (3) with + số để nêu số liệu.",
      phrases: [{ en: "The table shows the number of students.", vi: "Bảng cho thấy số học sinh." }, { en: "Football has the most students.", vi: "Bóng đá có nhiều học sinh nhất." }, { en: "Reading comes second.", vi: "Đọc sách đứng thứ hai." }, { en: "Art has the fewest students.", vi: "Mỹ thuật có ít học sinh nhất." }, { en: "In general, more students like sport.", vi: "Nhìn chung, nhiều học sinh thích thể thao hơn." }] },
    // ---------- BAND 4.0 — VIẾT ----------
    { wtype: "Thư phàn nàn", type: "Task 1", band: "Band 4.0", title: "Thư phàn nàn về phòng trọ ồn ào",
      prompt: "Write a letter to your landlord. Your room is noisy at night because of loud music next door. Describe the problem, explain how it affects you, and ask the landlord to help.",
      dataDesc: "Tình huống: phòng trọ ồn ào về đêm do nhạc to từ phòng bên. Dàn ý: mở thư nêu lý do viết thư; thân thư tả vấn đề (nhạc to sau 11 giờ đêm, ba đêm mỗi tuần) và ảnh hưởng (không ngủ được, học kém); kết thư đề nghị chủ nhà nhắc nhở và cảm ơn.",
      model: "Dear Mr Hung,\n\nI am writing about a problem with noise in my room. Every week, on three nights, loud music comes from the room next door after eleven o'clock at night.\n\nBecause of the noise, I cannot sleep well, and I feel tired in class the next day. I have asked my neighbour to turn the music down, but nothing has changed.\n\nCould you please talk to my neighbour about this problem? I would be very happy if the house is quiet after eleven o'clock. Thank you for your help.\n\nYours sincerely,\nTuan",
      analysis: "Cấu trúc thư phàn nàn rõ ràng: mở thư nêu vấn đề; thân thư tả chi tiết và ảnh hưởng; kết thư đề nghị giúp đỡ bằng Could you please... Điểm ngôn ngữ đáng học: (1) I am writing about a problem with... để mở thư phàn nàn; (2) Because of... để nêu ảnh hưởng; (3) I have asked... but nothing has changed để cho thấy đã tự xử lý trước.",
      phrases: [{ en: "I am writing about a problem with noise.", vi: "Tôi viết thư về vấn đề tiếng ồn." }, { en: "Loud music comes from the room next door.", vi: "Nhạc to vọng từ phòng bên cạnh." }, { en: "Because of the noise, I cannot sleep well.", vi: "Vì tiếng ồn, tôi không ngủ ngon được." }, { en: "Could you please talk to my neighbour?", vi: "Ông có thể nói chuyện với hàng xóm của tôi được không?" }, { en: "Thank you for your help.", vi: "Cảm ơn ông đã giúp đỡ." }] },
    { wtype: "Đoạn văn ý kiến", type: "Task 2", band: "Band 4.0", title: "Học sinh có nên làm thêm cuối tuần?",
      prompt: "Write a short paragraph (6-8 sentences). Give your opinion: should students do part-time jobs at weekends? Give reasons and an example.",
      dataDesc: "Tình huống: đoạn văn ý kiến về việc làm thêm cuối tuần. Dàn ý: mở đoạn nêu ý kiến (nên, nếu không ảnh hưởng học tập); thân đoạn nêu lợi ích (hiểu giá trị tiền, quản lý thời gian) và mặt hạn chế (mệt nếu làm quá nhiều) cùng ví dụ (bạn làm ở thư viện); kết đoạn khẳng định lại với điều kiện.",
      model: "In my opinion, students should do part-time jobs at weekends, but only if the job does not hurt their study. First, a small job teaches students the value of money, because they earn it themselves. Second, it teaches them to plan their time well. For example, my friend works at the library on Sunday mornings, and she still finishes her homework on time. However, if students work too much, they feel tired and cannot study well. So, weekend jobs are good when students work only a few hours and keep study first.",
      analysis: "Cấu trúc đoạn văn ý kiến có hai mặt: mở đoạn nêu ý kiến kèm điều kiện; thân đoạn nêu lợi ích bằng First, Second và ví dụ bằng For example, rồi nêu mặt hạn chế bằng However; kết đoạn khẳng định lại bằng So. Điểm ngôn ngữ đáng học: (1) only if để nêu điều kiện; (2) However để chuyển sang mặt hạn chế; (3) keep study first để nêu ưu tiên.",
      phrases: [{ en: "Only if the job does not hurt their study.", vi: "Chỉ khi công việc không ảnh hưởng tới học tập." }, { en: "A small job teaches students the value of money.", vi: "Một công việc nhỏ dạy học sinh giá trị của tiền bạc." }, { en: "It teaches them to plan their time well.", vi: "Nó dạy các em sắp xếp thời gian tốt." }, { en: "However, if students work too much, they feel tired.", vi: "Tuy nhiên, nếu học sinh làm việc quá nhiều, các em sẽ mệt." }, { en: "Keep study first.", vi: "Đặt học tập lên trước." }] },
    { wtype: "Mô tả biểu đồ cột", type: "Task 1", band: "Band 4.0", title: "Biểu đồ cột: giờ đọc sách mỗi tuần",
      prompt: "The bar chart shows how many hours four classes read each week: Class A 5 hours, Class B 7 hours, Class C 4 hours, Class D 9 hours. Write a short paragraph to describe the chart.",
      dataDesc: "Số liệu: lớp A 5 giờ, lớp B 7 giờ, lớp C 4 giờ, lớp D 9 giờ mỗi tuần. Dàn ý: mở bài nêu chung biểu đồ nói về gì; thân bài nêu cao nhất (lớp D), thấp nhất (lớp C), và các lớp ở giữa; kết bài nêu nhận xét chung (lớp D đọc gần gấp đôi lớp C).",
      model: "The bar chart shows how many hours four classes read each week. Class D reads the most, with 9 hours a week. Class B comes second, with 7 hours. Class A reads 5 hours, and Class C reads the least, with only 4 hours. In general, Class D reads more than twice as much as Class C, which shows a big difference between classes.",
      analysis: "Cấu trúc mô tả biểu đồ cột: mở bài nêu chung; thân bài đi từ cao xuống thấp; kết bài nêu nhận xét so sánh. Điểm ngôn ngữ đáng học: (1) reads the most và reads the least cho cao nhất và thấp nhất; (2) comes second cho vị trí thứ hai; (3) more than twice as much as để so sánh gấp đôi.",
      phrases: [{ en: "The bar chart shows how many hours four classes read.", vi: "Biểu đồ cột cho thấy bốn lớp đọc bao nhiêu giờ." }, { en: "Class D reads the most.", vi: "Lớp D đọc nhiều nhất." }, { en: "Class B comes second.", vi: "Lớp B đứng thứ hai." }, { en: "Class C reads the least.", vi: "Lớp C đọc ít nhất." }, { en: "More than twice as much as.", vi: "Nhiều hơn gấp đôi." }] },
    // ---------- BAND 4.5 — VIẾT ----------
    { wtype: "Bài ý kiến ngắn", type: "Task 2", band: "Band 4.5", title: "Lợi ích và hạn chế của mua sắm trực tuyến",
      prompt: "Write a short essay (about 120 words). Discuss the advantages and disadvantages of online shopping. Give your opinion in the conclusion.",
      dataDesc: "Tình huống: bài ý kiến ngắn về mua sắm trực tuyến. Dàn ý: mở bài nêu chủ đề (mua sắm trực tuyến ngày càng phổ biến); thân bài đoạn 1 nêu lợi ích (tiện lợi, nhiều lựa chọn, giá rẻ hơn), đoạn 2 nêu hạn chế (không thử đồ, chờ giao hàng, dễ mua quá nhiều); kết bài nêu ý kiến (tốt nếu mua có kế hoạch).",
      model: "Online shopping is more and more popular in our country. It has both advantages and disadvantages.\n\nOn the one hand, online shopping is convenient. People can buy goods at home at any time, and they can choose from many shops. Prices are often lower than in small shops, and buyers can read reviews before they pay.\n\nOn the other hand, buyers cannot try clothes or touch goods before they buy. They must wait for delivery, and sometimes goods arrive late or broken. It is also easy to buy too much, because buying online feels quick and simple.\n\nIn my opinion, online shopping is good if people buy with a plan. They should compare prices, read reviews, and buy only what they need.",
      analysis: "Cấu trúc bài ý kiến hai mặt: mở bài nêu chủ đề; thân bài đoạn lợi ích mở bằng On the one hand, đoạn hạn chế mở bằng On the other hand; kết bài nêu ý kiến bằng In my opinion. Điểm ngôn ngữ đáng học: (1) cặp từ nối On the one hand / On the other hand; (2) mẫu câu lợi ích với can; (3) kết bài kèm lời khuyên cụ thể.",
      phrases: [{ en: "Online shopping is more and more popular.", vi: "Mua sắm trực tuyến ngày càng phổ biến." }, { en: "On the one hand, online shopping is convenient.", vi: "Một mặt, mua sắm trực tuyến tiện lợi." }, { en: "On the other hand, buyers cannot try clothes.", vi: "Mặt khác, người mua không thể thử quần áo." }, { en: "It is easy to buy too much.", vi: "Rất dễ mua quá nhiều." }, { en: "Buy only what they need.", vi: "Chỉ mua những gì họ cần." }] },
    { wtype: "Thư cảm ơn", type: "Task 1", band: "Band 4.5", title: "Thư cảm ơn sau buổi phỏng vấn việc làm thêm",
      prompt: "Write a letter to the manager of a bookshop. You had an interview for a part-time job yesterday. Thank the manager, say why you want the job, and say you hope to hear from them soon.",
      dataDesc: "Tình huống: thư cảm ơn sau phỏng vấn ở hiệu sách. Dàn ý: mở thư cảm ơn vì buổi phỏng vấn; thân thư nhắc lại mong muốn (yêu sách, rảnh cuối tuần buổi sáng) và những gì học được từ buổi phỏng vấn; kết thư mong nhận tin sớm và cảm ơn lần nữa.",
      model: "Dear Mrs Thu,\n\nThank you very much for the interview yesterday. I enjoyed talking with you about the part-time job at your bookshop.\n\nI want this job because I love books, and I can work on Saturday and Sunday mornings. During the interview, I learned that the job needs careful and polite staff, and I believe I can do it well.\n\nI hope to hear from you soon. Thank you again for your time.\n\nYours sincerely,\nMinh",
      analysis: "Cấu trúc thư cảm ơn sau phỏng vấn: mở thư cảm ơn và nhắc lại buổi phỏng vấn; thân thư nêu lý do muốn việc và điều học được; kết thư mong nhận tin sớm. Điểm ngôn ngữ đáng học: (1) Thank you for the interview để mở thư; (2) I believe I can do it well để thể hiện tự tin nhẹ nhàng; (3) I hope to hear from you soon để kết thư.",
      phrases: [{ en: "Thank you very much for the interview yesterday.", vi: "Cảm ơn bà rất nhiều vì buổi phỏng vấn hôm qua." }, { en: "I enjoyed talking with you about the job.", vi: "Tôi rất vui khi nói chuyện với bà về công việc." }, { en: "I want this job because I love books.", vi: "Tôi muốn công việc này vì tôi yêu sách." }, { en: "I believe I can do it well.", vi: "Tôi tin mình có thể làm tốt." }, { en: "I hope to hear from you soon.", vi: "Tôi mong sớm nhận tin từ bà." }] },
    { wtype: "Bài ý kiến ngắn", type: "Task 2", band: "Band 4.5", title: "Thành phố nên có thêm công viên không?",
      prompt: "Write a short essay (about 120 words). Give your opinion: should cities have more parks? Give reasons and examples.",
      dataDesc: "Tình huống: bài ý kiến ngắn về công viên trong thành phố. Dàn ý: mở bài nêu ý kiến (nên có thêm công viên); thân bài nêu ba lý do (chỗ tập thể dục, không khí sạch hơn, nơi gặp gỡ cộng đồng) và ví dụ (công viên gần nhà, người già tập dưỡng sinh, trẻ con chơi); kết bài khẳng định lại và kêu gọi hành động nhỏ.",
      model: "In my opinion, cities should have more parks. Parks are good for health, for air, and for community life.\n\nFirst, parks give people a place to exercise. In the morning, old people practise gentle exercise there, and children play after school. Second, trees in parks clean the air and make hot streets cooler. Third, parks are places where neighbours meet, talk, and help each other.\n\nSome people say land for parks costs a lot of money. However, a healthy and happy community is worth the cost, because people who exercise and meet friends feel better and work better.\n\nSo, cities should build more small parks, even on small empty land. A small park near every home can change city life for the better.",
      analysis: "Cấu trúc bài ý kiến có phản biện: mở bài nêu ý kiến và ba lý do; thân bài triển khai ba lý do bằng First, Second, Third kèm ví dụ; đoạn phản biện mở bằng Some people say... rồi bác lại bằng However; kết bài khẳng định lại bằng So. Điểm ngôn ngữ đáng học: (1) liệt kê lý do bằng First, Second, Third; (2) mẫu phản biện Some people say... However...; (3) kết bài kèm đề xuất cụ thể.",
      phrases: [{ en: "Cities should have more parks.", vi: "Thành phố nên có thêm công viên." }, { en: "Parks give people a place to exercise.", vi: "Công viên cho mọi người chỗ tập thể dục." }, { en: "Trees in parks clean the air.", vi: "Cây trong công viên làm sạch không khí." }, { en: "Some people say land for parks costs a lot.", vi: "Một số người nói đất làm công viên tốn nhiều tiền." }, { en: "A small park near every home.", vi: "Một công viên nhỏ gần mỗi nhà." }] }
  ]);
  CONTENT.writingDrills.push.apply(CONTENT.writingDrills, [
    // ---------- LUYỆN VIẾT ----------
    { band: "Band 3.5", kind: "paraphrase", title: "Viết lại câu bằng từ helpful thay cho kind",
      prompt: "Viết lại câu bằng từ helpful thay cho kind, giữ nguyên nghĩa. / Rewrite the sentence with helpful instead of kind.",
      given: "Mrs Lan is a kind neighbour.", model: "Mrs Lan is a helpful neighbour.",
      note: "Thay tính từ đồng nghĩa mà giữ nguyên cấu trúc câu: chủ ngữ + be + tính từ + danh từ." },
    { band: "Band 3.5", kind: "combine", title: "Nối câu bằng but: thích bún nhưng không ăn cay được",
      prompt: "Nối hai câu thành một câu bằng but. / Combine the sentences with but.",
      given: "I like noodles. / I cannot eat spicy food.", model: "I like noodles, but I cannot eat spicy food.",
      note: "But nối hai ý đối lập, và nhớ dấu phẩy trước but." },
    { band: "Band 3.5", kind: "order", title: "Sắp xếp thành câu miêu tả người",
      prompt: "Sắp xếp các từ thành câu đúng. / Put the words in the correct order.",
      given: "is / Lan / kind / and / funny", model: "Lan is kind and funny.",
      note: "Thứ tự câu kể: chủ ngữ + be + tính từ, hai tính từ nối bằng and." },
    { band: "Band 4.0", kind: "combine", title: "Nối câu bằng when: đang nấu cơm thì mất điện",
      prompt: "Nối hai câu thành một câu bằng when. / Combine the sentences with when.",
      given: "We were cooking rice. / The electricity went out.", model: "We were cooking rice when the electricity went out.",
      note: "When nối việc đang diễn ra (quá khứ tiếp diễn) với việc cắt ngang (quá khứ đơn)." },
    { band: "Band 4.0", kind: "paraphrase", title: "Viết lại câu bằng bị động: người ta trồng rau ở vườn trường",
      prompt: "Viết lại câu bằng dạng bị động. / Rewrite the sentence in the passive.",
      given: "People grow vegetables in the school garden.", model: "Vegetables are grown in the school garden.",
      note: "Bị động: tân ngữ lên làm chủ ngữ, rồi be + V3; người thực hiện không quan trọng thì bỏ đi." },
    { band: "Band 4.0", kind: "combine", title: "Nối câu bằng who: cô gái làm ở hiệu sách bán sách",
      prompt: "Nối hai câu thành một câu bằng who. / Combine the sentences with who.",
      given: "The girl works at the bookshop. / She sells books.", model: "The girl who works at the bookshop sells books.",
      note: "Who thay cho she, mệnh đề quan hệ đứng ngay sau danh từ mà nó bổ nghĩa." },
    { band: "Band 4.5", kind: "paraphrase", title: "Viết lại câu ghép bằng từ đồng nghĩa: reduce thành cut down on",
      prompt: "Viết lại câu bằng cụm từ cut down on thay cho reduce. / Rewrite the sentence with cut down on instead of reduce.",
      given: "We should reduce plastic bags.", model: "We should cut down on plastic bags.",
      note: "Cut down on nghĩa là giảm bớt, đi với danh từ; giữ nguyên should ở đầu." },
    { band: "Band 4.5", kind: "combine", title: "Nối câu bằng although: bận vẫn tập thể dục",
      prompt: "Nối hai câu thành một câu bằng although đứng đầu câu. / Combine the sentences with although at the start.",
      given: "Lan is busy. / She exercises every morning.", model: "Although Lan is busy, she exercises every morning.",
      note: "Although đứng đầu câu, nhớ dấu phẩy sau mệnh đề although." },
    { band: "Band 4.5", kind: "order", title: "Sắp xếp câu phức có because: trời mưa nên ở nhà",
      prompt: "Sắp xếp các từ thành câu đúng. / Put the words in the correct order.",
      given: "home / because / it / we / rained / stayed", model: "We stayed home because it rained.",
      note: "Thứ tự: mệnh đề chính trước (We stayed home), rồi because + mệnh đề lý do." }
  ]);
  CONTENT.typing.push.apply(CONTENT.typing, [
    // ---------- GÕ CÂU ----------
    { level: "Band 3.5", title: "Miêu tả người quen", sentences: [
      "Mrs Lan is a kind neighbour.",
      "She has a warm smile for everyone.",
      "My friend Mai is funny and helpful.",
      "Grandpa has grey hair and a soft voice.",
      "The little boy waves hello every morning.",
      "Our neighbours greet guests at the gate.",
      "She wears glasses when she reads a book.",
      "His happy laugh fills the small yard.",
      "The tall man helps us carry heavy boxes.",
      "Children chat with old friends under the tree."
    ] },
    { level: "Band 3.5", title: "Kể việc hôm qua", sentences: [
      "Yesterday I went to the market with my mother.",
      "We bought fresh herbs and green papaya.",
      "My brother mended my bicycle in ten minutes.",
      "Grandma cooked rice and fried fish for lunch.",
      "After lunch we flew a red fish kite.",
      "The kite flew high into the blue sky.",
      "In the evening we ate together on the field.",
      "I thanked Mrs Lan many times for her help.",
      "The children watered the flowers every day.",
      "Last Sunday our family visited a flower garden."
    ] },
    { level: "Band 3.5", title: "Chỉ đường quanh làng", sentences: [
      "Go straight and turn left at the market.",
      "The post office is next to the bank.",
      "Walk along the river to the small temple.",
      "Turn right at the crossroads and go past my house.",
      "The school is behind the market.",
      "Walk across the small bridge to the other side.",
      "Go through the gate and turn left.",
      "The pond is near the bamboo fence.",
      "Walk along the quiet lane to grandma's house.",
      "The bus stop is two hundred metres away."
    ] },
    { level: "Band 3.5", title: "Cảm ơn và xin lỗi lịch sự", sentences: [
      "Thank you so much for your help.",
      "Excuse me, can you help me, please?",
      "I am sorry for my late homework.",
      "Please tell me before Saturday if you can come.",
      "Thank you for your kind words.",
      "I am sorry, I cannot come this Sunday.",
      "Please water the plants every morning.",
      "Thank you very much for the lovely gift.",
      "Excuse me, where is the post office, please?",
      "I really hope you say yes."
    ] },
    { level: "Band 4.0", title: "Câu điều kiện và lời khuyên", sentences: [
      "If it rains, we will stay at home.",
      "If you practise every day, you will speak better.",
      "You should drink water when you feel thirsty.",
      "If Lan studies hard, she will pass the exam.",
      "You should turn off the tap to save water.",
      "If we leave early, we will catch the bus.",
      "You should read the contract before you sign it.",
      "If the soup is too hot, wait a little longer.",
      "You should keep your room tidy every day.",
      "If you feel tired, you should rest and sleep early."
    ] },
    { level: "Band 4.0", title: "Thuê phòng và sửa đồ", sentences: [
      "The rent is two million dong a month.",
      "Please read the contract before you sign it.",
      "The tap in the kitchen is leaking.",
      "The landlord will repair the door this week.",
      "Keep the receipt after you pay the rent.",
      "My roommate cooks dinner on Sundays.",
      "Take the elevator to the fifth floor.",
      "Always lock the door when you go out.",
      "The room is small but clean and quiet.",
      "Ask the landlord before you paint the room."
    ] },
    { level: "Band 4.0", title: "Đi xe buýt và đổi vé", sentences: [
      "We boarded route thirty-two at seven in the morning.",
      "Please swipe your card when you get on the bus.",
      "The bus fare is seven thousand dong.",
      "Transfer to route twelve at the crossroads.",
      "I would like to change my morning ticket to an afternoon one.",
      "My ticket is at eight in the morning.",
      "Wait under the shelter when it rains.",
      "Join the queue and wait for your turn.",
      "The driver announces the next stop clearly.",
      "Please alight here for the museum."
    ] },
    { level: "Band 4.0", title: "Nấu ăn cho gia đình", sentences: [
      "Follow the recipe and the soup will be good.",
      "Simmer the soup for twenty minutes.",
      "Stir well so the sauce does not burn.",
      "Add a pinch of salt to the soup.",
      "Mum fries an egg for breakfast every day.",
      "We eat a bowl of rice with fish for lunch.",
      "Season the fish to taste before you fry it.",
      "Buy fresh ingredients in the morning market.",
      "Hot soup is good on rainy days.",
      "Grandma cooks rice for the whole family on Sundays."
    ] },
    { level: "Band 4.5", title: "Ý kiến có lý do", sentences: [
      "In my opinion, cities should have more parks.",
      "Online shopping is convenient because we can buy at home.",
      "Parks give people a place to exercise every morning.",
      "A small job teaches students the value of money.",
      "Reading every day helps us learn many new words.",
      "Trees in parks clean the air and cool hot streets.",
      "Weekend jobs are good when students keep study first.",
      "Saving water also saves money for every family.",
      "A healthy lunch helps us learn better in the afternoon.",
      "Helping neighbours makes our street friendly and safe."
    ] },
    { level: "Band 4.5", title: "So sánh kép và nhượng bộ", sentences: [
      "The more you read, the more words you learn.",
      "The earlier you start, the better you speak.",
      "Although Lan is busy, she exercises every morning.",
      "The more carefully you listen, the more clearly you understand.",
      "Although it was raining, we went for a walk.",
      "The harder you practise, the better you play.",
      "Although the room is small, it is clean and quiet.",
      "The more books you read, the richer your vocabulary becomes.",
      "Although he is tired, he finishes his homework on time.",
      "The sooner you finish, the earlier you can rest."
    ] },
    { level: "Band 4.5", title: "Việc làm thêm và thời gian", sentences: [
      "It takes me twenty minutes to walk to school.",
      "I spend two hours reading every evening.",
      "I work three evenings a week, from five to nine.",
      "The pay is twenty-five thousand dong an hour.",
      "It takes us an hour to cook dinner for the family.",
      "She spends thirty minutes jogging in the park.",
      "My supervisor is patient and shows me everything slowly.",
      "A part-time job teaches us about money and time.",
      "I will finish my part by Wednesday.",
      "We will finish everything by Friday."
    ] },
    { level: "Band 4.5", title: "Sống xanh mỗi ngày", sentences: [
      "Sorting rubbish helps the collectors a lot.",
      "Reuse a bottle instead of buying a new one.",
      "Turn off the tap while you brush your teeth.",
      "Old books can be donated to the school library.",
      "A short shower saves a lot of water every day.",
      "Ride a bike to school when the weather is fine.",
      "We buy fewer plastic bags when we shop.",
      "Homework should be finished on time.",
      "Rubbish should be sorted every day.",
      "A small habit in one street can help the whole city."
    ] }
  ]);
})();
