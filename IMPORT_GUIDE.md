# Serpent 2803 - User Import Feature

## Mô tả / Description

Dự án này bao gồm tính năng import người dùng từ file Excel (user.xlsx), tự động tạo mật khẩu ngẫu nhiên 16 ký tự và gửi email cho người dùng.

This project includes a feature to import users from an Excel file (user.xlsx), automatically generate a random 16-character password, and send it to users via email.

## Cài đặt / Installation

1. Install dependencies:
```bash
npm install
```

2. Configure Mailtrap credentials:
   - Copy `.env.example` to `.env`
   - Get your Mailtrap credentials from https://mailtrap.io
   - Update the following in `.env`:
     ```
     MAILTRAP_USER=your_mailtrap_user
     MAILTRAP_PASS=your_mailtrap_password
     ```

3. Make sure MongoDB is running on your machine:
```bash
# Default connection: mongodb://localhost:27017/serpent_2803
```

4. Start the server:
```bash
npm start
# or
node app.js
```

## Cách sử dụng / Usage

### Import Users from Excel File

The `user.xlsx` file should have the following structure:
- Column 1: `username`
- Column 2: `email`

**Endpoint:** `POST /users/import`

**Request:** No body needed (the endpoint automatically uses the `user.xlsx` file in the project root)

**Response:**
```json
{
  "message": "Import completed",
  "successCount": 99,
  "failedCount": 0,
  "success": [
    {
      "username": "user01",
      "email": "user01@haha.com",
      "message": "User created and email sent"
    }
  ],
  "failed": []
}
```

### Hướng dẫn test với Postman / Testing with Postman

1. **Mở Postman**

2. **Tạo request mới:**
   - Method: `POST`
   - URL: `http://localhost:3000/users/import`
   - Headers: `Content-Type: application/json`

3. **Gửi request** (Click "Send")

4. **Kiểm tra kết quả trong Mailtrap:**
   - Đăng nhập vào https://mailtrap.io
   - Vào inbox của bạn
   - Bạn sẽ thấy 99 email (hoặc số lượng user trong file Excel)
   - Mỗi email chứa username và password ngẫu nhiên 16 ký tự

5. **Chụp ảnh Mailtrap:**
   - Mở một email bất kỳ trong Mailtrap inbox
   - Chụp màn hình showing:
     - Email subject: "Your New Account Password"
     - Email body với username và password
     - Sender: admin@haha.com
     - Recipient: email từ file Excel

   **Lưu ý:** Đây là những gì cần có trong screenshot:
   - Danh sách emails trong inbox (showing multiple emails sent)
   - Chi tiết một email với password được hiển thị

## Cấu trúc dự án / Project Structure

```
.
├── app.js                    # Main application file
├── user.xlsx                 # Excel file with user data
├── controllers/
│   └── users.js             # User controller with ImportUsersFromExcel function
├── routes/
│   └── users.js             # User routes including /import endpoint
├── schemas/
│   ├── users.js             # User model
│   └── roles.js             # Role model
└── utils/
    └── mailHandler.js       # Email handler with sendPasswordMail function
```

## Tính năng / Features

1. ✅ Đọc dữ liệu từ file Excel (user.xlsx) using ExcelJS (secure, no vulnerabilities)
2. ✅ Tự động tạo role "user" nếu chưa tồn tại
3. ✅ Generate mật khẩu ngẫu nhiên 16 ký tự (bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt)
4. ✅ Hash mật khẩu trước khi lưu vào database (bcrypt)
5. ✅ Gửi email cho người dùng với username và password
6. ✅ Kiểm tra trùng lặp username/email
7. ✅ Báo cáo chi tiết kết quả import (success/failed)
8. ✅ No security vulnerabilities (using exceljs instead of xlsx)

## API Endpoints

### Import Users
- **POST** `/users/import`
  - Imports users from user.xlsx
  - Generates random 16-character passwords
  - Sends email to each user
  - Returns import results

### Other User Endpoints
- **GET** `/users` - Get all users
- **GET** `/users/:id` - Get user by ID
- **POST** `/users` - Create a single user
- **PUT** `/users/:id` - Update user
- **DELETE** `/users/:id` - Soft delete user

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
MAILTRAP_USER=your_mailtrap_user
MAILTRAP_PASS=your_mailtrap_password
MONGODB_URI=mongodb://localhost:27017/serpent_2803
PORT=3000
```

## Troubleshooting

### Email không gửi được / Emails not sending
- Kiểm tra Mailtrap credentials trong file `.env`
- Đảm bảo MAILTRAP_USER và MAILTRAP_PASS đúng
- Kiểm tra port 2525 không bị block

### MongoDB connection error
- Đảm bảo MongoDB đang chạy
- Kiểm tra connection string trong `.env`

### Import failed
- Kiểm tra định dạng file user.xlsx
- Đảm bảo có 2 columns: username và email
- Kiểm tra không có username/email trùng lặp

## License

ISC
