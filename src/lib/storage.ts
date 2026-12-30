export function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`moneymate:${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function write(key: string, value: unknown) {
  try {
    localStorage.setItem(`moneymate:${key}`, JSON.stringify(value));
  } catch {
    // Private mode or full storage: the converter still works, it just won't remember.
  }
}
