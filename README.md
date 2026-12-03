# BÀI TẬP LỚN – LẬP TRÌNH WEB

# XÂY DỰNG HỆ THỐNG WEB SỬ DỤNG DOCKER, NGINX REVERSE PROXY, CLOUDFLARE TUNNEL VÀ NODE-RED REST API

## 1. THÔNG TIN SINH VIÊN

| Thông tin | Nội dung |
|---|---|
| Họ và tên | Vũ Tuấn Đạt |
| Mã sinh viên | K235480106105 |
| Lớp | K59KMT |
| Môn học | Lập trình Web |
| Hệ điều hành | Ubuntu 24.04 trên WSL2 |
| Tên dự án | BTL_Web_VuTuanDat |

## 2. GIỚI THIỆU ĐỀ TÀI

Bài tập lớn được thực hiện nhằm tìm hiểu và triển khai hệ thống máy chủ web sử dụng Docker và Docker Compose, kết hợp Nginx Reverse Proxy để quản lý nhiều website trên cùng một máy chủ.

Bên cạnh đó, đề tài xây dựng REST API bằng Node-RED, sử dụng JavaScript Fetch API để gửi yêu cầu và nhận dữ liệu JSON từ máy chủ.

Hệ thống được triển khai trên Ubuntu thông qua WSL2, sử dụng Cloudflare Tunnel để công khai hai website ra Internet mà không cần mở trực tiếp các cổng dịch vụ trên máy tính.

Dự án gồm hai nội dung chính:

- **Bài 1:** Xây dựng hệ thống máy chủ web đa tên miền bằng Docker, Nginx Reverse Proxy và Cloudflare Tunnel.
- **Bài 2:** Xây dựng REST API bằng Node-RED, cấu hình Nginx chuyển tiếp API và sử dụng JavaScript Fetch để lấy dữ liệu.

## 3. CÔNG NGHỆ SỬ DỤNG

| Công nghệ | Vai trò |
|---|---|
| Ubuntu 24.04 | Hệ điều hành máy chủ |
| WSL2 | Môi trường Linux trên Windows |
| Docker | Đóng gói và chạy các dịch vụ |
| Docker Compose | Quản lý nhiều container |
| Nginx | Web Server và Reverse Proxy |
| Node-RED | Xây dựng REST API |
| MariaDB | Hệ quản trị cơ sở dữ liệu |
| phpMyAdmin | Công cụ quản lý MariaDB |
| Cloudflare Tunnel | Kết nối website ra Internet |
| HTML/CSS | Xây dựng giao diện website |
| JavaScript Fetch API | Gửi yêu cầu HTTP và nhận dữ liệu JSON |
| Git/GitHub | Quản lý và lưu trữ mã nguồn |

## 4. CẤU TRÚC THƯ MỤC DỰ ÁN

```text
BTL_Web_VuTuanDat/
│
├── docker-compose.yml
├── .env
├── .env.example
├── .gitignore
├── README.md
│
├── nginx/
│   ├── nginx.conf
│   └── conf.d/
│       ├── web1.conf
│       └── web2.conf
│
├── websites/
│   ├── web1/
│   │   ├── index.html
│   │   └── style.css
│   │
│   └── web2/
│       ├── index.html
│       ├── style.css
│       └── script.js
│
├── nodered/
│   └── data/
│
├── mariadb_data/
│
└── images/
    ├── bai1/
    └── bai2/
```

## 5. NỘI DUNG BÀI 1 – XÂY DỰNG HỆ THỐNG WEB ĐA TÊN MIỀN

### 5.1. Mục tiêu

Xây dựng hệ thống máy chủ web có khả năng triển khai và quản lý nhiều website trên cùng một máy chủ.

Các yêu cầu chính:

- Sử dụng hệ điều hành Linux.
- Cài đặt Docker và Docker Compose.
- Triển khai các dịch vụ bằng Docker Compose.
- Cấu hình Nginx Reverse Proxy và Virtual Host.
- Triển khai hai website trên hai tên miền phụ khác nhau.
- Sử dụng Cloudflare Tunnel để công khai website ra Internet.

### 5.2. Các dịch vụ Docker

Hệ thống sử dụng 5 dịch vụ:

| Dịch vụ | Container | Chức năng |
|---|---|---|
| Nginx | btl-web-nginx | Phục vụ website và Reverse Proxy |
| Node-RED | btl-web-nodered | Xử lý REST API |
| MariaDB | btl-web-mariadb | Quản lý cơ sở dữ liệu |
| phpMyAdmin | btl-web-phpmyadmin | Quản lý MariaDB qua giao diện web |
| Cloudflared | btl-web-cloudflared | Kết nối máy chủ với Cloudflare Tunnel |

