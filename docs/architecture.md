# FinTrack V1.1 và ánh xạ trách nhiệm MVC

FinTrack dùng kiến trúc React Component. Các tệp dưới đây mô tả ranh giới dữ liệu, giao diện và xử lý sự kiện để đối chiếu vai trò tương ứng khi phân tích MVC.

## 1. Tổng quan sản phẩm

FinTrack giúp sinh viên, nhân viên văn phòng và người quản lý tài chính cá nhân theo dõi thu nhập, kiểm soát chi tiêu và lập ngân sách bằng VND. React và TypeScript chạy trên Vite. Giao diện dùng React Router DOM, Tailwind CSS, CSS, Lucide React và Recharts. Firebase Authentication quản lý người dùng, phiên và thư thao tác. LocalStorage giữ dữ liệu tài chính theo UID, trình duyệt và origin.

| Route | Quyền truy cập và chức năng |
| --- | --- |
| /dang-nhap, /dang-ky, /quen-mat-khau | Khách đăng nhập, tạo tài khoản hoặc yêu cầu thư đặt lại mật khẩu |
| /xac-minh-email | Tài khoản chưa xác minh kiểm tra thư, gửi lại, tải lại trạng thái, sửa tên còn thiếu hoặc đăng xuất |
| / | Người đã xác minh xem số dư, thu chi theo tháng, ngân sách, biểu đồ và giao dịch gần đây |
| /giao-dich, /thu-nhap, /chi-tieu | Xem, tìm kiếm, lọc, sắp xếp, phân trang và thêm, sửa, xóa các khoản thu chi |
| /danh-muc, /ngan-sach | Quản lý nhóm thu chi, hạn mức theo tháng và cảnh báo |
| /bao-cao | So sánh dòng tiền, cơ cấu chi, nhóm chi nhiều nhất và tỷ lệ tiết kiệm theo tháng hoặc năm |
| /cai-dat | Giao diện sáng, tối, sao lưu, khôi phục, dữ liệu mẫu và đặt lại |
| /tai-khoan | Xem hồ sơ, cập nhật họ tên, đổi mật khẩu và đăng xuất |

Mọi tuyến từ Dashboard đến hồ sơ đều yêu cầu email đã xác minh. FinanceApp hiển thị trang trống có liên kết về tổng quan nếu đường dẫn riêng không khớp. Firebase xử lý liên kết email qua trang mặc định.

## 2. Phân tích kiến trúc MVC

### 2.1. Cấu trúc mã nguồn

| Thư mục hoặc tệp | Trách nhiệm |
| --- | --- |
| src/main.tsx, App.tsx, FinanceApp.tsx | Khởi động StrictMode, BrowserRouter và AuthProvider, kiểm soát truy cập, điều phối vùng tài chính |
| src/styles.css, src/account.css | Chủ đề, bố cục, responsive, biểu mẫu và hồ sơ |
| src/config/firebase.ts, src/services/authService.ts | Cấu hình client, kết nối SDK, truy vấn trạng thái và thao tác tài khoản |
| src/context/AuthContext.ts, AuthProvider.tsx, AppContext.ts | Hợp đồng dữ liệu, hook, trạng thái phiên và truy cập thao tác tài chính |
| src/types.ts, constants/categories.ts, services/storage.ts, services/records.ts | Kiểu dữ liệu, danh mục, lưu trữ và cập nhật bản ghi |
| src/utils/finance.ts, authValidation.ts, authErrors.ts | Tính toán, lọc, kiểm tra đầu vào, dịch lỗi |
| src/layouts, src/components, src/pages | Bố cục, thành phần dùng chung, trang và sự kiện cục bộ |
| src/**/*.test.ts, tests | Vitest và kịch bản Playwright với máy chủ Vite riêng, Auth Emulator |
| vite.config.ts, tsconfig.json, eslint.config.js, playwright.config.ts, vercel.json | Đóng gói, phân tích tĩnh, kiểm thử và rewrite SPA |

### 2.2. Model

| Entity trong src/types.ts | Thuộc tính |
| --- | --- |
| Transaction | id, title, categoryId, date, note, createdAt, updatedAt kiểu string. type kiểu TransactionType. amount kiểu number |
| Category | id, name, color, icon kiểu string. type kiểu TransactionType |
| Budget | id, categoryId, month kiểu string. limit kiểu number |
| AppSettings | theme nhận light hoặc dark |
| AppData | version là số 1, transactions là Transaction[], categories là Category[], budgets là Budget[], settings là AppSettings |

