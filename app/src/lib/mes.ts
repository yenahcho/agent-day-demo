import { z } from 'zod';
import { env } from '@/config/env';

export const batchIdSchema = z.string().regex(/^BATCH-\d{4,10}$/);
export const pageSize = 20;

const responseSchema = z.object({
  batches: z.array(z.object({
    batchId: batchIdSchema,
    qualityScore: z.number(),
    defectRate: z.number(),
    defectStatus: z.union([z.literal(0), z.literal(1)]),
  })),
});

export async function getQualityDashboard(riskOnly: boolean, requestedPage: number) {
  const response = await fetch(new URL('/quality/batches', env.API_BASE_URL), {
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`MES returned HTTP ${response.status}`);
  const { batches } = responseSchema.parse(await response.json());
  if (new Set(batches.map(({ batchId }) => batchId)).size !== batches.length) {
    throw new Error('MES returned duplicate batch IDs');
  }
  const sums = batches.reduce((totals, batch) => ({
    risks: totals.risks + batch.defectStatus,
    quality: totals.quality + batch.qualityScore,
    defect: totals.defect + batch.defectRate,
  }), { risks: 0, quality: 0, defect: 0 });
  const filtered = (riskOnly ? batches.filter((batch) => batch.defectStatus === 1) : batches)
    .sort((a, b) => Number(a.batchId.slice(6)) - Number(b.batchId.slice(6)));
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(requestedPage, pages);
  return {
    total: batches.length, risks: sums.risks, page, pages,
    filteredTotal: filtered.length,
    averageQuality: batches.length ? sums.quality / batches.length : null,
    averageDefect: batches.length ? sums.defect / batches.length : null,
    rows: filtered.slice((page - 1) * pageSize, page * pageSize),
  };
}
