# Hướng dẫn khắc phục sự cố

## Nếu ứng dụng không chạy được:

### 1. Kiểm tra dependencies đã được cài đặt chưa:
```bash
npm install
```

### 2. Kiểm tra Node.js version:
- Yêu cầu: Node.js >= 20.19.0 hoặc >= 22.12.0
- Kiểm tra: `node --version`

### 3. Khởi động lại server:
```bash
npm run dev
```

### 4. Truy cập ứng dụng:
- Mở trình duyệt và vào: **http://localhost:3000**
- Hoặc xem URL trong terminal (có thể là port khác)

### 5. Kiểm tra lỗi trong console:
- Mở Developer Tools (F12)
- Xem tab Console để kiểm tra lỗi JavaScript
- Xem tab Network để kiểm tra lỗi load file

### 6. Các lỗi thường gặp:

#### Lỗi GPS:
- GPS chỉ hoạt động trên HTTPS hoặc localhost
- Cần cho phép trình duyệt truy cập vị trí khi được hỏi

#### Lỗi Gemini API:
- Nếu không có file `.env.local` với `GEMINI_API_KEY`, tính năng AI sẽ không hoạt động
- Các tính năng khác vẫn hoạt động bình thường

#### Lỗi import:
- Đảm bảo tất cả file trong thư mục `services/` đã được tạo
- Kiểm tra đường dẫn import trong App.tsx

### 7. Xóa cache và cài đặt lại:
```bash
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### 8. Kiểm tra port 3000:
- Nếu port 3000 đã được sử dụng, Vite sẽ tự động chọn port khác
- Xem URL trong terminal output

## Liên hệ hỗ trợ:
Nếu vẫn gặp vấn đề, vui lòng cung cấp:
- Thông báo lỗi cụ thể từ console
- Screenshot lỗi
- Node.js version (`node --version`)

