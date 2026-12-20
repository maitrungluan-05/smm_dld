# Audit đơn giá thủ công

## Dịch vụ #2779

- **Nguồn giá**. Trang `/order?service=2779` nhận `catalogTree[].subcategories[].services[].price_vnd = 4.500.000`, `service_type = manual`, `min = 1`, `max = 10.000`. Card gọi `serviceRate`, chi tiết gọi `rateLabel`. Cả hai lấy giá từ dịch vụ đã chọn.
- **Số tiền dự kiến**. Dịch vụ này áp dụng giá mỗi 1.000. Với cùng đơn giá tại lúc xử lý, đặt 1 gói thành công dự kiến trừ 4.500đ (4.500.000 × 1 / 1.000). Chưa gửi đơn hoặc trừ tiền để kiểm chứng sổ ví.
- **Đối chiếu**. Chrome ở 1280px và 375px hiển thị 4.500đ/gói và tổng 4.500đ khi số lượng là 1. Hai số khớp công thức. Giá bán truyền tới giao diện cao gấp 10 lần giá cấu hình 450.000đ được báo. Nếu dùng 450.000đ cho mỗi 1.000 thì một gói là 450đ. Chưa xác định nguyên nhân chênh lệch giữa giá cấu hình và giá bán.
- **Audit riêng**. Đối chiếu giá cấu hình, giá bán gửi qua Inertia, giá tại thời điểm xử lý, số tiền trừ và hoàn. Xác nhận đơn vị mong muốn và cách làm tròn trước khi thay đổi nghiệp vụ. Gói min = max = 1 vẫn có giá cố định.

## /order — dữ liệu chi tiết dịch vụ

- ServiceItem không có trường trạng thái khả dụng, tốc độ xử lý, thời gian bảo hành hoặc điều kiện hoàn tiền. Chưa hiển thị các nhãn này trên panel. Không suy diễn từ tên dịch vụ, mô tả hay trạng thái đơn.
- refill và cancel chỉ xác nhận khả năng yêu cầu bảo hành hoặc hủy. Không đồng nghĩa với cam kết hoàn tiền. Giới hạn dùng min và max.
- Bộ lọc miễn phí dựa vào price_vnd bằng 0 hoặc service_type là free. Traffic dựa trên tên nền tảng hoặc slug danh mục cha. Cần xác nhận nếu backend có phân loại riêng.
