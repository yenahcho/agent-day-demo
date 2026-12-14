'use client';

import { useEffect, useState } from 'react';
import { defineRegistry, JSONUIProvider, Renderer } from '@json-render/react';
import type { Spec } from '@json-render/core';
import { z } from 'zod';
import { Badge } from '../badge';
import { Button } from '../button';
import { Card, CardContent, CardHeader, CardTitle } from '../card';
import { catalog } from '../generative-catalog';
import { TableElement, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table';

const rowPageSchema = z.object({
  rows: z.array(z.record(z.string(), z.string())),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
});

function DataTable({ query }: { query: string }) {
  const [page, setPage] = useState(0);
  const [request, setRequest] = useState(0);
  const [result, setResult] = useState<z.infer<typeof rowPageSchema>>();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const search = new URLSearchParams({ id: query, page: String(page) });
        const response = await fetch(`/api/rows?${search}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setResult(rowPageSchema.parse(data));
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error instanceof Error ? error.message : '표를 불러오지 못했습니다.');
        }
      } finally {
        if (!controller.signal.aborted) setPending(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [page, query, request]);

  function loadPage(next: number) {
    setPending(true);
    setError('');
    setPage(next);
    setRequest(request + 1);
  }

  const columns = Object.keys(result?.rows[0] ?? {});
  const pages = Math.ceil((result?.total ?? 0) / (result?.pageSize ?? 20));
  return (
    <div className="min-w-0 space-y-2" aria-busy={pending}>
      {pending && <p role="status" className="text-sm">표를 불러오는 중…</p>}
      {error && <div className="space-y-2">
        <p role="alert" className="text-sm text-destructive">{error}</p>
        <Button size="sm" variant="outline" onClick={() => loadPage(page)}>다시 시도</Button>
      </div>}
      {result && (result.total ? <>
        <TableElement aria-label="품질 조회 결과" className="whitespace-nowrap">
          <TableHeader><TableRow>{columns.map((name) => <TableHead scope="col" key={name}>{name}</TableHead>)}</TableRow></TableHeader>
          <TableBody>{result.rows.map((row) => (
            <TableRow key={row['배치 번호']}>
              {columns.map((name) => <TableCell key={name}>{row[name]}</TableCell>)}
            </TableRow>
          ))}</TableBody>
        </TableElement>
        <nav aria-label="답변 표 페이지" className="flex flex-wrap items-center justify-between gap-2">
          <Button size="sm" variant="outline" disabled={pending || result.page === 0} onClick={() => loadPage(result.page - 1)}>이전</Button>
          <span className="text-xs tabular-nums">{result.page + 1} / {pages} · {result.total.toLocaleString('ko-KR')}건</span>
          <Button size="sm" variant="outline" disabled={pending || result.page + 1 >= pages} onClick={() => loadPage(result.page + 1)}>다음</Button>
        </nav>
      </> : <p className="text-sm">조건에 맞는 배치가 없습니다.</p>)}
    </div>
  );
}

const { registry } = defineRegistry(catalog, {
  components: {
    Stack: ({ children }) => <div className="min-w-0 space-y-2">{children}</div>,
    Card: ({ props, children }) => <Card className="min-w-0">
      <CardHeader className="p-3"><CardTitle>{props.title}</CardTitle></CardHeader>
      <CardContent className="space-y-2 px-3 pt-0 pb-3">{children}</CardContent>
    </Card>,
    Metric: ({ props }) => <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted p-2">
      <span className="text-sm">{props.label}</span><strong className="tabular-nums">{props.value}</strong>
    </div>,
    Badge: ({ props }) => <Badge variant="outline">{props.text}</Badge>,
    Text: ({ props }) => <p className="text-sm">{props.text}</p>,
    DataTable: ({ props }) => <DataTable key={props.query} query={props.query} />,
  },
});

export function GenerativeView({ spec }: { spec: Spec }) {
  return <JSONUIProvider registry={registry} initialState={spec.state ?? {}}>
    <Renderer spec={spec} registry={registry} />
  </JSONUIProvider>;
}
