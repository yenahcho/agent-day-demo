import { pool } from '@/lib/db';
import type { CapaRecord } from '@/lib/capa-record';

export async function readCapa(batchId: string) {
  const { rows } = await pool.query<{ record: CapaRecord | null }>(`
    SELECT CASE WHEN c.batch_id IS NOT NULL
      THEN json_build_object('issue', c.issue, 'action', c.action, 'status', c.status)
      END AS record
    FROM quality_batches q LEFT JOIN capa_records c USING (batch_id)
    WHERE q.batch_id = $1
  `, [batchId]);
  return rows[0];
}

export async function saveCapa(batchId: string, record: CapaRecord) {
  const { rows } = await pool.query<CapaRecord>(`
    INSERT INTO capa_records (batch_id, issue, action, status)
    SELECT batch_id, $2, $3, $4 FROM quality_batches WHERE batch_id = $1
    ON CONFLICT (batch_id) DO UPDATE SET issue = EXCLUDED.issue,
      action = EXCLUDED.action, status = EXCLUDED.status
    RETURNING issue, action, status
  `, [batchId, record.issue, record.action, record.status]);
  return rows[0];
}
