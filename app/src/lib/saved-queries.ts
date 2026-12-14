import { randomBytes } from 'node:crypto';
import type { QualityQuery } from '@/lib/quality-question';

const ttl = 15 * 60 * 1000;
const globalQueries: typeof globalThis & { qualityQueries?: Map<string, { query: QualityQuery; expires: number }> } = globalThis;
const queries = globalQueries.qualityQueries ??= new Map();

export function saveQuery(query: QualityQuery) {
  const now = Date.now();
  for (const [id, entry] of queries) if (entry.expires <= now) queries.delete(id);
  const oldest = queries.keys().next().value;
  if (queries.size >= 256 && oldest) queries.delete(oldest);
  const id = randomBytes(12).toString('hex');
  queries.set(id, { query, expires: now + ttl });
  return id;
}

export function getQuery(id: string) {
  const entry = queries.get(id);
  if (!entry || entry.expires <= Date.now()) {
    queries.delete(id);
    return undefined;
  }
  return entry.query;
}
