import type { Lang } from '../../i18n';
import {
  Arrow,
  Box,
  Label,
  R,
  Stack,
  Step,
  Zone,
  type DiagramRender,
  type StyledLine,
} from './figures';

type ContextCopy = {
  ticket: readonly StyledLine[];
  codeZone: string;
  codeRouteZone: string;
  buildReq: readonly StyledLine[];
  mBuildReq: readonly StyledLine[];
  reqLabel: string;
  modelZone: string;
  extract: readonly StyledLine[];
  mExtract: readonly StyledLine[];
  lookup: readonly StyledLine[];
  catalog: readonly StyledLine[];
  queue: readonly StyledLine[];
};

const CONTEXT_COPY: Record<Lang, ContextCopy> = {
  ru: {
    ticket: [['Тикет поддержки', 'h'], ['текст проблемы', 'm']],
    codeZone: 'Код приложения (workflow)',
    codeRouteZone: 'Код приложения: маршрут',
    buildReq: [['Сборка запроса', 'h'], ['текст + схема', 'm']],
    mBuildReq: ['Запрос: текст + схема'],
    reqLabel: 'текст + схема',
    modelZone: 'Модель',
    extract: [['Извлечение', 'h'], ['JSON-схема', 'm']],
    mExtract: [['Извлечение полей', 'h'], ['по JSON-схеме', 'm']],
    lookup: [['Поиск владельца', 'h'], ['по component', 'c']],
    catalog: [['Каталог', 'h'], ['владельцы', 'm']],
    queue: [['Очередь команды', 'h'], ['маршрут в коде', 'm']],
  },
  en: {
    ticket: [['Support ticket', 'h'], ['problem text', 'm']],
    codeZone: 'Application code (workflow)',
    codeRouteZone: 'Application code: routing',
    buildReq: [['Build request', 'h'], ['text + schema', 'm']],
    mBuildReq: ['Request: text + schema'],
    reqLabel: 'text + schema',
    modelZone: 'Model',
    extract: [['Extraction', 'h'], ['JSON schema', 'm']],
    mExtract: [['Field extraction', 'h'], ['by JSON schema', 'm']],
    lookup: [['Owner lookup', 'h'], ['by component', 'c']],
    catalog: [['Catalog', 'h'], ['owners', 'm']],
    queue: [['Team queue', 'h'], ['routed in code', 'm']],
  },
};

export function renderContext(lang: Lang, w: number, prefix: string): DiagramRender {
  const c = CONTEXT_COPY[lang];
  const mobile = w < 600;
  const tiny = w < 340;
  const f = mobile ? (tiny ? 12 : 13) : 14;
  const hf = mobile ? (tiny ? 12 : 14) : 15;
  const lh = f + 5;

  if (mobile) {
    const cx = R(w / 2);
    const inW = w - 36;
    const leftW = R(inW * 0.56);
    const gap = 16;
    const rightW = inW - leftW - gap;
    const rightX = 18 + leftW + gap;
    const lookupCx = 18 + R(leftW / 2);

    return {
      height: 468,
      content: (
        <>
          <Box x={18} y={8} w={inW} h={44} lines={c.ticket} tone="bx" size={f} r={4} />

          <Zone x={8} y={70} w={w - 16} h={72} title={c.codeZone} titleSize={hf} />
          <Box x={18} y={96} w={inW} h={36} lines={c.mBuildReq} tone="bx" size={f} />

          <Step step={1}>
            <Arrow points={[[cx, 52], [cx, 68]]} prefix={prefix} />
            <Arrow points={[[24, 132], [24, 174]]} prefix={prefix} />
            <Label x={34} y={160} text={c.reqLabel} tone="t" size={f} anchor="start" />
          </Step>

          <Zone x={8} y={176} w={w - 16} h={76} title={c.modelZone} titleSize={hf} />
          <Box x={18} y={202} w={inW} h={40} lines={c.mExtract} tone="bg" size={f} />

          <Step step={2}>
            <Arrow points={[[24, 242], [24, 286]]} prefix={prefix} ret />
            <Label x={34} y={270} text="{ component, summary }" tone="c" size={f} anchor="start" />
          </Step>

          <Zone x={8} y={288} w={w - 16} h={172} title={c.codeRouteZone} titleSize={hf} />
          <Box x={18} y={316} w={leftW} h={56} lines={c.lookup} tone="gt" size={f} />
          <Box x={rightX} y={316} w={rightW} h={56} lines={c.catalog} tone="bg" size={f} />

          <Step step={3}>
            <Arrow points={[[rightX, 344], [18 + leftW + 2, 344]]} prefix={prefix} ret />
          </Step>

          <Step step={4}>
            <Arrow points={[[lookupCx, 372], [lookupCx, 398]]} prefix={prefix} />
            <Box x={18} y={400} w={inW} h={48} lines={c.queue} tone="bg" size={f} />
          </Step>
        </>
      ),
    };
  }

  const codeX = 12;
  const codeW = R(w * 0.54);
  const modelX = R(w * 0.76);
  const modelW = w - modelX - 12;
  const gapMid = R((codeX + codeW + modelX) / 2);
  const inX = codeX + 14;
  const inW = codeW - 28;
  const innerGap = 18;
  const catW = R(inW * 0.36);
  const lookupW = inW - catW - innerGap;
  const lookupX = inX + catW + innerGap;
  const lookupCx = lookupX + R(lookupW / 2);
  const ticketW = Math.min(240, codeW);

  return {
    height: 382,
    content: (
      <>
        <Box x={codeX} y={10} w={ticketW} h={48} lines={c.ticket} tone="bx" size={f} r={4} />

        <Zone x={codeX} y={84} w={codeW} h={286} title={c.codeZone} titleSize={hf} />
        <Box x={inX} y={116} w={inW} h={54} lines={c.buildReq} tone="bx" size={f} />
        <Box x={inX} y={206} w={catW} h={62} lines={c.catalog} tone="bg" size={f} />
        <Box x={lookupX} y={206} w={lookupW} h={62} lines={c.lookup} tone="gt" size={f} />
        <Box x={inX} y={304} w={inW} h={52} lines={c.queue} tone="bg" size={f} />

        <Zone x={modelX} y={84} w={modelW} h={184} title={c.modelZone} titleSize={hf} align="middle" />
        <Box x={modelX + 12} y={120} w={modelW - 24} h={132} lines={c.extract} tone="bg" size={f} r={4} />

        <Step step={1}>
          <Arrow points={[[codeX + R(ticketW / 2), 58], [codeX + R(ticketW / 2), 82]]} prefix={prefix} />
          <Label x={gapMid} y={132} text={c.reqLabel} tone="t" size={f} anchor="middle" />
          <Arrow points={[[inX + inW, 142], [modelX + 10, 142]]} prefix={prefix} />
        </Step>

        <Step step={2}>
          <Stack
            x={gapMid}
            y={202}
            lines={[['{ component,', 'c'], ['summary }', 'c']]}
            size={f}
            anchor="middle"
            lineHeight={lh}
          />
          <Arrow points={[[modelX + 12, 232], [inX + inW + 2, 232]]} prefix={prefix} ret />
        </Step>

        <Step step={3}>
          <Arrow points={[[inX + catW, 237], [lookupX - 2, 237]]} prefix={prefix} ret />
        </Step>

        <Step step={4}>
          <Arrow points={[[lookupCx, 268], [lookupCx, 302]]} prefix={prefix} />
        </Step>
      </>
    ),
  };
}

