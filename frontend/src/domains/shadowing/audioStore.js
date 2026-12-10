// Lưu file nghe admin đã chọn vào IndexedDB của trình duyệt, để lần sau khỏi chọn lại.
// Không có dữ liệu nào được gửi lên máy chủ.

const DB_NAME = "shadowing";
const STORE = "tracks";

const openDb = () => new Promise((resolve, reject) => {
  if (!window.indexedDB) {
    reject(new Error("IndexedDB unavailable"));
    return;
  }
  const request = window.indexedDB.open(DB_NAME, 1);
  request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

const run = async (mode, work) => {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = work(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request?.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
};

export const loadTracks = async () => (await run("readonly", (store) => store.getAll())) || [];

export const replaceTracks = (tracks) => run("readwrite", (store) => {
  store.clear();
  tracks.forEach((track) => store.put(track));
});

export const clearTracks = () => run("readwrite", (store) => { store.clear(); });
