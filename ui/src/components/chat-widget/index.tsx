'use client';

import type { Spec } from '@json-render/core';
import { MessageCircle } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '../button';
import { Card } from '../card';
import { GenerativeView } from '../generative-view';
import { Input } from '../input';

type Message = { question: string; spec?: Spec; notice?: string; error?: string };

export function ChatWidget() {
  const panelId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, pending, open]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();
    if (!question || pending) return;
    const history = messages.filter((message) => message.spec && !message.notice?.includes('범위')).slice(-6).map((message) => message.question);
    setMessages((items) => [...items, { question }]);
    setInput('');
    setPending(true);
    let answer: Omit<Message, 'question'>;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history }),
      });
      const data = await response.json();
      if (!response.ok || !data.spec) throw new Error(data.error ?? '답변을 받지 못했습니다.');
      answer = { spec: data.spec, notice: data.notice };
    } catch (error) {
      answer = { error: error instanceof Error ? error.message : '답변을 가져오지 못했습니다.' };
    } finally {
      setPending(false);
    }
    setMessages((items) => [...items.slice(0, -1), { question, ...answer }]);
  }

  function close() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <aside aria-label="품질 챗봇" className="pointer-events-none fixed inset-x-3 bottom-3 z-30 flex flex-col items-end gap-2 sm:left-auto sm:right-6 sm:bottom-6">
      <Card id={panelId} hidden={!open} className="pointer-events-auto w-full max-w-md overflow-hidden shadow-lg sm:w-md"
        onKeyDown={(event) => { if (event.key === 'Escape') close(); }}>
        <div className="flex max-h-[75dvh] flex-col">
          <header className="flex items-center justify-between gap-2 border-b p-3">
            <h2 className="text-base">품질 챗봇</h2>
            <Button size="sm" variant="ghost" onClick={close}>닫기</Button>
          </header>
          <div ref={log} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3" role="log" aria-label="질문과 답변">
            {messages.length === 0 && <p className="text-sm text-muted-foreground">“위험 배치는 몇 개?” 또는 “불량률이 높은 순으로 배치를 보여 줘”라고 물어보세요.</p>}
            {messages.map(({ question, spec, notice, error }, index) => (
              <div key={index} className="space-y-2">
                <p className="ml-auto w-fit max-w-full rounded-lg bg-primary p-2 text-sm text-primary-foreground wrap-anywhere">{question}</p>
                {notice && <p className="text-xs text-muted-foreground">{notice}</p>}
                {spec && <GenerativeView spec={spec} />}
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              </div>
            ))}
            {pending && <p role="status" className="text-sm">답변을 준비하는 중…</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t p-3">
            <Input ref={inputRef} aria-label="품질 질문" placeholder="품질 데이터에 대해 질문하세요" value={input}
              onChange={(event) => setInput(event.target.value)} maxLength={400} required className="min-w-0" />
            <Button type="submit" disabled={pending || !input.trim()}>보내기</Button>
          </form>
        </div>
      </Card>
      <Button ref={toggleRef} size="icon" className="pointer-events-auto size-12 rounded-full shadow-lg" aria-label="품질 챗봇 열기 또는 닫기"
        aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
        <MessageCircle aria-hidden="true" className="size-5" />
      </Button>
    </aside>
  );
}