type RagCopy = {
  mIndexZone: string;
  dIndexZone: string;
  docs: readonly StyledLine[];
  mDocs: readonly StyledLine[];
  chunks: readonly StyledLine[];
  index: readonly StyledLine[];
  mQueryZone: string;
  dQueryZone: string;
  ticket: readonly StyledLine[];
  mTicket: readonly StyledLine[];
  queryLabel: string;
  retrieval: readonly StyledLine[];
  mRetrieval: readonly StyledLine[];
  qLabel: string;
  excerptsLabel: string;
  context: readonly StyledLine[];
  mContext: readonly StyledLine[];
  llm: readonly StyledLine[];
  mLlm: readonly StyledLine[];
  reply: readonly StyledLine[];
};

const RAG_COPY: Record<Lang, RagCopy> = {
  ru: {
    mIndexZone: 'Обновление документации',
    dIndexZone: 'При обновлении документации (индексация)',
    docs: [['Документация', 'h'], ['руководства', 'm']],
    mDocs: [['Документация', 'h']],
    chunks: [['Фрагменты', 'h'], ['ссылка, версия, права', 'm']],
    index: [['Индекс', 'h'], ['векторы + текст', 'm']],
    mQueryZone: 'При поступлении тикета',
    dQueryZone: 'При поступлении тикета (RAG)',
    ticket: [['Вопрос из тикета', 'h'], ['вопрос + версия', 'm']],
    mTicket: [['Вопрос из тикета', 'h']],
    queryLabel: 'запрос',
    retrieval: [['Поиск', 'h'], ['права и версия', 'p'], ['векторы + текст', 'm']],
    mRetrieval: [['Поиск (retrieval)', 'h'], ['права и версия', 'p']],
    qLabel: 'вопрос',
    excerptsLabel: 'выдержки',
    context: [['Контекст вызова', 'h'], ['вопрос + выдержки', 'm']],
    mContext: [['Вопрос + выдержки', 'h']],
    llm: [['LLM', 'h'], ['генерация ответа', 'm']],
    mLlm: [['LLM: генерация', 'h']],
    reply: [['Ответ + ссылка', 'h'], ['из метаданных', 'm']],
  },
  en: {
    mIndexZone: 'Docs update (indexing)',
    dIndexZone: 'When docs update (indexing)',
    docs: [['Documentation', 'h'], ['manuals', 'm']],
    mDocs: [['Documentation', 'h']],
    chunks: [['Chunks', 'h'], ['link, version, access', 'm']],
    index: [['Index', 'h'], ['vectors + text', 'm']],
    mQueryZone: 'When a ticket arrives',
    dQueryZone: 'When a ticket arrives (RAG)',
    ticket: [['Ticket question', 'h'], ['question + version', 'm']],
    mTicket: [['Ticket question', 'h']],
    queryLabel: 'query',
    retrieval: [['Retrieval', 'h'], ['access & version', 'p'], ['vectors + text', 'm']],
    mRetrieval: [['Retrieval', 'h'], ['access & version', 'p']],
    qLabel: 'question',
    excerptsLabel: 'excerpts',
    context: [['Call context', 'h'], ['question + excerpts', 'm']],
    mContext: [['Question + excerpts', 'h']],
    llm: [['LLM', 'h'], ['generate reply', 'm']],
    mLlm: [['LLM: generate', 'h']],
    reply: [['Reply + link', 'h'], ['from metadata', 'm']],
  },
};

