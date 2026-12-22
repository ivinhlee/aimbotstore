export function escapeIlike(query: string): string {
  return query.replace(/[\\%_]/g, "\\$&");
}

export function escapePostgrestOrValue(query: string): string {
  return query.replace(/[,()"']/g, "");
}

export function sanitizeSearchQuery(query: string): string {
  return escapePostgrestOrValue(escapeIlike(query.trim().slice(0, 100)));
}
