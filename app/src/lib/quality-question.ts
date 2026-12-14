const defect = /불량률|defect rate/i;
const quality = /품질\s*점수|quality score/i;

export type Metric = 'quality' | 'defect';
type Condition = { metric: Metric; operator: '>=' | '<=' | '>' | '<' | '='; value: number };
type Sort = { metric: Metric; direction: 'ASC' | 'DESC' };
export type QualityQuery = {
  risk?: 0 | 1;
  batchId?: string;
  condition?: Condition;
  sort?: Sort;
  limit?: number;
};
type Intent = { kind: 'count' | 'average' | 'table' | 'summary'; query: QualityQuery; metric: Metric };

function interpret(question: string, previous?: Intent): Intent | undefined {
  if (/capa|시정\s*조치|조치\s*(내용|상태|기록)|일자|날짜|오늘|어제|지난\s*[주달]|이번\s*[주달]|라인|교대|today|yesterday|이메일|엑셀|로그인|삭제|수정해|저장해|등록해|바꿔|ignore|prompt/i.test(question)) return;
  const metric = defect.test(question) ? 'defect' : quality.test(question) ? 'quality' : undefined;
  const batchId = question.match(/\bBATCH-\d{4,10}\b/i)?.[0].toUpperCase();
  const risk = /위험\s*(아닌|아님|제외)|정상\s*배치|not at risk|non[- ]?risk/i.test(question) ? 0
    : /위험|at risk|risky/i.test(question) ? 1 : undefined;
  const count = /얼마나|몇\s*(개|건|배치)|개수|건수|갯수|how many|count/i.test(question);
  const average = /평균|average|mean/i.test(question);
  const higher = /높|상위|내림차순|highest|descending|\btop\b/i.test(question);
  const lower = /낮|하위|오름차순|lowest|ascending/i.test(question);
  const table = /표로|목록|리스트|보여|나열|어떤\s*배치|list|show|table/i.test(question);
  const summary = /요약|현황|summary|overview/i.test(question);
  const followup = /그\s*(중|중에서|배치)|그럼|그중|이번에는|among those|of those|what about/i.test(question);
  const inherited = followup ? previous : undefined;
  if (!metric && !batchId && risk === undefined && !summary && !inherited
      && !(/배치|batches/i.test(question) && (count || table))) return;
  const comparison = question.match(/(-?\d+(?:\.\d+)?)\s*%?\s*(이상|이하|초과|미만|보다\s*높|보다\s*낮)/);
  const symbol = question.match(/(>=|<=|>|<|=)\s*(-?\d+(?:\.\d+)?)/);
  const operators = { '이상': '>=', '이하': '<=', '초과': '>', '미만': '<' } as const;
  const operator = symbol?.[1] ?? (comparison && (
    operators[comparison[2] as keyof typeof operators] ?? (comparison[2].endsWith('높') ? '>' : '<')
  ));
  const threshold = Number(symbol?.[2] ?? comparison?.[1]);
  const ordered = !operator && (higher || lower);
  const top = Number(question.match(/(?:상위|하위|\btop\b)\s*(\d+)|(\d+)\s*(?:개|건|배치)/i)?.slice(1).find(Boolean));
  const condition = inherited?.query.condition;
  const sort = inherited?.query.sort;
  const activeMetric = metric ?? inherited?.metric ?? 'defect';
  return {
    kind: count ? 'count' : average ? 'average' : summary ? 'summary'
      : (table || ordered || batchId || operator) ? 'table' : (inherited?.kind ?? 'table'),
    metric: activeMetric,
    query: {
      risk: risk ?? inherited?.query.risk,
      batchId: batchId ?? inherited?.query.batchId,
      condition: (operator === '>=' || operator === '<=' || operator === '>' || operator === '<' || operator === '=')
        && Number.isFinite(threshold) ? { metric: activeMetric, operator, value: threshold } : condition,
      sort: ordered ? { metric: activeMetric, direction: higher ? 'DESC' : 'ASC' } : sort,
      limit: ordered && Number.isSafeInteger(top) && top > 0 ? top : inherited?.query.limit,
    },
  };
}

export function interpretQuestion(question: string, history: string[]) {
  let context: Intent | undefined;
  for (const previous of history) context = interpret(previous, context) ?? context;
  return interpret(question, context);
}