Các container được kết nối thông qua mạng Docker riêng có tên `btl-web-network`.

### 5.3. Mô hình hoạt động

Người dùng truy cập website thông qua tên miền công khai. Yêu cầu được Cloudflare tiếp nhận và chuyển qua Tunnel đến Nginx trong mạng Docker.

Nginx căn cứ vào tên miền được gửi trong HTTP Host Header để lựa chọn website tương ứng.

```text
                  INTERNET
                      |
                      |
                CLOUDFLARE
                      |
                      |
               CLOUDFLARE TUNNEL
                      |
                      |
                 CLOUDFLARED
                      |
                      |
                  NGINX
                 /     \
                /       \
          WEBSITE 1   WEBSITE 2
```

### 5.4. Hai website được triển khai

| Website | Tên miền | Chức năng |
|---|---|---|
| Website 1 | https://web1.vudat.id.vn | Website thứ nhất |
| Website 2 | https://web2.vudat.id.vn | Website thứ hai và giao diện kiểm thử API |


### 5.5. Cấu hình Nginx Virtual Host

Nginx sử dụng hai file cấu hình riêng:

- `nginx/conf.d/web1.conf`: cấu hình website thứ nhất.
- `nginx/conf.d/web2.conf`: cấu hình website thứ hai.

Mỗi website có một khối `server` riêng, sử dụng `server_name` để phân biệt tên miền.

Website thứ nhất sử dụng thư mục:

```text
/usr/share/nginx/html/web1
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/2ba119d5-05bf-4da7-afb1-8c9e6f719edb" />

Website thứ hai sử dụng thư mục:

```text
/usr/share/nginx/html/web2
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/36d6f2bd-cecb-4e98-a96d-e871ee061aaf" />

Nhờ cấu hình Virtual Host, hai website có thể hoạt động độc lập trên cùng một Nginx Server.

### 5.6. Kết quả thực hiện Bài 1

Đã triển khai thành công 5 dịch vụ Docker.

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/1aa15394-e730-471d-83da-94da8a40eda2" />

Nginx có khả năng tiếp nhận yêu cầu và phân phối đến hai website khác nhau theo tên miền.
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/080854cc-56bd-4f1f-b60a-67259b1beab7" />

Cloudflare Tunnel đã kết nối thành công với trạng thái Healthy.
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/ff42f807-83b1-4073-93fc-d5e64bb0f5f1" />

Hai website đã được truy cập thành công từ Internet thông qua HTTPS:

- https://web1.vudat.id.vn

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/4fac367f-7f98-4905-8018-ef2c490d3487" />

- https://web2.vudat.id.vn

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/9b88413a-4874-41b4-8e1b-61924cae93a4" />


## 6. NỘI DUNG BÀI 2 – XÂY DỰNG REST API VỚI NODE-RED

### 6.1. Mục tiêu

Xây dựng một REST API sử dụng Node-RED để cung cấp dữ liệu JSON.

Cấu hình Nginx để chuyển tiếp yêu cầu API đến Node-RED.

Sử dụng JavaScript Fetch API để gửi yêu cầu HTTP và hiển thị dữ liệu nhận được trên giao diện website.

### 6.2. Xây dựng API bằng Node-RED

API sử dụng phương thức:

```http
GET /api/tacke
```

Flow Node-RED gồm ba node chính:

1. **HTTP In:** Tiếp nhận yêu cầu GET tại `/api/tacke`.
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/b4f54ecc-a22c-42d1-85ac-f7eea30ee491" />

2. **Function:** Xử lý và tạo dữ liệu JSON.
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/2f1ccb85-1b68-40f6-8106-55fb2905a21e" />

3. **HTTP Response:** Trả kết quả về cho phía client.
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/2f1e2138-7234-46aa-9238-9a3cd58a4080" />

Luồng xử lý:

```text
HTTP IN
   |
   v
FUNCTION
   |
   v
HTTP RESPONSE
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/70bacdf8-58e8-4f7a-ab05-0df85b61186c" />


### 6.3. Dữ liệu JSON trả về

API trả về dữ liệu có cấu trúc:

```json
{
    "ok": 1,
    "msg": "thành công",
    "dssv": [
        {
            "name": "Thầy Cốp rất đẹp trai",
            "money": 123
        },
        {
            "name": "David",
            "money": 456
        }
    ]
}
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/57e89df5-847a-4c86-b5dd-c3a4ff909285" />

Trong đó:

- `ok`: trạng thái xử lý yêu cầu.
- `msg`: thông báo kết quả.
- `dssv`: danh sách dữ liệu.
- `name`: tên đối tượng.
- `money`: giá trị tương ứng.

### 6.4. Cấu hình Nginx Proxy API

Trong file `nginx/conf.d/web2.conf`, cấu hình:

```nginx
location /api/ {
    proxy_pass http://nodered:1880;
    proxy_http_version 1.1;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/f98fece9-fdcb-4a59-9915-8daf577f69d2" />

Khi người dùng truy cập:

```text
https://web2.vudat.id.vn/api/tacke
```

Nginx tiếp nhận yêu cầu và chuyển tiếp đến dịch vụ Node-RED thông qua mạng Docker nội bộ.
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/0b188041-735a-459b-ad34-1c6f6e9021ce" />

### 6.5. Sử dụng JavaScript Fetch API

Website thứ hai sử dụng JavaScript Fetch API để gửi yêu cầu đến REST API.

Quá trình xử lý:

1. Người dùng nhấn nút Gọi API.
2. JavaScript gửi yêu cầu GET đến `/api/tacke`.
3. Nginx chuyển tiếp yêu cầu đến Node-RED.
4. Node-RED xử lý và trả dữ liệu JSON.
5. JavaScript nhận dữ liệu và hiển thị kết quả trên giao diện.

API công khai:

```text
https://web2.vudat.id.vn/api/tacke
```

### 6.6. Kết quả thực hiện Bài 2

Đã xây dựng thành công REST API bằng Node-RED.

API trả về dữ liệu JSON theo đúng cấu trúc yêu cầu.

Nginx chuyển tiếp thành công yêu cầu API đến Node-RED.

Website thứ hai sử dụng Fetch API để lấy dữ liệu và hiển thị kết quả.

Các chức năng đã được kiểm tra trực tiếp trên Internet và hoạt động bình thường.

## 7. HƯỚNG DẪN CÀI ĐẶT VÀ CHẠY DỰ ÁN

### 7.1. Yêu cầu môi trường

- Ubuntu 24.04 hoặc môi trường Linux tương thích.
- Docker Engine.
- Docker Compose.
- Tài khoản Cloudflare nếu muốn triển khai website công khai bằng Tunnel.

### 7.2. Tải mã nguồn

```bash
git clone https://github.com/k235480106105-oss/BTL_Web_VuTuanDat.git
cd BTL_Web_VuTuanDat
```

### 7.3. Cấu hình biến môi trường

Tạo file `.env` từ file mẫu:

```bash
cp .env.example .env
```

Mở file `.env` và điền các giá trị cần thiết:

```env
MARIADB_ROOT_PASSWORD=your_root_password
MARIADB_DATABASE=your_database
MARIADB_USER=your_user
MARIADB_PASSWORD=your_password

PMA_PORT=8089
NGINX_PORT=8088

CLOUDFLARED_TUNNEL_TOKEN=your_tunnel_token
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/5c51dd9a-8bb4-406a-983d-0cd3279a6828" />

Không sử dụng các giá trị ví dụ trong môi trường thực tế. Cần thay bằng mật khẩu và Tunnel Token của tài khoản triển khai.

### 7.4. Khởi chạy các dịch vụ

Khởi chạy các dịch vụ chính:

```bash
docker compose up -d nginx nodered mariadb phpmyadmin
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/7aef232c-2b3d-42e2-b3c4-3cc356faf31f" />

Nếu đã cấu hình Cloudflare Tunnel:

```bash
docker compose --profile cloudflare up -d cloudflared
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/b950ef7e-9b4a-49f2-ab93-866b71fa6ab7" />

### 7.5. Kiểm tra trạng thái container

```bash
docker compose ps
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/ab31e59c-bf6d-4978-b36e-0411fffe3e99" />

Kiểm tra nhật ký:

```bash
docker compose logs --tail=30
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/09c51506-ce74-495c-a81a-6e6dc03b825e" />
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/c57f2b01-c13f-415c-8607-44dbb4355735" />

Kiểm tra cấu hình Nginx:

```bash
docker compose exec nginx nginx -t
```
<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/116c412d-e606-482f-bb6c-c94dbf47bfd3" />

### 7.6. Truy cập các dịch vụ

| Dịch vụ | Địa chỉ |
|---|---|
| Website 1 | https://web1.vudat.id.vn |
| Website 2 | https://web2.vudat.id.vn |
| REST API | https://web2.vudat.id.vn/api/tacke |
| Node-RED Editor | http://localhost:1881 |
| phpMyAdmin | http://localhost:8089 |

## 8. TỔNG KẾT VÀ BÀI HỌC KINH NGHIỆM

