import { z } from 'zod';
import { generateQualityAnswer } from '@/lib/generate-ui';

export const runtime = 'nodejs';
const input = z.object({
  question: z.string().trim().min(1).max(400),
  history: z.array(z.string().trim().min(1).max(400)).max(6).default([]),
});

export async function POST(request: Request) {
  const payload = input.safeParse(await request.json().catch(() => null));
  if (!payload.success) {
    return Response.json({ error: '400자 이하의 품질 질문을 입력해 주세요.' }, { status: 400 });
  }
  try {
    return Response.json(await generateQualityAnswer(payload.data.question, payload.data.history));
  } catch (error) {
    console.error('Quality chat query failed', error);
    return Response.json({ error: '품질 자료를 조회하지 못했습니다. 다시 시도해 주세요.' }, { status: 503 });
  }
}
