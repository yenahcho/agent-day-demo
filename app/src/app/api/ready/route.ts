import { pool } from '@/lib/db';
import { getQualityDashboard } from '@/lib/mes';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await Promise.all([
      getQualityDashboard(false, 1),
      pool.query('SELECT batch_id FROM quality_batches LIMIT 1'),
      pool.query('SELECT batch_id FROM capa_records LIMIT 1'),
    ]);
    return Response.json({ ready: true });
  } catch (error) {
    console.error('Demo readiness check failed', error);
    return Response.json({ ready: false }, { status: 503 });
  }
}
