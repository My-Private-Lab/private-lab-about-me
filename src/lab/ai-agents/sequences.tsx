import type { Lang } from '../../i18n';
import {
  Box,
  Lifelines,
  PhaseDivider,
  R,
  SeqArrow,
  Step,
  type DiagramRender,
  type StyledLine,
} from './figures';

type PromptCopy = {
  user: string;
  app: string;
  model: string;
  mAsk1: readonly StyledLine[];
  dAsk1: readonly StyledLine[];
  mCall1: readonly StyledLine[];
  dCall1: readonly StyledLine[];
  mBreak: readonly StyledLine[];
  dBreak: readonly StyledLine[];
  reply1: readonly StyledLine[];
  save: readonly StyledLine[];
  mAsk2: readonly StyledLine[];
  dAsk2: readonly StyledLine[];
  mCtx: readonly StyledLine[];
  dCtx: readonly StyledLine[];
  mCall2: readonly StyledLine[];
  dCall2: readonly StyledLine[];
  mAns2: readonly StyledLine[];
  dAns2: readonly StyledLine[];
  reply2: readonly StyledLine[];
};

const PROMPT_COPY: Record<Lang, PromptCopy> = {
  ru: {
    user: 'Пользователь',
    app: 'Приложение',
    model: 'Модель',
    mAsk1: ['SQL: почему', 'дубликаты?'],
    dAsk1: ['SQL: почему', 'дубликаты?'],
    mCall1: [['ход 1:', 'p'], 'SQL + правила'],
    dCall1: [['ход 1: инструкция', 'p'], '+ SQL'],
    mBreak: [['разбор', 'm']],
    dBreak: [['разбор запроса', 'm']],
    reply1: [['ответ 1', 'm']],
    save: ['Сохраняет историю хода 1'],
    mAsk2: ['«А если', ['DISTINCT?»', 'c']],
    dAsk2: ['«А если добавить', ['DISTINCT?»', 'c']],
    mCtx: ['Контекст хода 2:', ['ход 1 + DISTINCT', 'c']],
    dCtx: ['Контекст хода 2:', ['инструкция + ход 1 + DISTINCT', 'c']],
    mCall2: [['ход 2: история', 'p'], ['+ DISTINCT', 'c']],
    dCall2: [['ход 2: история', 'p'], ['+ DISTINCT', 'c']],
    mAns2: [['разбор', 'm']],
    dAns2: [['разбор с DISTINCT', 'm']],
    reply2: [['ответ 2', 'm']],
  },
  en: {
    user: 'User',
    app: 'App',
    model: 'Model',
    mAsk1: ['SQL: why', 'duplicates?'],
    dAsk1: ['SQL: why', 'duplicates?'],
    mCall1: [['turn 1:', 'p'], 'system + SQL'],
    dCall1: [['turn 1: system', 'p'], '+ SQL'],
    mBreak: [['breakdown', 'm']],
    dBreak: [['query breakdown', 'm']],
    reply1: [['reply 1', 'm']],
    save: ['Saves turn 1 history'],
    mAsk2: ['"What if', ['DISTINCT?"', 'c']],
    dAsk2: ['"What if I add', ['DISTINCT?"', 'c']],
    mCtx: ['Turn 2 context:', ['turn 1 + DISTINCT', 'c']],
    dCtx: ['Turn 2 context:', ['system + turn 1 + DISTINCT', 'c']],
    mCall2: [['turn 2: history', 'p'], ['+ DISTINCT', 'c']],
    dCall2: [['turn 2: history', 'p'], ['+ DISTINCT', 'c']],
    mAns2: [['analysis', 'm']],
    dAns2: [['reply on DISTINCT', 'm']],
    reply2: [['reply 2', 'm']],
  },
};

