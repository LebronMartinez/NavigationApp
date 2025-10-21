// Utility helpers for normalizing UUIDs that may be shown compact (32 hex chars)
export function normalizeUid(uid) {
  if (!uid) return uid;
  if (typeof uid !== 'string') return uid;
  if (uid.length === 36 && uid.includes('-')) return uid.toLowerCase();
  if (/^[0-9a-fA-F]{32}$/.test(uid)) {
    return uid.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5').toLowerCase();
  }
  return uid;
}

export function normalizeUidForQuery(uid) {
  // Alias kept for clarity in code that uses it for DB queries
  return normalizeUid(uid);
}
