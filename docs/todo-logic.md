# Audit đơn giá thủ công

Kiểm tra dịch vụ #2779 và các dịch vụ thủ công có min/max khác 1. Hiện OrderController và phần ước tính trên /order dùng giá mỗi 1.000 cho nhóm này. Gói min = max = 1 có giá cố định. serviceRate quy đổi đơn giá hiển thị sang từng gói.

Đối chiếu giá nhập ở Admin, giá dự kiến, số tiền trừ ví và hoàn tiền cho số lượng 1, 1.000 và giới hạn min/max. Xác nhận đơn vị mong muốn và quy tắc làm tròn trước khi thay đổi nghiệp vụ hoặc dữ liệu.
