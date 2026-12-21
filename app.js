/**
 * МАРШРУТ — адаптивный планировщик путешествия
 * Учебный проект. Все данные демонстрационные, хранятся локально.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'marshrut:v1';
  const STORAGE_VERSION = 1;

  const DEMO = {
    trip: {
      title: 'Лиссабон и океан',
      dateFrom: '2027-09-12',
      dateTo: '2027-09-18',
      daysCount: 7,
      startLabel: '12 сентября 2027',
      route: ['Лиссабон', 'Кашкайш', 'Синтра', 'Эрисейра', 'океан', 'Лиссабон'],
      // Фиксированная "текущая" дата для стабильного демо обратного отсчёта.
      demoNow: '2026-09-12T08:00:00'
    },
    budget: {
      totalEur: 3000,
      totalRub: 180000,
      categories: [
        { name: 'Проживание',  eur: 900, rub: 54000, color: 'c-violet' },
        { name: 'Перелёт',     eur: 600, rub: 36000, color: 'c-sea' },
        { name: 'Питание',     eur: 360, rub: 21600, color: 'c-coral' },
        { name: 'Развлечения', eur: 180, rub: 10800, color: 'c-sand' },
        { name: 'Транспорт',   eur: 120, rub:  7200, color: 'c-mint' }
      ]
    },
    tempos: {
      calm: {
        label: 'Спокойно',
        hint: 'Спокойный план: 1–2 главных события в день и меньше расходов на активности.'
      },
      intense: {
        label: 'Насыщенно',
        hint: 'Насыщенный план: больше событий в день и отдельные расходы на активности.'
      }
    },
    // У каждого события свои цены для режимов: calmEur и intenseEur.
    // Поля calm/intense показывают, в каких режимах событие присутствует.
    days: [
      {
        id: 1, label: 'День 1', date: '12 сентября', shortDate: '12 сен', city: 'Лиссабон', thumb: 't1', icon: 'plane',
        events: [
          { id: 'd1e1', time: '14:30', title: 'Прилёт в Лиссабон', category: 'Перелёт', calmEur: 0, intenseEur: 0, status: 'today', calm: true, intense: true,
            desc: 'Аэропорт LIS · трансфер и заселение в отель в Байше.' },
          { id: 'd1e2', time: '18:00', title: 'Прогулка по Байше', category: 'Прогулка', calmEur: 40, intenseEur: 55, status: null, calm: true, intense: true,
            desc: 'Пешеходный маршрут по центру, смотровые площадки и ужин.' },
          { id: 'd1e3', time: '21:00', title: 'Ночная экскурсия по городу', category: 'Экскурсия', calmEur: 0, intenseEur: 45, status: null, calm: false, intense: true,
            desc: 'Дополнительная прогулка по освещённому центру с гидом.' }
        ]
      },
      {
        id: 2, label: 'День 2', date: '13 сентября', shortDate: '13 сен', city: 'Лиссабон', thumb: 't2', icon: 'city',
        events: [
          { id: 'd2e1', time: '10:00', title: 'Алфама и трамвай №28', category: 'Прогулка', calmEur: 30, intenseEur: 40, status: null, calm: true, intense: true,
            desc: 'Утренний маршрут по старому району, кофейни и видовые точки.' },
          { id: 'd2e2', time: '13:30', title: 'Обед на Тайм-аут Маркет', category: 'Питание', calmEur: 0, intenseEur: 45, status: null, calm: false, intense: true,
            desc: 'Местная кухня и отдых в центре города.' },
          { id: 'd2e3', time: '17:00', title: 'Закат у Башни Белен', category: 'Прогулка', calmEur: 20, intenseEur: 25, status: null, calm: true, intense: true,
            desc: 'Набережная, паштейш и виды на реку Тежу.' },
          { id: 'd2e4', time: '19:30', title: 'Вечерний концерт фаду', category: 'Развлечения', calmEur: 0, intenseEur: 60, status: null, calm: false, intense: true,
            desc: 'Дополнительный вечер в концертном зале Alfama.' }
        ]
      },
      {
        id: 3, label: 'День 3', date: '14 сентября', shortDate: '14 сен', city: 'Синтра', thumb: 't3', icon: 'castle',
        events: [
          { id: 'd3e1', time: '10:00', title: 'Экскурсия по дворцам Синтры', category: 'Экскурсия', calmEur: 80, intenseEur: 95, status: 'pending', bookingId: 'b-exc', calm: true, intense: true,
            desc: 'Пена и Кинта да Регалейра. Встреча у входа, билеты на месте.' },
          { id: 'd3e2', time: '15:00', title: 'Мыс Рока', category: 'Природа', calmEur: 0, intenseEur: 25, status: null, calm: false, intense: true,
            desc: 'Самая западная точка Европы, виды на Атлантику.' },
          { id: 'd3e3', time: '18:00', title: 'Ужин в историческом центре', category: 'Питание', calmEur: 0, intenseEur: 50, status: null, calm: false, intense: true,
            desc: 'Дополнительный ужин после насыщенного дня.' }
        ]
      },
      {
        id: 4, label: 'День 4', date: '15 сентября', shortDate: '15 сен', city: 'Эрисейра', thumb: 't4', icon: 'wave',
        events: [
          { id: 'd4e1', time: '11:00', title: 'Прогулка по Эрисейре', category: 'Прогулка', calmEur: 0, intenseEur: 20, status: null, calm: false, intense: true,
            desc: 'Насыщенный день: прогулка по городу и пляжу.' },
          { id: 'd4e2', time: '15:00', title: 'Сёрф-урок для продвинутых', category: 'Активность', calmEur: 0, intenseEur: 70, status: null, calm: false, intense: true,
            desc: 'Дополнительное занятие с инструктором.' }
        ]
      },
      {
        id: 5, label: 'День 5', date: '16 сентября', shortDate: '16 сен', city: 'океан', thumb: 't5', icon: 'surf',
        events: [
          { id: 'd5e1', time: '09:30', title: 'Сёрф-утро у океана', category: 'Активность', calmEur: 60, intenseEur: 75, status: null, calm: true, intense: true,
            desc: 'Лёгкое занятие с инструктором и отдых на пляже.' },
          { id: 'd5e2', time: '16:00', title: 'Пляж и закат', category: 'Отдых', calmEur: 15, intenseEur: 20, status: null, calm: true, intense: true,
            desc: 'Свободное время, купание и прогулка по берегу.' },
          { id: 'd5e3', time: '20:00', title: 'Ужин с морепродуктами', category: 'Питание', calmEur: 0, intenseEur: 55, status: null, calm: false, intense: true,
            desc: 'Ресторан у набережной Эрисейры.' }
        ]
      },
      {
        id: 6, label: 'День 6', date: '17 сентября', shortDate: '17 сен', city: 'Кашкайш', thumb: 't6', icon: 'sun',
        events: [
          { id: 'd6e1', time: '11:00', title: 'Прогулка по Кашкайшу', category: 'Прогулка', calmEur: 20, intenseEur: 30, status: null, calm: true, intense: true,
            desc: 'Марина, старый город и набережная.' },
          { id: 'd6e2', time: '14:00', title: 'Велодорожка до Guincho', category: 'Активность', calmEur: 0, intenseEur: 35, status: null, calm: false, intense: true,
            desc: 'Живописный маршрут вдоль океана.' },
          { id: 'd6e3', time: '18:00', title: 'Дегустация местных вин', category: 'Развлечения', calmEur: 0, intenseEur: 40, status: null, calm: false, intense: true,
            desc: 'Дополнительная дегустация в центре города.' }
        ]
      },
      {
        id: 7, label: 'День 7', date: '18 сентября', shortDate: '18 сен', city: 'Лиссабон', thumb: 't7', icon: 'home',
        events: [
          { id: 'd7e1', time: '10:00', title: 'Сувениры и бранч', category: 'Питание', calmEur: 35, intenseEur: 40, status: null, calm: true, intense: true,
            desc: 'Последняя прогулка по центру и покупки.' },
          { id: 'd7e2', time: '15:00', title: 'Трансфер в аэропорт', category: 'Перелёт', calmEur: 25, intenseEur: 25, status: 'confirmed', bookingId: 'b-flight', calm: true, intense: true,
            desc: 'Вылет домой. Аэропорт LIS, терминал 1.' }
        ]
      }
    ],
    bookings: [
      { id: 'b-flight', type: 'flight', icon: 'flight', title: 'Перелёт Москва — Лиссабон', date: '12 сен, 14:30', status: 'confirmed' },
      { id: 'b-hotel',  type: 'hotel',  icon: 'hotel',  title: 'Отель в Лиссабоне',          date: '12–18 сен',    status: 'pending' },
      { id: 'b-train',  type: 'train',  icon: 'train',  title: 'Аренда авто',                date: '14 сен, 10:00', status: 'confirmed' },
      { id: 'b-exc',    type: 'exc',    icon: 'ticket', title: 'Экскурсии в Синтру',         date: '14 сен, 10:00', status: 'pending' }
    ],
    checklist: [
      { id: 'c-passport',  cat: 'documents', catLabel: 'Документы', text: 'Проверить загранпаспорт',      done: true },
      { id: 'c-insurance', cat: 'documents', catLabel: 'Документы', text: 'Оформить страховку',           done: false },
      { id: 'c-cards',     cat: 'money',     catLabel: 'Деньги',    text: 'Подготовить карты и наличные', done: false },
      { id: 'c-cash',      cat: 'money',     catLabel: 'Деньги',    text: 'Разменять немного евро',       done: false },
      { id: 'c-bag',       cat: 'stuff',     catLabel: 'Вещи',      text: 'Собрать чемодан',              done: false },
      { id: 'c-shoes',     cat: 'stuff',     catLabel: 'Вещи',      text: 'Удобная обувь для прогулок',   done: false },
      { id: 'c-meds',      cat: 'health',    catLabel: 'Здоровье',  text: 'Собрать аптечку',              done: false },
      { id: 'c-spf',       cat: 'health',    catLabel: 'Здоровье',  text: 'Солнцезащита и очки',          done: false }
    ]
  };

  const state = {
    tempo: 'calm',
    selectedDayId: 1,
    demoMode: 'success',
    loading: false,
    checkedIds: new Set(DEMO.checklist.filter(c => c.done).map(c => c.id)),
    confirmedBookingIds: new Set(DEMO.bookings.filter(b => b.status === 'confirmed').map(b => b.id))
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtRub(n) {
    const s = String(Math.round(n));
    let out = '';
    for (let i = 0; i < s.length; i++) {
      const pos = s.length - i;
      out += s[i];
      if (pos > 1 && pos % 3 === 1) out += ' ';
    }
    return out;
  }

  function fmtEur(n) { return String(Math.round(n)); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function getDayById(id) { return DEMO.days.find(d => d.id === id) || DEMO.days[0]; }

  function getVisibleEvents(day) {
    if (!day) return [];
    const key = state.tempo; // 'calm' | 'intense'
    return day.events.filter(e => e[key] === true);
  }

  function getEventCostEur(ev) {
    return state.tempo === 'intense' ? ev.intenseEur : ev.calmEur;
  }

  function getDayCostEur(day) {
    return getVisibleEvents(day).reduce((sum, ev) => sum + getEventCostEur(ev), 0);
  }

  function getForecastEur() {
    return DEMO.days.reduce((sum, d) => sum + getDayCostEur(d), 0);
  }

  function getPlannedEur() {
    return DEMO.budget.categories.reduce((sum, c) => sum + c.eur, 0);
  }

  function getBookingStatus(id, original) {
    if (state.confirmedBookingIds.has(id)) return 'confirmed';
    return original;
  }

  function nextTask() {
    return DEMO.checklist.find(c => !state.checkedIds.has(c.id)) || null;
  }

  function pluralEvents(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 14) return 'событий';
    if (mod10 === 1) return 'событие';
    if (mod10 >= 2 && mod10 <= 4) return 'события';
    return 'событий';
  }

  function storageAvailable() {
    try {
      const probe = '__marshrut_probe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadPersisted() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);

      // Unknown/old format — ignore it rather than applying broken state.
      if (!data || typeof data !== 'object' || data.version !== STORAGE_VERSION) return;

      if (Array.isArray(data.checkedIds)) {
        const valid = new Set(DEMO.checklist.map(c => c.id));
        state.checkedIds = new Set(data.checkedIds.filter(id => valid.has(id)));
      }
      if (Array.isArray(data.confirmedBookingIds)) {
        const valid = new Set(DEMO.bookings.map(b => b.id));
        state.confirmedBookingIds = new Set(data.confirmedBookingIds.filter(id => valid.has(id)));
      }
      if (data.tempo === 'calm' || data.tempo === 'intense') state.tempo = data.tempo;
      if (DEMO.days.some(d => d.id === data.selectedDayId)) {
        state.selectedDayId = data.selectedDayId;
      }
    } catch (e) {
      // Corrupted JSON or inaccessible storage — fall back to demo defaults.
      try { localStorage.removeItem(STORAGE_KEY); } catch (ignored) { /* ignore */ }
    }
  }

  function savePersisted() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: STORAGE_VERSION,
        checkedIds: Array.from(state.checkedIds),
        confirmedBookingIds: Array.from(state.confirmedBookingIds),
        tempo: state.tempo,
        selectedDayId: state.selectedDayId
      }));
    } catch (e) {
      if (!savePersisted._warned) {
        savePersisted._warned = true;
        showToast('Не удалось сохранить учебные данные в браузере', 'warn');
      }
    }
  }

  function resetPersisted() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    state.checkedIds = new Set(DEMO.checklist.filter(c => c.done).map(c => c.id));
    state.confirmedBookingIds = new Set(DEMO.bookings.filter(b => b.status === 'confirmed').map(b => b.id));
    state.tempo = 'calm';
    state.selectedDayId = 1;
  }

  function iconSvg(name) {
    const icons = {
      plane: '<svg class="day-thumb-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 1 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z" fill="currentColor"/></svg>',
      city: '<svg class="day-thumb-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 21h18M5 21V7l6-3v17M11 21V9l8 4v8M8 10h1M8 13h1M8 16h1M14 13h2M14 16h2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      castle:'<svg class="day-thumb-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 21h16M6 21V10h12v11M7 10V6h2v2h2V6h2v2h2V6h2v4M10 21v-4a2 2 0 1 1 4 0v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      wave: '<svg class="day-thumb-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 3 2M3 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
      surf: '<svg class="day-thumb-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="15.5" cy="6.5" r="1.8" fill="currentColor"/><path d="M4 16c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5M7 13l3-4 3 1 3 3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      sun: '<svg class="day-thumb-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="3.5" stroke="currentColor" stroke-width="1.6"/><path d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M5.8 5.8 4.4 4.4M19.6 19.6l-1.4-1.4M18.2 5.8l1.4-1.4M4.4 19.6l1.4-1.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      home: '<svg class="day-thumb-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 10 8-6 8 6v9a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1v-9Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
      clock:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="vertical-align:-2px"><circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="1.6"/><path d="M12 8v4l2.5 1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      pin:  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="vertical-align:-2px"><path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10Z" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="11" r="2.3" stroke="currentColor" stroke-width="1.6"/></svg>'
    };
    return icons[name] || icons.city;
  }

  function bookingIconSvg(type) {
    const common = 'width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"';
    const map = {
      flight: '<svg ' + common + '><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 1 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z" fill="currentColor"/></svg>',
      hotel: '<svg ' + common + '><path d="M4 20V6h10v14M14 10h6v10M8 9h2M8 13h2M8 17h2M17 13h1M17 16h1M3 20h18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      train: '<svg ' + common + '><rect x="6" y="3" width="12" height="14" rx="3" stroke="currentColor" stroke-width="1.6"/><path d="M9 17 7 21M15 17l2 4M9 7h6M9 11h6M9.5 14h.01M14.5 14h.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      ticket:'<svg ' + common + '><path d="M4 8h16v2a2 2 0 1 0 0 4v2H4v-2a2 2 0 1 0 0-4V8Z" stroke="currentColor" stroke-width="1.6"/><path d="M9 8v8" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2"/></svg>'
    };
    return map[type] || map.ticket;
  }

  function checkMarkSvg() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 4 4 10-9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function emptyIconSvg() {
    return '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3v3M17 3v3M4.5 9h15M6 6h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="m9 13 6 6m0-6-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  }

  function errorIconSvg() {
    return '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M8.5 15.5 15.5 8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  }

  function renderTempo() {
    const calm = $('#tempo-calm');
    const intense = $('#tempo-intense');
    calm.classList.toggle('is-active', state.tempo === 'calm');
    intense.classList.toggle('is-active', state.tempo === 'intense');
    calm.setAttribute('aria-checked', String(state.tempo === 'calm'));
    intense.setAttribute('aria-checked', String(state.tempo === 'intense'));
    $('#tempo-hint').textContent = DEMO.tempos[state.tempo].hint;
  }

  function renderStats() {
    $('#stat-cities').textContent = String(DEMO.trip.route.length);
    const totalEvents = DEMO.days.reduce((sum, d) => sum + d.events.length, 0);
    $('#stat-events').textContent = String(totalEvents);
  }

  function renderDayList() {
    const container = $('#day-list');
    container.innerHTML = DEMO.days.map(day => {
      const active = day.id === state.selectedDayId;
      const visibleCount = getVisibleEvents(day).length;
      const sub = visibleCount === 0
        ? 'Свободный день'
        : day.city + ' · ' + visibleCount + ' ' + pluralEvents(visibleCount);
      return '<button type="button" class="day-item ' + (active ? 'is-active' : '') + '" data-action="select-day" data-day-id="' + day.id + '" aria-pressed="' + active + '" aria-label="' + escapeHtml(day.label) + ', ' + escapeHtml(day.shortDate) + ', ' + escapeHtml(day.city) + '">' +
        '<div class="day-thumb ' + day.thumb + '" aria-hidden="true">' + iconSvg(day.icon) + '</div>' +
        '<div class="day-item-body">' +
          '<div class="day-item-top">' +
            '<span class="day-item-name">' + escapeHtml(day.label) + '</span>' +
            '<span class="day-item-date">' + escapeHtml(day.shortDate) + '</span>' +
          '</div>' +
          '<p class="day-item-sub">' + escapeHtml(sub) + '</p>' +
        '</div>' +
        '<span class="day-item-marker" aria-hidden="true"></span>' +
      '</button>';
    }).join('');
  }

  function renderEventStatus(ev) {
    if (ev.bookingId) {
      const booking = DEMO.bookings.find(b => b.id === ev.bookingId);
      const st = getBookingStatus(ev.bookingId, booking ? booking.status : 'pending');
      if (st === 'confirmed') return '<span class="status-badge status-confirmed">Подтверждено</span>';
      return '<span class="status-badge status-pending">Ожидает подтверждения</span>';
    }
    if (ev.status === 'confirmed') return '<span class="status-badge status-confirmed">Подтверждено</span>';
    if (ev.status === 'today') return '<span class="status-badge status-today">Сегодня</span>';
    return '';
  }

  function renderDayDetail() {
    const container = $('#day-detail');
    const day = getDayById(state.selectedDayId);
    const events = getVisibleEvents(day);
    const cost = getDayCostEur(day);
    const isDemoEmpty = state.demoMode === 'empty';
    const showEmpty = isDemoEmpty || events.length === 0;

    const header = '<div class="day-detail-header">' +
      '<div>' +
        '<p class="day-detail-kicker">' + escapeHtml(day.label) + ' · ' + escapeHtml(day.city) + '</p>' +
        '<h3 class="day-detail-title">' + escapeHtml(day.city) + '</h3>' +
        '<p class="day-detail-date">' + escapeHtml(day.date) + '</p>' +
      '</div>' +
      '<div class="day-detail-cost">' +
        '<p class="day-detail-cost-label">Стоимость дня</p>' +
        '<p class="day-detail-cost-value">' + fmtEur(cost) + ' € <span>≈ ' + fmtRub(cost * 60) + ' ₽</span></p>' +
      '</div>' +
    '</div>';

    if (showEmpty) {
      const emptyTitle = isDemoEmpty ? 'В этот день ничего не запланировано' : 'Свободный день';
      const emptyText = isDemoEmpty
        ? 'Демо-состояние «Empty»: покажите, как выглядит день без событий.'
        : 'Планов нет — оставьте время для отдыха или переключите темп на «Насыщенно», чтобы добавить активность.';
      const extraAction = (!isDemoEmpty && state.tempo === 'calm')
        ? '<button type="button" class="btn btn-primary btn-small" data-action="set-tempo" data-tempo="intense">Сделать насыщеннее</button>'
        : '';
      container.innerHTML = header +
        '<div class="day-empty">' +
          '<div class="day-empty-icon" aria-hidden="true">' + emptyIconSvg() + '</div>' +
          '<p class="day-empty-title">' + emptyTitle + '</p>' +
          '<p class="day-empty-text">' + emptyText + '</p>' +
          '<div class="day-empty-actions">' +
            extraAction +
            (isDemoEmpty ? '<button type="button" class="btn btn-ghost btn-small" data-action="set-demo" data-demo="success">Вернуть обычный вид</button>' : '') +
          '</div>' +
        '</div>';
      return;
    }

    const eventsHtml = events.map(ev => {
      return '<div class="event-row">' +
        '<div class="event-time">' + escapeHtml(ev.time) + '</div>' +
        '<div class="event-body">' +
          '<p class="event-title">' + escapeHtml(ev.title) + '</p>' +
          '<p class="event-desc">' + escapeHtml(ev.desc) + '</p>' +
          '<div class="event-meta">' +
            '<span class="event-tag">' + escapeHtml(ev.category) + '</span>' +
            '<span class="event-cost">' + fmtEur(getEventCostEur(ev)) + ' €</span>' +
            renderEventStatus(ev) +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    container.innerHTML = header + '<div class="event-list">' + eventsHtml + '</div>';
  }

  function renderRouteNav() {
    const idx = DEMO.days.findIndex(d => d.id === state.selectedDayId);
    $('#route-nav-label').textContent = 'День ' + (idx + 1) + ' из ' + DEMO.days.length;
    $('#prev-day-btn').disabled = idx === 0;
    $('#next-day-btn').disabled = idx === DEMO.days.length - 1;
  }

  function renderBudget() {
    const container = $('#budget-content');
    const plannedEur = getPlannedEur();
    const plannedRub = plannedEur * 60;
    const totalEur = DEMO.budget.totalEur;
    const totalRub = DEMO.budget.totalRub;
    const restRub = totalRub - plannedRub;
    const percent = Math.round((plannedEur / totalEur) * 100);
    const forecastEur = getForecastEur();
    const forecastRub = forecastEur * 60;
    const forecastNote = state.tempo === 'calm'
      ? 'При спокойном темпе — меньше активностей.'
      : 'При насыщенном темпе — больше активностей и расходов.';

    const r = 54;
    const c = 2 * Math.PI * r;
    const offset = c * (1 - percent / 100);

    const categoriesHtml = DEMO.budget.categories.map(cat => {
      const pct = Math.max(2, Math.round((cat.eur / totalEur) * 100));
      return '<div class="budget-row">' +
        '<span class="budget-row-label">' + escapeHtml(cat.name) + '</span>' +
        '<div class="budget-row-bar" aria-hidden="true"><div class="budget-row-fill ' + cat.color + '" style="width:' + pct + '%"></div></div>' +
        '<span class="budget-row-amount">' + fmtEur(cat.eur) + ' €</span>' +
      '</div>';
    }).join('');

    container.innerHTML =
      '<div class="budget-top">' +
        '<div class="budget-ring-wrap">' +
          '<svg class="budget-ring" viewBox="0 0 120 120" role="img" aria-label="Использовано ' + percent + ' процентов бюджета">' +
            '<defs><linearGradient id="budgetGradient" x1="0%" y1="0%" x2="100%" y2="100%">' +
              '<stop offset="0%" style="stop-color:#8B7AE8;stop-opacity:1" />' +
              '<stop offset="100%" style="stop-color:#6C4CF0;stop-opacity:1" />' +
            '</linearGradient></defs>' +
            '<circle class="budget-ring-track" cx="60" cy="60" r="' + r + '"></circle>' +
            '<circle class="budget-ring-fill" cx="60" cy="60" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"></circle>' +
          '</svg>' +
          '<div class="budget-ring-center">' +
            '<span class="budget-ring-value">' + percent + '%</span>' +
            '<span class="budget-ring-label">использовано</span>' +
          '</div>' +
        '</div>' +
        '<div class="budget-summary">' +
          '<p class="budget-total-label">Общий бюджет</p>' +
          '<p class="budget-total-value">' + fmtRub(totalRub) + ' ₽ <span>/ ' + fmtEur(totalEur) + ' €</span></p>' +
          '<div class="budget-legend">' +
            '<div class="legend-item"><span class="legend-dot spent"></span><span>Запланировано: <strong>' + fmtRub(plannedRub) + ' ₽</strong></span></div>' +
            '<div class="legend-item"><span class="legend-dot rest"></span><span>Остаток: <strong>' + fmtRub(restRub) + ' ₽</strong></span></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="budget-rows">' + categoriesHtml + '</div>' +
      '<div class="budget-forecast">' +
        '<div>' +
          '<p class="budget-forecast-label">Прогноз по текущему темпу</p>' +
          '<p class="budget-forecast-note">' + escapeHtml(forecastNote) + '</p>' +
        '</div>' +
        '<p class="budget-forecast-value">' + fmtEur(forecastEur) + ' € <span>≈ ' + fmtRub(forecastRub) + ' ₽</span></p>' +
      '</div>';

    $('#budget-sub').textContent = fmtRub(plannedRub) + ' ₽ из ' + fmtRub(totalRub) + ' ₽';
  }

  function renderBookings() {
    const container = $('#bookings-list');
    container.innerHTML = DEMO.bookings.map(b => {
      const status = getBookingStatus(b.id, b.status);
      const isConfirmed = status === 'confirmed';
      const statusBadge = isConfirmed
        ? '<span class="status-badge status-confirmed">Подтверждено</span>'
        : '<span class="status-badge status-pending">Ожидает подтверждения</span>';
      const action = isConfirmed
        ? '<div class="booking-confirmed-actions">' +
            '<span class="booking-confirmed-mark" aria-label="Подтверждено" title="Подтверждено">' + checkMarkSvg() + '</span>' +
            '<button type="button" class="btn-unconfirm" data-action="confirm-booking" data-booking-id="' + b.id + '" title="Снять подтверждение">Снять</button>' +
          '</div>'
        : '<button type="button" class="btn-confirm" data-action="confirm-booking" data-booking-id="' + b.id + '">Подтвердить</button>';

      return '<div class="booking-item">' +
        '<div class="booking-icon ' + escapeHtml(b.type) + '" aria-hidden="true">' + bookingIconSvg(b.icon) + '</div>' +
        '<div class="booking-body">' +
          '<p class="booking-title">' + escapeHtml(b.title) + '</p>' +
          '<p class="booking-date">' + escapeHtml(b.date) + '</p>' +
        '</div>' +
        '<div class="booking-side">' + statusBadge + action + '</div>' +
      '</div>';
    }).join('');

    const confirmedCount = DEMO.bookings.filter(b => getBookingStatus(b.id, b.status) === 'confirmed').length;
    $('#bookings-summary').textContent = confirmedCount + ' из ' + DEMO.bookings.length + ' подтверждено';
  }

  function renderChecklist() {
    const container = $('#checklist');
    const groups = [
      { key: 'documents', label: 'Документы', cls: 'docs' },
      { key: 'money',     label: 'Деньги',    cls: 'money' },
      { key: 'stuff',     label: 'Вещи',      cls: 'stuff' },
      { key: 'health',    label: 'Здоровье',  cls: 'health' }
    ];

    container.innerHTML = groups.map(g => {
      const items = DEMO.checklist.filter(c => c.cat === g.key);
      const done = items.filter(c => state.checkedIds.has(c.id)).length;
      const allDone = done === items.length;
      const itemsHtml = items.map(item => {
        const checked = state.checkedIds.has(item.id);
        return '<label class="check-row">' +
          '<input type="checkbox" data-action="toggle-check" data-check-id="' + item.id + '" ' + (checked ? 'checked' : '') + '>' +
          '<span class="check-box" aria-hidden="true"></span>' +
          '<span class="check-text">' + escapeHtml(item.text) + '</span>' +
        '</label>';
      }).join('');
      return '<div class="check-group">' +
        '<div class="check-group-head">' +
          '<p class="check-group-title ' + g.cls + '">' + g.label + '</p>' +
          '<span class="check-group-count">' + done + '/' + items.length + '</span>' +
          '<button type="button" class="check-group-toggle" data-action="toggle-group" data-group="' + g.key + '" ' +
            'title="' + (allDone ? 'Снять все отметки' : 'Отметить все') + '">' + (allDone ? 'Снять' : 'Все') + '</button>' +
        '</div>' +
        '<div class="check-group-bar" aria-hidden="true"><div class="check-group-fill" style="width:' + Math.round((done / items.length) * 100) + '%"></div></div>' +
        '<div class="check-items">' + itemsHtml + '</div>' +
      '</div>';
    }).join('');

    renderPrepProgress();
  }

  function renderPrepProgress() {
    const total = DEMO.checklist.length;
    const done = DEMO.checklist.filter(c => state.checkedIds.has(c.id)).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    const complete = pct === 100;

    $('#prep-progress').innerHTML =
      '<div class="prep-progress-top">' +
        '<span class="prep-progress-label">Готовность к поездке' + (complete ? ' · всё готово!' : '') + '</span>' +
        '<span class="prep-progress-count">' + done + ' из ' + total + ' выполнено · ' + pct + '%</span>' +
      '</div>' +
      '<div class="prep-progress-bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="Готовность к поездке ' + pct + ' процентов">' +
        '<div class="prep-progress-fill" style="width:' + pct + '%"></div>' +
      '</div>';
  }


  function renderToday() {
    const container = $('#today-content');
    const day = getDayById(state.selectedDayId);
    const events = getVisibleEvents(day);
    const nextEvent = events[0] || null;
    const task = nextTask();

    $('#today-badge').textContent = day.label;

    if (!nextEvent && !task) {
      container.innerHTML = '<p class="today-empty">На сегодня всё готово. Хорошей поездки!</p>';
      return;
    }

    const eventCard = nextEvent
      ? '<div class="today-card">' +
          '<p class="today-card-label"><span class="label-dot"></span>Ближайшее событие</p>' +
          '<p class="today-event-title">' + escapeHtml(nextEvent.title) + '</p>' +
          '<div class="today-meta">' +
            '<span>' + iconSvg('clock') + ' ' + escapeHtml(nextEvent.time) + '</span>' +
            '<span>' + iconSvg('pin') + ' ' + escapeHtml(day.city) + '</span>' +
          '</div>' +
          '<p class="today-place">' + escapeHtml(day.date) + ' В· ' + escapeHtml(nextEvent.category) + '</p>' +
          (renderEventStatus(nextEvent) || '<span class="status-badge status-today">В плане</span>') +
          '<div class="today-event-actions">' +
            '<button type="button" class="btn btn-ghost btn-small" data-action="open-day-route">Открыть маршрут дня →</button>' +
          '</div>' +
        '</div>'
      : '<div class="today-card">' +
          '<p class="today-card-label"><span class="label-dot"></span>Ближайшее событие</p>' +
          '<p class="today-event-title">Свободный день</p>' +
          '<p class="today-place">' + escapeHtml(day.date) + ' В· ' + escapeHtml(day.city) + '</p>' +
          '<span class="status-badge status-today">Отдых</span>' +
          '<div class="today-event-actions">' +
            '<button type="button" class="btn btn-ghost btn-small" data-action="open-day-route">Открыть маршрут дня →</button>' +
          '</div>' +
        '</div>';

    const pendingBooking = DEMO.bookings.find(b => getBookingStatus(b.id, b.status) === 'pending');
    const bookingCard = pendingBooking
      ? '<div class="today-card">' +
          '<p class="today-card-label"><span class="label-dot coral"></span>Бронирование</p>' +
          '<p class="today-next-task">' + escapeHtml(pendingBooking.title) + '</p>' +
          '<p class="today-next-meta">' + escapeHtml(pendingBooking.date) + '</p>' +
          '<div class="today-booking-actions">' +
            '<span class="status-badge status-pending">Ожидает подтверждения</span>' +
            '<button type="button" class="btn-confirm" data-action="confirm-booking" data-booking-id="' + pendingBooking.id + '">Подтвердить</button>' +
          '</div>' +
        '</div>'
      : '<div class="today-card">' +
          '<p class="today-card-label"><span class="label-dot green"></span>Бронирования</p>' +
          '<p class="today-next-task">Всё подтверждено</p>' +
          '<p class="today-next-meta">Все брони на месте — можно расслабиться.</p>' +
          '<div style="margin-top:12px;"><span class="status-badge status-confirmed">Готово</span></div>' +
        '</div>';

    const taskCard = task
      ? '<div class="today-card">' +
          '<p class="today-card-label"><span class="label-dot sea"></span>Следующая задача</p>' +
          '<p class="today-next-task">' + escapeHtml(task.text) + '</p>' +
          '<p class="today-next-meta">Раздел: ' + escapeHtml(task.catLabel) + '</p>' +
          '<div style="margin-top:12px;">' +
            '<button type="button" class="btn btn-ghost btn-small" data-action="toggle-check" data-check-id="' + task.id + '" data-check-value="true">Отметить готовым</button>' +
          '</div>' +
        '</div>'
      : '<div class="today-card">' +
          '<p class="today-card-label"><span class="label-dot green"></span>Чек-лист</p>' +
          '<p class="today-next-task">Все дела собраны</p>' +
          '<p class="today-next-meta">Подготовка завершена.</p>' +
          '<div style="margin-top:12px;"><span class="status-badge status-confirmed">Готово</span></div>' +
        '</div>';

    container.innerHTML = eventCard + bookingCard + taskCard;
  }

  function renderLoading() {
    $('#day-list').innerHTML = [1,2,3,4,5].map(() =>
      '<div class="skel-day">' +
        '<div class="skeleton skel-thumb"></div>' +
        '<div class="skel-lines">' +
          '<div class="skeleton skel-line medium"></div>' +
          '<div class="skeleton skel-line short"></div>' +
        '</div>' +
      '</div>'
    ).join('');

    $('#day-detail').innerHTML =
      '<div class="skel-lines" style="gap:14px; margin-bottom: 18px;">' +
        '<div class="skeleton skel-line short"></div>' +
        '<div class="skeleton skel-line h32 medium"></div>' +
      '</div>' +
      [1,2,3].map(() =>
        '<div class="skel-event">' +
          '<div class="skeleton skel-line" style="width:48px; height:18px;"></div>' +
          '<div class="skel-lines" style="flex:1;">' +
            '<div class="skeleton skel-line medium"></div>' +
            '<div class="skeleton skel-line"></div>' +
            '<div class="skeleton skel-line short"></div>' +
          '</div>' +
        '</div>'
      ).join('');

    $('#budget-content').innerHTML =
      '<div style="display:flex; gap:24px; align-items:center; margin-bottom:24px; flex-wrap:wrap;">' +
        '<div class="skeleton skel-circle"></div>' +
        '<div class="skel-lines" style="flex:1; min-width:180px;">' +
          '<div class="skeleton skel-line short"></div>' +
          '<div class="skeleton skel-line h32 medium" style="margin:8px 0 12px;"></div>' +
          '<div class="skeleton skel-line"></div>' +
          '<div class="skeleton skel-line medium"></div>' +
        '</div>' +
      '</div>' +
      '<div class="skel-lines" style="gap:14px;">' + [1,2,3,4,5].map(() => '<div class="skeleton skel-line"></div>').join('') + '</div>';

    $('#bookings-list').innerHTML = [1,2,3,4].map(() =>
      '<div class="skel-booking">' +
        '<div class="skeleton skel-icon"></div>' +
        '<div class="skel-lines" style="flex:1;">' +
          '<div class="skeleton skel-line medium"></div>' +
          '<div class="skeleton skel-line short"></div>' +
        '</div>' +
      '</div>'
    ).join('');

    $('#checklist').innerHTML =
      '<div class="skel-lines" style="gap:14px;">' + [1,2,3,4].map(() => '<div class="skeleton skel-line"></div>').join('') + '</div>' +
      '<div class="skel-lines" style="gap:14px;">' + [1,2,3,4].map(() => '<div class="skeleton skel-line"></div>').join('') + '</div>';
    $('#prep-progress').innerHTML =
      '<div class="skel-lines" style="gap:10px;">' +
        '<div class="skeleton skel-line short"></div>' +
        '<div class="skeleton skel-line" style="height:10px;"></div>' +
      '</div>';

    $('#today-content').innerHTML =
      '<div class="skeleton skel-block" style="height:150px;"></div>' +
      '<div class="skeleton skel-block" style="height:150px;"></div>' +
      '<div class="skeleton skel-block" style="height:150px;"></div>';
    $('#budget-sub').textContent = 'загрузка...';
    $('#bookings-summary').textContent = 'загрузка...';
  }

  function renderError() {
    const msg =
      '<div class="error-state">' +
        '<div class="error-icon" aria-hidden="true">' + errorIconSvg() + '</div>' +
        '<p class="error-title">Не удалось загрузить данные поездки</p>' +
        '<p class="error-text">Проверьте соединение и попробуйте ещё раз. Это учебное демо, данные никуда не отправляются.</p>' +
        '<button type="button" class="btn btn-primary" data-action="retry">Повторить</button>' +
      '</div>';
    $('#day-list').innerHTML = '';
    $('#day-detail').innerHTML = msg;
    $('#budget-content').innerHTML = msg;
    $('#bookings-list').innerHTML = msg;
    $('#checklist').innerHTML = '';
    $('#prep-progress').innerHTML = '';
    $('#today-content').innerHTML =
      '<div class="today-card" style="grid-column:1/-1;">' +
        '<p class="today-card-label"><span class="label-dot coral"></span>Ошибка</p>' +
        '<p class="today-next-task">Не удалось загрузить данные</p>' +
        '<p class="today-next-meta">Нажмите «Повторить», чтобы попробовать снова.</p>' +
        '<div style="margin-top:14px;"><button type="button" class="btn btn-primary btn-small" data-action="retry">Повторить</button></div>' +
      '</div>';
    $('#budget-sub').textContent = 'ошибка';
    $('#bookings-summary').textContent = 'ошибка';
  }

  function showToast(message, type) {
    const stack = $('#toast-stack');
    const el = document.createElement('div');
    const kind = type || 'success';
    el.className = 'toast toast-' + kind;

    const icons = {
      success: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4 10-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      info: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2"/><path d="M12 11v5M12 8h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
      warn: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 7v5M12 15.5h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
    };

    el.innerHTML = '<span class="toast-icon ' + kind + '" aria-hidden="true">' + (icons[kind] || icons.success) + '</span>' +
      '<span class="toast-message">' + escapeHtml(message) + '</span>';
    stack.appendChild(el);

    setTimeout(() => {
      el.classList.add('toast-leave');
      el.addEventListener('animationend', () => el.remove(), { once: true });
    }, 2600);
  }

  let countdownTimer = null;
  let countdownAnchor = null;

  function getTripStartDate() {
    return new Date(DEMO.trip.dateFrom + 'T09:00:00');
  }

  function getNow() {
    if (!countdownAnchor) {
      const demoNow = new Date(DEMO.trip.demoNow);
      countdownAnchor = { demoMs: demoNow.getTime(), realMs: Date.now() };
    }
    return new Date(countdownAnchor.demoMs + (Date.now() - countdownAnchor.realMs));
  }

  function updateCountdown() {
    const start = getTripStartDate();
    const now = getNow();
    const diff = start.getTime() - now.getTime();

    if (diff <= 0) {
      $('#cd-days').textContent = '0';
      $('#cd-hours').textContent = '00';
      $('#cd-mins').textContent = '00';
      $('#cd-secs').textContent = '00';
      $('#countdown-note').textContent = 'Поездка уже началась — хорошего пути!';
      return;
    }

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / (24 * 3600));
    const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    $('#cd-days').textContent = String(days);
    $('#cd-hours').textContent = pad2(hours);
    $('#cd-mins').textContent = pad2(mins);
    $('#cd-secs').textContent = pad2(secs);
    $('#countdown-note').textContent = 'Старт — ' + DEMO.trip.startLabel;
  }

  function startCountdown() {
    updateCountdown();
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(updateCountdown, 1000);
  }

  function syncDemoButtons() {
    $$('.demo-btn[data-demo]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-demo') === state.demoMode);
    });
  }

  function setDemoMode(mode) {
    state.demoMode = mode;
    syncDemoButtons();

    if (mode === 'loading') {
      state.loading = true;
      renderAll();
      clearTimeout(setDemoMode._timer);
      setDemoMode._timer = setTimeout(() => {
        if (state.demoMode === 'loading') {
          state.loading = false;
          state.demoMode = 'success';
          syncDemoButtons();
          renderAll();
        }
      }, 1400);
      return;
    }

    if (mode === 'error') {
      state.loading = false;
      renderAll();
      return;
    }

    if (mode === 'empty') {
      state.loading = false;
      state.selectedDayId = 4;
      renderAll();
      return;
    }

    state.loading = false;
    renderAll();
  }

  function retryLoad() {
    state.demoMode = 'loading';
    syncDemoButtons();
    state.loading = true;
    renderAll();
    clearTimeout(setDemoMode._timer);
    setDemoMode._timer = setTimeout(() => {
      state.loading = false;
      state.demoMode = 'success';
      syncDemoButtons();
      renderAll();
      showToast('Данные поездки загружены', 'success');
    }, 900);
  }

  function renderAll() {
    renderTempo();
    renderStats();
    syncDemoButtons();

    if (state.demoMode === 'loading' || state.loading) {
      renderLoading();
      renderRouteNav();
      return;
    }
    if (state.demoMode === 'error') {
      renderError();
      renderRouteNav();
      return;
    }

    renderDayList();
    renderDayDetail();
    renderRouteNav();
    renderBudget();
    renderBookings();
    renderChecklist();
    renderToday();
  }

  function selectDay(dayId) {
    const id = Number(dayId);
    const day = DEMO.days.find(d => d.id === id);
    if (!day) return;
    state.selectedDayId = id;
    savePersisted();
    renderDayList();
    renderDayDetail();
    renderRouteNav();
    renderToday();
  }

  function shiftDay(delta) {
    const idx = DEMO.days.findIndex(d => d.id === state.selectedDayId);
    const next = DEMO.days[idx + delta];
    if (next) selectDay(next.id);
  }

  function setTempo(tempo) {
    if (tempo !== 'calm' && tempo !== 'intense') return;
    if (state.tempo === tempo) return;
    state.tempo = tempo;
    savePersisted();
    renderTempo();
    // If user switches tempo from the empty-day CTA, exit the forced empty demo mode.
    if (state.demoMode === 'empty' && tempo === 'intense') {
      state.demoMode = 'success';
      syncDemoButtons();
    }
    if (state.demoMode === 'success' || state.demoMode === 'empty') {
      renderDayList();
      renderDayDetail();
      renderBudget();
      renderToday();
    }
  }

  function confirmBooking(bookingId) {
    const booking = DEMO.bookings.find(b => b.id === bookingId);
    if (!booking) return;

    const isConfirmed = state.confirmedBookingIds.has(bookingId);
    if (isConfirmed) {
      state.confirmedBookingIds.delete(bookingId);
    } else {
      state.confirmedBookingIds.add(bookingId);
    }
    savePersisted();
    if (state.demoMode === 'success' || state.demoMode === 'empty') {
      renderBookings();
      renderDayDetail();
      renderToday();
    }
    showToast(
      (isConfirmed ? 'Подтверждение снято: ' : 'Бронирование подтверждено: ') + booking.title,
      isConfirmed ? 'info' : 'success'
    );
  }

  function toggleCheck(checkId, forceValue) {
    const item = DEMO.checklist.find(c => c.id === checkId);
    if (!item) return;
    const wasDone = state.checkedIds.has(checkId);
    const shouldCheck = typeof forceValue === 'boolean' ? forceValue : !wasDone;
    if (shouldCheck) state.checkedIds.add(checkId);
    else state.checkedIds.delete(checkId);
    savePersisted();
    if (state.demoMode === 'success' || state.demoMode === 'empty') {
      renderChecklist();
      renderToday();
    }
    announceChecklistComplete(wasDone, shouldCheck);
  }

  function toggleCheckGroup(groupKey) {
    const items = DEMO.checklist.filter(c => c.cat === groupKey);
    if (!items.length) return;
    const allDone = items.every(c => state.checkedIds.has(c.id));
    items.forEach(c => {
      if (allDone) state.checkedIds.delete(c.id);
      else state.checkedIds.add(c.id);
    });
    savePersisted();
    if (state.demoMode === 'success' || state.demoMode === 'empty') {
      renderChecklist();
      renderToday();
    }
    showToast(
      (allDone ? 'Отметки сняты: ' : 'Отмечено: ') + items.length + ' ' + pluralItems(items.length),
      allDone ? 'info' : 'success'
    );
    announceChecklistComplete(allDone, !allDone);
  }

  function pluralItems(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 14) return 'пунктов';
    if (mod10 === 1) return 'пункт';
    if (mod10 >= 2 && mod10 <= 4) return 'пункта';
    return 'пунктов';
  }

  function announceChecklistComplete(wasDone, shouldCheck) {
    const total = DEMO.checklist.length;
    const done = DEMO.checklist.filter(c => state.checkedIds.has(c.id)).length;
    if (!wasDone && shouldCheck && done === total) {
      showToast('Подготовка завершена — всё собрано!', 'success');
    }
  }

  function resetData() {
    const ok = window.confirm('Сбросить учебные данные?\n\nОтметки чек-листа, подтверждения бронирований, темп и выбранный день вернутся к исходным значениям.');
    if (!ok) return;

    resetPersisted();
    state.demoMode = 'success';
    state.loading = false;
    syncDemoButtons();
    renderAll();
    showToast('Учебные данные сброшены — всё вернулось к началу', 'info');
  }

  function handleGuideMessage() {
    showToast('Демо: чат с гидом недоступен в учебной версии', 'info');
  }

  function setupMobileDrawer() {
    const drawer = $('#mobile-drawer');
    const openBtn = $('#mobile-menu-btn');
    const closeBtn = $('#mobile-menu-close');

    function open() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      openBtn.setAttribute('aria-expanded', 'true');
    }
    function close() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      openBtn.setAttribute('aria-expanded', 'false');
    }

    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    drawer.addEventListener('click', (e) => { if (e.target === drawer) close(); });
    $$('#mobile-drawer [data-drawer-nav]').forEach(link => { link.addEventListener('click', close); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) close();
    });
  }

  function scrollToSection(sectionId) {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 86;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  function setActiveBottomNav(targetId) {
    $$('.bottom-nav-item[data-target]').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-target') === targetId);
    });
  }

  function setActiveSideNav(name) {
    if (!name) return;
    $$('.side-nav .nav-item[data-nav], .mobile-drawer-nav .drawer-link').forEach(link => {
      const linkName = link.getAttribute('data-nav');
      if (!linkName) return;
      const href = link.getAttribute('href') || '';
      const matches = linkName === name ||
        (name === 'today' && href === '#cover') ||
        (name === 'today-section' && href === '#cover') ||
        (name === 'route-section' && linkName === 'route') ||
        (name === 'budget-section' && linkName === 'budget') ||
        (name === 'prep-section' && linkName === 'prep') ||
        (name === 'bookings-section' && linkName === 'bookings');
      link.classList.toggle('is-active', matches);
    });
  }

  function handleDocumentClick(e) {
    // Sidebar / drawer links: highlight the chosen section.
    const navLink = e.target.closest('.side-nav .nav-item[data-nav], .mobile-drawer-nav .drawer-link[data-drawer-nav]');
    if (navLink) {
      const href = navLink.getAttribute('href') || '';
      setActiveSideNav(navLink.getAttribute('data-nav') || href.slice(1));
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');

    switch (action) {
      case 'select-day': selectDay(actionEl.getAttribute('data-day-id')); break;
      case 'prev-day': shiftDay(-1); break;
      case 'next-day': shiftDay(1); break;
      case 'set-tempo': setTempo(actionEl.getAttribute('data-tempo')); break;
      case 'confirm-booking': confirmBooking(actionEl.getAttribute('data-booking-id')); break;
      case 'toggle-check': {
        const checkId = actionEl.getAttribute('data-check-id');
        const forceValue = actionEl.getAttribute('data-check-value');
        if (forceValue !== null) toggleCheck(checkId, forceValue === 'true');
        break;
      }
      case 'open-day-route': {
        scrollToSection('route-section');
        break;
      }
      case 'toggle-group': toggleCheckGroup(actionEl.getAttribute('data-group')); break;
      case 'reset-data': resetData(); break;
      case 'retry': retryLoad(); break;
      case 'set-demo': setDemoMode(actionEl.getAttribute('data-demo')); break;
      case 'guide-message': handleGuideMessage(); break;
      case 'mobile-nav': {
        const target = actionEl.getAttribute('data-target');
        setActiveBottomNav(target);
        setActiveSideNav(target);
        scrollToSection(target);
        break;
      }
      default: break;
    }
  }

  function handleDocumentChange(e) {
    const target = e.target;
    if (!target || !target.matches('[data-action="toggle-check"]')) return;
    if (target.type !== 'checkbox') return;
    toggleCheck(target.getAttribute('data-check-id'), target.checked);
  }

  function handleDocumentKeydown(e) {
    // Arrow keys switch days when focus is inside the route section.
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const inRoute = e.target.closest && e.target.closest('#route-section');
    if (!inRoute) return;
    e.preventDefault();
    shiftDay(e.key === 'ArrowRight' ? 1 : -1);
  }

  function setupSectionObserver() {
    const sections = ['today-section', 'route-section', 'budget-section', 'prep-section'];
    let ticking = false;

    function update() {
      ticking = false;
      if (window.innerWidth > 600) return;
      const offset = 140;
      let current = sections[0];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= offset && rect.bottom > offset) { current = id; break; }
        if (rect.top <= offset) current = id;
      }
      setActiveBottomNav(current);
      setActiveSideNav(current);
    }

    window.addEventListener('scroll', () => {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 600) setActiveBottomNav('today-section');
    });
  }

  function init() {
    loadPersisted();
    renderAll();
    startCountdown();
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('change', handleDocumentChange);
    document.addEventListener('keydown', handleDocumentKeydown);
    setupMobileDrawer();
    setupSectionObserver();
    setActiveBottomNav('today-section');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