Kiểu Account trong services/authService.ts suy ra từ hàm account. uid, email, displayName là string, emailVerified là boolean. created và lastLogin là string hoặc undefined. Đây là bản chụp các trường cần hiển thị từ Firebase User. Thông tin đăng nhập và token thuộc SDK, tách khỏi AppData.

TransactionType có hai giá trị income và expense. Mã bản ghi mới dùng crypto.randomUUID. Ngày giao dịch dùng lịch địa phương theo định dạng YYYY-MM-DD. Tháng dùng YYYY-MM. Thời điểm tạo và cập nhật lưu dưới dạng ISO UTC.

#### Lưu trữ và nghiệp vụ

- src/services/storage.ts cung cấp storageKey, emptyData, loadData, saveData và parseBackup. Mỗi UID có khóa `fintrack.data.v1.{uid}`. parseBackup dùng validTransaction, validCategory, validBudget để kiểm tra trường, ID trùng, tham chiếu, loại danh mục và cặp danh mục–tháng. Khóa V1.0 giữ nguyên. Người dùng chọn tệp JSON phiên bản 1 và xác nhận trước khi thay thế dữ liệu.
- src/config/firebase.ts đọc sáu biến Vite và tái sử dụng Firebase App. src/services/authService.ts cung cấp observeSession, register, login, logout, sendVerification, refreshAccount, rename, requestReset, changePassword và isVerifiedSession. SDK quản lý persistence. authValidation.ts kiểm tra validEmail, nameError, passwordErrors. authErrors.ts tách errorCode và ánh xạ authError. passwordPolicyMessage lấy chi tiết chính sách khi Firebase từ chối mật khẩu.
- src/services/records.ts cung cấp saveTransaction, saveCategory và saveBudget cho thao tác tạo hoặc sửa. deleteTransaction, deleteCategory và deleteBudget trả về trạng thái sau khi xóa. categoryInUse kiểm tra tham chiếu trước khi xóa hoặc đổi loại danh mục. addSampleData tạo dữ liệu giả theo sáu tháng gần nhất và giữ các hạn mức đã có.
- src/utils/finance.ts cung cấp totals, inPeriod, budgetUsage, expenseBreakdown, recentMonths, monthlySeries và filterTransactions. money định dạng VND bằng Intl.NumberFormat. budgetUsage chỉ cộng giao dịch chi tiêu cùng tháng và danh mục. totals trả tỷ lệ tiết kiệm null nếu thu nhập bằng 0.
- src/constants/categories.ts lưu biểu tượng, bảng màu và danh mục mặc định.

### 2.3. View

- AuthLayout bao quanh AuthForm ở ba chế độ và VerifyEmail. AccountField và NewPasswordFields hiển thị trường nhập theo props, lỗi và trạng thái ẩn, hiện mật khẩu. Profile dùng NameForm và PasswordForm. AccountMenu lấy chữ cái đại diện từ tên hoặc email.
- FinanceApp kết xuất Layout, Routes, TransactionForm và toast. Các trang dùng useApp đọc AppContext. JSX trong TransactionTable dùng map biến từng giao dịch thành hàng. CategoryIcon nhận danh mục qua props. UI.tsx cung cấp PageIntro, Empty, Modal và Confirm.
- src/layouts/Layout.tsx kết xuất sidebar, menu di động và header. Nút giao diện gọi commit. Nút thêm nhanh gọi openTransaction.
- Dashboard và Reports gọi các phép tính rồi truyền kết quả cho CashflowChart và ExpenseChart. TransactionTable nhận giao dịch đã chọn và chuyển sự kiện sửa, xóa cho trang gọi nó.

### 2.4. Controller

AuthProvider đăng ký observeSession và dọn listener khi unmount. Context truyền cả trạng thái và hàm điều phối. App quyết định hiển thị trạng thái chờ, lỗi, trang công khai, xác minh hoặc FinanceApp. Navigate dùng replace và chỉ chấp nhận điểm đến nằm trong danh sách tuyến nội bộ. React tạo lại cây tài chính theo UID. Khi tháo cây, hiệu ứng gỡ listener storage, trả chủ đề về mặc định và xóa tham chiếu latest.

AuthForm.handleSubmit xử lý onSubmit. VerifyEmail.perform xử lý nút và sự kiện focus, visibilitychange. NameForm.saveName gọi updateName. PasswordForm.handlePassword kiểm tra dữ liệu, gọi changePassword để xác thực lại và đổi mật khẩu, rồi tạo lại form để xóa trường. LogoutButton.handleLogout gọi logout. Khi SDK báo phiên đã kết thúc, App chuyển về đăng nhập.

