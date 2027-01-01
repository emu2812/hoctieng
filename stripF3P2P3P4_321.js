// stripF3P2P3P4_321.js — SUA v335 (audit de thi that S1-03/F3): dich nguoc q/o luyen P2/P3/P4 (EN->VI) de so prefix TC_LISTEN voi backup.
// Ly do: F3 chuyen 7 muc pilot (5 P2 + 1 P3 + 1 P4, 11 cau) sang cau hoi + dap an tieng Anh theo dung dang de TOEIC that;
// stripOpt4_266 so lua chon voi backup (tieng Viet) nen can dich nguoc truoc khi so, nhu stripF3P7_315.js (v315 F3) da lam cho P7.
// Map theo (title, chi so cau hoi); cap EN/VI doi chieu theo noi dung (khong theo chi so, vi F3 xep lai thu tu dap an cho can bang).
// SUA 31/12 rerun-3112: 5 muc P2 con khoi phuc ca script ve dang backup (script goc chua cau tra loi,
// nhap hien tai da rut gon chi con cau hoi — lech co san truoc F3, check (6) tren nhap goc qua nho phan loai L1,
// nhung sau F3 isL1 khong khop nua vi q/o da sang EN) + 1 why ("Hoi-dap: gio hop" Q0). Tinh tu backup vs goc.
// Kiem chung: gen_strip_module.js doi chieu tung chuoi voi ban goc + ban sua + backup; probe_fix.js muc 8/8b.
// Khong sua du lieu web; chi chuan hoa phia test.
const MAP = {
  "Hỏi–đáp: giờ họp": [
    {
      "q": [
        "When will the meeting start?",
        "Cuộc họp bắt đầu lúc nào?"
      ],
      "o": [
        [
          "At 2 p.m.",
          "Lúc 2 giờ chiều."
        ],
        [
          "At 10 a.m.",
          "Lúc 10 giờ sáng."
        ],
        [
          "At 3 p.m.",
          "Lúc 3 giờ chiều."
        ]
      ]
    }
  ],
  "Hỏi–đáp: báo cáo ở đâu": [
    {
      "q": [
        "Where is the sales report?",
        "Báo cáo bán hàng ở đâu?"
      ],
      "o": [
        [
          "At Lan's house.",
          "Ở nhà của Lan."
        ],
        [
          "On my desk, next to the printer.",
          "Trên bàn, cạnh máy in."
        ],
        [
          "In the meeting room.",
          "Trong phòng họp."
        ]
      ]
    }
  ],
  "Hỏi–đáp: ai đón khách": [
    {
      "q": [
        "Who will pick up the client at the airport?",
        "Ai sẽ đón khách ở sân bay?"
      ],
      "o": [
        [
          "Mr. Nam will.",
          "Anh Nam."
        ],
        [
          "Ms. Lan will.",
          "Cô Lan."
        ],
        [
          "The director will.",
          "Giám đốc."
        ]
      ]
    }
  ],
  "Hỏi–đáp: vì sao bay trễ": [
    {
      "q": [
        "Why was the flight delayed?",
        "Vì sao chuyến bay bị trễ?"
      ],
      "o": [
        [
          "Because of heavy rain.",
          "Vì mưa lớn."
        ],
        [
          "Because the plane broke down.",
          "Vì máy bay hỏng."
        ],
        [
          "Because there were not enough pilots.",
          "Vì thiếu phi công."
        ]
      ]
    }
  ],
  "Hỏi–đáp: giờ mở cửa": [
    {
      "q": [
        "What time does the library open?",
        "Thư viện mở cửa lúc nào?"
      ],
      "o": [
        [
          "At 10 a.m. on Sundays.",
          "10 giờ sáng chủ nhật."
        ],
        [
          "At 9 a.m. from Monday to Saturday.",
          "9 giờ sáng, từ thứ Hai đến thứ Bảy."
        ],
        [
          "At 8 a.m. every day.",
          "8 giờ sáng mỗi ngày."
        ]
      ]
    }
  ],
  "Hội thoại: dời lịch họp": [
    {
      "q": [
        "When was the meeting moved to?",
        "Cuộc họp được dời sang khi nào?"
      ],
      "o": [
        [
          "Thursday morning.",
          "Sáng thứ Năm."
        ],
        [
          "Monday morning.",
          "Sáng thứ Hai."
        ],
        [
          "Thursday afternoon.",
          "Chiều thứ Năm."
        ],
        [
          "Friday afternoon.",
          "Chiều thứ Sáu."
        ]
      ]
    },
    {
      "q": [
        "Where will they meet?",
        "Họ sẽ họp ở đâu?"
      ],
      "o": [
        [
          "Room 2.",
          "Phòng 2."
        ],
        [
          "Room 3.",
          "Phòng 3."
        ],
        [
          "The large meeting room.",
          "Phòng họp lớn."
        ],
        [
          "Room 4.",
          "Phòng 4."
        ]
      ]
    },
    {
      "q": [
        "What will the woman do today?",
        "Người phụ nữ sẽ làm gì hôm nay?"
      ],
      "o": [
        [
          "Send the new agenda.",
          "Gửi chương trình họp mới."
        ],
        [
          "Book the meeting room.",
          "Đặt phòng họp."
        ],
        [
          "Prepare the meeting materials.",
          "Chuẩn bị tài liệu họp."
        ],
        [
          "Cancel the meeting.",
          "Hủy cuộc họp."
        ]
      ]
    }
  ],
  "Thông báo: chuyển văn phòng": [
    {
      "q": [
        "Where will the office move to?",
        "Văn phòng sẽ chuyển đi đâu?"
      ],
      "o": [
        [
          "To the fifth floor.",
          "Lên tầng 5."
        ],
        [
          "To the first floor.",
          "Xuống tầng 1."
        ],
        [
          "To another building.",
          "Sang tòa nhà khác."
        ],
        [
          "To the third floor.",
          "Lên tầng 3."
        ]
      ]
    },
    {
      "q": [
        "By when must staff pack their things?",
        "Nhân viên phải đóng gói đồ trước khi nào?"
      ],
      "o": [
        [
          "By Friday afternoon.",
          "Chiều thứ Sáu."
        ],
        [
          "By Wednesday afternoon.",
          "Chiều thứ Tư."
        ],
        [
          "By Friday morning.",
          "Sáng thứ Sáu."
        ],
        [
          "By Monday morning.",
          "Sáng thứ Hai."
        ]
      ]
    },
    {
      "q": [
        "What is new in the new office?",
        "Văn phòng mới có gì mới?"
      ],
      "o": [
        [
          "A bigger meeting room and a new kitchen.",
          "Phòng họp lớn hơn và bếp mới."
        ],
        [
          "A new elevator.",
          "Thang máy mới."
        ],
        [
          "A new parking lot.",
          "Bãi đỗ xe mới."
        ],
        [
          "A new dining room.",
          "Phòng ăn mới."
        ]
      ]
    }
  ]
};
const SCRIPT_MAP = {
  "Hỏi–đáp: giờ họp": "When will the meeting start? At 2 p.m. in Room 3.",
  "Hỏi–đáp: báo cáo ở đâu": "Where is the sales report? On my desk, next to the printer.",
  "Hỏi–đáp: ai đón khách": "Who will pick up the client at the airport? Mr. Nam will.",
  "Hỏi–đáp: vì sao bay trễ": "Why was the flight delayed? Because of heavy rain.",
  "Hỏi–đáp: giờ mở cửa": "What time does the library open? At 9 a.m. from Monday to Saturday."
};
const WHY_MAP = {
  "Hỏi–đáp: giờ họp": {
    "0": "Câu trả lời trong đoạn: At 2 p.m."
  }
};
function stripF3P2P3P4_321(arr) {
  return (arr || []).map(function (it) {
    const qs = MAP[it.title];
    const c = Object.assign({}, it);
    if (SCRIPT_MAP[it.title] !== undefined) c.script = SCRIPT_MAP[it.title];
    if (!qs) return c;
    const list = (c.qs || c.questions || []).map(function (q, qi) {
      const p = qs[qi];
      if (!p) return q;
      const nq = Object.assign({}, q);
      const wmap = WHY_MAP[it.title];
      if (wmap && wmap[qi] !== undefined) nq.why = wmap[qi];
      if (p.q && q.q === p.q[0]) nq.q = p.q[1];
      const omap = {};
      p.o.forEach(function (pr) { omap[pr[0]] = pr[1]; });
      function trOpts(opts) { return (opts || []).map(function (o) { return omap[o] !== undefined ? omap[o] : o; }); }
      if (q.o) nq.o = trOpts(q.o);
      if (q.options) nq.options = trOpts(q.options);
      return nq;
    });
    if (c.qs) c.qs = list;
    if (c.questions) c.questions = list;
    return c;
  });
}
module.exports = { stripF3P2P3P4_321 };
