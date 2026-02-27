interface StoredItem<T> {
  value: T;
  expiry: number;
}

export function setWithExpiry<T>(key: string, value: T, ttlMs: number): void {
  if (typeof window === "undefined") return;
  const item: StoredItem<T> = { value, expiry: Date.now() + ttlMs };
  try {
    localStorage.setItem(key, JSON.stringify(item));
  } catch {
    // Ignore storage errors (private browsing, quota exceeded)
  }
}

export function getWithExpiry<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const item: StoredItem<T> = JSON.parse(raw);
    if (Date.now() > item.expiry) {
      localStorage.removeItem(key);
      return null;
    }
    return item.value;
  } catch {
    return null;
  }
}

export function setRaw<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function getRaw<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
