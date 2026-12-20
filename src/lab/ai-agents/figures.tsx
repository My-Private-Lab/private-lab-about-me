import type { ReactNode } from 'react';
import type { Lang } from '../../i18n';
import type { ChapterId } from './article';
import styles from './Diagram.module.css';

export type TextTone = 't' | 'h' | 'm' | 'c' | 'p';
export type BoxTone = 'bx' | 'bg' | 'gt';
export type Anchor = 'start' | 'middle' | 'end';
export type StyledLine = string | readonly [text: string, tone: TextTone];
export type Point = readonly [x: number, y: number];
export type StepIndex = 1 | 2 | 3 | 4;

export type DiagramMeta = {
  title: string;
  desc: string;
  caption: string;
};

export type DiagramRender = {
  height: number;
  content: ReactNode;
};

export const R = (value: number) => Math.round(value);

const STEP_CLASS: Record<StepIndex, string> = {
  1: styles.step1,
  2: styles.step2,
  3: styles.step3,
  4: styles.step4,
};

export function Step({ step, children }: { step: StepIndex; children: ReactNode }) {
  return <g className={STEP_CLASS[step]}>{children}</g>;
}

export function MarkerDefs({ prefix }: { prefix: string }) {
  return (
    <defs>
      <marker
        id={`${prefix}-s`}
        viewBox="0 0 10 8"
        refX="9"
        refY="4"
        markerWidth="8"
        markerHeight="6.5"
        orient="auto"
      >
        <path d="M0,0.6 L9.4,4 L0,7.4 Z" fill="var(--color-primary)" />
      </marker>
      <marker
        id={`${prefix}-r`}
        viewBox="0 0 10 8"
        refX="8.5"
        refY="4"
        markerWidth="8"
        markerHeight="6.5"
        orient="auto"
      >
        <path
          d="M1,1 L8.5,4 L1,7"
          fill="none"
          stroke="var(--color-on-surface-variant)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </marker>
    </defs>
  );
}

export function Label({
  x,
  y,
  text,
  tone = 't',
  size,
  anchor,
  baseline,
}: {
  x: number;
  y: number;
  text: string;
  tone?: TextTone;
  size: number;
  anchor?: Anchor;
  baseline?: 'central';
}) {
  return (
    <text
      x={x}
      y={y}
      className={styles[tone]}
      fontSize={size}
      textAnchor={anchor}
      dominantBaseline={baseline}
    >
      {text}
    </text>
  );
}

export function Stack({
  x,
  y,
  lines,
  size,
  anchor,
  lineHeight,
}: {
  x: number;
  y: number;
  lines: readonly StyledLine[];
  size: number;
  anchor?: Anchor;
  lineHeight?: number;
}) {
  const lh = lineHeight ?? size + 5;
  return (
    <>
      {lines.map((line, i) => {
        const [text, tone] = typeof line === 'string' ? [line, 't' as const] : line;
        return (
          <Label
            key={`${i}-${text}`}
            x={x}
            y={y + i * lh}
            text={text}
            tone={tone}
            size={size}
            anchor={anchor}
          />
        );
      })}
    </>
  );
}

export function Box({
  x,
  y,
  w,
  h,
  lines,
  tone = 'bx',
  size,
  r = 3,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  lines: readonly StyledLine[];
  tone?: BoxTone;
  size: number;
  r?: number;
}) {
  const lh = size + 5;
  const cy = y + h / 2 - ((lines.length - 1) * lh) / 2;
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={r} className={styles[tone]} />
      {lines.map((line, i) => {
        const [text, textTone] = typeof line === 'string' ? [line, 't' as const] : line;
        return (
          <Label
            key={`${i}-${text}`}
            x={x + w / 2}
            y={cy + i * lh}
            text={text}
            tone={textTone}
            size={size}
            anchor="middle"
            baseline="central"
          />
        );
      })}
    </>
  );
}

export function Zone({
  x,
  y,
  w,
  h,
  title,
  titleSize,
  align = 'start',
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  titleSize?: number;
  align?: 'start' | 'middle';
}) {
  const tx = align === 'middle' ? x + w / 2 : x + 12;
  const ty = y + (titleSize ? titleSize + 6 : 20);
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={4} className={styles.zn} />
      {title && titleSize ? (
        <Label x={tx} y={ty} text={title} tone="h" size={titleSize} anchor={align} />
      ) : null}
    </>
  );
}

export function Arrow({
  points,
  prefix,
  ret = false,
}: {
  points: readonly Point[];
  prefix: string;
  ret?: boolean;
}) {
  const pts = points.map(([px, py]) => `${px},${py}`).join(' ');
  const marker = `${prefix}-${ret ? 'r' : 's'}`;
  return (
    <polyline
      points={pts}
      className={ret ? styles.rt : styles.ar}
      markerEnd={`url(#${marker})`}
    />
  );
}

