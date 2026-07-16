# ByteForge Downloader — v1.1.2

Ứng dụng web tải video/audio/playlist/kênh từ nhiều nền tảng (YouTube, TikTok,
Douyin, Bilibili, X/Twitter, Facebook, Instagram, Threads...), dựa trên
[`yt-dlp`](https://github.com/yt-dlp/yt-dlp) + `ffmpeg`.

- **Backend**: Python (FastAPI) + yt-dlp — lấy metadata, tải và xử lý file, quản lý job.
- **Frontend**: React (Vite) — giao diện "Forge", hỗ trợ song ngữ VN (mặc định) / EN.
- **Triển khai**: Docker Compose (2 container: `backend`, `frontend` + nginx reverse proxy `/api`).

---

## ⚠️ Lưu ý quan trọng trước khi dùng

- Việc tải nội dung từ các nền tảng trên có thể **vi phạm Điều khoản dịch vụ
  (ToS)** của chính nền tảng đó, tuỳ vào mục đích sử dụng và luật bản quyền tại
  nơi bạn sinh sống. Bạn chịu trách nhiệm đảm bảo việc sử dụng công cụ này là
  hợp pháp (ví dụ: chỉ tải nội dung bạn sở hữu, nội dung public domain, hoặc
  cho mục đích cá nhân được luật pháp cho phép).
- Không dùng công cụ để tải và phát tán lại nội dung có bản quyền mà chưa được
  phép.
- `yt-dlp` cập nhật rất thường xuyên để theo kịp thay đổi của các nền tảng —
  hãy cập nhật định kỳ (xem phần "Bảo trì" bên dưới), nếu không việc tải có
  thể lỗi khi nền tảng đổi cấu trúc trang.

---

## 1. Chạy nhanh bằng Docker Compose (khuyến nghị cho VPS)

Yêu cầu: máy chủ đã cài **Docker** và **Docker Compose**.

```bash
git clone <repo-cua-ban> byteforge-downloader
cd byteforge-downloader
docker compose up -d --build
```

Sau khi build xong:
- Truy cập `http://<ip-vps-cua-ban>/` để dùng ứng dụng.
- Nginx trong container `frontend` sẽ tự proxy các request `/api/*` sang
  container `backend`.

### Chạy sau domain + HTTPS

Khuyến nghị đặt một reverse proxy ở tầng ngoài (Caddy, Traefik, hoặc Nginx +
Certbot) trỏ về cổng `80` của container `frontend` để có HTTPS. Ví dụ nhanh
với Caddy (`Caddyfile`):

```
downloader.example.com {
    reverse_proxy localhost:80
}
```

### Biến môi trường backend (khai báo trong `docker-compose.yml`)

| Biến                  | Mặc định | Ý nghĩa                                              |
|-----------------------|----------|-------------------------------------------------------|
| `BF_CORS_ORIGINS`     | `*`      | Danh sách origin được phép gọi API, cách nhau bởi dấu phẩy |
| `BF_JOB_TTL_SECONDS`  | `7200`   | Sau bao lâu thì job + file tải xuống bị tự động xoá   |
| `BF_DATA_DIR`         | `/app/data` | Thư mục lưu file tải về & cookie (đã mount volume)  |

---

## 2. Chạy thủ công (phát triển / dev)

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
# Cần cài ffmpeg trên máy: sudo apt install ffmpeg  (hoặc brew install ffmpeg trên macOS)
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite dev server chạy ở `http://localhost:5173` và tự proxy `/api` sang
`http://localhost:8000` (xem `vite.config.js`).

---

## 3. Hướng dẫn lấy cookie (để tải nội dung riêng tư / giới hạn tuổi / cần đăng nhập)

Ứng dụng đã có hướng dẫn ngay trong giao diện (mục "Hướng dẫn lấy cookie"),
tóm tắt lại:

1. Cài tiện ích trình duyệt **"Get cookies.txt LOCALLY"** (có trên Chrome Web
   Store / Edge Add-ons / Firefox Add-ons).
2. Đăng nhập vào nền tảng bạn cần (YouTube, TikTok, Facebook...) ngay trên
   trình duyệt đó.
3. Mở tiện ích **tại chính trang bạn muốn tải**, bấm **Export** để tải về file
   `cookies.txt` (định dạng Netscape).
4. Vào ứng dụng ByteForge, tải file `cookies.txt` đó lên trước khi bấm **Tải
   xuống**.

File cookie được lưu tạm trên server và tự động dọn dẹp theo `BF_JOB_TTL_SECONDS`.
Không chia sẻ file cookie cho người khác vì nó có thể dùng để đăng nhập vào
tài khoản của bạn.

**Lưu ý quan trọng:** cookie hoạt động theo domain. Nếu bạn tải từ nhiều nền
tảng khác nhau trong cùng 1 phiên (vd: vừa tải YouTube xong lại tải Douyin),
bạn phải **export và upload lại đúng file cookie của nền tảng đang tải** —
không dùng chung 1 file cookie YouTube để tải Douyin/Facebook/TikTok...
được, vì mỗi file chỉ chứa cookie của domain lúc export.

---

## 4. Cấu trúc thư mục

```
byteforge-downloader/
├── backend/
│   ├── app/
│   │   ├── main.py         # API endpoints (FastAPI)
│   │   ├── downloader.py   # Wrapper quanh yt-dlp
│   │   ├── jobs.py         # Quản lý job tải (in-memory) + dọn dẹp
│   │   └── config.py       # Cấu hình chung
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/     # Header, Footer, ResultPanel, OptionsPanel...
│   │   ├── i18n.js         # Từ điển VN/EN
│   │   ├── api.js          # Gọi API backend
│   │   └── App.jsx
│   ├── nginx.conf
│   └── Dockerfile
└── docker-compose.yml
```

---

## 5. Bảo trì

- Cập nhật `yt-dlp` thường xuyên (nền tảng hay đổi cấu trúc, dễ khiến bản cũ
  lỗi tải):
  ```bash
  docker compose build --no-cache backend
  docker compose up -d backend
  ```
- Job & file tải về tự động bị xoá sau `BF_JOB_TTL_SECONDS` (mặc định 2 giờ)
  để tránh đầy ổ đĩa server.
- Vì job được lưu in-memory, khi restart container `backend` thì các job đang
  chạy sẽ mất (file đã tải xong trong `bf_data` volume vẫn còn cho tới khi hết
  hạn). Với tải lượng lớn/nhiều người dùng đồng thời, cân nhắc thay in-memory
  job store bằng Redis + Celery.

---

## 6. Deploy trên Render (free tier)

Xem hướng dẫn chi tiết trong phần chat, tóm tắt nhanh:

1. Đẩy code lên GitHub.
2. Tạo **Web Service** cho `backend/` (runtime Docker) → có URL dạng
   `https://xxx.onrender.com`.
3. Tạo **Static Site** cho `frontend/` (build: `npm install && npm run build`,
   publish dir: `dist`) → set biến môi trường build
   `VITE_API_BASE=https://xxx.onrender.com/api`.
4. Set `BF_CORS_ORIGINS` trên backend bằng đúng URL của static site.

Lưu ý: Web Service free của Render tự "ngủ" sau 15 phút không có request, và
tài nguyên ổ đĩa là ephemeral (mất khi redeploy) — job tải đang chạy nền có
thể bị ngắt giữa chừng nếu service ngủ. Phù hợp để demo/dùng nhẹ, chưa phù hợp
cho traffic thật, nhiều video dài.

## 7. Về lỗi "Requested format is not available" trên YouTube

Từ 2025-2026, YouTube liên tục siết chặt cơ chế chống bot: ép nhiều client
"web" dùng kiểu streaming mới (SABR) và yêu cầu "PO Token" để lấy được link
định dạng thật, thay vì trả về ảnh (thumbnail/storyboard) rỗng. Đây là cuộc
rượt đuổi liên tục giữa YouTube và cộng đồng `yt-dlp` — **không có cách nào
đảm bảo chắc chắn 100% lúc nào cũng tải được**, kể cả bản `yt-dlp` mới nhất.

Ứng dụng đã có sẵn 2 lớp giảm thiểu:
- Cài `nodejs` trong container backend để `yt-dlp` có JS runtime giải các
  thử thách chữ ký (n-challenge/signature) của YouTube.
- Ưu tiên thử nhiều "player client" khác nhau (`android`, `web`, `tv`) —
  client `android` thường ít bị ép SABR/PO Token hơn `web`.

Nếu vẫn gặp lỗi thường xuyên, các bước nâng cao (tự tìm hiểu thêm nếu cần):
- Đọc hướng dẫn chính thức về PO Token:
  https://github.com/yt-dlp/yt-dlp/wiki/PO-Token-Guide — có plugin cộng đồng
  (`bgutil-ytdlp-pot-provider`) chạy kèm 1 service nhỏ để tự sinh PO Token.
- Luôn dùng cookie của tài khoản YouTube đã đăng nhập thật (không phải ẩn
  danh) — tài khoản có lịch sử hoạt động thật thường ít bị chặn hơn.
- Với các nền tảng khác (TikTok, Facebook, Instagram, Bilibili...) thường
  chưa gặp vấn đề SABR/PO Token nghiêm trọng như YouTube.

**Douyin** hiện cũng đang có vấn đề tương tự ở tầng thư viện lõi: lỗi
`Fresh cookies (not necessarily logged in) are needed` xảy ra ngay cả khi
cookie hợp lệ, do ByteDance liên tục đổi cơ chế ký request riêng cho domain
`douyin.com` (khác với TikTok quốc tế). Đây là vấn đề đang mở trên chính
GitHub của `yt-dlp` (chưa có bản vá triệt để tính đến giữa 2026).

**Lớp dự phòng (fallback) cho Douyin/TikTok:** app đã tích hợp thêm thư viện
`douyin-tiktok-scraper` (dựa trên dự án `Evil0ctal/Douyin_TikTok_Download_API`)
làm phương án 2. Cơ chế: **yt-dlp luôn được thử trước** cho MỌI nền tảng;
chỉ khi yt-dlp thất bại VÀ url thuộc `douyin.com`/`tiktok.com`, app mới tự
động thử lại qua thư viện dự phòng này. Vài lưu ý quan trọng:
- Fallback chỉ áp dụng cho video đơn lẻ, không áp dụng cho playlist/kênh.
- Fallback **không hỗ trợ chọn chất lượng** — luôn lấy bản tốt nhất không
  watermark mà thư viện tìm được (dropdown chất lượng bị bỏ qua trong
  trường hợp này).
- Thư viện bên thứ 3 này không có schema JSON chính thức ổn định 100%, nên
  code dò tìm link video theo nhiều key có thể có (xem
  `backend/app/fallback_scraper.py`) — nếu ByteDance đổi cấu trúc trả về,
  có thể cần cập nhật thêm tên key trong `_VIDEO_URL_KEYS`.
- Đây vẫn là "best-effort" — không đảm bảo chắc chắn 100% lúc nào cũng
  tải được, chỉ là tăng thêm cơ hội thành công so với chỉ dùng yt-dlp.

## 8. Giới hạn hiện tại (v1.1.2)

- Playlist/kênh nhiều video sẽ được đóng gói thành `.zip` khi tải nhiều hơn 1
  video cùng lúc.
- Job lưu in-memory — chưa phù hợp để scale ngang nhiều instance backend
  (cần thêm shared store như Redis nếu muốn chạy nhiều bản sao backend).
- Chưa có xác thực người dùng / giới hạn tốc độ (rate limit) — nếu public ra
  internet cho nhiều người dùng, nên thêm reverse-proxy rate limiting hoặc
  xác thực để tránh bị lạm dụng.
- Thư viện dự phòng `douyin-tiktok-scraper` (fallback cho Douyin/TikTok) là
  gói của bên thứ 3, không do đội ngũ app này duy trì — nếu ByteDance đổi
  cơ chế chống bot, gói này cũng có thể cần thời gian để được vá lại.