export function renderRag(lang: Lang, w: number, prefix: string): DiagramRender {
  const c = RAG_COPY[lang];
  const mobile = w < 600;
  const tiny = w < 340;
  const f = mobile ? (tiny ? 12 : 13) : 14;
  const hf = mobile ? (tiny ? 12 : 14) : 15;

  if (mobile) {
    const bx = 26;
    const bw = w - 52;
    const cx = bx + R(bw / 2);

    return {
      height: 562,
      content: (
        <>
          <Zone x={8} y={8} w={w - 16} h={198} title={c.mIndexZone} titleSize={hf} />
          <Box x={bx} y={36} w={bw} h={34} lines={c.mDocs} tone="bx" size={f} />
          <Box x={bx} y={90} w={bw} h={44} lines={c.chunks} tone="bg" size={f} />
          <Box x={bx} y={154} w={bw} h={42} lines={c.index} tone="bg" size={f} />

          <Step step={1}>
            <Arrow points={[[cx, 70], [cx, 88]]} prefix={prefix} />
            <Arrow points={[[cx, 134], [cx, 152]]} prefix={prefix} />
          </Step>

          <Zone x={8} y={224} w={w - 16} h={330} title={c.mQueryZone} titleSize={hf} />
          <Box x={bx} y={252} w={bw} h={36} lines={c.mTicket} tone="bx" size={f} />
          <Box x={bx} y={310} w={bw} h={48} lines={c.mRetrieval} tone="gt" size={f} />
          <Box x={bx} y={382} w={bw} h={38} lines={c.mContext} tone="bx" size={f} />
          <Box x={bx} y={442} w={bw} h={36} lines={c.mLlm} tone="bg" size={f} />
          <Box x={bx} y={498} w={bw} h={44} lines={c.reply} tone="bg" size={f} />

          <Step step={2}>
            <Arrow
              points={[
                [bx + bw, 175],
                [w - 14, 175],
                [w - 14, 334],
                [bx + bw + 2, 334],
              ]}
              prefix={prefix}
              ret
            />
            <Arrow points={[[cx, 288], [cx, 308]]} prefix={prefix} />
          </Step>

          <Step step={3}>
            <Arrow points={[[bx, 270], [14, 270], [14, 401], [bx - 2, 401]]} prefix={prefix} />
            <Arrow points={[[cx, 358], [cx, 380]]} prefix={prefix} />
          </Step>

          <Step step={4}>
            <Arrow points={[[cx, 420], [cx, 440]]} prefix={prefix} />
            <Arrow points={[[cx, 478], [cx, 496]]} prefix={prefix} />
          </Step>
        </>
      ),
    };
  }

  const gap = 30;
  const bw = Math.floor((w - 48 - gap * 2) / 3);
  const x1 = 24;
  const x2 = x1 + bw + gap;
  const x3 = x2 + bw + gap;
  const cx1 = x1 + R(bw / 2);
  const cx3 = x3 + R(bw / 2);

  return {
    height: 416,
    content: (
      <>
        <Zone x={10} y={8} w={w - 20} h={114} title={c.dIndexZone} titleSize={hf} />
        <Box x={x1} y={42} w={bw} h={64} lines={c.docs} tone="bx" size={f} />
        <Box x={x2} y={42} w={bw} h={64} lines={c.chunks} tone="bg" size={f} />
        <Box x={x3} y={42} w={bw} h={64} lines={c.index} tone="bg" size={f} />

        <Step step={1}>
          <Arrow points={[[x1 + bw, 74], [x2 - 2, 74]]} prefix={prefix} />
          <Arrow points={[[x2 + bw, 74], [x3 - 2, 74]]} prefix={prefix} />
        </Step>

        <Zone x={10} y={150} w={w - 20} h={256} title={c.dQueryZone} titleSize={hf} />
        <Box x={x1} y={186} w={bw} h={72} lines={c.ticket} tone="bx" size={f} />
        <Box x={x3} y={186} w={bw} h={72} lines={c.retrieval} tone="gt" size={f} />

        <Box x={x1} y={314} w={bw} h={72} lines={c.context} tone="bx" size={f} />
        <Box x={x2} y={314} w={bw} h={72} lines={c.llm} tone="bg" size={f} />
        <Box x={x3} y={314} w={bw} h={72} lines={c.reply} tone="bg" size={f} />

        <Step step={2}>
          <Arrow points={[[cx3, 106], [cx3, 184]]} prefix={prefix} ret />
          <Label x={R((x1 + bw + x3) / 2)} y={214} text={c.queryLabel} tone="t" size={f} anchor="middle" />
          <Arrow points={[[x1 + bw, 222], [x3 - 2, 222]]} prefix={prefix} />
        </Step>

        <Step step={3}>
          <Label x={cx1 - 8} y={292} text={c.qLabel} tone="m" size={f} anchor="end" />
          <Arrow points={[[cx1, 258], [cx1, 312]]} prefix={prefix} />
          <Label x={x2 + R(bw / 2)} y={276} text={c.excerptsLabel} tone="m" size={f} anchor="middle" />
          <Arrow
            points={[
              [cx3, 258],
              [cx3, 286],
              [cx1 + 26, 286],
              [cx1 + 26, 312],
            ]}
            prefix={prefix}
            ret
          />
        </Step>

        <Step step={4}>
          <Arrow points={[[x1 + bw, 350], [x2 - 2, 350]]} prefix={prefix} />
          <Arrow points={[[x2 + bw, 350], [x3 - 2, 350]]} prefix={prefix} />
        </Step>
      </>
    ),
  };
}

