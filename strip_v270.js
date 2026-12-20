/* stripV270 — SUA 01/12 v270: strip thay doi v270 truoc khi so v202 voi
   backup-v201-pre. Sinh TU DONG tu rest diff that (xem scratch-v270/strip_v270/build_strip_v270.js):
   rest diff that chi co 10 hunk: (1) pick 不忙 chen o rest 1431 (lam lech vi tri
   55.576 dong sau do — hieu ung day chuyen, khong phai 55k dong doi); (2)-(9) 8 cau
   readingMock V7 _50/_60 doi dang (rest 17030-17120); (10) duoi file — khoi 5 bai ZH
   V13 nam NGOAI cua so so sanh (sau dong rest cuoi cua BAK) nen khong gay lech v202,
   nhung van loai de strip day du thay doi v270. CardDiff = 0 truoc strip.
   12 cap MAP dong 1:1 (CUR -> BAK, khoa = normKey268(dong tho CUR)):
   C(d) dong 不多 tra dau phay; C(e) [30,11] err, src 对/起 (1 cap xu ly ca 2 dong
   giong het), the ZH_VOCAB_EXPAND (pinyin da bi stripVal202 blank nen luong gia);
   G V7: 8 cau _50/_60 doi dang (2 cau _65/_75 KHONG strip — khoi MOCKREAD_65/75 da
   bi stripV265 loai truoc khi stripV270 chay).
   Dong chen loai rieng: pick 不忙 (1 dong, theo khoa) + khoi 5 bai ZH V13 (70 dong
   tho, theo marker [MARKER v270-g-v13]). Dong note 起 KHONG co trong MAP — xu ly
   bang NGU CANH: chi doi dong note moi thanh note rong khi dung ngay sau dong src
   对不起 (dong note tran "note": "", xuat hien nhieu lan nen MAP theo dong tran se sai).
   Comment A (v270, 7 -> 17 dong) KHONG strip — stripV210ins da loai toan khoi
   TP_STROKES + TP_WRITE_VIDEOS truoc khi stripV270 chay.
   Ap ca 2 phia: BAK khong co khoa CUR/drop/marker nen no-op (da kiem bang assert luc sinh). */
