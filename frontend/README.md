# Writing Test App ✍️

Ứng dụng luyện thi kỹ năng Writing cho các bài thi KET, IELTS, PET.

## Tính năng
- Học sinh đăng ký và làm bài viết online
- Giáo viên chấm điểm, xem bài viết
- Quản lý nhiều đề thi (có thể có hình ảnh minh họa)
- Đếm giờ, đếm từ, tự nộp bài khi hết giờ

## Cài đặt local (Windows + XAMPP)

1. Mở XAMPP Control Panel, chạy Apache và MySQL. phpMyAdmin chỉ nhập được SQL khi MySQL đang chạy. Lỗi `HY000/2002` với thông báo kết nối bị từ chối nghĩa là MySQL chưa lắng nghe, không phải lỗi quyền của file SQL.
2. Tạo database local theo `DB_NAME` trong `backend/.env`, rồi import file `.sql` đã export. Đảm bảo `DB_HOST` trỏ tới `127.0.0.1` và `DB_USER`/`DB_PASS` là tài khoản XAMPP local; không dùng thông tin database production.
3. Chạy backend trong một terminal:

```bash
cd backend
npm ci
npm run dev
```

Không dùng `npm start` để chạy backend local vì script đó đặt `NODE_ENV=production`.

Trang đánh giá hiện được hiển thị cho mọi tài khoản có role `student`. Để tài khoản quản lý TA xem báo cáo ở local, đặt `TA_ASSESSMENT_REPORT_MANAGER_PHONE` trong `backend/.env`; trên production cần tạo GitHub Secret cùng tên. Không commit file `.env`.

4. Chạy frontend trong terminal khác:

```bash
cd frontend
npm ci
npm run start
```

Vite mặc định mở `https://localhost:3000` và chuyển tiếp `/api` cùng `/uploads` tới backend ở `localhost:5000`. Giữ backend chạy trong lúc dùng frontend.

## Biến môi trường social login

Muốn hiện các nút đăng nhập nhanh ở local, tạo `frontend/.env.local` với client/app ID đã cấu hình cho localhost:

```bash
VITE_GOOGLE_CLIENT_ID=<local_google_client_id>
VITE_FACEBOOK_APP_ID=<local_facebook_app_id>
VITE_ZALO_APP_ID=<local_zalo_app_id>
VITE_ZALO_REDIRECT_URI=https://localhost:3000/login
```

Redirect URI phải trùng với URL đã khai báo ở cấu hình OAuth của nhà cung cấp. Khởi động lại Vite sau khi đổi biến môi trường. File `.env.local` bị Git bỏ qua; không commit app secret hoặc thông tin production.

Backend dùng cùng Zalo App ID và giữ Zalo App Secret ở server, trong `backend/.env`:

```bash
ZALO_APP_ID=your_zalo_app_id_here
ZALO_APP_SECRET=your_zalo_app_secret_here
```
