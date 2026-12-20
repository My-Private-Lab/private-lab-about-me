import type { ReactNode } from 'react';
import type { Lang } from '../../i18n';

export const chapterIds = [
  'prompt', 'context', 'rag', 'tools', 'mcp', 'harness', 'orchestration', 'service',
] as const;
export type ChapterId = typeof chapterIds[number];

type Article = {
  opening: ReactNode;
  chapters: Record<ChapterId, {
    short: string;
    title: string;
    intro: ReactNode;
    body: ReactNode;
    refs: readonly number[];
  }>;
  conclusionTitle: string;
  conclusion: ReactNode;
};

const chapterRefs: Record<ChapterId, readonly number[]> = {
  prompt: [18, 14, 1, 42, 21, 20, 33],
  context: [24, 19, 2],
  rag: [22, 38, 32],
  tools: [8, 6, 30],
  mcp: [5, 6, 8, 32, 22],
  harness: [2, 29, 14, 1, 11, 25],
  orchestration: [10, 14, 2],
  service: [24, 27, 36, 11, 14, 12, 13],
};

export const articles: Record<Lang, Article> = {
  ru: {
    opening: <>
      <p>«Как обновить клиент до новой версии API?»</p>
      <p>«Обнови клиент и открой pull request».</p>
      <p>«При каждом релизе API обновляй клиенты во всех поддерживаемых репозиториях».</p>
      <p>
        Все три просьбы можно отправить в один и тот же чат. В первом случае мне достаточно ответа.
        Во втором я проверю, появился ли в репозитории PR. А про третью хочу забыть до следующего
        релиза, даже если он выйдет через месяц и к тому времени я закрою этот диалог.
      </p>
      <p>
        Модель во всех трёх случаях может быть одной и той же. Меняется программа вокруг неё:
        откуда она берёт данные, кто выбирает следующий шаг и что запускает работу, когда никто не
        пишет в чат.
      </p>
    </>,
    chapters: {
      prompt: {
        short: 'Чат и контекст',
        title: 'Чат: один ход диалога',
        intro: 'Вставляю в чат SQL и прошу объяснить, почему запрос возвращает дубликаты. Получаю разбор и уточняю: «А если добавить DISTINCT?» Во второй реплике нет ни запроса, ни даже названия таблицы. Для человека это продолжение разговора. На уровне API это новый вызов модели.',
        body: <>
          <p>
            В простейшей реализации приложение сохраняет первое сообщение и ответ. При следующем
            обращении к API без состояния оно передаёт все три сообщения: SQL с вопросом, ответ и
            уточнение про DISTINCT. Если провайдер хранит сессию у себя, часть этой работы
            выполняется на его стороне.
          </p>
          <p>
            В моём новом <strong>промпте</strong> всего четыре слова. <strong>Контекст</strong> этого
            вызова шире. Помимо моих реплик и предыдущего ответа там может быть системная инструкция
            приложения, например «используй синтаксис PostgreSQL». Размер контекстного окна ограничен.
            Поэтому в длинном диалоге я могу видеть на экране исходный SQL, хотя приложение передало
            модели уже только краткую сводку старых сообщений.
          </p>
          <p>
            При генерации текста большая языковая модель (LLM) по контексту вычисляет вероятности
            следующего токена. Выбранный токен становится частью входа для следующего шага.
            Приложение может получать результат потоком и показывать его по мере генерации. Десятки
            обновлений текста на экране могут относиться к одному вызову модели.
          </p>
          <p>
            Если приложить скриншот плана выполнения, мультимодальная модель получит ещё и
            изображение. В голосовом режиме приложение может передавать аудио и кадры экрана по мере
            разговора. Но возможность видеть план запроса и право выполнить SQL в базе возникают в
            разных частях системы.
          </p>
        </>,
        refs: chapterRefs.prompt,
      },
      context: {
        short: 'Модель в приложении',
        title: 'Модель внутри приложения',
        intro: 'В IDE я могу выделить функцию и задать вопрос о ней в боковой панели. Могу просто остановиться на середине строки. Редактор сам подберёт контекст вокруг курсора, запросит продолжение и покажет его прямо в файле. Во втором случае я вообще не формулировал промпт.',
        body: <>
          <p>
            В обоих случаях приложение решает, когда вызвать модель и куда поместить ответ. Если
            следующий потребитель ответа тоже программа, текстовая реплика становится неудобным
            интерфейсом.
          </p>
          <p>
            Например, сервису поддержки нужно распределять тикеты по командам. В запрос к модели он
            включает описание проблемы и схему ответа с полями <code>component</code> и{' '}
            <code>summary</code>. При штатном завершении модель возвращает структурированные данные.
            Сервис сверяет <code>component</code> со своим каталогом, находит владельца и ставит
            тикет в очередь команды. Если генерация прервалась, нельзя полагаться на то, что в ответе
            есть пригодный для разбора объект.
          </p>
          <p>
            Если завтра у компонента сменится владелец, достаточно поменять запись в каталоге. В этой
            схеме модель извлекает данные, а решение о маршруте тикета остаётся в коде. Такой заранее
            заданный процесс часто называют <strong>workflow</strong>.
          </p>
          <p>
            Теперь от сервиса требуется ещё и подготовить черновик ответа со ссылкой на документацию.
            Из одного только тикета нужный фрагмент извлечь уже не получится.
          </p>
        </>,
        refs: chapterRefs.context,
      },
      rag: {
        short: 'RAG и поиск',
        title: 'RAG: приложение собирает контекст',
        intro: <>
          Пользователь пишет: «Сколько раз клиент повторяет запрос?» Разработчик библиотеки назвал
          нужную настройку <code>RetryPolicy.maxAttempts</code>. Чтобы связать вопрос с конкретным
          разделом руководства, в чат можно вручную скопировать абзац из документации. В сервисе
          поддержки эту работу берёт на себя поиск.
        </>,
        body: <>
          <p>
            Здесь два процесса с разной частотой запуска. <strong>При обновлении документации</strong>{' '}
            индексатор разбивает её на фрагменты и сохраняет для каждого ссылку на оригинал, версию и
            права доступа. Для поиска по смыслу модель эмбеддингов преобразует фрагменты в векторы.
            Полнотекстовый индекс пригодится, когда в тикете есть точное имя параметра.
          </p>
          <p>
            <strong>При поступлении тикета</strong> сервис ищет ближайшие к вектору вопроса фрагменты
            и объединяет их с результатами полнотекстового поиска. В выборку допускаются разделы,
            доступные пользователю и относящиеся к его версии клиента. Сервис добавляет отобранные
            выдержки к вопросу и просит языковую модель составить ответ. Ссылку на раздел приложение
            берёт из метаданных фрагмента.
          </p>
          <p>
            Такой способ генерации с опорой на найденные материалы называют <strong>RAG</strong>{' '}
            (retrieval-augmented generation). Когда значение по умолчанию изменится, достаточно
            обновить документ и его запись в индексе. Веса языковой модели при этом не меняются. В
            контекст конкретного вызова попадают лишь выбранные выдержки, даже если в индексе
            хранятся все версии руководства.
          </p>
          <p>
            В этой реализации код сам инициирует поиск перед генерацией ответа. В другом варианте
            приложение описывает доступную операцию <code>search_docs</code>, а модель по ходу
            диалога решает, нужен ли поиск и какой запрос передать. Это частный случай вызова
            инструмента.
          </p>
        </>,
        refs: chapterRefs.rag,
      },
      tools: {
        short: 'Вызов инструмента',
        title: 'Инструменты: от текста к действию',
        intro: '«Найди в календаре свободные полчаса». В чате это одна реплика и один ответ. В приложении за ними могут стоять два вызова модели и запрос к календарю.',
        body: <>
          <p>
            В первом запросе приложение передаёт модели вопрос и описание инструмента (<code>tool</code>):
            имя <code>free_slots</code>, назначение и схему аргументов. В терминах Claude Messages API
            модель возвращает блок <code>tool_use</code> с именем операции, аргументом{' '}
            <code>duration_minutes=30</code> и идентификатором вызова, допустим <code>t1</code>. На
            этом первый вызов модели завершён. Календарь пока не получил ни одного запроса.
          </p>
          <p>
            Приложение проверяет параметры и права пользователя, обращается к API календаря и получает
            свободные интервалы. Во второй запрос к модели оно включает предыдущий ответ с вызовом и
            блок <code>tool_result</code>, где <code>tool_use_id=t1</code>. Так каждому вызову можно
            сопоставить его результат, даже если модель запросила несколько операций сразу. Теперь она
            может ответить, когда получится встретиться.
          </p>
          <p>
            В нашем примере инструмент исполняется на стороне приложения. Некоторые инструменты
            исполняет провайдер модели. В обоих вариантах кто-то должен предоставить доступ к данным.
            Если у клиента только право читать расписание, фраза «поставь встречу на 15:00» этих прав
            не расширит.
          </p>
          <p>
            Инструментом может быть и управление интерфейсом. Вместо <code>free_slots</code> модель
            получает снимок экрана и операции мыши и клавиатуры. Исполнитель открывает календарь,
            возвращает новый снимок, и следующий шаг зависит от того, что появилось на экране. Такой
            доступ уместен, например, когда у приложения нет API для нужной операции.
          </p>
        </>,
        refs: chapterRefs.tools,
      },
      mcp: {
        short: 'Протокол MCP',
        title: 'MCP: как подключаются внешние системы',
        intro: <>
          Пока календарём пользуется один чат, <code>free_slots</code> можно реализовать прямо в нём.
          Если те же операции нужны в IDE и в фоновом сервисе, удобнее один раз реализовать адаптер
          календаря и дать всем трём приложениям общий способ узнать, что он умеет и как его вызвать.
          Такую задачу решает <strong>Model Context Protocol</strong> (MCP).
        </>,
        body: <>
          <p>
            Приложение выступает хостом. Внутри хоста для каждого MCP-сервера есть свой клиент. Один
            может общаться с сервером календаря, другой с сервером трекера задач. Кроме инструментов
            серверы могут предоставлять ресурсы для чтения и шаблоны промптов.
          </p>
          <p>
            Чтобы узнать, какие инструменты предоставляет сервер, клиент запрашивает{' '}
            <code>tools/list</code>. Хост отбирает разрешённые операции и преобразует их описания в
            формат API модели. Когда модель возвращает знакомый <code>tool_use</code>, хост проверяет
            запрос, а клиент отправляет <code>tools/call</code> с именем операции и аргументами. Ответ
            сервера приложение превращает в <code>tool_result</code>.
          </p>
          <p>
            В трассе одной операции теперь два идентификатора. <code>t1</code> связывает запрос
            инструмента и результат в диалоге с моделью. JSON-RPC <code>id=42</code> связывает запрос
            и ответ между клиентом и сервером MCP. Если заменить MCP-сервер локальной функцией, пара
            сообщений с <code>42</code> исчезнет, а обмен с моделью можно оставить как есть.
          </p>
          <p>
            Через MCP можно подключить и <code>search_docs</code>. Тогда протокол определяет, как
            вызвать поиск, а RAG описывает, как использовать найденные фрагменты для генерации. Можно
            собрать RAG с локальным индексом без MCP. Можно через MCP создать событие в календаре без
            всякого RAG.
          </p>
        </>,
        refs: chapterRefs.mcp,
      },
      harness: {
        short: 'Харнесс и цикл агента',
        title: 'Кто управляет агентным циклом',
        intro: 'В IDE я прошу переименовать метод и обновить все места вызова. Какие файлы менять дальше, может стать ясно только после первой сборки.',
        body: <>
          <p>
            Допустим, поиск привёл в сгенерированный файл. Исправлять его бессмысленно: при следующей
            генерации правка исчезнет. Теперь нужно найти шаблон, изменить его и снова запустить
            генератор. А если компилятор укажет на другой модуль, поиск продолжится уже в нём.
          </p>
          <p>
            В чате я бы сам приносил очередную ошибку, получал рекомендацию и шёл её проверять. В{' '}
            <strong>агентном режиме</strong> приложение возвращает результат проверки модели, а та
            выбирает следующую операцию. Разница с маршрутизацией тикетов в том, что там порядок
            действий задал разработчик, а здесь он складывается во время выполнения.
          </p>
          <p>
            Программу, которая ведёт этот цикл, часто называют <strong>харнессом</strong> (harness).
            В терминале эту роль может выполнять Claude Code. Он собирает контекст, вызывает модель и
            обрабатывает запросы инструментов. Модель предлагает правку, харнесс проверяет, разрешена
            ли запись, исполнитель меняет файл в рабочей копии. Вместе они образуют{' '}
            <strong>агента</strong>.
          </p>
          <p>
            Пока компилируется проект, держать открытым вызов модели незачем. Харнесс дождётся
            завершения процесса, сохранит результат и добавит нужные строки диагностики в контекст
            следующего хода. Цикл можно завершить по итоговому ответу модели или прервать извне,
            например когда истекло отведённое на задачу время.
          </p>
          <p>
            Продолжение прерванной задачи и сохранение правил проекта между сессиями требуют разных
            механизмов. Чтобы завтра вернуться к работе, нужно сохранить состояние конкретной сессии:
            на какой ревизии работали, какие файлы успели изменить, чем закончилась сборка. Чтобы в
            следующей задаче не объяснять заново, как в команде принято обновлять клиент, нужна
            инструкция, доступная между сессиями.
          </p>
          <p>
            Такую процедуру можно оформить как <strong>skill</strong>: описать её в{' '}
            <code>SKILL.md</code>, рядом положить шаблон клиента и скрипт генерации. В VS Code агент
            может загрузить инструкцию, когда задача подходит под её описание. Инструкция объясняет,
            как обновлять клиент. Право запустить генератор по-прежнему задаёт среда исполнения.
          </p>
        </>,
        refs: chapterRefs.harness,
      },
      orchestration: {
        short: 'Оркестрация',
        title: 'Оркестрация: несколько независимых контекстов',
        intro: <>
          Вернёмся к просьбе из начала статьи. Вышла новая версия API. Нужно обновить клиенты для
          Python и Java, у каждого свой репозиторий и правила совместимости. Один агент справится с
          обоими по очереди. Но тогда к моменту работы над типами в Java в его истории может остаться
          вывод <code>pytest</code>.
        </>,
        body: <>
          <p>
            Здесь можно разделить работу по репозиториям. Координатор фиксирует версию API, выдаёт
            каждому агенту рабочую копию, цель и доступные операции. Дальше у каждого свой цикл:
            найти затронутые места, выбрать способ обновления, проверить результат. Модель в обеих
            сессиях может быть одной и той же. Разделены истории, инструменты и рабочее состояние.
          </p>
          <p>
            Для сборки общего результата координатору достаточно знать, к какой ревизии относится
            патч, где он лежит, какие проверки прошли и что осталось нерешённым. Если клиент для
            Python готов, а в Java изменился публичный тип, координатор может вернуть на доработку
            только Java-клиент. Такое распределение задач, управление зависимостями и сбор результатов
            называют <strong>оркестрацией</strong>.
          </p>
          <p>
            Координатором может быть обычный код. Если перечень репозиториев и обязательные проверки
            известны, их удобно задать в CI. Модель на этом уровне пригодится, когда само разбиение
            задачи зависит от находок по ходу работы. А если оба клиента целиком генерируются одной
            командой, хватит двух параллельных заданий сборки.
          </p>
        </>,
        refs: chapterRefs.orchestration,
      },
      service: {
        short: 'Автономная работа',
        title: 'Автономная работа: что остаётся после закрытия чата',
        intro: 'Если запустить агента на удалённом исполнителе, можно закрыть IDE и позже забрать результат. Это решает вопрос, где продолжить начатую работу. А кто запустит следующую? У постоянно работающей системы появляется источник новых задач. Например, автоматизации GitHub Copilot можно запускать по расписанию или по событиям в репозитории.',
        body: <>
          <p>
            Для обновления SDK можно подписаться на событие <code>release</code> с действием{' '}
            <code>published</code> в репозитории API. В нашей схеме обработчик кладёт задание в
            очередь. Воркер по ключу «репозиторий + идентификатор релиза» находит или создаёт запуск.
            Координатор открывает сессии для обоих клиентов и сохраняет состояние каждой. После
            перезапуска он сможет продолжить работу над Java-клиентом, не трогая готовый патч для
            Python.
          </p>
          <p>
            Если следующий релиз выйдет через месяц, весь этот месяц модели могут вообще не
            вызываться. Между запусками достаточно сохранить подписку, правила выполнения и состояние
            задач. Постоянно работает служба, а у каждой агентной сессии есть начало и конец.
          </p>
          <p>
            При восстановлении важно различать состояние задачи и то, что уже произошло во внешней
            системе. Допустим, сервис создал pull request, но воркер завершился до записи его номера.
            Очередь может доставить задание повторно. Прежде чем создавать PR ещё раз, исполнитель
            сверяет репозиторий, исходную ветку и ревизию с уже созданными PR. Если получатель
            поддерживает идемпотентную запись, можно повторить её с прежним ключом. Когда исход
            установить нельзя, безопаснее остановить повторную запись.
          </p>
          <p>
            В штатном случае служба без участия человека открывает два PR с результатами проверок.
            Право на слияние ей не требуется. Если сборка не проходит, а время на исправление истекло,
            служба сохраняет патч и диагностику, ставит задаче статус <code>needs_review</code> и
            уведомляет владельца библиотеки. Так команда заранее решает, в какой момент ей нужно
            вернуться к работе.
          </p>
        </>,
        refs: chapterRefs.service,
      },
    },
    conclusionTitle: 'Где проходит граница автономности',
    conclusion: <>
      <p>
        Приложение, которое каждую ночь вызывает модель ровно один раз и отправляет сводку, работает
        автономно. Агент в редакторе может сделать десятки ходов и всё равно остановиться перед
        первой записью файла. У первого автоматизирован запуск. Второму делегирован выбор действий.
        Это разные решения.
      </p>
      <p>
        Поэтому я бы начинал проектирование с двух вопросов:{' '}
        <strong>кто выбирает следующий шаг и кто запустит следующую задачу?</strong> В обычном чате
        оба решения за мной. В IDE я могу отдать агенту первое, а второе оставить себе. В службе
        обновления SDK модель определяет, что делать с ошибкой сборки, а новый цикл запускает событие
        релиза. И ни один из этих выборов не требует менять саму языковую модель.
      </p>
    </>,
  },
  en: {
    opening: <>
      <p>&ldquo;How do I update the client to the new API version?&rdquo;</p>
      <p>&ldquo;Update the client and open a pull request.&rdquo;</p>
      <p>&ldquo;On every API release, update the clients across all supported repositories.&rdquo;</p>
      <p>
        All three requests can be typed into the exact same chat. For the first one, an explanation is
        enough. For the second, I will check whether a PR appeared in the repository. And I want to
        forget about the third until the next release, even if it ships a month later and I have long
        since closed that chat.
      </p>
      <p>
        The model can be identical in all three cases. What changes is the software around it: where
        it gets data, who chooses the next step, and what starts the work when nobody is typing in a
        chat.
      </p>
    </>,
    chapters: {
      prompt: {
        short: 'Chat and context',
        title: 'Chat: one turn of a conversation',
        intro: 'I paste a SQL query into a chat and ask why it returns duplicates. After reading the breakdown, I follow up: "What if I add DISTINCT?" The second message contains neither the query nor even a table name. To a person, it continues the conversation. At the API level, it is a brand-new model call.',
        body: <>
          <p>
            In the simplest setup, the application stores the first message and its reply. On the next
            request to a stateless API, it sends all three messages: the SQL question, the answer, and
            the follow-up about DISTINCT. If the provider stores the session itself, part of that
            bookkeeping moves to the provider side.
          </p>
          <p>
            My new <strong>prompt</strong> is only five words long. The <strong>context</strong> of
            that call is much wider. Besides my messages and the previous reply, it can include an
            application system instruction such as &ldquo;use PostgreSQL syntax.&rdquo; Because the
            context window has a fixed limit, a long chat may still show my original SQL on screen
            even after the app has replaced older turns with a short summary in what it sends to the
            model.
          </p>
          <p>
            When generating text, a large language model (LLM) computes next-token probabilities from
            the context. Each chosen token becomes part of the input for the next step. The app can
            stream tokens as they arrive and render them live, so dozens of text updates on screen can
            still belong to a single model call.
          </p>
          <p>
            If I attach a screenshot of an execution plan, a multimodal model receives the image as
            well. In voice mode, the app can stream audio and screen frames during the conversation.
            Still, being able to inspect a query plan and having permission to run SQL against a
            database live in completely separate parts of the system.
          </p>
        </>,
        refs: chapterRefs.prompt,
      },
      context: {
        short: 'Model in an app',
        title: 'A model inside an application',
        intro: 'In an IDE, I can highlight a function and ask about it in a side panel. Or I can simply pause mid-line: the editor gathers the surrounding code, requests a completion, and renders it inline. In the second case, I never wrote a prompt at all.',
        body: <>
          <p>
            In both cases, the application decides when to invoke the model and where the output goes.
            Once the next consumer of that output is another piece of code, free-form prose becomes an
            awkward interface.
          </p>
          <p>
            Suppose a support service routes incoming tickets to owning teams. Its request to the
            model includes the ticket text and a response schema with <code>component</code> and{' '}
            <code>summary</code> fields. When generation completes normally, the model returns
            structured data. The service looks up <code>component</code> in its catalog, finds the
            owner, and places the ticket in that team&apos;s queue. If generation stops early, the
            service cannot assume the response contains a valid object to parse.
          </p>
          <p>
            If a component changes owners tomorrow, updating the catalog entry is enough. Here the
            model extracts fields while routing stays in application code. A predetermined sequence
            like this is commonly called a <strong>workflow</strong>.
          </p>
          <p>
            Now suppose the service also has to draft a reply linking to the relevant documentation.
            The ticket alone no longer contains the passage it needs.
          </p>
        </>,
        refs: chapterRefs.context,
      },
      rag: {
        short: 'RAG and retrieval',
        title: 'RAG: the application assembles context',
        intro: <>
          A user asks: &ldquo;How many times does the client retry a request?&rdquo; The library
          author named that setting <code>RetryPolicy.maxAttempts</code>. In a chat, you could copy
          the relevant paragraph from the docs by hand. In a support service, search takes over that
          job.
        </>,
        body: <>
          <p>
            Two pipelines run on different schedules here. <strong>When documentation updates</strong>,
            an indexer splits it into chunks and stores each chunk&apos;s source link, version, and
            access permissions. An embedding model turns chunks into vectors for semantic search,
            while a full-text index catches exact parameter names mentioned in a ticket.
          </p>
          <p>
            <strong>When a ticket arrives</strong>, the service retrieves the chunks closest to the
            question vector and combines them with full-text search results, filtered to sections the
            user is allowed to see for their client version. It passes those excerpts along with the
            question to the language model to draft the answer, and pulls the documentation link from
            the chunk metadata.
          </p>
          <p>
            Generating answers grounded in retrieved material is called <strong>RAG</strong>{' '}
            (retrieval-augmented generation). When the default retry count changes, updating the
            document and its index entry is enough; the model&apos;s weights stay untouched. Only the
            selected excerpts enter a given call&apos;s context, even when the index holds every
            version of the manual.
          </p>
          <p>
            In that design, application code always runs retrieval before generation. Alternatively,
            the app can expose a <code>search_docs</code> operation and let the model decide during
            the conversation whether to search and what query to run. That is a special case of tool
            calling.
          </p>
        </>,
        refs: chapterRefs.rag,
      },
      tools: {
        short: 'Tool calling',
        title: 'Tools: from text to action',
        intro: '"Find a free half-hour on my calendar." In a chat, that looks like one prompt and one reply. Inside the application, it can take two model calls and a calendar API request.',
        body: <>
          <p>
            In the first request, the app sends the user&apos;s question together with a{' '}
            <code>tool</code> definition: the name <code>free_slots</code>, its description, and its
            argument schema. In Claude Messages API terms, the model replies with a{' '}
            <code>tool_use</code> block containing the operation name,{' '}
            <code>duration_minutes=30</code>, and a call identifier such as <code>t1</code>. That ends
            the first model call; the calendar has not received a single request yet.
          </p>
          <p>
            The application validates the arguments and user permissions, calls the calendar API, and
            collects the open intervals. In the second request to the model, it includes the previous
            assistant turn and a <code>tool_result</code> block with <code>tool_use_id=t1</code> so
            each result matches its call even when the model asks for several operations at once. Only
            then can the model answer when a meeting fits.
          </p>
          <p>
            In this example, the application executes the tool. Some tools run on the model
            provider&apos;s side instead. Either way, something still has to grant access to the
            underlying system. If the client only has permission to read the schedule, typing
            &ldquo;book a meeting at 15:00&rdquo; does not expand those permissions.
          </p>
          <p>
            A tool can also drive a graphical interface. Instead of calling <code>free_slots</code>,
            the model receives a screenshot along with mouse and keyboard actions. The executor opens
            the calendar and returns a fresh screenshot, and the next step depends on what appears on
            screen. This approach fits when an application has no API for the needed task.
          </p>
        </>,
        refs: chapterRefs.tools,
      },
      mcp: {
        short: 'MCP protocol',
        title: 'MCP: how external systems connect',
        intro: <>
          While only one chat uses the calendar, <code>free_slots</code> can live right inside that
          app. Once the same operations are needed in an IDE and a background service, it is cleaner
          to build one calendar adapter and give all three applications a shared way to discover what
          it offers and invoke it. That is what <strong>Model Context Protocol</strong> (MCP) solves.
        </>,
        body: <>
          <p>
            The application acts as the host, running a dedicated client for each MCP server. One
            client can talk to a calendar server while another talks to an issue tracker. Alongside
            tools, servers can also expose readable resources and prompt templates.
          </p>
          <p>
            To learn what a server provides, the client calls <code>tools/list</code>. The host
            filters for allowed operations and translates their schemas into the model API&apos;s
            format. When the model returns a familiar <code>tool_use</code> block, the host checks the
            request and the client sends <code>tools/call</code> with the tool name and arguments. The
            app then wraps the server&apos;s reply back into a <code>tool_result</code>.
          </p>
          <p>
            A trace of one operation now carries two identifiers. <code>t1</code> pairs the tool
            request and result in the dialogue with the model, while JSON-RPC <code>id=42</code> pairs
            the request and response between the MCP client and server. Replace the MCP server with a
            local function and the <code>42</code> pair disappears, while the exchange with the model
            stays unchanged.
          </p>
          <p>
            You can expose <code>search_docs</code> over MCP as well. The protocol defines how to call
            the search operation, while RAG describes how retrieved excerpts ground generation. You
            can build RAG over a local index without MCP, and you can create a calendar event over MCP
            without any RAG at all.
          </p>
        </>,
        refs: chapterRefs.mcp,
      },
      harness: {
        short: 'Harness and agent loop',
        title: 'Who drives the agent loop',
        intro: 'In an IDE, I ask to rename a method and update every call site. Which files still need changes may only become clear after the first build.',
        body: <>
          <p>
            Suppose search leads to a generated file. Editing it directly is pointless because the
            next codegen run will overwrite it. Now you have to find the template, update it, and run
            the generator again. If the compiler then points to another module, the search continues
            there.
          </p>
          <p>
            In a plain chat, I would paste each new error myself, read the suggestion, and go verify
            it. In <strong>agent mode</strong>, the application feeds the check result back to the
            model, and the model picks the next action. Unlike ticket routing, where a developer fixed
            the order of steps in advance, the sequence emerges at runtime.
          </p>
          <p>
            The program running this loop is often called a <strong>harness</strong>. In a terminal,
            Claude Code can play that role: it gathers context, calls the model, and handles tool
            requests. The model proposes an edit, the harness checks whether writing is permitted, and
            the executor updates the working tree. Together they form an <strong>agent</strong>.
          </p>
          <p>
            There is no reason to hold a model call open while a project compiles. The harness waits
            for the build process to finish, stores the outcome, and puts the relevant diagnostics
            into the next turn&apos;s context. The loop ends when the model produces its final answer,
            or it can be stopped externally when a time budget expires.
          </p>
          <p>
            Resuming an interrupted task and remembering project conventions across sessions require
            different mechanisms. Picking up tomorrow calls for saving the state of a specific
            session: which revision was checked out, which files changed, and how the last build
            ended. Avoiding re-explaining how the team updates a client in every future task calls for
            shared instructions available across sessions.
          </p>
          <p>
            A procedure like that can be packaged as a <strong>skill</strong>: documented in{' '}
            <code>SKILL.md</code> alongside the client template and generation script. In VS Code, an
            agent can load the instructions when a task matches their description. The skill explains
            how to update the client, while permission to run the generator is still enforced by the
            runtime environment.
          </p>
        </>,
        refs: chapterRefs.harness,
      },
      orchestration: {
        short: 'Orchestration',
        title: 'Orchestration: several independent contexts',
        intro: <>
          Return to the request from the start of the article. A new API version shipped, and both
          the Python and Java clients need updates, each with its own repository and compatibility
          rules. A single agent could handle them one after another, but by the time it edits Java
          types, <code>pytest</code> output from the Python run may still sit in its history.
        </>,
        body: <>
          <p>
            Splitting the work by repository keeps those contexts separate. A coordinator pins the API
            version and gives each agent its own working copy, goal, and allowed operations. From
            there each runs its own loop: locate affected code, choose the update, and verify the
            result. Both sessions can use the exact same model while isolating history, tools, and
            working state.
          </p>
          <p>
            To assemble the overall outcome, the coordinator only needs to know which revision a patch
            targets, where it lives, which checks passed, and what remains unresolved. If the Python
            client is ready while a public type broke in Java, the coordinator can send only the Java
            client back for rework. Assigning tasks, managing dependencies, and collecting results in
            this way is called <strong>orchestration</strong>.
          </p>
          <p>
            The coordinator itself can be plain code. When the repository list and required checks are
            known ahead of time, defining them in CI is straightforward. Putting a model at the
            coordination layer helps when breaking down the work depends on discoveries made along the
            way. And if both clients are regenerated by a single command, two parallel build jobs are
            already enough.
          </p>
        </>,
        refs: chapterRefs.orchestration,
      },
      service: {
        short: 'Autonomous service',
        title: 'Autonomous work: what remains after closing the chat',
        intro: 'Running an agent on a remote executor lets you close your IDE and collect the result later. That answers where ongoing work continues, not what starts the next job. A continuously running system needs a source of new tasks: for example, GitHub Copilot automations can run on a schedule or in response to repository events.',
        body: <>
          <p>
            For SDK updates, you can subscribe to the <code>release</code> event with the{' '}
            <code>published</code> action in the API repository. In our design, the handler enqueues a
            job. A worker looks up or creates a run keyed by repository plus release ID. The
            coordinator opens sessions for both clients and persists each one&apos;s state, so after a
            restart it can resume the Java client without redoing the finished Python patch.
          </p>
          <p>
            If the next release arrives a month later, models may not be called once during that whole
            month. Between runs, only the subscription, execution rules, and task state need to
            persist. The service stays up continuously, while every agent session has a clear start
            and end.
          </p>
          <p>
            During recovery, it matters to distinguish internal task state from side effects that
            already happened in an external system. Suppose the service created a pull request, but
            the worker crashed before recording its number. The queue may deliver the job again.
            Before opening another PR, the executor checks existing PRs against the repository, source
            branch, and revision. If the target API supports idempotent writes, the call can be
            retried with the same key; when the outcome cannot be verified, stopping the duplicate
            write is safer.
          </p>
          <p>
            On the happy path, the service opens two PRs with check results without human involvement
            and without needing merge rights. If a build still fails when the retry budget runs out,
            the service saves the patch and diagnostics, marks the task <code>needs_review</code>, and
            notifies the library owner. That way the team decides in advance exactly when a human
            should step back in.
          </p>
        </>,
        refs: chapterRefs.service,
      },
    },
    conclusionTitle: 'Where the boundary of autonomy lies',
    conclusion: <>
      <p>
        An app that calls a model once every night and emails a digest runs autonomously. An agent in
        an editor can take dozens of steps and still pause before writing its first file. The first
        automates triggering; the second delegates action selection. Those are separate architectural
        choices.
      </p>
      <p>
        That is why I start designing with two questions:{' '}
        <strong>who chooses the next step, and what triggers the next task?</strong> In an ordinary
        chat, I keep both decisions. In an IDE, I can hand the first to an agent while keeping the
        second myself. In the SDK update service, the model decides how to react to a build failure
        while a release event starts each new cycle. Not one of those choices requires changing the
        language model itself.
      </p>
    </>,
  },
};
