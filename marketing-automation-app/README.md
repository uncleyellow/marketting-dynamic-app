# MarketPilot — Marketing Automation Web App

Hệ thống quản lý marketing đa nền tảng cho doanh nghiệp: đăng bài đa kênh, quản lý SEO,
theo dõi hiệu quả, quản lý kết nối mạng xã hội và dashboard phân tích dữ liệu.

- **Frontend:** HTML5, JavaScript ES6+, TailwindCSS (CDN), ApexCharts, Axios — responsive, Dark Mode
- **Backend:** Node.js, Express, JWT, Multer, Cloudinary, MVC, Winston, Helmet, Rate Limit
- **Database:** Google Sheets (qua Google Sheets API) — không dùng MySQL/MongoDB
- **Storage:** Cloudinary (ảnh, video, CDN, tối ưu tự động)

---

## 1. Kiến trúc thư mục

```
marketing-automation-app/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                # Cấu hình Express (helmet, cors, rate limit, routes)
│       ├── server.js             # Bootstrap: khởi tạo Sheets + start server
│       ├── config/                # env, logger, googleSheets, cloudinary
│       ├── models/                # 1 file = 1 Sheet/bảng (User, Post, Campaign, ...)
│       ├── middleware/            # auth, role, validate, rateLimit, upload, errorHandler
│       ├── controllers/           # Business logic theo từng module
│       └── routes/                # REST API endpoints
└── frontend/
    ├── index.html                 # Trang đăng nhập
    ├── dashboard.html
    ├── posts.html                 # Module Đăng tin
    ├── campaigns.html
    ├── seo.html
    ├── social-accounts.html
    ├── analytics.html
    ├── notifications.html
    ├── configuration.html
    ├── users.html
    ├── activity-logs.html
    └── assets/
        ├── css/style.css          # Design tokens + Dark mode
        └── js/                    # api.js, auth.js, theme.js, layout.js
```

MVC áp dụng ở backend: **Model** (Google Sheets wrapper) → **Controller** (business logic) →
**Route** (định tuyến REST). Middleware xử lý cross-cutting concerns (auth, validate, log).

---

## 2. Cài đặt & chạy dự án

### 2.1. Chuẩn bị Google Sheets làm Database

1. Tạo một Google Spreadsheet mới, copy **Spreadsheet ID** trong URL
   (`https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`).
