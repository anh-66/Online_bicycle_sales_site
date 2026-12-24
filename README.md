# Rebike - Online Bicycle Sales Site

Rebike là hệ thống bán xe đạp trực tuyến, gồm giao diện người dùng React và REST API xây dựng bằng Spring Boot. Ứng dụng sử dụng MySQL để lưu trữ dữ liệu.

## Công nghệ sử dụng

### Backend

- Java 21
- Spring Boot 3.4
- Spring Web
- Spring Data JPA
- Spring Security Crypto
- Flyway
- MySQL
- Maven

### Frontend

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Material UI
- React Router

### Triển khai

- Docker
- Docker Compose
- Nginx

## Cấu trúc dự án

```text
.
├── BE/                         # Spring Boot backend
│   ├── pom.xml
│   └── src/
├── frontend/                   # React frontend
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   └── src/
├── docker-compose.yml          # Cấu hình chạy toàn bộ bằng Docker
├── package.json                # Lệnh chạy từ thư mục gốc
└── README.md
```

Chi tiết kiến trúc backend được mô tả trong [ARCHITECTURE.md](./ARCHITECTURE.md).

## Yêu cầu môi trường

Để chạy dự án trực tiếp trên máy, cần cài:

- Node.js và npm
- Java 21
- Maven
- MySQL 8 trở lên

Kiểm tra phiên bản:

```powershell
node --version
npm --version
java --version
mvn --version
```

## Cấu hình MySQL

Backend hiện kết nối tới MySQL với thông tin mặc định:

```text
Host: localhost
Port: 3307
Database: rebikedatabase
Username: root
Password: RebikeRoot_2026!
```

Tạo database nếu chưa có:

```sql
CREATE DATABASE rebikedatabase;
```

Thông tin kết nối được cấu hình trong [BE/src/main/resources/application.yml](./BE/src/main/resources/application.yml).

Nếu thông tin MySQL của bạn khác với cấu hình trên, hãy cập nhật file `application.yml` trước khi chạy backend.

## Chạy dự án từ thư mục gốc

Khởi động MySQL trước, sau đó mở PowerShell tại thư mục gốc của dự án:

```powershell
cd "D:\0. Personal_Project\He_Thong_Ban_Xe_Dap"
```

Cài dependency cho script chạy ở thư mục gốc:

```powershell
npm install
```

Chạy frontend và backend đồng thời:

```powershell
npm run dev
```

Các địa chỉ mặc định:

```text
Frontend: http://localhost:5173
Backend:  http://localhost:8080
```

Dừng các tiến trình bằng `Ctrl + C`.

## Các lệnh npm ở thư mục gốc

```powershell
npm run dev       # Chạy frontend và backend đồng thời
npm run dev:fe    # Chỉ chạy frontend
npm run dev:be    # Chỉ chạy backend
npm run build:fe  # Build frontend
```

Frontend gọi API backend tại `http://localhost:8080/api`.

## Tài khoản demo

Backend tự tạo các tài khoản dưới đây khi khởi động. Tài khoản đã tồn tại sẽ được giữ nguyên.

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Người mua | `buyer.demo@rebike.test` | `RebikeDemo2026!` |
| Người bán | `seller.demo@rebike.test` | `RebikeDemo2026!` |
| Kiểm định viên | `inspector.demo@rebike.test` | `RebikeDemo2026!` |
| Giao hàng | `shipper.demo@rebike.test` | `RebikeDemo2026!` |
| Quản trị viên | `admin.demo@rebike.test` | `RebikeDemo2026!` |

Các tài khoản và mật khẩu này chỉ dùng cho môi trường demo. Có thể đổi mật khẩu mặc định bằng `APP_DEMO_ACCOUNTS_PASSWORD`; giá trị mới chỉ áp dụng cho tài khoản được tạo sau đó. Tắt việc tự tạo tài khoản bằng `APP_DEMO_ACCOUNTS_ENABLED=false`.

### Phân quyền tài khoản

- Người dùng tự đăng ký có thể chọn vai trò **buyer** hoặc **seller**.
- Tài khoản **inspector** và **shipper** được tạo và cấp bởi quản trị viên (admin); người dùng không thể tự đăng ký hai vai trò này.

## Chạy từng phần riêng biệt

### Backend

```powershell
cd BE
mvn spring-boot:run
```

Hoặc build và chạy file JAR:

```powershell
cd BE
mvn clean package
java -jar target\*.jar
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

## Chạy bằng Docker Compose

Docker Compose có thể khởi động MySQL, backend và frontend:

```powershell
docker compose up --build
```

Các địa chỉ khi chạy bằng Docker:

```text
Frontend: http://localhost:3000
Backend:  http://localhost:8080
MySQL:    localhost:3307
```

Dừng và xóa container:

```powershell
docker compose down
```

Volume MySQL được lưu trong volume Docker có tên `mysqldata`. Nếu muốn xóa cả dữ liệu database:

```powershell
docker compose down -v
```

Không chạy đồng thời MySQL local và MySQL trong Docker nếu cả hai cùng sử dụng port `3307`.

## Kiểm tra backend

Sau khi backend khởi động, có thể kiểm tra một endpoint mẫu:

```powershell
curl http://localhost:8080/api/users
```

Các endpoint và luồng xử lý được mô tả thêm trong [ARCHITECTURE.md](./ARCHITECTURE.md).

## Build frontend

```powershell
npm run build:fe
```

Kết quả build được tạo trong thư mục `frontend/dist`.

## Dữ liệu và migration

- Hibernate đang sử dụng `ddl-auto: update`.
- Flyway được bật với `baseline-on-migrate`.
- Các migration nằm trong `BE/src/main/resources/db/migration`.
- Dữ liệu mẫu nằm trong `BE/src/main/resources/seed-data.sql`.
- `BE/src/main/resources/extra-products-media.sql` bổ sung 30 sản phẩm xe đạp (ID 101-130) thuộc nhiều loại Road, MTB, Gravel, E-Bike và Race/Endurance, kèm thông số xe và ảnh mẫu.
- Các file SQL hiện mang cú pháp PostgreSQL và phần hướng dẫn chạy cần được điều chỉnh nếu database đang dùng MySQL.
- Chức năng hỗ trợ cho phép user gửi yêu cầu về lỗi website, tài khoản hoặc đơn hàng và xem lịch sử xử lý ticket.
- Admin có thể xem ticket, cập nhật trạng thái (`OPEN`, `ACKNOWLEDGED`, `IN_PROGRESS`, `WAITING_FOR_USER`, `RESOLVED`, `CLOSED`) và gửi phản hồi; phản hồi được lưu vào lịch sử và tạo notification cho user.
- Người dùng có thể đính kèm tối đa 5 ảnh minh họa cho ticket hỗ trợ; admin xem ảnh trực tiếp trong trang quản lý hỗ trợ.

## Lưu ý bảo mật

Thông tin mật khẩu hiện đang được khai báo trực tiếp trong các file cấu hình để phục vụ môi trường phát triển. Không nên sử dụng các giá trị này trong môi trường production.

Khi triển khai thực tế, nên chuyển các thông tin sau sang biến môi trường hoặc secret manager:

- Mật khẩu MySQL
- Chuỗi kết nối database
- Các khóa hoặc thông tin xác thực khác

## Đăng nhập với Google

1. Tạo OAuth 2.0 Client ID loại **Web application** trong Google Cloud Console.
2. Thêm `http://localhost:5173` và `http://localhost:3000` vào **Authorized JavaScript origins**.
3. Khi chạy Docker Compose, sao chép `.env.example` thành `.env` ở thư mục gốc và điền Client ID vào cả `GOOGLE_CLIENT_ID` lẫn `VITE_GOOGLE_CLIENT_ID`.
4. Khi chạy frontend bằng Vite, sao chép `frontend/.env.example` thành `frontend/.env.local` và điền Client ID. Backend cần biến môi trường `GOOGLE_CLIENT_ID`.

Backend xác minh Google ID token trước khi đăng nhập hoặc tạo tài khoản buyer, đồng thời lưu Google subject để nhận diện tài khoản khi đăng nhập lần sau. Tài khoản Gmail hoặc Google Workspace có cùng email được liên kết với tài khoản hiện có. Nếu email bên thứ ba đã có tài khoản, hãy tiếp tục đăng nhập bằng email và mật khẩu.

## OTP email và đặt lại mật khẩu

Đăng ký bằng email cần nhập mã OTP trước khi tạo tài khoản. Trang đăng nhập có liên kết **Quên mật khẩu?**, cho phép xác minh OTP rồi đặt mật khẩu mới. Mỗi mã có hiệu lực 5 phút, chỉ dùng được một lần, giới hạn 5 lần nhập và có thể yêu cầu mã mới mỗi 60 giây.

Để gửi email OTP, cấu hình SMTP trong `.env` hoặc biến môi trường backend: `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` và `MAIL_FROM`. Backend tự đọc `.env` ở thư mục gốc khi chạy local; Docker Compose cũng dùng file này. Nếu dùng Gmail, hãy dùng App Password cho `MAIL_PASSWORD`. Ví dụ cấu hình nằm trong [.env.example](./.env.example).