type HarnessCopy = {
  mTask: readonly StyledLine[];
  dTask: readonly StyledLine[];
  zone: string;
  mCtx: readonly StyledLine[];
  dCtx: readonly StyledLine[];
  ctxLabel: string;
  mModel: readonly StyledLine[];
  dModel: readonly StyledLine[];
  actLabel: string;
  check: readonly StyledLine[];
  allowedLabel: string;
  sandbox: readonly StyledLine[];
  mResultLabel: string;
  dResultLabel: readonly StyledLine[];
  finalLabel: string;
  exitReply: readonly StyledLine[];
  mStop: readonly StyledLine[];
  dStop: readonly StyledLine[];
};

const HARNESS_COPY: Record<Lang, HarnessCopy> = {
  ru: {
    mTask: ['Приложение: задача'],
    dTask: [['Приложение', 'h'], ['задача', 'm']],
    zone: 'Харнесс (цикл агента)',
    mCtx: [['Харнесс: контекст', 'h']],
    dCtx: [['Сбор контекста', 'h'], ['история и результат', 'm']],
    ctxLabel: 'контекст',
    mModel: [['Модель: выбор шага', 'h'], 'действие или ответ'],
    dModel: [['Модель', 'h'], ['выбор шага', 'p']],
    actLabel: 'действие',
    check: [['Проверка действия', 'h'], ['права и бюджет', 'p']],
    allowedLabel: 'разрешено',
    sandbox: [['Песочница', 'h'], ['инструменты', 'm']],
    mResultLabel: 'результат в контекст',
    dResultLabel: [['результат', 'm'], ['в контекст', 'm']],
    finalLabel: 'финальный текст',
    exitReply: [['Выход: ответ', 'p'], 'в приложение'],
    mStop: [['Остановка', 'h'], ['нет доступа', 'm'], ['или лимит', 'm']],
    dStop: [['Остановка цикла', 'h'], ['нет доступа', 'm'], ['или лимит', 'm']],
  },
  en: {
    mTask: ['App: task'],
    dTask: [['App', 'h'], ['task', 'm']],
    zone: 'Harness (agent loop)',
    mCtx: [['Harness: context', 'h']],
    dCtx: [['Build context', 'h'], ['history & result', 'm']],
    ctxLabel: 'context',
    mModel: [['Model: next step', 'h'], 'action or reply'],
    dModel: [['Model', 'h'], ['next step', 'p']],
    actLabel: 'action',
    check: [['Action check', 'h'], ['permissions & budget', 'p']],
    allowedLabel: 'allowed',
    sandbox: [['Sandbox', 'h'], ['tools', 'm']],
    mResultLabel: 'tool result to context',
    dResultLabel: [['tool result', 'm'], ['to context', 'm']],
    finalLabel: 'final text',
    exitReply: [['Exit: reply', 'p'], 'to app'],
    mStop: [['Stop', 'h'], ['no access', 'm'], ['or time limit', 'm']],
    dStop: [['Stop', 'h'], ['no access', 'm'], ['or time limit', 'm']],
  },
};

