import { Hash } from '../utils/Hash.js'; // Nhập Hash từ ../utils/Hash.js.
import { Storage } from './Storage.js'; // Nhập Storage từ ./Storage.js.
'use strict';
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
  const KEY = 'qltv_data_v1';
  const storage = new Storage(localStorage, KEY);

  // Dữ liệu mẫu lấy từ Data/InitDatabase.sql
  // (S001, S002 đã trừ 1 vì có 2 phiếu đang mượn)
  // Danh mục mẫu. Năm 0 nghĩa là chưa xác định năm xuất bản.
  const DANH_MUC_SACH = [{"tl":"IT","ten":"Python Crash Course","tacGia":"Eric Matthes","nam":2015,"sl":6},
    {"tl":"IT","ten":"The Elements of Computing Systems","tacGia":"Noam Nisan, Shimon Schocken","nam":2005,"sl":6},
    {"tl":"IT","ten":"Structure and Interpretation of Computer Programs","tacGia":"Harold Abelson, Gerald Jay Sussman, Julie Sussman","nam":1985,"sl":6},
    {"tl":"KN","ten":"Đắc nhân tâm","tacGia":"Dale Carnegie","nam":1936,"sl":6},
    {"tl":"IT","ten":"Concepts, Techniques, and Models of Computer Programming","tacGia":"Peter Van Roy, Seif Haridi","nam":2004,"sl":6},
    {"tl":"IT","ten":"Computer Science Made Simple","tacGia":"V. Anton Spraul","nam":2006,"sl":6},
    {"tl":"IT","ten":"Computer Science From Scratch","tacGia":"David Kopec","nam":2025,"sl":6},
    {"tl":"VH","ten":"Pride and Prejudice","tacGia":"Jane Austen","nam":1813,"sl":6},
    {"tl":"VH","ten":"Oliver Twist","tacGia":"Charles Dickens","nam":1838,"sl":6},
    {"tl":"VH","ten":"Jane Eyre","tacGia":"Charlotte Brontë","nam":1847,"sl":6},
    {"tl":"VH","ten":"The Great Gatsby","tacGia":"F. Scott Fitzgerald","nam":1925,"sl":6},
    {"tl":"VH","ten":"Les Misérables","tacGia":"Victor Hugo","nam":1862,"sl":6},
    {"tl":"VH","ten":"Don Quixote","tacGia":"Miguel de Cervantes","nam":1605,"sl":6},
    {"tl":"KN","ten":"Atomic Habits","tacGia":"James Clear","nam":2018,"sl":6},
    {"tl":"KN","ten":"The 7 Habits of Highly Effective People","tacGia":"Stephen R. Covey","nam":1989,"sl":6},
    {"tl":"KN","ten":"Deep Work","tacGia":"Cal Newport","nam":2016,"sl":6},
    {"tl":"KN","ten":"The Power of Habit","tacGia":"Charles Duhigg","nam":2012,"sl":6},
    {"tl":"KN","ten":"The 5 AM Club","tacGia":"Robin Sharma","nam":2018,"sl":6},
    {"tl":"KH","ten":"A Brief History of Time","tacGia":"Stephen Hawking","nam":1988,"sl":6},
    {"tl":"KH","ten":"Cosmos","tacGia":"Carl Sagan","nam":1980,"sl":6},
    {"tl":"KH","ten":"The Selfish Gene","tacGia":"Richard Dawkins","nam":1976,"sl":6},
    {"tl":"KH","ten":"The Origin of Species","tacGia":"Charles Darwin","nam":1859,"sl":6},
    {"tl":"KH","ten":"A Short History of Nearly Everything","tacGia":"Bill Bryson","nam":2003,"sl":6},
    {"tl":"KH","ten":"The Gene: An Intimate History","tacGia":"Siddhartha Mukherjee","nam":2016,"sl":6},
    {"tl":"LS","ten":"Sapiens: A Brief History of Humankind","tacGia":"Yuval Noah Harari","nam":2011,"sl":6},
    {"tl":"LS","ten":"Guns, Germs, and Steel","tacGia":"Jared Diamond","nam":1997,"sl":6},
    {"tl":"LS","ten":"The Silk Roads","tacGia":"Peter Frankopan","nam":2015,"sl":6},
    {"tl":"LS","ten":"The Histories","tacGia":"Herodotus","nam":0,"sl":6},
    {"tl":"LS","ten":"A History of the World in 100 Objects","tacGia":"Neil MacGregor","nam":2010,"sl":6},
    {"tl":"LS","ten":"The Decline and Fall of the Roman Empire","tacGia":"Edward Gibbon","nam":1776,"sl":6},
    {"tl":"KT","ten":"The Wealth of Nations","tacGia":"Adam Smith","nam":1776,"sl":6},
    {"tl":"KT","ten":"The Lean Startup","tacGia":"Eric Ries","nam":2011,"sl":6},
    {"tl":"KT","ten":"The Innovator’s Dilemma","tacGia":"Clayton M. Christensen","nam":1997,"sl":6},
    {"tl":"KT","ten":"Good to Great","tacGia":"Jim Collins","nam":2001,"sl":6},
    {"tl":"KT","ten":"The $100 Startup","tacGia":"Chris Guillebeau","nam":2012,"sl":6},
    {"tl":"KT","ten":"The Intelligent Investor","tacGia":"Benjamin Graham","nam":1949,"sl":6},
    {"tl":"TN","ten":"The Little Prince","tacGia":"Antoine de Saint-Exupéry","nam":1943,"sl":6},
    {"tl":"TN","ten":"Charlotte’s Web","tacGia":"E. B. White","nam":1952,"sl":6},
    {"tl":"TN","ten":"Matilda","tacGia":"Roald Dahl","nam":1988,"sl":6},
    {"tl":"TN","ten":"Alice’s Adventures in Wonderland","tacGia":"Lewis Carroll","nam":1865,"sl":6},
    {"tl":"TN","ten":"The Secret Garden","tacGia":"Frances Hodgson Burnett","nam":1911,"sl":6},
    {"tl":"TN","ten":"The Jungle Book","tacGia":"Rudyard Kipling","nam":1894,"sl":6},
    {"tl":"TL","ten":"Thinking, Fast and Slow","tacGia":"Daniel Kahneman","nam":2011,"sl":6},
    {"tl":"TL","ten":"Man’s Search for Meaning","tacGia":"Viktor E. Frankl","nam":1946,"sl":6},
    {"tl":"TL","ten":"The Happiness Hypothesis","tacGia":"Jonathan Haidt","nam":2006,"sl":6},
    {"tl":"TL","ten":"Flow: The Psychology of Optimal Experience","tacGia":"Mihaly Csikszentmihalyi","nam":1990,"sl":6},
    {"tl":"TL","ten":"Mindset: The New Psychology of Success","tacGia":"Carol S. Dweck","nam":2006,"sl":6},
    {"tl":"TL","ten":"The Interpretation of Dreams","tacGia":"Sigmund Freud","nam":1900,"sl":6},
    {"tl":"NN","ten":"English Grammar in Use","tacGia":"Raymond Murphy","nam":1985,"sl":6},
    {"tl":"NN","ten":"Essential Grammar in Use","tacGia":"Raymond Murphy","nam":1990,"sl":6},
    {"tl":"NN","ten":"Advanced Grammar in Use","tacGia":"Martin Hewings","nam":1999,"sl":6},
    {"tl":"NN","ten":"English Vocabulary in Use: Elementary","tacGia":"Michael McCarthy, Felicity O’Dell","nam":1999,"sl":6},
    {"tl":"NN","ten":"English Vocabulary in Use: Upper-Intermediate","tacGia":"Michael McCarthy, Felicity O’Dell","nam":1994,"sl":6},
    {"tl":"NN","ten":"English Collocations in Use: Intermediate","tacGia":"Michael McCarthy, Felicity O’Dell","nam":2005,"sl":6},
    {"tl":"PL","ten":"The Spirit of the Laws","tacGia":"Montesquieu","nam":1748,"sl":6},
    {"tl":"PL","ten":"On Liberty","tacGia":"John Stuart Mill","nam":1859,"sl":6},
    {"tl":"PL","ten":"The Social Contract","tacGia":"Jean-Jacques Rousseau","nam":1762,"sl":6},
    {"tl":"PL","ten":"The Federalist Papers","tacGia":"Alexander Hamilton, James Madison, John Jay","nam":1788,"sl":6},
    {"tl":"PL","ten":"The Republic","tacGia":"Plato","nam":0,"sl":6},
    {"tl":"PL","ten":"The Rights of Man","tacGia":"Thomas Paine","nam":1791,"sl":6},
    {"tl":"YS","ten":"Being Mortal","tacGia":"Atul Gawande","nam":2014,"sl":6},
    {"tl":"YS","ten":"The Emperor of All Maladies","tacGia":"Siddhartha Mukherjee","nam":2010,"sl":6},
    {"tl":"YS","ten":"The Body Keeps the Score","tacGia":"Bessel van der Kolk","nam":2014,"sl":6},
    {"tl":"YS","ten":"The Man Who Mistook His Wife for a Hat","tacGia":"Oliver Sacks","nam":1985,"sl":6},
    {"tl":"YS","ten":"The Checklist Manifesto","tacGia":"Atul Gawande","nam":2009,"sl":6},
    {"tl":"YS","ten":"The Immortal Life of Henrietta Lacks","tacGia":"Rebecca Skloot","nam":2010,"sl":6},
    {"tl":"TT","ten":"Open: An Autobiography","tacGia":"Andre Agassi","nam":2009,"sl":6},
    {"tl":"TT","ten":"Born to Run","tacGia":"Christopher McDougall","nam":2009,"sl":6},
    {"tl":"TT","ten":"The Inner Game of Tennis","tacGia":"W. Timothy Gallwey","nam":1974,"sl":6},
    {"tl":"TT","ten":"What I Talk About When I Talk About Running","tacGia":"Haruki Murakami","nam":2007,"sl":6},
    {"tl":"TT","ten":"The Boys in the Boat","tacGia":"Daniel James Brown","nam":2013,"sl":6},
    {"tl":"TT","ten":"Moneyball","tacGia":"Michael Lewis","nam":2003,"sl":6},
    {"tl":"TH","ten":"Nicomachean Ethics","tacGia":"Aristotle","nam":0,"sl":6},
    {"tl":"TH","ten":"Meditations","tacGia":"Marcus Aurelius","nam":0,"sl":6},
    {"tl":"TH","ten":"The Problems of Philosophy","tacGia":"Bertrand Russell","nam":1912,"sl":6},
    {"tl":"TH","ten":"The Analects","tacGia":"Confucius và môn đệ","nam":0,"sl":6},
    {"tl":"TH","ten":"The Bhagavad Gita","tacGia":"Khuyết danh","nam":0,"sl":6},
    {"tl":"TH","ten":"Fear and Trembling","tacGia":"Søren Kierkegaard","nam":1843,"sl":6}].map((s, i) => ({ ...s, ma: 'S' + String(i + 1).padStart(3, '0') }));
  // Tên tiếng Việt của cùng tác phẩm. Năm trong dữ liệu gốc là năm tác phẩm, có thể khác năm bản dịch.
  const TEN_SACH_TIENG_VIET = {"Pride and Prejudice":"Kiêu hãnh và định kiến","Oliver Twist":"Oliver Twist","Jane Eyre":"Jane Eyre","The Great Gatsby":"Gatsby vĩ đại","Les Misérables":"Những người khốn khổ","Don Quixote":"Don Quixote – Nhà quý tộc tài ba xứ Mancha","Atomic Habits":"Atomic Habits – Thay đổi tí hon, hiệu quả bất ngờ","The 7 Habits of Highly Effective People":"7 thói quen hiệu quả","Deep Work":"Làm ra làm, chơi ra chơi","The Power of Habit":"Sức mạnh của thói quen","The 5 AM Club":"Câu lạc bộ 5 giờ sáng","A Brief History of Time":"Lược sử thời gian","Cosmos":"Vũ trụ","The Selfish Gene":"Gen vị kỷ","The Origin of Species":"Nguồn gốc muôn loài","A Short History of Nearly Everything":"Lược sử vạn vật","The Gene: An Intimate History":"Gen: Lịch sử và tương lai của nhân loại","Sapiens: A Brief History of Humankind":"Sapiens – Lược sử loài người","Guns, Germs, and Steel":"Súng, vi trùng và thép","The Silk Roads":"Con đường tơ lụa","A History of the World in 100 Objects":"Lịch sử thế giới qua 100 hiện vật","The Wealth of Nations":"Của cải của các quốc gia","The Lean Startup":"Khởi nghiệp tinh gọn","Good to Great":"Từ tốt đến vĩ đại","The $100 Startup":"Khởi nghiệp với 100 đô la","The Intelligent Investor":"Nhà đầu tư thông minh","The Little Prince":"Hoàng tử bé","Charlotte’s Web":"Charlotte và Wilbur","Matilda":"Matilda","Alice’s Adventures in Wonderland":"Alice ở xứ sở diệu kỳ","The Secret Garden":"Khu vườn bí mật","The Jungle Book":"Cậu bé rừng xanh","Thinking, Fast and Slow":"Tư duy nhanh và chậm","Man’s Search for Meaning":"Đi tìm lẽ sống","Flow: The Psychology of Optimal Experience":"Dòng chảy","Mindset: The New Psychology of Success":"Tâm lý học thành công","The Interpretation of Dreams":"Giải mã giấc mơ","The Spirit of the Laws":"Tinh thần pháp luật","On Liberty":"Bàn về tự do","The Social Contract":"Bàn về khế ước xã hội","The Federalist Papers":"Luận cương Liên bang","The Republic":"Cộng hòa","The Rights of Man":"Quyền con người","Being Mortal":"Ai rồi cũng chết","The Emperor of All Maladies":"Hoàng đế của bách bệnh","The Body Keeps the Score":"Sang chấn tâm lý – Hiểu để chữa lành","The Man Who Mistook His Wife for a Hat":"Người đàn ông nhầm vợ với một chiếc mũ","The Checklist Manifesto":"Danh mục kiểm tra","The Immortal Life of Henrietta Lacks":"Cuộc đời bất tử của Henrietta Lacks","Open: An Autobiography":"Open – Trải lòng","Born to Run":"Sinh ra để chạy","What I Talk About When I Talk About Running":"Tôi nói gì khi nói về chạy bộ","Moneyball":"Bóng chày tài năng","Meditations":"Suy tưởng","The Analects":"Luận ngữ","Fear and Trembling":"Sợ hãi và run rẩy"};
  const SACH_VIET_BO_SUNG = [
  {
    "tl": "VH",
    "ten": "Số đỏ",
    "tacGia": "Vũ Trọng Phụng",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Tắt đèn",
    "tacGia": "Ngô Tất Tố",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Những ngày thơ ấu",
    "tacGia": "Nguyên Hồng",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Truyện Kiều",
    "tacGia": "Nguyễn Du",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Chí Phèo",
    "tacGia": "Nam Cao",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Vợ nhặt",
    "tacGia": "Kim Lân",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Lão Hạc",
    "tacGia": "Nam Cao",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Đời thừa",
    "tacGia": "Nam Cao",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Dế Mèn phiêu lưu ký",
    "tacGia": "Tô Hoài",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Quê nội",
    "tacGia": "Võ Quảng",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Tuổi thơ dữ dội",
    "tacGia": "Phùng Quán",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Chiếc lược ngà",
    "tacGia": "Nguyễn Quang Sáng",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Bến quê",
    "tacGia": "Nguyễn Minh Châu",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Mùa lá rụng trong vườn",
    "tacGia": "Ma Văn Kháng",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Thương nhớ mười hai",
    "tacGia": "Vũ Bằng",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Bỉ vỏ",
    "tacGia": "Nguyên Hồng",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Tôi thấy hoa vàng trên cỏ xanh",
    "tacGia": "Nguyễn Nhật Ánh",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "VH",
    "ten": "Mắt biếc",
    "tacGia": "Nguyễn Nhật Ánh",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "LS",
    "ten": "Đại Việt sử ký toàn thư",
    "tacGia": "Ngô Sĩ Liên và các sử thần",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "LS",
    "ten": "Việt Nam sử lược",
    "tacGia": "Trần Trọng Kim",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "LS",
    "ten": "Lịch sử Việt Nam bằng tranh",
    "tacGia": "Trần Bạch Đằng (chủ biên)",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "LS",
    "ten": "Bên thắng cuộc",
    "tacGia": "Huy Đức",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "LS",
    "ten": "Xứ Đàng Trong năm 1621",
    "tacGia": "Cristoforo Borri",
    "nam": 0,
    "sl": 6
  },
  {
    "tl": "LS",
    "ten": "Phủ biên tạp lục",
    "tacGia": "Lê Quý Đôn",
    "nam": 0,
    "sl": 6
  }
];
  const DANH_MUC_VI = [
    ...DANH_MUC_SACH.map(b => ({ ...b, ten: TEN_SACH_TIENG_VIET[b.ten] || b.ten })),
    ...SACH_VIET_BO_SUNG.map((b, i) => ({ ...b, ma: 'S' + String(DANH_MUC_SACH.length + i + 1).padStart(3, '0') }))
  ];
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
    sach: DANH_MUC_VI.map(b => ({ ...b })),
    docGia: [
      { ma: 'DG01', ten: 'Nguyen Van A', sdt: '0912345678', ngay: '2026-01-15' },
      { ma: 'DG02', ten: 'Phan Dinh B', sdt: '0987654321', ngay: '2026-02-20' }
    ],
    phieuMuon: [
      { ma: 'PM001', dg: 'DG01', nv: 'NV01', sach: 'S001', ngayMuon: '2026-06-01', han: '2026-06-15', ngayTra: null, tt: 'Đang mượn', ghiChu: '' },
      { ma: 'PM002', dg: 'DG02', nv: 'NV02', sach: 'S002', ngayMuon: '2026-06-05', han: '2026-06-20', ngayTra: null, tt: 'Đang mượn', ghiChu: '' }
    ]
  });

  /** Tạo dữ liệu mẫu cho khu quản lý. */
  const seed = () => {
    const d = seedCoBan();
    d.danhMucMauV2 = true; // Cập nhật d.danhMucMauV2 bằng giá trị bên phải.
    d.danhMucTiengVietV3 = true; // Cập nhật d.danhMucTiengVietV3 bằng giá trị bên phải.
    d.nhanVien.forEach(n => { n.mk = Hash.pw(n.tk, n.mk); }); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
    return d; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
  };

  /** Bổ sung các bảng/trường còn thiếu cho dữ liệu cũ đã lưu trong trình duyệt (không mất dữ liệu cũ) */
  function migrate(d) {
    const s = seed();
    let doi = false;
    // Bổ sung một lần cho dữ liệu trình duyệt cũ, giữ nguyên các mã và phiếu hiện có.
    if (!d.danhMucMauV2) {
      const used = new Set(d.sach.map(b => b.ma));
      const titles = new Set(d.sach.map(b => String(b.ten).trim().toLocaleLowerCase('vi')));
      let n = 0;
      DANH_MUC_SACH.forEach(b => {
        const title = b.ten.trim().toLocaleLowerCase('vi');
        if (titles.has(title) || !d.theLoai.some(t => t.ma === b.tl)) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
        let ma;
        do { ma = 'S' + String(++n).padStart(3, '0'); } while (used.has(ma));
        used.add(ma); // Gọi used.add với các đối số ở đây.
        titles.add(title); // Gọi titles.add với các đối số ở đây.
        d.sach.push({ ...b, ma, moTa: '' }); // Gọi d.sach.push với các đối số ở đây.
      }); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
      d.danhMucMauV2 = true; // Cập nhật d.danhMucMauV2 bằng giá trị bên phải.
      doi = true; // Cập nhật doi bằng giá trị bên phải.
    }
    if (!d.danhMucTiengVietV3) {
      // Đổi tên cùng tác phẩm khi tiêu đề và tác giả khớp dữ liệu mẫu cũ.
      d.sach.forEach(b => {
        const goc = DANH_MUC_SACH.find(x => x.ten === b.ten && x.tacGia === b.tacGia);
        if (goc && TEN_SACH_TIENG_VIET[goc.ten]) b.ten = TEN_SACH_TIENG_VIET[goc.ten];
      }); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
      const used = new Set(d.sach.map(b => b.ma));
      const titles = new Set(d.sach.map(b => b.ten.trim().toLocaleLowerCase('vi')));
      let n = 0;
      SACH_VIET_BO_SUNG.forEach(b => {
        const title = b.ten.toLocaleLowerCase('vi');
        if (titles.has(title) || !d.theLoai.some(t => t.ma === b.tl)) return; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
        let ma;
        do { ma = 'S' + String(++n).padStart(3, '0'); } while (used.has(ma));
        used.add(ma); // Gọi used.add với các đối số ở đây.
        titles.add(title); // Gọi titles.add với các đối số ở đây.
        d.sach.push({ ...b, ma, moTa: '' }); // Gọi d.sach.push với các đối số ở đây.
      }); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
      d.danhMucTiengVietV3 = true; // Cập nhật d.danhMucTiengVietV3 bằng giá trị bên phải.
      doi = true; // Cập nhật doi bằng giá trị bên phải.
    }
    // Mật khẩu thủ thư của dữ liệu cũ đang là chữ thường -> băm 1 lần (bản đã băm có 64 ký tự hex nên bỏ qua)
    d.nhanVien.forEach((n) => {
      if (!/^[0-9a-f]{64}$/.test(String(n.mk))) { n.mk = Hash.pw(n.tk, n.mk); doi = true; }
    }); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
    if (doi) persist(d);
    return d; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
  } // Bổ sung dữ liệu cho cấu trúc hiện tại.

  let lastRaw = null; // nội dung localStorage lần cuối mình đọc/ghi, để phát hiện thay đổi từ tab khác
  let data = load();

  function load() {
    try {
      const raw = storage.read();
      lastRaw = raw; // Cập nhật lastRaw bằng giá trị bên phải.
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.sach && d.docGia && d.theLoai && d.nhanVien && d.phieuMuon) return migrate(d); // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      }
    } catch (e) { /* localStorage bị chặn hoặc dữ liệu hỏng -> dùng dữ liệu mẫu */ }
    const s = seed();
    persist(s); // Gọi persist với các đối số ở đây.
    return s; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
  } // Nạp dữ liệu đã lưu hoặc tạo dữ liệu mẫu.

  function persist(d) {
    try {
      const s = JSON.stringify(d);
      storage.write(s); // Gọi storage.write với các đối số ở đây.
      lastRaw = s; // Cập nhật lastRaw bằng giá trị bên phải.
    } catch (e) { /* bỏ qua */ }
  } // Ghi dữ liệu vào bộ lưu trình duyệt.

  class Database {
    constructor() { this.onSync = null; } // Gán dữ liệu ban đầu cho đối tượng.
    get data() { return data; } // Xử lý phần data.
    /** Lưu dữ liệu hiện tại qua Storage. */
    save() { persist(data); } // Lưu dữ liệu trong bộ nhớ.
    /** Khởi tạo lại dữ liệu mẫu và lưu thay thế kho hiện tại. */
    reset() { data = seed(); persist(data); } // Xử lý phần reset.
    /** Nhận tên bảng và mã, trả bản ghi tương ứng hoặc null. */
    find(bang, ma) { return data[bang].find(x => x.ma === ma) || null; } // Tìm bản ghi theo mã.
    tenTheLoai(ma) { const t = this.find('theLoai', ma); return t ? t.ten : ma; } // Xử lý phần tenTheLoai.
    sachCoPhieu(ma) { return data.phieuMuon.some(p => p.sach === ma); } // Xử lý phần sachCoPhieu.
    docGiaCoPhieu(ma) { return data.phieuMuon.some(p => p.dg === ma); } // Xử lý phần docGiaCoPhieu.
    theLoaiCoSach(ma) { return data.sach.some(s => s.tl === ma); } // Xử lý phần theLoaiCoSach.
    /** Nhận tên bảng, tiền tố và độ rộng, trả mã kế tiếp sau số lớn nhất. */
    nextCode(bang, prefix, width) {
      let max = 0;
      data[bang].forEach(x => {
        const n = String(x.ma).slice(prefix.length);
        if (String(x.ma).startsWith(prefix) && n !== '' && Number.isInteger(Number(n))) max = Math.max(max, Number(n));
      }); // Duyệt các phần tử và chạy hàm được truyền cho từng phần tử.
      return prefix + String(max + 1).padStart(width, '0'); // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
    } // Tính mã tiếp theo.
    /** Nhận mã sách và số thay đổi, từ chối nếu không tìm thấy hoặc tồn kho sẽ âm. */
    capNhatSoLuong(maSach, delta) {
      const s = this.find('sach', maSach);
      if (!s || s.sl + delta < 0) return false; // Nếu điều kiện đúng, thực hiện nhánh được ghi ở dòng này.
      s.sl += delta; return true; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
    } // Thay đổi số lượng nếu tồn hợp lệ.
  } // Khai báo lớp Database.
  const api = new Database();

  /**
   * ĐỒNG BỘ GIỮA CÁC TAB: thủ thư và người đọc cùng dùng một kho dữ liệu nhưng mỗi tab giữ bản sao trong bộ nhớ.
   * Khi tab khác lưu thay đổi (thêm/sửa/xóa sách...), tab này nạp lại bản mới nhất và báo cho giao diện vẽ lại.
   * Nhờ đó sách thủ thư vừa thêm hiện ngay ở khu đọc sách, và tab cũ không ghi đè mất dữ liệu mới.
   * Có 4 đường kích hoạt: sự kiện storage (tức thì), khi quay lại tab (focus), khi tab hiện lên,
   * và ngay trước khi người dùng bấm/gõ (lớp chống ghi đè cuối cùng).
   */
  function dongBo(doTre) {
    let raw = null;
    try { raw = storage.read(); } catch (e) { return; }
    if (!raw || raw === lastRaw) return; // không có gì mới
    data = load(); // nạp NGAY để mọi thao tác tiếp theo dùng dữ liệu mới nhất (không ghi đè mất dữ liệu của tab khác)
    const baoGiaoDien = () => { if (typeof api.onSync === 'function') api.onSync(); };
    // doTre (ms): dùng khi phát hiện lúc người dùng đang bấm/gõ, để thao tác xong rồi mới vẽ lại màn hình
    if (typeof doTre === 'number' && doTre > 0) setTimeout(baoGiaoDien, doTre); else baoGiaoDien();
  } // Nạp thay đổi từ tab khác và báo giao diện.
  window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) dongBo(); }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  window.addEventListener('focus', () => dongBo()); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) dongBo(); }); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  // Lớp bảo vệ cuối: ngay trước khi người dùng bấm/gõ trong tab này, chắc chắn đang dùng dữ liệu mới nhất
  document.addEventListener('pointerdown', () => dongBo(600), true); // Gắn hàm xử lý với sự kiện DOM được chỉ định.
  document.addEventListener('keydown', () => dongBo(600), true); // Gắn hàm xử lý với sự kiện DOM được chỉ định.

  return api; // Trả kết quả cho nơi gọi và kết thúc lần chạy hàm.
})(); // Xuất đối tượng DB để các module truy cập kho dữ liệu.
