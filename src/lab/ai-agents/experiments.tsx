import type { ReactNode } from 'react';
import type { Lang } from '../../i18n';
import type { ChapterId } from './article';

export const initial: Record<ChapterId, boolean> = {
  prompt: false, context: true, tools: true, rag: true,
  mcp: false, harness: true, orchestration: true, service: false,
};

export type Actor = { icon: 'chat' | 'model' | 'log' | 'harness' | 'box'; name: string };
type Message = { text: string; reverse: boolean };
export type Link = { blocked: string } | [Message] | [Message, Message];

type Scenario = {
  toggle: string;
  flow: [Actor, Link, Actor, Link, Actor];
  result: ReactNode;
};

const send = (text: string) => ({ text, reverse: false });
const reply = (text: string) => ({ text, reverse: true });
const exchange = (out: string, back: string): Link => [send(out), reply(back)];

export function simulate(id: ChapterId, lang: Lang, on: boolean): Scenario {
  const ru = lang === 'ru';
  const t = <T,>(ruText: T, enText: T) => ru ? ruText : enText;
  const actor = (icon: Actor['icon'], name: string): Actor => ({ icon, name });
  const chat = actor('chat', t('Чат', 'Chat'));
  const model = actor('model', t('Модель', 'Model'));
  const denied = t('отказ', 'denied');
  const request = t('запрос', 'request');

  switch (id) {
    case 'prompt':
      return {
        toggle: t('Требовать строку лога', 'Require a log line'),
        flow: [
          chat,
          on ? exchange(t('уточнение', 'follow-up'), t('нужен лог', 'need log'))
            : exchange(t('вопрос', 'question'), t('догадка', 'guess')),
          model, { blocked: t('нет доступа', 'no access') }, actor('log', t('Лог CI', 'CI log')),
        ],
        result: on
          ? t('«Пришлите лог сборки #184».', '“Please send the log for build #184.”')
          : t('«Возможно, не прошёл один из тестов».', '“One of the tests may have failed.”'),
      };
    case 'context':
      return {
        toggle: t('Включить лог в запрос', 'Include the log'),
        flow: [
          actor('box', t('История', 'History')),
          on ? [send(t('строка', 'log line'))] : { blocked: t('лог не взят', 'log omitted') },
          chat,
          on ? exchange(t('с логом', 'with log'), t('симптом', 'symptom'))
            : exchange(t('вопрос', 'question'), t('нужен лог', 'need log')),
          model,
        ],
        result: on ? t(
          <><code>ECONNREFUSED</code>: соединение с <code>127.0.0.1:5432</code> отклонено. Причина пока неизвестна.</>,
          <><code>ECONNREFUSED</code>: the connection to <code>127.0.0.1:5432</code> was refused. The cause is still unknown.</>,
        ) : t(
          <>Строка осталась в истории. Модель просит: «Пришлите лог <code>checkout</code>».</>,
          <>The line stayed in the chat history. The model asks, “Please send the <code>checkout</code> log.”</>,
        ),
      };
    case 'tools':
      return {
        toggle: t('Разрешить read_diff', 'Allow read_diff'),
        flow: [
          model, exchange(request, on ? 'diff' : denied), chat,
          on ? exchange('#184', 'diff') : { blocked: t('нет прав', 'no access') }, actor('box', 'read_diff'),
        ],
        result: on ? t(
          <>В следующем запросе модель видит разницу: в #183 был <code>--profile integration</code>, в #184 его нет.</>,
          <>The next request shows the model the diff: #183 had <code>--profile integration</code>, #184 did not.</>,
        ) : t(
          <>Чат отказал в доступе до вызова <code>read_diff</code>. Что изменилось, неизвестно.</>,
          <>The app denied access before calling <code>read_diff</code>. The changes are unknown.</>,
        ),
      };
    case 'rag':
      return {
        toggle: t('Включить v2 в поиск', 'Include v2 in search'),
        flow: [
          actor('box', t('Индекс', 'Index')), exchange(on ? 'v1, v2' : 'v1', request),
          actor('harness', t('Поиск', 'Search')),
          on ? [send('v2')] : { blocked: t('нет v2', 'no v2') }, actor('model', t('Контекст', 'Context')),
        ],
        result: on ? t(
          <>По инструкции v2 для запуска PostgreSQL нужен профиль <code>integration</code>.</>,
          <>The v2 guide says PostgreSQL needs the <code>integration</code> profile to start.</>,
        ) : t(
          'Нашлась только v1. Для #184 нужна v2, поэтому судить о запуске базы нельзя.',
          'Only v1 turned up. Build #184 uses v2, so we can’t tell whether the database started.',
        ),
      };
    case 'mcp':
      return {
        toggle: t('Подключить MCP', 'Use MCP'),
        flow: [
          on ? actor('chat', t('Клиент MCP', 'MCP client')) : chat,
          on ? [send('tools/list'), send('tools/call')] : exchange('read_diff', 'diff'),
          actor('harness', on ? t('Сервер MCP', 'MCP server') : t('Адаптер', 'Adapter')),
          exchange('#184', 'diff'), actor('box', 'CI'),
        ],
        result: t(
          <><code>read_diff</code> через {on ? 'MCP' : 'прямой адаптер'}: в #184 удалили <code>--profile integration</code>.</>,
          <><code>read_diff</code> via {on ? 'MCP' : 'the direct adapter'}: #184 dropped <code>--profile integration</code>.</>,
        ),
      };
    case 'harness':
      return {
        toggle: t('Разрешить один прогон', 'Allow one run'),
        flow: [
          model, exchange(t('план', 'plan'), on ? t('итог', 'result') : denied),
          actor('harness', t('Харнесс', 'Harness')),
          on ? exchange(t('запуск', 'run'), t('отчёт', 'report')) : { blocked: t('лимит 0', 'limit 0') },
          actor('box', t('Песочница', 'Sandbox')),
        ],
        result: on ? t(
          <>Лимит: 1 прогон. В песочнице тест <code>checkout</code> прошёл. Ветка <code>main</code> не менялась.</>,
          <>Limit: 1 run. <code>checkout</code> passed in the sandbox. The <code>main</code> branch is unchanged.</>,
        ) : t(
          <>Лимит: 0 прогонов. Харнесс не запустил тест. Гипотеза не проверена, <code>main</code> без изменений.</>,
          <>Limit: 0 runs. The harness stopped before the test ran. The hypothesis is untested and <code>main</code> is unchanged.</>,
        ),
      };
    case 'orchestration':
      return {
        toggle: t('Открыть запись о тесте', 'Share the run record'),
        flow: [
          actor('chat', t('Отчёт', 'Report')), exchange(t('тезис', 'claim'), on ? t('правка', 'edit') : denied),
          actor('model', t('Проверяющий', 'Reviewer')),
          on ? exchange(request, t('запись', 'record')) : { blocked: t('нет записи', 'no record') },
          actor(on ? 'box' : 'log', t('Журнал', 'Log')),
        ],
        result: on ? t(
          <><code>target=sandbox</code>: тест прошёл на копии #184. Подтверждения исправления в <code>main</code> нет.</>,
          <><code>target=sandbox</code>: the test passed on a copy of #184. There’s no evidence of a fix in <code>main</code>.</>,
        ) : t(
          'Без записи о запуске проверяющий не может подтвердить даже то, что тест прошёл.',
          'Without the run record, the reviewer can’t even confirm that the test passed.',
        ),
      };
    case 'service': {
      const event = t('событие', 'event');
      const report = t('отчёт', 'report');
      return {
        toggle: t('Потерять подтверждение', 'Lose the first ACK'),
        flow: [
          actor('box', t('Очередь', 'Queue')),
          on ? [send(event), send(t('повтор', 'retry'))] : exchange(event, 'ACK'),
          actor('harness', t('Воркер', 'Worker')),
          on ? exchange(t('тот же отчёт', 'same report'), t('уже есть', 'exists')) : exchange(report, t('записан', 'saved')),
          actor('box', t('Приёмник', 'Receiver')),
        ],
        result: t(
          <>{on ? '2 доставки' : '1 доставка'}, 1 отчёт с ключом <code>shop:184:1:report</code>.{on && ' Воркер отправил готовый отчёт без нового разбора.'}</>,
          <>{on ? '2 deliveries' : '1 delivery'}, 1 report under <code>shop:184:1:report</code>.{on && ' The worker resent the saved report without investigating again.'}</>,
        ),
      };
    }
  }
}