- Transactions gọi change để cập nhật bộ lọc, đặt lại phân trang và dùng filterTransactions để tạo danh sách. Categories và Budgets quản lý biểu mẫu và hộp thoại xác nhận của từng trang. CategoryForm và BudgetForm có hàm handleSubmit để chuẩn hóa dữ liệu và gọi nghiệp vụ tương ứng.
- SettingsPage dùng exportBackup để tạo tệp tải xuống và readBackup để đọc, kiểm tra tệp JSON rồi mở hộp thoại xác nhận. BudgetProgress kết xuất thanh tiến độ và cảnh báo theo budgetUsage.

### 2.5. Bảng ánh xạ MVC

| Tệp | Component hoặc hàm | Vai trò | Chức năng | Lý do |
| --- | --- | --- | --- | --- |
| types.ts | AppData, Transaction, Category, Budget, AppSettings | Model | Mô tả entity | Xác định cấu trúc và quan hệ |
| services/authService.ts | register, login, refreshAccount | Model | Giao tiếp Firebase | Đóng gói API và ánh xạ User |
| services/storage.ts | loadData, saveData, parseBackup | Model | Đọc, ghi và kiểm tra JSON | Quản lý dữ liệu bền vững |
| services/records.ts | saveTransaction, saveCategory, saveBudget | Model | Cập nhật bản ghi | Thực thi quy tắc tham chiếu và hạn mức |
| utils/finance.ts | totals, budgetUsage | Model | Tính chỉ số | Hàm độc lập với JSX |
| components/FinanceCharts.tsx | CashflowChart, ExpenseChart | View | Vẽ biểu đồ | Nhận chuỗi số liệu qua props |
| components/TransactionTable.tsx | TransactionTable | View | Hiển thị từng dòng | Chuyển sự kiện cho trang qua callback |
| pages/AuthForm.tsx | AuthForm, handleSubmit | View và Controller | Form và quyết định thao tác | Cùng tệp chứa JSX và sự kiện |
| context/AuthContext.ts, AppContext.ts | useAuth, useAccount, useApp | Cầu nối | Cung cấp trạng thái và thao tác | Các hook đọc giá trị do provider cấp |
| context/AuthProvider.tsx | registerAccount, refresh | Model trạng thái và Controller | Giữ Account, điều phối xác minh | Nhận thay đổi từ SDK và cập nhật React |
| App.tsx | App | View và Controller | Guard và chuyển hướng | Chọn cây giao diện theo phiên |
| FinanceApp.tsx | commit, syncTabs | Controller và trạng thái | Kiểm tra phiên, lưu, cập nhật snapshot | Điều phối service và AppContext |
| components/TransactionForm.tsx | TransactionForm, handleSubmit | View và Controller | Đọc trường và gửi bản nháp | Nối thao tác biểu mẫu với nghiệp vụ |

### 2.6. Data Flow

#### Luồng 1. Đăng ký và xác minh

1. Người dùng điền AuthForm. handleSubmit đọc FormData, chuẩn hóa email và tên, giữ nguyên mật khẩu rồi gọi validEmail, nameError và passwordErrors. Lỗi tại trường dừng submit.
2. AuthProvider.registerAccount bật creating, gọi register để đặt phiên theo tab và tạo tài khoản trên Firebase. observeSession nhận người dùng do SDK đăng nhập tự động. App chuyển sang VerifyEmail khi emailVerified còn false.
3. rename cập nhật hồ sơ, sendVerification yêu cầu gửi thư. Hai thao tác có xử lý lỗi riêng. VerifyEmail hiển thị NameForm khi thiếu tên và cho gửi lại nếu gửi thất bại. Dữ liệu tài chính chỉ được mở sau xác minh.
4. Sau khi mở liên kết Firebase, người dùng quay lại tab hoặc bấm **Tôi đã xác minh**. perform gọi refresh và refreshAccount. reload cập nhật User, SDK làm mới token nếu đã xác minh. publish cập nhật Account cùng UID, App kết xuất FinanceApp. Nếu chưa xác minh hoặc mạng lỗi, trang hướng dẫn vẫn hiển thị.

#### Luồng 2. Đăng nhập và tải dữ liệu theo UID

