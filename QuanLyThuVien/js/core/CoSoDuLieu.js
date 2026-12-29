import { Hash } from '../utils/HamBam.js'; // Nhập các thành phần từ ../utils/HamBam.js.
import { Storage } from './LuuTru.js'; // Nhập các thành phần từ ./LuuTru.js.
'use strict'; // Thực hiện câu lệnh.
/**
 * Tầng dữ liệu (thay cho SQL Server + các lớp DAL của bản C#).
 * Dữ liệu lưu trong localStorage của trình duyệt.
 *
 * Phần thư viện (thủ thư quản lý):
 *   theLoai   {ma, ten}
 *   docGia    {ma, ten, sdt, ngay}
 *   nhanVien  {ma, ten, sdt, quyen, tk, mk(đã băm)}
 *   sach      {ma, ten, tacGia, nam, sl, tl, moTa}
 *   phieuMuon {ma, dg, nv, sach, ngayMuon, han, ngayTra, tt, ghiChu}
 * Ngày lưu theo định dạng YYYY-MM-DD.
 */
export const DB = (() => {
  const KEY = 'qltv_data_v1'; // Khai báo KEY và gán giá trị ban đầu.
  const storage = new Storage(localStorage, KEY); // Khai báo storage và gán giá trị ban đầu.

  // Dữ liệu mẫu lấy từ Data/InitDatabase.sql
  // (S001, S002 đã trừ 1 vì có 2 phiếu đang mượn)
  // Danh mục mẫu. Năm 0 nghĩa là chưa xác định năm xuất bản.
  // Dấu nhận diện sách mẫu cũ, dùng một lần khi thu gọn dữ liệu đã lưu.
  const MAU_CU = [["Python Crash Course","Eric Matthes",2015,"IT"],["The Elements of Computing Systems","Noam Nisan, Shimon Schocken",2005,"IT"],["Structure and Interpretation of Computer Programs","Harold Abelson, Gerald Jay Sussman, Julie Sussman",1985,"IT"],["Đắc nhân tâm","Dale Carnegie",1936,"KN"],["Concepts, Techniques, and Models of Computer Programming","Peter Van Roy, Seif Haridi",2004,"IT"],["Computer Science Made Simple","V. Anton Spraul",2006,"IT"],["Computer Science From Scratch","David Kopec",2025,"IT"],["Kiêu hãnh và định kiến","Jane Austen",1813,"VH"],["Oliver Twist","Charles Dickens",1838,"VH"],["Jane Eyre","Charlotte Brontë",1847,"VH"],["Gatsby vĩ đại","F. Scott Fitzgerald",1925,"VH"],["Những người khốn khổ","Victor Hugo",1862,"VH"],["Don Quixote – Nhà quý tộc tài ba xứ Mancha","Miguel de Cervantes",1605,"VH"],["Atomic Habits – Thay đổi tí hon, hiệu quả bất ngờ","James Clear",2018,"KN"],["7 thói quen hiệu quả","Stephen R. Covey",1989,"KN"],["Làm ra làm, chơi ra chơi","Cal Newport",2016,"KN"],["Sức mạnh của thói quen","Charles Duhigg",2012,"KN"],["Câu lạc bộ 5 giờ sáng","Robin Sharma",2018,"KN"],["Lược sử thời gian","Stephen Hawking",1988,"KH"],["Vũ trụ","Carl Sagan",1980,"KH"],["Gen vị kỷ","Richard Dawkins",1976,"KH"],["Nguồn gốc muôn loài","Charles Darwin",1859,"KH"],["Lược sử vạn vật","Bill Bryson",2003,"KH"],["Gen: Lịch sử và tương lai của nhân loại","Siddhartha Mukherjee",2016,"KH"],["Sapiens – Lược sử loài người","Yuval Noah Harari",2011,"LS"],["Súng, vi trùng và thép","Jared Diamond",1997,"LS"],["Con đường tơ lụa","Peter Frankopan",2015,"LS"],["The Histories","Herodotus",0,"LS"],["Lịch sử thế giới qua 100 hiện vật","Neil MacGregor",2010,"LS"],["The Decline and Fall of the Roman Empire","Edward Gibbon",1776,"LS"],["Của cải của các quốc gia","Adam Smith",1776,"KT"],["Khởi nghiệp tinh gọn","Eric Ries",2011,"KT"],["The Innovator’s Dilemma","Clayton M. Christensen",1997,"KT"],["Từ tốt đến vĩ đại","Jim Collins",2001,"KT"],["Khởi nghiệp với 100 đô la","Chris Guillebeau",2012,"KT"],["Nhà đầu tư thông minh","Benjamin Graham",1949,"KT"],["Hoàng tử bé","Antoine de Saint-Exupéry",1943,"TN"],["Charlotte và Wilbur","E. B. White",1952,"TN"],["Matilda","Roald Dahl",1988,"TN"],["Alice ở xứ sở diệu kỳ","Lewis Carroll",1865,"TN"],["Khu vườn bí mật","Frances Hodgson Burnett",1911,"TN"],["Cậu bé rừng xanh","Rudyard Kipling",1894,"TN"],["Tư duy nhanh và chậm","Daniel Kahneman",2011,"TL"],["Đi tìm lẽ sống","Viktor E. Frankl",1946,"TL"],["The Happiness Hypothesis","Jonathan Haidt",2006,"TL"],["Dòng chảy","Mihaly Csikszentmihalyi",1990,"TL"],["Tâm lý học thành công","Carol S. Dweck",2006,"TL"],["Giải mã giấc mơ","Sigmund Freud",1900,"TL"],["English Grammar in Use","Raymond Murphy",1985,"NN"],["Essential Grammar in Use","Raymond Murphy",1990,"NN"],["Advanced Grammar in Use","Martin Hewings",1999,"NN"],["English Vocabulary in Use: Elementary","Michael McCarthy, Felicity O’Dell",1999,"NN"],["English Vocabulary in Use: Upper-Intermediate","Michael McCarthy, Felicity O’Dell",1994,"NN"],["English Collocations in Use: Intermediate","Michael McCarthy, Felicity O’Dell",2005,"NN"],["Tinh thần pháp luật","Montesquieu",1748,"PL"],["Bàn về tự do","John Stuart Mill",1859,"PL"],["Bàn về khế ước xã hội","Jean-Jacques Rousseau",1762,"PL"],["Luận cương Liên bang","Alexander Hamilton, James Madison, John Jay",1788,"PL"],["Cộng hòa","Plato",0,"PL"],["Quyền con người","Thomas Paine",1791,"PL"],["Ai rồi cũng chết","Atul Gawande",2014,"YS"],["Hoàng đế của bách bệnh","Siddhartha Mukherjee",2010,"YS"],["Sang chấn tâm lý – Hiểu để chữa lành","Bessel van der Kolk",2014,"YS"],["Người đàn ông nhầm vợ với một chiếc mũ","Oliver Sacks",1985,"YS"],["Danh mục kiểm tra","Atul Gawande",2009,"YS"],["Cuộc đời bất tử của Henrietta Lacks","Rebecca Skloot",2010,"YS"],["Open – Trải lòng","Andre Agassi",2009,"TT"],["Sinh ra để chạy","Christopher McDougall",2009,"TT"],["The Inner Game of Tennis","W. Timothy Gallwey",1974,"TT"],["Tôi nói gì khi nói về chạy bộ","Haruki Murakami",2007,"TT"],["The Boys in the Boat","Daniel James Brown",2013,"TT"],["Bóng chày tài năng","Michael Lewis",2003,"TT"],["Nicomachean Ethics","Aristotle",0,"TH"],["Suy tưởng","Marcus Aurelius",0,"TH"],["The Problems of Philosophy","Bertrand Russell",1912,"TH"],["Luận ngữ","Confucius và môn đệ",0,"TH"],["The Bhagavad Gita","Khuyết danh",0,"TH"],["Sợ hãi và run rẩy","Søren Kierkegaard",1843,"TH"],["Số đỏ","Vũ Trọng Phụng",0,"VH"],["Tắt đèn","Ngô Tất Tố",0,"VH"],["Những ngày thơ ấu","Nguyên Hồng",0,"VH"],["Truyện Kiều","Nguyễn Du",0,"VH"],["Chí Phèo","Nam Cao",0,"VH"],["Vợ nhặt","Kim Lân",0,"VH"],["Lão Hạc","Nam Cao",0,"VH"],["Đời thừa","Nam Cao",0,"VH"],["Dế Mèn phiêu lưu ký","Tô Hoài",0,"VH"],["Quê nội","Võ Quảng",0,"VH"],["Tuổi thơ dữ dội","Phùng Quán",0,"VH"],["Chiếc lược ngà","Nguyễn Quang Sáng",0,"VH"],["Bến quê","Nguyễn Minh Châu",0,"VH"],["Mùa lá rụng trong vườn","Ma Văn Kháng",0,"VH"],["Thương nhớ mười hai","Vũ Bằng",0,"VH"],["Bỉ vỏ","Nguyên Hồng",0,"VH"],["Tôi thấy hoa vàng trên cỏ xanh","Nguyễn Nhật Ánh",0,"VH"],["Mắt biếc","Nguyễn Nhật Ánh",0,"VH"],["Đại Việt sử ký toàn thư","Ngô Sĩ Liên và các sử thần",0,"LS"],["Việt Nam sử lược","Trần Trọng Kim",0,"LS"],["Lịch sử Việt Nam bằng tranh","Trần Bạch Đằng (chủ biên)",0,"LS"],["Bên thắng cuộc","Huy Đức",0,"LS"],["Xứ Đàng Trong năm 1621","Cristoforo Borri",0,"LS"],["Phủ biên tạp lục","Lê Quý Đôn",0,"LS"]];
  const seedCoBan = () => ({
    nhanVien: [
      { ma: 'NV01', ten: 'Bùi Gia Ngọ', sdt: '0901111222', quyen: 'Quản lý', tk: 'admin', mk: '123' },
      { ma: 'NV02', ten: 'Phan Anh Tú', sdt: '0903333444', quyen: 'Nhân viên', tk: 'thuthu', mk: '123' }
    ],
    theLoai: [
      { ma: 'IT', ten: 'Công nghệ thông tin' },
      { ma: 'VH', ten: 'Văn học nghệ thuật' },
      { ma: 'KN', ten: 'Kỹ năng sống' },
      { ma: 'KH', ten: 'Khoa học - Công nghệ' },
      { ma: 'LS', ten: 'Lịch sử - Địa lý' },
      { ma: 'KT', ten: 'Kinh tế - Kinh doanh' },
      { ma: 'TN', ten: 'Văn học thiếu nhi' },
      { ma: 'TL', ten: 'Tâm lý học' },
      { ma: 'NN', ten: 'Ngoại ngữ' },
      { ma: 'PL', ten: 'Pháp luật - Chính trị' },
      { ma: 'YS', ten: 'Y học - Sức khỏe' },
      { ma: 'TT', ten: 'Thể thao - Giải trí' },
      { ma: 'TH', ten: 'Triết học - Tôn giáo' }
    ],
    sach: [
      { ma: 'S001', ten: 'Lập trình C# WinForms', tacGia: 'John Smith', nam: 2023, sl: 9, tl: 'IT' },
      { ma: 'S002', ten: 'Mạng Máy Tính Cơ Bản', tacGia: 'Kurose', nam: 2022, sl: 14, tl: 'IT' },
      { ma: 'S003', ten: 'Cơ sở dữ liệu SQL Server', tacGia: 'Nhiều tác giả', nam: 2024, sl: 8, tl: 'IT' },
      { ma: 'S004', ten: 'Đắc Nhân Tâm', tacGia: 'Dale Carnegie', nam: 2020, sl: 20, tl: 'KN' }
    ],
    docGia: [
      { ma: 'DG01', ten: 'Nguyen Van A', sdt: '0912345678', ngay: '2026-01-15' },
      { ma: 'DG02', ten: 'Phan Dinh B', sdt: '0987654321', ngay: '2026-02-20' }
    ],
    phieuMuon: [
      { ma: 'PM001', dg: 'DG01', nv: 'NV01', sach: 'S001', ngayMuon: '2026-06-01', han: '2026-06-15', ngayTra: null, tt: 'Đang mượn', ghiChu: '' },
      { ma: 'PM002', dg: 'DG02', nv: 'NV02', sach: 'S002', ngayMuon: '2026-06-05', han: '2026-06-20', ngayTra: null, tt: 'Đang mượn', ghiChu: '' }
    ]
  }); // Khai báo seedCoBan và gán giá trị ban đầu.

  /** Tạo dữ liệu mẫu cho khu quản lý. */
  const seed = () => {
    const d = seedCoBan(); // Khai báo d và gán giá trị ban đầu.
    d.danhMucMauV2 = true; // Gán giá trị bên phải cho d.danhMucMauV2.
    d.danhMucTiengVietV3 = true; // Gán giá trị bên phải cho d.danhMucTiengVietV3.
    d.thuGonDanhMucV4 = true; // Gán giá trị bên phải cho d.thuGonDanhMucV4.
    d.nhanVien.forEach(n => { n.mk = Hash.pw(n.tk, n.mk); }); // Gọi d.nhanVien.forEach với các tham số.
    return d; // Trả kết quả về nơi gọi hàm.
  }; // Khai báo seed và gán giá trị ban đầu.

  /** Bổ sung các bảng/trường còn thiếu cho dữ liệu cũ đã lưu trong trình duyệt (không mất dữ liệu cũ) */
  function migrate(d) { // Mở khối lệnh của hàm.
    const s = seed(); // Khai báo s và gán giá trị ban đầu.
    let doi = false; // Khai báo doi và gán giá trị ban đầu.
    // Bổ sung một lần cho dữ liệu trình duyệt cũ, giữ nguyên các mã và phiếu hiện có.
    // Chỉ bỏ sách mẫu cũ còn nguyên thông tin và chưa được bảng khác tham chiếu.
    if (!d.thuGonDanhMucV4) { // Mở nhánh khi điều kiện đúng.
      const mau = new Set(MAU_CU.map(x => JSON.stringify(x))); // Khai báo mau và gán giá trị ban đầu.
      const dangDung = new Set(); // Khai báo dangDung và gán giá trị ban đầu.
      Object.entries(d).forEach(([bang, rows]) => {
        if (bang === 'sach' || !Array.isArray(rows)) return; // Kiểm tra điều kiện để chọn nhánh xử lý.
        rows.forEach(r => {
          if (r && typeof r === 'object') { // Mở nhánh khi điều kiện đúng.
            if (r.sach) dangDung.add(r.sach); // Kiểm tra điều kiện để chọn nhánh xử lý.
            if (r.maSach) dangDung.add(r.maSach); // Kiểm tra điều kiện để chọn nhánh xử lý.
          } // Kiểm tra điều kiện để chọn nhánh xử lý.
        }); // Gọi rows.forEach với các tham số.
      }); // Gọi .forEach với các tham số.
      const giu = d.sach.filter(x => dangDung.has(x.ma) || x.sl !== 6 || !!x.moTa ||
        !mau.has(JSON.stringify([x.ten, x.tacGia, x.nam, x.tl]))); // Khai báo giu và gán giá trị ban đầu.
      // Sao lưu bản gốc trước khi thay đổi. Nếu không lưu được thì giữ nguyên danh mục.
      let daSaoLuu = false; // Khai báo daSaoLuu và gán giá trị ban đầu.
      try {
        const key = 'qltv_data_before_catalog_v4'; // Khai báo key và gán giá trị ban đầu.
        const raw = storage.read(); // Khai báo raw và gán giá trị ban đầu.
        if (raw && !localStorage.getItem(key)) localStorage.setItem(key, raw); // Kiểm tra điều kiện để chọn nhánh xử lý.
        daSaoLuu = !!localStorage.getItem(key); // Gán giá trị bên phải cho daSaoLuu.
      } catch (_) {}
      if (daSaoLuu) { // Mở nhánh khi điều kiện đúng.
        const daBo = giu.length < d.sach.length; // Khai báo daBo và gán giá trị ban đầu.
        d.sach = giu; // Gán giá trị bên phải cho d.sach.
        // Bổ sung sách mẫu gốc vào mã còn trống, giữ nguyên mã đang được sử dụng.
        if (daBo) seedCoBan().sach.forEach(b => {
          if (!d.sach.some(x => x.ma === b.ma || x.ten === b.ten)) d.sach.push({ ...b }); // Kiểm tra điều kiện để chọn nhánh xử lý.
        }); // Kiểm tra điều kiện để chọn nhánh xử lý.
        d.thuGonDanhMucV4 = true; // Gán giá trị bên phải cho d.thuGonDanhMucV4.
        doi = true; // Gán giá trị bên phải cho doi.
      } // Kiểm tra điều kiện để chọn nhánh xử lý.
    } // Kiểm tra điều kiện để chọn nhánh xử lý.
    // Mật khẩu thủ thư của dữ liệu cũ đang là chữ thường -> băm 1 lần (bản đã băm có 64 ký tự hex nên bỏ qua)
    d.nhanVien.forEach((n) => {
      if (!/^[0-9a-f]{64}$/.test(String(n.mk))) { n.mk = Hash.pw(n.tk, n.mk); doi = true; } // Kiểm tra điều kiện để chọn nhánh xử lý.
    }); // Gọi d.nhanVien.forEach với các tham số.
    if (doi) persist(d); // Kiểm tra điều kiện để chọn nhánh xử lý.
    return d; // Trả kết quả về nơi gọi hàm.
  } // Bổ sung dữ liệu cho cấu trúc hiện tại.

  let lastRaw = null; // nội dung localStorage lần cuối mình đọc/ghi, để phát hiện thay đổi từ tab khác
  let data = load(); // Khai báo data và gán giá trị ban đầu.

  function load() { // Mở khối lệnh của hàm.
    try {
      const raw = storage.read(); // Khai báo raw và gán giá trị ban đầu.
      lastRaw = raw; // Gán giá trị bên phải cho lastRaw.
      if (raw) { // Mở nhánh khi điều kiện đúng.
        const d = JSON.parse(raw); // Khai báo d và gán giá trị ban đầu.
        if (d && d.sach && d.docGia && d.theLoai && d.nhanVien && d.phieuMuon) return migrate(d); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      } // Kiểm tra điều kiện để chọn nhánh xử lý.
    } catch (e) { /* localStorage bị chặn hoặc dữ liệu hỏng -> dùng dữ liệu mẫu */ }
    const s = seed(); // Khai báo s và gán giá trị ban đầu.
    persist(s); // Gọi persist với các tham số.
    return s; // Trả kết quả về nơi gọi hàm.
  } // Nạp dữ liệu đã lưu hoặc tạo dữ liệu mẫu.

  function persist(d) { // Mở khối lệnh của hàm.
    try {
      const s = JSON.stringify(d); // Khai báo s và gán giá trị ban đầu.
      storage.write(s); // Gọi storage.write với các tham số.
      lastRaw = s; // Gán giá trị bên phải cho lastRaw.
    } catch (e) { /* bỏ qua */ }
  } // Ghi dữ liệu vào bộ lưu trình duyệt.

  class Database {
    constructor() { this.onSync = null; } // Gán dữ liệu ban đầu cho đối tượng.
    get data() { return data; } // Xử lý phần data.
    /** Lưu dữ liệu hiện tại qua Storage. */
    save() { persist(data); }
    /** Khởi tạo lại dữ liệu mẫu và lưu thay thế kho hiện tại. */
    reset() { // Mở khối lệnh của hàm.
      data = seed(); // Gán giá trị bên phải cho data.
      persist(data); // Gọi persist với các tham số.
    } // Xử lý phần reset.
    /** Nhận tên bảng và mã, trả bản ghi tương ứng hoặc null. */
    find(bang, ma) { return data[bang].find(x => x.ma === ma) || null; } // Tìm bản ghi theo mã.
    tenTheLoai(ma) { // Mở khối lệnh của hàm.
      const t = this.find('theLoai', ma); // Khai báo t và gán giá trị ban đầu.
      return t ? t.ten : ma; // Trả kết quả về nơi gọi hàm.
    } // Xử lý phần tenTheLoai.
    sachCoPhieu(ma) { return data.phieuMuon.some(p => p.sach === ma); } // Xử lý phần sachCoPhieu.
    docGiaCoPhieu(ma) { return data.phieuMuon.some(p => p.dg === ma); } // Xử lý phần docGiaCoPhieu.
    theLoaiCoSach(ma) { return data.sach.some(s => s.tl === ma); } // Xử lý phần theLoaiCoSach.
    /** Nhận tên bảng, tiền tố và độ rộng, trả mã kế tiếp sau số lớn nhất. */
    nextCode(bang, prefix, width) { // Mở khối lệnh của hàm.
      let max = 0; // Khai báo max và gán giá trị ban đầu.
      data[bang].forEach(x => {
        const n = String(x.ma).slice(prefix.length); // Khai báo n và gán giá trị ban đầu.
        if (String(x.ma).startsWith(prefix) && n !== '' && Number.isInteger(Number(n))) max = Math.max(max, Number(n)); // Kiểm tra điều kiện để chọn nhánh xử lý.
      }); // Gọi data.[…].forEach với các tham số.
      return prefix + String(max + 1).padStart(width, '0'); // Trả kết quả về nơi gọi hàm.
    } // Tính mã tiếp theo.
    /** Nhận mã sách và số thay đổi, từ chối nếu không tìm thấy hoặc tồn kho sẽ âm. */
    capNhatSoLuong(maSach, delta) { // Mở khối lệnh của hàm.
      const s = this.find('sach', maSach); // Khai báo s và gán giá trị ban đầu.
      if (!s || s.sl + delta < 0) return false; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      s.sl += delta; return true; // Trả kết quả về nơi gọi hàm.
    } // Thay đổi số lượng nếu tồn hợp lệ.
  } // Khai báo lớp Database.
  const api = new Database(); // Khai báo api và gán giá trị ban đầu.

  /**
   * ĐỒNG BỘ GIỮA CÁC TAB: thủ thư và người đọc cùng dùng một kho dữ liệu nhưng mỗi tab giữ bản sao trong bộ nhớ.
   * Khi tab khác lưu thay đổi (thêm/sửa/xóa sách...), tab này nạp lại bản mới nhất và báo cho giao diện vẽ lại.
   * Nhờ đó sách thủ thư vừa thêm hiện ngay ở khu đọc sách, và tab cũ không ghi đè mất dữ liệu mới.
   * Có 4 đường kích hoạt: sự kiện storage (tức thì), khi quay lại tab (focus), khi tab hiện lên,
   * và ngay trước khi người dùng bấm/gõ (lớp chống ghi đè cuối cùng).
   */
  function dongBo(doTre) { // Mở khối lệnh của hàm.
    let raw = null; // Khai báo raw và gán giá trị ban đầu.
    try { raw = storage.read(); } catch (e) { return; }
    if (!raw || raw === lastRaw) return; // không có gì mới
    data = load(); // nạp NGAY để mọi thao tác tiếp theo dùng dữ liệu mới nhất (không ghi đè mất dữ liệu của tab khác)
    const baoGiaoDien = () => { if (typeof api.onSync === 'function') api.onSync(); }; // Khai báo baoGiaoDien và gán giá trị ban đầu.
    // doTre (ms): dùng khi phát hiện lúc người dùng đang bấm/gõ, để thao tác xong rồi mới vẽ lại màn hình
    if (typeof doTre === 'number' && doTre > 0) setTimeout(baoGiaoDien, doTre); else baoGiaoDien(); // Kiểm tra điều kiện để chọn nhánh xử lý.
  } // Nạp thay đổi từ tab khác và báo giao diện.
  window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) dongBo(); }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  window.addEventListener('focus', () => dongBo()); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) dongBo(); }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  // Lớp bảo vệ cuối: ngay trước khi người dùng bấm/gõ trong tab này, chắc chắn đang dùng dữ liệu mới nhất
  document.addEventListener('pointerdown', () => dongBo(600), true); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  document.addEventListener('keydown', () => dongBo(600), true); // Gắn hàm xử lý với sự kiện DOM được chỉ định.

  return api; // Trả kết quả về nơi gọi hàm.
})(); // Xuất đối tượng DB để các module truy cập kho dữ liệu.
