/* v263: +102 muc ngu phap TOPIK con thieu (TP_GRAMMAR 203 -> 305, quiz 1218 -> 1830,
   vi du 402 -> 606; 71 gap + 31 partial theo Lenguia 300, 17 ngoai pham vi loai tru
   co chu dich: van co / van hoc / le nghi; lo trinh TP 540 -> 817 buoc, dua 277 muc
   chua co (175 cu + 102 moi) vao chang).
   Kiem theo NOI DUNG THAT qua jsdom (ham that + chuoi that), dap an kiem theo NOI DUNG
   (rotSets xoay options luc nap nen chi so a trong file != runtime — so runtime o[a]
   voi dap an dung da biet). 612 cau quiz da doc tay: V1 (B1+B2, 186 cau) 0 loi,
   V2 (B3+B4, 180 cau) 0 loi cung + 1 muc xem lai + 2 ghi chu why, V3 (B5+B6+B7,
   246 cau) 5 loi — da sua het truoc khi tich hop (xem scratch-v263/verify_V*.md).
   Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v263_tp_grammar_missing.js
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
const S = w.eval("typeof TP_STAGES !== 'undefined' ? TP_STAGES : null");
const NEW_NAMES = ["ㅂ/ㄷ bất quy tắc — 춥다/덥다/듣다 (cơ bản)", "Tính từ làm cuối câu — 덥다/춥다/예쁘다 đứng cuối câu", "Trạng từ mức độ — 너무/아주/잘/많이/조금/별로", "Tính từ màu sắc — 빨갛다/노랗다/파랗다/까맣다/하얗다", "ㅎ bất quy tắc cơ bản — 이렇다/그렇다/빨갛다 → 빨개요", "Đại từ nhân xưng — 저/나, 너/당신, 그/그녀, 우리/저희", "Chỉ thị vật — 이것/그것/저것/어느 것", "Chỉ thị nơi chốn — 여기/거기/저기/어디", "Chỉ thị + danh từ — 이/그/저 + danh từ", "Từ hỏi cơ bản — 무엇/누구/어디/언제", "Từ hỏi cách/lý do/số lượng — 어떻게/왜/얼마/몇", "Trật tự câu SOV — chủ ngữ + tân ngữ + động từ", "Lược chủ ngữ/chủ đề theo ngữ cảnh", "Vị trí từ hỏi trong câu (đứng tại chỗ)", "Quy tắc 띄어쓰기 cơ bản — cách viết tách từ", "Dấu câu tiếng Hàn — . , ? ! “ ” ‘ ’ 『 』", "Số thuần Hàn 1–99 — 하나/둘/셋…", "Số Hán-Hàn 1–99 — 일/이/삼…", "Số Hán-Hàn lớn — 백/천/만/억", "Số thuần Hàn và Hán-Hàn — dùng số nào khi nào", "Số thứ tự — 첫째/둘째, 첫 번째/두 번째", "Đơn vị đếm người — 명/사람/분", "Đơn vị đếm vật cơ bản — 개/장/권/병/잔/마리", "Nói giờ — 시 (thuần Hàn) + 분 (Hán-Hàn)", "Ngày tháng và thứ trong tuần — 월/일, 월요일~일요일", "Mệnh đề quan hệ tổng hợp — -(으)ㄴ/-는/-(으)ㄹ (quá khứ/hiện tại/tương lai)", "Từ vựng thời gian mở rộng — 요일, 매~, 작년/올해/내년, 평일/주말, 새벽/아침/낮/저녁/밤", "Quá khứ với gốc bất quy tắc — ㅂ/ㄷ/ㅅ/르/으/ㄹ", "으 lược bỏ — 바쁘다 → 바빠요, 예쁘다 → 예뻐요", "ㄹ lược bỏ — 살다 → 삽니다, 알다 → 아세요", "So sánh hơn/kém — A는 B보다 더/덜", "So sánh nhất — 가장/제일", "이렇다/그렇다/저렇다/어떻다 — như thế này/thế kia/thế nào", "ㅎ bất quy tắc nâng cao — quá khứ, bổ ngữ, nối câu", "은/는 đối lập — đổi chủ đề trong đoạn văn", "요 sau danh từ — 저요, 학교에요?", "Ngôi thứ ba — 그/그녀/그분/그들 (văn viết)", "Đại từ bất định — 누군가/무언가/뭔가/어딘가/아무도", "그런데/근데 — tuy nhiên / nhân tiện", "그리고 đầu câu — và / hơn nữa", "Đơn vị đếm mở rộng — 병/잔/장/마리/대/켤레/그릇/조각", "Phó từ tần suất — 자주/가끔/항상/보통/별로/전혀", "Bị động 되다 — với gốc Hán-Hàn", "Trích dẫn rút gọn — -대요/-래요/-냬요/-재요", "-는데도/-(으)ㄴ데도 — dù… vẫn…", "-아/어도 — dù… cũng… (giả định hoặc thực tế)", "게다가/더구나/또한 — hơn nữa / thêm vào đó", "Xưng hô theo tuổi nâng cao — 오빠/형/누나/언니/선배", "우리 và 저희 — trong nhóm/ngoài nhóm", "결국/그렇긴 한데/어쨌든 — cuối cùng / nói vậy chứ / dù sao", "바로/역시/어쨌든/사실 — chính là / quả nhiên / dù sao / thật ra", "Tạo từ Hán-Hàn trung cấp — hậu tố -자/-소/-실/-장/-원", "Từ tượng thanh/tượng hình cơ bản — 의성어/의태어", "Konglish nâng cao — 사이다, 서비스, 매니큐어, 셀카", "사이시옷 — chèn ㅅ khi ghép danh từ (나무+잎 → 나뭇잎)", "Lỗi chính tả hay gặp — 되/돼, 안/않, -대요/-데요, 왠지/웬", "Trích dẫn gián tiếp tổng hợp — mọi loại câu, thì, trích dẫn lồng nhau", "Kính ngữ công sở cơ bản — 선배/후배, chức danh, câu báo cáo", "Mở đầu và kết thúc email/thư — mẫu cơ bản", "Ôn tập: 10 tục ngữ hay dùng (đã học ở các mục riêng 98–127)", "-(으)ㄹ 걸 (그랬다) — lẽ ra… / giá mà…", "-아/어다(가) — mang/lấy rồi làm gì", "So sánh nâng cao — 못지않다, 다름없다, 비교적, 한층 더", "-(으)ㄴ들 — dù… cũng… (văn chương/nhượng bộ)", "-(으)라 — mệnh lệnh gián tiếp (khẩu hiệu, hướng dẫn)", "-(으)며 — và / trong khi (liệt kê trang trọng)", "-(으)ㄹ지언정 — thà… chứ không…", "-다든가/-느니 — lấy ví dụ / thà… còn hơn…", "Thành ngữ công sở — 수고하셨습니다, 자리를 비우다, 시간을 내다", "Thành ngữ cảm xúc — 속이 타다, 가슴이 아프다, 기가 막히다", "Hậu tố Hán-Hàn tạo từ — -적/-성/-화/-감/-자/-계", "Tiền tố phủ định — 불-/무-/비-/미-", "Quy tắc viết từ mượn — 외래어 표기법", "띄어쓰기 nâng cao — trợ động từ, danh từ phụ thuộc, compound nouns", "Dấu ngoặc kép, dấu tên tác phẩm và dấu câu khác", "Trích dẫn gián tiếp toàn bộ — đổi thì, câu nhúng, trích dẫn nhiều tầng", "Ôn tập bổ ngữ 3 thì — động từ hành động và tính từ (toàn bộ mẫu)", "-(으)ㅁ và -기 — chọn cách danh từ hóa nào", "Nhận biết phương ngữ — 경상/전라/제주 (nhận biết)", "Tục ngữ trung cấp — 10 tục ngữ hay dùng (ứng dụng)", "-아/어 마지않다 — hết sức, chân thành (trang trọng)", "-아/어 마땅하다 — xứng đáng / đúng ra phải…", "Bổ ngữ quan hệ nâng cao — ~는 것은 ~이다 (cấu trúc nhấn mạnh)", "Đảo chủ đề lên đầu câu — topic fronting", "-ㄴ다고 해도/-다손 치더라도 — cho dù…", "반어법 — nói ngược ý (mỉa mai)", "Chọn từ đồng nghĩa theo ngữ cảnh — phân biệt từ gần nghĩa", "Quy ước viết học thuật — 것으로 보인다, -(으)ㄹ 수 있다, -(으)로 사료된다", "Văn phong báo chí — 밝혔다, 전했다, 분석된다", "Tiếng Hàn pháp lý/hành chính — 당해, 본인, 제-조, 의거하여", "Thành ngữ nâng cao — 관용 표현 ứng dụng", "Tục ngữ nâng cao — đưa tục ngữ vào câu", "사자성어 cơ bản — 일석이조, 유비무환, 동고동락", "Từ ghép Hán-Hàn nâng cao", "Từ mới và tiếng lóng mạng — nhận biết", "Phương ngữ nâng cao — nhận biết", "Bị động tập thể/trang trọng — -(으)로 알려져 있다, -(으)로 여겨진다", "Nói giảm qua đuôi mở — -(으)ㄴ/는 데가 있다", "Từ gần âm Hán-Hàn dễ nhầm — 보장/보상/보증, 결재/결제", "Chọn từ đồng nghĩa cấp cao — 영향/여파/파장", "사자성어 nâng cao — 새옹지마, 견물생심, 청출어람", "Tục ngữ cổ và châm ngôn — 속담·금언"];
const NEW_LEVELS = ["TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK I", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II", "TOPIK II"];
const NEW_ANSWERS = ["추워요", "들어요", "오늘은 더워요.", "저는 음악을 들어요.", "Giữ nguyên gốc: 춥습니다, 듣습니다", "Hôm nay trời lạnh.", "오늘 날씨가 더워요.", "예뻐요", "날씨가 춥어요.", "Không cần, tính từ tự làm vị ngữ", "Bông hoa đó đẹp.", "겨울에는 날씨가 추워요.", "저는 한국어를 아주 잘해요.", "Câu phủ định", "저는 매운 음식을 별로 안 좋아해요.", "아주", "Hơi lạnh một chút.", "저는 물을 별로 마셔요.", "빨개요", "눈이 하얘요.", "빨간 사과", "Bầu trời màu xanh dương.", "노랗다", "빨갛습니다", "이래요", "그래요", "하늘이 파래요.", "Khi đuôi bắt đầu bằng phụ âm, ví dụ 이렇습니다", "Thời tiết là như thế đó.", "춥다", "저", "저", "Ít dùng trực tiếp, nên gọi tên hoặc chức danh", "Nhà của tôi hoặc nhà chúng tôi.", "그녀", "저희", "이것", "저것", "이것은 제 책이에요.", "어느 것", "이거", "이것 책이에요.", "여기", "어디", "화장실은 저기에 있어요.", "에서", "Đây là trường học.", "거기에 있어요.", "이 책", "Không, luôn đi kèm danh từ phía sau", "이 책은 재미있어요.", "저 집", "어느 책", "그 사람을 알아요.", "무엇", "뭐", "누가", "저 사람은 누구예요?", "언제 가요?", "오늘은 무엇이에요?", "어떻게", "얼마", "책이 몇 권이에요?", "왜", "Cái này bao nhiêu tiền?", "이 가방은 몇이에요?", "Chủ ngữ + tân ngữ + động từ", "먹어요", "민준 씨는 책을 읽어요.", "을/를", "Tôi ăn cơm.", "Động từ", "Tôi đi đến trường.", "Khi đổi chủ đề hoặc cần nhấn mạnh", "어제 영화를 봤어요.", "Vì ngữ cảnh đã rõ người nói là tôi", "저는 학생이에요. 동생은 선생님이에요.", "Không, động từ luôn giữ và đứng cuối câu", "Vị trí tân ngữ, trước động từ", "어디에 가요?", "Không, từ hỏi đứng tại chỗ của thành phần nó hỏi", "누가 왔어요?", "먹어요 뭐?", "Ăn cái gì vậy?", "저는 학교에 가요.", "Viết liền thành một cụm: 학교에, 밥을", "Tách riêng thành một cụm", "맛있는 밥을 먹어요.", "저는학교에가요.", "Viết liền: 가요, 먹어요", ".", "정말 재미있어요!", "Trích dẫn lời nói trực tiếp", "Chỉ tên tác phẩm như tên sách", "오늘은 무슨 요일이에요?", "Ngắt nhịp trong câu dài hoặc liệt kê", "세", "스물다섯", "저는 스물다섯 살이에요.", "열하나", "세", "Bốn người", "십오", "사십오", "이 책은 삼천 원이에요.", "구십구", "일", "Hai mươi phút", "일천이백오십", "이만오천", "일억", "Năm mươi triệu người", "백만", "일만 원이에요.", "지금은 세 시 십오 분이에요.", "Số thuần Hàn", "다섯", "Số Hán-Hàn", "이 책은 삼천 원이에요.", "오", "첫째", "두 번째", "세 번째", "저는 집에서 둘째예요.", "첫 번째", "Con thứ ba", "명", "두 분", "거기에 세 명 있어요.", "몇 명이에요?", "명", "Năm vị (kính ngữ)", "두 권", "종이 세 장", "마리", "물 한 병", "커피 두 잔을 마셨어요.", "다섯", "아홉 시 삼십 분", "열 시에", "세 시 반", "지금 몇 시예요?", "한", "오후 세 시에 학교에 가요.", "십일월 이십칠 일", "금요일", "십사", "오늘이 무슨 요일이에요?", "유월", "Thứ Tư", "산", "읽는", "먹을", "예쁜 꽃은 장미예요.", "-(으)ㄴ", "지금 예쁘는 꽃이 많아요.", "매주", "작년", "저는 매주 주말에 친구를 만나요.", "저녁", "올해", "Ngày thường (thứ Hai đến thứ Sáu)", "추웠어요", "들었어요", "몰랐어요", "바빴어요", "지었어요", "어제 날씨가 추웠어요.", "바빠요", "예뻐요", "커요", "바빠요", "그 꽃이 정말 예뻐요.", "바쁩니다", "삽니다", "아세요", "삽니다", "살아요", "이 길을 아세요?", "아는", "커요", "이 책은 저 책보다 덜 어려워요.", "더", "오늘은 어제보다 더 추워요.", "Đối tượng bị so sánh B", "Cuốn sách này khó ít hơn cuốn sách kia.", "가장", "이 책이 제일 재미있어요.", "가장 trang trọng hơn, 제일 thường dùng khi nói", "친구들 중에서 수진이가 제일 노래를 잘해요.", "이 동네에서 제일", "민준이가 가장 더 키가 커요.", "오늘 날씨가 어때요?", "그렇게", "Như thế này", "날씨가 이래서 소풍을 못 가요.", "저렇게", "날씨가 어떻어요.", "이랬어요", "그런", "빨간", "그래서 집에 있었어요.", "Khi gặp đuôi bắt đầu bằng phụ âm, ví dụ 이렇습니다", "빨갰어요", "Đối lập hai người thích hai thứ khác nhau", "저는", "은 sau phụ âm, 는 sau nguyên âm", "저는 한국 사람이에요. 동생은 일본 사람이에요.", "Khi chuyển sang nói về một người hoặc vật khác trong đoạn văn", "누가 왔어요? 저는 왔어요.", "저요.", "지금 어디에 있어요? 학교에요.", "Nhấn mạnh và xác nhận một cách lịch sự khi trả lời ngắn", "저는 학생요.", "요 gắn thẳng vào danh từ, -아/어요 gắn sau động từ hoặc tính từ", "저요.", "그분", "Chủ yếu trong văn viết", "그들", "Gọi tên bạn hoặc lược chủ ngữ", "Anh ấy hoặc cô ấy, trung tính", "사장님을 그라고 불러요.", "누군가 문을 두드렸어요.", "Câu phủ định", "무언가", "뭔가", "아무도 오지 않았어요.", "Đâu đó, nơi nào đó", "Tuy nhiên hoặc nhân tiện, tùy ngữ cảnh", "근데 là dạng nói rút gọn, thân mật, không dùng trong văn viết trang trọng", "그런데", "그런데, 내일 시간 있어요?", "근데, 이 보고서를 검토해 주십시오. (email trang trọng)", "그런데 đứng đầu câu mới, -는데 nối hai vế trong cùng một câu", "Đầu câu, để nối thêm thông tin", "그리고 đứng đầu câu mới, -고 nối hai động từ trong cùng một câu", "그리고", "저는 밥을 먹었어요. 그리고 영화를 봤어요.", "그리고", "비가 와요. 그리고 저는 우산이 없어요.", "대", "잔", "신발 한 켤레", "케이크 두 조각", "물을 두 병 사 왔어요.", "장", "저는 자주 운동해요.", "별로", "별로", "항상, 자주, 보통, 가끔", "저는 전혀 몰라요.", "Trước động từ hoặc sau chủ ngữ", "사용되다", "회의 날짜가 결정됐어요.", "사용돼요", "먹다", "Dạng -어지다 gắn vào 알리다, không phải dạng 되다", "이 책은 도서관에서 판매돼요.", "-다고 해요", "민준이가 내일 온대요.", "-래요", "-재요", "오냬요", "제가 내일 간대요.", "Khi vế trước là sự thật đã xảy ra hoặc đang xảy ra", "비가 오는데도 나갔어요.", "추운데도", "아픈데도", "-는데도 nhấn mạnh sự thật đã xảy ra, -아/어도 dùng cả giả định", "비가 온데도 나갔어요.", "Dù… cũng…", "와도", "만약 비가 와도 가요.", "비싸도", "아파도 학교에 가요.", "-아/어도 dùng cả giả định, -는데도 nhấn mạnh thực tế đã xảy ra", "게다가", "huống chi, huống hồ", "또한 이번 행사는 학생들에게 좋은 기회입니다.", "게다가", "그는 키가 크고 게다가 잘생겼어요.", "điểm thêm vào còn mạnh hơn điểm trước", "오빠", "누나", "tiền bối", "남자가 남자 선배를 '오빠'라고 불러요.", "누나", "với tiền bối ở trường hoặc công ty", "저희 회사", "우리 집", "nói với người ngoài, khiêm tốn về nhóm mình", "고객님, 우리 회사를 찾아 주셔서 감사합니다.", "저희", "우리 thân mật hoặc trong nhóm, 저희 khiêm tốn hoặc với người ngoài", "cuối cùng thì", "그렇긴 한데", "gạt chi tiết sang bên, quay về ý chính", "오래 기다렸지만 결국 버스가 왔어요.", "어쨌든", "thừa nhận ý trước là đúng rồi mới chuyển ý", "quả nhiên, đúng như dự đoán", "chính cái đó đấy", "사실", "역시 너는 잘할 줄 알았어.", "gạt chi tiết, quay về ý chính", "바로", "tác giả", "-실 (phòng)", "주차장", "hội viên", "장소", "nơi chốn", "의성어 (tượng thanh)", "의태어 (tượng hình)", "주룩주룩", "gió nhẹ lay động", "lặp âm tiết và đứng trước động từ", "쿵", "nước ngọt có ga", "món tặng thêm miễn phí", "tự chụp ảnh", "sơn móng tay", "rượu táo, khác nghĩa ở Hàn", "셀카", "나뭇잎", "바닷가", "빗소리", "ghép hai danh từ thuần Hàn", "[빋쏘리] (âm sau đọc căng)", "나뭇잎", "되어요", "안", "thuật lại lời người khác", "chẳng hiểu sao mà thích", "그렇게 되면 돼요.", "Có chuyện gì vậy?", "민수가 어제 영화를 봤다고 했어요.", "선생님이 숙제를 다 했냐고 물으셨어요.", "철수가 영희가 내일 온대요라고 했어요.", "그녀가 내일 갈 거라고 했어요.", "그가 온다고 믿어요.", "책을 읽으라고 했어요.", "부장님", "tôi xin báo cáo ạ", "tiền bối", "과장님", "김 부장, 내일 봐요.", "sẽ thông báo điều gì với cấp trên", "안녕하세요, 저는 김민수입니다.", "Kính gửi anh Kim Minsu", "올림", "Cảm ơn đã đọc thư", "좋은 하루 보내세요.", "ký tên cuối thư, lịch sự", "Khởi đầu là một nửa thành công", "hiểu biết hẹp, ếch ngồi đáy giếng", "Mất bò mới lo làm chuồng", "티끌 모아 태산이라고", "nói lời đẹp thì được đáp lại đẹp", "một công đôi việc", "Lẽ ra nên mang theo ô", "출발할 걸", "Lẽ ra nên học", "갈 걸", "아낄", "내일 갈 걸 그랬어요.", "책을 가져다가 읽었어요.", "과일을 사다가 먹었어요.", "Mang về rồi mới làm việc khác", "학교에 가다가 공부했어요.", "사다가", "책을 가지고 가요.", "Không thua kém", "못지않게", "이 가방은 저 가방과 다름없어요.", "Muốn nói mức độ tương đối so với chuẩn chung", "한층 더", "그는 친구 못지않다 잘해요.", "Dù… cũng… (văn chương)", "바쁜들", "네가 간들 무슨 소용이 있겠어요?", "Văn viết trang trọng, văn chương", "비가 올들 우리는 갈 거예요.", "Dù khó khăn đến mấy cũng đừng bỏ cuộc", "Bảo rằng hãy đi", "자라고", "물을 아껴 쓰라.", "Khẩu hiệu, hướng dẫn viết, văn phong cứng rắn", "선생님은 숙제를 해라고 하셨어요.", "들어라", "Vừa viết vừa…", "부르며", "Vừa là nhà văn vừa là giáo viên", "-(으)며 trang trọng, văn viết; -(으)면서 nói thường", "그녀는 작가면서 교사예요.", "들으며", "Thà… chứ quyết không…", "죽을지언정", "배가 고플지언정 남의 음식을 훔치지 않을 거예요.", "Văn viết trang trọng, nhấn mạnh quyết tâm", "돈을 잃은지언정 자존심은 버리지 않을 거예요.", "힘들지언정", "Chẳng hạn như phim hay sách", "영화라든가 책이라든가", "Thà… còn hơn…", "느니", "이렇게 기다린다든가 차라리 집에 가겠어요.", "집에 있느니 밖에 나가는 게 낫다.", "Khi kết thúc công việc, cảm ơn người đã vất vả", "Đang rời khỏi chỗ làm một lúc", "시간을 내", "회의가 끝나고 부장님께 '수고하셨습니다'라고 인사했어요.", "과장님은 지금 자리 비우셨습니다.", "수고하셨습니다", "Sốt ruột, lo lắng", "Đau lòng, buồn bã", "Ngỡ ngàng đến không nói nên lời", "속이 타요", "그 소식을 듣고 가슴이 아팠어요.", "기가 막혔어요", "Tính, tính chất", "Biến thành, hóa", "책임감", "독자 (người đọc)", "Giới học thuật", "그는 적극적인 사람이에요.", "Không", "Miễn phí", "미완성", "Trái với lẽ thường", "불가능", "이 행사는 불료예요.", "컴퓨터", "버스", "피자", "Viết theo cách phát âm gốc gần nhất", "캄퓨터로 일을 해요.", "커피", "할 수 있어요", "읽은 것", "Viết liền thành một từ", "저는 수영을 할 수 있어요.", "해 보다", "Viết liền với danh từ: 학교에", "Trích dẫn trực tiếp lời nói", "Tên tác phẩm như sách, phim", "Bỏ lửng, ngập ngừng", "Thêm lời giải thích xen vào", "그는 『내일 만나자』라고 말했어요.", "Giữa các từ ngang hàng hoặc trong tên nước ngoài", "Younghee đã đến trường (quá khứ so với lúc nói)", "올 거라고", "Tân ngữ của '알아요' (câu nhúng làm thành phần câu)", "Hai tầng: tin mưa và lời thầy nói", "민수는 영희가 어제 학교에 온다고 했어요.", "그는 내일 갈 거라고 했어요.", "산", "보는", "볼", "예쁜 꽃이 많아요.", "Tôi có nhiều việc phải làm.", "그가 어제 읽은 책은 재미있었어요.", "수영하기", "옴", "가기", "그의 도착함이 중요하다.", "Tôi thích việc đọc sách.", "달리기", "경상도", "전라도", "Bạn đi đâu vậy?", "Đoán ý chính qua từ quen thuộc và ngữ cảnh.", "얼른 오세요 (hãy mau đến; trong bài hát '감수광' thì hiểu là 'hãy mau trở về').", "Chỉ cần nhận biết phương ngữ, không cần nói được.", "Tin đồn lan rất nhanh.", "Gieo gì gặt nấy.", "Nhiều người cùng chỉ huy một việc.", "Lỗi nhỏ không sửa sẽ thành lỗi lớn.", "Kiên trì thì việc khó cũng thành.", "원수는 외나무다리에서 만난다.", "바라 마지않아요", "Văn viết trang trọng, lời chúc, bài phát biểu.", "Hết sức, chân thành…", "여러분의 성공을 바라 마지않아요.", "Tôi hết lòng khâm phục lòng dũng cảm của anh ấy.", "감탄해 마지않아요", "Anh ấy xứng đáng được khen.", "마땅해요", "Người như vậy đáng phải chịu phạt.", "Đánh giá trang trọng ai đáng khen hay đáng phạt.", "그는 상을 받아 마땅해요.", "그는 칭찬을 받아 마땅해요.", "것은", "Điều tôi mong muốn.", "읽은", "필요한 것은 돈이에요.", "Điều khó khăn là việc bắt đầu.", "제가 좋아하는 것은 음악이에요.", "그 책은 내가 읽었어요.", "는", "Bỏ 을/를, gắn 은/는.", "Người đó, tôi biết rõ.", "그 책은 내가 읽었어요.", "Nhấn mạnh đối tượng hoặc đối lập với câu trước.", "Cho dù có đi cũng vô ích.", "온다손 치더라도", "-다손 치더라도", "갔다고 해도", "아무리 노력한다고 해도 안 돼요.", "비가 온다고 해도 경기는 계속돼요.", "Mỉa mai: làm tệ lắm.", "Ngữ điệu và ngữ cảnh trái ngược lời nói.", "Chê là lười, đến muộn.", "Nhận biết trước, chưa chắc thì không dùng.", "참, 정말, 아주 (nhấn mạnh).", "비가 오는데 우산이 없네요. 참 운이 좋네요.", "거대하다", "훌륭하다", "뛰어나다", "커다랗다", "거대한 산이 보여요.", "Mức độ, trang trọng, từ đi kèm.", "Dường như hiện tượng này liên quan đến biến đổi khí hậu.", "-(으)로 사료된다", "Phương pháp này có thể giải quyết vấn đề.", "사료됩니다", "Dùng '확실하다' quá nhiều, khẳng định tuyệt đối.", "이 결과는 두 변수의 관계로 인한 것으로 보여요.", "Chính phủ tuyên bố.", "전했다 là đưa tin lại, 밝혔다 là tuyên bố chính thức.", "Được phân tích là (kết luận từ số liệu).", "Nêu nguồn tin trước, kết luận sau, tránh cảm xúc cá nhân.", "정부는 대책을 마련했다고 밝혔다.", "Đó là phân tích, chưa phải sự thật đã xảy ra.", "Điều 5.", "Căn cứ vào…", "Bản thân người ký/viết.", "Vụ việc đang nói tới.", "의거하여", "Chỉ cần hiểu khi đọc văn bản, câu dài và chính xác.", "Cả tin, dễ bị thuyết phục.", "Kén chọn, tiêu chuẩn cao.", "Quen biết rộng.", "Hào phóng.", "Kín miệng, giữ bí mật tốt.", "귀가 얇아서", "여든까지", "공부하는 습관은 어릴 때부터 길러야 해요. 세 살 버릇 여든까지 가니까요.", "Việc đã rồi, không thể thay đổi", "밥을 먹다가 '지렁이도 밟으면 꿈틀한다.'라고 말했어요.", "믿는 도끼에 발등 찍혔다.", "Bắt đầu hoành tráng, kết thúc nhạt nhẽo", "Một công đôi việc", "동고동락한", "Chuẩn bị trước khi đi du lịch", "유비무환해서 아무것도 준비하지 않았어요.", "동고동락했어요", "Cùng khổ cùng vui", "경제 + 성장", "Vấn đề xã hội", "문화유산", "경제성장이 문화유산입니다.", "인구 증가 속도", "환경보호는 모두의 책임입니다.", "Người nổi bật nhất trong nhóm", "Khen món ăn rất ngon", "Chỉ dùng để hiểu khi đọc mạng, không dùng trong bài thi", "선생님께 '존맛탱이에요.'라고 말했어요.", "갓생", "Tai họa do chính mình chuốc lấy (tự mình gây ra chuyện rắc rối)", "경상도", "제주도", "전라도", "Hỏi lại bằng tiếng chuẩn", "느리고 부드러워요", "방언은 표준어가 아니니까 틀린 말이에요.", "알려져", "Được coi là diễn viên xuất sắc", "여겨진다", "나는 이 책을 좋은 책으로 알려져 있어요.", "알려져 있어요", "Khi nói về cách đánh giá chung của mọi người", "데가", "Có phần thuyết phục", "부족한", "나는 밥을 먹는 데가 있어요.", "이 식당은 음식은 맛있는데 서비스가 아쉬운 데가 있어요.", "Khi nhận xét nhẹ nhàng, không muốn kết luận dứt khoát", "보장", "보상", "결재", "결제", "물건 값을 결재로 냈어요.", "보장", "영향", "여파", "Phạm vi ảnh hưởng của vụ việc lan rộng", "Hậu quả còn lại sau bão", "영향", "여파", "Họa phúc khôn lường", "Thấy vật sinh lòng tham", "Khi trò giỏi hơn thầy", "견물생심이에요", "물건을 보고 갖고 싶어졌어요. 청출어람이에요.", "새옹지마예요", "Việc lớn bắt đầu từ bước nhỏ", "Quá mức cũng không tốt", "동병상련이에요", "Một việc hai lợi", "열심히 공부했더니 성적이 올랐어요. 과유불급이에요.", "온고지신이에요"]; // 612 dap an dung, theo thu tu muc 203..304 x quiz 0..5
const OUT_OF_SCOPE_17 = ["Classical Korean Forms — Recognition (-노라, -니라, -도다, -로다)", "Literary -여 / -여라 / -여서 (Irregular 하- in Elevated Style)", "-노라고 — Trying as Best One Could / Quoting a Solemn Declaration (Literary)", "-(으)리라 / -(으)리니 — Literary Future Assertion / Resolve", "Stylistic Inversion & Focus (Literary / Poetic)", "Long Multi-Clause Subordination (Chained -며, -자, -아/어 + Connective Stacking)", "Topic-Chain Maintenance Across Long Discourse", "Discourse-Level Irony, Sarcasm & Innuendo", "Strategic Register Switching Within a Single Text", "Classical / Hanmun-Influence Recognition (等, 之, 也, 矣 in Modern Texts)", "Classical Humble Markers -옵-, -삽-, -자옵- (Recognition in Old Letters, Prayers, Formal Speeches)", "Literary Korean Style (소설 / 시 Conventions, 시점, 문체 통일)", "Speech Act Chaining (Advanced Politeness Strategies in Negotiation)", "Formal Ceremonial Speeches (축사, 송사, 추모사, 기념사)", "Advanced Negotiation Korean (조심스럽게 말씀드리자면, 한 가지 우려되는 점은)", "Register Selection in Translation Contexts", "Emerging Korean Neologisms (Active Production)"];

console.log("\n== T0: nap ==");
check("T0a nap khong loi", !evalErr, evalErr);
check("T0b TP_GRAMMAR ton tai", Array.isArray(G));
check("T0c TP_STAGES ton tai (8 chang)", Array.isArray(S) && S.length === 8, S && S.length);

console.log("\n== T1: cache sw.js v263 ==");
const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
check("T1a sw.js co ielts-cache-v314 dung 1 lan (SUA 29/11 v268: v267->v268); SUA 11/12 v294: cache v293->v294", (sw.match(/ielts-cache-v314/g) || []).length === 1, (sw.match(/ielts-cache-v266/g) || []).length);
check("T1b sw.js khong con ielts-cache-v262", (sw.match(/ielts-cache-v262/g) || []).length === 0, (sw.match(/ielts-cache-v262/g) || []).length);

console.log("\n== T2: tong so ==");
check("T2a TP_GRAMMAR 305 muc", G.length === 305, G.length);
const qTotal = G.reduce((s, g) => s + (g.quiz || []).length, 0);
check("T2b tong quiz 1830 cau", qTotal === 1830, qTotal);
const exTotal = G.reduce((s, g) => s + (g.examples || []).length, 0);
check("T2c tong vi du 615; SUA 06/12 v285: 606->614 do +8 vi du TP v285 (v285-057/058/060); SUA 15/12 v302: 614->615 do +1 vi du TP-5 muc 27 (gop diem rieng cua muc 54)", exTotal === 615, exTotal);
const lv = {}; G.forEach(g => { lv[g.level] = (lv[g.level] || 0) + 1; });
check("T2d level TOPIK I 107 / I-II 4 / TOPIK II 194", lv["TOPIK I"] === 107 && lv["TOPIK I–II"] === 4 && lv["TOPIK II"] === 194, JSON.stringify(lv));

console.log("\n== T3: 102 muc moi idx 203..304 ==");
const badName = [];
NEW_NAMES.forEach((n, i) => { if (G[203 + i].name !== n) badName.push([203 + i, G[203 + i] && G[203 + i].name, n]); });
check("T3a 102 ten muc moi dung thu tu idx 203..304 (SUA 15/12 v302 TP-6: idx 262 doi ten thanh bai on tap ghi ro 'Ôn tập: 10 tục ngữ hay dùng (đã học ở các mục riêng 98–127)')", badName.length === 0, badName.slice(0, 5));
const badLv = [];
NEW_LEVELS.forEach((l, i) => { if (G[203 + i].level !== l) badLv.push([203 + i, G[203 + i].level, l]); });
const lvNew = {}; NEW_LEVELS.forEach(l => { lvNew[l] = (lvNew[l] || 0) + 1; });
check("T3b 102 cap TOPIK dung (I 42 / II 60)", badLv.length === 0 && lvNew["TOPIK I"] === 42 && lvNew["TOPIK II"] === 60, [badLv.slice(0, 5), lvNew]);
const badShape = [];
G.slice(203).forEach((g, i) => {
  if (!g.examples || (g.examples.length !== 2 && !(203 + i === 277 && g.examples.length === 3))) badShape.push([203 + i, "examples", g.examples && g.examples.length]); // SUA 06/12 v285: g277 co 3 vi du (v285-058: them vi du cho dau moi)
  if (!g.quiz || g.quiz.length !== 6) badShape.push([203 + i, "quiz", g.quiz && g.quiz.length]);
  (g.quiz || []).forEach((q, j) => {
    if (!q.o || q.o.length !== 3 || new Set(q.o).size !== 3) badShape.push([203 + i, "q" + j, "options"]);
    if (!q.why || q.why.length < 10) badShape.push([203 + i, "q" + j, "why<10"]);
    if (typeof q.a !== "number" || q.a < 0 || q.a > 2) badShape.push([203 + i, "q" + j, "a"]);
  });
});
check("T3c moi muc 2 vi du + 6 quiz x 3 lua chon phan biet + why >= 10 ky tu", badShape.length === 0, badShape.slice(0, 8));
const badAns = [];
let ai = 0;
G.slice(203).forEach((g, i) => {
  (g.quiz || []).forEach((q, j) => {
    const runtimeAns = q.o[q.a];
    if (runtimeAns !== NEW_ANSWERS[ai]) badAns.push([203 + i, "q" + j, runtimeAns, NEW_ANSWERS[ai]]);
    ai++;
  });
});
check("T3d 612 dap an dung theo NOI DUNG (runtime o[a] == dap an dung) (SUA 15/12 v302: idx 227 q4 dap an '유월' (TP-4: thang 6) + idx 290 q3 dap an '사료됩니다' (TP-10: RULE khuyen dung dang trang trong))", badAns.length === 0, badAns.slice(0, 8));
// SUA 15/12 v302 (TP-6): muc 262 la bai ON TAP — rule gom 3 cau khung (khong co nguyen van trong explain; explain chua noi dung 10 tuc ngu). Chi cho phep dung 3 cau khung nay cua idx 262, khong phai bia noi dung.
const T3E_RULE_ALLOW_262 = ["Đây là bài ÔN TẬP — các tục ngữ dưới đây đã được dạy kỹ, mỗi tục ngữ một mục riêng (mục 98–127); bài này chỉ nhắc lại để ôn, không dạy mới", "Học nghĩa đen rồi nghĩa bóng, chỉ dùng khi ngữ cảnh phù hợp", "Hai tục ngữ 등잔 밑이 어둡다 và 말 한마디로 천 냥 빚을 갚는다 chỉ xuất hiện trong bài ôn này (không có mục riêng)."];
const badFaith = [];
G.slice(203).forEach((g, i) => {
  if (g.explain.indexOf(g.rule) < 0 && !(203 + i === 262 && T3E_RULE_ALLOW_262.every(s => g.rule.indexOf(s) >= 0))) badFaith.push([203 + i, "rule not in explain"]);
  (g.examples || []).forEach((e, j) => {
    if (g.explain.indexOf(e.t) < 0) badFaith.push([203 + i, "ex" + j + ".t not in explain"]);
    if (g.explain.indexOf(e.s) < 0) badFaith.push([203 + i, "ex" + j + ".s not in explain"]);
  });
});
check("T3e faithfulness: rule + cau vi du co san trong explain (f6) (SUA 15/12 v302 TP-6: tru rule khung bai on tap idx 262 — 3 cau khung da liet ke o T3E_RULE_ALLOW_262)", badFaith.length === 0, badFaith.slice(0, 8));
const joined = G.slice(203).map(g => JSON.stringify(g)).join(" ");
check("T3f khong co chuoi cam Wav2Vec2 trong 102 muc moi", joined.indexOf("Wav2Vec2") < 0);
const allNames = G.map(g => g.name);
check("T3g khong trung ten trong ca 305 muc", new Set(allNames).size === allNames.length, allNames.length - new Set(allNames).size);
check("T3h muc cu 0..202 giu nguyen ten/thu tu (khong dich vi tri)", G[0].name === "입니다 / 입니까" && G[202].name === "마다 — mỗi, cứ (mỗi lần)", [G[0] && G[0].name, G[202] && G[202].name]);
check("T3i 17 diem ngoai pham vi duoc ghi ro loai tru (khong tinh thieu)", OUT_OF_SCOPE_17.length === 17 && OUT_OF_SCOPE_17.every(x => typeof x === "string" && x.length > 5), OUT_OF_SCOPE_17.length);

console.log("\n== T4: lo trinh TP 540 -> 817 buoc ==");
const perStage = S.map(s => s.steps.length);
check("SUA 21/12 v311 run13-fix: ch1 152->153 (bo v428 vao chang 1, L-08 GĐ2); T4a so buoc tung chang 13/153/138/50/139/168/165/155; SUA 19/12 v308: ch1 +8, ch2 +6, ch4 +34, ch5 +52 (SUA 02/12 v275: gom lai van hoa 3/chang 4-7 (dao nguoc v268))", JSON.stringify(perStage) === "[13,153,138,50,139,168,165,155]", perStage);
check("SUA 21/12 v311 run13-fix: tong 980->981 (bo v428 vao chang 1, L-08 GĐ2); T4b tong buoc 981; SUA 19/12 v308: 880->980 (SUA 29/11 v266 W6: +12 van hoa)", perStage.reduce((a, b) => a + b, 0) === 981, perStage.reduce((a, b) => a + b, 0));
const gAll = S.flatMap(s => s.steps.filter(x => x[0] === "g"));
const gNums = gAll.map(x => +x.slice(1)).sort((a, b) => a - b);
check("T4c du 305 g-step (g0..g304), moi muc 1 buoc, khong trung/thieu", gNums.length === 305 && gNums[0] === 0 && gNums[304] === 304 && new Set(gNums).size === 305, [gNums.length, gNums[0], gNums[gNums.length - 1]]);
/* SUA 21/12 v311 run13-fix: thu tu g cu trong chang doi do gom chum tpClusterHalf0910 (GĐ2 L-08, co chu dich — trai tu vung Bresenham de maxRun=4; probe TP 151/0); g-step van dung chang, chi doi thu tu trong chang. Thu tu moi do that runtime 21/12, khop log run13. */
const oldGByStage = [[], ["g1", "g6", "g7", "g0"], ["g2", "g3", "g9", "g8"], ["g11", "g4", "g5", "g10"], ["g12", "g13", "g14", "g15"], ["g18", "g16", "g17", "g19"], ["g20", "g21", "g22", "g23"], ["g27", "g24", "g25", "g26"]];
const badOldG = [];
S.forEach((s, i) => {
  const olds = s.steps.filter(x => x[0] === "g" && +x.slice(1) < 28);
  if (JSON.stringify(olds) !== JSON.stringify(oldGByStage[i])) badOldG.push([i, olds, oldGByStage[i]]);
});
check("T4d 28 g-step cu van dung chang + dung thu tu moi theo gom chum (SUA 21/12 v311 run13-fix: xem ghi chu o oldGByStage)", badOldG.length === 0, badOldG);
/* SUA 21/12 v311 run13-fix: buoc dau chang 1 nay la v428 — hook P2c unshift bo "Chao hoi va gioi thieu" len dau chang 1 (chu dich L-08 GĐ2); cac chang khac giu nguyen. */
const firstSteps = ["h0", "v428", "v2", "v5", "v120", "v140", "v160", "v180"];
const lastSteps = ["k0", "k1", "k2", "m0", "m1", "m2", "m3", "m4"];
const badEnds = [];
S.forEach((s, i) => {
  if (s.steps[0] !== firstSteps[i]) badEnds.push([i, "first", s.steps[0]]);
  if (s.steps[s.steps.length - 1] !== lastSteps[i]) badEnds.push([i, "last", s.steps[s.steps.length - 1]]);
});
check("T4e buoc dau + buoc cuoi (kiem tra/mock) moi chang khong doi (SUA 21/12 v311 run13-fix: dau chang 1 v0->v428, xem ghi chu o firstSteps)", badEnds.length === 0, badEnds);
function maxRun(ids) { let b = 0, r = 0, p = null; for (const x of ids) { const k = x[0]; r = k === p ? r + 1 : 1; p = k; b = Math.max(b, r); } return b; }
const badRun = [];
S.forEach((s, i) => { const m = maxRun(s.steps); if (m > 6) badRun.push([i, m]); });
check("T4f dan xen: maxRun <= 6 moi chang", badRun.length === 0, badRun);
const badWin = [];
S.forEach((s, i) => {
  const ks = s.steps.map(x => x[0]);
  for (let j = 0; j + 10 <= ks.length; j++) if (new Set(ks.slice(j, j + 10)).size < 2) { badWin.push([i, j]); break; }
});
check("T4g moi cua so 10 buoc co >= 2 loai buoc", badWin.length === 0, badWin);
check("T4h chang 3 co l68/l69 cua DOT18 (runtime 46 = literal 44 + 2)", S[3].steps.indexOf("l68") >= 0 && S[3].steps.indexOf("l69") >= 0, S[3].steps.length);

console.log("\n== KET QUA: " + total + " checks, " + fails + " FAIL ==");
process.exit(fails ? 1 : 0);