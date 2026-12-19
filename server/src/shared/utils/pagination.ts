export interface PageMeta { page: number; limit: number; total: number; pages: number }

/** Parse/clamp ?page=&limit= from a query object (unchanged legacy behavior). */
export const pagination = (q: Record<string, unknown>) => {
  const page = Math.max(1, Number(q.page ?? 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(q.limit ?? 10) || 10));
  return { page, limit, skip: (page - 1) * limit };
};

/** Response pagination block used by list endpoints. */
export function paginateMeta(total: number, page: number, limit: number): PageMeta {
  return { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) };
}
