Đọc AGENTS.md. Việc này là ĐO VÀ BÁO CÁO, không sửa code ứng dụng. Không in .env/API key.

Triệu chứng: trang landing (/) tải chậm trên local, có khối skeleton hiện đè lên hero.

1. Xác định cách đang chạy: có public/hot không? .env có APP_DEBUG, APP_ENV, CACHE_DRIVER,
   SESSION_DRIVER, QUEUE_CONNECTION nào (chỉ báo giá trị không nhạy cảm)?
   php.ini opcache có bật không (php -i | findstr opcache)?
2. Đọc controller của route "/" và "/order": trả bao nhiêu service trong Inertia props?
   Có truy vấn N+1 không? Có gọi API provider hay sync trong request không?
   Ước tính kích thước JSON props khi DB có ~4000 dịch vụ.
3. Chạy npm run build, báo kích thước từng chunk (đặc biệt app, vendor, admin) và chunk nào >500KB.
   Kiểm tra simple-icons/framer-motion có đang import cả thư viện không.
4. Tìm nguyên nhân skeleton đè lên hero (LandingBoundary / lazy fallback định vị tuyệt đối?).
5. Đề xuất sửa theo thứ tự lợi ích/chi phí (chưa thực hiện): giới hạn dữ liệu landing,
   cache, lazy-load HeroStage/Admin, manualChunks cho vite, sửa vị trí skeleton.
Ghi kết quả vào docs/perf-report.md. Không commit, không push.