2. Vào [Google Cloud Console](https://console.cloud.google.com/) → tạo Project → bật **Google Sheets API**.
3. Tạo **Service Account** → tạo key dạng JSON → lấy `client_email` và `private_key`.
4. Mở Google Sheet vừa tạo → **Share** với email của Service Account, quyền **Editor**.
5. Không cần tạo sẵn các tab/sheet — server sẽ tự động tạo (`Users`, `Posts`, `SeoProjects`,
   `SeoKeywords`, `SeoReports`, `SocialAccounts`, `Campaigns`, `Activities`, `Notifications`)
   khi khởi động lần đầu (xem `server.js` → `ensureSheetExists()`).

### 2.2. Chuẩn bị Cloudinary

Đăng ký tài khoản tại [cloudinary.com](https://cloudinary.com/) → lấy `Cloud Name`, `API Key`, `API Secret`
từ Dashboard.

### 2.3. Cấu hình `.env`

```bash
cd backend
cp .env.example .env
# Mở .env và điền các giá trị thật (KHÔNG commit file .env lên git)
```

Các biến quan trọng:

| Biến | Ý nghĩa |
|---|---|
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | Khóa ký JWT — dùng chuỗi ngẫu nhiên đủ mạnh (>= 32 ký tự) |
| `GOOGLE_CLIENT_EMAIL` / `GOOGLE_PRIVATE_KEY` / `GOOGLE_SHEET_ID` | Thông tin Service Account + Spreadsheet |
| `CLOUDINARY_*` | Thông tin tài khoản Cloudinary |
| `FACEBOOK_APP_ID/SECRET`, `TIKTOK_CLIENT_ID/SECRET`, `ZALO_APP_ID/SECRET_KEY`, `INSTAGRAM_APP_ID/SECRET`, `MESSENGER_PAGE_ID/ACCESS_TOKEN` | Thông tin App đăng ký trên từng nền tảng, dùng khi kết nối tài khoản mạng xã hội thật |
| `SEO_WEB_URL` | Domain website cần theo dõi SEO |

> ⚠️ **Không hardcode secrets**: mọi giá trị nhạy cảm chỉ đọc từ `process.env` (xem `src/config/env.js`).

### 2.4. Chạy Backend

```bash
cd backend
npm install
npm run dev      # dùng nodemon, hoặc: npm start
```

Server chạy tại `http://localhost:5000`. Kiểm tra: `GET http://localhost:5000/api/health`.

Log được ghi vào console và file `backend/logs/combined.log` / `error.log` (Winston).

### 2.5. Chạy Frontend

Frontend là các file tĩnh (HTML/JS thuần), không cần build:

```bash
cd frontend
# Dùng bất kỳ static server nào, ví dụ:
npx serve .
# hoặc mở trực tiếp index.html bằng Live Server (VSCode)
```

Trong mỗi file HTML có dòng cấu hình API endpoint:

```html
<script>window.APP_CONFIG = { API_BASE_URL: 'http://localhost:5000/api' };</script>
```

Sửa `API_BASE_URL` nếu backend chạy ở domain/port khác.

### 2.6. Tạo tài khoản Admin đầu tiên

Vì endpoint `/api/auth/register` yêu cầu quyền Admin, để tạo tài khoản Admin đầu tiên,
thêm trực tiếp 1 dòng vào sheet **Users** (Google Sheets) với các cột: `id, name, email,
passwordHash, role, status`. `passwordHash` phải là chuỗi bcrypt hợp lệ. Cách nhanh nhất:

```bash
cd backend
node -e "console.log(require('bcryptjs').hashSync('YourPassword123', 10))"
```

Copy hash in ra, dán vào cột `passwordHash` của dòng Admin trong Google Sheet
(role = `Admin`, status = `active`, id = UUID bất kỳ). Sau đó đăng nhập bằng email/mật khẩu này,
và dùng tài khoản Admin để tạo các user khác qua màn hình **User Management**.

---

## 3. Xác thực & Phân quyền (Authentication & RBAC)

### Luồng xác thực
- `POST /api/auth/login` → trả về `accessToken` (hết hạn 15 phút) + `refreshToken` (7 ngày)
- `POST /api/auth/refresh` → cấp lại token mới khi accessToken hết hạn (frontend tự động qua Axios interceptor trong `api.js`)
- `POST /api/auth/logout` → thu hồi refreshToken
- `POST /api/auth/forgot-password` → sinh reset token (30 phút hết hạn)
- `POST /api/auth/reset-password` → đặt lại mật khẩu bằng token
- `POST /api/auth/change-password` → đổi mật khẩu khi đã đăng nhập
- `GET/PUT /api/auth/profile` → xem/sửa hồ sơ cá nhân

### 3 vai trò (Roles)

| Vai trò | Mô tả | Quyền chính |
|---|---|---|
| **Admin** | Quản trị toàn hệ thống | Toàn quyền: quản lý user, cấu hình hệ thống, xóa mọi tài nguyên, xem Activity Logs |
| **Manager** | Quản lý chiến dịch & nội dung | Tạo/sửa/xóa Campaigns, SEO Projects, kết nối Social Accounts, đăng & xuất bản bài, xem Activity Logs (không quản lý user) |
| **Editor** | Nhân viên nội dung | Tạo/sửa bài đăng (không xuất bản/xóa), thêm từ khóa SEO, xem Dashboard/Analytics, không truy cập Social Accounts/User Management/Configuration |

Phân quyền được áp dụng ở **2 lớp**:
1. **Backend** — middleware `authorize(...roles)` chặn ở tầng API (nguồn xác thực duy nhất đáng tin).
2. **Frontend** — `requireRole(...roles)` ẩn/chặn UI tương ứng, và menu (`layout.js` → biến `MENU`)
   chỉ hiển thị mục mà role hiện tại được phép truy cập.

> Frontend chỉ để trải nghiệm người dùng tốt hơn; **không được xem là lớp bảo mật chính** —
> mọi request đều được kiểm tra lại quyền ở backend.

---

## 4. Danh sách API chính

| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| POST | `/api/auth/login` | Đăng nhập | Public |
| POST | `/api/auth/register` | Tạo user mới | Admin |
| POST | `/api/auth/refresh` | Làm mới token | Public (cần refreshToken hợp lệ) |
| POST | `/api/auth/logout` | Đăng xuất | Đã đăng nhập |
| GET/POST | `/api/posts` | Danh sách / tạo bài đăng | Admin, Manager, Editor |
| POST | `/api/posts/:id/publish` | Xuất bản bài đăng lên các nền tảng | Admin, Manager |
| DELETE | `/api/posts/:id` | Xóa bài đăng | Admin, Manager |
| GET/POST | `/api/campaigns` | Chiến dịch marketing | Xem: mọi role · Tạo/sửa: Admin, Manager |
| GET/POST | `/api/seo/projects` `/api/seo/keywords` `/api/seo/reports` | Quản lý SEO | Xem: mọi role · Sửa: theo bảng phân quyền route |
| GET/POST/DELETE | `/api/social-accounts` | Kết nối mạng xã hội | Admin, Manager |
| GET | `/api/social-accounts/config-status` | Kiểm tra ENV nền tảng nào đã cấu hình | Đã đăng nhập |
| GET/POST | `/api/notifications` | Thông báo | Đã đăng nhập |
| GET | `/api/activities` | Nhật ký hoạt động (audit log) | Admin, Manager |
| GET | `/api/dashboard/summary` `/charts` `/top-posts` `/top-campaigns` `/recent-activities` `/realtime` | Dữ liệu Dashboard | Đã đăng nhập |
| GET/PUT/DELETE | `/api/users/:id` | Quản lý người dùng | Admin |

---

## 5. Module Đăng tin (Posts)

Hỗ trợ 6 loại nội dung (trường `type`):

| type | Mô tả |
|---|---|
| `text` | Chỉ nội dung văn bản |
| `text_images` | Văn bản + nhiều ảnh (upload lên Cloudinary) |
| `text_videos` | Văn bản + nhiều video |
| `text_media` | Văn bản + ảnh + video kết hợp |
| `link` | Chia sẻ link bài viết kèm mô tả |
| `hashtag` | Bài đăng tập trung vào bộ hashtag |

Có thể chọn **1 hoặc nhiều nền tảng** cùng lúc (`platforms`: `facebook,tiktok,zalo,instagram,messenger`),
đính kèm hashtag riêng, và chọn trạng thái: `draft` (nháp) / `scheduled` (lên lịch) / `published` (đăng ngay).

**Quy trình đăng bài:**
1. Người dùng chọn loại bài đăng + nhập nội dung + upload ảnh/video (nếu có).
2. Chọn 1 hoặc nhiều nền tảng đích.
3. Lưu nháp hoặc đăng ngay → `POST /api/posts` (multipart/form-data, field ảnh/video: `media`).
4. File được upload qua Multer (memory storage) → stream trực tiếp lên Cloudinary
   (`utils/cloudinaryUpload.js`) → lưu `secure_url` vào Google Sheets.
5. Khi bấm "Đăng ngay" cho bài `draft`/`scheduled` → `POST /api/posts/:id/publish`.
   Đây là điểm tích hợp thật với Facebook Graph API / TikTok Content API / Zalo OA API /
   Instagram Graph API / Messenger Send API — controller `postController.publishPost` có
   chú thích rõ vị trí cần thay bằng lời gọi API thật, sử dụng token lưu trong sheet `SocialAccounts`.

---

## 6. SEO Manager

- **SeoProjects**: mỗi dự án gắn với 1 website (`websiteUrl`), quốc gia & ngôn ngữ mục tiêu.
- **SeoKeywords**: từ khóa cần theo dõi, rank hiện tại vs rank mục tiêu, search volume, difficulty.
- **SeoReports**: báo cáo traffic định kỳ (organic traffic, backlinks, avg. position, indexed pages)
  — hiển thị dạng biểu đồ trên trang SEO Manager & Dashboard.

---

## 7. Use case theo từng vai trò

### 👑 Admin
1. Đăng nhập → vào **User Management** tạo tài khoản cho Manager/Editor, gán vai trò, khóa/mở tài khoản.
2. Vào **Configuration** kiểm tra nền tảng nào đã cấu hình App ID/Secret trong `.env`.
3. Vào **Social Accounts** kết nối Fanpage/Kênh TikTok/Zalo OA/Instagram thật.
4. Theo dõi **Activity Logs** để giám sát toàn bộ thao tác của mọi user (audit trail).
5. Có toàn quyền xóa Post/Campaign/SEO Project nếu cần.

### 📊 Manager
1. Tạo **Campaign** mới (ngân sách, mục tiêu, thời gian chạy, nền tảng).
2. Tạo bài đăng trong **Đăng tin**, gắn bài đăng vào Campaign, chọn nhiều nền tảng, sau đó **Đăng ngay**.
3. Tạo **SEO Project** cho website công ty, thêm từ khóa cần theo dõi.
4. Theo dõi **Dashboard**/**Analytics** để đánh giá hiệu quả (views, engagement, conversion, SEO traffic).
5. Xem **Activity Logs** của đội ngũ Editor.

### ✍️ Editor
1. Soạn bài đăng (text/ảnh/video/link/hashtag) trong **Đăng tin**, lưu nháp hoặc lên lịch
   (không có quyền bấm "Đăng ngay" trực tiếp — cần Manager/Admin duyệt & xuất bản
   theo cấu hình phân quyền hiện tại — có thể điều chỉnh trong `postRoutes.js` nếu muốn Editor tự đăng).
2. Thêm từ khóa SEO cần theo dõi trong **SEO Manager**.
3. Xem **Dashboard**/**Analytics** để nắm hiệu quả nội dung mình tạo ra.
4. Nhận **Notifications** khi có cập nhật từ Manager/Admin.

---

## 8. Bảo mật đã áp dụng

- **Helmet**: thiết lập HTTP headers an toàn.
- **express-rate-limit**: giới hạn request theo IP (mặc định 200 req/15 phút; riêng đăng nhập 10 req/15 phút).
- **JWT Access + Refresh Token**: access token ngắn hạn, refresh token dài hạn lưu kèm user (thu hồi khi logout).
- **bcryptjs**: mã hóa mật khẩu một chiều, không lưu plaintext.
- **express-validator**: kiểm tra dữ liệu đầu vào ở mọi route nhạy cảm.
- **Winston Logger**: ghi log request + lỗi, phục vụ điều tra sự cố.
- **Không hardcode secrets**: toàn bộ khóa/API key nằm trong `.env`, không commit lên git (`.gitignore`).

---

## 9. Giới hạn & định hướng mở rộng

- `publishPost` hiện đang **giả lập** việc gọi API mạng xã hội thật (đổi trạng thái + ghi log).
  Để tích hợp thật, thay phần TODO trong `postController.js` bằng lời gọi Facebook Graph API,
  TikTok Content Posting API, Zalo OA API, Instagram Graph API, Messenger Send API tương ứng,
  dùng token đã lưu trong sheet `SocialAccounts`.
- Gửi email thật cho **Forgot Password** hiện chưa tích hợp SMTP/SendGrid — token được log ra
  console (dev mode). Production nên tích hợp dịch vụ email thật.
- Google Sheets API có giới hạn quota (đọc/ghi theo phút) — với lượng dữ liệu lớn, cân nhắc
  cache tầng đọc (Redis) hoặc chuyển sang DB thật khi hệ thống mở rộng quy mô lớn.
- Realtime widget (`/api/dashboard/realtime`) hiện dùng số liệu ngẫu nhiên minh họa — nên thay
  bằng polling định kỳ tới Insights API thật của từng nền tảng.
