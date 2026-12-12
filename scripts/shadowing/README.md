# Tạo dữ liệu cho trang Shadowing (chỉ admin)

Audio và transcript có bản quyền: **không** để trong repo (repo công khai) hay trong thư mục domain trên máy chủ.

## Trên máy tính

```powershell
python -m venv D:\web-app\shadowing-venv
D:\web-app\shadowing-venv\Scripts\python.exe -m pip install -r requirements.txt pypdf

# 1. Chép lời + mốc thời gian từng từ (file đã làm thì bỏ qua)
D:\web-app\shadowing-venv\Scripts\python.exe transcribe.py "E:\mindset 1 audio" --out "D:\web-app\shadowing-data"

# 2. Chia track theo unit (dựa trên sách giáo viên)
D:\web-app\shadowing-venv\Scripts\python.exe build_units.py "<đường dẫn Teacher_s Book.pdf>" --out "D:\web-app\shadowing-data"
```

Test phần gom câu: `python -m unittest test_segmentation`.

## Đưa lên máy chủ

Upload cả thư mục `shadowing-data` (gồm `audio/`, `tracks/`, `units.json`) vào thư mục **cùng cấp** với
`ix.star-siec.edu.vn`, không phải bên trong nó. Đặt chỗ khác thì khai báo `SHADOWING_DIR` cho backend.

Sửa lời bị chép sai: mở file trong `tracks/` và sửa `w` của từ (và `text` của câu).