export function renderHarness(lang: Lang, w: number, prefix: string): DiagramRender {
  const c = HARNESS_COPY[lang];
  const mobile = w < 600;
  const tiny = w < 340;
  const f = mobile ? (tiny ? 12 : 13) : 14;
  const hf = mobile ? (tiny ? 12 : 14) : 15;
  const lh = f + 5;

  if (mobile) {
    const bx = 28;
    const bw = w - 64;
    const cx = bx + R(bw / 2);
    const leftX = 8;
    const gap = 10;
    const ew = Math.floor((w - leftX - gap - 22) / 2);
    const ex2 = leftX + ew + gap;
    const rEnd = ex2 + ew;
    const ir = w - 24;
    const or = w - 10;

    return {
      height: 482,
      content: (
        <>
          <Box x={bx} y={6} w={bw} h={30} lines={c.mTask} tone="bx" size={f} />
          <Box x={bx} y={54} w={bw} h={36} lines={c.mCtx} tone="bg" size={f} />
          <Box x={bx} y={116} w={bw} h={48} lines={c.mModel} tone="bx" size={f} r={4} />
          <Box x={bx} y={192} w={bw} h={52} lines={c.check} tone="gt" size={f} />
          <Box x={bx} y={272} w={bw} h={48} lines={c.sandbox} tone="bg" size={f} r={4} />

          <Box x={leftX} y={408} w={ew} h={64} lines={c.mStop} tone="bx" size={f} />
          <Box x={ex2} y={408} w={ew} h={64} lines={c.exitReply} tone="bg" size={f} />

          <Step step={1}>
            <Arrow points={[[cx, 36], [cx, 52]]} prefix={prefix} />
            <Label x={cx + 8} y={108} text={c.ctxLabel} tone="t" size={f} anchor="start" />
            <Arrow points={[[cx, 90], [cx, 114]]} prefix={prefix} />
          </Step>

          <Step step={2}>
            <Label x={cx + 8} y={182} text={c.actLabel} tone="t" size={f} anchor="start" />
            <Arrow points={[[cx, 164], [cx, 190]]} prefix={prefix} />
            <Label x={cx + 8} y={262} text={c.allowedLabel} tone="t" size={f} anchor="start" />
            <Arrow points={[[cx, 244], [cx, 270]]} prefix={prefix} />
          </Step>

          <Step step={3}>
            <Arrow
              points={[
                [cx, 320],
                [cx, 338],
                [14, 338],
                [14, 72],
                [bx - 2, 72],
              ]}
              prefix={prefix}
              ret
            />
            <Label x={24} y={358} text={c.mResultLabel} tone="m" size={f} anchor="start" />
          </Step>

          <Step step={4}>
            <Arrow
              points={[
                [bx + bw, 218],
                [ir, 218],
                [ir, 388],
                [leftX + R(ew / 2), 388],
                [leftX + R(ew / 2), 406],
              ]}
              prefix={prefix}
              ret
            />
            <Arrow
              points={[
                [bx + bw, 140],
                [or, 140],
                [or, 440],
                [rEnd + 2, 440],
              ]}
              prefix={prefix}
              ret
            />
          </Step>
        </>
      ),
    };
  }

  const pW = R(w * 0.16);
  const hX = R(w * 0.225);
  const hW = R(w * 0.39);
  const mX = R(w * 0.74);
  const mW = w - mX - 12;
  const hM = hX + R(hW / 2);
  const gM = R((hX + hW + mX) / 2);
  const sbW = Math.min(224, hW);

  return {
    height: 424,
    content: (
      <>
        <Zone x={hX} y={12} w={hW} h={256} title={c.zone} titleSize={hf} />
        <Box x={12} y={16} w={pW} h={48} lines={c.dTask} tone="bx" size={f} r={4} />
        <Box x={hX + 14} y={44} w={hW - 28} h={54} lines={c.dCtx} tone="bg" size={f} />
        <Box x={hX + 14} y={176} w={hW - 28} h={58} lines={c.check} tone="gt" size={f} />
        <Box x={mX} y={44} w={mW} h={100} lines={c.dModel} tone="bg" size={f} r={4} />
        <Box x={mX} y={204} w={mW} h={56} lines={c.exitReply} tone="bg" size={f} />
        <Box x={mX} y={340} w={mW} h={70} lines={c.dStop} tone="bx" size={f} />
        <Box x={hM - R(sbW / 2)} y={346} w={sbW} h={60} lines={c.sandbox} tone="bg" size={f} r={4} />

        <Step step={1}>
          <Arrow points={[[12 + pW, 50], [hX + 12, 50]]} prefix={prefix} />
          <Label x={gM} y={62} text={c.ctxLabel} tone="t" size={f} anchor="middle" />
          <Arrow points={[[hX + hW - 14, 70], [mX - 2, 70]]} prefix={prefix} />
        </Step>

        <Step step={2}>
          <Label x={gM} y={116} text={c.actLabel} tone="t" size={f} anchor="middle" />
          <Arrow
            points={[
              [mX, 124],
              [gM, 124],
              [gM, 194],
              [hX + hW - 12, 194],
            ]}
            prefix={prefix}
            ret
          />
          <Arrow points={[[hM, 234], [hM, 344]]} prefix={prefix} />
          <Label x={hM + 10} y={294} text={c.allowedLabel} tone="t" size={f} anchor="start" />
        </Step>

        <Step step={3}>
          <Arrow
            points={[
              [hM - R(sbW / 2), 376],
              [22, 376],
              [22, 84],
              [hX + 12, 84],
            ]}
            prefix={prefix}
            ret
          />
          <Stack x={34} y={208} lines={c.dResultLabel} size={f} anchor="start" lineHeight={lh} />
        </Step>

        <Step step={4}>
          <Label x={mX + mW - 22} y={178} text={c.finalLabel} tone="m" size={f} anchor="end" />
          <Arrow points={[[mX + mW - 14, 144], [mX + mW - 14, 202]]} prefix={prefix} ret />
          <Arrow
            points={[
              [hX + hW - 14, 224],
              [gM, 224],
              [gM, 376],
              [mX - 2, 376],
            ]}
            prefix={prefix}
            ret
          />
        </Step>
      </>
    ),
  };
}