1. Người dùng mở một tuyến riêng. App chờ observeSession hoàn tất, giữ đường dẫn nội bộ trong state khi chuyển khách đến AuthForm. handleSubmit kiểm tra validEmail và mật khẩu có giá trị.
2. login gọi setPersistence với browserLocalPersistence khi ghi nhớ hoặc browserSessionPersistence theo tab, rồi gọi signInWithEmailAndPassword. authError trả thông báo chung nếu thông tin sai.
3. SDK quản lý phiên và thông báo observeSession. AuthProvider cập nhật user và initializing. App kiểm tra xác minh rồi tải FinanceApp với key bằng UID. loadData đọc khóa do storageKey tạo, parseBackup kiểm tra bản lưu, emptyData tạo danh mục mặc định khi chưa có dữ liệu.
4. FinanceApp cung cấp snapshot qua AppContext. Dashboard và Layout kết xuất số liệu và chủ đề của UID. Bản lưu lỗi tạo cảnh báo, chặn ghi thông thường cho đến khi khôi phục hoặc đặt lại có xác nhận. syncTabs tải lại khi đúng khóa hoặc khi nhận sự kiện xóa toàn bộ bộ nhớ.

#### Luồng 3. Thêm chi tiêu và cập nhật Dashboard

1. Người dùng bấm nút thêm ở header hoặc trang giao dịch. openTransaction mở TransactionForm và có thể đặt trước loại thu hoặc chi theo trang.
2. Sau khi người dùng gửi biểu mẫu, handleSubmit đọc FormData, chuẩn hóa chuỗi và chuyển số tiền sang number.
3. handleSubmit gọi commit với hàm cập nhật saveTransaction. Hàm này kiểm tra số tiền nguyên an toàn, ngày, trường bắt buộc và loại danh mục, sau đó tạo bản ghi mới có ID và dấu thời gian.
4. commit trong FinanceApp kiểm tra phiên, đối chiếu bản lưu với latest và gọi saveData cho UID hiện tại. Khi ghi thành công, setSnapshot cập nhật AppContext, hiện toast và đóng biểu mẫu. Nếu kiểm tra hoặc ghi thất bại, biểu mẫu vẫn mở và người dùng thấy thông báo.
5. Các component đọc dữ liệu từ context kết xuất lại. Các tổng, biểu đồ và ngân sách được tính từ giao dịch mới. Lần tải tiếp theo khởi tạo trạng thái qua loadData.

## 3. Đánh giá và refactoring

Các hàm tính toán độc lập dễ kiểm thử. Tách dịch vụ Auth và dịch vụ lưu trữ giúp thay cơ chế lưu mà vẫn dùng lại biểu mẫu, bảng và biểu đồ. Việc giới hạn vòng đời FinanceApp theo UID giúp giải phóng dữ liệu của phiên trước.

Dữ liệu được đọc vào bộ nhớ và lọc trực tiếp trong trình duyệt. LocalStorage lưu toàn bộ bộ dữ liệu trong một lần ghi. Sự kiện storage cập nhật các tab khác cùng origin. Các tab ghi đồng thời vẫn có thể ghi đè dữ liệu của nhau. Số tiền mỗi bản ghi là số nguyên an toàn. Các tổng tiền dùng BigInt. Tỷ lệ phần trăm và hình học của biểu đồ dùng Number. Bản sao lưu chỉ hỗ trợ schema phiên bản 1.

Việc chia khóa theo UID chỉ phân tách ở tầng ứng dụng. Người có quyền dùng Developer Tools có thể đọc hoặc sửa bản lưu. Chưa có đồng bộ tài chính giữa các thiết bị hay quyền truy cập do máy chủ thực thi.

FinanceApp hiện điều phối ghi dữ liệu, lắng nghe sự kiện, toast và modal. AuthForm vừa đọc trường, kiểm tra lỗi, vừa hiển thị ba chế độ. Transactions quản lý lọc và phân trang ngay trong trang. Khi quy mô tăng, có thể đưa quy tắc và entity vào domain/, đặt adapter trong repositories/, chuyển điều phối sang hooks/ theo tính năng và giữ JSX ở pages/ và components/.

V2.0 có thể triển khai repository bất đồng bộ trên Firestore hoặc Realtime Database, truy vấn theo UID, hủy đăng ký khi đổi phiên và kiểm soát phiên bản ghi đồng thời. Nên thiết kế quyền Admin, User và Khách hàng cùng quy tắc kiểm tra quyền phía dịch vụ dữ liệu, sau đó kiểm thử quyền đọc, ghi và truy cập chéo bằng emulator.