const V270_MAP = {"{kind:\"pick\",han:\"不多\",py:\"\",read:\"bù duō\",vi:\"không nhiều\",opts:[\"bú duō\",\"bù duō\"],a:1,why:\"不 đứng trước 多 (thanh 1) nên vẫn đọc bù.\"},":"    { kind: \"pick\", han: \"不多\", py: \"bù duō\", read: \"bù duō\", vi: \"không nhiều\", opts: [\"bú duō\", \"bù duō\"], a: 1, why: \"不 đứng trước 多 (thanh 1) nên vẫn đọc bù.\" }","[30,11,\"Dùng khi xin lỗi (对不起，我迟到了).\",\"对不起 đọc duìbùqǐ — 不 đứng trước thanh 3 (起 qǐ) nên vẫn đọc bù; viết thanh gốc duìbùqǐ (起 đọc nhẹ khi nói).\"],":"[30,11,\"Dùng khi xin lỗi (对不起，我迟到了).\",\"对不起 đọc duìbúqǐ — 不 đứng trước thanh 3 (起 qǐ) thì đọc thành thanh 2 'bú', nhưng viết vẫn là 'bù' (duìbùqǐ).\"],","\"src\":\"Trong từ 对不起 (duìbùqǐ — xin lỗi)\",":"    \"src\": \"Trong từ 对不起 (duìbuqǐ — xin lỗi)\",","{han:\"对不起\",pinyin:\"\",vi:\"xin lỗi\",col:\"对不起\",ex:\"对不起，我迟到了。\",exv:\"Xin lỗi, tôi đến muộn.\"},":"  { han: \"对不起\", pinyin: \"duìbuqǐ\", vi: \"xin lỗi\", col: \"对不起\", ex: \"对不起，我迟到了。\", exv: \"Xin lỗi, tôi đến muộn.\" },","{\"type\":\"YNNG\",\"q\":\"The writer believes that bargaining at the market is an unfriendly part of shopping.\",\"o\":[\"Yes\",\"No\",\"Not Given\"],\"options\":[\"Yes\",\"No\",\"Not Given\"],\"a\":1,\"why\":\"Đoạn D: mặc cả là cuộc trò chuyện thân thiện, cả hai bên đều thích — 'Both sides enjoy this friendly talk, and nobody feels angry when the bargaining ends' — nên tác giả không cho rằng mặc cả là điều khó chịu; đáp án là No.\"},":"{\"type\":\"MC\",\"q\":\"Giá ở chợ so với siêu thị thế nào?\",\"o\":[\"Thấp hơn, nhưng người mua vẫn thích mặc cả.\",\"Cao hơn nhiều.\",\"Bằng nhau.\",\"Không được mặc cả.\"],\"options\":[\"Thấp hơn, nhưng người mua vẫn thích mặc cả.\",\"Cao hơn nhiều.\",\"Bằng nhau.\",\"Không được mặc cả.\"],\"a\":0,\"why\":\"Đoạn D: giá thấp hơn siêu thị, người mua vẫn thích mặc cả.\"},","{\"type\":\"MATCH\",\"q\":\"Who held the back of Minh's bicycle and ran behind him on his first day of practice?\",\"o\":[\"Minh's mother\",\"Minh's father\",\"Minh's friend\",\"Linh\"],\"options\":[\"Minh's mother\",\"Minh's father\",\"Minh's friend\",\"Linh\"],\"a\":1,\"why\":\"Đoạn B: 'His father held the back of the bicycle and ran behind him' — người giữ xe và chạy theo sau Minh ngày đầu tiên là bố của Minh.\"},":"{\"type\":\"MC\",\"q\":\"Mẹ Minh làm gì trong lúc Minh tập ở công viên?\",\"o\":[\"Ngồi trên ghế, xem và chụp ảnh nụ cười tự hào của Minh.\",\"Chạy theo giữ xe.\",\"Dạy Minh đạp xe.\",\"Đi mua đồ.\"],\"options\":[\"Ngồi trên ghế, xem và chụp ảnh nụ cười tự hào của Minh.\",\"Chạy theo giữ xe.\",\"Dạy Minh đạp xe.\",\"Đi mua đồ.\"],\"a\":0,\"why\":\"Đoạn D: mẹ ngồi ghế xem và chụp ảnh.\"},","{\"answer\":\"\",\"q\":\"Complete the sentence. In the evenings, some families read together instead of watching television all ___.\",\"type\":\"SC\",\"why\":\"Đoạn D: 'some families read together instead of watching television all night' — các gia đình đọc sách cùng nhau buổi tối thay vì xem ti-vi suốt đêm.\"},":"{\"type\":\"MC\",\"q\":\"Thư viện đã thay đổi làng như thế nào?\",\"o\":[\"Trẻ nói chuyện về sách ở trường, ngôn ngữ tiến bộ; một số gia đình buổi tối cùng đọc sách thay vì xem ti vi cả đêm.\",\"Trẻ không còn đi học.\",\"Mọi người bỏ xem ti vi hoàn toàn.\",\"Làng trở thành thành phố.\"],\"options\":[\"Trẻ nói chuyện về sách ở trường, ngôn ngữ tiến bộ; một số gia đình buổi tối cùng đọc sách thay vì xem ti vi cả đêm.\",\"Trẻ không còn đi học.\",\"Mọi người bỏ xem ti vi hoàn toàn.\",\"Làng trở thành thành phố.\"],\"a\":0,\"why\":\"Đoạn D nêu các thay đổi nhỏ nhưng thật.\"},","{\"answer\":\"\",\"q\":\"Complete the sentence. The library needs more books, especially for ___.\",\"type\":\"COMP\",\"why\":\"“It needs more books, especially for teenagers, and the roof leaks when it rains heavily” — đoạn E nói thư viện cần thêm sách, nhất là cho thanh thiếu niên, và mái nhà bị dột khi mưa to, nên đáp án cuối cùng là đúng.\"},":"{\"type\":\"MC\",\"q\":\"Thư viện cần thêm sách cho đối tượng nào, và mái nhà bị sao khi mưa to?\",\"o\":[\"Cho thanh thiếu niên; mái dột khi mưa to.\",\"Cho trẻ nhỏ; mái sập.\",\"Cho người già; mái không sao.\",\"Cho giáo viên; mái mới sửa.\"],\"options\":[\"Cho thanh thiếu niên; mái dột khi mưa to.\",\"Cho trẻ nhỏ; mái sập.\",\"Cho người già; mái không sao.\",\"Cho giáo viên; mái mới sửa.\"],\"a\":0,\"why\":\"Đoạn E: cần sách cho thanh thiếu niên, mái dột khi mưa to.\"},","{\"type\":\"YNNG\",\"q\":\"The writer believes that trees alone can solve all health problems in a city.\",\"o\":[\"Yes\",\"No\",\"Not Given\"],\"options\":[\"Yes\",\"No\",\"Not Given\"],\"a\":1,\"why\":\"Đoạn B: 'trees alone cannot solve all health problems' — tác giả nói rõ cây xanh một mình không giải quyết được mọi vấn đề sức khỏe, nên đáp án là No.\"},":"{\"type\":\"MC\",\"q\":\"Cây được trồng ưu tiên ở đâu?\",\"o\":[\"Gần trường học, bệnh viện và trạm xe buýt, nơi bóng mát giúp nhiều người nhất.\",\"Chỉ ở khu giàu có.\",\"Chỉ trong công viên lớn.\",\"Ở mọi nơi như nhau.\"],\"options\":[\"Gần trường học, bệnh viện và trạm xe buýt, nơi bóng mát giúp nhiều người nhất.\",\"Chỉ ở khu giàu có.\",\"Chỉ trong công viên lớn.\",\"Ở mọi nơi như nhau.\"],\"a\":0,\"why\":\"Đoạn D: trồng gần trường, bệnh viện, trạm xe buýt.\"},","{\"type\":\"MATCH\",\"q\":\"Who tends to keep their customers, according to paragraph D?\",\"o\":[\"Sellers who answer questions quickly and honestly\",\"Sellers who hide problems\",\"Sellers who offer the lowest prices\",\"Sellers who sell only in live streams\"],\"options\":[\"Sellers who answer questions quickly and honestly\",\"Sellers who hide problems\",\"Sellers who offer the lowest prices\",\"Sellers who sell only in live streams\"],\"a\":0,\"why\":\"Đoạn D: 'Sellers who answer questions quickly and honestly tend to keep their customers, while sellers who hide problems lose them fast' — người bán trả lời nhanh và trung thực giữ được khách.\"},":"{\"type\":\"MC\",\"q\":\"Người ta vẫn muốn làm gì trước khi mua thứ đắt tiền?\",\"o\":[\"Sờ vào quần áo, nếm thử đồ ăn, nói chuyện với người bán.\",\"Chỉ xem ảnh.\",\"Chỉ đọc đánh giá.\",\"Không cần xem gì.\"],\"options\":[\"Sờ vào quần áo, nếm thử đồ ăn, nói chuyện với người bán.\",\"Chỉ xem ảnh.\",\"Chỉ đọc đánh giá.\",\"Không cần xem gì.\"],\"a\":0,\"why\":\"Đoạn E: người ta vẫn muốn chạm, nếm, nói chuyện trước khi mua đồ đắt.\"},","{\"answer\":\"\",\"q\":\"Complete the sentence. A tired student may read the same page three times and still not ___ it.\",\"type\":\"SC\",\"why\":\"Đoạn C: 'A tired student may read the same page three times and still not understand it' — học sinh mệt có thể đọc cùng một trang ba lần mà vẫn không hiểu.\"},":"{\"type\":\"MC\",\"q\":\"Giáo viên thường nhận thấy học sinh ngủ quá ít có xu hướng gì?\",\"o\":[\"Đi muộn, quên bài tập, cãi nhau với bạn.\",\"Đi sớm, làm đủ bài.\",\"Học giỏi hơn.\",\"Không có khác biệt.\"],\"options\":[\"Đi muộn, quên bài tập, cãi nhau với bạn.\",\"Đi sớm, làm đủ bài.\",\"Học giỏi hơn.\",\"Không có khác biệt.\"],\"a\":0,\"why\":\"Đoạn C: giáo viên nhận thấy các xu hướng này.\"},","{\"answer\":\"\",\"q\":\"Complete the sentence. When school starts very early, many teenagers are forced to wake up before their brains are ___.\",\"type\":\"COMP\",\"why\":\"“many teenagers are forced to wake up before their brains are ready, so their first lessons are less useful” — đoạn D nói khi trường bắt đầu rất sớm, nhiều em bị buộc dậy trước khi não sẵn sàng nên các tiết đầu kém hiệu quả, nên đáp án thứ hai là đúng.\"},":"{\"type\":\"MC\",\"q\":\"Khi trường bắt đầu rất sớm, điều gì xảy ra với thanh thiếu niên?\",\"o\":[\"Nhiều em bị buộc dậy trước khi não sẵn sàng, nên các tiết đầu kém hiệu quả.\",\"Các em học tốt hơn.\",\"Các em ngủ đủ.\",\"Không có ảnh hưởng.\"],\"options\":[\"Nhiều em bị buộc dậy trước khi não sẵn sàng, nên các tiết đầu kém hiệu quả.\",\"Các em học tốt hơn.\",\"Các em ngủ đủ.\",\"Không có ảnh hưởng.\"],\"a\":0,\"why\":\"Đoạn D: dậy trước khi não sẵn sàng làm tiết đầu kém hiệu quả.\"},"};
const V270_PICK_KEY = "{kind:\"pick\",han:\"不忙\",py:\"\",read:\"bù máng\",vi:\"không bận\",opts:[\"bú máng\",\"bù máng\"],a:1,why:\"不 đứng trước 忙 (thanh 2) nên vẫn đọc bù — chỉ trước thanh 4 mới thành bú.\"}"; /* khoa dong pick 不忙 chen (tinh luc sinh) */
const V270_NOTE_NEW = "    \"note\": \"Trong từ 对不起, 起 đọc nhẹ khi nói.\",";
const V270_NOTE_OLD = "    \"note\": \"\",";
const V270_SRC_OLD = "    \"src\": \"Trong từ 对不起 (duìbuqǐ — xin lỗi)\",";
const V270_G_IDS = ["v270-s5-read-tiankong-1","v270-s5-read-tiankong-2","v270-s1-read-pic-1","v270-s1-read-pic-2","v270-s2-read-pic-1"];