### 8.1. Kết quả đạt được

Qua quá trình thực hiện bài tập lớn, đã xây dựng được hệ thống web gồm hai website hoạt động trên hai tên miền phụ khác nhau.

Hệ thống sử dụng Docker Compose để quản lý các dịch vụ, Nginx làm Web Server và Reverse Proxy, Cloudflare Tunnel để công khai website ra Internet.

Đồng thời, đã xây dựng REST API bằng Node-RED, cấu hình Nginx chuyển tiếp yêu cầu và sử dụng JavaScript Fetch API để lấy dữ liệu JSON.

Các chức năng chính đã được triển khai và kiểm tra thực tế thành công.

### 8.2. Bài học kinh nghiệm

Trong quá trình thực hiện, em đã củng cố kiến thức về:

- Hệ điều hành Linux và môi trường WSL2.
- Cách sử dụng Docker và Docker Compose.
- Cách cấu hình Nginx Virtual Host và Reverse Proxy.
- Cách tổ chức mạng nội bộ giữa các container Docker.
- Cách sử dụng Cloudflare Tunnel để công khai dịch vụ web.
- Cách xây dựng REST API bằng Node-RED.
- Cách sử dụng Fetch API để trao đổi dữ liệu giữa frontend và backend.
- Cách quản lý mã nguồn bằng Git và GitHub.

Ngoài ra, quá trình triển khai giúp nâng cao khả năng đọc log, phát hiện lỗi cấu hình, kiểm tra kết nối giữa các dịch vụ và xử lý sự cố trong môi trường triển khai thực tế.

### 8.3. Hướng phát triển

Trong tương lai, hệ thống có thể được mở rộng theo các hướng:

- Bổ sung chức năng quản lý và lưu trữ dữ liệu thực tế trong MariaDB.
- Xây dựng thêm các API phục vụ nhiều nghiệp vụ khác nhau.
- Bổ sung cơ chế xác thực và phân quyền truy cập API.
- Cải thiện giao diện người dùng.
- Tăng cường bảo mật và giám sát hoạt động của hệ thống.

## 9. THÔNG TIN MÃ NGUỒN

### web1.conf

server {
    listen 80;
    server_name web1.local web1.vudat.id.vn;
    root /usr/share/nginx/html/web1;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg|webp)$ {
        expires 7d;
        add_header Cache-Control "public";
    }
}

## web2.conf

server {
    listen 80;
    server_name web2.local web2.vudat.id.vn;

    root /usr/share/nginx/html/web2;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location /api/ {
        proxy_pass http://nodered:1880;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg|webp)$ {
        expires 7d;
        add_header Cache-Control "public";
    }
}

## web1.index.html

<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Website 1 - BTL Lập trình Web</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <header>
        <h1>WEBSITE 1</h1>
        <p>Bài tập lớn môn Lập trình Web</p>
    </header>

    <main>
        <section class="card">
            <h2>Thông tin sinh viên</h2>
            <p><strong>Họ và tên:</strong> Vũ Tuấn Đạt</p>
            <p><strong>Mã sinh viên:</strong> K235480106105</p>
            <p><strong>Lớp:</strong> K59KMT.K01</p>
            <p><strong>Học phần:</strong> Lập trình Web</p>
        </section>

        <section class="card">
            <h2>Giới thiệu</h2>
            <p>
                Website thứ nhất trong hệ thống Multi-domain Hosting.
                Hệ thống được triển khai bằng Docker, Nginx và Ubuntu.
            </p>
        </section>
    </main>

    <footer>
        <p>BTL_Web_VuTuanDat</p>
    </footer>
</body>
</html>

## web2.index.html

<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Website 2 - RESTful API</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <header>
        <h1>WEBSITE 2</h1>
        <p>Hệ thống kiểm thử RESTful API</p>
    </header>

    <main>
        <section class="card">
            <h2>Thông tin sinh viên</h2>
            <p><strong>Họ và tên:</strong> Vũ Tuấn Đạt</p>
            <p><strong>Mã sinh viên:</strong> K235480106105</p>
            <p><strong>Lớp:</strong> K59KMT.K01</p>
            <p><strong>Học phần:</strong> Lập trình Web</p>
        </section>

        <section class="card">
            <h2>Kiểm tra RESTful API</h2>
            <p>Nhấn nút bên dưới để lấy dữ liệu từ Node-RED.</p>
            <button id="loadData">Gọi API</button>
            <pre id="result">Chưa có dữ liệu.</pre>
        </section>
    </main>

    <footer>
        <p>BTL_Web_VuTuanDat</p>
    </footer>

    <script src="script.js"></script>
</body>
</html>
