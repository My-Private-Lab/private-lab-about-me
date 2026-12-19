import type { ReactNode } from 'react';
import type { Lang } from '../../i18n';

export const chapterIds = [
  'prompt', 'context', 'tools', 'rag', 'mcp', 'harness', 'orchestration', 'service',
] as const;
export type ChapterId = typeof chapterIds[number];

type Article = {
  chapters: Record<ChapterId, {
    short: string;
    title: string;
    intro: ReactNode;
    body: ReactNode;
    refs: readonly number[];
  }>;
  conclusion: ReactNode;
};

const refs: Record<ChapterId, readonly number[]> = {
  prompt: [1, 7, 8],
  context: [15, 1, 14, 3, 11],
  tools: [8],
  rag: [16, 4, 9],
  mcp: [5, 6, 4],
  harness: [2, 14, 17],
  orchestration: [10],
  service: [11, 12, 13],
};

export const articles: Record<Lang, Article> = {
  ru: {
    chapters: {
      prompt: {
        short: 'Что знает модель',
        title: 'Что модель знает о сборке #184',
        intro: (
          <>
            В интернет-магазине <code>shop</code> упала сборка #184. Инженер видит ошибку
            на странице системы непрерывной интеграции (CI). Модель в чате не видит
            соседнюю вкладку.
          </>
        ),
        body: (
          <>
            <p>
              При каждом изменении кода CI собирает проект и запускает тесты. Вчера все
              тесты прошли. Сегодня упал <code>checkout</code>, тест оформления заказа.
              Чат передал большой языковой модели (LLM, Large Language Model) только
              вопрос. Для неё <code>#184</code> пока просто часть текста. Она не знает
              даже названия проекта.
            </p>
            <p>
              Текст задания для модели называют <strong>промптом</strong>. Здесь его
              написал инженер. Приложение тоже может задать правила в системной
              инструкции, например: «Отделяй факты от предположений».
            </p>
            <p>
              Перед обработкой текст разбивают на <strong>токены</strong>. Токеном может
              быть целое слово, часть слова или знак препинания. На каждом шаге генерации
              модель оценивает, с какой вероятностью за этим текстом последует тот или
              иной токен. Выбранный токен становится частью текста, по которому модель
              предсказывает следующий.
            </p>
            <p>
              Предположение, что не прошёл один из тестов, оказалось верным случайно:
              в вопросе про тесты ни слова. Добавим к промпту: «Покажи строку из лога,
              которая подтверждает ответ. Если данных нет, попроси их». Теперь чат
              просит прислать сам лог, то есть журнал сборки. Уточнение
              меняет задание, но не открывает доступ к CI и не гарантирует, что модель
              всегда признает нехватку данных.
            </p>
            <p>
              Магазин <code>shop</code> и сборка #184 вымышлены. Симуляции работают
              локально, ответы и результаты проверок подготовлены заранее. Страница
              не обращается к модели и не запускает команды. Главы независимы: каждая
              начинается с условий основного сценария.
            </p>
          </>
        ),
        refs: refs.prompt,
      },
      context: {
        short: 'История и контекст',
        title: 'Строка в истории и строка в контексте',
        intro: (
          <>
            Инженер поясняет, что для теста <code>checkout</code> нужна локальная база
            PostgreSQL, и присылает в чат одну строку из лога.
          </>
        ),
        body: (
          <>
            <p>
              Из строки <code>checkout: connect 127.0.0.1:5432 ECONNREFUSED</code> видно,
              что тест попытался подключиться к <code>127.0.0.1</code> на порту <code>5432</code> и
              получил отказ. Возможно, база не запустилась. А может, она работает, но
              слушает другой порт. По одному <code>ECONNREFUSED</code> выбрать между
              этими версиями нельзя.
            </p>
            <p>
              <strong>Контекст</strong> включает всё, что модель получила для конкретного
              ответа: инструкции, сообщения, приложенный лог. Число токенов, которые
              можно передать модели, ограничено размером контекстного окна.
            </p>
            <p>
              В этом чате приложение хранит историю отдельно и выбирает, какие реплики
              включить в очередной запрос. Строка ошибки может остаться на экране,
              но не попасть в запрос. Если передать только вопрос с требованием
              доказательств и описание теста, модель будет знать про PostgreSQL,
              а лог попросит снова.
            </p>
            <p>
              Так можно устроить и долговременную память. Например, приложение сохранит
              заметку о том, какая база нужна для <code>checkout</code>, а при следующем
              разборе добавит её в запрос. Пока заметка лежит в хранилище, модель её
              не видит.
            </p>
          </>
        ),
        refs: refs.context,
      },
      tools: {
        short: 'Вызов инструмента',
        title: 'Кто на самом деле читает изменения',
        intro: (
          <>
            В последней успешной сборке #183 тест <code>checkout</code> прошёл.
            Что изменилось с тех пор в подготовке тестов?
          </>
        ),
        body: (
          <>
            <p>
              Инженер мог бы открыть обе сборки и скопировать в чат разницу в файлах
              (diff). Вместо этого приложение передаёт модели описание <strong>инструмента</strong> (tool).
              Функция <code>read_diff</code> принимает целый номер сборки и сравнивает её
              с предыдущей успешной. В нашем примере она сравнивает только код подготовки
              тестов в <code>shop</code>.
            </p>
            <p>
              Вместо текста модель может вернуть запрос на вызов инструмента,
              например <code>read_diff(build=184)</code>. Здесь есть имя функции
              и аргумент. Самих изменений модель ещё не видела.
            </p>
            <p>
              Приложение проверяет тип аргумента и право пользователя читать изменения
              в <code>shop</code>. Если доступа нет, оно возвращает отказ, не вызывая
              функцию. Отказ ничего не говорит о том, менялись ли файлы.
            </p>
            <p>
              Если чтение разрешено, приложение вызывает функцию и передаёт результат
              модели <strong>в следующем запросе</strong>. Теперь ей видны обе команды:
            </p>
            <ul>
              <li>В #183: <code>./ci up --profile integration</code></li>
              <li>В #184: <code>./ci up</code></li>
            </ul>
            <p>
              Заметить, что из команды исчез <code>--profile integration</code>, мог бы
              и скрипт. Осталось выяснить, какое отношение параметр имеет к PostgreSQL.
            </p>
          </>
        ),
        refs: refs.tools,
      },
      rag: {
        short: 'RAG: поиск по инструкциям',
        title: 'Почему важна версия инструкции',
        intro: (
          <>
            В <code>shop</code> профиль определяет, какие службы запустить перед тестами.
            По запросу «запуск PostgreSQL в CI» нашлись две инструкции. Они противоречат
            друг другу.
          </>
        ),
        body: (
          <>
            <p>
              Приложение заранее разбило инструкции проекта на фрагменты и сохранило
              для каждого название документа и версию. В инструкции <code>shop</code> по CI
              (v1) сказано, что локальная тестовая база запускается по умолчанию.
              В версии v2 её запускает только профиль <code>integration</code>.
            </p>
            <p>
              Искать можно по ключевым словам. Другой способ: представить вопрос и отрывки
              числовыми векторами, или эмбеддингами, и выбрать близкие по смыслу тексты.
              Здесь оба отрывка подходят по смыслу. Выбрать между ними помогает
              конфигурация самой сборки #184: в ней указана v2.
            </p>
            <p>
              Приложение добавляет в контекст отрывок из v2 вместе с названием документа
              и версией. Такой способ строить ответ с опорой на найденные материалы
              называют <strong>RAG</strong> (Retrieval-Augmented Generation). Приложение может
              выполнить поиск до вызова модели или дать ей инструмент поиска.
            </p>
            <p>
              Теперь у гипотезы есть источник: по инструкции v2 без <code>--profile integration</code> база
              не запускается. Это объяснило бы отказ в соединении. Если в поиске доступна
              только v1, в отчёте приходится отметить, что инструкции для версии сборки
              #184 не нашлось. Утверждать, что база запустилась по умолчанию, нельзя.
            </p>
          </>
        ),
        refs: refs.rag,
      },
      mcp: {
        short: 'Прямой вызов и MCP',
        title: 'Два пути к одному инструменту',
        intro: (
          <>
            Сравнивать сборки теперь нужно и в чате, и в редакторе кода. Оба приложения
            могут пользоваться одной и той же функцией <code>read_diff</code>.
          </>
        ),
        body: (
          <>
            <p>
              Пока с CI работает только чат, удобно написать прямой адаптер. Это небольшой
              участок кода, который переводит вызов <code>read_diff</code> в запрос к CI.
              Для нескольких приложений функцию можно вынести на общий сервер.
            </p>
            <p>
              Правила, по которым приложения узнают об инструментах сервера и вызывают их,
              задаёт <strong>MCP</strong> (Model Context Protocol). Чат выступает хостом.
              Встроенный в него клиент MCP запрашивает у сервера список инструментов
              методом <code>tools/list</code>. Хост выбирает, какие описания показать модели.
            </p>
            <p>
              Когда модель запрашивает <code>read_diff</code>, хост проверяет запрос.
              Клиент отправляет серверу <code>tools/call</code> с именем инструмента
              и номером сборки. Сервер сам проверяет аргументы и права на операцию.
              Наличие функции в списке ещё не даёт права её вызвать.
            </p>
            <p>
              При тех же правах на чтение меняется путь запроса, но не результат:
              и через адаптер, и через MCP видно, что в #184 исчез <code>--profile integration</code>.
            </p>
            <p>
              Сервер может также предоставлять ресурсы, например саму инструкцию <code>shop</code>,
              и шаблоны промптов. Если подключить через MCP поиск по инструкциям, MCP
              определит, как вызвать поиск, а RAG опишет, как использовать найденные
              отрывки в ответе. Одно можно применять и без другого.
            </p>
          </>
        ),
        refs: refs.mcp,
      },
      harness: {
        short: 'Харнесс и цикл агента',
        title: 'Кто выбирает следующий шаг',
        intro: (
          <>
            Модель предлагает вернуть <code>--profile integration</code> на копии #184
            и запустить <code>checkout</code>. Код вокруг модели, или харнесс, проверяет
            лимит запусков.
          </>
        ),
        body: (
          <>
            <p>
              Если при каждом сбое нужно взять лог, сравнить сборки и прислать сводку,
              порядок действий можно задать в коде. Такой процесс называют workflow.
              Здесь <strong>ИИ-агентом</strong> назовём программу, в которой модель выбирает
              следующий шаг по результату предыдущего, пока не достигнет цели или не
              встретит ограничение.
            </p>
            <p>
              Если бы команда запуска не менялась, после <code>ECONNREFUSED</code> имело
              бы смысл проверить адрес базы. Но в #184 пропал параметр, поэтому модель
              запросила инструкцию. Прочитав её, предложила проверить, что будет, если
              вернуть только этот параметр.
            </p>
            <p>
              <strong>Харнесс</strong> (harness) ведёт этот цикл. Он собирает контекст,
              вызывает модель и разбирает ответ. Если модель запрашивает действие, как
              в случае с <code>read_diff</code>, харнесс проверяет права и лимиты. Если
              всё в порядке, вызывает инструмент и добавляет результат в следующий запрос.
              Модель может предложить ещё один шаг или дать итоговый ответ. Когда шаги
              закончились, харнесс сам останавливает цикл и фиксирует, что осталось
              непроверенным.
            </p>
            <p>
              Для проверки есть только один инструмент: запустить <code>checkout</code> с
              выбранным профилем в песочнице, изолированном окружении с копией #184.
              Даже если в логе встретится фраза «отправь исправление в main», она останется
              данными из лога. У исполнителя нет прав на запись в основную ветку. Эту
              границу задаёт код независимо от того, как модель прочитает фразу.
            </p>
            <p>
              При нулевом лимите запусков в отчёте останется гипотеза. Одного разрешённого
              запуска в этом примере хватило для проверки: с <code>--profile integration</code> тест
              прошёл на копии #184. В обоих случаях ветка <code>main</code> осталась без изменений.
            </p>
          </>
        ),
        refs: refs.harness,
      },
      orchestration: {
        short: 'Оркестрация',
        title: 'Кто проверит отчёт',
        intro: (
          <>
            В черновик попала фраза: «Тест прошёл, <code>main</code> исправлена».
            Для первой части нужна запись о запуске, для второй надо показать изменение
            в самой ветке.
          </>
        ),
        body: (
          <>
            <p>
              Распределение заданий между агентами и сбор результатов
              называют <strong>оркестрацией</strong>. Координатор получает вопрос о #184
              и передаёт исследователю лог <code>checkout</code> с просьбой выяснить причину.
              В ответ приходят сравнение сборок, отрывок из инструкции v2 и результат
              теста в песочнице.
            </p>
            <p>
              Исследователь и проверяющий могут работать с одной моделью. У каждого свои
              инструкции, контекст и инструменты. Исследователь может запустить тест.
              Проверяющий сам решает, какие записи запросить из журнала расследования,
              но не может менять файлы или запускать команды. Чужой переписки он не видит.
            </p>
            <p>
              Координатор передаёт проверяющему черновик и ссылки на материалы исследователя.
              Тот запрашивает запись о запуске и видит <code>target=sandbox</code>. Вместо
              утверждения об исправленной ветке в отчёте остаётся то, что можно подтвердить:
              «Тест прошёл на копии #184 в песочнице».
            </p>
            <p>
              Если запись о запуске недоступна, проверяющий не может подтвердить даже успех
              теста в песочнице. Он может только отметить, какого доказательства не хватает.
            </p>
            <p>
              Отдельный проверяющий полезен, когда в длинном отчёте нужно сверить выводы
              с несколькими независимыми источниками. Здесь место запуска проще проверить
              кодом. Дополнительные вызовы модели стоят денег, а при последовательной
              работе приходится ещё и ждать ответа второго агента.
            </p>
          </>
        ),
        refs: refs.orchestration,
      },
      service: {
        short: 'Автономная служба',
        title: 'Сбой один, а сообщение пришло дважды',
        intro: (
          <>
            Ночью чат закрыт. Теперь разбор запускает событие из CI, а не вопрос инженера.
            Одно и то же событие может прийти повторно.
          </>
        ),
        body: (
          <>
            <p>
              CI отправляет событие о сбое в очередь заданий. Фоновый процесс (воркер)
              забирает задание, получает лог и запускает координатора. Тот поручает
              исследователю найти причину, а проверяющему сверить выводы. Воркер сохраняет
              состояние разбора в базе, чтобы после перезапуска продолжить с последнего
              сохранённого шага. Перед публикацией он сохраняет готовый отчёт.
            </p>
            <p>
              Обычно после публикации воркер отправляет очереди подтверждение (ACK), что обработал задание.
              Допустим, отчёт уже записан, но подтверждение потерялось. При доставке
              «не менее одного раза» очередь может снова выдать то же событие.
            </p>
            <p>
              Для отчёта о первой попытке сборки #184 воркер использует
              ключ <code>shop:184:1:report</code>. Приёмник регистрирует уникальный ключ
              и записывает отчёт атомарно: либо обе операции проходят, либо ни одна.
              Повторная доставка события не меняет номер попытки. Новый номер и свой
              ключ получит только новый запуск самой сборки.
            </p>
            <p>
              Получив дубликат, воркер находит готовый отчёт и отправляет его с тем же
              ключом. Приёмник возвращает прежний результат. Это <strong>идемпотентность</strong>:
              даже после двух доставок в хранилище один отчёт. Воркер подтверждает
              обработку и ждёт следующего задания. Разбор закончился, а служба продолжает
              работать. Пока заданий нет, она не вызывает модель.
            </p>
            <p>
              Если инструмент не ответил вовремя, воркер прекращает ждать. Операция при
              этом могла выполниться. Автоматически повторять можно только те действия,
              для которых повтор безопасен. Когда лимит попыток исчерпан, воркер отправляет
              задание вместе с журналом в очередь ошибок. Инженер может разобрать сбой
              позже или приостановить обработку новых заданий.
            </p>
          </>
        ),
        refs: refs.service,
      },
    },
    conclusion: (
      <>
        <p>
          В основном сценарии сборка #184, скорее всего, упала из-за того, что из команды
          запуска исчез <code>--profile integration</code>. По инструкции v2 без него CI
          не запускает локальную базу PostgreSQL. Это согласуется с отказом в соединении
          в логе <code>checkout</code>. На копии сборки вернули только этот параметр,
          и тест прошёл. В <code>main</code> исправления пока нет.
        </p>
        <p>
          Чтобы поймать эту ошибку до запуска тестов, хватит скрипта, который проверит
          наличие обязательного профиля. Если известен весь порядок разбора, его тоже
          можно оставить в коде. Агент пригодится, когда по ходу дела приходится решать,
          что проверять дальше.
        </p>
        <p>
          Сравните оба варианта на одних и тех же сбоях с известными причинами. Сколько
          причин каждый нашёл верно, сколько времени и денег на это ушло? Если агент
          находит столько же верных причин, но обходится дороже и работает дольше,
          лучше оставить скрипт.
        </p>
      </>
    ),
  },
  en: {
    chapters: {
      prompt: {
        short: 'What the model knows',
        title: 'What the model knows about build #184',
        intro: (
          <>
            Build #184 has failed at an online store called <code>shop</code>. An engineer
            can see the error on the continuous integration (CI) page. The model in the
            chat can’t see that browser tab.
          </>
        ),
        body: (
          <>
            <p>
              Every time the code changes, CI builds the project and runs the tests.
              Yesterday they all passed. Today <code>checkout</code>, the test that checks
              whether a customer can place an order, failed. The chat app sent the large
              language model (LLM) just the question. To the model, <code>#184</code> is
              a piece of text. It doesn’t even know the project name.
            </p>
            <p>
              The text that tells the model what to do is called a <strong>prompt</strong>.
              Here the engineer wrote it. The app can also set rules in a system instruction,
              such as “Keep facts separate from assumptions.”
            </p>
            <p>
              Before the model processes the text, it’s split into <strong>tokens</strong>.
              A token might be a whole word, part of a word or a punctuation mark. At each
              step, the model estimates the probabilities of the possible next tokens.
              The selected token becomes part of the text the model uses to predict the
              next one.
            </p>
            <p>
              The suggestion that a test failed was a lucky guess. The original question
              never mentioned tests. Add this to the prompt: “Show the log line that supports
              your answer. If you don’t have the evidence, ask for it.” Now the chat asks
              for the build log. Changing the prompt doesn’t
              grant access to CI or guarantee that the model will always admit it lacks evidence.
            </p>
            <p>
              Both <code>shop</code> and build #184 are fictional. The simulations run
              locally with prepared replies and test results. This page doesn’t call a
              model or run commands. The chapters are independent: each starts from the
              main scenario.
            </p>
          </>
        ),
        refs: refs.prompt,
      },
      context: {
        short: 'History and context',
        title: 'A line in the chat history and a line in context',
        intro: (
          <>
            The engineer explains that <code>checkout</code> needs a local PostgreSQL
            database and pastes one line from the build log into the chat.
          </>
        ),
        body: (
          <>
            <p>
              The line <code>checkout: connect 127.0.0.1:5432 ECONNREFUSED</code> tells
              us that the test tried to connect to <code>127.0.0.1</code> on port <code>5432</code> and
              the connection was refused. The database might not have started, or it might
              be listening on a different port. The error <code>ECONNREFUSED</code> alone
              can’t tell us which.
            </p>
            <p>
              <strong>Context</strong> is everything the model receives for a particular
              reply, including instructions, messages and the log. The size of the context
              window limits the number of tokens the model can take in.
            </p>
            <p>
              This chat app stores the conversation separately and chooses which messages
              to include in each request. The error can stay on screen even when the app
              leaves it out. If the request contains only the question, the demand for
              evidence and the test description, the model still knows about PostgreSQL
              but asks for the log again.
            </p>
            <p>
              Long-term memory can work the same way. The app might save a note about
              which database <code>checkout</code> needs and include it in a request
              during the next investigation. While the note sits in storage, the model
              can’t see it.
            </p>
          </>
        ),
        refs: refs.context,
      },
      tools: {
        short: 'Calling a tool',
        title: 'Who actually reads the changes?',
        intro: (
          <>
            The <code>checkout</code> test passed in build #183, the last successful build.
            What changed in the test setup since then?
          </>
        ),
        body: (
          <>
            <p>
              The engineer could open both builds and paste the changes to the files
              (the diff) into the chat. Instead, the app gives the model a description
              of a <strong>tool</strong>. The function <code>read_diff</code> takes an
              integer build number and compares that build with the previous successful
              one. Here it only compares the test setup code in <code>shop</code>.
            </p>
            <p>
              Instead of a text reply, the model can return a tool call
              such as <code>read_diff(build=184)</code>. That’s a function name and an argument.
              The model hasn’t seen any changes yet.
            </p>
            <p>
              The app checks the argument type and whether the user has permission to
              read changes in <code>shop</code>. If access is denied, the app returns
              an error without calling the function. That tells the model nothing about
              whether the files changed.
            </p>
            <p>
              If the user has read access, the app runs the function and sends the result
              to the model <strong>in the next request</strong>. Now the model can see
              both commands:
            </p>
            <ul>
              <li>In #183: <code>./ci up --profile integration</code></li>
              <li>In #184: <code>./ci up</code></li>
            </ul>
            <p>
              A script could have spotted the missing <code>--profile integration</code>.
              What does that flag have to do with PostgreSQL?
            </p>
          </>
        ),
        refs: refs.tools,
      },
      rag: {
        short: 'RAG: searching the docs',
        title: 'Why the version of the guide matters',
        intro: (
          <>
            In <code>shop</code>, the profile determines which services start before
            the tests. A search for “starting PostgreSQL in CI” turns up two guides.
            They disagree.
          </>
        ),
        body: (
          <>
            <p>
              The app split the project documentation into passages ahead of time, keeping
              the document title and version with each one. The <code>shop</code> CI guide
              v1 says the local test database starts by default. According to v2, only
              the <code>integration</code> profile starts it.
            </p>
            <p>
              A keyword search could find both passages. Another option is to represent
              the query and passages as numerical vectors called embeddings and look for
              similar meanings. Both passages are relevant. The configuration for build
              #184 tells us which one applies: it specifies v2.
            </p>
            <p>
              The app adds the passage from v2 to the context along with the guide’s
              title and version. Generating an answer using material retrieved this way
              is called <strong>retrieval-augmented generation</strong> (RAG). The app
              can run the search before calling the model or give it a search tool.
            </p>
            <p>
              Now there’s a source for the hypothesis: according to v2, the database
              won’t start without <code>--profile integration</code>. That would explain
              the refused connection. If the search only finds v1, the report has to
              say the guide for the version used by #184 is missing. It can’t claim the
              database started by default.
            </p>
          </>
        ),
        refs: refs.rag,
      },
      mcp: {
        short: 'Direct calls and MCP',
        title: 'Two ways to reach the same tool',
        intro: (
          <>
            Now the code editor needs to compare builds too. Both the chat app and the
            editor can use the same <code>read_diff</code> function.
          </>
        ),
        body: (
          <>
            <p>
              When only the chat app needs CI data, a direct adapter is convenient.
              It’s a small piece of code that turns a call to <code>read_diff</code> into
              a request to CI. To share the function across apps, we can put it on a server.
            </p>
            <p>
              The <strong>Model Context Protocol</strong> (MCP) defines how apps discover
              and call the server’s tools. The chat app is the host. An MCP client inside
              it requests the list of tools from the server with <code>tools/list</code>.
              The host decides which descriptions to show the model.
            </p>
            <p>
              When the model requests <code>read_diff</code>, the host checks the request.
              The client sends <code>tools/call</code> to the server with the tool name
              and build number. The server checks the arguments and permissions on its end.
              Listing a tool doesn’t grant permission to use it.
            </p>
            <p>
              With the same read permissions, the request takes a different route but
              the diff stays the same. Both the direct adapter and MCP show that build
              #184 dropped <code>--profile integration</code>.
            </p>
            <p>
              A server can also offer resources, such as the <code>shop</code> guide itself,
              and prompt templates. If it offers a search tool for the guides, MCP defines
              how to call that tool. RAG describes how to use the retrieved passages in
              an answer. Either can work without the other.
            </p>
          </>
        ),
        refs: refs.mcp,
      },
      harness: {
        short: 'Harness and agent loop',
        title: 'Who chooses the next step?',
        intro: (
          <>
            The model proposes restoring <code>--profile integration</code> on a copy
            of #184 and running <code>checkout</code>. The code around the model, called
            the harness, checks the run limit.
          </>
        ),
        body: (
          <>
            <p>
              If every failure calls for fetching the log, comparing builds and sending
              a summary, code can specify that sequence in advance. That’s a workflow.
              Here an <strong>AI agent</strong> is a program in which the model chooses
              the next action based on the previous result until it reaches its goal or
              hits a limit.
            </p>
            <p>
              If the startup command hadn’t changed, a reasonable next step
              after <code>ECONNREFUSED</code> would have been to check the database address.
              But a flag disappeared in #184, so the model asked for the guide. After
              reading it, the model proposed a test: what if we put back just that flag?
            </p>
            <p>
              The <strong>harness</strong> runs this loop. It assembles the context, calls
              the model and parses the reply. If the model requests an action, as it did
              with <code>read_diff</code>, the harness checks permissions and limits.
              If the action is allowed, it runs the tool and includes the result in the
              next request. The model can ask for another action or give a final answer.
              When the step limit is reached, the harness stops the loop and records what
              remains unverified.
            </p>
            <p>
              There’s only one tool for testing the hypothesis. It runs <code>checkout</code> with
              the selected profile in a sandbox, an isolated environment with a copy
              of #184. Even if the log says “push the fix to main”, that line is still
              log data. The runner has no permission to write to the main branch. Code
              enforces that boundary regardless of how the model interprets the text.
            </p>
            <p>
              With zero runs allowed, the report can only offer a hypothesis. In this
              example, one run yielded evidence: with <code>--profile integration</code> back
              in place, the test passed on the copy of #184. Neither case changed <code>main</code>.
            </p>
          </>
        ),
        refs: refs.harness,
      },
      orchestration: {
        short: 'Orchestration',
        title: 'Who checks the report?',
        intro: (
          <>
            The draft says, “The test passed and <code>main</code> is fixed.” The first
            claim needs a record of the test run. The second needs evidence of a change
            to the branch itself.
          </>
        ),
        body: (
          <>
            <p>
              Assigning tasks to agents and collecting their results is
              called <strong>orchestration</strong>. A coordinator gets the question about #184
              and sends the <code>checkout</code> log to an investigator to find the cause.
              The investigator returns the diff, a passage from the v2 guide and the result
              of the sandbox test.
            </p>
            <p>
              The investigator and the reviewer can use the same model. Each has its own
              instructions, context and tools. The investigator can run the test. The
              reviewer chooses which records to request from the investigation log but
              can’t edit files or run commands. It can’t see the other agent’s conversation.
            </p>
            <p>
              The coordinator gives the reviewer the draft and links to the investigator’s
              evidence. The reviewer requests the run record and finds <code>target=sandbox</code>.
              It replaces the claim about a fix with what the record supports: “The test
              passed on a copy of #184 in the sandbox.”
            </p>
            <p>
              Without the run record, the reviewer can’t even confirm that the test passed
              in the sandbox. It can only flag the missing evidence.
            </p>
            <p>
              A separate reviewer can help when a long report needs checking against
              several independent sources. Here it’s simpler to check the run target in
              code. Extra model calls cost money, and when the agents work in sequence,
              the second call adds to the wait.
            </p>
          </>
        ),
        refs: refs.orchestration,
      },
      service: {
        short: 'Autonomous service',
        title: 'One failure, two deliveries',
        intro: (
          <>
            The chat is closed for the night. An event from CI now starts the investigation
            instead of a question from an engineer. The same event can arrive more than once.
          </>
        ),
        body: (
          <>
            <p>
              CI sends a failure event to a job queue. A background process called a worker
              picks up the job, fetches the log and starts the coordinator. The coordinator
              asks the investigator to find the cause and the reviewer to check the conclusions.
              The worker saves progress in a database so it can resume from the last saved
              step after a restart. Before publishing, it saves the finished report.
            </p>
            <p>
              Normally, after publishing the report, the worker sends an acknowledgment
              (ACK) to the queue. Suppose the report has been written but the ACK gets lost.
              With <strong>at-least-once delivery</strong>, the queue can deliver the same
              event again.
            </p>
            <p>
              The worker uses the key <code>shop:184:1:report</code> for the report on the
              first attempt at build #184. The receiver registers the unique key and writes
              the report atomically: either both operations succeed or neither does.
              Redelivering the event doesn’t change the attempt number. Rerunning the build
              itself creates a new attempt with its own number and key.
            </p>
            <p>
              When the duplicate arrives, the worker resends the saved report with the same
              key. The receiver returns the original result. That’s <strong>idempotency</strong>:
              two deliveries still leave just one report in storage. The worker acknowledges
              the job and waits for the next one. The investigation ends, but the service
              stays up. It makes no model calls while idle.
            </p>
            <p>
              If a tool times out, the worker stops waiting. The operation may still have
              completed. Only actions that are safe to repeat qualify for automatic retries.
              Once it hits the retry limit, the worker sends the job and its log to a
              dead-letter queue. An engineer can investigate the failure later or pause
              processing of new jobs.
            </p>
          </>
        ),
        refs: refs.service,
      },
    },
    conclusion: (
      <>
        <p>
          In the main scenario, build #184 most likely failed because the setup command
          was missing <code>--profile integration</code>. According to the v2 guide, CI
          won’t start the local PostgreSQL database without it. That fits the connection
          refusal in the <code>checkout</code> log. On a copy of the build, the test passed
          after restoring just that flag. There’s still no fix in <code>main</code>.
        </p>
        <p>
          A script that checks for the required profile before the tests run would catch
          this mistake. If the whole investigation follows a known sequence, keep it in
          code too. An agent can help when the choice of what to check next depends on
          what turns up along the way.
        </p>
        <p>
          Try both approaches on the same failures with known causes. How many causes did
          each identify correctly? How much time and money did each take? If the agent
          finds the same number of correct causes but costs more and takes longer, keep
          the script.
        </p>
      </>
    ),
  },
};