type OrchestrationCopy = {
  coordTop: readonly StyledLine[];
  dispatchLabel: string;
  mPyZone: string;
  dPyZone: string;
  pyAgent: readonly StyledLine[];
  pyCheck: readonly StyledLine[];
  mJavaZone: string;
  dJavaZone: string;
  javaAgent: readonly StyledLine[];
  javaCheck: readonly StyledLine[];
  returnLabel: string;
  coordBottom: readonly StyledLine[];
};

const ORCH_COPY: Record<Lang, OrchestrationCopy> = {
  ru: {
    coordTop: [['Координатор', 'h'], ['версия API и цели', 'm']],
    dispatchLabel: 'копия + цель',
    mPyZone: 'Python',
    dPyZone: 'Ветка Python',
    pyAgent: [['Агент Python', 'h'], ['свой контекст', 'm']],
    pyCheck: [['Тесты: pytest', 'c'], ['патч + статус', 'm']],
    mJavaZone: 'Java',
    dJavaZone: 'Ветка Java',
    javaAgent: [['Агент Java', 'h'], ['свой контекст', 'm']],
    javaCheck: [['Сборка и типы', 'h'], ['патч + статус', 'm']],
    returnLabel: 'патч + статус',
    coordBottom: [['Сбор результатов', 'h'], ['доработка ветки при сбое', 'm']],
  },
  en: {
    coordTop: [['Coordinator', 'h'], ['API version & goals', 'm']],
    dispatchLabel: 'repo + goal',
    mPyZone: 'Python',
    dPyZone: 'Python branch',
    pyAgent: [['Python agent', 'h'], ['own context', 'm']],
    pyCheck: [['Run pytest', 'c'], ['patch + status', 'm']],
    mJavaZone: 'Java',
    dJavaZone: 'Java branch',
    javaAgent: [['Java agent', 'h'], ['own context', 'm']],
    javaCheck: [['Build & types', 'h'], ['patch + status', 'm']],
    returnLabel: 'patch + status',
    coordBottom: [['Collect results', 'h'], ['rework failing branch only', 'm']],
  },
};

export function renderOrchestration(lang: Lang, w: number, prefix: string): DiagramRender {
  const c = ORCH_COPY[lang];
  const compact = w < 520;
  const tiny = w < 340;
  const f = compact ? (tiny ? 12 : 13) : 14;
  const hf = compact ? (tiny ? 12 : 14) : 15;

  const pad = compact ? 6 : 16;
  const gap = compact ? 12 : 28;
  const colW = Math.floor((w - pad * 2 - gap) / 2);
  const leftX = pad;
  const rightX = w - pad - colW;
  const leftCx = leftX + R(colW / 2);
  const rightCx = rightX + R(colW / 2);
  const cx = R(w / 2);

  const inPad = compact ? 8 : 16;
  const boxW = colW - inPad * 2;
  const topW = Math.min(w - pad * 2, compact ? 236 : 320);
  const botW = Math.min(w - pad * 2, compact ? 256 : 360);

  return {
    height: 422,
    content: (
      <>
        <Box x={cx - R(topW / 2)} y={10} w={topW} h={52} lines={c.coordTop} tone="gt" size={f} r={4} />

        <Step step={1}>
          <Arrow points={[[cx - 28, 62], [cx - 28, 94], [leftCx, 94], [leftCx, 114]]} prefix={prefix} />
          <Arrow points={[[cx + 28, 62], [cx + 28, 94], [rightCx, 94], [rightCx, 114]]} prefix={prefix} />
          <Label x={cx - 38} y={84} text={c.dispatchLabel} tone="t" size={f} anchor="end" />
          <Label x={cx + 38} y={84} text={c.dispatchLabel} tone="t" size={f} anchor="start" />
        </Step>

        <Zone
          x={leftX}
          y={116}
          w={colW}
          h={188}
          title={compact ? c.mPyZone : c.dPyZone}
          titleSize={hf}
          align="middle"
        />
        <Box x={leftX + inPad} y={148} w={boxW} h={56} lines={c.pyAgent} tone="bg" size={f} />
        <Box x={leftX + inPad} y={232} w={boxW} h={58} lines={c.pyCheck} tone="bx" size={f} />

        <Zone
          x={rightX}
          y={116}
          w={colW}
          h={188}
          title={compact ? c.mJavaZone : c.dJavaZone}
          titleSize={hf}
          align="middle"
        />
        <Box x={rightX + inPad} y={148} w={boxW} h={56} lines={c.javaAgent} tone="bg" size={f} />
        <Box x={rightX + inPad} y={232} w={boxW} h={58} lines={c.javaCheck} tone="bx" size={f} />

        <Step step={2}>
          <Arrow points={[[leftCx, 204], [leftCx, 230]]} prefix={prefix} />
          <Arrow points={[[rightCx, 204], [rightCx, 230]]} prefix={prefix} />
        </Step>

        <Step step={3}>
          <Arrow points={[[leftCx, 290], [leftCx, 336], [cx - 28, 336], [cx - 28, 356]]} prefix={prefix} ret />
          <Arrow points={[[rightCx, 290], [rightCx, 336], [cx + 28, 336], [cx + 28, 356]]} prefix={prefix} ret />
          <Label x={cx} y={322} text={c.returnLabel} tone="m" size={f} anchor="middle" />
        </Step>

        <Step step={4}>
          <Box x={cx - R(botW / 2)} y={358} w={botW} h={54} lines={c.coordBottom} tone="bg" size={f} r={4} />
        </Step>
      </>
    ),
  };
}

