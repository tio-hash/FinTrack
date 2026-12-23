# FinTrack V1.1

FinTrack là ứng dụng web tiếng Việt theo dõi thu nhập, chi tiêu và ngân sách cá nhân bằng VND. Ứng dụng dành cho sinh viên, nhân viên văn phòng và người muốn quản lý thu chi hằng ngày.

Mục tiêu là giúp từng người theo dõi dòng tiền, kiểm soát hạn mức và đánh giá tiết kiệm. Firebase Authentication quản lý tài khoản. LocalStorage lưu dữ liệu tài chính theo UID trên từng trình duyệt.

[Mã nguồn GitHub](https://github.com/tio-hash/FinTrack) · [Website Vercel](https://fin-track-sandy-beta.vercel.app/)

## Chức năng

- Đăng ký Email/Password, xác minh bằng thư, gửi lại sau 60 giây, đăng nhập theo phiên hoặc ghi nhớ trên trình duyệt, đăng xuất. Chỉ phiên đã xác minh mới mở được phần tài chính.
- Hồ sơ hiển thị chữ cái đại diện, họ tên, email, ngày tạo và lần đăng nhập gần nhất nếu có. Người dùng có thể sửa tên, đổi mật khẩu sau khi xác thực lại và yêu cầu thư đặt lại mật khẩu.
- Tổng quan số dư, thu chi theo tháng, số tiền còn lại trong ngân sách, biểu đồ dòng tiền và cơ cấu chi tiêu.
- Thêm, sửa, xóa và xem giao dịch. Có màn hình riêng cho thu nhập và chi tiêu, tìm theo tên hoặc ghi chú, lọc, sắp xếp và phân trang.
- Quản lý danh mục thu chi với màu sắc và biểu tượng. Giao dịch và ngân sách liên quan phải được xử lý trước khi xóa danh mục.
- Tạo hạn mức theo danh mục và tháng. Hiển thị số đã chi, số còn lại và cảnh báo từ 80% hoặc khi vượt hạn mức.
- Xem báo cáo tháng hoặc năm, danh mục chi nhiều nhất, số dư và tỷ lệ tiết kiệm.
- Chọn giao diện sáng hoặc tối, xuất và nhập JSON, đặt lại dữ liệu hoặc thêm dữ liệu mẫu. Dữ liệu mẫu chỉ được thêm khi người dùng xác nhận.

## Công nghệ

React, TypeScript, Vite, Tailwind CSS, React Router DOM, Lucide React, Recharts, Firebase Modular SDK và LocalStorage. Dự án dùng npm, ESLint, Vitest và Playwright. OpenAI Codex hỗ trợ phát triển.

## Cấu trúc thư mục

| Vị trí | Trách nhiệm |
| --- | --- |
| src/components | Thành phần UI, biểu đồ, bảng, biểu mẫu và tiến độ ngân sách |
| src/layouts | Thanh điều hướng, header và bố cục chính |
| src/pages | Tổng quan, giao dịch, danh mục, ngân sách, báo cáo và cài đặt |
| src/context | Giao diện trạng thái và thao tác dùng chung |
| src/config | Khởi tạo Firebase App và Auth |
| src/services | Dịch vụ xác thực, kiểm tra dữ liệu, thao tác CRUD và LocalStorage |
| src/utils | Lọc, định dạng và tính toán nghiệp vụ |
| src/constants | Danh mục mặc định, màu sắc và biểu tượng |
| src/types.ts, src/App.tsx, src/FinanceApp.tsx, src/main.tsx | Entity, bảo vệ tuyến, trạng thái tài chính và điểm khởi động |
| tests | Playwright và cấu hình Auth Emulator riêng |
| docs | Tài liệu kiến trúc |

## Cài đặt và cấu hình Firebase

Sử dụng Node.js 22.12+ hoặc 24 LTS và npm. Trong Command Prompt, chạy các lệnh sau từ thư mục dự án. Trên PowerShell, dùng npm.cmd thay cho npm nếu Execution Policy chặn npm.ps1.

~~~sh
npm install
~~~

Trong Firebase Console, chọn dự án fintrack-c9c65, vào Authentication → Sign-in method và bật Email/Password. Trong Project settings → General → Your apps, mở cấu hình SDK của FinTrack-Web. Dùng cấu hình ứng dụng web của chính dự án.

Trong Command Prompt ở thư mục gốc, chỉ tạo tệp khi chưa tồn tại.

~~~bat
if not exist .env.local copy .env.example .env.local
~~~

Mở .env.local trong VS Code. Điền từng biến theo đúng trường tương ứng. Tệp đã được Git bỏ qua. Các biến VITE_ được đóng gói vào mã gửi tới trình duyệt, chỉ dùng cho cấu hình client.

| Biến | Trường Web Config |
| --- | --- |
| VITE_FIREBASE_API_KEY | apiKey |
| VITE_FIREBASE_AUTH_DOMAIN | authDomain |
| VITE_FIREBASE_PROJECT_ID | projectId |
| VITE_FIREBASE_STORAGE_BUCKET | storageBucket |
| VITE_FIREBASE_MESSAGING_SENDER_ID | messagingSenderId |
| VITE_FIREBASE_APP_ID | appId |

Kiểm tra localhost và fin-track-sandy-beta.vercel.app trong Authentication → Settings → Authorized domains. Dùng trình xử lý liên kết mặc định của Firebase cho xác minh và đặt lại mật khẩu.

## Chạy trên localhost

Chạy `npm run dev` và mở http://localhost:5173. Khởi động lại Vite sau khi sửa cấu hình. Đăng ký, mở thư xác minh, quay lại ứng dụng rồi bấm **Tôi đã xác minh**. Tài khoản mới có danh mục mặc định. Vào **Cài đặt → Tạo dữ liệu mẫu** để thử biểu đồ và ngân sách.

## Kiểm thử và build

~~~sh
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
~~~

Build tạo thư mục dist. Chạy npm run preview và mở http://localhost:4173 để xem bản build. Tắt preview trước khi chạy Playwright. Nếu đã cài Chrome, có thể bỏ bước cài Chromium và chạy `set "FINTRACK_CHROME_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe"` trong CMD.

Playwright tự khởi chạy Vite riêng tại 127.0.0.1:4173 và Firebase Auth Emulator tại 127.0.0.1:9099. npx tải Firebase CLI 15.40.0 lần đầu. Dự án demo-fintrack chỉ dùng mã thao tác của emulator. Xem [kịch bản và hướng dẫn chụp ảnh](docs/testing-v1.1.md).

## Triển khai trên Vercel

Đưa mã nguồn và package-lock.json lên repository của bạn rồi nhập repository vào Vercel. Chọn preset Vite và phiên bản Node.js được hỗ trợ trong package.json. Dùng npm run build làm lệnh build và dist làm thư mục đầu ra. vercel.json cung cấp rewrite về index.html cho các tuyến do BrowserRouter xử lý. Sau khi triển khai, thử mở trực tiếp và tải lại /ngan-sach hoặc /bao-cao.

Trong Project Settings → Environment Variables của Vercel, thêm sáu biến ở bảng trên cho Production. Chọn thêm Preview nếu dùng bản xem trước. Kiểm tra tên miền preview cụ thể trong Authorized domains khi dùng cho xác thực. Tạo bản triển khai mới để Vite nhận các biến ở bước build.

## Lưu trữ và chuyển dữ liệu V1.0

Khóa mới là `fintrack.data.v1.{uid}`. Giao dịch, danh mục, ngân sách và giao diện gắn với tài khoản đã xác minh, trình duyệt và origin. Thao tác lưu chỉ cập nhật giao diện sau khi ghi thành công. Bản lưu lỗi được giữ đến khi xác nhận nhập hoặc đặt lại. Tệp JSON chứa dữ liệu tài chính và cài đặt, dùng schema phiên bản 1.

1. Trên đúng trình duyệt và địa chỉ đang chạy V1.0, mở **Cài đặt → Xuất JSON** trước khi nâng cấp. Giữ bản sao ở nơi riêng tư.
2. Đăng nhập đúng tài khoản V1.1. Nếu đã có dữ liệu, xuất bản sao của tài khoản đó trước.
3. Chọn **Nhập JSON**, chọn tệp của mình và xác nhận thay thế sau khi kiểm tra. Đây là thao tác thay thế toàn bộ dữ liệu tài chính của UID hiện tại.
4. Đối chiếu số dư, giao dịch và ngân sách. Khóa cũ `fintrack.data.v1` vẫn nằm riêng vì chưa xác định được chủ sở hữu. Nếu đã nâng cấp trước khi xuất, cần truy cập lại V1.0 trên cùng origin và hồ sơ trình duyệt để xuất qua giao diện cũ.

## Giới hạn và hướng V2.0

Firebase Database và phân quyền Admin, User, Khách hàng chưa được tích hợp. Tách UID chỉ áp dụng ở tầng ứng dụng. Người có quyền mở Developer Tools vẫn có thể đọc hoặc sửa LocalStorage. Dữ liệu tài chính chưa đồng bộ giữa thiết bị. Dọn bộ nhớ hoặc kết thúc phiên riêng tư có thể làm mất dữ liệu. Hai tab ghi cùng lúc vẫn có thể xung đột. Kiểu BigInt giữ chính xác các tổng tiền, còn tỷ lệ và tọa độ biểu đồ dùng số gần đúng. Giao diện ngày và tháng phụ thuộc trình duyệt.

V2.0 có thể thay dịch vụ lưu trữ bằng Firestore hoặc Realtime Database, bổ sung quy tắc truy cập theo UID, phân quyền và xử lý xung đột khi đồng bộ.

Xem [kiến trúc mã nguồn](docs/architecture.md) để đối chiếu entity, chức năng và luồng lưu dữ liệu.
