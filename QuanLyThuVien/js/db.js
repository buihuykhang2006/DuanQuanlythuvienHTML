'use strict';
/**
 * Tầng dữ liệu (thay cho SQL Server + các lớp DAL của bản C#).
 * Dữ liệu lưu trong localStorage của trình duyệt.
 *
 * Phần thư viện (thủ thư quản lý):
 *   theLoai   {ma, ten}
 *   docGia    {ma, ten, sdt, ngay}
 *   nhanVien  {ma, ten, sdt, quyen, tk, mk(đã băm)}
 *   sach      {ma, ten, tacGia, nam, sl, tl, moTa, chuong:[{tieuDe, noiDung}]}
 *   phieuMuon {ma, dg, nv, sach, ngayMuon, han, ngayTra, tt, ghiChu}
 * Phần đọc sách online (người đọc):
 *   nguoiDoc  {ma, ten, tk, mk(đã băm), ngay}
 *   thuVien   {nd, sach, thich, theoDoi, ngay}   -- thư viện cá nhân (thích / theo dõi)
 *   luotDoc   {nd, sach, ts}                     -- mỗi lần mở đọc = 1 lượt (để thống kê)
 *   tienDo    {nd, sach, chuong, ts}             -- chương đang đọc dở
 * Ngày của thư viện lưu "YYYY-MM-DD"; mốc thời gian của phần online lưu mili-giây (Date.now()).
 */
