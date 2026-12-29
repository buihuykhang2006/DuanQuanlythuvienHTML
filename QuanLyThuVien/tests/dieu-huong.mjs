import assert from 'node:assert/strict';
class Store {
  constructor() { this.data = new Map(); }
  getItem(k) { return this.data.get(k) ?? null; }
  setItem(k,v) { this.data.set(k,String(v)); }
  removeItem(k) { this.data.delete(k); }
}
const elements = new Map(), events = {};
class Element {
  constructor() {
    this.value = ''; this.innerHTML = ''; this.options = []; this.dataset = {}; this.style = {};
    this.classes = new Set();
    this.classList = { add:k=>this.classes.add(k), remove:k=>this.classes.delete(k),
      toggle:(k,v)=>v ? this.classes.add(k) : this.classes.delete(k), contains:k=>this.classes.has(k) };
  }
  querySelector(s) { return get(s); }
  querySelectorAll() { return []; }
  addEventListener(k,f) { this[k] = f; }
  setAttribute(k,v) { this[k] = v; }
  closest() { return this; }
  insertAdjacentElement() {}
  append() {}
  focus() {}
  reset() {}
}
function get(s) { if (!elements.has(s)) elements.set(s,new Element()); return elements.get(s); }
globalThis.localStorage = new Store();
globalThis.sessionStorage = new Store();
globalThis.document = {body:new Element(),createElement:()=>new Element(),documentElement:{dataset:{}},querySelector:get,querySelectorAll:()=>[],addEventListener:(k,f)=>events[k]=f};
globalThis.window = {addEventListener(){},scrollTo(){}};
globalThis.location = {hash:'#/quanly/sach'};
const { App } = await import('../js/ung-dung.js');
events.DOMContentLoaded();
assert.equal(document.documentElement.dataset.theme,'light');
get('#themeToggle').click();
assert.equal(document.documentElement.dataset.theme,'dark');
assert.equal(localStorage.getItem('qltv_theme'),'dark');
get('#themeToggle').click();
assert.equal(document.documentElement.dataset.theme,'light');
assert.equal(get('#loginPage').classList.contains('hidden'),false);
get('#lgTk').value = 'admin';
get('#lgMk').value = '123';
get('#formLogin').submit({preventDefault(){}});
assert.equal(location.hash,'#/quanly');
assert.equal(get('#loginPage').classList.contains('hidden'),true);
assert.ok(get('#staffNav').innerHTML.includes('Menu'));
for (const page of ['menu','sach','docgia','theloai','muontra','thongke']) {
  location.hash = '#/quanly/' + page;
  App.route();
}
location.hash = '#/doc/S004/1';
App.route();
assert.ok(get('#staffNav').innerHTML.includes('Menu'));
get('#logoutBtn').click();
assert.equal(get('#loginPage').classList.contains('hidden'),false);
console.log('Route smoke tests passed (mock DOM)');
