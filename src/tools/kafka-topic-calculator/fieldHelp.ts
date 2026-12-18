import type { KafkaMessages } from './messages';

type Explanation = [meaning: string, method: string, example: string];

const ru = {
  peak: [
    'Сколько сообщений в секунду все отправители вместе будут записывать в этот топик в самый загруженный период.',
    'Посмотрите скорость записи по топику в часы пик. Для нового сервиса умножьте пиковое число операций в секунду на число событий от одной операции.',
    'Берите пик всего топика. Делить его на число партиций не нужно.',
  ],
  writeRate: [
    'Сколько сообщений в секунду одна партиция может стабильно принимать при допустимой для вас задержке. Это предел, а не доля пикового потока.',
    'В тестовом топике с одной партицией повышайте нагрузку. Возьмите последнюю устойчивую скорость без ошибок и превышения задержки. Сохраните размер сообщений, сжатие, репликацию и acks как в рабочей системе.',
    'Нет замеров? Оставьте 6 000 для примера и сравните с меньшей скоростью. Это допущение, а не норма Kafka.',
  ],
  consumerRate: [
    'Сколько сообщений один потребитель успевает полностью обработать за секунду, когда ему хватает работы.',
    'Дайте одному экземпляру читать одну партицию с накопленными сообщениями. Разделите число завершённых обработок на время в секундах. Учитывайте запросы в БД и внешние сервисы.',
    'Если известна только длительность обработки, выберите «Через батч» в дополнительных параметрах. Для поштучной обработки укажите размер 1.',
  ],
  reservePct: [
    'На сколько процентов расчётный поток должен превышать ожидаемый пик.',
    'Оцените возможный рост до следующего пересмотра конфигурации и погрешность прогноза. Не добавляйте запас повторно, если он уже учтён в пике.',
    'При пике 12 000 сообщ./с и запасе 25% цель составит 15 000 сообщ./с. Для расчёта без запаса укажите 0.',
  ],
  partitions: [
    'Общее число партиций в топике. Реплики одной партиции не считаются отдельными партициями.',
    'Посмотрите список партиций в карточке топика или значение PartitionCount в описании топика.',
    'Для нового топика попробуйте рекомендацию режима «Партиции». Здесь число задаёте вы.',
  ],
  comparisonPartitions: [
    'Число партиций в альтернативной конфигурации. Меняет строку сравнения, но не рекомендацию.',
    'Возьмите текущее число партиций из описания топика или введите вариант, который обсуждаете с командой.',
    'Если своего варианта нет, оставьте пример. В этой таблице на каждую партицию приходится один потребитель каждой группы.',
  ],
  consumers: [
    'Сколько потребителей одной группы одновременно читают этот топик. Это не число групп и не обязательно число контейнеров.',
    'Посчитайте активные экземпляры Kafka consumer в группе. Если в приложении их несколько, учитывайте каждый экземпляр отдельно.',
    'Для остановленной группы укажите 0. Для оценки времени восстановления укажите число потребителей после запуска.',
  ],
  rateInput: [
    'Выберите, как определить скорость одного потребителя.',
    'Если есть замер завершённых обработок в секунду, введите его напрямую. Если известны размер и время обработки пачки сообщений, выберите «Через батч».',
    'Используйте один способ. Не умножайте готовую скорость на размер пачки.',
  ],
  batchSize: [
    'Сколько сообщений один обработчик обычно обрабатывает за один раз.',
    'Разделите общее число обработанных сообщений на число пачек под нагрузкой. Введите характерное целое значение, а не настроенный максимум.',
    'Если сообщения обрабатываются по одному, укажите 1.',
  ],
  batchMs: [
    'Сколько миллисекунд проходит от начала обработки пачки до готовности взять следующую.',
    'Измерьте несколько последовательных циклов под нагрузкой, включая запись результата и ожидание ответов. Разделите общее время на число циклов.',
    'Указывайте время всей пачки, не одного сообщения. Размер пачки задаётся отдельно.',
  ],
  batchParallelism: [
    'Сколько пачек один потребитель действительно обрабатывает одновременно.',
    'Проверьте число параллельно выполняющихся задач внутри одного потребителя. Не включайте сюда другие экземпляры приложения.',
    'Оставьте 1, если обработка последовательная, нужен строгий порядок или вы не уверены в параллелизме.',
  ],
  rateBasis: [
    'Откуда взялась скорость обработки. Выбор меняет пояснения, но не формулу.',
    'Выберите «Замер», если проверили скорость на сопоставимых данных и инфраструктуре. Для прогноза или демонстрационных чисел выберите «Оценка».',
    'Если сомневаетесь, оставьте оценку и проверьте её нагрузочным тестом.',
  ],
  secondGroupRate: [
    'Скорость одного потребителя другой группы, которая независимо читает тот же поток целиком.',
    'Измерьте число завершённых обработок в секунду для одного экземпляра второй группы. Например, заказы могут отдельно читать биллинг и аналитика.',
    'Нет второй группы? Оставьте поле пустым. Скорости групп не складываются: нужно успевать обеим.',
  ],
  avgRate: [
    'Среднее число сообщений в секунду за обычный период, включая часы низкой нагрузки.',
    'Разделите число сообщений, записанных в топик за сутки, на число секунд в сутках. Если будни и выходные сильно отличаются, возьмите неделю.',
    'Если известен только пик, используйте его как верхнюю оценку для сценария непрерывной пиковой нагрузки.',
  ],
  messageSize: [
    'Средний размер одного сообщения после сериализации, но до сжатия. Единица выбирается рядом.',
    'Возьмите типичную выборку, сложите размеры ключей, значений и заголовков в байтах и разделите на число сообщений.',
    'Если известен только размер уже сжатых данных на сообщение, укажите его и оставьте 100% после сжатия.',
  ],
  sizeUnit: [
    'Единица, в которой вы указали размер одного сообщения.',
    'Сверьтесь с единицами исходного замера. В kB и MB используются степени 1000, в KiB и MiB используются степени 1024.',
    'Если получили длину сериализованного сообщения в байтах, выбирайте B. Переключатель меняет смысл введённого числа.',
  ],
  retentionDays: [
    'Сколько суток сообщения должны оставаться доступными для повторного чтения.',
    'Проверьте retention.ms топика и переведите миллисекунды в сутки. Для нового топика оцените максимальное время восстановления и повторного чтения.',
    'Расчёт предполагает удаление по времени. При уплотнении по ключу или ограничении по объёму фактический размер будет другим.',
  ],
  compressionPct: [
    'Какая доля исходного объёма останется после сжатия. Это не процент экономии.',
    'Разделите размер сжатой пачки на исходный размер той же пачки и выразите результат в процентах. Используйте характерные данные и ваш кодек.',
    'Если размер уменьшился вдвое, укажите 50%. Если замеров нет, начните со 100% без учёта экономии.',
  ],
  rf: [
    'Сколько копий каждой партиции хранит кластер, включая основную.',
    'Возьмите ReplicationFactor из описания топика. Для нового топика уточните требования к отказоустойчивости у команды платформы.',
    'RF = 3 означает три копии всего. Для них нужны как минимум три брокера.',
  ],
  brokers: [
    'Число брокеров, между которыми распределены или будут распределены реплики этого топика.',
    'Посмотрите размещение реплик в кластере и посчитайте уникальные брокеры. Не включайте отдельные узлы, работающие только как контроллеры.',
    'Если размещение ещё неизвестно, укажите число доступных брокеров. Объём на брокер будет средним, а не гарантированным.',
  ],
  incomingRate: [
    'Сколько новых сообщений в секунду поступает в топик, пока группа догоняет поток.',
    'Возьмите скорость записи всего топика за похожий период. Это не скорость чтения группы. Значение связано с полем пикового потока в других режимах.',
    'При расчёте по простою эта же скорость используется и за время остановки. Если поток менялся, лучше ввести измеренный lag.',
  ],
  lagInput: [
    'Выберите, как определить начальное отставание группы.',
    'Если мониторинг показывает суммарное отставание, выберите сообщения. Если известна только длительность полной остановки, выберите простой.',
    'Для частично работавшей группы точнее использовать измеренное отставание.',
  ],
  lagMessages: [
    'Сколько сообщений одной группе осталось обработать по всему топику к началу расчёта.',
    'Сложите значения LAG по партициям этого топика для одной группы в один момент времени. Не берите максимум одной партиции или сумму всех групп.',
    'Если данных нет, выберите расчёт по простою. Ноль означает, что накопленного отставания нет.',
  ],
  outageSeconds: [
    'Сколько секунд группа не читала топик, пока новые сообщения продолжали поступать.',
    'Возьмите время от остановки последнего потребителя до возобновления чтения. Калькулятор умножит длительность на входящий поток.',
    'Расчёт предполагает, что до остановки долга не было. Если он уже был, укажите суммарное отставание в сообщениях.',
  ],
} satisfies Partial<Record<keyof KafkaMessages['fields'], Explanation>>;

