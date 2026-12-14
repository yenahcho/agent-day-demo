import Link from 'next/link';
import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/card';
import { TableElement, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@repo/ui/table';
import { getQualityDashboard } from '@/lib/mes';
import { CapaForm } from './capa-form';

const integer = new Intl.NumberFormat('ko-KR');
const decimal = (n: number | null, suffix = '') => n === null ? '—' : `${n.toFixed(2)}${suffix}`;
const url = (risk: boolean, page = 1) => `/?page=${page}${risk ? '&risk=1' : ''}#batches`;

export default async function HomePage({ searchParams }: {
  searchParams: Promise<{ risk?: string; page?: string }>;
}) {
  const params = await searchParams;
  const riskOnly = params.risk === '1';
  const requested = Number(params.page);
  const data = await getQualityDashboard(riskOnly, Number.isSafeInteger(requested) && requested > 0 ? requested : 1);
  const metrics = [
    { title: '전체 배치', value: `${integer.format(data.total)}건` },
    { title: '위험 배치', value: `${integer.format(data.risks)}건`, risk: true },
    { title: '평균 품질 점수', value: decimal(data.averageQuality, '점') },
    { title: '평균 불량률', value: decimal(data.averageDefect, '%') },
  ];
  return (
    <main className="pb-24">
      <header className="space-y-2">
        <Badge variant="outline">MES 시연 데이터</Badge>
        <h1 className="text-3xl">생산 품질 대시보드</h1>
        <p className="text-sm text-muted-foreground">위험 배치를 찾고 배치별 시정조치(CAPA)를 기록하세요.</p>
      </header>
      <section aria-labelledby="summary-heading" className="space-y-3">
        <h2 id="summary-heading">품질 현황</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {metrics.map(({ title, value, risk }) => (
            <Card key={title}>
              <CardHeader className="p-3 sm:p-5"><CardTitle className="text-sm">{title}</CardTitle></CardHeader>
              <CardContent className={`px-3 pb-3 pt-0 text-xl font-semibold tabular-nums sm:px-5 sm:pb-5 ${risk ? 'text-destructive' : ''}`}>
                {value}
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">평균은 배치별 단순 평균입니다. 위험 여부는 원본 데이터의 불량 상태를 따릅니다.</p>
      </section>
      <section id="batches" aria-labelledby="batches-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="batches-heading">배치 목록</h2>
            <p className="text-sm text-muted-foreground">{integer.format(data.filteredTotal)}건 · 배치 번호 순</p>
          </div>
          <nav aria-label="배치 필터" className="flex gap-2">
            <Button asChild size="sm" variant={riskOnly ? 'outline' : 'default'}>
              <Link href={url(false)} aria-current={!riskOnly ? 'true' : undefined}>전체</Link>
            </Button>
            <Button asChild size="sm" variant={riskOnly ? 'default' : 'outline'}>
              <Link href={url(true)} aria-current={riskOnly ? 'true' : undefined}>위험만</Link>
            </Button>
          </nav>
        </div>
        <Card>
          <TableElement className="whitespace-nowrap" aria-label="배치별 품질과 시정조치">
            <TableHeader><TableRow>
              {['배치 번호', '품질 점수', '불량률', '위험 여부', '시정조치'].map((head) => (
                <TableHead key={head} scope="col" className="text-xs sm:text-sm">{head}</TableHead>
              ))}
            </TableRow></TableHeader>
            <TableBody>
              {data.rows.length === 0 && <TableRow><TableCell colSpan={5}>표시할 배치가 없습니다.</TableCell></TableRow>}
              {data.rows.map((row) => (
                <TableRow key={row.batchId} className="text-xs sm:text-sm">
                  <TableCell className="font-medium">{row.batchId}</TableCell>
                  <TableCell className="tabular-nums">{decimal(row.qualityScore)}</TableCell>
                  <TableCell className="tabular-nums">{decimal(row.defectRate, '%')}</TableCell>
                  <TableCell><Badge variant={row.defectStatus ? 'destructive' : 'secondary'}>{row.defectStatus ? '위험' : '위험 아님'}</Badge></TableCell>
                  <TableCell><CapaForm batchId={row.batchId} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </TableElement>
        </Card>
        <nav aria-label="배치 페이지" className="flex items-center justify-center gap-3">
          {data.page > 1 ? <Button variant="outline" size="sm" asChild><Link href={url(riskOnly, data.page - 1)}>이전</Link></Button>
            : <Button variant="outline" size="sm" disabled>이전</Button>}
          <span className="text-sm tabular-nums">{data.page} / {data.pages}</span>
          {data.page < data.pages ? <Button variant="outline" size="sm" asChild><Link href={url(riskOnly, data.page + 1)}>다음</Link></Button>
            : <Button variant="outline" size="sm" disabled>다음</Button>}
        </nav>
      </section>
    </main>
  );
}
