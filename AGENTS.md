# DLD Agency Media / DLD SMM Studio

## Môi trường
- Thư mục gốc: D:\DLD\smm_dld (Windows, chạy bằng Laragon, không dùng artisan serve)
- Local: http://127.0.0.1:8173
- Stack: Laravel 10, PHP 8.1, Inertia 1.2 + React 18 + TypeScript 5.7, Tailwind 3.4, MySQL
- Kiểm tra sau mỗi việc: `npx tsc --noEmit && npm run build` (cmd Windows, dùng &&, không viết "và")

## Cấu trúc cần biết
- resources/js/Pages/: trang (Services/AgencyHome, Services/Index dùng chung cho / và /order,
  Auth, Orders, Deposit, Admin/Dashboard và 7 tab, chỉ đọc khi làm Admin)
- resources/js/Layouts/: MarketingLayout cho Landing, CustomerLayout dùng chung cho /order và /orders
- resources/js/components/{ui,shared,landing}/
- resources/css/: app.css, studio.css (tokens), customer.css (PHẢI có nội dung, import bởi CustomerLayout)
- docs/todo-logic.md: các lỗi nghiệp vụ phát hiện được, xử lý ở đợt audit riêng

## Design system (ĐÃ CHỐT, không tự đổi)
- Light: bg #FAFAF8, surface #FFFFFF, text #1A1A1A, muted #6B6B6B, border #E4E4E0
- Accent duy nhất là xanh dương #2563EB, hover #1D4ED8. Nền nhạt #EFF6FF (light) và #172554 (dark), chữ liên kết dark #60A5FA. Không dùng tím, indigo hoặc gradient. Giữ màu trạng thái xanh lá, đỏ, vàng.
- Font Inter (tabular-nums cho giá tiền, không dùng mono cho giá). Cỡ chữ nhãn tối thiểu 13px.
- Bo góc tối đa rounded-xl, viền 1px, shadow rất nhẹ.
- Cấm: gradient mesh, glow, glassmorphism, floating cards, emoji trong heading, !important override.
- Dùng CSS variables/tokens, không hardcode màu.
- Chuyển động: framer-motion, 150-400ms, tôn trọng prefers-reduced-motion.
  Dùng wrapper dùng lại (FadeIn, Stagger), không rải code animation.

## KHÔNG ĐƯỢC ĐỘNG VÀO (trừ khi tôi yêu cầu rõ)
- Controller, route, migration, model, job, webhook
- Công thức tính tiền, trừ ví, hoàn tiền
- Tên props Inertia, hợp đồng dữ liệu trong resources/js/types/smm.ts
- Phát hiện lỗi nghiệp vụ thì GHI vào docs/todo-logic.md và báo tôi, không tự sửa.

## Quy tắc làm việc (tiết kiệm token)
- Không quét toàn project. Chỉ đọc các file liên quan đến việc được giao.
- Không đọc: vendor, node_modules, storage, public/build, .env, package-lock.json.
- Không in nội dung .env hay key provider ra màn hình.
- Mỗi phiên chỉ làm đúng một lượt. Xong phải dừng, không tự chuyển sang lượt tiếp theo. Ghi rõ điểm dừng ở phần Tiến độ.
- Không bịa số liệu, đánh giá hoặc thông tin liên hệ.
- Không tự commit, không tự push. Chờ tôi kiểm tra.
- Cuối mỗi việc: chạy tsc + build, liệt kê file đã đổi, cập nhật mục Tiến độ bên dưới.

## Design brief toàn site

StageCard/slider chỉ dùng ở hero landing. Trang khác chỉ dùng nền theo bảng variant (hero/app/none). Không tự thêm thành phần trình diễn mới.

Mọi yêu cầu giao diện mới phải sửa ở token hoặc component gốc, không vá từng trang. Dùng token trong studio.css và Tailwind, dùng chung SectionHeader, EmptyState, StatusBadge, Toast, FadeIn và Stagger. Các timing chuẩn là 150, 250 và 400 ms.

