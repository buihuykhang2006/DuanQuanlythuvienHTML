(function makeDocs(){
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..');
const groups={
 'services/DichVuDangNhap':['AuthService','current','nhanVien','dangNhap','logout'],
 'services/DichVuSach':['BookService','add','update','remove'],
 'services/DichVuDocGia':['ReaderService','add','update','remove'],
 'services/DichVuTheLoai':['CategoryService','add','update','remove'],
 'services/DichVuMuonTra':['BorrowService','validReferences','add','update','remove'],
 'services/DichVuThongKe':['StatisticsService','rows','summary'],
 'core/CoSoDuLieu':['Database','save','reset','find','nextCode','capNhatSoLuong'],
 'models/Sach':['Book','constructor','hasStock'],
 'models/PhieuMuon':['Borrow','constructor','isOpen','isOverdue'],
 'models/NguoiDung':['User','constructor','displayName'],
 'controllers/DieuKhienSach':['Sach','init','them','sua','xoa','render'],
 'controllers/DieuKhienDocGia':['DocGia','init','them','sua','xoa','render'],
 'controllers/DieuKhienTheLoai':['TheLoai','init','them','sua','xoa','render'],
 'controllers/DieuKhienMuonTra':['MuonTra','init','kiemTra','thucHienThem','thucHienSua','xoa','render'],
 'controllers/DieuKhienThuVien':['Staff','init','show','refresh'],
 'controllers/DieuKhienThongKe':['ThongKe','init','render','renderBang'],
 'views/HienThiQuanLy':['AdminView','books','readers','categories','borrows'],
 'utils/SapXep':['Sort','compareCode','compare','sort'],
 'app':['App','route','init']
};
const refs={};let index='# Danh mục hàm quản lý\n\n| Lớp hoặc module | Hàm | Vị trí | Vai trò |\n|---|---|---|---|\n';
const roles={current:'Đọc phiên',nhanVien:'Lấy phiên nhân viên',dangNhap:'Đăng nhập nhân viên',logout:'Kết thúc phiên',add:'Thêm bản ghi',update:'Cập nhật bản ghi',remove:'Xóa bản ghi',validReferences:'Kiểm tra mã tham chiếu',rows:'Tổng hợp bảng thống kê',summary:'Tổng hợp số liệu',save:'Lưu dữ liệu',reset:'Khôi phục dữ liệu mẫu',find:'Tìm theo mã',nextCode:'Tạo mã tiếp theo',capNhatSoLuong:'Điều chỉnh tồn kho',constructor:'Khởi tạo đối tượng',hasStock:'Kiểm tra tồn kho',isOpen:'Kiểm tra phiếu đang giữ sách',isOverdue:'Kiểm tra quá hạn',displayName:'Lấy tên hiển thị',init:'Gắn sự kiện',them:'Xử lý thêm từ biểu mẫu',sua:'Xử lý sửa',xoa:'Xử lý xóa',render:'Hiển thị dữ liệu',kiemTra:'Kiểm tra biểu mẫu',thucHienThem:'Gửi phiếu mới',thucHienSua:'Gửi phiếu sửa',show:'Chuyển trang quản lý',refresh:'Làm mới trang',renderBang:'Hiển thị bảng thống kê',route:'Chọn màn hình',books:'Vẽ bảng sách',readers:'Vẽ bảng đọc giả',categories:'Vẽ bảng thể loại',borrows:'Vẽ bảng phiếu',compareCode:'So sánh mã',compare:'So sánh giá trị',sort:'Sắp xếp danh sách'};
for(const [file,[owner,...names]] of Object.entries(groups)){
 const lines=fs.readFileSync(path.join(root,'js',file+'.js'),'utf8').split(/\r?\n/);
 for(const name of names){
  const re=new RegExp('^\\s*(?:get\\s+|(?:async\\s+)?function\\s+)?'+name+'\\s*\\(');
  const i=lines.findIndex(s=>re.test(s));if(i<0)throw Error(file+' '+name);
  const label=owner+'.'+name,link='../js/'+file+'.js#L'+(i+1);
  refs[label]='['+label+']('+link+') (dòng '+(i+1)+')';
  index+='| '+owner+' | '+name+' | [Dòng '+(i+1)+']('+link+') | '+(roles[name]||name)+' |\n';
 }
}
const wr=(f,s)=>fs.writeFileSync(path.join(root,'docs',f),s,'utf8');
wr('FUNCTION_INDEX.md',index);
wr('CODE_MAP.md',`# Bản đồ mã nguồn

| Chức năng | Model | Service | Controller | View |
|---|---|---|---|---|
| Đăng nhập | User, Staff | AuthService | ung-dung.js | index.html |
| Sách | Book | BookService | BookController | AdminView |
| Đọc giả tại quầy | Reader | ReaderService | ReaderController | AdminView |
| Thể loại | Category | CategoryService | CategoryController | AdminView |
| Mượn trả | Borrow | BorrowService | BorrowController | AdminView |
| Thống kê | Dữ liệu sách, đọc giả, phiếu | StatisticsService | StatisticsController | index.html |
| Menu | — | — | StaffController, ung-dung.js | index.html |

Các lớp dữ liệu nằm trong js/models, dịch vụ trong js/services, bộ điều khiển trong js/controllers. Bảng chung nằm ở js/views/HienThiQuanLy.js. Dữ liệu được nạp và lưu bởi js/core/CoSoDuLieu.js qua Storage.
`);
wr('WORKFLOW.md',`# Luồng xử lý

## Đăng nhập và menu
\`\`\`mermaid
flowchart TD
 A[Biểu mẫu đăng nhập] --> B[App gọi AuthService.dangNhap]
 B --> C{Có kết quả thành công}
 C -->|Không| D[Hiện lỗi trên biểu mẫu]
 C -->|Có| E[Chuyển đến /quanly]
 E --> F[App.route gọi Staff.show]
 F --> G[Menu quản lý]
\`\`\`

## Thêm sách
\`\`\`mermaid
flowchart TD
 A[Sach.them] --> B[Kiểm tra biểu mẫu và mã]
 B --> C[BookService.add]
 C --> D[Tạo Book và DB.save]
 D --> E[Sach.render]
 E --> F[AdminView.books]
\`\`\`

## Mượn và trả
\`\`\`mermaid
flowchart TD
 A[MuonTra kiểm tra biểu mẫu] --> B[BorrowService.add hoặc update]
 B --> C[Kiểm tra mã tham chiếu]
 C --> D[So sánh trạng thái và điều chỉnh tồn khi cần]
 D --> E[Lưu phiếu qua DB.save]
 E --> F[Controller hiển thị lại bảng]
\`\`\`
Khi chuyển từ đang giữ sang đã trả, dịch vụ cộng lại tồn của sách cũ. Nếu không đủ tồn để trừ, dịch vụ trả lỗi.

## Đọc giả và thể loại
\`\`\`mermaid
flowchart TD
 A[Controller nhận biểu mẫu] --> B[Kiểm tra dữ liệu]
 B --> C[ReaderService hoặc CategoryService]
 C --> D[Kiểm tra liên kết khi xóa]
 D --> E[DB.save nếu thay đổi hợp lệ]
 E --> F[View cập nhật bảng]
\`\`\`

## Thống kê
\`\`\`mermaid
flowchart TD
 A[ThongKe.render] --> B[StatisticsService.summary]
 A --> C[StatisticsService.rows]
 B --> D[Hiển thị số liệu]
 C --> E[Sắp xếp và hiển thị bảng]
\`\`\`

## Lưu dữ liệu
DB.save gọi persist để ghi qua Storage. Khi tab khác thay đổi dữ liệu, hàm dongBo trong CoSoDuLieu.js nạp lại và gọi DB.onSync. App yêu cầu Staff.refresh làm mới trang đang mở.
`);
wr('CLASS_DIAGRAM.md',`# Sơ đồ lớp

\`\`\`mermaid
classDiagram
 User <|-- Reader
 User <|-- Staff
 class User {
  +displayName()
 }
 class Book {
  +hasStock()
 }
 class Borrow {
  +isOpen()
  +isOverdue(today)
 }
 class Category
 class AuthService {
  +dangNhap(tk, mk)
 }
 class BookService {
  +add(data)
  +update(data)
  +remove(id)
 }
 class BorrowService {
  +validReferences(p)
  +add(p)
  +update(p)
  +remove(id)
 }
 class ReaderService {
  +add(data)
  +update(data)
  +remove(id)
 }
 class CategoryService {
  +add(data)
  +update(id, name)
  +remove(id)
 }
 class StatisticsService {
  +rows(loai, kw, tu, den)
  +summary()
 }
 class Database {
  +save()
  +find(bang, ma)
  +nextCode(bang, prefix, width)
  +capNhatSoLuong(maSach, delta)
 }
 BookService ..> Book
 BorrowService ..> Borrow
 ReaderService ..> Reader
 CategoryService ..> Category
 BookService ..> Database
 BorrowService ..> Database
 ReaderService ..> Database
 CategoryService ..> Database
 StatisticsService ..> Database
 AuthService ..> Database
\`\`\`

Database là lớp nội bộ được sử dụng qua DB. Các controller và view được tổ chức thành module JavaScript.
`);
const qs=[
 ['A. Kiến trúc','OOP được dùng ở đâu?','Book.hasStock','Book biểu diễn sách và kiểm tra số lượng còn.'],
 ['A. Kiến trúc','MVC tổ chức thế nào?','Sach.render','Controller lọc danh sách rồi gọi AdminView.books.'],
 ['A. Kiến trúc','Service có nhiệm vụ gì?','BorrowService.update','Dịch vụ cân đối tồn khi thay đổi phiếu.'],
 ['B. JavaScript','Constructor làm gì?','User.constructor','Constructor gán dữ liệu khi tạo đối tượng.'],
 ['B. JavaScript','Kế thừa ở đâu?','User.displayName','Reader và Staff kế thừa User.'],
 ['B. JavaScript','Module được khởi tạo ở đâu?','App.init','App gắn sự kiện và khởi tạo Staff.'],
 ['C. Nghiệp vụ','Đăng nhập ở đâu?','AuthService.dangNhap','App nhận biểu mẫu và gọi dịch vụ đăng nhập.'],
 ['C. Nghiệp vụ','Thêm sách thế nào?','Sach.them','Controller kiểm tra biểu mẫu rồi gọi BookService.add.'],
 ['C. Nghiệp vụ','Điều kiện mượn ở đâu?','BorrowService.add','Dịch vụ kiểm tra mã và điều chỉnh tồn trước khi lưu phiếu.'],
 ['C. Nghiệp vụ','Trả sách cập nhật tồn thế nào?','BorrowService.update','Dịch vụ so sánh trạng thái cũ và mới để hoàn tồn.'],
 ['C. Nghiệp vụ','Dữ liệu lưu ở đâu?','Database.save','Database ghi qua Storage vào localStorage.'],
 ['D. Giao diện','Menu sau đăng nhập ở đâu?','App.route','App chọn trang menu sau khi biểu mẫu đăng nhập thành công.'],
 ['D. Giao diện','Bảng sách cập nhật thế nào?','AdminView.books','Sach.render truyền danh sách đã lọc cho view.'],
 ['D. Giao diện','Thống kê lấy từ đâu?','StatisticsService.summary','Controller lấy số liệu tổng hợp và hiển thị.']
];
let guide='# Câu hỏi bảo vệ\n',quick='# Tra cứu nhanh\n\n| Câu hỏi | Vị trí |\n|---|---|\n',last='';
for(const [section,q,key,a] of qs){if(!refs[key])throw Error(key);if(section!==last){guide+='\n## '+section+'\n';last=section;}guide+='\n### '+q+'\n\n'+a+'\n\nMở '+refs[key]+'\n';quick+='| '+q+' | '+refs[key]+' |\n';}
wr('DEFENSE_GUIDE.md',guide);wr('QUICK_LOOKUP.md',quick);
wr('HUONG-DAN-BAO-VE.md','# Hướng dẫn bảo vệ\n\nXem [câu hỏi bảo vệ](DEFENSE_GUIDE.md), [tra cứu nhanh](QUICK_LOOKUP.md) và [bản đồ mã nguồn](CODE_MAP.md).\n');
console.log('Đã cập nhật tài liệu quản lý.');
})();
