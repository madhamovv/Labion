// Storage may be unavailable in private tabs or embedded webviews.
export function readSetting(area, key, fallback = '') {
  try {
    return globalThis[area].getItem(key) ?? fallback
  } catch {
    return fallback
  }
}
export function writeSetting(area, key, value) {
  try {
    globalThis[area].setItem(key, value)
    return true
  } catch {
    return false
  }
}
export function readList(key, valid) {
  try {
    const rows = JSON.parse(readSetting('localStorage', key, '[]'))
    if (Array.isArray(rows)) return rows.filter(valid)
  } catch {}
  return []
}
