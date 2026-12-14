import { qualityPageSize, qualityRows } from '@/lib/readonly-db';
import { getQuery } from '@/lib/saved-queries';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const search = new URL(request.url).searchParams;
  const id = search.get('id') ?? '';
  const rawPage = search.get('page') ?? '0';
  const page = Number(rawPage);
  if (!/^[a-f0-9]{24}$/.test(id) || !/^\d+$/.test(rawPage) || !Number.isSafeInteger(page)) {
    return Response.json({ error: '표 번호와 페이지를 확인해 주세요.' }, { status: 400 });
  }
  const query = getQuery(id);
  if (!query) {
    return Response.json({ error: '표가 만료되었습니다. 질문을 다시 보내 주세요.' }, { status: 404 });
  }
  try {
    return Response.json({ ...await qualityRows(query, page), pageSize: qualityPageSize }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Quality table query failed', error);
    return Response.json({ error: '표를 불러오지 못했습니다. 다시 시도해 주세요.' }, { status: 503 });
  }
}
