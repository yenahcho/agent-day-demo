import { z } from 'zod';

export const capaLabels = {
  registered: '등록',
  in_progress: '진행',
  completed: '완료',
} as const;

export const capaSchema = z.object({
  issue: z.string().trim().min(1),
  action: z.string().trim().min(1),
  status: z.enum(['registered', 'in_progress', 'completed']),
});

export type CapaRecord = z.infer<typeof capaSchema>;
