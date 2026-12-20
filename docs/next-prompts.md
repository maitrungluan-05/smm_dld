Đọc AGENTS.md. AdminLayout variant none (không lưới/logo). Dùng token, DataTable, StatusBadge chung.
Chia Dashboard.tsx thành tab/component nhỏ, giữ nguyên props và logic. Thẻ thống kê có thể là InkCard
không watermark. Rà soát toàn site: hardcode màu, !important, font mono cho giá, cam/xanh cũ;
kiểm tra 375px, light/dark, VI/EN, reduced-motion, contrast AA, cuộn mượt (DevTools Performance).
Báo cáo cảnh báo bundle > 500KB: đề xuất tách code (lazy-load HeroStage, Admin).
Xong: tsc + build, liệt kê file đổi, cập nhật Tiến độ. Không commit, không push.