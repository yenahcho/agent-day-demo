import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CopilotClient } from '@github/copilot-sdk';
import { compileSpecStream, validateSpec, type Spec } from '@json-render/core';
import { catalog } from '@repo/ui/generative-catalog';
import { z } from 'zod';
import { env } from '@/config/env';
import { interpretQuestion } from '@/lib/quality-question';
import { qualitySummary } from '@/lib/readonly-db';
import { saveQuery } from '@/lib/saved-queries';
import { uiNotes } from '@/lib/ui-notes';

type Element = Spec['elements'][string];
const format = new Intl.NumberFormat('ko-KR');
const metric = (label: string, value: string): Element => ({ type: 'Metric', props: { label, value } });

function defaultLayout(elements: Record<string, Element>): Spec {
  return { root: 'answer', elements: { ...elements, answer: { type: 'Stack', props: {}, children: Object.keys(elements) } } };
}

const layoutSchema = z.strictObject({
  root: z.literal('answer'),
  elements: z.strictObject({
    answer: z.strictObject({
      type: z.enum(['Stack', 'Card']),
      props: z.union([z.strictObject({}), z.strictObject({ title: z.literal('품질 조회 결과') })]),
      children: z.array(z.string()),
    }),
  }),
});

async function modelLayout(slots: { id: string; type: string }[]) {
  const token = process.env.COPILOT_GITHUB_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) throw new Error('No Codespace Copilot credential is available');
  // The model sees public component names and synthetic slot IDs, not user text or data.
  const directory = await mkdtemp(join(tmpdir(), 'quality-layout-'));
  const client = new CopilotClient({
    gitHubToken: token,
    useLoggedInUser: false,
    workingDirectory: directory,
    baseDirectory: directory,
    env: { PATH: process.env.PATH, HOME: directory, LANG: process.env.LANG },
  });
  try {
    await client.start();
    const session = await client.createSession({
      model: env.GENERATIVE_UI_MODEL,
      onPermissionRequest: () => ({ kind: 'reject' }),
      availableTools: [],
      systemMessage: {
        mode: 'replace',
        content: catalog.prompt({
          system: 'You lay out a quality dashboard answer using only the supplied block slots.',
          customRules: [
            'Return only SpecStream JSONL. Add /root with value "answer" and /elements/answer with exactly one Stack or Card.',
            'Stack props must be {}; Card props must be {"title":"품질 조회 결과"}.',
            'Provide all slot IDs once each as children. The host supplies the slot elements. Do not define them or add any other fields.',
          ],
        }),
      },
    });
    try {
      const answer = await session.sendAndWait(JSON.stringify(slots), 12000);
      if (!answer?.data.content) throw new Error('Copilot returned no layout');
      return layoutSchema.parse(compileSpecStream(answer.data.content)).elements.answer;
    } finally {
      await session.disconnect();
    }
  } finally {
    try { await client.stop(); }
    finally { await rm(directory, { recursive: true, force: true }); }
  }
}

export async function generateQualityAnswer(question: string, history: string[]) {
  const intent = interpretQuestion(question, history);
  if (!intent) {
    return {
      spec: defaultLayout({ message: { type: 'Text', props: {
        text: `품질 배치의 건수, 평균, 목록만 조회할 수 있습니다. ${uiNotes[4]}`,
      } } }),
      notice: '질문 범위 안내',
    };
  }

  const title = intent.query.risk === 1 ? '위험 배치' : intent.query.risk === 0 ? '위험 아님 배치' : '배치';
  let elements: Record<string, Element>;
  if (intent.kind === 'table') {
    elements = {
      label: { type: 'Badge', props: { text: `${title} 목록` } },
      rows: { type: 'DataTable', props: { query: saveQuery(intent.query) } },
    };
  } else {
    const data = await qualitySummary(intent.query);
    const count = metric(`${title} 수`, `${format.format(data.total)}건`);
    const quality = metric('평균 품질 점수', data.quality === null ? '해당 배치 없음' : `${data.quality}점`);
    const defect = metric('평균 불량률', data.defect === null ? '해당 배치 없음' : `${data.defect}%`);
    elements = intent.kind === 'count' ? { count }
      : intent.kind === 'average' ? { average: intent.metric === 'quality' ? quality : defect }
      : { count, risk: metric('위험 배치 수', `${format.format(data.risk)}건`), quality, defect };
  }

  try {
    const slots = Object.entries(elements).map(([id, { type }]) => ({ id, type }));
    const layout = await modelLayout(slots);
    if (layout.children.length !== slots.length || new Set(layout.children).size !== slots.length
      || layout.children.some((key) => !Object.hasOwn(elements, key))
      || !(catalog.data.components[layout.type].props.safeParse(layout.props).success)) {
      throw new Error('Copilot layout does not match the answer slots');
    }
    const spec = { root: 'answer', elements: { ...elements, answer: layout } };
    if (!validateSpec(spec).valid) throw new Error('Copilot layout failed structural validation');
    return { spec };
  } catch (error) {
    console.warn('Copilot quality layout unavailable:', error instanceof Error ? error.name : 'unknown error');
    return { spec: defaultLayout(elements), notice: '맞춤 배치를 만들지 못해 기본 형식으로 표시합니다. 숫자와 표는 품질 자료에서 조회했습니다.' };
  }
}