export function renderPrompt(lang: Lang, w: number, prefix: string): DiagramRender {
  const c = PROMPT_COPY[lang];
  const mobile = w < 520;
  const tiny = w < 340;
  const f = mobile ? (tiny ? 12 : 13) : 14;
  const hf = mobile ? (tiny ? 12 : 13) : 15;
  const lh = f + 5;

  if (mobile) {
    const w0 = tiny ? 92 : 104;
    const w2 = tiny ? 68 : 80;
    const w1 = tiny ? 86 : 98;
    const x0 = 4 + R(w0 / 2);
    const x2 = w - 4 - R(w2 / 2);
    const x1 = R((x0 + x2) / 2);
    const saveW = Math.min(w - 28, 190);
    const ctxW = Math.min(w - 24, 210);
    return {
      height: 486,
      content: (
        <>
          <Lifelines
            xs={[x0, x1, x2]}
            y1={36}
            y2={478}
            bars={[
              [x1, 78, 390],
              [x2, 126, 34],
              [x2, 394, 40],
            ]}
          />
          <Box x={4} y={6} w={w0} h={30} lines={[[c.user, 'h']]} tone="bg" size={hf} r={4} />
          <Box x={x1 - R(w1 / 2)} y={6} w={w1} h={30} lines={[[c.app, 'h']]} tone="gt" size={hf} r={4} />
          <Box x={w - 4 - w2} y={6} w={w2} h={30} lines={[[c.model, 'h']]} tone="bg" size={hf} r={4} />

          <Step step={1}>
            <SeqArrow x1={x0} x2={x1} y={78} lines={c.mAsk1} size={f} prefix={prefix} lineHeight={lh} />
            <SeqArrow x1={x1} x2={x2} y={126} lines={c.mCall1} size={f} prefix={prefix} lineHeight={lh} />
            <SeqArrow x1={x2} x2={x1} y={160} lines={c.mBreak} ret size={f} prefix={prefix} lineHeight={lh} />
            <SeqArrow x1={x1} x2={x0} y={194} lines={c.reply1} ret size={f} prefix={prefix} lineHeight={lh} />
          </Step>

          <Step step={2}>
            <Box x={x1 - R(saveW / 2)} y={208} w={saveW} h={28} lines={c.save} tone="bg" size={f} />
          </Step>

          <Step step={3}>
            <SeqArrow x1={x0} x2={x1} y={282} lines={c.mAsk2} size={f} prefix={prefix} lineHeight={lh} />
            <Box x={x1 - R(ctxW / 2)} y={296} w={ctxW} h={46} lines={c.mCtx} tone="gt" size={f} />
          </Step>

          <Step step={4}>
            <SeqArrow x1={x1} x2={x2} y={394} lines={c.mCall2} size={f} prefix={prefix} lineHeight={lh} />
            <SeqArrow x1={x2} x2={x1} y={434} lines={c.mAns2} ret size={f} prefix={prefix} lineHeight={lh} />
            <SeqArrow x1={x1} x2={x0} y={468} lines={c.reply2} ret size={f} prefix={prefix} lineHeight={lh} />
          </Step>
        </>
      ),
    };
  }

  const x0 = R(w * 0.17);
  const x1 = R(w * 0.5);
  const x2 = R(w * 0.83);
  const ctxW = Math.min(w - 48, 310);
  const saveW = Math.min(w - 120, 232);

  return {
    height: 498,
    content: (
      <>
        <Lifelines
          xs={[x0, x1, x2]}
          y1={44}
          y2={488}
          bars={[
            [x1, 90, 388],
            [x2, 138, 36],
            [x2, 404, 38],
          ]}
        />
        <Box x={x0 - 68} y={10} w={136} h={34} lines={[[c.user, 'h']]} tone="bg" size={hf} r={4} />
        <Box x={x1 - 74} y={10} w={148} h={34} lines={[[c.app, 'h']]} tone="gt" size={hf} r={4} />
        <Box x={x2 - 62} y={10} w={124} h={34} lines={[[c.model, 'h']]} tone="bg" size={hf} r={4} />

        <Step step={1}>
          <SeqArrow x1={x0} x2={x1} y={90} lines={c.dAsk1} size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x1} x2={x2} y={138} lines={c.dCall1} size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x2} x2={x1} y={174} lines={c.dBreak} ret size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x1} x2={x0} y={208} lines={c.reply1} ret size={f} prefix={prefix} lineHeight={lh} />
        </Step>

        <Step step={2}>
          <Box x={x1 - R(saveW / 2)} y={222} w={saveW} h={28} lines={c.save} tone="bg" size={f} />
        </Step>

        <Step step={3}>
          <SeqArrow x1={x0} x2={x1} y={294} lines={c.dAsk2} size={f} prefix={prefix} lineHeight={lh} />
          <Box x={x1 - R(ctxW / 2)} y={308} w={ctxW} h={46} lines={c.dCtx} tone="gt" size={f} />
        </Step>

        <Step step={4}>
          <SeqArrow x1={x1} x2={x2} y={404} lines={c.dCall2} size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x2} x2={x1} y={442} lines={c.dAns2} ret size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x1} x2={x0} y={478} lines={c.reply2} ret size={f} prefix={prefix} lineHeight={lh} />
        </Step>
      </>
    ),
  };
}

