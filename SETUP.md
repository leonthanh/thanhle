# 📋 Setup & Development Guide

## 📖 Mục Lục

1. [Clone Repo](#clone-repo)
2. [Setup Backend](#setup-backend)
3. [Setup Frontend](#setup-frontend)
4. [OpenAI API Configuration](#openai-api-configuration)
5. [GitHub Secrets Setup](#github-secrets-setup)
6. [Database Setup (Local or cPanel Dev)](#database-setup-local-or-cpanel-dev)
7. [Git Workflow](#git-workflow)
8. [Deploy to cPanel](#deploy-to-cpanel)

---

## 🔄 Clone Repo

```bash
git clone https://github.com/leonthanh/thanhle.git
cd thanhle
```

---

## 🖥️ Setup Backend

### Cài đặt Dependencies

```bash
cd backend
npm install
```

### Tạo file `.env`

Tạo file `backend/.env` với nội dung:

```env
DB_HOST=localhost
DB_NAME=staredu_local
DB_USER=root
DB_PASS=
NODE_ENV=development
PORT=5000
EMAIL_USER=stareduelt@gmail.com
EMAIL_PASS=
EMAIL_TO=
REACT_APP_API_URL=http://localhost:5000
GEMINI_API_KEY=your_gemini_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

### Chạy Backend

```bash
npm start
# Hoặc dùng nodemon (tự reload khi thay đổi code)
npx nodemon server.js
```

Backend sẽ chạy ở: `http://localhost:5000`

Trong development, backend dùng các biến `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`.
Có thể trỏ chúng tới MySQL local hoặc một database dev riêng trên cPanel. Không dùng
`PROD_DB_*` trong `.env` development và tuyệt đối không dùng database/user production.

---

## 🎨 Setup Frontend

### Cài đặt Dependencies

```bash
cd frontend
npm install
```

### Chạy Frontend

```bash
npm start
```

Frontend sẽ chạy ở: `http://localhost:3000`

---

## 🤖 OpenAI API Configuration

### 1. Tạo API Key

- Vào: https://platform.openai.com/api-keys
- Click "Create new secret key"
- Copy key vừa tạo
- **Lưu ý:** Không bao giờ share public key này!

### 2. Cập nhật `.env` Local

```bash
# backend/.env
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Test AI Feature

- Vào frontend: `http://localhost:3000`
- Đăng nhập với tài khoản GV
- Click nút "🤖 StarEdu AI gợi ý nhận xét"
- Nếu thành công → AI sẽ trả về nhận xét chi tiết

---

## 🔐 GitHub Secrets Setup

### Thêm Secrets vào GitHub

1. Vào repo: `https://github.com/leonthanh/thanhle`
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **"New repository secret"**
4. Thêm các secrets mà `deploy.yml` hiện đang dùng:

| Name | Mục đích |
| ---- | -------- |
| `FTP_USERNAME` | Tài khoản FTP để upload frontend và backend lên cPanel |
| `FTP_PASSWORD` | Mật khẩu FTP để deploy lên cPanel |
| `DB_HOST` | Host MySQL production |
| `DB_NAME` | Tên database production |
| `DB_USER` | User database production |
| `DB_PASS` | Mật khẩu database production |
| `JWT_ACCESS_SECRET` | Secret ký access token production |
| `JWT_REFRESH_SECRET` | Secret ký refresh token production |
| `FRONTEND_URL` | Domain frontend production cho CORS và runtime links |
| `REACT_APP_API_URL` | URL API production được ghi vào env deploy |
| `EMAIL_USER` | Tài khoản email dùng ở production |
| `EMAIL_PASS` | Mật khẩu hoặc app password email production |
| `EMAIL_TO` | Email nhận thông báo mặc định |
| `OPENAI_API_KEY` | OpenAI key cho tính năng AI ở production |
| `GEMINI_API_KEY` | Gemini key cho tính năng AI ở production |

### ⚠️ Quan trọng

- **KHÔNG bao giờ commit API Keys vào GitHub**
- Luôn dùng `.gitignore` để bỏ qua file `.env`
- Secrets được lưu **an toàn** ở GitHub và được workflow dùng để tạo `.env` production khi deploy
- GitHub Secrets `DB_HOST/DB_NAME/DB_USER/DB_PASS` được workflow ghi thành `PROD_DB_*` trong `.env` production; `.env` development chỉ dùng `DB_*`.

---

## 🗄️ Database Setup (Local or cPanel Dev)

### Lựa chọn A: MySQL local

- Dùng XAMPP hoặc một MySQL server local bất kỳ; không bắt buộc phải cài Apache/phpMyAdmin.
- Tạo database riêng, ví dụ `staredu_local`, rồi đặt `DB_HOST=127.0.0.1` trong `backend/.env`.

### Lựa chọn B: Dùng chung database dev trên cPanel (không cần XAMPP)

Chỉ thực hiện sau khi xác nhận gói hosting cho phép Remote MySQL:

1. Tạo database dev riêng trên cPanel, ví dụ `account_ix_dev`; không dùng database production.
2. Tạo user và mật khẩu riêng cho dev, rồi chỉ cấp quyền trên database dev đó. Không dùng chung user/mật khẩu production.
3. Trong **Remote MySQL** của cPanel, chỉ allowlist IP công cộng của các máy cần kết nối. Không mở truy cập cho mọi IP (`%`/`0.0.0.0/0`). Nếu IP thay đổi thường xuyên, hỏi nhà cung cấp về VPN hoặc IP tĩnh.
4. Chỉ đưa schema và dữ liệu seed/đã ẩn danh vào dev. Không sao chép dữ liệu học viên/production chưa ẩn danh; cùng một database từ xa nghĩa là mọi máy cùng đọc và sửa một bộ dữ liệu.
5. Trên mỗi máy, đặt các giá trị cPanel cấp cho database dev vào `backend/.env`:

   ```env
   DB_HOST=hostname-do-nha-cung-cap-cpanel-cap
   DB_NAME=ten_database_dev
   DB_USER=user_dev_rieng
   DB_PASS=mat_khau_dev_rieng
   NODE_ENV=development
   ```

`backend/.env` không được commit lên Git. Mỗi máy dùng cùng cấu hình DB dev nhưng giữ `.env` riêng. Chạy ứng dụng bằng `npm run dev`.

Nếu cPanel không hỗ trợ allowlist IP/Remote MySQL, không nên mở MySQL ra Internet. Khi đó tiếp tục dùng MySQL local hoặc dựng môi trường staging có kiểm soát thay vì kết nối thẳng tới production.

---

## 📝 Git Workflow

### ✅ Quy trình làm việc chuẩn

#### **Khi vào chỗ làm (sáng hôm sau)**

```bash
cd d:/web-app/thanhle

# LUÔN pull trước!
git pull origin main

# Code của bạn...
```

#### **Khi xong code**

```bash
# Xem thay đổi
git status

# Thêm files
git add .

# Commit với message rõ ràng
git commit -m "Thêm feature XYZ"
# Hoặc
git commit -m "Fix lỗi ABC"

# Push lên GitHub
git push origin main
```

#### **Khi sang PC khác (nhà)**

```bash
# Trước khi code
git pull origin main

# Code...

# Commit & push
git add .
git commit -m "..."
git push origin main
```

### Nếu deploy qua Pull Request

- Bạn có thể làm việc trên branch feature rồi tạo PR vào `main`.
- Khi bấm **Squash and merge**, GitHub tạo commit mới trên `main`, nên workflow deploy vẫn tự chạy như `git push origin main`.

### ⚠️ Lưu ý quan trọng

- **LUÔN `git pull` trước** khi bắt đầu code
- Tránh xung đột (conflict) khi 2 người code cùng lúc
- Commit message nên **rõ ràng, ngắn gọn**

---

## 🚀 Deploy to cPanel

### Workflow tự động hiện tại

- Workflow production nằm ở `.github/workflows/deploy.yml`.
- Deploy tự chạy khi có `push` vào `main`.
- Nếu bạn merge PR bằng **Squash and merge**, GitHub tạo commit mới trên `main`, nên workflow cũng tự chạy.
- Bạn cũng có thể chạy tay bằng `workflow_dispatch` trong tab Actions.
- Flow này deploy bằng GitHub Actions + explicit FTPS (FTP over TLS, port 21), không cần `git pull` trên cPanel.

### Checklist deploy nhanh

1. Merge PR bằng **Squash and merge** vào `main` hoặc push trực tiếp vào `main`.
2. Vào `https://github.com/leonthanh/thanhle` → tab **Actions** → chờ workflow **Deploy to cPanel** chạy xong.
3. Nếu `backend/package.json` vừa đổi, cập nhật dependencies trên server bằng cPanel Terminal hoặc SSH.
4. Đăng nhập cPanel → **Setup Node.js App** → chọn app → **Restart**.
5. Smoke check `https://ix.star-siec.edu.vn` và `https://ix.star-siec.edu.vn/api/reading-tests`.

### Workflow này thực hiện gì

- Frontend được build trong CI bằng `npm ci` và `npm run build`.
- Frontend sau đó được mirror lên `/ix.star-siec.edu.vn/frontend/build/` với chế độ `--delete`, nên file build cũ bị xóa trên server.
- Backend được đóng gói source, tạo `.env` từ GitHub Secrets, rồi mirror lên `/ix.star-siec.edu.vn/backend/` với chế độ `--delete`.
- Báo cáo tiến độ được hiển thị và xuất từ frontend React; backend không còn đóng gói các mẫu HTML báo cáo cũ.
- Deploy backend giữ nguyên `uploads` và không upload `node_modules`.
- FTP service phải có chứng chỉ TLS hợp lệ cho `ftp.star-siec.edu.vn`; workflow xác minh chứng chỉ trước khi deploy.
- Workflow hiện tại không chạy `npm install` hoặc `npm ci` trên server.

### Khi cần cập nhật dependency backend

- Nếu backend thêm package mới hoặc đổi version package, đừng chỉ restart app.
- Hãy cập nhật dependencies trên server bằng cPanel Terminal, SSH, hoặc quy trình cài package tương ứng của Node.js App.
- Sau đó restart lại app và chạy smoke check.

---

## 🛠️ Troubleshooting

### Backend không chạy

```bash
# Kiểm tra port đã dùng
netstat -ano | findstr :5000

# Cài lại dependencies
rm -r node_modules package-lock.json
npm install
```

### AI gợi ý không hoạt động

- Kiểm tra OPENAI_API_KEY ở `.env`
- Kiểm tra key còn quota không
- Xem log backend: `npm start` (terminal)

### Git conflict

```bash
# Nếu xảy ra xung đột
git pull origin main
# Sửa files conflict (mở file, chọn phần cần giữ)
git add .
git commit -m "Resolve conflict"
git push origin main
```

---

## 📚 Tài liệu tham khảo

- [OpenAI API Docs](https://platform.openai.com/docs)
- [GitHub Actions](https://docs.github.com/en/actions)
- [React Documentation](https://react.dev)
- [Node.js Documentation](https://nodejs.org/docs)

---

**Last Updated:** 10/12/2025  
**Version:** 1.0
