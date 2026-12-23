# Kiểm thử và chụp ảnh FinTrack V1.1

## Phạm vi và cách chạy

Kết quả ngày 23/12/2026 trên Windows, Node.js 26.15.0, Chrome headless và Firebase SDK 13.5.1. Chạy từ thư mục dự án bằng Command Prompt. Nếu Chrome nằm ở vị trí khác, sửa đường dẫn hoặc cài Chromium bằng npx playwright install chromium và bỏ dòng set.

~~~bat
npm install
npm run lint
npm run typecheck
npm run test
npm run build
set "FINTRACK_CHROME_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe"
npm run test:e2e
~~~

Vitest chạy 32 trường hợp trong bốn tệp, gồm kiểm thử thuần và LocalStorage giả lập trong bộ nhớ. Playwright chạy bảy kịch bản trên Vite riêng với StrictMode, Firebase SDK và Authentication Emulator của demo-fintrack. Để trống cổng 4173 và 9099 trước khi chạy. npx cần mạng khi tải CLI lần đầu. tests/emulator.ts kiểm tra ID dự án thử nghiệm trước khi kết nối. tests/accounts.ts tạo tài khoản ngẫu nhiên và áp dụng mã thao tác trên emulator. Một kịch bản dùng Playwright chặn hai yêu cầu lần đầu để tái hiện lỗi đăng ký dở dang.

Các dòng dưới đây tách từng hành vi trong cùng kịch bản. PASS chỉ áp dụng cho môi trường ghi ở từng dòng. Việc phát thư đến hộp thư thật cần được kiểm tra riêng. Dùng dữ liệu giả và tài khoản thử nghiệm. Tránh chia sẻ log của emulator, tệp sao lưu hoặc ảnh có liên kết thao tác.

## Bảng test case