| Khu vực | Nền | Khối và thẻ |
| --- | --- | --- |
| Landing · hero | hero, strong, logo rìa | InkSection, StageCard và slider |
| Landing · bảng giá | none, sáng | Không hoa văn trên bảng |
| Landing · dịch vụ và footer | hero, strong, logo rìa | InkSection |
| Landing · sản phẩm, FAQ | app, faint, không logo | Nền surface |
| Landing · CTA | none | InkCard trong khung nội dung |
| Đăng nhập, đăng ký | hero, normal, logo rìa | Form một cột trên surface |
| Đặt đơn, lịch sử, nạp tiền, thủ công, Web & Bot, đánh giá | app, faint, logo rìa | Banner InkCard mỏng, ví InkCard có watermark và nút xanh, EmptyState có watermark |
| Quản trị | none | Không lưới, logo nền hay watermark |

Token --ink dành cho khối đen (#0B0B0C light, #1A1A1C dark), --foreground cho chữ thông thường. Chữ trên khối đen dùng --ink-foreground. Không đặt trang trí trên trường nhập liệu, bảng hay nút. Tối đa 6 logo động ở rìa, watermark tĩnh không quá 8%. Tạm dừng khi tab ẩn hoặc ngoài viewport. Dưới 768px tắt logo động, lưới trôi và tilt. Giảm chuyển động thì mọi hiệu ứng đứng yên.

## Quy tắc chuyển động và nền

- Dùng Framer Motion qua wrapper dùng lại (FadeIn, Stagger, CountUp). Không rải animation vào từng trang. Easing ease-out. Hover và nhấn 150ms, đổi nội dung và thu gọn 250ms, chuyển cảnh và hiện dần 400ms.
- Khi cuộn, hiện dần và trượt 12px một lần. Tab và chip active trượt nền bằng layoutId. Chip nền tảng hiện lần lượt cách 30ms, hover icon dịch lên 2px và xoay 6 độ, chọn thì scale 1 → 1.15 → 1.
- Card và dòng dịch vụ hover nhấc 2px, viền xanh. Nút nhấn scale 0.98 và có loading. Số dư và tổng tiền dùng CountUp khi đổi giá trị.
- Mở/thu nhóm trượt chiều cao 250ms. Panel chi tiết và chuyển trang Inertia fade 150ms. Toast khi đặt đơn thành công hoặc thất bại. Skeleton khi tải.
- Lưới faint/normal/strong. Logo nền chỉ ở rìa, 6–8 logo (ưu tiên 6), độ mờ 6–12%, chỉ dùng transform CSS. Khối đen là nền, dùng lưới và logo rõ hơn. Watermark tĩnh tối đa 8%. Không trang trí trên ô nhập, bảng, bảng giá hoặc nút.
- Dưới 768px tắt logo động và tilt, giữ lưới tĩnh và chuyển cảnh nhẹ. Dừng khi document.hidden hoặc ngoài viewport qua IntersectionObserver. prefers-reduced-motion chỉ đổi màu, mọi chuyển động đứng yên.
- Không GIF, ảnh từ domain ngoài, gradient, glow, glassmorphism, tím hoặc thư viện nặng mới. StageCard và slider bốn cảnh chỉ ở hero Landing. Accent duy nhất #2563EB.
- Ngoại lệ do người dùng duyệt riêng cho /deposit: cho phép ảnh VietQR từ https://img.vietqr.io/image/ do backend trả về cho lệnh đang chờ. Không tự đặt thời hạn.

## Tiến độ
- Dừng sau /orders, /deposit, dịch vụ thủ công, Web & Bot và Đánh giá. Dùng CustomerLayout, InkCard và các trạng thái chung. Timeline hiển thị ngày tạo và trạng thái thực tế, lọc đơn thủ công theo từng trang lịch sử. Web & Bot chỉ soạn bản nháp trong trình duyệt. Đã kiểm tra Chrome 375px/1280px bằng dữ liệu mẫu, không giao dịch thật.
- Dừng sau /order. PlatformChip và OrderCatalog dùng số dịch vụ thật, tìm tên/ID, nhóm thu gọn, 30 dòng/lượt, chế độ danh sách hoặc dropdown lưu theo trình duyệt. Panel dùng refill, cancel, min/max. Đã ghi thiếu trạng thái, tốc độ và điều kiện hoàn tiền trong docs/todo-logic.md. Kiểm thử render VI/EN trong bộ nhớ, chưa kiểm tra trực quan vì localhost không phản hồi.
- Dừng sau Auth + Layout. AuthField dùng chung có hiện/ẩn mật khẩu và lỗi theo trường, đã kiểm tra trong bộ nhớ VI/EN. Sidebar dùng layoutId và giữ trạng thái thu gọn. Giữ InkCard và CountUp của ví hiện có. Chưa thử trình duyệt hoặc đăng nhập thật ở lượt này.
- Lượt hero: hoàn thiện cảnh VietQR, timeline thủ công và API đại lý trong HeroStage.tsx, giữ cảnh 1. Nhảy cảnh lúc hover tiếp tục đúng khung đã dừng. Đã kiểm tra render VI/EN theo mốc thời gian trong bộ nhớ. Dừng sau hero.
- Lượt Landing sau phiên 2: dừng tại Landing. Git ghi nhận 9 file đã sửa và 6 file chưa theo dõi trong nhóm 15 file phiên 2. Landing đã áp dụng InkSection, LightSection, InkCard và chuyển động dùng chung. Render VI/EN đã kiểm tra ngưỡng 10 dịch vụ, 3 nền tảng, đánh giá và đơn vị giá. Chưa xem chuyển động trên trình duyệt ở lượt này vì localhost không chạy.
- Theo mã nguồn, Auth có nền hero, khu khách có nền app và CustomerBanner, Admin dùng none theo thiết kế. Không còn trang thiếu khai báo variant trong bảng. Chưa rà soát trực quan các trang ngoài Landing sau phiên 2.
- Dừng sau phiên 2 nền và khối đen. Phiên 1 và 2 đã qua TypeScript và build. Chưa triển khai đầy đủ quy tắc chuyển động mới. Chờ lượt riêng cho phiên 3 rà soát Admin, WCAG AA, light/dark, 375px, VI/EN và đo cuộn /order bằng DevTools Performance.
- Phiên 2 nền và khối đen: InkSection cho hero, dịch vụ, footer. LightSection cho sản phẩm và FAQ. InkCard cho CTA, CustomerBanner và ví. EmptyState có watermark tĩnh ngoài Admin.
- Phiên 1 nền và khối đen: token, PageBackground, FloatingLogos, InkSection, InkCard và CardWatermark.
- Auth dùng form một cột căn giữa trên nền hero, không có slider hay dữ liệu minh họa. Web & Bot dùng thẻ nội dung thường.
- Landing bỏ quảng cáo giá thấp nhất. Chỉ hiện số liệu khi đủ ngưỡng trong resources/js/config/site.ts và hiện đánh giá khi có dữ liệu duyệt. Liên hệ, chính sách và thông tin doanh nghiệp lấy từ site.ts.
- A, B, C đã qua `npx tsc --noEmit && npm run build`. Chrome đã kiểm tra 375px, 1280px, VI/EN, light/dark và reduced motion. /orders, /deposit và 7 tab Admin dùng dữ liệu mẫu trong trình duyệt. Chưa kiểm thử giao dịch hoặc thao tác ghi trên tài khoản thật.
- Phiên C: AdminLayout nền phẳng, 7 tab dùng chung useAdminDashboard. DataTable dùng cho đơn hàng, nạp tiền và quản trị. Đã thay stylesheet cũ bằng hệ token.
- Phiên B: MarketingLayout, AuthLayout, CustomerLayout và giao diện khách dùng hệ thống chung. Các chế độ /order?view=manual, /order?view=web, /order?view=feedback dùng route /order hiện có.
- Phiên A: chuẩn hóa token, component dùng chung và hero Landing. Giữ các trang nghiệp vụ cho phiên tiếp theo.
- Xong: 1A Design system, 1B Landing (hero 2 cột, bảng giá có tab)
- Landing, /order và /orders dùng token xanh dương, FilterTab, PressButton và FadeIn. Đã cập nhật ảnh WebP và placeholder liên kết theo nền tảng. Không thay đổi công thức tiền.
- /orders đã chuyển sang CustomerLayout, có trạng thái trống, bộ lọc và giao diện mobile. Đã kiểm tra bằng dữ liệu mẫu ở 375px/1280px. Chưa kiểm tra phiên đăng nhập thật, đặt đơn, refill hoặc hủy đơn.
- HeroStage trên Landing gồm 4 cảnh React minh họa, tự chuyển mỗi 5,6 giây. Ảnh WebP vẫn dùng cho showcase bên dưới.
- Chờ làm riêng: dashboard khách chuyên biệt, nghiệp vụ VietQR, lịch sử ticket, nhận báo giá và tài liệu API.
- Chờ audit #2779: price_vnd trên /order là 4.500.000đ mỗi 1.000, tương ứng 4.500đ/gói. Đối chiếu giá cấu hình 450.000đ và sổ ví theo docs/todo-logic.md.

### File giao diện thay đổi theo phiên

Các đường dẫn React bên dưới tính từ `resources/js/`, phần mở rộng mặc định là `.tsx`. Cả ba phiên cập nhật AGENTS.md.

**Phiên A**

- `tailwind.config.js`, `resources/css/studio.css`.
- `components/shared/` gồm PageBackground, FloatingLogos, StageCard, SectionHeader, FadeIn (xuất cả Stagger), StatusBadge, Toast. Dùng lại EmptyState.
- `components/Motion`, `components/landing/` gồm HeroStage, Catalog và `Pages/Services/AgencyHome`.

**Phiên B**

- `resources/css/` gồm studio.css, customer.css. Điểm vào `app.tsx`.
- `Layouts/` gồm MarketingLayout, AuthLayout, CustomerLayout.
- `Pages/` gồm Auth/Login, Auth/Register, Services/Index, Orders/Index, Deposit/Index.
- `components/Motion`, `components/landing/` gồm Catalog, HeroStage. `components/shared/` gồm Preferences, RequestState, WebBot.

**Phiên C**

- `tailwind.config.js`, `resources/views/app.blade.php`, `resources/css/` gồm app.css, studio.css, customer.css.
- `app.tsx`, `utils/format.ts`, `Layouts/` gồm AdminLayout, AuthLayout, CustomerLayout, MarketingLayout.
- `Pages/Admin/` gồm Dashboard, useAdminDashboard, ServicesTab, CategoriesTab, ManualOrdersTab, DepositsTab, ProvidersTab, AnnouncementsTab, FeedbackTab.
- `Pages/` gồm Auth/Login, Auth/Register, Services/AgencyHome, Services/Index, Orders/Index, Deposit/Index.
- `components/` gồm Motion, WelcomePopupModal, AppShell, SiteFooter, SpotlightCard, TechnicalHero. `components/landing/` gồm Catalog, HeroStage, LandingBoundary.
- `components/shared/` gồm DataTable, EmptyState, StatusBadge, Preferences, RequestState, FadeIn, Toast, FloatingLogos, PageBackground, SectionHeader, StageCard, WebBot. Danh sách bao gồm file chỉ chuẩn hóa định dạng.