type ServiceCopy = {
  mIdle: readonly StyledLine[];
  dIdle: string;
  event: readonly StyledLine[];
  queue: readonly StyledLine[];
  worker: readonly StyledLine[];
  state: readonly StyledLine[];
  mState: readonly StyledLine[];
  stateLabel: string;
  runLabel: string;
  coord: readonly StyledLine[];
  patchesLabel: string;
  verify: readonly StyledLine[];
  passLabel: string;
  failLabel: string;
  openPr: readonly StyledLine[];
  mOpenPr: readonly StyledLine[];
  review: readonly StyledLine[];
  mReview: readonly StyledLine[];
};

const SERVICE_COPY: Record<Lang, ServiceCopy> = {
  ru: {
    mIdle: ['Между релизами:', ['вызовов модели нет', 'm']],
    dIdle: 'Между релизами: служба ждёт событие, вызовов модели нет',
    event: [['release: published', 'c'], ['релиз API', 'm']],
    queue: [['Очередь', 'h'], ['доставка задач', 'm']],
    worker: [['Воркер', 'h'], ['ключ релиза', 'm']],
    state: [['Хранилище', 'h'], ['состояние сессий', 'm']],
    mState: [['Состояние', 'h'], ['сессий', 'm']],
    stateLabel: 'состояние',
    runLabel: 'запуск',
    coord: [['Координатор', 'h'], ['сессии Python и Java', 'm']],
    patchesLabel: 'патчи',
    verify: [['Тесты и проверка PR', 'h'], ['поиск открытого PR', 'm']],
    passLabel: 'успех',
    failLabel: 'лимит',
    openPr: [['Открыть PR', 'p'], ['если его нет', 'm']],
    mOpenPr: [['Открыть PR', 'p'], ['если его нет', 'm']],
    review: [['needs_review', 'c'], ['уведомить владельца', 'm']],
    mReview: [['needs_review', 'c'], ['уведомление', 'm']],
  },
  en: {
    mIdle: ['Between releases:', ['no model calls', 'm']],
    dIdle: 'Between releases: service waits for events, no model calls',
    event: [['release: published', 'c'], ['API release', 'm']],
    queue: [['Job queue', 'h'], ['retry delivery', 'm']],
    worker: [['Worker', 'h'], ['release key', 'm']],
    state: [['State store', 'h'], ['session state', 'm']],
    mState: [['State store', 'h'], ['checkpoints', 'm']],
    stateLabel: 'state',
    runLabel: 'run',
    coord: [['Coordinator', 'h'], ['Python & Java runs', 'm']],
    patchesLabel: 'patches',
    verify: [['Tests & PR check', 'h'], ['find existing PR', 'm']],
    passLabel: 'pass',
    failLabel: 'timeout',
    openPr: [['Open PR', 'p'], ['if none exists', 'm']],
    mOpenPr: [['Open PR', 'p'], ['if none exists', 'm']],
    review: [['needs_review', 'c'], ['notify owner', 'm']],
    mReview: [['needs_review', 'c'], ['notify owner', 'm']],
  },
};

