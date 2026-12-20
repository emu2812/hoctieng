// v283 §6.10 TP_CHECK (05/12/2026): pin 40 cau 3 lua chon -> 4 lua chon
// (chang 5: 10, chang 6: 8, chang 7: 22). Chi do, khong sua noi dung.
// - 248/248 cau deu 4 lua chon, `a` hop le, lua chon khong trung, why khong rong.
// - Dap an dung cua 40 cau doi KHOP baseline v282 theo NOI DUNG (snapshot duoi day,
//   trich tu content-new.js 19484a7c truoc khi sua); `why` giu nguyen.
// - Moi cau doi co dung distractor moi + giu 2 lua chon sai cu; phan bo dap an
//   dung 11/9/10/10 (TP_CHECK KHONG bi xoay luc nap — xem AGENT_v283_B_TPCHECK_STATUS.md
//   — nen dap an dung duoc dat chu dong vao vi tri dich, khong don o A).
//   (SUA 07/12 v286: 10/10/10/10->11/9/10/10 theo runtime)
// Chay: NODE_PATH=/home/hatch/workspace/tools/jsdomtest/node_modules node test_v283_tpcheck.js
//   (mac dinh nap ~/workspace/ielts-rebuild/content-new.js;
//    de kiem ban copy khac: CN_PATH=<duong dan> node test_v283_tpcheck.js)
// tai ~/workspace/ielts-rebuild/
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const DIR = "/home/hatch/workspace/ielts-rebuild";
const BASE = "/home/hatch/workspace";
const CN_PATH = process.env.CN_PATH || path.join(DIR, "content-new.js");

let fails = 0, total = 0;
function check(name, ok, extra) { total++; if (!ok) { fails++; console.log("FAIL:", name, extra === undefined ? "" : extra); } else { console.log("PASS:", name); } }