type ToolsCopy = {
  model: string;
  app: string;
  cal: string;
  mReq: string;
  dReq: string;
  mCall1: readonly StyledLine[];
  dCall1: readonly StyledLine[];
  check: string;
  mCalCall: readonly StyledLine[];
  dCalCall: readonly StyledLine[];
  mSlots: readonly StyledLine[];
  dSlots: readonly StyledLine[];
  mCall2: readonly StyledLine[];
  dCall2: readonly StyledLine[];
  textOut: readonly StyledLine[];
  chatOut: string;
};

const TOOLS_COPY: Record<Lang, ToolsCopy> = {
  ru: {
    model: 'Модель',
    app: 'Приложение',
    cal: 'Календарь',
    mReq: 'Запрос о слотах',
    dReq: 'Запрос о свободном времени',
    mCall1: [['Вызов 1', 'p'], ['free_slots', 'c']],
    dCall1: [['Вызов 1: вопрос', 'p'], ['схема free_slots', 'c']],
    check: 'Проверка прав',
    mCalCall: [['free_slots', 'c']],
    dCalCall: [['вызов free_slots', 'c']],
    mSlots: [['слоты', 'm']],
    dSlots: [['свободные слоты', 'm']],
    mCall2: [['Вызов 2', 'p'], ['tool_result', 'c'], ['tool_use_id=t1', 'c']],
    dCall2: [['Второй вызов', 'p'], ['tool_result', 'c'], ['tool_use_id=t1', 'c']],
    textOut: [['текст ответа', 'm']],
    chatOut: 'Ответ в чате',
  },
  en: {
    model: 'Model',
    app: 'App',
    cal: 'Calendar',
    mReq: 'Open time request',
    dReq: 'Request for open time',
    mCall1: [['Call 1', 'p'], ['free_slots', 'c']],
    dCall1: [['Call 1: question', 'p'], ['free_slots schema', 'c']],
    check: 'Check permissions',
    mCalCall: [['free_slots', 'c']],
    dCalCall: [['call free_slots', 'c']],
    mSlots: [['slots', 'm']],
    dSlots: [['free slots', 'm']],
    mCall2: [['Call 2', 'p'], ['tool_result', 'c'], ['tool_use_id=t1', 'c']],
    dCall2: [['Call 2', 'p'], ['tool_result', 'c'], ['tool_use_id=t1', 'c']],
    textOut: [['reply text', 'm']],
    chatOut: 'Reply in chat',
  },
};

function wrapToolUseId(lines: readonly StyledLine[], tiny: boolean): readonly StyledLine[] {
  if (!tiny) return lines;
  const out: StyledLine[] = [];
  for (const line of lines) {
    if (typeof line !== 'string' && line[0] === 'tool_use_id=t1') {
      out.push(['tool_use_id', line[1]], ['= t1', line[1]]);
    } else {
      out.push(line);
    }
  }
  return out;
}

