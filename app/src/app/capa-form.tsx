'use client';

import { useId, useState, type FormEvent } from 'react';
import { Button } from '@repo/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@repo/ui/dialog';
import { Label, Select } from '@repo/ui/form';
import { Textarea } from '@repo/ui/textarea';
import { capaLabels, capaSchema, type CapaRecord } from '@/lib/capa-record';

const empty: CapaRecord = { issue: '', action: '', status: 'registered' };
const statuses = Object.entries(capaLabels).map(([value, label]) => ({ value, label }));

export function CapaForm({ batchId }: { batchId: string }) {
  const fieldId = useId();
  const [record, setRecord] = useState<CapaRecord | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const endpoint = `/api/capa/${encodeURIComponent(batchId)}`;

  async function load() {
    setRecord(null);
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch(endpoint);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setRecord(data.record === null ? empty : capaSchema.parse(data.record));
    } catch (error) {
      console.error('CAPA load failed', error);
      setError('시정조치를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = capaSchema.safeParse(Object.fromEntries(form));
    setMessage('');
    if (!input.success) {
      setError('문제 내용과 조치 내용을 입력하고 상태를 선택해 주세요.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input.data),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setRecord(capaSchema.parse(data.record));
      setMessage('시정조치를 저장했습니다.');
    } catch (error) {
      console.error('CAPA save failed', error);
      setError('시정조치를 저장하지 못했습니다. 입력한 내용은 남아 있습니다.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (saving || (next && loading)) return;
      setOpen(next);
      if (next) void load();
    }}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" aria-label={`${batchId} 시정조치`}>열기</Button>
      </DialogTrigger>
      <DialogContent closeLabel="닫기" className="max-h-dvh overflow-y-auto">
        <DialogHeader>
          <DialogTitle>시정조치 (CAPA)</DialogTitle>
          <DialogDescription>{batchId} · 배치당 한 건을 등록하거나 수정합니다.</DialogDescription>
        </DialogHeader>
        {loading && <p role="status">불러오는 중…</p>}
        {!loading && !record && <Button variant="outline" onClick={load}>다시 불러오기</Button>}
        {record && (
          <form onSubmit={save} className="space-y-4">
            <fieldset disabled={saving} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`${fieldId}-issue`}>문제 내용</Label>
                <Textarea id={`${fieldId}-issue`} name="issue" required defaultValue={record.issue} rows={3} />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${fieldId}-action`}>조치 내용</Label>
                <Textarea id={`${fieldId}-action`} name="action" required defaultValue={record.action} rows={3} />
              </div>
              <Select label="상태" registration={{ name: 'status' }} options={statuses} defaultValue={record.status} />
              <Button type="submit" isLoading={saving} disabled={saving}>저장</Button>
            </fieldset>
          </form>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {message && <p role="status" className="text-sm">{message}</p>}
      </DialogContent>
    </Dialog>
  );
}
