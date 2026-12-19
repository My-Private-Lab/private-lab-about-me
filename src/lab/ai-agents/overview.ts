// Keep the catalog and link preview independent of the full article chunk.
export const overview = {
  ru: {
    title: 'Как устроен ИИ-агент',
    kind: 'Интерактивная статья',
    lead: '«Почему упала сборка #184?» Начнём с вопроса в чате и соберём службу, которая сама замечает сбой, проверяет гипотезу и пишет отчёт.',
    summary: 'Почему упала сборка #184? Пройдите путь от вопроса в чате до агентов, которые сами разбирают сбои и пишут отчёты.',
    action: 'Читать и пробовать',
    diagram: {
      label: 'Модель запрашивает проверку. Харнесс запускает тест и возвращает результат модели.',
      model: 'Модель', harness: 'Харнесс', test: 'Тест',
      request: 'Запрос на проверку', result: 'Результат теста',
    },
  },
  en: {
    title: 'How an AI agent works',
    kind: 'Interactive article',
    lead: '“Why did build #184 fail?” Start with a question in a chat and build a service that spots failures, tests a hypothesis and writes a report on its own.',
    summary: 'Why did build #184 fail? Follow a single question from a chat to a team of agents investigating and reporting failures on their own.',
    action: 'Read and experiment',
    diagram: {
      label: 'The model requests a check. The harness runs the test and returns its result to the model.',
      model: 'Model', harness: 'Harness', test: 'Test',
      request: 'Test request', result: 'Test result',
    },
  },
};