export function renderTools(lang: Lang, w: number, prefix: string): DiagramRender {
  const c = TOOLS_COPY[lang];
  const mobile = w < 520;
  const tiny = w < 340;
  const f = mobile ? (tiny ? 12 : 13) : 14;
  const hf = mobile ? (tiny ? 12 : 13) : 15;
  const lh = f + 5;

  if (mobile) {
    const w0 = tiny ? 66 : 74;
    const w2 = tiny ? 78 : 88;
    const w1 = tiny ? 88 : 98;
    const x0 = 4 + R(w0 / 2);
    const x2 = w - 4 - R(w2 / 2);
    const x1 = R(w * 0.51);
    const reqW = Math.min(w - 40, 160);
    const gateW = Math.min(w - 48, 152);
    const dy = tiny ? 18 : 0;
    return {
      height: 462 + dy,
      content: (
        <>
          <Lifelines
            xs={[x0, x1, x2]}
            y1={36}
            y2={452 + dy}
            bars={[
              [x1, 72, 350 + dy],
              [x0, 128, 52],
              [x2, 262, 36],
              [x0, 368 + dy, 38],
            ]}
          />
          <Box x={4} y={6} w={w0} h={30} lines={[[c.model, 'h']]} tone="bg" size={hf} r={4} />
          <Box x={x1 - R(w1 / 2)} y={6} w={w1} h={30} lines={[[c.app, 'h']]} tone="gt" size={hf} r={4} />
          <Box x={w - 4 - w2} y={6} w={w2} h={30} lines={[[c.cal, 'h']]} tone="bg" size={hf} r={4} />
          <Box x={Math.max(8, x1 - R(reqW / 2))} y={46} w={reqW} h={26} lines={[c.mReq]} tone="bx" size={f} />

          <Step step={1}>
            <SeqArrow x1={x1} x2={x0} y={128} lines={c.mCall1} size={f} prefix={prefix} lineHeight={lh} />
            <SeqArrow
              x1={x0}
              x2={x1}
              y={180}
              lines={[['tool_use', 'c'], ['id=t1', 'c']]}
              ret
              size={f}
              prefix={prefix}
              lineHeight={lh}
            />
          </Step>

          <Step step={2}>
            <Box x={x1 - R(gateW / 2)} y={196} w={gateW} h={28} lines={[c.check]} tone="gt" size={f} />
            <SeqArrow x1={x1} x2={x2} y={262} lines={c.mCalCall} size={f} prefix={prefix} lineHeight={lh} />
            <SeqArrow x1={x2} x2={x1} y={298} lines={c.mSlots} ret size={f} prefix={prefix} lineHeight={lh} />
          </Step>

          <Step step={3}>
            <SeqArrow
              x1={x1}
              x2={x0}
              y={368 + dy}
              lines={wrapToolUseId(c.mCall2, tiny)}
              size={f}
              prefix={prefix}
              lineHeight={lh}
            />
            <SeqArrow x1={x0} x2={x1} y={406 + dy} lines={c.textOut} ret size={f} prefix={prefix} lineHeight={lh} />
          </Step>

          <Step step={4}>
            <Box x={x1 - 68} y={422 + dy} w={136} h={28} lines={[c.chatOut]} tone="bg" size={f} />
          </Step>
        </>
      ),
    };
  }

  const x0 = R(w * 0.17);
  const x1 = R(w * 0.5);
  const x2 = R(w * 0.83);

  return {
    height: 444,
    content: (
      <>
        <Lifelines
          xs={[x0, x1, x2]}
          y1={44}
          y2={434}
          bars={[
            [x1, 82, 322],
            [x0, 132, 38],
            [x2, 244, 32],
            [x0, 352, 36],
          ]}
        />
        <Box x={x0 - 62} y={10} w={124} h={34} lines={[[c.model, 'h']]} tone="bg" size={hf} r={4} />
        <Box x={x1 - 74} y={10} w={148} h={34} lines={[[c.app, 'h']]} tone="gt" size={hf} r={4} />
        <Box x={x2 - 64} y={10} w={128} h={34} lines={[[c.cal, 'h']]} tone="bg" size={hf} r={4} />
        <Box x={x1 - 118} y={56} w={236} h={26} lines={[c.dReq]} tone="bx" size={f} />

        <Step step={1}>
          <SeqArrow x1={x1} x2={x0} y={132} lines={c.dCall1} size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x0} x2={x1} y={170} lines={[['tool_use id=t1', 'c']]} ret size={f} prefix={prefix} lineHeight={lh} />
        </Step>

        <Step step={2}>
          <Box x={x1 - 80} y={188} w={160} h={28} lines={[c.check]} tone="gt" size={f} />
          <SeqArrow x1={x1} x2={x2} y={244} lines={c.dCalCall} size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x2} x2={x1} y={276} lines={c.dSlots} ret size={f} prefix={prefix} lineHeight={lh} />
        </Step>

        <Step step={3}>
          <SeqArrow x1={x1} x2={x0} y={352} lines={c.dCall2} size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x0} x2={x1} y={388} lines={c.textOut} ret size={f} prefix={prefix} lineHeight={lh} />
        </Step>

        <Step step={4}>
          <Box x={x1 - 76} y={404} w={152} h={28} lines={[c.chatOut]} tone="bg" size={f} />
        </Step>
      </>
    ),
  };
}