export function renderService(lang: Lang, w: number, prefix: string): DiagramRender {
  const c = SERVICE_COPY[lang];
  const mobile = w < 600;
  const tiny = w < 340;
  const f = mobile ? (tiny ? 12 : 13) : 14;

  if (mobile) {
    const pad = 10;
    const inW = w - pad * 2;
    const cx = R(w / 2);
    const workerW = R(inW * 0.5);
    const midGap = 20;
    const stateW = inW - workerW - midGap;
    const stateX = pad + workerW + midGap;
    const workerCx = pad + R(workerW / 2);

    const outGap = 10;
    const ew = Math.floor((w - 16 - outGap) / 2);
    const leftOutX = 8;
    const rightOutX = leftOutX + ew + outGap;
    const leftOutCx = leftOutX + R(ew / 2);
    const rightOutCx = rightOutX + R(ew / 2);

    return {
      height: 518,
      content: (
        <>
          <Zone x={8} y={6} w={w - 16} h={46} />
          <Stack
            x={cx}
            y={23}
            lines={c.mIdle}
            size={f}
            anchor="middle"
            lineHeight={f + 5}
          />

          <Box x={pad} y={64} w={inW} h={46} lines={c.event} tone="gt" size={f} r={4} />
          <Box x={pad} y={130} w={inW} h={42} lines={c.queue} tone="bx" size={f} />

          <Box x={pad} y={194} w={workerW} h={52} lines={c.worker} tone="bg" size={f} />
          <Box x={stateX} y={194} w={stateW} h={52} lines={c.mState} tone="bx" size={f} />

          <Box x={pad} y={270} w={inW} h={50} lines={c.coord} tone="bg" size={f} />
          <Box x={pad} y={344} w={inW} h={54} lines={c.verify} tone="gt" size={f} />

          <Box x={leftOutX} y={448} w={ew} h={60} lines={c.mOpenPr} tone="bg" size={f} />
          <Box x={rightOutX} y={448} w={ew} h={60} lines={c.mReview} tone="bx" size={f} />

          <Step step={1}>
            <Arrow points={[[cx, 110], [cx, 128]]} prefix={prefix} />
            <Arrow points={[[workerCx, 172], [workerCx, 192]]} prefix={prefix} />
          </Step>

          <Step step={2}>
            <Arrow points={[[pad + workerW, 212], [stateX - 2, 212]]} prefix={prefix} />
            <Arrow points={[[stateX, 228], [pad + workerW + 2, 228]]} prefix={prefix} ret />
            <Arrow points={[[workerCx, 246], [workerCx, 268]]} prefix={prefix} />
          </Step>

          <Step step={3}>
            <Arrow points={[[cx, 320], [cx, 342]]} prefix={prefix} />
          </Step>

          <Step step={4}>
            <Arrow points={[[cx - 24, 398], [cx - 24, 430], [leftOutCx, 430], [leftOutCx, 446]]} prefix={prefix} />
            <Arrow points={[[cx + 24, 398], [cx + 24, 430], [rightOutCx, 430], [rightOutCx, 446]]} prefix={prefix} ret />
            <Label x={leftOutCx} y={420} text={c.passLabel} tone="p" size={f} anchor="middle" />
            <Label x={rightOutCx} y={420} text={c.failLabel} tone="m" size={f} anchor="middle" />
          </Step>
        </>
      ),
    };
  }

  const gap1 = 36;
  const col1W = R(w * 0.28);
  const col2W = R(w * 0.24);
  const col3W = w - 24 - col1W - col2W - gap1 * 2;
  const x1 = 12;
  const x2 = x1 + col1W + gap1;
  const x3 = x2 + col2W + gap1;

  const leftPanelW = R(w * 0.46);
  const leftCx = x1 + R(leftPanelW / 2);
  const rightOutW = Math.max(180, col3W + 20);
  const rightOutX = w - 12 - rightOutW;
  const branchX = R((x1 + leftPanelW + rightOutX) / 2);

  return {
    height: 422,
    content: (
      <>
        <Zone x={12} y={8} w={w - 24} h={34} />
        <Label x={R(w / 2)} y={25} text={c.dIdle} tone="m" size={f} anchor="middle" baseline="central" />

        <Box x={x1} y={62} w={col1W} h={64} lines={c.event} tone="gt" size={f} r={4} />
        <Box x={x2} y={62} w={col2W} h={64} lines={c.queue} tone="bx" size={f} />
        <Box x={x3} y={62} w={col3W} h={64} lines={c.worker} tone="bg" size={f} />

        <Box x={x1} y={178} w={leftPanelW} h={66} lines={c.coord} tone="bg" size={f} />
        <Box x={x3} y={178} w={col3W} h={66} lines={c.state} tone="bx" size={f} />

        <Box x={x1} y={310} w={leftPanelW} h={68} lines={c.verify} tone="gt" size={f} />
        <Box x={rightOutX} y={282} w={rightOutW} h={56} lines={c.openPr} tone="bg" size={f} />
        <Box x={rightOutX} y={356} w={rightOutW} h={56} lines={c.review} tone="bx" size={f} />

        <Step step={1}>
          <Arrow points={[[x1 + col1W, 94], [x2 - 2, 94]]} prefix={prefix} />
          <Arrow points={[[x2 + col2W, 94], [x3 - 2, 94]]} prefix={prefix} />
        </Step>

        <Step step={2}>
          <Arrow points={[[x3 + R(col3W * 0.28), 126], [x3 + R(col3W * 0.28), 176]]} prefix={prefix} />
          <Arrow points={[[x3 + R(col3W * 0.48), 178], [x3 + R(col3W * 0.48), 128]]} prefix={prefix} ret />
          <Label x={x3 + R(col3W * 0.52) + 6} y={156} text={c.stateLabel} tone="m" size={f} anchor="start" />

          <Arrow
            points={[
              [x3, 114],
              [x3 - 34, 114],
              [x3 - 34, 211],
              [x1 + leftPanelW + 2, 211],
            ]}
            prefix={prefix}
          />
          <Label x={x3 - 42} y={168} text={c.runLabel} tone="t" size={f} anchor="end" />
        </Step>

        <Step step={3}>
          <Arrow points={[[leftCx, 244], [leftCx, 308]]} prefix={prefix} />
          <Label x={leftCx + 10} y={280} text={c.patchesLabel} tone="m" size={f} anchor="start" />
        </Step>

        <Step step={4}>
          <Arrow
            points={[
              [x1 + leftPanelW, 330],
              [branchX, 330],
              [branchX, 310],
              [rightOutX - 2, 310],
            ]}
            prefix={prefix}
          />
          <Label x={branchX} y={300} text={c.passLabel} tone="p" size={f} anchor="middle" />

          <Arrow
            points={[
              [x1 + leftPanelW, 358],
              [branchX, 358],
              [branchX, 384],
              [rightOutX - 2, 384],
            ]}
            prefix={prefix}
            ret
          />
          <Label x={branchX} y={404} text={c.failLabel} tone="m" size={f} anchor="middle" />
        </Step>
      </>
    ),
  };
}