export type HelpField = keyof typeof ru;

const en: Record<HelpField, Explanation> = {
  peak: ['The highest combined write rate expected from all producers on this topic, in messages per second.', 'Check the topic rate at busy times. For a new service, multiply peak operations per second by events per operation.', 'Enter the whole topic rate. Do not divide by the partition count.'],
  writeRate: ['How many messages one partition can accept per second while meeting your latency goal. This is a capacity limit, not a share of the peak.', 'Increase traffic on a single-partition test topic. Use the last stable rate without errors or excessive latency. Match message size, compression, replication and acks to production.', 'No measurements? Try 6,000 and compare with a lower rate. This is an example, not a Kafka default.'],
  consumerRate: ['How many messages one busy consumer can finish processing per second.', 'Run one consumer against a partition with a backlog. Divide completed messages by elapsed seconds, including database and service calls.', 'If you only know processing time, select From batch in advanced settings. Use a batch size of 1 for individual records.'],
  reservePct: ['How far above peak traffic to set the target, as a percentage of the peak.', 'Allow for growth and forecast uncertainty until the next capacity review. Avoid counting headroom already included in the peak.', 'At 12,000 messages/s, 25% gives a target of 15,000 messages/s. Use 0 for no extra capacity.'],
  partitions: ['Total partitions in this topic, excluding extra copies.', 'Check the partition list or PartitionCount in the topic description.', 'For a new topic, try the recommendation from Partitions. This mode evaluates the count you enter.'],
  comparisonPartitions: ['An alternative partition count for the comparison table. It does not change the recommendation.', 'Enter your current count from the topic description or a proposed alternative.', 'Keep the example if undecided. The table assumes one consumer per partition in each group.'],
  consumers: ['Consumers reading this topic concurrently in a single group, not groups or containers.', 'Count active consumer instances in the group. One application process can run several.', 'Use 0 for a stopped group. For recovery, enter the number expected after restart.'],
  rateInput: ['How to specify the rate of one consumer.', 'Enter measured completions per second directly, or select From batch if you know batch size and duration.', 'Choose one method. Do not multiply a measured rate by batch size again.'],
  batchSize: ['Messages typically handled together by one worker.', 'Divide messages processed under load by completed batches. Enter a representative whole number, not the configured maximum.', 'For one record at a time, use 1.'],
  batchMs: ['Milliseconds from starting a batch to being ready for the next one.', 'Time several cycles under load, including writes and external calls. Divide elapsed milliseconds by completed cycles.', 'Use the duration of a whole batch, not a single message.'],
  batchParallelism: ['Batches processed simultaneously by one consumer.', 'Count concurrent tasks within that consumer, excluding other application instances.', 'Use 1 for sequential work, strict ordering or unknown concurrency.'],
  rateBasis: ['Where your processing rate came from. This changes guidance, not the formula.', 'Choose Measured for a test with comparable data and infrastructure, or Estimate for forecasts and examples.', 'If unsure, keep Estimate and validate under load.'],
  secondGroupRate: ['Per-consumer processing rate in another group independently reading the full topic.', 'Measure completions per second on one instance of that group. For example, billing and analytics can both read every order.', 'Leave empty for one group. Rates do not add up: both groups must keep up.'],
  avgRate: ['Average messages written per second including quieter periods.', 'Divide daily topic writes by seconds in a day, or use a full week if weekends differ.', 'If only the peak is known, use it to explore sustained peak traffic as an upper estimate.'],
  messageSize: ['Average serialized message size before compression, in the unit selected alongside.', 'Sum key, value and header bytes across a representative sample and divide by record count.', 'If you only have compressed bytes per message, enter that size and set the retained size to 100%.'],
  sizeUnit: ['The unit of your message size measurement.', 'Match your source. kB and MB use powers of 1000, KiB and MiB use powers of 1024.', 'Choose B for raw byte counts. Changing units reinterprets the number.'],
  retentionDays: ['How many days messages should remain available for replay.', 'Convert the topic retention.ms to days. For a new topic, allow enough time for recovery and replay.', 'This models time-based deletion. Compaction or size limits change actual storage.'],
  compressionPct: ['The share of original bytes remaining after compression, not the percentage saved.', 'Divide compressed batch bytes by original bytes and express the ratio as a percentage. Use representative data and the intended codec.', 'If size halves, enter 50%. Without measurements, start at 100% for no savings.'],
  rf: ['Total copies of each partition, including the leader.', 'Check ReplicationFactor in the topic description or ask your platform team about availability requirements.', 'RF = 3 means three copies in total, requiring at least three brokers.'],
  brokers: ['Brokers that will store replicas of this topic.', 'Count distinct brokers in replica assignments. Exclude controller-only nodes.', 'If unknown, use all eligible brokers. Storage per broker is an average, not a guarantee.'],
  incomingRate: ['New messages written per second while the group catches up.', 'Use the whole topic write rate for a similar period, not the group read rate. This shares the peak field with other modes.', 'The outage estimate uses this rate during downtime too. For varying rates, prefer measured lag.'],
  lagInput: ['How to determine the initial group backlog.', 'Use messages when monitoring shows total lag. Choose outage when only full downtime is known.', 'For partial service interruptions, prefer measured lag.'],
  lagMessages: ['Messages still pending in one group across this topic at the start of recovery.', 'Sum partition LAG for the same topic and group at one point in time. Do not use the highest partition lag or add different groups.', 'If unknown, use outage duration. Zero means no existing backlog.'],
  outageSeconds: ['Seconds the entire group stopped reading while writes continued.', 'Measure from the last consumer stopping until reading resumed. The calculator multiplies this duration by the incoming rate.', 'This assumes no earlier backlog. Otherwise enter total pending messages directly.'],
};

export const fieldHelp = { ru, en };
