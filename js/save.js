export function read(k, f) {
  try {
    return localStorage.getItem('river.' + k) ?? f;
  } catch {
    return f;
  }
}
export function save(k, v) {
  try {
    localStorage.setItem('river.' + k, v);
  } catch {}
}
