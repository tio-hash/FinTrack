# FinTrack

FinTrack là ứng dụng web tiếng Việt theo dõi thu nhập, chi tiêu và ngân sách cá nhân bằng VND. Ứng dụng dành cho sinh viên, nhân viên văn phòng và người muốn quản lý thu chi hằng ngày.

## Chức năng

- Tổng quan số dư, thu chi theo tháng, số tiền còn lại trong ngân sách, biểu đồ dòng tiền và cơ cấu chi tiêu.
- Thêm, sửa, xóa và xem giao dịch. Có màn hình riêng cho thu nhập và chi tiêu, tìm theo tên hoặc ghi chú, lọc, sắp xếp và phân trang.
- Quản lý danh mục thu chi với màu sắc và biểu tượng. Giao dịch và ngân sách liên quan phải được xử lý trước khi xóa danh mục.
- Tạo hạn mức theo danh mục và tháng. Hiển thị số đã chi, số còn lại và cảnh báo từ 80% hoặc khi vượt hạn mức.
- Xem báo cáo tháng hoặc năm, danh mục chi nhiều nhất, số dư và tỷ lệ tiết kiệm.
- Chọn giao diện sáng hoặc tối, xuất và nhập JSON, đặt lại dữ liệu hoặc thêm dữ liệu mẫu. Dữ liệu mẫu chỉ được thêm khi người dùng xác nhận.

## Công nghệ

React, TypeScript, Vite, Tailwind CSS, React Router DOM, Lucide React, Recharts và LocalStorage. Dự án dùng npm, ESLint, Vitest và Playwright.

## Cấu trúc thư mục

| Vị trí | Trách nhiệm |
| --- | --- |
| src/components | Thành phần UI, biểu đồ, bảng, biểu mẫu và tiến độ ngân sách |
| src/layouts | Thanh điều hướng, header và bố cục chính |
| src/pages | Tổng quan, giao dịch, danh mục, ngân sách, báo cáo và cài đặt |
| src/context | Giao diện trạng thái và thao tác dùng chung |
| src/services | Kiểm tra dữ liệu, thao tác CRUD và LocalStorage |
| src/utils | Lọc, định dạng và tính toán nghiệp vụ |
| src/constants | Danh mục mặc định, màu sắc và biểu tượng |
| src/types.ts, src/App.tsx, src/main.tsx | Entity, tuyến trang, trạng thái và điểm khởi động |
| tests | Kiểm thử trình duyệt Playwright |
| docs | Tài liệu kiến trúc |

## Chạy trên localhost

Sử dụng Node.js 22.12+ hoặc 24 LTS và npm. Trong Command Prompt, chạy các lệnh sau từ thư mục dự án. Trên PowerShell, dùng npm.cmd thay cho npm nếu Execution Policy chặn npm.ps1.

~~~sh
npm install
npm run dev
~~~

Mở http://localhost:5173. Lần đầu mở, ứng dụng có danh mục mặc định. Có thể vào **Cài đặt → Tạo dữ liệu mẫu** để xem biểu đồ và ngân sách với dữ liệu minh họa.

## Kiểm thử và build

~~~sh
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
~~~

Build tạo thư mục dist. Có thể chạy npm run preview và mở http://localhost:4173 để xem bản build. Playwright phục vụ bản build qua Vite preview. Có thể dùng Chrome đã cài sẵn bằng cách đặt biến môi trường FINTRACK_CHROME_PATH tới tệp thực thi trước khi chạy npm run test:e2e.

## Triển khai trên Vercel

Đưa mã nguồn và package-lock.json lên repository của bạn rồi nhập repository vào Vercel. Chọn preset Vite và phiên bản Node.js được hỗ trợ trong package.json. Dùng npm run build làm lệnh build và dist làm thư mục đầu ra. vercel.json cung cấp rewrite về index.html cho các tuyến do BrowserRouter xử lý. Sau khi triển khai, thử mở trực tiếp và tải lại /ngan-sach hoặc /bao-cao.

## Lưu trữ và giới hạn

Dữ liệu nằm trong khóa LocalStorage fintrack.data.v1 theo trình duyệt và origin. Thao tác lưu chỉ cập nhật giao diện sau khi ghi thành công. Bản lưu lỗi được giữ nguyên cho đến khi xác nhận nhập bản sao lưu hoặc đặt lại. Tệp JSON có thể chứa thông tin tài chính cá nhân.

Ứng dụng lưu phiên làm việc theo từng trình duyệt và không có tài khoản, máy chủ, đồng bộ đa thiết bị hay kết nối ngân hàng. Trình duyệt có thể xóa dữ liệu khi dọn bộ nhớ hoặc kết thúc phiên riêng tư. Các tổng tiền dùng BigInt để giữ độ chính xác. Tỷ lệ phần trăm và tọa độ biểu đồ dùng số gần đúng. Giao diện ngày và tháng phụ thuộc trình duyệt.

Xem [kiến trúc mã nguồn](docs/architecture.md) để đối chiếu entity, chức năng và luồng lưu dữ liệu.
