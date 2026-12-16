(() => {
  'use strict';
  const STORAGE = { library: 'dp_library_v1', favorites: 'dp_favorites_v1', history: 'dp_history_v1' };
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const clone = x => JSON.parse(JSON.stringify(x));

  let baseLibrary, library, favorites = [], history = [], mode = 'random', currentBrief = null, constructorSlots = [], briefCounter = 0;
  const directions = [];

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
  }

  function createBrief(params, directionId, variant='main', extra=null, preserveTitle=null){
    const direction = directions.find(d => d.id === directionId) || pick(directions);
    const values = params.map(p => ({
      categoryId: p.categoryId,
      valueId: p.valueId,
      categoryName: getCategory(p.categoryId)?.name || p.categoryName || p.categoryId,
      label: getValue(p.categoryId, p.valueId)?.label || p.label
    }));
    const meta = {};
    params.forEach(p => { const v = getValue(p.categoryId, p.valueId); if (v) meta[p.categoryId] = v; });
    const fmt = meta.format || null;
    const obj = meta.object || null;
    const sty = meta.style || null;
    const pal = meta.palette || null;
    const ctx = meta.context || null;
    const aud = meta.audience || null;
    const con = meta.constraints || null;

    const fmtType = fmt?.t || guessFormatType(fmt?.label);
    const verbInf = pick(VERB_INF[fmtType] || VERB_INF.default);
    const verbImp = pick(VERB_IMP[fmtType] || VERB_IMP.default);

    const essenceParts = [];
    essenceParts.push(buildOpening(verbInf, verbImp, fmt, obj));
    if (values.length === 2) {
      essenceParts.push(pick([
        `Задача — найти убедительную связь между вводными «${values[0].label}» и «${values[1].label}». Они должны работать как единая идея, а не как два случайных условия.`,
        `Соедини «${values[0].label}» и «${values[1].label}» так, чтобы между ними возник смысл, а не формальная сумма.`,
        `Покажи, как «${values[0].label}» и «${values[1].label}» влияют друг на друга: в чём их конфликт или общий принцип?`,
        `Обе вводные — «${values[0].label}» и «${values[1].label}» — должны читаться в решении, но не по отдельности, а вместе.`,
        `Найди между «${values[0].label}» и «${values[1].label}» продуктивное напряжение, а не буквальное соседство.`
      ]));
    } else if (values.length >= 3) {
      essenceParts.push(pick([
        `Учти три вводные одновременно: «${values[0].label}», «${values[1].label}» и «${values[2].label}». Покажи, как каждая влияет на визуальную логику.`,
        `Три вводные — «${values[0].label}», «${values[1].label}» и «${values[2].label}» — должны соединиться в цельную концепцию, а не существовать по отдельности.`,
        `Сведи «${values[0].label}», «${values[1].label}» и «${values[2].label}» в одну работу: не как список условий, а как одну идею с тремя гранями.`
      ]));
    }
    if (aud) {
      essenceParts.push(pick([
        `Аудитория — ${aud.label.toLowerCase()}.`,
        `Учитывай аудиторию: ${aud.label.toLowerCase()}.`,
        `Ориентируйся на ${aud.label.toLowerCase()}.`
      ]));
    }

    const dirParts = [];
    dirParts.push(pick([
      'Определи главный визуальный тезис и выстрой вокруг него решение.',
      'Начни с гипотезы: каким должен быть ключевой образ, если убрать всё лишнее?',
      'Найди визуальный принцип, который держит всю композицию.',
      'Сначала сформулируй идею одним предложением — и держись её.',
      'Реши, что в задаче самое главное, и подчини этому остальное.',
      'Ищи один сильный ход, а не сумму приёмов.'
    ]));
    const extraSentences = [];
    if (sty) extraSentences.push(pick([
      `Визуальный язык — ${sty.label.toLowerCase()}.`,
      `Стилистика: ${sty.label.toLowerCase()}.`,
      `Опирайся на ${sty.label.toLowerCase()}, но не превращай в стилизацию ради стилизации.`,
      `Визуальное направление — ${sty.label.toLowerCase()}.`,
      `Работай в духе: ${sty.label.toLowerCase()}.`
    ]));
    if (pal) extraSentences.push(pick([
      `Палитра — ${pal.label.toLowerCase()}.`,
      `Цветовое решение: ${pal.label.toLowerCase()}.`,
      `Ограничься палитрой: ${pal.label.toLowerCase()}.`,
      `Цветовая основа — ${pal.label.toLowerCase()}.`
    ]));
    if (ctx) extraSentences.push(pick([
      `Контекст — ${ctx.label.toLowerCase()}.`,
      `Сфера применения: ${ctx.label.toLowerCase()}.`,
      `Работаем в контексте: ${ctx.label.toLowerCase()}.`
    ]));
    if (con) extraSentences.push(pick([
      `Ограничение: ${con.label.toLowerCase()}.`,
      `Условие: ${con.label.toLowerCase()}.`,
      `Важно: ${con.label.toLowerCase()}.`,
      `Требование: ${con.label.toLowerCase()}.`
    ]));
    extraSentences.sort(() => Math.random() - .5);
    dirParts.push(...extraSentences);
    dirParts.push(pick([
      'Не иллюстрируй вводные буквально: ищи между ними общий принцип, конфликт или неожиданную точку пересечения.',
      'Оставь место для собственной визуальной гипотезы — не пересказывай условия, а ищи между ними напряжение.',
      'Помни: главное — не сумма условий, а возникшая на их стыке идея.',
      'Спроси себя, что здесь самое неожиданное — и начни с этого.'
    ]));
    let directionText = dirParts.join(' ');
    if (variant === 'alternative') {
      directionText = pick([
        `Попробуй противоположную стратегию: выбери менее очевидную точку входа. Сохрани все вводные, но поменяй их иерархию — пусть главным станет не самый заметный параметр. `,
        `Переверни логику: то, что обычно оказывается на втором плане, сделай главным. Вводные не меняются — меняется угол зрения. `,
        `Откажись от первого приходящего в голову решения. Сохрани условия, но переосмысли их иерархию: что если главным будет не тот параметр, который кажется важным? `
      ]) + directionText;
    }
    if (extra) directionText += ` Дополнительное усложнение: ${extra}`;

    let output = fmt
      ? pick([
          `Покажи ключевой макет «${fmt.label}» и объясни логику выбранной системы.`,
          `Сделай основной макет «${fmt.label}». Опиши принцип, по которому строится решение.`,
          `Дай основной результат в формате «${fmt.label}» — и коротко объясни, почему решил именно так.`
        ])
      : pick([
          'Покажи основной макет и объясни логику выбранной системы.',
          'Сделай главный результат и опиши его принцип.',
          'Дай ключевой макет — и проговори логику.'
        ]);
    if (values.length >= 3) {
      output += ' ' + pick([
        'Дополнительно покажи, как три вводные проявляются в композиции.',
        'Отдельно проговори, как каждая из трёх вводных влияет на визуальную иерархию.',
        'Покажи, где именно в решении видна каждая из трёх вводных.'
      ]);
    }

    let title;
    if (preserveTitle) {
      title = preserveTitle;
    } else {
      const contentPool = [];
      if (fmt && fmt.label) contentPool.push(String(fmt.label).trim());
      if (obj && obj.label) contentPool.push(String(obj.label).trim());
      if (pal && pal.label) contentPool.push(String(pal.label).trim());
      if (sty && sty.label) contentPool.push(String(sty.label).trim());
      if (ctx && ctx.label) contentPool.push(String(ctx.label).trim());
      if (aud && aud.label) contentPool.push(String(aud.label).trim());
      title = (contentPool.length > 0 && Math.random() < 0.5)
        ? pick(contentPool)
        : pick(titleWords);
    }

    return {
      id: makeId('brief'),
      title,
      directionId: direction.id,
      directionName: direction.name,
      params: values,
      essence: essenceParts.join(' '),
      directionText,
      output,
      extra: extra || null,
      createdAt: new Date().toISOString(),
      variant
    };
  }

  function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2300)}
  function saveLibrary(){localStorage.setItem(STORAGE.library,JSON.stringify(library))}
  function saveFavorites(){localStorage.setItem(STORAGE.favorites,JSON.stringify(favorites));updateFavoriteCount()}
  function updateFavoriteCount(){$('#favoriteCount').textContent=favorites.length;$('#drawerCount').textContent=favorites.length}
  function populateDirections(){const select=$('#directionSelect');directions.push(...library.directions);select.innerHTML='<option value="random">Случайное направление</option>'+directions.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}
  function switchMode(next){mode=next;$$('.mode-tab').forEach(b=>{const active=b.dataset.mode===mode;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active))});$('#randomControls').classList.toggle('hidden',mode!=='random');$('#constructorControls').classList.toggle('hidden',mode!=='constructor');$('#modeHint').textContent=mode==='random'?'Случайное сочетание 2 или 3 вводных':'Самостоятельный выбор 2 или 3 вводных';if(mode==='constructor'&&!constructorSlots.length){constructorSlots=[{},{}];renderConstructor()}}

  function renderConstructor(){
    const wrap=$('#constructorSlots');
    wrap.innerHTML=constructorSlots.map((slot,i)=>{
      const usedElsewhere=constructorSlots.filter((s,j)=>j!==i).map(s=>s.categoryId);
      const cats=library.categories.filter(c=>c.values.some(v=>v.enabled)&&(!usedElsewhere.includes(c.id)||c.id===slot.categoryId));
      const selectedCat=cats.find(c=>c.id===slot.categoryId)||cats[0];
      if(selectedCat&&!slot.categoryId)slot.categoryId=selectedCat.id;
      const vals=selectedCat?.values.filter(v=>v.enabled)||[];
      if(!vals.some(v=>v.id===slot.valueId))slot.valueId=vals[0]?.id||'';
      return `<div class="constructor-slot" data-slot="${i}"><div class="slot-head"><label>ПАРАМЕТР 0${i+1}</label>${i>1?`<button class="remove-slot" data-remove="${i}" aria-label="Удалить параметр">${ICONS.close}</button>`:''}</div><select class="slot-category" aria-label="Категория">${cats.map(c=>`<option value="${esc(c.id)}" ${c.id===selectedCat?.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select><select class="slot-value" aria-label="Значение">${vals.map(v=>`<option value="${esc(v.id)}" ${v.id===slot.valueId?'selected':''}>${esc(v.label)}</option>`).join('')}</select></div>`;
    }).join('');
    $('#constructorCount').textContent=`${constructorSlots.length} / 3`;
    $('#addSlot').classList.toggle('hidden',constructorSlots.length>=3);
    wrap.querySelectorAll('.constructor-slot').forEach(el=>{
      const i=+el.dataset.slot;
      $('.slot-category',el).addEventListener('change',e=>{constructorSlots[i].categoryId=e.target.value;constructorSlots[i].valueId='';renderConstructor()});
      $('.slot-value',el).addEventListener('change',e=>constructorSlots[i].valueId=e.target.value);
    });
    $$('[data-remove]',wrap).forEach(btn=>btn.addEventListener('click',()=>{constructorSlots.splice(+btn.dataset.remove,1);renderConstructor()}));
  }

  function randomParams(excludeIndex=null){const cats=shuffle(enabledCategories());if(cats.length<2){toast('Для генерации нужны минимум две активные категории.');return null}const count=Math.random()<.5?2:3;const selected=cats.slice(0,Math.min(count,cats.length));return selected.map((c,i)=>{let candidates=c.values.filter(v=>v.enabled);if(excludeIndex===i&&currentBrief){const old=currentBrief.params[i];const fresh=candidates.filter(v=>v.id!==old?.valueId);if(fresh.length)candidates=fresh}return {categoryId:c.id,valueId:pick(candidates).id}})}
  function makeUniqueRandom(){let params, key, attempts=0;do{params=randomParams();if(!params)return null;key=params.map(p=>p.categoryId+':'+p.valueId).sort().join('|');attempts++}while(history.includes(key)&&attempts<60);history.push(key);history=history.slice(-150);localStorage.setItem(STORAGE.history,JSON.stringify(history));return params}

  function generate(){
    let params,directionId=$('#directionSelect').value;
    if(mode==='random'){params=makeUniqueRandom();if(!params)return}
    else{
      if(constructorSlots.length<2){toast('Выбери минимум два параметра.');return}
      params=constructorSlots.map(s=>({categoryId:s.categoryId,valueId:s.valueId}));
      if(params.some(p=>!p.categoryId||!p.valueId)){toast('Заполни все выбранные параметры.');return}
      if(new Set(params.map(p=>p.categoryId)).size!==params.length){toast('Категории не должны повторяться.');return}
    }
    if(directionId==='random')directionId=pick(directions).id;
    currentBrief=createBrief(params,directionId);
    renderBrief();
  }

  function renderBrief(){
    if(!currentBrief)return;
    briefCounter++;
    $('#briefNumber').textContent='№ '+String(briefCounter).padStart(3,'0');
    $('#briefTitle').textContent=currentBrief.title;
    $('#briefDirection').textContent=currentBrief.directionName.toUpperCase();
    $('#parameterList').innerHTML=currentBrief.params.map((p,i)=>`<div class="parameter-chip"><small>${esc(p.categoryName)}</small><strong>${esc(p.label)}</strong><button class="chip-reroll" data-reroll="${i}" title="Заменить параметр">${ICONS.refresh}</button></div>`).join('');
    $('#briefEssence').textContent=currentBrief.essence;
    $('#briefDirectionText').textContent=currentBrief.directionText;
    $('#briefOutput').textContent=currentBrief.output;
    $('#emptyState').classList.add('hidden');
    $('#briefCard').classList.remove('hidden');
    $('#resultStatus').innerHTML='ЗАДАНИЕ СОЗДАНО <span>●</span>';
    $('#copyBrief').disabled=false;
    $('#extraNote').classList.toggle('hidden',!currentBrief.extra);
    $('#extraNote').innerHTML=currentBrief.extra?`${ICONS.asterisk} <span>УСЛОЖНЕНИЕ: ${esc(currentBrief.extra)}</span>`:'';
    updateSaveButton();
    $$('[data-reroll]').forEach(btn=>btn.addEventListener('click',()=>rerollParam(+btn.dataset.reroll)));
    $('#resultSection').scrollIntoView({behavior:'smooth',block:'start'});
  }

  function rerollParam(index){
    if(!currentBrief)return;
    const old=currentBrief.params[index],cat=getCategory(old.categoryId);
    let candidates=cat?.values.filter(v=>v.enabled&&v.id!==old.valueId)||[];
    if(!candidates.length){toast('В этой категории больше нет доступных значений.');return}
    const params=currentBrief.params.map(p=>({categoryId:p.categoryId,valueId:p.valueId}));
    params[index].valueId=pick(candidates).id;
    currentBrief=createBrief(params,currentBrief.directionId,'main',currentBrief.extra,currentBrief.title);
    renderBrief();
    toast('Параметр заменён. Остальные вводные сохранены.');
  }

  function regenerate(){
    if(!currentBrief)return;
    if(mode==='constructor'){
      currentBrief=createBrief(
        currentBrief.params.map(p=>({categoryId:p.categoryId,valueId:p.valueId})),
        currentBrief.directionId,
        'main',
        currentBrief.extra,
        currentBrief.title
      );
      renderBrief();
      toast('Описание пересобрано на тех же вводных.');
    }else{
      const params=makeUniqueRandom();
      if(params){
        let dir=$('#directionSelect').value;
        if(dir==='random')dir=pick(directions).id;
        currentBrief=createBrief(params,dir);
        renderBrief();
      }
    }
  }

  function complicate(){
    if(!currentBrief)return;
    const extra=pick(constraints.filter(x=>x!==currentBrief.extra));
    currentBrief=createBrief(
      currentBrief.params.map(p=>({categoryId:p.categoryId,valueId:p.valueId})),
      currentBrief.directionId,
      'main',
      extra,
      currentBrief.title
    );
    renderBrief();
    toast('Добавлено новое ограничение.');
  }

  function serializeBrief(b){
    return `DESIGN PLAYGROUND — ${b.title}\nНаправление: ${b.directionName}\n\nВВОДНЫЕ\n${b.params.map(p=>p.categoryName+': '+p.label).join('\n')}\n\nСУТЬ ЗАДАЧИ\n${b.essence}\n\nНАПРАВЛЕНИЕ РЕШЕНИЯ\n${b.directionText}\n\nРЕЗУЛЬТАТ\n${b.output}${b.extra?'\n\nУСЛОЖНЕНИЕ\n'+b.extra:''}`;
  }

  function updateSaveButton(){
    const saved=favorites.some(f=>f.id===currentBrief?.id);
    $('#saveFavorite').classList.toggle('saved',saved);
    $('#saveFavorite').innerHTML=saved?`${ICONS.heartFill} <span>Сохранено</span>`:`${ICONS.heart} <span>Сохранить</span>`;
  }

  function toggleFavorite(){
    if(!currentBrief)return;
    const i=favorites.findIndex(f=>f.id===currentBrief.id);
    if(i>=0){favorites.splice(i,1);toast('Удалено из избранного.')}
    else{favorites.unshift(clone(currentBrief));toast('Задание сохранено.')}
    saveFavorites();updateSaveButton();renderFavorites();
  }

  function renderFavorites(){
    updateFavoriteCount();
    const wrap=$('#favoritesList');
    if(!favorites.length){wrap.innerHTML='<div class="empty-favorites">Здесь пока нет сохранённых заданий.<br>Сохраняй интересные комбинации, чтобы вернуться к ним позже.</div>';return}
    wrap.innerHTML=favorites.map(f=>`<div class="favorite-item"><h3>${esc(f.title)}</h3><p>${esc(f.directionName)} · ${f.params.length} вводных<br>${f.params.map(p=>esc(p.label)).join(' / ')}</p><div class="favorite-item-actions"><button data-load-fav="${esc(f.id)}">ОТКРЫТЬ ${ICONS.arrowUR}</button><button data-delete-fav="${esc(f.id)}">УДАЛИТЬ ${ICONS.close}</button></div></div>`).join('');
    $$('[data-load-fav]').forEach(b=>b.addEventListener('click',()=>{currentBrief=clone(favorites.find(f=>f.id===b.dataset.loadFav));renderBrief();closeDrawers()}));
    $$('[data-delete-fav]').forEach(b=>b.addEventListener('click',()=>{favorites=favorites.filter(f=>f.id!==b.dataset.deleteFav);saveFavorites();renderFavorites();toast('Удалено.')}));
  }

  function openDrawer(id){$('#drawerBackdrop').classList.remove('hidden');$(id).classList.remove('hidden');document.body.style.overflow='hidden'}
  function closeDrawers(){$('#drawerBackdrop').classList.add('hidden');$$('.drawer').forEach(d=>d.classList.add('hidden'));document.body.style.overflow=''}

  function renderLibrary(){
    const wrap=$('#categoryManager');
    wrap.innerHTML=library.categories.map(c=>`<div class="manager-category" data-manager-cat="${esc(c.id)}"><div class="manager-category-head"><div><div class="manager-category-title">${esc(c.name)}</div><div class="manager-category-meta">${c.values.length} ЗНАЧЕНИЙ ${c.custom?'· СВОЯ':''}</div></div><div class="manager-actions"><input class="toggle category-toggle" type="checkbox" ${c.enabled?'checked':''} aria-label="Включить категорию">${c.custom?`<button class="delete-category" title="Удалить категорию">${ICONS.close}</button>`:''}<button class="expand-category" aria-label="Показать значения">${ICONS.chevron}</button></div></div><div class="manager-values hidden"><div class="value-add"><input placeholder="Новое значение" maxlength="100"><button class="add-value">${ICONS.plus}</button></div>${c.values.map(v=>`<div class="manager-value" data-manager-value="${esc(v.id)}"><span>${esc(v.label)}</span>${v.custom?`<div><button class="edit-value" title="Редактировать">${ICONS.edit}</button><button class="delete-value" title="Удалить">${ICONS.close}</button></div>`:''}</div>`).join('')}</div></div>`).join('');
    $$('.manager-category',wrap).forEach(el=>{
      const id=el.dataset.managerCat,c=getCategory(id);
      $('.category-toggle',el).addEventListener('change',e=>{c.enabled=e.target.checked;saveLibrary();toast(c.enabled?'Категория включена.':'Категория отключена.');if(mode==='constructor')renderConstructor()});
      $('.expand-category',el).addEventListener('click',()=>{const vals=$('.manager-values',el);vals.classList.toggle('hidden');$('.expand-category',el).classList.toggle('expanded')});
      $('.add-value',el).addEventListener('click',()=>{const input=$('.value-add input',el),label=input.value.trim();if(!label)return;c.values.push({id:makeId('custom'),label,enabled:true,custom:true});saveLibrary();renderLibrary();if(mode==='constructor')renderConstructor();toast('Значение добавлено.')});
      $('.value-add input',el).addEventListener('keydown',e=>{if(e.key==='Enter')$('.add-value',el).click()});
      $$('.edit-value',el).forEach(btn=>btn.addEventListener('click',()=>{const row=btn.closest('.manager-value'),v=c.values.find(x=>x.id===row.dataset.managerValue),next=prompt('Новое название значения',v.label);if(next&&next.trim()){v.label=next.trim();saveLibrary();renderLibrary();if(mode==='constructor')renderConstructor()}}));
      $$('.delete-value',el).forEach(btn=>btn.addEventListener('click',()=>{const row=btn.closest('.manager-value');c.values=c.values.filter(v=>v.id!==row.dataset.managerValue);saveLibrary();renderLibrary();if(mode==='constructor')renderConstructor()}));
      $('.delete-category',el)?.addEventListener('click',()=>{if(confirm(`Удалить категорию «${c.name}» и все её значения?`)){library.categories=library.categories.filter(x=>x.id!==id);saveLibrary();renderLibrary();if(mode==='constructor')renderConstructor()}});
    });
  }

  function addCategory(){
    const input=$('#newCategoryName'),name=input.value.trim();
    if(!name)return;
    if(library.categories.some(c=>c.name.toLowerCase()===name.toLowerCase())){toast('Категория с таким названием уже есть.');return}
    library.categories.push({id:makeId('category'),name,enabled:true,allow_custom_values:true,custom:true,values:[]});
    input.value='';saveLibrary();renderLibrary();if(mode==='constructor')renderConstructor();toast('Категория создана.');
  }

  function mergeLibraryOnVersionChange(saved, base){
    for (const baseCat of base.categories) {
      const savedCat = saved.categories.find(c => c.id === baseCat.id);
      if (!savedCat) { saved.categories.push(clone(baseCat)); continue; }
      const savedIds = new Set(savedCat.values.map(v => v.id));
      for (const baseVal of baseCat.values) {
        if (!savedIds.has(baseVal.id)) {
          savedCat.values.push(clone(baseVal));
        } else {
          const ex = savedCat.values.find(v => v.id === baseVal.id);
          if (ex && !ex.custom && ex.label === baseVal.label) {
            if (baseVal.r && !ex.r) ex.r = baseVal.r;
            if (baseVal.a && !ex.a) ex.a = baseVal.a;
            if (baseVal.t && !ex.t) ex.t = baseVal.t;
          }
        }
      }
    }
    saved.version = base.version;
    return saved;
  }

  async function init(){
    try{
      const response=await fetch('data/library.json');
      if(!response.ok)throw new Error('library');
      baseLibrary=await response.json();
    }catch(e){
      $('#emptyState').innerHTML='<div class="empty-symbol">!</div><div><h2>Не удалось загрузить библиотеку.</h2><p>Проверь, что папка data и файл library.json загружены в репозиторий.</p></div>';
      return;
    }
    const savedRaw = localStorage.getItem(STORAGE.library);
    if (savedRaw) {
      const savedLib = JSON.parse(savedRaw);
      if (savedLib.version !== baseLibrary.version) {
        library = mergeLibraryOnVersionChange(savedLib, baseLibrary);
        saveLibrary();
      } else {
        library = savedLib;
      }
    } else {
      library = clone(baseLibrary);
    }
    favorites=JSON.parse(localStorage.getItem(STORAGE.favorites)||'[]');
    history=JSON.parse(localStorage.getItem(STORAGE.history)||'[]');
    populateDirections();
    switchMode('random');
    renderFavorites();
    $('#generateBtn').addEventListener('click',generate);
    $$('.mode-tab').forEach(b=>b.addEventListener('click',()=>switchMode(b.dataset.mode)));
    $('#addSlot').addEventListener('click',()=>{if(constructorSlots.length<3){constructorSlots.push({});renderConstructor()}});
    $('#regenerateBtn').addEventListener('click',regenerate);
    $('#alternateBtn').addEventListener('click',()=>{
      if(currentBrief){
        currentBrief=createBrief(
          currentBrief.params.map(p=>({categoryId:p.categoryId,valueId:p.valueId})),
          currentBrief.directionId,
          'alternative',
          currentBrief.extra,
          currentBrief.title
        );
        renderBrief();
      }
    });
    $('#complicateBtn').addEventListener('click',complicate);
    $('#saveFavorite').addEventListener('click',toggleFavorite);
    $('#copyBrief').addEventListener('click',async()=>{if(!currentBrief)return;try{await navigator.clipboard.writeText(serializeBrief(currentBrief));toast('Задание скопировано.')}catch(e){toast('Копирование недоступно в этом браузере.')}});
    $('#openFavorites').addEventListener('click',()=>{renderFavorites();openDrawer('#favoritesDrawer')});
    $('#openLibrary').addEventListener('click',()=>{renderLibrary();openDrawer('#libraryDrawer')});
    $('#addCategoryBtn').addEventListener('click',addCategory);
    $('#newCategoryName').addEventListener('keydown',e=>{if(e.key==='Enter')addCategory()});
    $('#drawerBackdrop').addEventListener('click',closeDrawers);
    $$('[data-close]').forEach(b=>b.addEventListener('click',closeDrawers));
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawers()});
  }
  init();
})();