export function SeqArrow({
  x1,
  x2,
  y,
  lines,
  ret = false,
  size,
  prefix,
  lineHeight,
}: {
  x1: number;
  x2: number;
  y: number;
  lines: readonly StyledLine[];
  ret?: boolean;
  size: number;
  prefix: string;
  lineHeight?: number;
}) {
  const dir = x2 > x1 ? 1 : -1;
  const lh = lineHeight ?? size + 5;
  const mid = R((x1 + x2) / 2);
  const topY = y - 8 - (lines.length - 1) * lh;
  return (
    <>
      <Stack x={mid} y={topY} lines={lines} size={size} anchor="middle" lineHeight={lh} />
      <Arrow
        points={[
          [x1 + 4 * dir, y],
          [x2 - 5 * dir, y],
        ]}
        prefix={prefix}
        ret={ret}
      />
    </>
  );
}

export function Lifelines({
  xs,
  y1,
  y2,
  bars,
}: {
  xs: readonly number[];
  y1: number;
  y2: number;
  bars: readonly (readonly [x: number, y: number, h: number])[];
}) {
  return (
    <>
      {xs.map((x, i) => (
        <line key={`ll-${i}`} x1={x} y1={y1} x2={x} y2={y2} className={styles.ll} />
      ))}
      {bars.map(([x, y, h], i) => (
        <rect key={`bar-${i}`} x={x - 4} y={y} width={8} height={h} rx={2} className={styles.ac} />
      ))}
    </>
  );
}

export function PhaseDivider({
  x1,
  x2,
  y,
  label,
  size,
}: {
  x1: number;
  x2: number;
  y: number;
  label: string;
  size: number;
}) {
  const pillW = Math.min(x2 - x1 - 16, Math.max(96, R(label.length * (size * 0.62)) + 16));
  const mid = R((x1 + x2) / 2);
  return (
    <>
      <line x1={x1} y1={y} x2={x2} y2={y} className={styles.div} />
      <rect x={mid - R(pillW / 2)} y={y - R(size * 0.7)} width={pillW} height={size + 6} rx={3} className={styles.pill} />
      <Label x={mid} y={y} text={label} tone="m" size={size} anchor="middle" baseline="central" />
    </>
  );
}