type McpCopy = {
  model: string;
  mHost: string;
  dHost: string;
  server: string;
  mList: readonly StyledLine[];
  dList: readonly StyledLine[];
  mSchemas: readonly StyledLine[];
  dSchemas: readonly StyledLine[];
  mFilter: string;
  dFilter: string;
  phase: string;
  mAsk: readonly StyledLine[];
  dAsk: readonly StyledLine[];
  check: string;
  mCall: readonly StyledLine[];
  dCall: readonly StyledLine[];
  mResp: readonly StyledLine[];
  dResp: readonly StyledLine[];
  mFinal: readonly StyledLine[];
  dFinal: readonly StyledLine[];
};

const MCP_COPY: Record<Lang, McpCopy> = {
  ru: {
    model: 'Модель',
    mHost: 'Хост + клиент',
    dHost: 'Хост + MCP-клиент',
    server: 'MCP-сервер',
    mList: [['tools/list', 'c'], ['обнаружение', 'm']],
    dList: [['tools/list', 'c'], ['обнаружение', 'm']],
    mSchemas: [['схемы', 'm']],
    dSchemas: [['схемы инструментов', 'm']],
    mFilter: 'Отбор схем',
    dFilter: 'Отбор разрешённых схем',
    phase: 'Вызов инструмента',
    mAsk: ['запрос', '+ схемы'],
    dAsk: ['запрос + схемы'],
    check: 'Проверка запроса',
    mCall: [['tools/call', 'c'], ['id=42', 'c']],
    dCall: [['tools/call', 'c'], ['JSON-RPC id=42', 'c']],
    mResp: [['ответ', 'm'], ['id=42', 'c']],
    dResp: [['ответ (id=42)', 'c']],
    mFinal: [['текст ответа', 'm']],
    dFinal: [['итоговый ответ', 'm']],
  },
  en: {
    model: 'Model',
    mHost: 'Host + client',
    dHost: 'Host + MCP client',
    server: 'MCP server',
    mList: [['tools/list', 'c'], ['discovery', 'm']],
    dList: [['tools/list', 'c'], ['discovery', 'm']],
    mSchemas: [['schemas', 'm']],
    dSchemas: [['tool schemas', 'm']],
    mFilter: 'Allowed schemas',
    dFilter: 'Filter allowed schemas',
    phase: 'Tool invocation',
    mAsk: ['prompt', '+ schemas'],
    dAsk: ['prompt + schemas'],
    check: 'Check request',
    mCall: [['tools/call', 'c'], ['id=42', 'c']],
    dCall: [['tools/call', 'c'], ['JSON-RPC id=42', 'c']],
    mResp: [['result', 'm'], ['id=42', 'c']],
    dResp: [['result (id=42)', 'c']],
    mFinal: [['reply text', 'm']],
    dFinal: [['final reply', 'm']],
  },
};

