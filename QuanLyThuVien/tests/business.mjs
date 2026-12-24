import assert from 'node:assert/strict';
class MemoryStorage {
  constructor() { this.values = new Map(); }
  getItem(k) { return this.values.get(k) ?? null; }
  setItem(k,v) { this.values.set(k,String(v)); }
  removeItem(k) { this.values.delete(k); }
}
globalThis.localStorage = new MemoryStorage();
globalThis.sessionStorage = new MemoryStorage();
globalThis.window = { addEventListener() {} };
globalThis.document = { addEventListener() {} };
const { DB } = await import('../js/core/Database.js');
const { Auth } = await import('../js/services/AuthService.js');
const { bookService } = await import('../js/services/BookService.js');
const { borrowService } = await import('../js/services/BorrowService.js');
const { categoryService } = await import('../js/services/CategoryService.js');
const { readerService } = await import('../js/services/ReaderService.js');
const { statisticsService } = await import('../js/services/StatisticsService.js');
const { Sort } = await import('../js/utils/Sort.js');
assert.equal(DB.data.sach.length, 102);
assert.ok(Auth.dangNhap('admin','123').ok);
Auth.logout();
assert.equal(Auth.current(), null);
assert.ok(Auth.dangNhap('nguoidoc','123456').loi);
bookService.add({ma:'STEST',ten:'Test',tacGia:'Test',tl:'IT',sl:2});
categoryService.add({ma:'TEST',ten:'Test'});
readerService.add({ma:'DGTEST',ten:'Test'});
const loan = {ma:'PMTEST',dg:'DGTEST',nv:'NV01',sach:'STEST',tt:'Đang mượn',han:'2026-12-31'};
assert.equal(borrowService.add(loan),null);
assert.equal(DB.find('sach','STEST').sl,1);
assert.equal(bookService.remove('STEST'),false);
assert.equal(borrowService.update({...loan,tt:'Đã trả'}),null);
assert.equal(DB.find('sach','STEST').sl,2);
assert.equal(borrowService.update({...loan,tt:'Đã trả'}),null);
assert.equal(DB.find('sach','STEST').sl,2);
assert.equal(borrowService.remove('PMTEST'),true);
assert.equal(bookService.remove('STEST'),true);
assert.equal(readerService.remove('DGTEST'),true);
assert.equal(categoryService.remove('TEST'),true);
assert.ok(statisticsService.summary().readers > 0);
assert.ok(Sort.compare('A2','A10','code') < 0);
assert.ok(JSON.parse(localStorage.getItem('qltv_data_v1')).phieuMuon.length);
console.log('Business tests passed');