export const diagramMeta: Record<Lang, Record<ChapterId, DiagramMeta>> = {
  ru: {
    prompt: {
      title: 'Два хода диалога про SQL и уточнение DISTINCT через API без состояния',
      desc: 'Пользователь отправляет SQL-запрос в приложение, приложение вызывает модель и сохраняет историю первого хода. Перед вторым запросом с уточнением DISTINCT приложение собирает контекст из системной инструкции, предыдущего хода и нового вопроса и снова вызывает модель.',
      caption: 'Рис. 1. Пользователь отправил только уточнение. Приложение добавило историю диалога в новый запрос к модели.',
    },
    context: {
      title: 'Маршрутизация тикета: модель извлекает поля, код находит команду',
      desc: 'Код приложения отправляет текст тикета и схему ответа в модель. Модель возвращает структурированный объект с полями component и summary. Код приложения проверяет ответ, находит владельца в каталоге и ставит тикет в очередь команды.',
      caption: 'Рис. 2. Модель извлекает component и summary. Владельца компонента находит код приложения.',
    },
    rag: {
      title: 'Индексация документации и поиск фрагментов при обработке тикета',
      desc: 'При обновлении документации индексатор разбивает её на фрагменты с метаданными и обновляет индекс. При поступлении тикета гибридный поиск отбирает выдержки по правам доступа и версии, после чего вопрос и найденные фрагменты передаются в LLM для ответа со ссылкой.',
      caption: 'Рис. 3. Документы индексируются при обновлении, а фрагменты для контекста отбираются при каждом запросе.',
    },
    tools: {
      title: 'Два вызова модели и запрос расписания через free_slots',
      desc: 'Приложение отправляет вопрос и схему инструмента free_slots в модель и получает блок tool_use с id=t1. После проверки прав приложение запрашивает календарь, получает слоты и передаёт их во второй вызов модели в блоке tool_result с полем tool_use_id=t1.',
      caption: 'Рис. 4. Приложение получает расписание между двумя вызовами модели. Поле tool_use_id связывает результат с запросом t1.',
    },
    mcp: {
      title: 'Обмен между моделью, хостом с MCP-клиентом и MCP-сервером',
      desc: 'На этапе обнаружения MCP-клиент запрашивает tools/list у сервера, а хост отбирает разрешённые схемы для модели. При вызове модель возвращает tool_use с id=t1, хост проверяет запрос, клиент отправляет tools/call с JSON-RPC id=42, получает ответ с тем же id=42 и передаёт модели tool_result с tool_use_id=t1.',
      caption: 'Рис. 5. Хост сопоставляет вызов t1 в диалоге с моделью и запрос 42 в протоколе MCP.',
    },
    harness: {
      title: 'Цикл агента с харнессом, проверкой прав и песочницей',
      desc: 'Приложение передаёт задачу в харнесс. Харнесс собирает контекст для модели, модель предлагает следующее действие или итоговый ответ. Перед запуском инструмента в песочнице харнесс проверяет права и лимит, результат инструмента возвращается в следующий контекст, а при запрете или исчерпании лимита цикл останавливается.',
      caption: 'Рис. 6. Харнесс добавляет результат инструмента в контекст следующего хода. Цикл можно остановить и без ответа модели.',
    },
    orchestration: {
      title: 'Независимые ветки обновления SDK для Python и Java',
      desc: 'Координатор фиксирует версию API и выдаёт рабочие копии и цели двум независимым агентам для Python и Java. Каждый агент ведёт свою историю, запускает свои проверки и возвращает патч со статусом координатору.',
      caption: 'Рис. 7. Агентам нужна общая версия API. История работы у каждого своя.',
    },
    service: {
      title: 'Служба обновления SDK от события release published до PR или needs_review',
      desc: 'Между релизами служба не обращается к модели. При событии release published обработчик кладёт задание в очередь, воркер сохраняет состояние и передаёт запуск координатору. После проверок и сверки существующих PR служба открывает PR только при его отсутствии и не требует прав на слияние, либо останавливается и помечает задачу статусом needs_review после исчерпания бюджета.',
      caption: 'Рис. 8. Релиз запускает обновление SDK. Между релизами служба не обращается к модели.',
    },
  },
  en: {
    prompt: {
      title: 'Two chat turns about SQL and a DISTINCT follow-up over a stateless API',
      desc: 'The user sends a SQL query to the app, which calls the model and stores turn 1 history. Before the second turn asking about DISTINCT, the app builds context from system instructions, turn 1 history and the follow-up message, then calls the model again.',
      caption: 'Fig. 1. The user sent only a short follow-up. The application added the conversation history to the new model request.',
    },
    context: {
      title: 'Ticket routing: the model extracts fields, application code finds the owner',
      desc: 'Application code sends the ticket text and output schema to the model. The model returns a structured object with component and summary fields. Application code validates it, looks up the owner in a catalog and places the ticket in the team queue.',
      caption: 'Fig. 2. The model extracts component and summary. Application code looks up the component owner.',
    },
    rag: {
      title: 'Document indexing and query-time retrieval for support tickets',
      desc: 'When documentation changes, an indexer splits it into chunks with metadata and updates the index. When a ticket arrives, hybrid retrieval filters excerpts by permissions and version, then passes the question and selected excerpts to the LLM for a reply with a source link.',
      caption: 'Fig. 3. Documents are indexed when they change, while context excerpts are selected for each ticket.',
    },
    tools: {
      title: 'Two model calls and a calendar lookup via free_slots',
      desc: 'The app sends the question and free_slots schema to the model and receives tool_use with id=t1. After checking permissions, the app queries the calendar, collects open slots and passes them into the second model call in a tool_result block with tool_use_id=t1.',
      caption: 'Fig. 4. The application queries the calendar between two model calls. The tool_use_id field ties the result to call t1.',
    },
    mcp: {
      title: 'Exchange across the model, host with MCP client and MCP server',
      desc: 'During discovery, the MCP client requests tools/list from the server and the host filters allowed schemas for the model. During invocation, the model returns tool_use with id=t1, the host checks the request, the client sends tools/call with JSON-RPC id=42, receives the response with id=42 and returns tool_result with tool_use_id=t1 to the model.',
      caption: 'Fig. 5. The host maps call t1 in the model exchange to request 42 in MCP.',
    },
    harness: {
      title: 'Agent loop with harness, permission and budget checks, and sandbox',
      desc: 'The app hands a task to the harness. The harness builds context for the model, which proposes an action or a final reply. Before running a tool in the sandbox, the harness checks permissions and budget, folds the tool result into the next context and stops the loop if denied or out of budget.',
      caption: 'Fig. 6. The harness folds each tool result into the next turn. The loop can also stop without a model reply.',
    },
    orchestration: {
      title: 'Independent Python and Java SDK update branches under a coordinator',
      desc: 'A coordinator pins the target API version and assigns separate working copies and goals to Python and Java agents. Each agent keeps its own history, runs its own checks and returns its patch and status to the coordinator.',
      caption: 'Fig. 7. Both agents share the target API version, while each keeps its own working history.',
    },
    service: {
      title: 'SDK update service from release published to PR or needs_review',
      desc: 'Between releases, the service makes no model calls. On a release published event, a handler enqueues a job, a worker persists state and passes the run to the coordinator. After verification and checking existing PRs, the service opens a PR only if one is missing and requires no merge permission, or stops and marks the run as needs_review after the budget is exhausted.',
      caption: 'Fig. 8. A release triggers the SDK update. Between releases, the service does not call the model.',
    },
  },
};
