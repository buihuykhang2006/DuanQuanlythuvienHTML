'use strict';
/**
 * KHU ĐỌC SÁCH (người đọc). Các màn hình hiển thị trong #pMain.
 * Việc định tuyến, thanh menu và đăng nhập do app.js đảm nhiệm.
 *
 *   #/                      Trang chủ
 *   #/tim?q=...&tl=...      Tìm kiếm
 *   #/sach/S001             Chi tiết sách
 *   #/doc/S001/0            Đọc sách (chương 0, 1, 2...)
 *   #/thuvien/dangdoc|thich|theodoi   Thư viện cá nhân
 *   #/gioithieu             Giới thiệu
 *
 * Thủ thư đăng nhập cũng xem được sách (chế độ xem thử): không thích/theo dõi, không tính lượt đọc.
 */
const Portal = (() => {
  const viCmp = new Intl.Collator('vi', { numeric: true });
  const main = () => $('#pMain');

  /* ---------------- Sắp xếp sách ---------------- */

  const BOOK_COLS = {
    ten: { label: 'Tên sách', type: 'text', get: (s) => s.ten },
    tacGia: { label: 'Tác giả', type: 'text', get: (s) => s.tacGia },
    nam: { label: 'Năm xuất bản', type: 'num', dir: 'desc', get: (s) => s.nam || null },
    luot: { label: 'Lượt đọc', type: 'num', dir: 'desc', get: (s) => Lib.demLuotDoc(s.ma) },
    thich: { label: 'Lượt thích', type: 'num', dir: 'desc', get: (s) => Lib.demThich(s.ma) }
  };
  const search = { q: '', tl: '', online: false, st: { key: 'ten', dir: 'asc' } };
  const libSt = { key: 'gan', dir: 'desc' };
  const LIB_COLS = { gan: { label: 'Mới thêm gần đây', type: 'date', dir: 'desc', get: (s) => s._ts }, ...BOOK_COLS };

  /* ---------------- Thành phần giao diện nhỏ ---------------- */

  const hue = (ma) => { let h = 0; for (const c of String(ma)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const initials = (t) => String(t).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const cover = (s, cls = '') =>
    `<div class="cover ${cls}" style="--h:${hue(s.ma)}"><b>${esc(initials(s.ten))}</b><span>${esc(s.ten)}</span></div>`;

  function card(s, extra = '') {
    return `<article class="b-card">
      <a href="#/sach/${esc(s.ma)}" class="b-link">${cover(s)}
        <h3>${esc(s.ten)}</h3><p class="b-author">${esc(s.tacGia || 'Chưa rõ tác giả')}</p></a>
      <div class="b-meta">
        <span title="Lượt đọc">👁 ${Lib.demLuotDoc(s.ma)}</span>
        <span title="Lượt thích">♥ ${Lib.demThich(s.ma)}</span>
        ${Lib.coBanDienTu(s) ? '<span class="tag ok">Đọc online</span>' : '<span class="tag">Mượn tại quầy</span>'}
      </div>${extra}</article>`;
  }

  const grid = (list, extraFn) => list.length
    ? `<div class="b-grid">${list.map((s) => card(s, extraFn ? extraFn(s) : '')).join('')}</div>` : '';
  const empty = (msg) => `<div class="empty-box">${esc(msg)}</div>`;
  const section = (title, body, more = '') =>
    `<section class="p-section"><div class="p-sec-head"><h2>${esc(title)}</h2>${more}</div>${body}</section>`;
  const notFound = () => {
    main().innerHTML = `<div class="wrap">${empty('Không tìm thấy nội dung bạn yêu cầu.')}<p class="center"><a class="btn" href="#/">← Về trang chủ</a></p></div>`;
  };
  const paras = (text) => String(text || '').split(/\n\s*\n/).filter((p) => p.trim())
    .map((p) => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');

  /* ---------------- Trang chủ ---------------- */

  function viewHome() {
    const u = Auth.nguoiDoc();
    const top = Lib.topDoc(0, 8).map((x) => x.sach);
    const phoBien = top.length ? top : DB.data.sach.slice(0, 8);
    const theLoaiCoSach = DB.data.theLoai.filter((t) => DB.data.sach.some((s) => s.tl === t.ma));
    let html = `<section class="hero">
        <h1>Đọc sách online – Mượn sách tại thư viện</h1>
        <p>Tìm một cuốn sách, đọc ngay trên trình duyệt hoặc đến quầy để mượn bản giấy.</p>
        <form id="heroSearch" class="hero-search">
          <input id="heroQ" type="search" placeholder="Nhập tên sách, tác giả hoặc thể loại...">
          <button class="btn primary" type="submit">Tìm kiếm</button>
        </form>
      </section><div class="wrap">`;

    if (u) {
      const dd = Lib.dangDoc(u.ma).slice(0, 6);
      if (dd.length) {
        html += section('Tiếp tục đọc', grid(dd.map((x) => x.sach), (s) => {
          const td = Lib.tienDo(u.ma, s.ma);
          return `<a class="btn primary small block" href="#/doc/${esc(s.ma)}/${td ? td.chuong : 0}">Tiếp tục đọc</a>`;
        }), '<a href="#/thuvien/dangdoc">Xem tất cả</a>');
      }
    }
    const moi = DB.data.sach.filter((s) => s.ngayThem).sort((a, b) => b.ngayThem - a.ngayThem).slice(0, 6);
    if (moi.length) html += section('Mới thêm vào thư viện', grid(moi), '<a href="#/tim">Xem tất cả</a>');
    html += section(top.length ? 'Được đọc nhiều nhất' : 'Sách trong thư viện', grid(phoBien), '<a href="#/tim">Xem tất cả</a>');
    html += section('Thể loại',
      `<div class="chips">${theLoaiCoSach.map((t) => `<a class="chip" href="#/tim?tl=${encodeURIComponent(t.ma)}">${esc(t.ten)}</a>`).join('')}</div>`);
    html += section('Tất cả sách', grid([...DB.data.sach].sort((a, b) => viCmp.compare(a.ten, b.ten))));
    main().innerHTML = html + '</div>';

    $('#heroSearch').addEventListener('submit', (e) => {
      e.preventDefault();
      location.hash = '#/tim?q=' + encodeURIComponent($('#heroQ').value.trim());
    });
  }

  /* ---------------- Tìm kiếm ---------------- */

  function ketQuaTim() {
    const kw = Util.fold(search.q.trim());
    const ds = DB.data.sach.filter((s) => {
      if (search.tl && s.tl !== search.tl) return false;
      if (search.online && !Lib.coBanDienTu(s)) return false;
      if (!kw) return true;
      return [s.ten, s.tacGia, DB.tenTheLoai(s.tl)].some((x) => Util.fold(x).includes(kw));
    });
    return SortUI.sort(ds, search.st, BOOK_COLS);
  }

  function hienKetQua() {
    const ds = ketQuaTim();
    $('#sCount').textContent = ds.length ? `Tìm thấy ${ds.length} cuốn sách` : '';
    $('#sKetQua').innerHTML = ds.length ? grid(ds) : empty('Không tìm thấy sách phù hợp. Hãy thử từ khóa khác.');
  }

  function viewSearch(params, giu) {
    if (!giu) { // giu = true khi vẽ lại do đồng bộ: giữ nguyên từ khóa, bộ lọc và cách sắp xếp đang chọn
      search.q = params.get('q') || '';
      search.tl = params.get('tl') || '';
      search.online = false;
      search.st.key = 'ten'; search.st.dir = 'asc';
    }
    const tlOpts = '<option value="">Tất cả thể loại</option>' + DB.data.theLoai
      .map((t) => `<option value="${esc(t.ma)}"${t.ma === search.tl ? ' selected' : ''}>${esc(t.ten)}</option>`).join('');
    main().innerHTML = `<div class="wrap">
      <h1 class="p-title">Tìm kiếm sách</h1>
      <div class="card s-bar">
        <input id="sq" type="search" placeholder="Nhập tên sách, tác giả hoặc thể loại..." value="${esc(search.q)}">
        <select id="stl" title="Thể loại">${tlOpts}</select>
        <label class="check"><input type="checkbox" id="sonline"${search.online ? ' checked' : ''}> Chỉ sách đọc online</label>
        <div id="sSortHost"></div>
      </div>
      <p class="muted" id="sCount"></p><div id="sKetQua"></div></div>`;
    $('#sq').addEventListener('input', (e) => { search.q = e.target.value; hienKetQua(); });
    $('#stl').addEventListener('change', (e) => { search.tl = e.target.value; hienKetQua(); });
    $('#sonline').addEventListener('change', (e) => { search.online = e.target.checked; hienKetQua(); });
    SortUI.mount({ host: $('#sSortHost'), cols: BOOK_COLS, state: search.st, onChange: hienKetQua });
    hienKetQua();
    const o = $('#sq');
    o.focus();
    try { o.setSelectionRange(o.value.length, o.value.length); } catch (e) { /* bỏ qua */ }
  }

  /* ---------------- Chi tiết sách ---------------- */

  function viewDetail(ma) {
    const s = DB.find('sach', ma);
    if (!s) return notFound();
    const staff = Auth.nhanVien();
    const u = Auth.nguoiDoc();
    const st = u ? Lib.trangThai(u.ma, ma) : { thich: false, theoDoi: false };
    const td = u ? Lib.tienDo(u.ma, ma) : null;
    const online = Lib.coBanDienTu(s);
    const chuongHienTai = td ? Math.min(td.chuong, s.chuong.length - 1) : 0;
    const nutDoc = online
      ? `<a class="btn primary" href="#/doc/${esc(ma)}/${td ? chuongHienTai : 0}">📖 ${td ? 'Tiếp tục đọc (Chương ' + (chuongHienTai + 1) + ')' : (staff ? 'Đọc thử' : 'Đọc ngay')}</a>`
      : '<button class="btn" disabled>Chưa có bản đọc online</button>';
    const kho = s.sl > 0
      ? `<span class="tag ok">Còn ${s.sl} quyển</span> Bạn có thể đến quầy thủ thư để mượn bản giấy.`
      : '<span class="tag bad">Hết bản giấy</span> Hãy theo dõi sách để xem lại sau.';
    const nutLuu = staff ? '' : `
            <button class="btn ${st.thich ? 'on-like' : ''}" data-act="thich" data-ma="${esc(ma)}">${st.thich ? '♥ Đã thích' : '♡ Thích'}</button>
            <button class="btn ${st.theoDoi ? 'on-follow' : ''}" data-act="theodoi" data-ma="${esc(ma)}">${st.theoDoi ? '✓ Đang theo dõi' : '＋ Theo dõi'}</button>`;

    main().innerHTML = `<div class="wrap detail">
      <p>${staff
    ? '<a class="back" href="#/quanly/sach">← Quay lại quản lý sách</a>'
    : '<a class="back" href="#/tim">← Tìm kiếm</a>'}</p>
      ${staff ? '<div class="notice">Bạn đang xem với tư cách thủ thư (chế độ xem thử): lượt xem của bạn không được tính vào thống kê.</div>' : ''}
      <div class="d-layout">
        <div>${cover(s, 'big')}</div>
        <div class="d-info">
          <h1>${esc(s.ten)}</h1>
          <p class="d-author">${esc(s.tacGia || 'Chưa rõ tác giả')}${s.nam ? ' · ' + s.nam : ''}</p>
          <p><a class="chip" href="#/tim?tl=${encodeURIComponent(s.tl)}">${esc(DB.tenTheLoai(s.tl))}</a></p>
          <div class="d-stats">
            <div><b>${Lib.demLuotDoc(ma)}</b><small>lượt đọc</small></div>
            <div><b>${Lib.demNguoiDoc(ma)}</b><small>người đọc</small></div>
            <div><b>${Lib.demThich(ma)}</b><small>lượt thích</small></div>
            <div><b>${Lib.demTheoDoi(ma)}</b><small>theo dõi</small></div>
          </div>
          <div class="actions">${nutDoc}${nutLuu}</div>
          ${u || staff ? '' : '<p class="muted small-note">Đăng nhập để đọc sách, thích và theo dõi.</p>'}
          <h3>Giới thiệu</h3>
          <p>${esc(s.moTa || 'Chưa có mô tả cho cuốn sách này.')}</p>
          <h3>Tại thư viện</h3>
          <p>${kho}</p>
          ${online ? `<h3>Mục lục (${s.chuong.length} chương)</h3>
            <ol class="toc">${s.chuong.map((c, i) => `<li><a href="#/doc/${esc(ma)}/${i}">${esc(c.tieuDe)}</a></li>`).join('')}</ol>` : ''}
        </div>
      </div></div>`;
  }

  /* ---------------- Trình đọc ---------------- */

  const PREF_KEY = 'qltv_reader_pref';
  const loadPref = () => {
    try { const p = JSON.parse(localStorage.getItem(PREF_KEY)); if (p && p.size && p.theme) return p; } catch (e) { /* bỏ qua */ }
    return { size: 18, theme: 'sang' };
  };
  const savePref = (p) => { try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (e) { /* bỏ qua */ } };

  function viewReader(ma, idx) {
    const s = DB.find('sach', ma);
    if (!s) return notFound();
    const u = Auth.nguoiDoc();
    const staff = Auth.nhanVien();
    if (!u && !staff) return App.canLogin('Bạn cần đăng nhập để đọc sách online.', s.ten);
    if (!Lib.coBanDienTu(s)) {
      main().innerHTML = `<div class="wrap">${empty('Cuốn sách này chưa có bản đọc online.')}
        <p class="center"><a class="btn" href="#/sach/${esc(ma)}">← Về trang sách</a></p></div>`;
      return;
    }
    const n = s.chuong.length;
    idx = Math.min(Math.max(idx, 0), n - 1);
    const c = s.chuong[idx];
    if (u) Lib.ghiLuotDoc(u.ma, ma, idx); // thủ thư xem thử thì không tính lượt đọc
    const pref = loadPref();
    document.title = c.tieuDe + ' – ' + s.ten;

    main().innerHTML = `<div class="reader theme-${esc(pref.theme)}" id="readerBox">
      <div class="r-bar">
        <a class="btn ghost" href="#/sach/${esc(ma)}">← ${esc(s.ten)}</a>
        <select id="rChuong" title="Chọn chương">
          ${s.chuong.map((x, i) => `<option value="${i}"${i === idx ? ' selected' : ''}>${esc(x.tieuDe)}</option>`).join('')}
        </select>
        <span class="r-tools">
          <button class="btn" id="rSmaller" title="Giảm cỡ chữ">A−</button>
          <button class="btn" id="rBigger" title="Tăng cỡ chữ">A+</button>
          <select id="rTheme" title="Màu nền">
            <option value="sang"${pref.theme === 'sang' ? ' selected' : ''}>Nền sáng</option>
            <option value="sepia"${pref.theme === 'sepia' ? ' selected' : ''}>Nền sepia</option>
            <option value="toi"${pref.theme === 'toi' ? ' selected' : ''}>Nền tối</option>
          </select>
        </span>
      </div>
      <article class="r-page" id="rPage" style="font-size:${pref.size}px">
        <h1>${esc(c.tieuDe)}</h1>${paras(c.noiDung)}
        ${idx === n - 1 ? '<p class="r-end">— Hết —<br><a href="#/sach/' + esc(ma) + '">Quay lại trang sách</a></p>' : ''}
      </article>
      <div class="r-nav">
        ${idx > 0 ? `<a class="btn" href="#/doc/${esc(ma)}/${idx - 1}">← Chương trước</a>` : '<span></span>'}
        <span class="muted">Chương ${idx + 1} / ${n}</span>
        ${idx < n - 1 ? `<a class="btn primary" href="#/doc/${esc(ma)}/${idx + 1}">Chương sau →</a>` : '<span></span>'}
      </div></div>`;

    $('#rChuong').addEventListener('change', (e) => { location.hash = `#/doc/${ma}/${e.target.value}`; });
    const chinhCo = (delta) => {
      pref.size = Math.min(28, Math.max(14, pref.size + delta));
      $('#rPage').style.fontSize = pref.size + 'px';
      savePref(pref);
    };
    $('#rSmaller').addEventListener('click', () => chinhCo(-2));
    $('#rBigger').addEventListener('click', () => chinhCo(2));
    $('#rTheme').addEventListener('change', (e) => {
      pref.theme = e.target.value;
      $('#readerBox').className = 'reader theme-' + pref.theme;
      savePref(pref);
    });
  }

  /* ---------------- Thư viện cá nhân ---------------- */

  function viewLibrary(tab) {
    const u = Auth.nguoiDoc();
    if (!u) return App.canLogin('Đăng nhập để xem thư viện cá nhân của bạn.', 'Thư viện cá nhân');
    if (!['dangdoc', 'thich', 'theodoi'].includes(tab)) tab = 'dangdoc';
    const L = Lib.thuVienCuaToi(u.ma);
    const dangDoc = L.dangDoc.map((x) => ({ ...x.sach, _ts: x.ts }));
    const tabs = [['dangdoc', 'Đang đọc', dangDoc.length], ['thich', 'Đã thích', L.thich.length], ['theodoi', 'Đang theo dõi', L.theoDoi.length]];
    main().innerHTML = `<div class="wrap">
      <h1 class="p-title">Thư viện cá nhân</h1>
      <p class="muted">Xin chào ${esc(u.ten)} — đây là tủ sách riêng của bạn.</p>
      <div class="tabs">${tabs.map(([k, t, n]) =>
        `<a class="${k === tab ? 'active' : ''}" href="#/thuvien/${k}">${t} <span class="count">${n}</span></a>`).join('')}</div>
      <div class="lib-tools"><div id="libSortHost"></div></div>
      <div id="libBody"></div></div>`;

    const ve = () => {
      let ds, extra, msg;
      if (tab === 'dangdoc') {
        ds = dangDoc;
        msg = 'Bạn chưa đọc cuốn nào. Hãy chọn một cuốn sách và bấm "Đọc ngay".';
        extra = (s) => {
          const td = Lib.tienDo(u.ma, s.ma);
          const ch = Math.min(td.chuong, s.chuong.length - 1);
          const pt = Math.round(((ch + 1) / s.chuong.length) * 100);
          return `<div class="progress" title="Tiến độ"><i style="width:${pt}%"></i></div>
            <small class="muted">Chương ${ch + 1}/${s.chuong.length}</small>
            <a class="btn primary small block" href="#/doc/${esc(s.ma)}/${ch}">Tiếp tục đọc</a>`;
        };
      } else if (tab === 'thich') {
        ds = L.thich; msg = 'Bạn chưa thích cuốn sách nào.';
        extra = (s) => `<button class="btn ghost small block" data-act="thich" data-ma="${esc(s.ma)}">♥ Bỏ thích</button>`;
      } else {
        ds = L.theoDoi; msg = 'Bạn chưa theo dõi cuốn sách nào.';
        extra = (s) => `<button class="btn ghost small block" data-act="theodoi" data-ma="${esc(s.ma)}">✓ Bỏ theo dõi</button>`;
      }
      SortUI.sort(ds, libSt, LIB_COLS);
      $('#libBody').innerHTML = ds.length ? grid(ds, extra) : empty(msg);
    };
    SortUI.mount({ host: $('#libSortHost'), cols: LIB_COLS, state: libSt, onChange: ve });
    ve();
  }

  /* ---------------- Giới thiệu ---------------- */

  function viewAbout() {
    main().innerHTML = `<div class="wrap about">
      <h1 class="p-title">Giới thiệu</h1>
      <div class="card">
        <h3>Thư viện kết hợp: mượn sách giấy và đọc sách online</h3>
        <p>Hệ thống cho phép bạn tìm sách trong kho của thư viện, đọc bản điện tử ngay trên trình duyệt hoặc đến quầy thủ thư để mượn bản giấy.</p>
        <h3>Bạn có thể làm gì với tài khoản người đọc?</h3>
        <ul>
          <li><b>Đọc sách online</b> – có nhớ chương đang đọc, chỉnh cỡ chữ và màu nền.</li>
          <li><b>Thích</b> một cuốn sách để lưu vào mục "Đã thích".</li>
          <li><b>Theo dõi</b> sách để dễ tìm lại trong "Thư viện cá nhân".</li>
        </ul>
        <h3>Một cổng đăng nhập chung</h3>
        <p>Thủ thư và người đọc dùng chung một màn hình đăng nhập: thủ thư đăng nhập sẽ vào khu quản lý,
        người đọc đăng nhập sẽ vào khu đọc sách. Tài khoản người đọc chỉ có quyền đọc, thích và theo dõi;
        việc quản lý sách, đọc giả, phiếu mượn trả do thủ thư thực hiện.</p>
      </div></div>`;
  }

  /* ---------------- Điểm vào cho bộ định tuyến ---------------- */

  function show(parts, params, giu) {
    switch (parts[0]) {
      case 'tim': return viewSearch(params, giu);
      case 'sach': return viewDetail(parts[1]);
      case 'doc': return viewReader(parts[1], parseInt(parts[2], 10) || 0);
      case 'thuvien': return viewLibrary(parts[1] || 'dangdoc');
      case 'gioithieu': return viewAbout();
      default: return viewHome();
    }
  }

  return { show };
})();
