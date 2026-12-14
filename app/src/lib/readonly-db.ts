import { Pool, type PoolClient } from 'pg';
import { env } from '@/config/env';
import type { QualityQuery } from '@/lib/quality-question';

const globalForReadDb: typeof globalThis & { qualityReadPool?: Pool } = globalThis;
const readonly = globalForReadDb.qualityReadPool ?? new Pool({
  connectionString: env.READONLY_DATABASE_URL, connectionTimeoutMillis: 5000,
});
if (process.env.NODE_ENV !== 'production') globalForReadDb.qualityReadPool = readonly;

const columns = { quality: 'quality_score', defect: 'defect_rate' } as const;
export const qualityPageSize = 20;

function filters({ risk, batchId, condition }: QualityQuery) {
  const values: (number | string)[] = [];
  const where: string[] = [];
  const add = (column: string, value: number | string, operator = '=') => {
    values.push(value);
    where.push(`${column} ${operator} $${values.length}`);
  };
  if (risk !== undefined) add('defect_status', risk);
  if (batchId) add('batch_id', batchId);
  if (condition) add(columns[condition.metric], condition.value, condition.operator);
  return { where: where.length ? `WHERE ${where.join(' AND ')}` : '', values };
}

type Summary = { total: number; risk: number; quality: string | null; defect: string | null };
export type AnswerRow = Record<string, string>;

async function inReadTransaction<T>(work: (client: PoolClient) => Promise<T>) {
  const client = await readonly.connect();
  try {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch((rollbackError) => console.error('Quality query rollback failed', rollbackError));
    throw error;
  } finally {
    client.release();
  }
}

export async function qualitySummary(query: QualityQuery) {
  const { where, values } = filters(query);
  return inReadTransaction(async (client) => {
    const { rows } = await client.query<Summary>(`
      SELECT count(*)::int AS total, count(*) FILTER (WHERE defect_status = 1)::int AS risk,
        round(avg(quality_score), 2)::text AS quality, round(avg(defect_rate), 2)::text AS defect
      FROM quality_batches ${where}
    `, values);
    return rows[0];
  });
}

export async function qualityRows(query: QualityQuery, requestedPage: number) {
  const { where, values } = filters(query);
  const order = query.sort ? `${columns[query.sort.metric]} ${query.sort.direction}, ` : '';
  return inReadTransaction(async (client) => {
    const count = await client.query<{ total: number }>(`SELECT count(*)::int AS total FROM quality_batches ${where}`, values);
    const total = Math.min(count.rows[0].total, query.limit ?? count.rows[0].total);
    const page = Math.min(requestedPage, Math.max(0, Math.ceil(total / qualityPageSize) - 1));
    const offset = page * qualityPageSize;
    const { rows } = await client.query<AnswerRow>(`
      SELECT batch_id AS "배치 번호", round(quality_score, 2)::text AS "품질 점수",
        round(defect_rate, 2)::text || '%' AS "불량률",
        CASE WHEN defect_status = 1 THEN '위험' ELSE '위험 아님' END AS "위험 여부"
      FROM quality_batches ${where}
      ORDER BY ${order}source_row LIMIT $${values.length + 1} OFFSET $${values.length + 2}
    `, [...values, Math.min(qualityPageSize, total - offset), offset]);
    return { rows, total, page };
  });
}
