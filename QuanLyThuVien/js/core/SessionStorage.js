export class SessionStorage {
  constructor(storage, key) { this.storage = storage; this.key = key; } // Gán dữ liệu ban đầu cho đối tượng.
  read() { return this.storage.getItem(this.key); } // Xử lý phần read.
  write(value) { this.storage.setItem(this.key, value); } // Xử lý phần write.
  clear() { this.storage.removeItem(this.key); } // Xử lý phần clear.
} // Khai báo lớp SessionStorage.
