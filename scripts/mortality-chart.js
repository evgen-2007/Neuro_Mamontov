(() => {
  'use strict';

  const API = 'https://xmart-api-public.who.int/DATA_/DEX_CMS/GHE_FULL';
  const YEARS = [2019, 2020, 2021, 2022, 2023];
  const LOCATIONS = { Ukraine: 'UKR', world: ['WLD', 'GLOBAL'] };
  const GROUPS = {
    cerebrovascular: { uk: 'Цереброваскулярні', en: 'Cerebrovascular', pl: 'Choroby naczyniowo-mózgowe', terms: [/stroke/i] },
    neurodegenerative: { uk: 'Нейродегенеративні', en: 'Neurodegenerative', pl: 'Neurodegeneracyjne', terms: [/alzheimer/i, /parkinson/i, /other dementias/i] },
    demyelinating: { uk: 'Демієлінізуючі', en: 'Demyelinating', pl: 'Demielinizacyjne', terms: [/multiple sclerosis/i] },
    epilepsy: { uk: 'Епілепсія', en: 'Epilepsy', pl: 'Padaczka', terms: [/epilepsy/i] },
    infections: { uk: 'Інфекції ЦНС', en: 'CNS infections', pl: 'Zakażenia OUN', terms: [/meningitis/i, /encephalitis/i] },
    tbi: { uk: 'Черепно-мозкові травми', en: 'Traumatic brain injury', pl: 'Urazowe uszkodzenia mózgu', terms: [/traumatic brain injury/i, /intracranial injury/i] }
  };

  const lang = document.documentElement.lang.startsWith('pl') ? 'pl' : document.documentElement.lang.startsWith('en') ? 'en' : 'uk';
  const words = {
    uk: { loading: 'Завантажуємо оцінки ВООЗ…', error: 'Не вдалося отримати дані ВООЗ. Перевірте підключення до інтернету або відкрийте джерело нижче.', noData: 'Для цієї групи немає підтверджених зіставних даних у вибраному наборі ВООЗ.', ukraine: 'Україна', world: 'Світ', count: 'Кількість смертей', rate: 'Смертність на 100 000 населення (грубий коефіцієнт)', unitCount: 'осіб', unitRate: 'на 100 000', note: 'Показані оцінки ВООЗ для обох статей і всіх вікових груп. До груп включено лише окремі (не агреговані) причини смерті, назви яких можна однозначно зіставити. Відсутність точки означає відсутність зіставленого значення, а не нуль смертей.', source: 'Джерело: ВООЗ, Global Health Estimates 2023: Deaths by Cause, Age, Sex, by Country and by Region, 2000–2023 (публікація 2026).', caution: 'ВООЗ застерігає, що оцінки для України мають обмеження через неповноту реєстрації та якість визначення причин смерті. Значення є модельними оцінками й можуть переглядатися.' },
    en: { loading: 'Loading WHO estimates…', error: 'WHO data could not be retrieved. Check your internet connection or open the source below.', noData: 'No confirmed comparable data for this group are available in the selected WHO dataset.', ukraine: 'Ukraine', world: 'World', count: 'Number of deaths', rate: 'Deaths per 100,000 population (crude rate)', unitCount: 'persons', unitRate: 'per 100,000', note: 'WHO estimates for both sexes and all ages are shown. Groups include only individual (non-aggregate) causes of death whose names can be mapped unambiguously. A missing point means no mapped value is available, not zero deaths.', source: 'Source: WHO, Global Health Estimates 2023: Deaths by Cause, Age, Sex, by Country and by Region, 2000–2023 (published 2026).', caution: 'WHO cautions that estimates for Ukraine are affected by incomplete registration and cause-of-death assignment quality. Values are modelled estimates and may be revised.' },
    pl: { loading: 'Pobieranie szacunków WHO…', error: 'Nie udało się pobrać danych WHO. Sprawdź połączenie internetowe lub otwórz źródło poniżej.', noData: 'W wybranym zbiorze WHO brak potwierdzonych porównywalnych danych dla tej grupy.', ukraine: 'Ukraina', world: 'Świat', count: 'Liczba zgonów', rate: 'Zgony na 100 000 mieszkańców (współczynnik surowy)', unitCount: 'osób', unitRate: 'na 100 000', note: 'Przedstawiono szacunki WHO dla obu płci i wszystkich grup wiekowych. Grupy obejmują wyłącznie pojedyncze (niezagregowane) przyczyny zgonów, które można jednoznacznie przypisać. Brak punktu oznacza brak dopasowanej wartości, a nie zero zgonów.', source: 'Źródło: WHO, Global Health Estimates 2023: Deaths by Cause, Age, Sex, by Country and by Region, 2000–2023 (publikacja 2026).', caution: 'WHO zastrzega, że szacunki dla Ukrainy są ograniczone przez niekompletność rejestracji i jakość przypisywania przyczyn zgonów. Wartości są szacunkami modelowymi i mogą być aktualizowane.' }
  }[lang];

  const root = document.querySelector('[data-mortality-dashboard]');
  if (!root) return;
  const status = root.querySelector('[data-status]');
  const select = root.querySelector('[data-group]');
  const countChart = root.querySelector('[data-count-chart]');
  const rateChart = root.querySelector('[data-rate-chart]');
  let dataset = null;

  const format = (value, digits = 0) => new Intl.NumberFormat(lang === 'uk' ? 'uk-UA' : lang === 'pl' ? 'pl-PL' : 'en-US', { maximumFractionDigits: digits }).format(value);

  async function fetchRows(areaCodes) {
    const filter = "DIM_COUNTRY_CODE in (" + areaCodes.map(x => "'" + x + "'").join(',') + ") and DIM_YEAR_CODE ge 2019 and DIM_YEAR_CODE le 2023 and DIM_SEX_CODE eq 'TOTAL' and DIM_AGEGROUP_CODE eq 'TOTAL'";
    const params = new URLSearchParams({
      '$filter': filter,
      '$select': 'Sys_PK,DIM_COUNTRY_CODE,DIM_YEAR_CODE,DIM_GHECAUSE_CODE,DIM_GHECAUSE_TITLE,FLAG_SINGLE_CAUSE,VAL_DTHS_COUNT_NUMERIC,VAL_DTHS_RATE100K_NUMERIC',
      '$top': '10000',
      '$orderby': 'Sys_PK'
    });
    let url = API + '?' + params.toString();
    const all = [];
    while (url) {
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('WHO API HTTP ' + response.status);
      const payload = await response.json();
      if (!Array.isArray(payload.value)) throw new Error('Unexpected WHO API response');
      all.push(...payload.value);
      url = payload['@odata.nextLink'] || null;
      if (all.length > 50000) throw new Error('WHO response exceeded the safety limit');
    }
    return all;
  }

  function normalizeRows(rows) {
    return rows.filter(row => row.FLAG_SINGLE_CAUSE === true || row.FLAG_SINGLE_CAUSE === 1 || row.FLAG_SINGLE_CAUSE === 'true')
      .map(row => ({
        area: row.DIM_COUNTRY_CODE,
        year: Number(row.DIM_YEAR_CODE),
        cause: String(row.DIM_GHECAUSE_TITLE || ''),
        deaths: Number(row.VAL_DTHS_COUNT_NUMERIC),
        rate: Number(row.VAL_DTHS_RATE100K_NUMERIC)
      })).filter(row => YEARS.includes(row.year));
  }

  function buildSeries(rows, group, area) {
    const terms = GROUPS[group].terms;
    return YEARS.map(year => {
      const matches = rows.filter(row => row.area === area && row.year === year && terms.some(term => term.test(row.cause)));
      if (!matches.length) return null;
      return matches.reduce((sum, row) => ({
        deaths: sum.deaths + (Number.isFinite(row.deaths) ? row.deaths : 0),
        rate: sum.rate + (Number.isFinite(row.rate) ? row.rate : 0)
      }), { deaths: 0, rate: 0 });
    });
  }

  function drawChart(container, group, measure) {
    const uk = buildSeries(dataset, group, 'UKR');
    const worldCode = dataset.some(row => row.area === 'WLD') ? 'WLD' : 'GLOBAL';
    const world = buildSeries(dataset, group, worldCode);
    const key = measure === 'deaths' ? 'deaths' : 'rate';
    const series = [
      { name: words.ukraine, values: uk, color: '#2563eb' },
      { name: words.world, values: world, color: '#0f9d78' }
    ];
    const allValues = series.flatMap(s => s.values.filter(Boolean).map(v => v[key]));
    if (!allValues.length) {
      container.innerHTML = '<p class="mortality-no-data">' + words.noData + '</p>';
      return;
    }
    const max = Math.max(...allValues) * 1.18 || 1;
    const width = 760, height = 300, left = 68, right = 22, top = 24, bottom = 48;
    const x = i => left + i * (width - left - right) / (YEARS.length - 1);
    const y = value => height - bottom - value / max * (height - top - bottom);
    const grid = Array.from({ length: 5 }, (_, i) => {
      const val = max * i / 4;
      const yy = y(val);
      return '<line x1="' + left + '" y1="' + yy + '" x2="' + (width-right) + '" y2="' + yy + '" stroke="currentColor" opacity=".12"/><text x="' + (left-10) + '" y="' + (yy+4) + '" text-anchor="end" fill="currentColor" opacity=".7" font-size="11">' + format(val, measure === 'deaths' ? 0 : 1) + '</text>';
    }).join('');
    const lines = series.map(s => {
      const pts = s.values.map((v,i) => v ? x(i)+','+y(v[key]) : null).filter(Boolean);
      if (!pts.length) return '';
      const path = s.values.map((v,i) => v ? (i ? 'L' : 'M') + x(i) + ' ' + y(v[key]) : '').filter(Boolean).join(' ');
      const dots = s.values.map((v,i) => v ? '<circle cx="' + x(i) + '" cy="' + y(v[key]) + '" r="4.5" fill="' + s.color + '"><title>' + s.name + ' · ' + YEARS[i] + ': ' + format(v[key], measure === 'deaths' ? 0 : 2) + '</title></circle>' : '').join('');
      return '<path d="' + path + '" fill="none" stroke="' + s.color + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="mortality-line"/>' + dots;
    }).join('');
    const years = YEARS.map((year,i) => '<text x="' + x(i) + '" y="' + (height-17) + '" text-anchor="middle" fill="currentColor" font-size="12">' + year + '</text>').join('');
    const legend = series.map(s => '<span><i style="background:' + s.color + '"></i>' + s.name + '</span>').join('');
    container.innerHTML = '<div class="mortality-legend">' + legend + '</div><div class="mortality-svg-wrap"><svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + GROUPS[group][lang] + ' — ' + (measure === 'deaths' ? words.count : words.rate) + '"><g>' + grid + years + lines + '</g></svg></div><p class="mortality-unit">' + (measure === 'deaths' ? words.unitCount : words.unitRate) + '</p>';
  }

  function render() {
    if (!dataset) return;
    const group = select.value;
    drawChart(countChart, group, 'deaths');
    drawChart(rateChart, group, 'rate');
  }

  select.addEventListener('change', render);
  status.textContent = words.loading;
  fetchRows([LOCATIONS.Ukraine, ...LOCATIONS.world]).then(rows => {
    dataset = normalizeRows(rows);
    if (!dataset.some(row => row.area === 'UKR')) throw new Error('Ukraine data not found');
    if (!dataset.some(row => LOCATIONS.world.includes(row.area))) throw new Error('World aggregate not found');
    render();
    status.textContent = '';
    root.querySelector('[data-notes]').hidden = false;
  }).catch(error => {
    console.error('[NeuroGuide mortality chart]', error);
    status.textContent = words.error;
  });

  root.querySelector('[data-note-text]').textContent = words.note;
  root.querySelector('[data-source-text]').textContent = words.source;
  root.querySelector('[data-caution-text]').textContent = words.caution;
  root.querySelector('[data-count-title]').textContent = words.count;
  root.querySelector('[data-rate-title]').textContent = words.rate;
  Object.entries(GROUPS).forEach(([key, group]) => {
    const option = select.querySelector('option[value="' + key + '"]');
    if (option) option.textContent = group[lang];
  });
})();