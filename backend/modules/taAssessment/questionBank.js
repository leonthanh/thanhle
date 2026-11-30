const QUESTION_ROWS = [
  [
    "Phần 1 · 1",
    "TA cần có mặt tại trung tâm trước giờ học bao lâu?",
    [
      "5–10 phút",
      "10–15 phút",
      "20–30 phút",
      "Đúng giờ học"
    ],
    1,
    "Sổ tay quy định có mặt trước giờ học 10–15 phút để lấy học liệu, chuẩn bị phòng học."
  ],
  [
    "Phần 1 · 1",
    "Cấp độ nào KHÔNG nằm trong danh sách phải nộp vở chép từ đầu giờ?",
    [
      "EU",
      "PP",
      "FP",
      "IX"
    ],
    2,
    "Danh sách gồm EU, EW, PP, GW, PR-IX, IX; FP không có. Riêng lớp FP, TA nhắc bé xếp dép gọn gàng."
  ],
  [
    "Phần 1 · 2",
    "Học sinh vắng học thì TA gọi PH vào lúc nào và cần ghi gì?",
    [
      "Cuối giờ; không cần ghi",
      "15–20 phút đầu giờ; ghi đầy đủ lý do vắng",
      "Sáng hôm sau; ghi lý do",
      "Chỉ gọi khi PH hỏi"
    ],
    1,
    "TA ghi sĩ số và gọi PH học sinh vắng trong 15–20 phút đầu giờ, ghi lại đầy đủ lý do."
  ],
  [
    "Phần 1 · 2",
    "Chấm điểm vào Folder theo thang nào, và bé chưa đạt xử lý ra sao?",
    [
      "Thang 1–10; ghi “seen” trong vở/sách nhưng vẫn ghi điểm vào Folder",
      "Thang 1–100; không ghi điểm",
      "Thang 1–10; không ghi gì",
      "Thang 1–5; chỉ ghi vào vở"
    ],
    0,
    "Bé chưa đạt vẫn được ghi điểm vào Folder để theo dõi, kèm ghi “seen” trong vở hoặc sách."
  ],
  [
    "Phần 1 · 2",
    "Thấy giáo viên dạy chưa đúng course, TA làm gì?",
    [
      "Ngắt lời giáo viên",
      "Note lại và hỏi chị Xuân (ELT)",
      "Bỏ qua",
      "Báo PH"
    ],
    1,
    "TA chú ý GV dạy gì, ghi vào course; nếu chưa đúng thì note lại và hỏi chị Xuân ELT."
  ],
  [
    "Phần 1 · 2",
    "Học sinh chưa làm/học bài từ 2 lần trở lên, PH đồng ý cho ở lại thêm 30’. TA cần làm gì?",
    [
      "Không cần báo ai",
      "Báo Ms. Trinh chấm công và gửi thông báo lên group trợ giảng",
      "Chỉ ghi vào vở bé",
      "Báo giáo viên nước ngoài"
    ],
    1,
    "Cần báo Ms. Trinh để chấm công và thông báo tình hình lớp có học sinh ở lại lên group trợ giảng."
  ],
  [
    "Phần 1 · 3",
    "Break-time kéo dài bao lâu, và lớp ra chơi lâu hơn hoặc GV vào trễ thì báo ai?",
    [
      "5 phút; Ms Xuân",
      "10 phút; Ms Trinh",
      "5 phút; anh Thảo",
      "15 phút; PIC"
    ],
    0,
    "Tất cả các lớp nghỉ 5 phút (uống nước, vệ sinh); lớp ra chơi lâu hoặc GV vào trễ báo Ms Xuân."
  ],
  [
    "Phần 1 · 4",
    "Lớp FP hoặc EW1,2: bé lâu không được tặng thẻ thì TA nên làm gì?",
    [
      "Không tặng để công bằng",
      "Tìm một lý do phù hợp để tặng 1 thẻ động viên",
      "Tặng thẻ cả lớp",
      "Báo PH"
    ],
    1,
    "TA nên tìm lý do phù hợp (ví dụ làm bài tiến bộ, giơ tay phát biểu nhiều hơn) để tặng bé 1 thẻ động viên."
  ],
  [
    "Phần 1 · 4",
    "Những lớp nào được phát sổ sao (mỗi bé 1 quyển, liên hệ chị Trinh lấy)?",
    [
      "Từ Prepare (PP) trở lên",
      "Chỉ FP",
      "Chỉ EU",
      "Tất cả các lớp"
    ],
    0,
    "Các lớp Prepare (PP) trở lên được phát sổ sao, liên hệ chị Trinh để lấy."
  ],
  [
    "Phần 1 · 4",
    "Cuối giờ, TA dắt học sinh xuống văn phòng trả PH ở những level nào?",
    [
      "FP, EU và EW1",
      "PP và IX",
      "Mọi level",
      "Chỉ EW"
    ],
    0,
    "Level mẫu giáo (FP, EU) và EW1 được TA dắt xuống văn phòng trả PH."
  ],
  [
    "Phần 1 · 5a",
    "Nhận xét học sinh học thử gửi cho ai, sau mấy buổi?",
    [
      "PH, sau 1 buổi",
      "PIC lớp, sau 2 buổi",
      "Ms Xuân, sau 4 buổi",
      "PIC lớp, sau 8 buổi"
    ],
    1,
    "TA gửi nhận xét về tình hình và thái độ học của bé cho PIC lớp sau 2 buổi học."
  ],
  [
    "Phần 1 · 5b",
    "Một khóa EW có bao nhiêu buổi, và gồm mấy bài thi?",
    [
      "40 buổi; 1 bài",
      "46 buổi; 2 bài (giữa và cuối khóa)",
      "40 buổi; 3 bài",
      "46 buổi; 1 bài"
    ],
    1,
    "Khóa 40 buổi áp dụng cho FP, RE, EU, PP & IX; khóa EW 46 buổi; mỗi khóa có 2 bài thi giữa khóa và cuối khóa."
  ],
  [
    "Phần 1 · 5b",
    "Đề thi chưa có ở rổ phòng giáo viên thì hỏi ai? Thi Speaking ECT lớp FP, EW nhờ ai quay phim?",
    [
      "Chị Trinh; chị Xuân",
      "Anh Thảo; anh Thảo",
      "Ms Xuân; PIC lớp",
      "Anh Thảo; chị Trinh"
    ],
    1,
    "Nếu chưa có đề thi hỏi anh Thảo; thi Speaking ECT FP, EW nhờ anh Thảo quay phim."
  ],
  [
    "Phần 1 · 5b",
    "Khi sửa bài thi cho học sinh, quy định nào đúng?",
    [
      "Cho bé mang bài về",
      "Cho bé quay/chụp lại bài",
      "Phát cho bé xem rồi thu lại, không cho quay hay chụp",
      "Không sửa bài"
    ],
    2,
    "Có thể phát cho các bé xem rồi thu lại; tuyệt đối không cho bé quay phim hay chụp hình bài thi."
  ],
  [
    "Phần 1 · 5b",
    "GVNN và GVVN cần trả bài test cho TA trong bao lâu? Nếu chưa thấy thì báo ai?",
    [
      "3 ngày; Ms Xuân/Ms Trinh",
      "1 tuần; PIC",
      "24 giờ; anh Thảo",
      "3 ngày; PH"
    ],
    0,
    "Bài test phải được trả cho TA trong 3 ngày kể từ ngày thi; nếu chưa thấy báo liền Ms Xuân hoặc Ms Trinh."
  ],
  [
    "Phần 1 · 5b",
    "Thi Speaking của lớp FP và EW: yêu cầu quay video như thế nào?",
    [
      "Quay cả giữa khóa và cuối khóa",
      "Chỉ quay cuối khóa, giữa khóa không cần",
      "Không cần quay",
      "Chỉ quay giữa khóa"
    ],
    1,
    "Với FP và EW, Speaking cuối khóa phải quay video, giữa khóa không cần quay."
  ],
  [
    "Phần 1 · 5b",
    "Khi tổ chức thi Speaking, TA nên sắp xếp thế nào?",
    [
      "Bé học tốt thi trước; bé yếu ở lại lớp ôn thêm rồi thi sau",
      "Bé yếu thi trước",
      "Thi theo vần tên, không ôn thêm",
      "Thi tất cả cùng lúc"
    ],
    0,
    "Nên cho bé học tốt thi trước, bé học yếu được TA ôn thêm trên lớp rồi thi sau."
  ],
  [
    "Phần 1 · 5d",
    "Buổi cuối khóa lớp PP trở lên và lớp FP/EW lần lượt liên hoan gì và tặng quà best student gì?",
    [
      "PP+: sữa, cúp · FP/EW: snack, gấu",
      "PP+: snack, gấu · FP/EW: sữa, cúp",
      "Cả hai: trà sữa, cúp",
      "Không liên hoan"
    ],
    0,
    "Lớp FP và EW ăn snack, best student nhận gấu (PIC chuẩn bị, quên thì TA nhắc); lớp PP trở lên uống sữa, nhận cúp."
  ],
  [
    "Phần 1 · 5e",
    "Khi không làm TA của một lớp nữa, TA cần làm gì?",
    [
      "Báo miệng cho TA mới",
      "Làm biên bản Class handover gửi Mrs. Trinh",
      "Xóa Folder",
      "Không cần làm gì"
    ],
    1,
    "Cần gửi biên bản Class handover cho Mrs. Trinh, gồm nhận xét về học viên, cả lớp và các PH khó tính cần lưu ý."
  ],
  [
    "Phần 1 · 6",
    "Cách ghi ngày trên Reminder của lớp FP/EW và lớp PP lần lượt là?",
    [
      "23/05/2026 và May 23rd 2026",
      "May 23rd 2026 và 23/05/2026",
      "Đều 23/05/2026",
      "Đều May 23rd 2026"
    ],
    0,
    "Lớp FP, EW ghi dạng 23/05/2026; lớp PP ghi dạng May 23rd 2026."
  ],
  [
    "Phần 1 · 6",
    "Quy định nào đúng về Reminder?",
    [
      "Phiên âm Anh–Mỹ; in đúng bằng số học viên",
      "Phiên âm Anh–Anh; gói gọn 2 trang (trừ Revision); in dư 1 bản để trong class folder",
      "Phiên âm tùy ý; tối đa 1 trang",
      "Phiên âm Anh–Anh; không giữ bản nào"
    ],
    1,
    "Ví dụ lớp 10 học viên in 11 bản, giữ lại 1 bản trong class folder."
  ],
  [
    "Phần 1 · 6",
    "Reminder buổi ôn tập kết khóa cần chèn thêm gì, nhắc trước ít nhất bao lâu?",
    [
      "Lịch thi + ngày khai giảng khóa mới; trước 1 tuần",
      "Học phí; trước 1 ngày",
      "Lịch nghỉ lễ; trước 1 tháng",
      "Không cần chèn gì"
    ],
    0,
    "Cần chèn lịch thi và ngày khai giảng khóa mới, ít nhất trước 1 tuần. Hôm thi kết khóa không cần làm reminder."
  ],
  [
    "Phần 1 · 6",
    "Letter new course do ai gửi và gửi khi nào? Đến lịch phát Reminder mà chưa thấy thì TA làm gì?",
    [
      "PIC lớp; khoảng 1 tháng trước kết khóa; TA nhắn nhắc PIC",
      "TA; 1 tuần trước; tự gửi PH",
      "Ms Xuân; sau kết khóa; đợi",
      "PIC; hôm thi; bỏ qua"
    ],
    0,
    "PIC lớp gửi lên nhóm lớp và gửi riêng từng PH khoảng 1 tháng trước kết khóa; chưa thấy thì TA nhắn nhắc PIC."
  ],
  [
    "Phần 1 · 7",
    "Mỗi bao nhiêu buổi TA calling PH một lần, deadline hoàn thành, và gọi bằng gì?",
    [
      "8–9 buổi; trong 3 ngày; hotline hoặc điện thoại bàn (bấm 0 trước số)",
      "20 buổi; 1 tuần; điện thoại cá nhân",
      "Mỗi buổi; trong ngày; Zalo",
      "8–9 buổi; 1 tháng; điện thoại cá nhân"
    ],
    0,
    "Deadline 3 ngày; gọi bằng hotline hoặc điện thoại bàn của trung tâm, bấm số 0 trước khi bấm số PH."
  ],
  [
    "Phần 1 · 7",
    "Lớp FP và PP, Calling 2 báo gì? Điểm thi giữa khóa báo cách nào?",
    [
      "Tình hình học 8–9 buổi kế tiếp + lịch thi giữa khóa; điểm giữa khóa nhắn tin PH",
      "Chỉ báo điểm thi; gọi điện",
      "Khóa học mới; nhắn tin",
      "Không báo gì"
    ],
    0,
    "Calling 2 báo tình hình học 8–9 buổi kế tiếp và lịch thi giữa khóa; sau đó nhắn tin PH điểm thi giữa khóa."
  ],
  [
    "Phần 1 · 7",
    "PH không nghe máy, xử lý đúng là gì?",
    [
      "Gọi liên tục trong ngày",
      "Note lại, gọi lại sớm; sau 2 lần ở 2 ngày khác nhau không được thì nhắn tin qua SĐT và Zalo",
      "Bỏ qua",
      "Nhờ PH tự liên hệ"
    ],
    1,
    "Cần note vào Contact record, nhắn theo tin nhắn mẫu qua số điện thoại và Zalo khi đã gọi 2 lần ở 2 ngày khác nhau."
  ],
  [
    "Phần 1 · 7",
    "Calling cuối khóa báo kết quả thi, TA dựa vào đâu và làm gì trước khi gọi PH?",
    [
      "Cảm nhận cá nhân; gọi ngay",
      "End Of Course Test Result của GVNN (dịch, sửa ý cho logic); gửi kết quả cho PIC xem trước",
      "Gửi nguyên văn tiếng Anh cho PH",
      "Bảng điểm danh; không cần ai duyệt"
    ],
    1,
    "TA nhập điểm vào Assessment Result, ghi nhận xét qua link Học vụ, và gửi PIC xem trước khi gọi PH."
  ],
  [
    "Phần 2",
    "Hành vi nào đúng với quy tắc ứng xử của TA?",
    [
      "Dùng điện thoại riêng khi lớp làm bài",
      "Không dùng điện thoại riêng trong lớp; thân thiện, công bằng, không quát mắng học sinh",
      "Bàn tán chuyên môn của GV với TA khác",
      "Dùng hoàn toàn tiếng Việt trong lớp"
    ],
    1,
    "Sổ tay quy định tuyệt đối không dùng điện thoại riêng trong lớp; không quát mắng; không bàn tán chuyên môn của giáo viên."
  ],
  [
    "Phần 3",
    "PH hỏi một câu TA không chắc chắn, TA nên làm gì?",
    [
      "Trả lời theo suy đoán",
      "Nói sẽ trao đổi với học vụ/văn phòng sẽ gọi lại, rồi báo PIC hoặc Ms Trinh/Ms Xuân",
      "Im lặng",
      "Chuyển máy cho học sinh"
    ],
    1,
    "Không trả lời bừa khi chưa chắc chắn; báo lại PIC lớp hoặc quản lý TA (Ms Trinh) hoặc quản lý giáo viên (Ms Xuân)."
  ],
  [
    "Phần 3",
    "Học sinh cá biệt đã được nhắc nhở và báo PH nhưng chưa cải thiện thì TA làm gì?",
    [
      "Phạt học sinh",
      "Báo PIC lớp hỗ trợ",
      "Mời bé ra khỏi lớp",
      "Tiếp tục nhắc, không báo ai"
    ],
    1,
    "TA đã nhắc nhở và báo PH mà chưa cải thiện thì báo PIC lớp hỗ trợ; tuyệt đối không đánh hoặc xúc phạm học sinh."
  ]
];

const QUESTIONS = QUESTION_ROWS.map(([reference, prompt, optionTexts, correctIndex, explanation], index) => ({
  id: `ta-2026-12-${String(index + 1).padStart(2, "0")}`,
  reference,
  prompt,
  options: optionTexts.map((text, optionIndex) => ({ id: String(optionIndex), text })),
  correctOptionId: String(correctIndex),
  explanation,
}));

module.exports = {
  ASSESSMENT_CODE: "ta-handbook-2026-12",
  TITLE: "Bài kiểm tra Sổ tay Trợ giảng · Tháng 12/2026",
  MONTH: "12/2026",
  PASS_SCORE: 24,
  QUESTIONS,
};
