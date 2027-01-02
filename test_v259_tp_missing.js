/* v259: +73 muc ngu phap TOPIK con thieu (TP_GRAMMAR 130 -> 203, quiz 780 -> 1218,
   vi du 256 -> 402; level TOPIK I 65, I-II 4, TOPIK II 134).
   Kiem theo NOI DUNG THAT qua jsdom (ham that + chuoi that), dap an kiem theo NOI DUNG
   (rotSets xoay options luc nap nen chi so a trong file != runtime — so runtime o[a]
   voi dap an dung da biet). 438 cau quiz da doc tay o scratch-v259/quiz_dump.txt.
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v259_tp_missing.js
   tai ~/workspace/ielts-rebuild/ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = process.env.TP_DIR || "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : JSON.stringify(extra)); } else { console.log("PASS:", name); } }
function makeFakeIDB() {
  const stores = {};
  function req(result) { const r = { result, onsuccess: null, onerror: null }; setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; }
  return { open: () => { const r = req({ objectStoreNames: [], transaction: () => ({ objectStore: (n) => ({ getAll: () => req(stores[n] || []), put: (v) => { stores[n] = stores[n] || []; stores[n].push(v); return req(undefined); }, delete: (k) => { stores[n] = (stores[n] || []).filter(x => x.id !== k); return req(undefined); } }) }) }); setTimeout(() => r.onupgradeneeded && r.onupgradeneeded({ target: r }), 0); setTimeout(() => r.onsuccess && r.onsuccess({ target: r }), 0); return r; } };
}

const idxSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const dom = new JSDOM(idxSrc, { url: "https://example.org/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.indexedDB = makeFakeIDB();
w.URL.createObjectURL = () => "blob:fake"; w.URL.revokeObjectURL = () => {};
w.matchMedia = () => ({ matches: false, addListener: () => {}, removeListener: () => {} });
w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
w.speechSynthesis = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
w.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
const inlines = [...idxSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71 = ["g71_common.js", "g71_luyen_go.js", "g71_rong_bay.js", "g71_ban_bong_bong.js", "g71_rong_lua.js", "g71_giai_do.js"].map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
let evalErr = "";
try {
  w.eval(fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(DIR, "content-new.js"), "utf8") + "\n" + inlines + "\n" + g71 +
    "\n;window.__C = CONTENT;");
} catch (e) { evalErr = e.message; }

const G = w.eval("typeof TP_GRAMMAR !== 'undefined' ? TP_GRAMMAR : null");
const NEW_NAMES = ["안 + động từ / -지 않다 — phủ định (không làm gì)", "못 + động từ / -지 못하다 — không thể làm (khả năng)", "있다/없다 — có/không có", "-이에요/예요 — là (lịch sự thân mật)", "의 — của (sở hữu)", "-(으)ㄴ/-는 — bổ nghĩa danh từ (đã/đang làm)", "-(으)ㄹ — bổ nghĩa danh từ (sẽ làm)", "-(으)ㄹ게요 — hứa hẹn, sẽ làm (ngôi thứ nhất)", "-(으)ㄹ래요 — muốn làm không? / sẽ làm", "-(으)ㅂ시다 — cùng làm nhé (đề nghị trang trọng)", "-아/어도 되다 — được phép làm", "-지 않아도 되다 — không cần làm", "-(으)러 가다/오다 — đi/đến để làm gì", "-(으)ㄴ 적이 있다/없다 — đã từng/chưa từng làm", "-는 것/-(으)ㄴ 것 — danh từ hóa (việc…)", "-기 — danh từ hóa (-기 좋다, -기 쉽다)", "에 대해(서)/에 대한 — về, liên quan đến", "처럼/같이 — như, giống như", "(으)로 — bằng (phương tiện) / về hướng", "에게서/한테서 — từ (một người)", "-만 — chỉ, duy nhất", "-부터/-까지 — từ… đến… (thời gian/nơi chốn)", "-에게/한테/께 — cho, tới (một người)", "께서/께서는 — chủ ngữ kính ngữ", "-지(요)?/-죠? — đúng không? (xin xác nhận)", "-네(요) — à, ra là… (nhận ra nhẹ)", "-군요/-구나 — à! (nhận ra, cảm thán)", "-았/었으면 좋겠다 — ước gì…", "잘하다/못하다 — giỏi/kém (làm gì)", "-(으)ㄴ지/-(으)ㄹ지 알다/모르다 — biết/không biết có… không", "-(으)ㄹ 예정이다 — dự định sẽ làm", "-(으)ㄹ수록 — càng… càng…", "-(으)ㄴ 지 — đã bao lâu kể từ khi…", "-다가 — đang làm thì chuyển sang việc khác", "-자마자 — ngay khi vừa…", "-(으)ㄹ 뻔하다 — suýt nữa thì…", "-는 김에 — nhân tiện…", "-게 되다 — hóa ra, trở thành…", "-밖에 + phủ định — chỉ… mà thôi", "-곤 하다 — hay làm, thường làm (thói quen quá khứ)", "-(으)려다(가) — định làm thì… (đang định thì dừng)", "-는 척하다/-(으)ㄴ 척하다 — giả vờ như…", "-기 위해(서) — để (mục đích, văn viết)", "-게 — thành… (trạng từ cách thức/kết quả)", "-(으)ㄹ 텐데 — chắc là… / lẽ ra… (dự đoán, tiếc nuối)", "-(으)ㄹ 수밖에 없다 — đành phải, không còn cách nào khác", "-아/어 보이다 — trông có vẻ…", "-다(가) 보면 — cứ làm thì sẽ thấy…", "-아/어 가다/오다 — cứ tiếp tục… (theo thời gian)", "-(으)ㄹ 정도이다 — đến mức…", "-(으)ㄴ 채(로) — trong trạng thái… (giữ nguyên)", "-아/어 봤자 — có làm cũng vô ích", "-(으)ㄹ 뿐(이다) — chỉ là… mà thôi", "-다가는 — cứ làm thế thì… (cảnh báo)", "-지 않으면 안 되다 — buộc phải làm", "-나 보다/-(으)ㄴ가 보다 — có vẻ như… (suy đoán)", "-(으)ㄹ 리(가) 없다/있다 — không thể nào/có lý nào…", "-더라도 — dù cho… đi nữa", "-(으)ㄹ 테니(까) — chắc là… nên… (dự đoán + lý do)", "-는 듯하다/듯이 — như thể… (suy đoán)", "-(으)나 — nhưng… (văn viết trang trọng)", "-다(가) 못해 — đến nỗi…", "-지 않을 수 없다 — không thể không làm", "-는 것이다/-(으)ㄴ 것이다 — chính là… (khẳng định, nhấn mạnh)", "-(으)ㅁ — danh từ hóa trang trọng (văn viết)", "-아/어야 하는데 — đáng lẽ phải… nhưng…", "-(으)ㄹ 줄 몰랐다 — không ngờ là…", "-(으)려던 참이다/-(으)ㄹ 참이다 — vừa định…", "-는걸(요)/-(으)ㄴ걸(요) — mà… (bào chữa nhẹ)", "-다는 + danh từ — cái mà nói là… (bổ nghĩa trích dẫn)", "-았/었던 — đã từng (bổ nghĩa quá khứ hoàn thành)", "끼리 — với nhau (trong nhóm)", "마다 — mỗi, cứ (mỗi lần)"];
const NEW_LEVELS = ["TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II"];
const NEW_ANSWERS = ["안", "지", "저는 커피를 안 마셔요.", "가지 않아요", "하지", "저는 돈이 안 있어요.", "못", "지", "저는 수영을 못 해요.", "버스가 늦어서 회의에 못 갔어요.", "하지", "다리가 아파서 못 걸어요.", "있어요", "없어요", "교실에 학생이 있어요.", "이", "저는 돈이 안 있어요.", "없어요", "학생이에요", "이에요", "저는 선생님이에요.", "예요", "저는 한국 사람예요.", "이에요", "의", "이것은 민준 씨의 집이에요.", "제", "의", "선생님의 책은 책상 위에 있어요.", "내", "만난", "읽는", "엄마가 만든 음식을 좋아해요.", "본", "지금 달리는 사람은 제 오빠예요.", "Tính từ + -(으)ㄴ bổ nghĩa danh từ", "먹을", "할", "이것은 내일 읽을 책이에요.", "갈", "내일 할 일이 있어요.", "Việc sẽ làm: nước để uống", "올게요", "도와줄게요", "나중에 다시 전화할게요.", "낼게요", "민준 씨가 도와줄게요.", "갈게요", "볼래요", "갈래요", "커피 마실래요?", "먹을래요", "저는 밖에 나갈래요.", "읽을래요", "합시다", "합시다", "같이 갑시다.", "먹읍시다", "우리 같이 운동합시다.", "공부합시다", "어도", "아도", "여기서 전화를 써도 돼요?", "어도", "네, 앉아도 돼요.", "해도", "지", "지", "내일 일찍 오지 않아도 돼요.", "내지", "오늘은 청소하지 않아도 돼요.", "읽지", "러", "러", "야채를 사러 시장에 가요.", "러", "으러", "예쁘러 시장에 갔어요.", "간", "은", "이 영화를 본 적이 있어요.", "탄", "한국 음식을 먹은 적이 없어요.", "탄", "것이", "것은", "책을 읽는 것이 재미있어요.", "은", "수영하는 것이 재미있어요.", "한", "기", "기", "Bơi lội thì khó.", "음악을 듣기 좋아요.", "기", "어제 친구를 만나기 좋아요.", "에 대해", "에 대한", "Tôi nghĩ về vấn đề môi trường.", "한국어 공부에 대한 질문이 있어요.", "에 대해", "음악에 대한 이야기해요.", "처럼", "같이", "Anh trai cao như bố.", "엄마는 요리사처럼 요리를 잘해요.", "처럼", "친구에서 예뻐요.", "로", "로", "로", "으로", "로", "도서관으로 공부해요.", "에게서", "한테서", "Tôi đã nhận điện thoại từ mẹ.", "에게서", "선생님에게서 한국어를 배워요.", "도서관에게서 책을 받았어요.", "만", "만", "Tôi chỉ ăn kim chi.", "만", "나는 너만 좋아해.", "밥도만 먹어요.", "부터", "부터", "Tôi làm việc từ 9 giờ đến 5 giờ.", "부터", "부터", "저녁까지 아침부터 공부해요.", "에게", "께", "Tôi đã gửi thư cho em.", "께", "께", "도서관에게 책을 줬어요.", "께서", "께서는", "Bố đã đi làm.", "께서", "선생님께서 오셨어요.", "친구께서 왔어요.", "지요", "죠", "Bộ phim này thú vị, đúng không?", "지요", "이지요", "내일 날씨가 어떻지요?", "네", "네요", "Hôm nay trời đẹp thật đấy.", "네요", "네요", "저는 학생이네.", "군요", "구나", "À, cuốn sách này thú vị đến thế!", "군요", "구나", "선생님, 벌써 오셨구나!", "했으면", "왔으면", "Ước gì tôi có nhiều tiền.", "있었으면", "았으면", "내일 학교에 갈 거면 좋겠어요.", "을", "를", "Tôi nấu ăn giỏi.", "를", "을", "저는 예쁘를 잘해요.", "지", "는지", "Tôi không biết hôm qua có mưa không.", "는지", "지", "그 사람이 오을지 몰라요.", "ㄹ 예정이에요", "ㄹ 예정이에요", "Tuần sau tôi dự định chuyển nhà.", "ㄹ 예정이에요", "여름에 여행을 갈 예정이에요.", "예정이다 nói việc đã lên kế hoạch chắc chắn.", "ㄹ수록", "을수록", "책을 읽을수록 많이 알게 돼요.", "Càng đi càng lạnh.", "할수록", "Hai việc trái chiều nhau.", "ㄴ 지", "ㄴ 지", "여기서 일한 지 1년이 되었어요.", "Đã 10 năm kể từ khi kết hôn.", "한국어를 공부한 지 얼마나 되었어요?", "Việc chưa xảy ra trong tương lai.", "다가", "다가", "Đang đi xe buýt thì xuống xe.", "Tính từ.", "공부하다가 친구를 만났어요.", "-다가 dừng việc trước rồi chuyển việc sau; -(으)면서 làm hai việc cùng lúc.", "자마자", "자마자", "Vừa có điện thoại gọi đến là tôi nghe máy ngay.", "Tính từ.", "밥을 먹자마자 양치를 했어요.", "Câu mệnh lệnh hay đề nghị.", "ㄹ 뻔했어요", "ㄹ 뻔했어요", "Suýt nữa thì bị thương.", "을 뻔했어요", "시험에 떨어질 뻔했어요.", "Thì quá khứ — việc suýt xảy ra nhưng đã không xảy ra.", "는 김에", "ㄴ 김에", "Nhân tiện đến thư viện tôi đã mượn sách.", "Tính từ.", "학교에 가는 김에 친구를 만났어요.", "Việc làm thêm nhờ có dịp của việc trước.", "게 되었어요", "Hóa ra tôi đã làm việc ở Hàn Quốc (do hoàn cảnh đưa đẩy).", "이사하게 되었어요.", "-게 되다 do hoàn cảnh đưa đẩy; -기로 하다 là tự mình quyết định.", "게 되었어요", "Vì xem phim đã đưa đẩy tôi đến việc học tiếng Hàn.", "밖에", "Tôi chỉ biết một chút tiếng Hàn mà thôi.", "밥밖에 안 먹었어요.", "-만", "밖에", "Tôi chỉ còn một nghìn won mà thôi.", "곤 했어요", "Hồi còn là học sinh tôi thường học ở thư viện.", "어렸을 때 수영하곤 했어요.", "자주, 가끔 (từ chỉ tần suất).", "곤 했어요", "Không — -곤 했어요 chỉ dùng cho thói quen quá khứ đã chấm dứt.", "려다가", "려다가", "Tôi định ra ngoài nhưng vì trời mưa nên đã ở nhà.", "으려다가", "-(으)려다(가) là định rồi thôi; -(으)려고 là định rồi làm thật.", "말하려다가 참았어요.", "는 척하고", "는 척", "Đừng giả vờ ốm.", "ㄴ 척하고", "아픈 척하고 학교에 안 갔어요.", "Giả vờ — việc đó không phải là thật.", "기 위해서", "기 위해", "Tôi đã học chăm chỉ để thi đỗ.", "Văn viết và nói trang trọng.", "돈을 벌기 위해 열심히 일해요.", "-기 위해(서) trang trọng và nhấn mạnh mục đích rõ ràng hơn.", "게", "게", "Hãy nói to lên.", "빨리", "조용하게 공부해요.", "Kết quả: làm cho phòng trở nên sạch sẽ.", "ㄹ 텐데", "ㄹ 텐데", "Tiếc nuối vì đã không gặp được.", "을 텐데", "그 사람은 지금쯤 자고 있을 텐데 조용히 해요.", "-(으)면 (câu giả định).", "ㄹ 수밖에", "ㄹ 수밖에", "Đành phải chờ, không còn cách nào khác.", "을 수밖에", "아파서 쉴 수밖에 없어요.", "수밖에 없다 nhấn mạnh không còn lựa chọn; -아/어야 하다 nói phải làm vì quy tắc.", "해 보여요", "아 보여요", "Bộ phim đó trông có vẻ thú vị.", "보여요", "Mắt nhìn thấy.", "-아/어 보이다 nhấn mạnh cái nhìn thấy; -(으)ㄴ/는 것 같다 là suy đoán chung.", "다 보면", "Cứ tập thể dục thì cơ thể sẽ khỏe lên.", "다 보면", "책을 읽다 보면 재미있어요.", "Quá trình lặp lại theo thời gian dẫn tới kết quả.", "-다(가) 보면 nhấn mạnh quá trình lặp lại; -(으)면 là điều kiện chung chung.", "가요", "왔어요", "Càng lúc càng trở nên tốt hơn.", "가요", "Việc đã tiếp tục diễn ra cho đến bây giờ.", "-아/어 가다/오다 nhấn mạnh tiếp diễn theo thời gian dài; -고 있다 là đang làm ngay lúc này.", "을 정도예요", "ㄹ 정도였어요", "Khát đến mức khô cả cổ.", "을 정도예요", "배가 고플 정도예요.", "Kết quả cực đoan hoặc bất ngờ.", "은 채로", "ㄴ 채로", "Tôi đã ngủ trong khi vẫn mặc nguyên quần áo.", "ㄴ 채로", "문을 연 채로 나갔어요.", "Trạng thái giữ nguyên không thay đổi khi làm việc sau.", "해 봤자", "해 봤자", "Có đi cũng vô ích.", "어 봤자", "울어 봤자 소용없어요.", "Kết quả phủ định hoặc vô ích.", "뿐이에요", "Anh ấy chỉ cười mà thôi.", "그냥 물어볼 뿐이에요.", "뿐이다 nhấn mạnh 'chỉ đến thế', thường kèm tiếc nuối hoặc trấn an.", "을", "뿐이에요", "다가는", "Cứ chơi game thâu đêm thì sẽ hỏng bài thi.", "그렇게 달리다가는 넘어질 거예요.", "Kết quả xấu, không mong muốn.", "다가는", "-다간", "Buộc phải nộp báo cáo trước ngày mai.", "지 않으면 안", "학교에 가지 않으면 안 돼요.", "Sự bắt buộc, không làm không được.", "지 않으면 안", "약속을 지키지 않으면 안 된다면 좋아요.", "나 봐", "민준 씨가 많이 피곤한가 봐요.", "Có vẻ như ngoài trời đang mưa.", "-았/었나 보다", "나 봐", "-나 보다 suy đoán từ điều thấy hoặc nghe ngay trước mắt, nhẹ và chủ quan hơn.", "Anh ấy không thể nào nói dối được.", "가", "그가 잊을 리가 없어요.", "Có lý nào…, cũng có thể…", "을", "그녀가 늦을 리가 없어요.", "Dù trời mưa thì trận đấu vẫn tiếp tục.", "더라도", "아무리 피곤하더라도 출근할 거예요.", "-더라도 mạnh hơn, nhấn mạnh cả trường hợp cực đoan cũng vậy.", "더라도", "아무리", "Chắc là trời sẽ mưa nên hãy mang theo ô.", "을 테니까", "가져가세요.", "Lời khuyên, đề nghị hoặc dự định.", "Dạng ngắn, nghĩa như nhau.", "사람이 많을 테니까 일찍 가세요.", "Anh ấy cười như thể biết tôi vậy.", "는 듯해", "-(으)ㄴ 듯하다", "그녀는 모든 것을 아는 듯이 말했어요.", "한 듯이", "-는 듯하다 mơ hồ, chủ quan hơn, dựa vào ấn tượng.", "Đã cố gắng nhưng kết quả không tốt.", "나", "Văn viết, báo chí và nói trang trọng.", "으나", "날씨가 추우나 산책을 해요.", "-(으)나 trang trọng và ngắn gọn hơn, hay gặp trong văn viết.", "Đói đến nỗi đau cả bụng.", "다 못해", "Kết quả cực đoan hoặc bất ngờ.", "피곤하다 못해 눈을 뜰 수 없어요.", "Có, -다 못해 nghĩa như nhau.", "다 못해", "Việc này tôi không thể không tự tay làm.", "지 않을 수", "가지 않을 수 없어요.", "Không còn lựa chọn nào khác, buộc phải làm.", "지 않을 수", "-지 않으면 안 되다", "Điều quan trọng chính là không bỏ cuộc.", "는 것", "-(으)ㄴ 것이다", "그것이 제가 말하고 싶은 것이에요.", "-는 거다/-(으)ㄴ 거다", "-(으)ㄴ 것이다 khẳng định sự thật, -(으)ㄹ 것이다 dự đoán tương lai.", "Cái chết của anh ấy đã mang lại nỗi buồn cho nhiều người.", "믿음", "임을", "Văn viết trang trọng như báo cáo và luận văn.", "기쁨", "-는 것", "Đáng lẽ hôm qua phải làm bài tập nhưng tôi quên mất.", "야 하는데", "해야 하는데", "일찍 와야 하는데 늦게 왔어요.", "Sự thật trái ngược, lời tiếc nuối hoặc trách nhẹ.", "놀고 있어요", "Tôi không ngờ là nó khó đến thế.", "할 줄", "-(으)ㄹ 줄 알았다", "이렇게 추울 줄 몰랐어요.", "줄", "Sự thật khác hẳn điều mình từng nghĩ.", "Đúng lúc tôi vừa định gọi điện.", "려던", "-(으)ㄹ 참이다", "밥을 먹으려던 참에 네가 왔어요.", "하려던", "마침", "Xin lỗi vì đến muộn, tại đường tắc mà.", "너무 피곤한걸요.", "Bào chữa nhẹ hoặc giải thích một cách thân mật.", "먹은걸", "Bạn bè thân thiết.", "-는걸요 mềm mỏng và mang cảm xúc hơn.", "Tôi nghe tin là anh ấy sẽ đến.", "다는", "사과 (quả táo)", "-았/었다는", "그녀가 귀국했다는 소식을 들었어요.", "-다고 하다", "Tôi nhớ khu phố mà hồi nhỏ tôi đã từng sống.", "었던", "했던", "Việc đã xong hẳn trong quá khứ, thường kèm hoài niệm.", "이 집은 예전에 살았던 집이에요.", "살았던", "Chúng mình nói chuyện riêng với nhau thôi.", "끼리", "Trong gia đình với nhau.", "Danh từ chỉ nhóm người.", "아이들끼리 놀아요.", "Chỉ trong nhóm với nhau.", "Cứ mỗi cuối tuần tôi lại đi leo núi cùng gia đình.", "마다", "Mỗi nhà.", "Việc lặp lại đều đặn theo từng đơn vị.", "사람마다 꿈이 있어요.", "마다"]; // 438 dap an dung, theo thu tu muc 130..202 x quiz 0..5

console.log("\n== T0: nap ==");
check("T0a nap khong loi", !evalErr, evalErr);
check("T0b TP_GRAMMAR ton tai", Array.isArray(G));

console.log("\n== T1: cache sw.js v259 ==");
const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
check("T1a sw.js co ielts-cache-v333 dung 1 lan (SUA 27/11 v263: v262->v263); SUA 11/12 v294: cache v293->v294; SUA 30/12 v328: cache v340->v341; SUA 30/12 v329: cache v341->v342; SUA 30/12 v330: cache v342->v343; SUA 31/12 v331: cache v343->v344; SUA 31/12 v332: cache v344->v345; SUA 01/01 v333: cache v345->v346; SUA 01/01 v334: cache v346->v347; SUA 01/01 v335: cache v347->v348; SUA 01/01 v336: cache v348->v349; SUA 01/01 v337: cache v349->v350; SUA 01/01 v338: cache v350->v351; SUA 02/01 v341: cache v351->v352; SUA 02/01 v342: cache v352->v353; SUA 02/01 v343: cache v353->v354; SUA 02/01 v344: cache v354->v355; SUA 02/01 v345: cache v355->v356; SUA 02/01 v346: cache v356->v357; SUA 02/01 v347: cache v357->v358; SUA 02/01 v348: cache v358->v359", (sw.match(/ielts-cache-v359/g) || []).length === 1, (sw.match(/ielts-cache-v304/g) || []).length);
check("T1b sw.js khong con ielts-cache-v258", (sw.match(/ielts-cache-v258/g) || []).length === 0, (sw.match(/ielts-cache-v258/g) || []).length);

console.log("\n== T2: tong so ==");
check("T2a TP_GRAMMAR 325 muc (SUA 27/11 v263: 203->305)", G.length === 327, G.length);
const qTotal = G.reduce((s, g) => s + (g.quiz || []).length, 0);
check("SUA 31/12 v332: quiz TP 1950->1962 do +2 muc x 6 cau A13; T2b tong quiz 1962 cau (SUA 27/11 v263: 1218->1830)", qTotal === 1962, qTotal);
const exTotal = G.reduce((s, g) => s + (g.examples || []).length, 0);
check("SUA 31/12 v332: vi du TP 657->663 do +6 vi du (g325/g326 moi muc 3 vi du) A13; T2c tong vi du 663 (SUA 23/12 v315 F5a: 655->657 do g314 +2 vi du (g308 giu ngoai theo quyet parent); SUA 22/12 W1-A: 615->655 do +40 vi du muc 305..324); (SUA 27/11 v263: 402->606); SUA 06/12 v285: 606->614 do +8 vi du TP v285 (v285-057/058/060); SUA 15/12 v302: 614->615 do +1 vi du TP-5 muc 27 (gop diem rieng cua muc 54)", exTotal === 663, exTotal);
const lv = {}; G.forEach(g => { lv[g.level] = (lv[g.level] || 0) + 1; });
check("SUA 31/12 v332: TOPIK I 107->109 do +g325/g326 A13 (ca 2 TOPIK I); T2d level TOPIK I 109 / I-II 4 / TOPIK II 214 (SUA 22/12 W1-A: 194->214 do +20 muc TOPIK II) (SUA 27/11 v263: 65/4/134->107/4/194)", lv["TOPIK I"] === 109 && lv["TOPIK I–II"] === 4 && lv["TOPIK II"] === 214, JSON.stringify(lv));

console.log("\n== T3: 73 muc moi idx 130..202 ==");
const badName = [];
NEW_NAMES.forEach((n, i) => { if (!G[130 + i] || G[130 + i].name !== n) badName.push(130 + i + ":" + (G[130 + i] && G[130 + i].name)); });
check("T3a 73 ten muc moi dung thu tu idx 130..202", badName.length === 0, badName.slice(0, 5));
const badLv = [];
NEW_LEVELS.forEach((lv2, i) => { if (!G[130 + i] || G[130 + i].level !== lv2) badLv.push(130 + i); });
check("T3b 73 cap TOPIK dung (I 30 / II 43)", badLv.length === 0, badLv.slice(0, 5));
const badShape = [];
for (let i = 0; i < 73; i++) {
  const g = G[130 + i];
  if (!g || (g.examples || []).length !== 2 || (g.quiz || []).length !== 6) { badShape.push(130 + i + ":ex/q"); continue; }
  g.quiz.forEach((q, j) => {
    if (!Array.isArray(q.o) || q.o.length !== 4 || new Set(q.o).size !== 4) badShape.push((130 + i) + ":Q" + (j + 1) + ":opt");
    if (typeof q.a !== "number" || q.a < 0 || q.a > 3) badShape.push((130 + i) + ":Q" + (j + 1) + ":a");
    if (typeof q.why !== "string" || q.why.length < 10) badShape.push((130 + i) + ":Q" + (j + 1) + ":why");
    if (typeof q.q !== "string" || !q.q) badShape.push((130 + i) + ":Q" + (j + 1) + ":q");
  });
}
check("T3c moi muc 2 vi du + 6 quiz x 4 lua chon phan biet + why >= 10 ky tu (SUA 01/01 v333: 3->4 lua chon)", badShape.length === 0, badShape.slice(0, 8));
const badAns = [];
for (let i = 0; i < 73; i++) {
  for (let j = 0; j < 6; j++) {
    const q = G[130 + i].quiz[j];
    if (q.o[q.a] !== NEW_ANSWERS[i * 6 + j]) badAns.push((130 + i) + ":Q" + (j + 1));
  }
}
check("T3d 438 dap an dung theo NOI DUNG (runtime o[a] == dap an dung) (SUA 15/12 v302 TP-3: idx 199 Q6 dap an dung la '-다고 하다' sau dong tu, khong phai '-(이)라고 하다' (chi dung sau danh tu); SUA 01/01 v333: 176:Q4 dap an '어 보여요' -> '보여요' (dap an cu sai dang '슬퍼 어 보여요', goi 4 lua chon sua a=1 -> a=2)", badAns.length === 0, badAns.slice(0, 8));
const badFaith = [];
for (let i = 0; i < 73; i++) {
  const g = G[130 + i];
  if (g.explain.indexOf(g.rule) < 0) badFaith.push((130 + i) + ":rule");
  (g.examples || []).forEach((e, k) => { if (g.explain.indexOf(e.s) < 0) badFaith.push((130 + i) + ":ex" + k); });
}
check("T3e faithfulness: rule + cau vi du co san trong explain (f6)", badFaith.length === 0, badFaith.slice(0, 8));
const joined = G.slice(130).map(g => JSON.stringify(g)).join(" ");
check("T3f khong co chuoi cam Wav2Vec2 trong 73 muc moi", joined.indexOf("Wav2Vec2") < 0);
const allNames = G.map(g => g.name);
check("T3g khong trung ten trong ca 203 muc", new Set(allNames).size === allNames.length, allNames.length - new Set(allNames).size);
check("T3h muc cu 0..129 giu nguyen ten/thu tu (khong dich vi tri)", G[0].name === "입니다 / 입니까" && G[129].name === "(으)니까 — vì… nên… (dùng khi ra lệnh/đề nghị)", [G[0] && G[0].name, G[129] && G[129].name]);

console.log("\n== T4: CEFR mapping v258 van dung cho muc moi ==");
check("T4a cefrOfTopik 1..6 -> A1..C2", w.eval("[1,2,3,4,5,6].map(function(n){return cefrOfTopik(n).code}).join(',')") === "A1,A2,B1,B2,C1,C2");
check("T4b muc TOPIK I (130..159) thuoc A1-A2, TOPIK II (160..202) thuoc B1-C2 (theo cap) (SUA 27/11 v263: gioi han slice(160,203) — G.slice(160) nay gom ca 102 muc moi idx 203-304)",
  G.slice(130, 160).every(g => g.level === "TOPIK I") && G.slice(160, 203).every(g => g.level === "TOPIK II"));

console.log("\n== KET QUA: " + total + " checks, " + fails + " FAIL ==");
process.exit(fails ? 1 : 0);