const DB = (() => {
  const KEY = 'qltv_data_v1';

  // Dữ liệu mẫu lấy từ Data/InitDatabase.sql
  // (S001, S002 đã trừ 1 vì có 2 phiếu đang mượn)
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
  });

  // ===== Nội dung đọc online (mẫu, do hệ thống viết để minh họa) =====
  // Nội dung mẫu cho 4 sách ban đầu. (Trang quản lý không còn chỗ nhập nội dung chương; muốn thêm sách đọc online hãy thêm vào EBOOK bên dưới.)
  const P = (...doan) => doan.join('\n\n');
  const EBOOK = {
    S001: {
      moTa: 'Hướng dẫn xây dựng ứng dụng desktop bằng C# và Windows Forms: từ giao diện kéo thả đến xử lý sự kiện và kiểm tra dữ liệu.',
      chuong: [
        {
          tieuDe: 'Chương 1: Làm quen với Windows Forms',
          noiDung: P(
            'Windows Forms là bộ thư viện giao diện của .NET dùng để xây dựng ứng dụng chạy trên máy tính Windows. Một ứng dụng WinForms gồm một hoặc nhiều Form, và mỗi Form chứa các điều khiển như Button, TextBox, Label hay DataGridView.',
            'Điểm mạnh của WinForms là trình thiết kế kéo thả: bạn chọn điều khiển từ hộp công cụ, thả lên Form rồi chỉnh thuộc tính ở khung Properties. Visual Studio sẽ tự sinh phần mã giao diện trong tệp Designer, còn phần xử lý nghiệp vụ nằm trong tệp mã của Form.',
            'Khi người dùng bấm vào một nút, hệ thống phát sinh sự kiện Click. Bạn viết hàm xử lý sự kiện để quyết định điều gì sẽ xảy ra tiếp theo, ví dụ kiểm tra dữ liệu nhập vào hoặc mở một Form khác.'
          )
        },
        {
          tieuDe: 'Chương 2: Xử lý sự kiện và kiểm tra dữ liệu',
          noiDung: P(
            'Mỗi điều khiển có nhiều sự kiện: Click, TextChanged, KeyPress, SelectedIndexChanged... Hãy chọn đúng sự kiện cho nhu cầu của mình thay vì dồn mọi việc vào nút bấm.',
            'Kiểm tra dữ liệu nhập là bước không thể thiếu. Trước khi lưu, hãy chắc chắn các ô bắt buộc không để trống, số lượng là số hợp lệ và ngày tháng đúng định dạng. Thông báo lỗi nên nói rõ người dùng cần sửa gì.',
            'Một thói quen tốt là tách phần truy cập dữ liệu ra lớp riêng. Giao diện chỉ gọi lớp này, nhờ vậy khi đổi cơ sở dữ liệu bạn không phải sửa lại toàn bộ các Form.'
          )
        }
      ]
    },
    S002: {
      moTa: 'Những khái niệm nền tảng về mạng máy tính: mô hình phân tầng, địa chỉ IP, giao thức và cách dữ liệu đi từ máy này sang máy khác.',
      chuong: [
        {
          tieuDe: 'Chương 1: Mạng máy tính là gì?',
          noiDung: P(
            'Mạng máy tính là tập hợp các thiết bị được nối với nhau để trao đổi dữ liệu và chia sẻ tài nguyên như tệp, máy in hay đường truyền Internet. Quy mô có thể nhỏ như mạng gia đình hoặc lớn như mạng toàn cầu.',
            'Các thiết bị thường gặp gồm máy tính, bộ chuyển mạch (switch), bộ định tuyến (router) và điểm truy cập không dây. Switch nối các máy trong cùng một mạng cục bộ, còn router kết nối các mạng với nhau và chọn đường đi cho gói tin.'
          )
        },
        {
          tieuDe: 'Chương 2: Mô hình phân tầng và địa chỉ IP',
          noiDung: P(
            'Để việc truyền dữ liệu có tổ chức, người ta chia chức năng mạng thành nhiều tầng. Mỗi tầng chỉ lo một nhiệm vụ và giao tiếp với tầng liền kề, giúp việc thiết kế và sửa lỗi dễ hơn.',
            'Mỗi thiết bị trong mạng cần một địa chỉ IP để được nhận diện. Địa chỉ IPv4 gồm bốn số từ 0 đến 255 ngăn cách bởi dấu chấm, ví dụ 192.168.1.10. Khi gửi dữ liệu, thiết bị sẽ đóng gói thông tin cùng địa chỉ nguồn và đích để các router biết nên chuyển tiếp về đâu.'
          )
        }
      ]
    },
    S003: {
      moTa: 'Làm quen với cơ sở dữ liệu quan hệ trên SQL Server: thiết kế bảng, khóa chính - khóa ngoại và các câu lệnh truy vấn thường dùng.',
      chuong: [
        {
          tieuDe: 'Chương 1: Bảng, khóa chính và khóa ngoại',
          noiDung: P(
            'Cơ sở dữ liệu quan hệ lưu thông tin trong các bảng. Mỗi bảng gồm các cột mô tả thuộc tính và các dòng mô tả từng đối tượng cụ thể, chẳng hạn mỗi dòng của bảng Sách là một đầu sách.',
            'Khóa chính là cột (hoặc nhóm cột) xác định duy nhất một dòng, ví dụ mã sách. Khóa ngoại là cột tham chiếu tới khóa chính của bảng khác, nhờ đó phiếu mượn có thể trỏ tới đúng đọc giả và đúng cuốn sách. Ràng buộc này ngăn việc xóa một cuốn sách khi vẫn còn phiếu mượn đang dùng nó.'
          )
        },
        {
          tieuDe: 'Chương 2: Truy vấn dữ liệu với SELECT',
          noiDung: P(
            'Câu lệnh SELECT dùng để lấy dữ liệu. Bạn chọn các cột cần xem, nêu tên bảng sau từ khóa FROM và dùng WHERE để lọc những dòng thỏa điều kiện.',
            'Khi cần ghép thông tin từ nhiều bảng, hãy dùng JOIN dựa trên khóa ngoại. Để thống kê, kết hợp GROUP BY với các hàm như COUNT hay SUM, ví dụ đếm số lượt mượn của mỗi cuốn sách. Cuối cùng, ORDER BY giúp sắp xếp kết quả theo thứ tự bạn muốn.'
          )
        }
      ]
    },
    S004: {
      moTa: 'Cuốn sách kinh điển về nghệ thuật giao tiếp và ứng xử. Lưu ý: phần đọc online bên dưới chỉ là bản mẫu để minh họa chức năng, không phải nguyên văn của sách.',
      chuong: [
        {
          tieuDe: 'Bản mẫu 1: Lắng nghe để thấu hiểu',
          noiDung: P(
            'Đây là đoạn văn mẫu do hệ thống tạo ra để minh họa trình đọc online, không phải nội dung gốc của sách.',
            'Một trong những kỹ năng giao tiếp hiệu quả nhất là biết lắng nghe. Khi người đối diện cảm thấy được lắng nghe thật sự, họ sẽ cởi mở hơn và sẵn sàng hợp tác hơn. Hãy đặt câu hỏi, gật đầu và tránh ngắt lời; sự quan tâm chân thành thường tạo thiện cảm nhanh hơn mọi lời khen xã giao.'
          )
        },
        {
          tieuDe: 'Bản mẫu 2: Ghi nhận và khích lệ',
          noiDung: P(
            'Đoạn mẫu thứ hai, cũng chỉ nhằm minh họa chức năng đọc online.',
            'Mọi người đều muốn cảm thấy mình quan trọng. Một lời ghi nhận cụ thể và đúng lúc, chẳng hạn khen đúng điều bạn thấy họ đã nỗ lực, có sức khích lệ lớn hơn lời khen chung chung. Hãy phê bình có chọn lọc, nhẹ nhàng và luôn nêu hướng cải thiện.'
          )
        }
      ]
    }
  };

  const ngayTruoc = (n) => Date.now() - n * 86400000;

  /** Dữ liệu mẫu đầy đủ = thư viện + bản điện tử + tài khoản và hoạt động của người đọc */
  const seed = () => {
    const d = seedCoBan();
    d.nhanVien.forEach((n) => { n.mk = Hash.pw(n.tk, n.mk); }); // không lưu mật khẩu thủ thư dạng chữ thường
    d.sach.forEach((b) => {
      const e = EBOOK[b.ma];
      b.moTa = e ? e.moTa : '';
      b.chuong = e ? JSON.parse(JSON.stringify(e.chuong)) : [];
    });
    d.nguoiDoc = [
      { ma: 'ND001', ten: 'Nguyễn Minh Anh', tk: 'nguoidoc', mk: Hash.pw('nguoidoc', '123456'), ngay: '2026-03-10' },
      { ma: 'ND002', ten: 'Trần Gia Bảo', tk: 'giabao', mk: Hash.pw('giabao', '123456'), ngay: '2026-04-02' }
    ];
    d.thuVien = [
      { nd: 'ND001', sach: 'S004', thich: true, theoDoi: false, ngay: ngayTruoc(3) },
      { nd: 'ND001', sach: 'S001', thich: false, theoDoi: true, ngay: ngayTruoc(2) },
      { nd: 'ND002', sach: 'S004', thich: true, theoDoi: true, ngay: ngayTruoc(5) },
      { nd: 'ND002', sach: 'S003', thich: true, theoDoi: false, ngay: ngayTruoc(6) }
    ];
    d.luotDoc = [
      { nd: 'ND001', sach: 'S004', ts: ngayTruoc(3) }, { nd: 'ND001', sach: 'S004', ts: ngayTruoc(1) },
      { nd: 'ND001', sach: 'S001', ts: ngayTruoc(2) },
      { nd: 'ND002', sach: 'S004', ts: ngayTruoc(12) }, { nd: 'ND002', sach: 'S004', ts: ngayTruoc(5) },
      { nd: 'ND002', sach: 'S004', ts: ngayTruoc(1) },
      { nd: 'ND002', sach: 'S001', ts: ngayTruoc(9) }, { nd: 'ND002', sach: 'S001', ts: ngayTruoc(4) },
      { nd: 'ND002', sach: 'S003', ts: ngayTruoc(20) }, { nd: 'ND002', sach: 'S003', ts: ngayTruoc(6) },
      { nd: 'ND002', sach: 'S002', ts: ngayTruoc(40) }
    ];
    d.tienDo = [
      { nd: 'ND001', sach: 'S004', chuong: 0, ts: ngayTruoc(1) },
      { nd: 'ND001', sach: 'S001', chuong: 1, ts: ngayTruoc(2) }
    ];
    return d;
  };

  /** Bổ sung các bảng/trường còn thiếu cho dữ liệu cũ đã lưu trong trình duyệt (không mất dữ liệu cũ) */
  function migrate(d) {
    const s = seed();
    let doi = false;
    ['nguoiDoc', 'thuVien', 'luotDoc', 'tienDo'].forEach((k) => {
      if (!Array.isArray(d[k])) { d[k] = s[k]; doi = true; }
    });
    d.sach.forEach((b) => {
      const mau = s.sach.find((x) => x.ma === b.ma);
      if (!Array.isArray(b.chuong)) { b.chuong = mau ? mau.chuong : []; doi = true; }
      if (typeof b.moTa !== 'string') { b.moTa = mau ? mau.moTa : ''; doi = true; }
    });
    // Mật khẩu thủ thư của dữ liệu cũ đang là chữ thường -> băm 1 lần (bản đã băm có 64 ký tự hex nên bỏ qua)
    d.nhanVien.forEach((n) => {
      if (!/^[0-9a-f]{64}$/.test(String(n.mk))) { n.mk = Hash.pw(n.tk, n.mk); doi = true; }
    });
    if (doi) persist(d);
    return d;
  }

  let lastRaw = null; // nội dung localStorage lần cuối mình đọc/ghi, để phát hiện thay đổi từ tab khác
  let data = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      lastRaw = raw;
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.sach && d.docGia && d.theLoai && d.nhanVien && d.phieuMuon) return migrate(d);
      }
    } catch (e) { /* localStorage bị chặn hoặc dữ liệu hỏng -> dùng dữ liệu mẫu */ }
    const s = seed();
    persist(s);
    return s;
  }

  function persist(d) {
    try {
      const s = JSON.stringify(d);
      localStorage.setItem(KEY, s);
      lastRaw = s;
    } catch (e) { /* bỏ qua */ }
  }

  const api = {
    onSync: null, // app.js gán hàm vẽ lại giao diện khi dữ liệu đổi từ tab/cửa sổ khác
    get data() { return data; },
    save() { persist(data); },
    reset() { data = seed(); persist(data); },
    find(bang, ma) { return data[bang].find(x => x.ma === ma) || null; },
    tenTheLoai(ma) { const t = this.find('theLoai', ma); return t ? t.ten : ma; },
    /** Sách có phiếu mượn nào đang tham chiếu không? (ràng buộc khóa ngoại) */
    sachCoPhieu(ma) { return data.phieuMuon.some(p => p.sach === ma); },
    docGiaCoPhieu(ma) { return data.phieuMuon.some(p => p.dg === ma); },
    theLoaiCoSach(ma) { return data.sach.some(s => s.tl === ma); },
    /** Mã kế tiếp theo thứ tự: tiền tố + số lớn nhất hiện có + 1 (vd S005, DG03) */
    nextCode(bang, prefix, width) {
      let max = 0;
      data[bang].forEach(x => {
        const n = String(x.ma).slice(prefix.length);
        if (String(x.ma).startsWith(prefix) && n !== '' && Number.isInteger(Number(n))) max = Math.max(max, Number(n));
      });
      return prefix + String(max + 1).padStart(width, '0');
    },
    /** Cộng/trừ tồn kho; trả false nếu kết quả sẽ âm (giống SachDAL.CapNhatSoLuong) */
    capNhatSoLuong(maSach, delta) {
      const s = this.find('sach', maSach);
      if (!s || s.sl + delta < 0) return false;
      s.sl += delta;
      return true;
    }
  };

  /**
   * ĐỒNG BỘ GIỮA CÁC TAB: thủ thư và người đọc cùng dùng một kho dữ liệu nhưng mỗi tab giữ bản sao trong bộ nhớ.
   * Khi tab khác lưu thay đổi (thêm/sửa/xóa sách...), tab này nạp lại bản mới nhất và báo cho giao diện vẽ lại.
   * Nhờ đó sách thủ thư vừa thêm hiện ngay ở khu đọc sách, và tab cũ không ghi đè mất dữ liệu mới.
   * Có 4 đường kích hoạt: sự kiện storage (tức thì), khi quay lại tab (focus), khi tab hiện lên,
   * và ngay trước khi người dùng bấm/gõ (lớp chống ghi đè cuối cùng).
   */
  function dongBo(doTre) {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return; }
    if (!raw || raw === lastRaw) return; // không có gì mới
    data = load(); // nạp NGAY để mọi thao tác tiếp theo dùng dữ liệu mới nhất (không ghi đè mất dữ liệu của tab khác)
    const baoGiaoDien = () => { if (typeof api.onSync === 'function') api.onSync(); };
    // doTre (ms): dùng khi phát hiện lúc người dùng đang bấm/gõ, để thao tác xong rồi mới vẽ lại màn hình
    if (typeof doTre === 'number' && doTre > 0) setTimeout(baoGiaoDien, doTre); else baoGiaoDien();
  }
  window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) dongBo(); });
  window.addEventListener('focus', () => dongBo());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) dongBo(); });
  // Lớp bảo vệ cuối: ngay trước khi người dùng bấm/gõ trong tab này, chắc chắn đang dùng dữ liệu mới nhất
  document.addEventListener('pointerdown', () => dongBo(600), true);
  document.addEventListener('keydown', () => dongBo(600), true);

  return api;
})();