| Test ID | Chức năng | Điều kiện ban đầu | Dữ liệu thử | Các bước thực hiện | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- | --- |
| U01 | Email hợp lệ | Vitest | Gmail, Outlook, Hotmail, Yahoo, iCloud, Proton, Mailinator, trường, công ty | Gọi validEmail với dấu cộng và khoảng trắng ngoài | Chấp nhận đủ 9 miền | 9 miền hợp lệ | PASS |
| U02 | Email sai | Vitest | Thiếu phần tên, sai dấu @, khoảng trắng hoặc nhãn miền rỗng | Gọi validEmail | Từ chối | 7 mẫu bị loại | PASS |
| U03 | Họ tên và mật khẩu | Vitest | Tên tiếng Việt, chuỗi trắng, mật khẩu ngắn hoặc dài, ký tự đặc biệt | Kiểm tra tên, độ dài và xác nhận | Giữ khoảng trắng mật khẩu, báo sai khi khác | Đúng với từng mẫu | PASS |
| U04 | Lỗi Firebase | Vitest | Lỗi đăng nhập, mạng, giới hạn lượt | Gọi authError | Thông báo tiếng Việt, ẩn lỗi kỹ thuật | Đúng nội dung | PASS |
| U05 | Khóa UID | LocalStorage giả lập | Khóa cũ và A, B | Khởi tạo A, nhập bản V1.0 cho B, tạo mẫu và reset A | Khóa cũ và B độc lập | B giữ chủ đề tối, A về mặc định | PASS |
| U06 | JSON sai và lỗi lưu trữ | Vitest, mock | JSON hỏng, UID đích, trường thừa, trùng ID hoặc hạn mức, quota | Kiểm tra parseBackup, loadData, saveData | Chặn nhập sai, báo lỗi đọc và ghi | Giữ bản cũ và phát hiện lỗi | PASS |
| U07 | Nghiệp vụ tài chính | Vitest | Số lớn, thu nhập 0, giao dịch nhiều tháng | Chạy finance.test.ts và records.test.ts | Đúng số dư, tỷ lệ, lọc, CRUD và ràng buộc | Các kiểm thử nghiệp vụ đạt | PASS |
| E01 | Bảo vệ Dashboard | Chrome và emulator, phiên trống | / | Mở trực tiếp, chọn Đăng ký | Tới đăng nhập rồi đăng ký | Đúng tuyến và tiêu đề | PASS |
| E02 | Đăng ký | Emulator | Email ngẫu nhiên, tên có dấu | Điền form, gửi rồi mở /giao-dich | Yêu cầu xác minh, khóa gửi lại sau tải lại | Chặn truy cập và khóa gửi lại | PASS |
| E03 | Xác minh | Tài khoản mới trên emulator | Mã xác minh của emulator | Bấm kiểm tra trước và sau khi áp dụng mã | Báo chưa xác minh rồi về tuyến đã yêu cầu | Trở về /giao-dich | PASS |
| E04 | Hồ sơ và mật khẩu | Phiên đã xác minh | Tên mẫu, hai mật khẩu sinh ngẫu nhiên | Sửa tên, đổi mật khẩu, đăng xuất, Back, thử mật khẩu cũ rồi mới | Tên đổi, trường trống, Back bị chặn, chỉ mật khẩu mới đăng nhập được | Đúng cả chuỗi | PASS |
| E05 | Quên mật khẩu | Emulator, tài khoản đã tạo | Thư đặt lại của emulator | Yêu cầu thư, áp dụng mã, đăng nhập lại | Thông báo chung, vào Dashboard | Đăng nhập bằng mật khẩu mới | PASS |
| E06 | Phiên theo tab | Bỏ ghi nhớ | Tab mới độc lập | Đăng nhập, mở tab mới cùng origin | Tab mới yêu cầu đăng nhập | Chuyển về /dang-nhap | PASS |
| E07 | Tách tài khoản | Emulator, hai UID A và B | Khoản chi 75.000 ₫ | Đăng nhập A có ghi nhớ, thêm khoản chi, đổi sang B rồi trở lại A | B có danh sách trống, A giữ khoản chi | Khoản chi, email và chủ đề đúng tài khoản | PASS |
| E08 | Nhiều tab | A có ghi nhớ | Hai tab cùng trình duyệt | Sửa dữ liệu từ tab đầu, mở form sửa tại tab hai, đăng xuất tab đầu | Tab hai đồng bộ, đóng form và về đăng nhập | Tab hai nhận thêm cả phiên B và chủ đề của B | PASS |
| E09 | Đăng ký dở dang | Emulator và chặn yêu cầu qua Playwright | Lỗi lưu tên và gửi thư lần đầu | Tạo tài khoản, lưu lại tên, gửi lại thư, áp dụng mã và phát sự kiện focus | Hoàn tất bằng tài khoản đã tạo | Đến Dashboard | PASS |
| E10 | Giao dịch và biểu đồ | Emulator, đã xác minh | Thu 1.000.000 ₫, chi 200.000 ₫ | Thêm, tìm ghi chú, lọc, sửa chi thành 320.000 ₫, kiểm tra biểu đồ và xóa chi | Số dư từ 800.000 xuống 680.000 ₫, cơ cấu chi đổi | Đúng bảng, tooltip, số dư và trạng thái trống | PASS |
| E11 | Ngân sách và báo cáo | Khoản chi 320.000 ₫ | Hạn mức 400.000 rồi 300.000 ₫ | Tạo, chỉnh sửa, F5 /ngan-sach, xóa khoản chi và xem báo cáo năm | Cảnh báo 80%, vượt hạn mức, tiết kiệm 100% sau xóa | Đúng cả ba trạng thái | PASS |
| E12 | Theme và JSON | Emulator | Tài khoản có một giao dịch | Chuyển tối, F5, xuất, đặt lại, nhập tệp lỗi rồi tệp đúng | Có xác nhận và khôi phục dữ liệu | Chủ đề và giao dịch được phục hồi | PASS |
| E13 | Responsive | Chrome | 375, 390, 768 px và desktop | Mở form tài khoản, Dashboard, menu, thêm danh mục và thử số âm | Không tràn ở chiều rộng đã đo, chặn số âm | Kiểm tra chiều rộng, menu và form đạt | PASS |
| S01 | Đọc dữ liệu trước xác thực | Vite preview bản dist và Chrome trống | /tai-khoan | Theo dõi getItem với tiền tố fintrack.data. khi mở trang | Về đăng nhập trước khi đọc | 0 lượt đọc, 0 lỗi trình duyệt | PASS |
| S02 | Thiếu cấu hình | Vite riêng, vô hiệu giá trị API trong tiến trình thử | /tai-khoan | Mở Chrome trống và kiểm tra alert | Có hướng dẫn cấu hình | Hiện Chưa thể mở FinTrack, 0 lượt đọc dữ liệu | PASS |
| Q01 | Chất lượng bản phát hành | Node và npm | Mã V1.1 | Chạy lint, typecheck và build | Các lệnh thành công | Mã thoát 0, tạo dist/index.html và assets | PASS |
| P01 | Gmail thật | Firebase thật, hộp thư thử do người kiểm thử quản lý | Email Gmail thử nghiệm | Đăng ký, kiểm tra thư đến và spam, mở liên kết, quay lại | Mở Dashboard sau khi xác minh | Chưa chạy | NOT RUN |
| P02 | Mailinator thật | Firebase thật | Địa chỉ thử duy nhất, tên và dữ liệu giả | Đăng ký, kiểm tra đúng hộp thư, xác minh nếu nhận được | Cho gửi yêu cầu, chỉ mở khi Firebase xác nhận | Chưa kiểm tra giao thư | NOT RUN |
| P03 | Đặt lại mật khẩu thật | Tài khoản thử trên Firebase | Email đã đăng ký | Yêu cầu thư, dùng trang mặc định của Firebase, đăng nhập lại | Mật khẩu mới có hiệu lực | Chưa chạy | NOT RUN |
| P04 | Vercel | Bản V1.1 đã triển khai và cấu hình domain | Tài khoản thử | Mở trực tiếp và F5 các route tài khoản, /ngan-sach và /bao-cao | Ứng dụng nhận URL, guard đúng phiên | Chưa triển khai V1.1 | NOT RUN |

