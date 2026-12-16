(() => {
  'use strict';
  const STORAGE = { library: 'dp_library_v1', favorites: 'dp_favorites_v1', history: 'dp_history_v1' };
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const clone = x => JSON.parse(JSON.stringify(x));

  let baseLibrary, library, favorites = [], history = [], mode = 'random', currentBrief = null, constructorSlots = [], briefCounter = 0;
  const directions = [];

  // === ICONS (SVG с явными размерами, чтобы никогда не раздувались) ===
  const ICONS = {
    heart: '<svg class="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    heartFill: '<svg class="ico" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    refresh: '<svg class="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
    arrowUR: '<svg class="ico" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>',
    plus: '<svg class="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    close: '<svg class="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    chevron: '<svg class="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="6 9 12 15 18 9"/></svg>',
    edit: '<svg class="ico" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    diamond: '<svg class="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 22 12 12 22 2 12 12 2"/></svg>',
    asterisk: '<svg class="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="3" x2="12" y2="21"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/><line x1="18.4" y1="5.6" x2="5.6" y2="18.4"/></svg>'
  };

  const titleWords = [
    'Вне системы','Новая оптика','Точка напряжения','Смена координат','Не по инструкции',
    'Другой порядок','Форма сомнения','Сигнал извне','Тихий переворот','Параллельная версия',
    'Сдвиг привычного','Сложная простота','Непредусмотренный ход','Обратная сторона','Своя территория',
    'Сопротивление материала','Между строк','На пределе','Без названия','Через отрицание',
    'Второй план','Точка сборки','Другая оптика','Найди свой ритм','Сломай шаблон',
    'Убери лишнее','Добавь конфликт','Оставь след','Сделай громче','Сделай тише',
    'Сыграй на контрасте','Тишина и плотность','Ритм без повтора','Ось и смещение','Цвет как аргумент',
    'Форма как рифма','Текст как образ','Пустота как элемент','Контур и заливка','Разворот о главном',
    'Заголовок и подтекст','Читается за секунду','Смысл на развороте','Пиксель как ритм','Антисетка',
    'Сбой как приём','Случайное как осознанное','Новый контур','Свой почерк','Другая грамматика',
    'Тихая провокация','На грани узнаваемого','Три способа увидеть','Точка невозврата','Смотри внимательнее',
    'Всё лишнее — долой','Между двух огней','Своя мера','Твоя территория','Свежий взгляд',
    'Без общих мест','На своих условиях','Иначе говоря','Обратный отсчёт','Новая сборка'
  ];
  const constraints = [
    'Сократи визуальную систему до трёх основных элементов. Каждый из них должен быть функционально необходим.',
    'Построй композицию так, чтобы главный смысл считывался за две секунды, а дополнительные детали открывались при более внимательном рассмотрении.',
    'Создай две версии одной системы: предельно строгую и намеренно нарушающую собственные правила.',
    'Найди способ сохранить узнаваемость решения в очень маленьком размере и на расстоянии.',
    'Запрети себе использовать самый очевидный визуальный образ, который первым приходит в голову при взгляде на задачу.',
    'Сделай так, чтобы один элемент менял свою функцию в зависимости от формата или контекста.',
    'Ограничь композицию одним доминирующим приёмом и докажи, что его достаточно для выражения идеи.',
    'Предусмотри версию, в которой визуальная иерархия строится не на размере, а на ритме и повторении.',
    'Откажись от первого приходящего в голову решения. Начни со второго или третьего.',
    'Добавь в композицию элемент, который выглядит случайным, но работает на общую идею.',
    'Проверь, работает ли решение без цвета. Если нет — переделай композицию.',
    'Сделай так, чтобы один из параметров был виден только при внимательном рассмотрении.',
    'Найди способ показать конфликт между двумя вводными, а не их согласие.',
    'Оставь в композиции заметную «неидеальность» — так, чтобы она читалась как осознанный приём.',
    'Добавь в решение паузу: пустое место, тишину, отсутствие элемента — и докажи, что оно работает.'
  ];

  const pick = arr => arr[Math.floor(Math.random()*arr.length)];
  const shuffle = arr => [...arr].sort(() => Math.random()-.5);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const getCategory = id => library.categories.find(c => c.id === id);
  const getValue = (categoryId, valueId) => getCategory(categoryId)?.values.find(v => v.id === valueId);
  const enabledCategories = () => library.categories.filter(c => c.enabled && c.values.some(v => v.enabled));
  const makeId = prefix => prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2,7);

  // === BRIEF ENGINE ===
  const VERB_INF = {
    print: ['спроектировать','сделать','сверстать','собрать'],
    digital: ['спроектировать','собрать','продумать','построить'],
    packaging: ['разработать','спроектировать','собрать'],
    promo: ['сделать','собрать','придумать'],
    environment: ['спроектировать','продумать'],
    doc: ['собрать','описать','сверстать'],
    system: ['собрать','разработать','построить'],
    event: ['разработать','сделать','придумать'],
    merch: ['придумать','разработать','сделать'],
    data: ['построить','собрать','сверстать'],
    series: ['сделать','разработать','собрать'],
    default: ['спроектировать','сделать','разработать']
  };
  const VERB_IMP = {
    print: ['Спроектируй','Сделай','Сверстай','Собери'],
    digital: ['Спроектируй','Собери','Продумай','Построй'],
    packaging: ['Разработай','Спроектируй','Собери'],
    promo: ['Сделай','Собери','Придумай'],
    environment: ['Спроектируй','Продумай'],
    doc: ['Собери','Опиши','Сверстай'],
    system: ['Собери','Разработай','Построй'],
    event: ['Разработай','Сделай','Придумай'],
    merch: ['Придумай','Разработай','Сделай'],
    data: ['Построй','Собери','Сверстай'],
    series: ['Сделай','Разработай','Собери'],
    default: ['Спроектируй','Сделай','Разработай']
  };
  function guessFormatType(label){
    const l = (label || '').toLowerCase();
    if (/серия/.test(l)) return 'series';
    if (/постер|плакат|афиш|обложк|разворот|журнал|книг|каталог|страниц|титульн|форзац|суперобложк|бланк|конверт|визитк|папк|календар|ежедневник|блокнот|открытк/.test(l)) return 'print';
    if (/сайт|интерфейс|приложен|лендинг|экран|баннер|промостраниц|шапк.*профил|аватар|карточк.*маркетплейс/.test(l)) return 'digital';
    if (/упаковк|этикетк|бутылк|коробк|пакет|стикерпак|банк[аи]\b/.test(l)) return 'packaging';
    if (/логотип|айдентик|гайдлайн|брендбук|ui-кит|дизайн-систем|иконочн|паттерн/.test(l)) return 'system';
    if (/мерч|футболк|худи|шоппер|значк|наклейк/.test(l)) return 'merch';
    if (/навигац|вывеск|витрин|оформлен|табличк|указател/.test(l)) return 'environment';
    if (/билет|пригласительн|приглашен/.test(l)) return 'event';
    if (/инфографик|схем|карта/.test(l)) return 'data';
    if (/рассылк|email|сторис|соцсет|пост\b/.test(l)) return 'promo';
    if (/презентац|отчёт|документац|инструкц|мануал|стратегическ/.test(l)) return 'doc';
    return 'default';
  }
  function shortLabel(label, max = 22){
    const s = String(label || '').trim();
    if (s.length <= max) return s;
    return s.slice(0, max - 1).trimEnd() + '…';
  }
  function buildOpening(verbInf, verbImp, fmt, obj){
    if (fmt?.a && obj?.r) {
      return pick([
        `${verbImp} ${fmt.a} для ${obj.r}.`,
        `Задача — ${verbInf} ${fmt.a} для ${obj.r}.`,
        `Нужно ${verbInf} ${fmt.a} для ${obj.r}.`,
        `Требуется ${verbInf} ${fmt.a} для ${obj.r}.`,
        `Возьмись за ${fmt.a} для ${obj.r}.`,
        `Предстоит ${verbInf} ${fmt.a} для ${obj.r}.`
      ]);
    }
    if (fmt?.a && obj) {
      return pick([
        `${verbImp} ${fmt.a}. Объект — ${obj.label}.`,
        `${verbImp} ${fmt.a}. Тема — ${obj.label}.`,
        `Задача — ${verbInf} ${fmt.a}. Объект внимания: ${obj.label}.`
      ]);
    }
    if (fmt?.a) {
      return pick([
        `${verbImp} ${fmt.a}.`,
        `Задача — ${verbInf} ${fmt.a}.`,
        `Нужно ${verbInf} ${fmt.a}.`,
        `Возьмись за ${fmt.a}.`,
        `Предстоит ${verbInf} ${fmt.a}.`
      ]);
    }
    if (fmt) {
      return pick([
        `Твоя задача — ${fmt.label}.`,
        `Тема задания: ${fmt.label}.`,
        `В работе: ${fmt.label}.`
      ]);
    }
    if (obj) {
      return pick([
        `Работаем с объектом «${obj.label}».`,
        `Объект внимания — ${obj.label}.`,
        `В фокусе — ${obj.label}.`,
        `Тема задания — ${obj.label}.`
      ]);
    }
    return pick([
      'Экспериментальное задание без заданных рамок.',
      'Свободное упражнение: определи формат и объект сам.',
      'Открытое задание — реши, во что оно выльется.'
    ]);
 