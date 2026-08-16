// Simple IndexedDB wrapper for storing blobs (pdfs/videos)
const DB_NAME = 'e-learning-files';
const STORE = 'files';

function openDB(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'key' });
    };
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

export async function putFile(key: string, blob: Blob, name?: string) {
  const db = await openDB();
  return new Promise<void>((res, rej) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const item = { key, blob, name: name || '' };
    const req = store.put(item);
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });
}

export async function getFile(key: string): Promise<{ blob: Blob; name: string } | null> {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, 'readonly');
    const store = tx.objectStore(STORE);
    const req = store.get(key);
    req.onsuccess = () => {
      const v = req.result;
      if (!v) return res(null);
      res({ blob: v.blob, name: v.name });
    };
    req.onerror = () => rej(req.error);
  });
}

export async function deleteFile(key: string) {
  const db = await openDB();
  return new Promise<void>((res, rej) => {
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    const req = store.delete(key);
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });
}
