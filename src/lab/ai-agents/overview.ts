// Keep the catalog and link preview independent of the full article chunk.
export const overview = {
  ru: {
    title: 'От чата до автономных агентов',
    kind: 'Статья',
    lead: 'Как меняется работа с ИИ, когда вместо ответа в чате нужны изменения в коде или сервис, который запускается без человека.',
    summary: 'Что происходит между сообщением в чате и действием во внешней системе. Как устроены RAG, вызовы инструментов и работа нескольких агентов.',
    action: 'Читать статью',
    diagram: {
      label: 'Модель запрашивает действие. Харнесс вызывает инструмент и возвращает результат модели.',
      model: 'Модель', harness: 'Харнесс', test: 'Инструмент',
      request: 'Запрос действия', result: 'Результат',
    },
  },
  en: {
    title: 'From chat to autonomous agents',
    kind: 'Article',
    lead: 'How working with AI changes when a chat answer is no longer enough and you need code changes or a service that runs on its own.',
    summary: 'What happens between a chat message and an action in an external system. How RAG, tool calling and multi-agent setups work.',
    action: 'Read article',
    diagram: {
      label: 'The model requests an action. The harness runs the tool and returns the result to the model.',
      model: 'Model', harness: 'Harness', test: 'Tool',
      request: 'Action request', result: 'Tool result',
    },
  },
};
