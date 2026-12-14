import { readCapa, saveCapa } from '@/lib/capa';
import { capaSchema } from '@/lib/capa-record';
import { batchIdSchema } from '@/lib/mes';

export const runtime = 'nodejs';
type Context = { params: Promise<{ batchId: string }> };

const badId = () => Response.json({ error: '배치 번호 형식을 확인해 주세요.' }, { status: 400 });
const missing = () => Response.json({ error: '존재하지 않는 배치입니다.' }, { status: 404 });

export async function GET(_request: Request, { params }: Context) {
  const { batchId } = await params;
  if (!batchIdSchema.safeParse(batchId).success) return badId();
  try {
    const result = await readCapa(batchId);
    return result ? Response.json(result) : missing();
  } catch (error) {
    console.error('CAPA read failed', error);
    return Response.json({ error: '시정조치를 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Context) {
  const { batchId } = await params;
  if (!batchIdSchema.safeParse(batchId).success) return badId();
  const payload = capaSchema.safeParse(await request.json().catch(() => null));
  if (!payload.success) {
    return Response.json({ error: '문제 내용, 조치 내용, 상태를 확인해 주세요.' }, { status: 400 });
  }
  try {
    const record = await saveCapa(batchId, payload.data);
    return record ? Response.json({ record }) : missing();
  } catch (error) {
    console.error('CAPA save failed', error);
    return Response.json({ error: '시정조치를 저장하지 못했습니다. 다시 시도해 주세요.' }, { status: 500 });
  }
}