function stripV270(lines, normLine202) {
  let out = lines.slice();
  /* (a) Loai khoi 5 bai ZH V13 theo marker (vi tri, truoc khi MAP — khoi nam
     ngay sau push s6-changcheng, ket thuc o dong ');' dau tien; dong trong
     ngay truoc marker cung la dong chen). Khong thay marker -> giu nguyen. */
  let gStart = -1;
  for (let i = 0; i < out.length; i++) {
    if (out[i].indexOf('// [v270 G V13] HSK5') >= 0) { if (gStart >= 0) { gStart = -2; break; } gStart = i; }
  }
  if (gStart >= 0) {
    let gEnd = -1;
    for (let j = gStart + 1; j < out.length; j++) { if (out[j].trim() === ');') { gEnd = j; break; } }
    if (gEnd > gStart) {
      const blockTxt = out.slice(gStart, gEnd + 1).join('\n');
      const okIds = V270_G_IDS.every(function (id) { return blockTxt.indexOf(id) >= 0; });
      if (okIds && gEnd - gStart + 1 >= 60 && gEnd - gStart + 1 <= 80) {
        const from = (gStart > 0 && out[gStart - 1].trim() === '') ? gStart - 1 : gStart;
        out.splice(from, gEnd - from + 1);
      }
    }
  }
  /* (b) MAP 1:1 + loai dong pick 不忙 chen (theo khoa). */
  const keys = out.map(function (L) { return normLine202(L); });
  const res = [];
  for (let k = 0; k < out.length; k++) {
    if (keys[k] === V270_PICK_KEY) continue;
    res.push(V270_MAP[keys[k]] !== undefined ? V270_MAP[keys[k]] : out[k]);
  }
  out = res;
  /* (c) Dong note 起 theo NGU CANH: chi doi dong note moi thanh note rong khi
     dung ngay sau dong src 对不起 (luc nay da map ve dang cu). Dong note tran
     '"note": "",' xuat hien nhieu lan nen khong MAP truc tiep. */
  const noteKey = normLine202(V270_NOTE_NEW);
  const srcKey = normLine202(V270_SRC_OLD);
  for (let k = 1; k < out.length; k++) {
    if (normLine202(out[k]) === noteKey && normLine202(out[k - 1]) === srcKey) out[k] = V270_NOTE_OLD;
  }
  return out;
}
module.exports = { stripV270: stripV270 };