## Kiểm tra thủ công với hai tài khoản

1. Mở cùng trình duyệt và cùng địa chỉ website. Tạo hai tài khoản thử A và B với hai địa chỉ riêng. Đối với Gmail và Mailinator, thực hiện P01, P02 độc lập. Chỉ đánh dấu nhận thư khi quan sát được thư. Nếu bên nhận từ chối hoặc thư chưa tới, ghi lại trạng thái thực tế và giữ bước xác minh.
2. Với A, bật ghi nhớ, thêm giao dịch mẫu dễ nhận biết rồi mở tab thứ hai. Kiểm tra tên giao dịch trên cả hai tab. Mở form sửa ở tab hai và đăng xuất ở tab đầu.
3. Đăng nhập B tại tab đầu. Kiểm tra tên hồ sơ, danh mục mặc định và danh sách trống của B. Chuyển giao diện tối. Đăng xuất và đăng nhập lại A. Đối chiếu giao dịch và giao diện của A.
4. Nếu kiểm tra chuyển V1.0, xuất JSON trước khi nâng cấp. Dùng tài khoản thử trống, nhập tệp, kiểm tra hộp thoại xác nhận và đối chiếu số dư sau F5.

## Danh sách hình cho báo cáo Word

Chỉ dùng tài khoản và số liệu minh họa. Che địa chỉ thật, UID, thông tin cá nhân, thanh địa chỉ chứa tham số và liên kết trong thư. Đóng công cụ phát triển, ẩn nội dung mật khẩu, token, mã thao tác và khóa cấu hình. Hình 4 và 7 cần thực hiện trên hệ thống thật với tài khoản thử. Bảng này hướng dẫn chụp khi đã quan sát được kết quả.

| Hình | Thao tác mở | Nội dung cần xuất hiện | Chú thích đề xuất |
| --- | --- | --- | --- |
| 1 | Mở /dang-nhap | Logo, email, ô mật khẩu trống, ghi nhớ | Hình 1. Đăng nhập FinTrack |
| 2 | Chọn Đăng ký | Họ tên, email, hai ô mật khẩu trống, yêu cầu độ dài | Hình 2. Tạo tài khoản |
| 3 | Đăng ký tài khoản thử | Hướng dẫn kiểm tra thư, nút kiểm tra và gửi lại | Hình 3. Chờ xác minh email |
| 4 | Mở thư xác minh đã nhận | Tiêu đề và lời hướng dẫn, che liên kết và người nhận | Hình 4. Thư xác minh do Firebase gửi |
| 5 | Chọn Quên mật khẩu | Trường email và hướng dẫn | Hình 5. Yêu cầu đặt lại mật khẩu |
| 6 | Vào Tài khoản | Đại diện, trạng thái xác minh, biểu mẫu trống mật khẩu | Hình 6. Hồ sơ cá nhân |
| 7 | Mở Firebase Console → Authentication → Users | Nhà cung cấp và dòng tài khoản thử đã ẩn định danh | Hình 7. Người dùng trong Firebase Authentication |
| 8 | Vào Tổng quan sau khi tạo mẫu | Số dư, thu chi, biểu đồ | Hình 8. Tổng quan tài chính |
| 9 | Chọn Giao dịch | Danh sách và bộ lọc | Hình 9. Lịch sử giao dịch |
| 10 | Chọn Thêm giao dịch | Các trường của một khoản chi mẫu | Hình 10. Ghi nhận khoản chi |
| 11 | Chọn bút sửa trên giao dịch | Dữ liệu mẫu cần chỉnh | Hình 11. Cập nhật giao dịch |
| 12 | Chọn Thu nhập | Tổng thu và các khoản thu | Hình 12. Quản lý thu nhập |
| 13 | Chọn Chi tiêu | Tổng chi và các khoản chi | Hình 13. Quản lý chi tiêu |
| 14 | Mở Danh mục | Nhóm thu và chi, màu và biểu tượng | Hình 14. Phân loại giao dịch |
| 15 | Mở Ngân sách | Hạn mức, tiến độ, cảnh báo | Hình 15. Theo dõi ngân sách tháng |
| 16 | Chọn Báo cáo và kỳ | Biểu đồ và tỷ lệ tiết kiệm | Hình 16. Phân tích theo kỳ |
| 17 | Mở Cài đặt | Sao lưu, nhập JSON, đặt lại | Hình 17. Quản lý dữ liệu cục bộ |
| 18 | Bật tối và mở Tổng quan | Dashboard ở chế độ tối | Hình 18. Chế độ tối |
| 19 | Chụp cùng trang lần lượt với A và B | Hai ảnh cạnh nhau, dùng nhãn A và B, khoản mẫu chỉ thuộc A | Hình 19. Dữ liệu tài chính theo UID |
| 20 | Chạy npm run build | Tên phiên bản, kết quả Vite và dist | Hình 20. Build FinTrack V1.1 thành công |