export function renderMcp(lang: Lang, w: number, prefix: string): DiagramRender {
  const c = MCP_COPY[lang];
  const mobile = w < 520;
  const tiny = w < 340;
  const f = mobile ? (tiny ? 12 : 13) : 14;
  const hf = mobile ? (tiny ? 12 : 13) : 15;
  const lh = f + 5;

  if (mobile) {
    const w0 = tiny ? 66 : 74;
    const w2 = tiny ? 80 : 92;
    const w1 = tiny ? 102 : 114;
    const x0 = 4 + R(w0 / 2);
    const x2 = w - 4 - R(w2 / 2);
    const x1 = R((x0 + x2) / 2);
    const filterW = Math.min(w - 40, 154);
    const checkW = Math.min(w - 40, 154);
    const dy = tiny ? 18 : 0;
    return {
      height: 528 + dy,
      content: (
        <>
          <Lifelines
            xs={[x0, x1, x2]}
            y1={36}
            y2={518 + dy}
            bars={[
              [x1, 68, 86],
              [x2, 78, 36],
              [x1, 214, 296 + dy],
              [x0, 224, 52],
              [x2, 370, 50],
              [x0, 472 + dy, 38],
            ]}
          />
          <Box x={4} y={6} w={w0} h={30} lines={[[c.model, 'h']]} tone="bg" size={hf} r={4} />
          <Box x={x1 - R(w1 / 2)} y={6} w={w1} h={30} lines={[[c.mHost, 'h']]} tone="gt" size={hf} r={4} />
          <Box x={w - 4 - w2} y={6} w={w2} h={30} lines={[[c.server, 'h']]} tone="bg" size={hf} r={4} />

          <Step step={1}>
            <SeqArrow x1={x1} x2={x2} y={78} lines={c.mList} size={f} prefix={prefix} lineHeight={lh} />
            <SeqArrow x1={x2} x2={x1} y={114} lines={c.mSchemas} ret size={f} prefix={prefix} lineHeight={lh} />
            <Box x={x1 - R(filterW / 2)} y={128} w={filterW} h={26} lines={[c.mFilter]} tone="bx" size={f} />
          </Step>

          <PhaseDivider x1={8} x2={w - 8} y={174} label={c.phase} size={f} />

          <Step step={2}>
            <SeqArrow x1={x1} x2={x0} y={224} lines={c.mAsk} size={f} prefix={prefix} lineHeight={lh} />
            <SeqArrow
              x1={x0}
              x2={x1}
              y={276}
              lines={[['tool_use', 'c'], ['id=t1', 'c']]}
              ret
              size={f}
              prefix={prefix}
              lineHeight={lh}
            />
          </Step>

          <Step step={3}>
            <Box x={x1 - R(checkW / 2)} y={292} w={checkW} h={28} lines={[c.check]} tone="gt" size={f} />
            <SeqArrow x1={x1} x2={x2} y={370} lines={c.mCall} size={f} prefix={prefix} lineHeight={lh} />
            <SeqArrow x1={x2} x2={x1} y={420} lines={c.mResp} ret size={f} prefix={prefix} lineHeight={lh} />
          </Step>

          <Step step={4}>
            <SeqArrow
              x1={x1}
              x2={x0}
              y={472 + dy}
              lines={wrapToolUseId([['tool_result', 'c'], ['tool_use_id=t1', 'c']], tiny)}
              size={f}
              prefix={prefix}
              lineHeight={lh}
            />
            <SeqArrow x1={x0} x2={x1} y={510 + dy} lines={c.mFinal} ret size={f} prefix={prefix} lineHeight={lh} />
          </Step>
        </>
      ),
    };
  }

  const x0 = R(w * 0.17);
  const x1 = R(w * 0.5);
  const x2 = R(w * 0.83);

  return {
    height: 492,
    content: (
      <>
        <Lifelines
          xs={[x0, x1, x2]}
          y1={44}
          y2={482}
          bars={[
            [x1, 78, 90],
            [x2, 88, 36],
            [x1, 224, 248],
            [x0, 236, 38],
            [x2, 368, 26],
            [x0, 438, 34],
          ]}
        />
        <Box x={x0 - 62} y={10} w={124} h={34} lines={[[c.model, 'h']]} tone="bg" size={hf} r={4} />
        <Box x={x1 - 84} y={10} w={168} h={34} lines={[[c.dHost, 'h']]} tone="gt" size={hf} r={4} />
        <Box x={x2 - 66} y={10} w={132} h={34} lines={[[c.server, 'h']]} tone="bg" size={hf} r={4} />

        <Step step={1}>
          <SeqArrow x1={x1} x2={x2} y={88} lines={c.dList} size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x2} x2={x1} y={124} lines={c.dSchemas} ret size={f} prefix={prefix} lineHeight={lh} />
          <Box x={x1 - 108} y={140} w={216} h={28} lines={[c.dFilter]} tone="bx" size={f} />
        </Step>

        <PhaseDivider x1={16} x2={w - 16} y={192} label={c.phase} size={f} />

        <Step step={2}>
          <SeqArrow x1={x1} x2={x0} y={236} lines={c.dAsk} size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x0} x2={x1} y={274} lines={[['tool_use id=t1', 'c']]} ret size={f} prefix={prefix} lineHeight={lh} />
        </Step>

        <Step step={3}>
          <Box x={x1 - 82} y={292} w={164} h={28} lines={[c.check]} tone="gt" size={f} />
          <SeqArrow x1={x1} x2={x2} y={368} lines={c.dCall} size={f} prefix={prefix} lineHeight={lh} />
          <SeqArrow x1={x2} x2={x1} y={394} lines={c.dResp} ret size={f} prefix={prefix} lineHeight={lh} />
        </Step>

        <Step step={4}>
          <SeqArrow
            x1={x1}
            x2={x0}
            y={438}
            lines={[['tool_result', 'c'], ['tool_use_id=t1', 'c']]}
            size={f}
            prefix={prefix}
            lineHeight={lh}
          />
          <SeqArrow x1={x0} x2={x1} y={472} lines={c.dFinal} ret size={f} prefix={prefix} lineHeight={lh} />
        </Step>
      </>
    ),
  };
}
