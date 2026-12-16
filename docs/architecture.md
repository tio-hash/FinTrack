# Kiến trúc FinTrack

FinTrack dùng kiến trúc React Component. Các tệp dưới đây mô tả ranh giới dữ liệu, giao diện và xử lý sự kiện để đối chiếu vai trò tương ứng khi phân tích MVC.

## Entity

| Entity trong src/types.ts | Thuộc tính |
| --- | --- |
| Transaction | id, title, type, amount, categoryId, date, note, createdAt, updatedAt |
| Category | id, name, type, color, icon |
| Budget | id, categoryId, month, limit |
| AppSettings | theme |
| AppData | version, transactions, categories, budgets, settings |

TransactionType có hai giá trị income và expense. Mã bản ghi mới dùng crypto.randomUUID. Ngày giao dịch dùng lịch địa phương theo định dạng YYYY-MM-DD. Tháng dùng YYYY-MM. Thời điểm tạo và cập nhật lưu dưới dạng ISO UTC.

## Lưu trữ và nghiệp vụ

- src/services/storage.ts cung cấp emptyData, loadData, saveData và parseBackup. Toàn bộ AppData nằm trong khóa fintrack.data.v1. parseBackup kiểm tra phiên bản, cấu trúc bản ghi, số tiền, ngày tháng, ID trùng, loại danh mục tương ứng và cặp danh mục–tháng của ngân sách.
- src/services/records.ts cung cấp saveTransaction, saveCategory và saveBudget cho thao tác tạo hoặc sửa. deleteTransaction, deleteCategory và deleteBudget trả về trạng thái sau khi xóa. categoryInUse kiểm tra tham chiếu trước khi xóa hoặc đổi loại danh mục. addSampleData tạo dữ liệu giả theo sáu tháng gần nhất và giữ các hạn mức đã có.
- src/utils/finance.ts cung cấp totals, inPeriod, budgetUsage, expenseBreakdown, recentMonths, monthlySeries và filterTransactions. money định dạng VND bằng Intl.NumberFormat. budgetUsage chỉ cộng giao dịch chi tiêu cùng tháng và danh mục. totals trả tỷ lệ tiết kiệm null nếu thu nhập bằng 0.
- src/constants/categories.ts lưu biểu tượng, bảng màu và danh mục mặc định.

## Giao diện và sự kiện

- src/main.tsx gắn React và BrowserRouter. src/App.tsx khai báo tuyến trang, giữ trạng thái đang hiển thị, mở biểu mẫu và xử lý toast. src/context/AppContext.ts cung cấp dữ liệu và thao tác cho component con.
- src/layouts/Layout.tsx kết xuất sidebar, menu di động và header. Nút giao diện gọi commit. Nút thêm nhanh gọi openTransaction.
- Dashboard và Reports gọi các phép tính rồi truyền kết quả cho CashflowChart và ExpenseChart. TransactionTable nhận giao dịch đã chọn và chuyển sự kiện sửa, xóa cho trang gọi nó.
- Transactions gọi change để cập nhật bộ lọc, đặt lại phân trang và dùng filterTransactions để tạo danh sách. Categories và Budgets quản lý biểu mẫu và hộp thoại xác nhận của từng trang. CategoryForm và BudgetForm có hàm handleSubmit để chuẩn hóa dữ liệu và gọi nghiệp vụ tương ứng.
- SettingsPage dùng exportBackup để tạo tệp tải xuống và readBackup để đọc, kiểm tra tệp JSON rồi mở hộp thoại xác nhận. BudgetProgress kết xuất thanh tiến độ và cảnh báo theo budgetUsage.

## Luồng thêm giao dịch

1. Người dùng bấm nút thêm ở header hoặc trang giao dịch. openTransaction mở TransactionForm và có thể đặt trước loại thu hoặc chi theo trang.
2. Sau khi người dùng gửi biểu mẫu, handleSubmit đọc FormData, chuẩn hóa chuỗi và chuyển số tiền sang number.
3. handleSubmit gọi commit với hàm cập nhật saveTransaction. Hàm này kiểm tra số tiền nguyên an toàn, ngày, trường bắt buộc và loại danh mục, sau đó tạo bản ghi mới có ID và dấu thời gian.
4. commit trong App gọi saveData. Nếu ghi thành công, App công bố trạng thái mới qua AppContext, hiện toast và biểu mẫu đóng. Nếu kiểm tra hoặc ghi thất bại, App hiện thông báo lỗi và biểu mẫu vẫn mở.
5. Các component đọc dữ liệu từ context kết xuất lại. Các tổng, biểu đồ và ngân sách được tính từ giao dịch mới. Lần tải tiếp theo khởi tạo trạng thái qua loadData.

## Giới hạn hiện tại

Dữ liệu được đọc vào bộ nhớ và lọc trực tiếp trong trình duyệt. LocalStorage lưu toàn bộ bộ dữ liệu trong một lần ghi. Sự kiện storage cập nhật các tab khác cùng origin. Các tab ghi đồng thời vẫn có thể ghi đè dữ liệu của nhau. Số tiền mỗi bản ghi là số nguyên an toàn. Các tổng tiền dùng BigInt. Tỷ lệ phần trăm và hình học của biểu đồ dùng Number. Bản sao lưu chỉ hỗ trợ schema phiên bản 1.
