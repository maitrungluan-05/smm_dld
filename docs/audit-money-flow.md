Đọc AGENTS.md. CHỈ ĐỌC, KHÔNG SỬA CODE, KHÔNG TẠO GIAO DỊCH. Không in nội dung .env hay API key.

Chính sách ví đã chốt: tiền nạp vào ví KHÔNG rút/hoàn về ngân hàng; đơn lỗi/hủy/hoàn một phần
chỉ hoàn VỀ VÍ. Đọc code backend thật (service giá/provider, sync dịch vụ, controller đặt đơn,
ví/ledger, webhook VietQR, job đồng bộ, Admin cập nhật giá) và báo cáo:

A. TIỀN TỆ
1. Giá gốc USD đổi sang VND ở đâu (file:dòng)? Tỷ giá lấy từ đâu (cột rate trên provider, hằng số,
   .env, API)? Có phí đệm không? Công thức giá bán = ? Làm tròn kiểu gì?
2. Giá bán có bị tính lại khi job sync chạy không? Tỷ giá hoặc % lãi đổi thì giá hiện tại đổi thế nào?
3. Đơn hàng có lưu cost_usd, rate, cost_vnd, sell_vnd tại thời điểm đặt chưa?
4. Đề xuất: cấu hình tỷ giá + phí đệm, cột giá vốn VND và lãi/1000 trong Admin,
   cảnh báo giá bán < giá vốn.

B. DỊCH VỤ THỦ CÔNG #2779
1. price_vnd đã đổi từ 450.000 lên 4.500.000 lúc nào, do đâu (Admin update, job sync, markup, seeder)?
2. Khi đặt dịch vụ thủ công, backend tính số tiền trừ bằng đoạn code nào (file:dòng)?
   Có chia 1000 không? Có nhánh riêng cho dịch vụ thủ công không?
3. Có cột/flag phân biệt "tính theo gói" chưa? Đề xuất 2 phương án (pricing_mode per_package/per_1000,
   hoặc quy đổi dữ liệu), nêu rủi ro với đơn cũ.

C. DÒNG TIỀN NGUỒN
1. Quy trình đặt đơn hiện tại: trừ ví -> gọi provider theo thứ tự nào?
   Có gọi balance của provider trước khi gửi đơn không?
2. Khi provider hết số dư hoặc lỗi thì đơn và tiền khách ra sao? Có hoàn tiền tự động,
   có idempotency key không?
3. Có cảnh báo số dư provider thấp (Telegram/email) không? Có tự ẩn dịch vụ khi nguồn hết tiền không?
4. Có failover sang nguồn khác không?
5. Có trang đối soát: tổng ví khách, tiền ngân hàng nhận (VietQR), số dư từng provider không?

D. CHÍNH SÁCH VÍ
1. Ledger có loại giao dịch hoặc chức năng admin nào cho rút/hoàn về ngân hàng không?
2. Mọi luồng hoàn tiền (đơn lỗi, Canceled, Partial) có hoàn về ví, đúng tỷ lệ, có idempotency key,
   ghi ledger balance_before/after không?
3. Giao dịch nạp không khớp (sai nội dung, lệch tiền, trùng) đi vào đâu? Admin xử lý thế nào, có log lý do?
4. Admin cộng/trừ ví thủ công có bắt buộc lý do và ghi log người thực hiện không?
5. Webhook VietQR: idempotent chưa (mã giao dịch ngân hàng unique), có xác thực chữ ký/secret/IP không?

E. ĐỀ XUẤT (không thực hiện)
Thay đổi tối thiểu để có: trạng thái đơn "awaiting_provider_funds", ngưỡng số dư tối thiểu từng provider,
job gửi lại đơn chờ sau khi nạp nguồn, báo Telegram đúng số tiền cần nạp, trang đối soát 3 con số
(ví khách, tiền ngân hàng, số dư nguồn), giới hạn đơn lớn. Nêu rủi ro với dữ liệu đơn cũ.

Ghi kết quả vào docs/audit-money-flow.md, bảng sắp theo mức độ Critical/High/Medium/Low
(file:dòng, mô tả, kịch bản lỗi, đề xuất). Không commit.