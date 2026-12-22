'use strict';
/**
 * Dịch vụ thư viện số: thích / theo dõi, lượt đọc, tiến độ đọc, thống kê sách đọc nhiều.
 * Dùng chung cho trang người đọc (index.html) và trang thủ thư (quanly.html).
 */
const Lib = (() => {
  const DAY = 86400000;
  const GIAN_CACH = 30 * 60 * 1000; // cùng người + cùng sách trong 30 phút chỉ tính 1 lượt đọc
  const D = () => DB.data;
  const rec = (nd, sach) => D().thuVien.find((r) => r.nd === nd && r.sach === sach) || null;
  const layDong = (ma) => DB.find('sach', ma);

  /** Sách có nội dung đọc online không? */
  const coBanDienTu = (s) => !!s && Array.isArray(s.chuong) && s.chuong.length > 0;

  function trangThai(nd, sach) {
    const r = rec(nd, sach);
    return { thich: !!(r && r.thich), theoDoi: !!(r && r.theoDoi) };
  }

  /** Bật/tắt "thich" hoặc "theoDoi". Trả về trạng thái mới (true = đang bật). */
  function bat(nd, sach, truong) {
    let r = rec(nd, sach);
    if (!r) {
      r = { nd, sach, thich: false, theoDoi: false, ngay: Date.now() };
      D().thuVien.push(r);
    }
    r[truong] = !r[truong];
    const moi = r[truong];
    if (!r.thich && !r.theoDoi) D().thuVien = D().thuVien.filter((x) => x !== r); // bỏ bản ghi rỗng
    DB.save();
    return moi;
  }

  const demThich = (sach) => D().thuVien.filter((r) => r.sach === sach && r.thich).length;
  const demTheoDoi = (sach) => D().thuVien.filter((r) => r.sach === sach && r.theoDoi).length;
  const demLuotDoc = (sach, tuTs = 0) => D().luotDoc.filter((l) => l.sach === sach && l.ts >= tuTs).length;
  const demNguoiDoc = (sach, tuTs = 0) =>
    new Set(D().luotDoc.filter((l) => l.sach === sach && l.ts >= tuTs).map((l) => l.nd)).size;

  const tienDo = (nd, sach) => D().tienDo.find((t) => t.nd === nd && t.sach === sach) || null;

  /** Ghi nhận 1 lượt đọc (chống đếm lặp) và lưu chương đang đọc */
  function ghiLuotDoc(nd, sach, chuong) {
    const now = Date.now();
    const gan = [...D().luotDoc].reverse().find((l) => l.nd === nd && l.sach === sach);
    if (!gan || now - gan.ts > GIAN_CACH) D().luotDoc.push({ nd, sach, ts: now });
    const t = tienDo(nd, sach);
    if (t) { t.chuong = chuong; t.ts = now; }
    else D().tienDo.push({ nd, sach, chuong, ts: now });
    DB.save();
  }

  /** Sách đang đọc dở của một người, mới nhất trước */
  function dangDoc(nd) {
    return D().tienDo.filter((t) => t.nd === nd)
      .sort((a, b) => b.ts - a.ts)
      .map((t) => ({ sach: layDong(t.sach), chuong: t.chuong, ts: t.ts }))
      .filter((x) => coBanDienTu(x.sach));
  }

  /** Toàn bộ thư viện cá nhân của một người */
  function thuVienCuaToi(nd) {
    const lay = (truong) => D().thuVien.filter((r) => r.nd === nd && r[truong])
      .sort((a, b) => b.ngay - a.ngay).map((r) => {
        const s = layDong(r.sach);
        return s ? { ...s, _ts: r.ngay } : null; // _ts: thời điểm thêm, để sắp xếp "mới nhất"
      }).filter(Boolean);
    return { dangDoc: dangDoc(nd), thich: lay('thich'), theoDoi: lay('theoDoi') };
  }

  /** Top sách được đọc nhiều nhất. ngay = số ngày gần đây (0 = mọi thời gian) */
  function topDoc(ngay = 0, gioiHan = 10) {
    const tu = ngay ? Date.now() - ngay * DAY : 0;
    const vi = new Intl.Collator('vi');
    return D().sach
      .map((s) => ({
        sach: s,
        luot: demLuotDoc(s.ma, tu),
        nguoi: demNguoiDoc(s.ma, tu),
        thich: demThich(s.ma),
        theoDoi: demTheoDoi(s.ma)
      }))
      .filter((x) => x.luot > 0)
      .sort((a, b) => b.luot - a.luot || b.thich - a.thich || vi.compare(a.sach.ten, b.sach.ten))
      .slice(0, gioiHan);
  }

  /** Khi thủ thư xóa sách: dọn luôn dữ liệu đọc online liên quan */
  function xoaDuLieuSach(ma) {
    const d = D();
    d.thuVien = d.thuVien.filter((r) => r.sach !== ma);
    d.luotDoc = d.luotDoc.filter((l) => l.sach !== ma);
    d.tienDo = d.tienDo.filter((t) => t.sach !== ma);
  }

  const tongNguoiDoc = () => D().nguoiDoc.length;
  const tongLuotDoc = () => D().luotDoc.length;

  return {
    coBanDienTu, trangThai, bat, demThich, demTheoDoi, demLuotDoc, demNguoiDoc,
    tienDo, ghiLuotDoc, dangDoc, thuVienCuaToi, topDoc, xoaDuLieuSach, tongNguoiDoc, tongLuotDoc
  };
})();