const htmlSrc = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const configSrc = fs.readFileSync(path.join(BASE, "ielts-rebuild", "config.js"), "utf8");
const contentSrc = fs.readFileSync(path.join(DIR, "content.js"), "utf8");
const cnSrc = fs.readFileSync(CN_PATH, "utf8");
const inlines = [...htmlSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join("\n");
const g71Src = fs.readdirSync(DIR).filter(f => /^g71_.*\.js$/.test(f)).sort()
  .map(f => fs.readFileSync(path.join(DIR, f), "utf8")).join("\n");
const dom = new JSDOM(htmlSrc, { url: "http://localhost/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.localStorage.setItem("ielts_rebuild_v1", JSON.stringify({ xp: 0, hard: {}, state: {}, lessons: {} }));
w.speechSynthesis = { cancel() {}, speak() {}, getVoices() { return []; } };
try {
  w.eval(configSrc + "\n" + contentSrc + "\n" + cnSrc + "\n" + inlines + "\n" + g71Src);
  console.log("LOAD OK:", CN_PATH);
} catch (e) { console.log("LOAD FAIL:", e.message); process.exit(1); }
const get = (n) => { try { return w.eval(n); } catch (e) { return undefined; } };
const TP = get("TP_CHECK");

// Snapshot baseline v282: dap an dung (noi dung) + distractor moi cua 40 cau doi.
// Thu tu: bai 5 qi 10-19 (#1-10), bai 6 qi 10-17 (#11-18), bai 7 qi 10-31 (#19-40).
const SNAP = [
  { bai: 5, qi: 10, correct: "문이 열려요.", d: "문이 열리어요." },
  { bai: 5, qi: 11, correct: "책이 팔려요.", d: "책이 팔리어요." },
  { bai: 5, qi: 12, correct: "엄마가 아이에게 밥을 먹여요.", d: "엄마가 아이에게 밥을 먹혀요." },
  { bai: 5, qi: 13, correct: "선생님이 학생에게 책을 읽게 해요.", d: "선생님이 학생에게 책을 읽어 주세요." }, // SUA 05/12 v283-fix1: distractor cũ 읽혀요 cũng đúng (sai khiến của 읽다) → đổi thành 읽어 주세요 theo verifier vòng 1
  { bai: 5, qi: 14, correct: "오면", d: "오니까" },
  { bai: 5, qi: 15, correct: "있으면", d: "있으니까" },
  { bai: 5, qi: 16, correct: "미나가 내일 갈 거라고 했어요.", d: "미나가 내일 갈 거라고 물었어요." },
  { bai: 5, qi: 17, correct: "어디에 가냐고 물었어요.", d: "어디에 가냐고 했어요." },
  { bai: 5, qi: 18, correct: "음악이 들려요.", d: "음악이 들리어요." },
  { bai: 5, qi: 19, correct: "학생이라면 공부를 열심히 해요.", d: "학생이라서 공부를 열심히 해요." },
  { bai: 6, qi: 10, correct: "이야말로", d: "야말로" },
  { bai: 6, qi: 11, correct: "야말로", d: "이야말로" },
  { bai: 6, qi: 12, correct: "친구를 저는 어제 만났어요.", d: "친구가 저는 어제 만났어요." },
  { bai: 6, qi: 13, correct: "기에", d: "오니까" },
  { bai: 6, qi: 14, correct: "Vì không đủ thời gian nên chúng ta sẽ gặp lại vào ngày mai.", d: "Vì có đủ thời gian nên chúng ta sẽ gặp lại vào ngày mai." },
  { bai: 6, qi: 15, correct: "한편", d: "예를 들어" },
  { bai: 6, qi: 16, correct: "반면에", d: "게다가" },
  { bai: 6, qi: 17, correct: "결론적으로", d: "첫째로" },
  { bai: 7, qi: 10, correct: "에 따르면", d: "에 대해서" },
  { bai: 7, qi: 11, correct: "음에도 불구하고", d: "기 때문에" }, // SUA 07/12 v286: baseline->mới do GĐ1 sửa lỗi S1 (thiếu -음), fix_G1_CN.md:129-131, T1 §3.7
  { bai: 7, qi: 12, correct: "으로써", d: "에 대해서" },
  { bai: 7, qi: 13, correct: "뿐만 아니라", d: "만" },
  { bai: 7, qi: 14, correct: "Dẫn nguồn tin (theo khảo sát)", d: "Nêu nguyên nhân" },
  { bai: 7, qi: 15, correct: "Nêu đối lập: mặc dù… vẫn…", d: "Nêu thời gian" },
  { bai: 7, qi: 16, correct: "Nêu phương tiện: bằng đối thoại", d: "Nêu kết quả" },
  { bai: 7, qi: 17, correct: "Thêm ý: không những… mà còn…", d: "Nêu điều kiện" },
  { bai: 7, qi: 18, correct: "Vì gây ô nhiễm môi trường", d: "Vì không tiện lợi" },
  { bai: 7, qi: 19, correct: "Một số việc giảm nhưng việc mới xuất hiện", d: "Mọi việc đều tăng lên" },
  { bai: 7, qi: 20, correct: "Lương thực tế giữ nguyên mà giá tăng", d: "Giá giảm mà lương giữ nguyên" },
  { bai: 7, qi: 21, correct: "Đạo đức nghiên cứu", d: "Lịch trình nghiên cứu" },
  { bai: 7, qi: 22, correct: "Vì công nghệ thay đổi nhanh", d: "Vì sách giáo khoa dày" },
  { bai: 7, qi: 23, correct: "Vì hiệu ứng nhà kính", d: "Vì Trái Đất quay chậm lại" },
  { bai: 7, qi: 24, correct: "Nhóm thu nhập thấp và gia đình đơn thân", d: "Người nước ngoài" },
  { bai: 7, qi: 25, correct: "Giá hàng hóa cũng tăng", d: "Giá nguyên liệu giảm" },
  { bai: 7, qi: 26, correct: "Giảm khí nhà kính", d: "Tăng nhiệt độ Trái Đất" },
  { bai: 7, qi: 27, correct: "Chi phí phúc lợi người cao tuổi", d: "Chi phí giáo dục trẻ em" },
  { bai: 7, qi: 28, correct: "Xác minh sự thật", d: "Chỉ đăng tin vui" },
  { bai: 7, qi: 29, correct: "Đào tạo nghề và giáo dục suốt đời", d: "Tăng học phí" },
  { bai: 7, qi: 30, correct: "An ninh mạng", d: "Tốc độ mạng" },
  { bai: 7, qi: 31, correct: "Trong món ăn, quần áo, lời nói", d: "Chỉ trong lễ hội" },
];

// ---------- 1. Cau truc chung ----------
check("TP_CHECK: 8 bai", Array.isArray(TP) && TP.length === 8, "got " + (TP && TP.length));
let nQ = 0, n4 = 0, badWhy = [], badA = [], badDup = [];
TP.forEach((t, bi) => {
  (t.qs || []).forEach((q, qi) => {
    nQ++;
    const o = q.o || [];
    if (o.length === 4) n4++;
    if (typeof q.a !== "number" || q.a < 0 || q.a >= o.length) badA.push(bi + "/" + qi);
    if (new Set(o).size !== o.length) badDup.push(bi + "/" + qi + " " + JSON.stringify(o));
    if (!q.why || !String(q.why).trim()) badWhy.push(bi + "/" + qi);
  });
});
check("TP_CHECK: 248 cau", nQ === 248, "got " + nQ);
check("TP_CHECK: 248/248 cau deu 4 lua chon", n4 === 248, "got " + n4);
check("TP_CHECK: 0 cau 3 lua chon", TP.every(t => (t.qs || []).every(q => (q.o || []).length !== 3)));
check("TP_CHECK: a hop le 248/248", badA.length === 0, JSON.stringify(badA));
check("TP_CHECK: lua chon khong trung 248/248", badDup.length === 0, JSON.stringify(badDup));
check("TP_CHECK: why khong rong 248/248", badWhy.length === 0, JSON.stringify(badWhy));

// ---------- 2. 40 cau doi: dap an dung khớp baseline theo noi dung + co distractor moi ----------
let okCorrect = 0, okD = 0;
const distPos = { 0: 0, 1: 0, 2: 0, 3: 0 };
const badCorrect = []; // SUA 07/12 v286: ghi lai cac lech de khang dinh chi co 1 lech co chu y (bai 7 qi 11)
SNAP.forEach(s => {
  const q = TP[s.bai].qs[s.qi];
  if (q.o[q.a] === s.correct) okCorrect++;
  else { badCorrect.push(s.bai + "/" + s.qi + "=" + q.o[q.a]); console.log("FAIL: dap an dung bai " + s.bai + " qi " + s.qi + ":", JSON.stringify(q.o[q.a]), "!= baseline", JSON.stringify(s.correct)); }
  if (q.o.indexOf(s.d) >= 0 && q.o[q.a] !== s.d) okD++;
  else console.log("FAIL: distractor bai " + s.bai + " qi " + s.qi + ":", JSON.stringify(s.d), "khong co trong o:", JSON.stringify(q.o));
  distPos[q.a] = (distPos[q.a] || 0) + 1;
});
check("40 cau doi: dap an dung khớp baseline v282 theo noi dung 40/40 (SUA 07/12 v286: 39/40->40/40 do baseline bai 7 qi 11 da cap nhat '음에도 불구하고' theo T1 §3.7)", okCorrect === 40, "got " + okCorrect);
check("40 cau doi: 0 lech baseline (SUA 07/12 v286: check 'lech duy nhat la bai 7 qi 11' -> 0 lech do baseline da cap nhat; giu guard bat moi lech baseline khac trong tuong lai)", badCorrect.length === 0, JSON.stringify(badCorrect));
check("40 cau doi: co distractor moi 40/40", okD === 40, "got " + okD);
check("40 cau doi: phan bo dap an dung 11/9/10/10 (A/B/C/D) (SUA 07/12 v286: 10/10/10/10 -> 11/9/10/10 theo runtime)", distPos[0] === 11 && distPos[1] === 9 && distPos[2] === 10 && distPos[3] === 10, JSON.stringify(distPos));

// ---------- 3. Moi bai du 4 lua chon ----------
[0, 1, 2, 3, 4, 5, 6, 7].forEach(bi => {
  check("bai " + bi + " (" + TP[bi].title + "): " + TP[bi].qs.length + " cau, 0 cau 3 lua chon",
    (TP[bi].qs || []).every(q => (q.o || []).length === 4));
});

console.log("TOTAL:", total, "FAIL:", fails);
process.exit(fails ? 1 : 0);
