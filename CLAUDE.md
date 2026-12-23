# thanhle – Nền tảng học & thi tiếng Anh

Thông tin dự án (tech stack, API, DB, deploy, nhật ký) nằm trong file dưới đây. Đối chiếu với mã nguồn khi cần.

@skill.md

## Cách làm việc
- Trả lời bằng tiếng Việt, ngắn gọn. Xưng "em", gọi người dùng là "anh".
- Anh muốn học hỏi: sau mỗi việc, giải thích ngắn đã sửa gì và vì sao, dùng lời dễ hiểu.
- Anh tự commit. Không tự commit, push hay merge, trừ khi anh yêu cầu rõ. Khi xong việc, gợi ý danh sách file và câu commit message.
- Không có file hay tính năng cấm sửa. Dù vậy, trước thao tác khó hoàn tác (xóa dữ liệu, chạy migration trên database thật, deploy) phải nói rõ rủi ro và hỏi anh.
- Đọc code liên quan trước khi sửa; chỉ sửa đúng phạm vi.
- Không ghi secrets (.env) vào code hay tài liệu.

## Người dùng
- Học sinh từ 6 đến 18 tuổi. Giao diện phải dùng được trên cả điện thoại và máy tính.
- Với level nhỏ (Starters, Movers...): chữ to, nút to, ít chữ, có hình và âm thanh.

## Giao diện (khu Games)
- Dùng icon line (`frontend/src/shared/components/GameIcon.jsx`), không dùng emoji.
- Nền gradient indigo → hồng, thẻ trắng, nút 3D, có animation; tôn trọng `prefers-reduced-motion`.
- Gọn, học sinh ít phải cuộn.

## Nội dung từ vựng
- Giáo viên không có thời gian duyệt. Nguồn đối chiếu nghĩa tiếng Việt là Cambridge Dictionary English–Vietnamese: https://dictionary.cambridge.org/dictionary/english-vietnamese/
- Trang này từ chối truy cập tự động (HTTP 403 khi thử ngày 2026-12-03), nên không tìm cách vượt chặn. Việc tra cứu do người mở bằng trình duyệt; từ chưa đối chiếu phải ghi rõ là "chưa kiểm tra".
- Chọn nghĩa đúng với chủ đề unit. Định nghĩa và câu ví dụ tự soạn, không chép nguyên văn từ sách hay từ điển.
- Từ nào không tra được hoặc còn nghi ngờ thì liệt kê cho anh, không ghi là đã kiểm tra.

## Kiểm tra sau khi sửa
- Frontend (`cd frontend`): `npm test`, `npm run lint`, `npm run build`.
- Backend (`cd backend`): `npm test`.
- Sửa Games thì chạy test cả `src/domains/games` và `src/app`.
- Không còn test lỗi sẵn (2026-12-19: frontend 680 test, backend 220 test đều đạt). Test nào đỏ là do thay đổi mới.
- `npm run lint` không còn lỗi (còn cảnh báo). Riêng file test đã tắt `testing-library/no-node-access` và `no-container` (cấu hình trong `frontend/package.json`).

## Việc tiếp theo
- Đã có game từ vựng IX (4 band) và Gateway B1+. Chờ anh gửi sách level tiếp theo. Cách thêm band mới: xem nhật ký trong skill.md.
