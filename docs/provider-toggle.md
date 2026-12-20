Đọc AGENTS.md. Việc này CHỈ ĐỌC, KHÔNG SỬA. Không in .env/API key.

Tab Admin "Nhà cung cấp API" có nút "Xóa / Tắt" nhưng tôi không tắt được provider.
Báo cáo ngắn:
1. Nút đó gọi route/controller nào? Nó xóa hay đặt cờ tắt? Có lỗi gì khiến không tắt được?
2. Bảng providers hiện có cột nào cho trạng thái (is_active, sync_enabled...)? Ý nghĩa từng cột.
3. Những nơi nào đang dùng provider: lọc dịch vụ hiển thị cho khách, đặt đơn, job sync danh sách
   dịch vụ, job đồng bộ trạng thái đơn, refill/cancel. Mỗi nơi có kiểm tra provider bật/tắt chưa?
4. Đề xuất thay đổi tối thiểu (chưa làm) cho hành vi sau:
   - Tắt provider: ẩn dịch vụ khỏi khách, chặn đơn mới, dừng sync danh sách/giá.
   - Vẫn theo dõi trạng thái/hoàn tiền/refill cho đơn đang chạy của provider đã tắt.
   - Xóa chỉ khi chưa có đơn, ngược lại lưu trữ (archived).
   - Tự tạm dừng khi API lỗi N lần liên tiếp hoặc số dư dưới ngưỡng, kèm lý do và báo Telegram.
   - Cờ bật/tắt từng dịch vụ và giá đã chỉnh KHÔNG bị thay đổi khi bật/tắt provider.
Ghi kết quả vào docs/provider-toggle.md. Không commit.