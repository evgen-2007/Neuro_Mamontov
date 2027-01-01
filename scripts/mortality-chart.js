(() => {
  'use strict';

  // WHO Global Health Estimates public xMart endpoint.
  const API = 'https://xmart-api-public.who.int/DEX_CMS/GHE_FULL';
  const WORLD_CODE = 'WLD';
  const YEARS = [2019, 2020, 2021, 2022, 2023];

  const GROUPS = {
    cerebrovascular: { uk: 'Цереброваскулярні', en: 'Cerebrovascular', pl: 'Choroby naczyniowo-mózgowe', terms: [/stroke/i, /cerebrovascular/i] },
    neurodegenerative: { uk: 'Нейродегенеративні', en: 'Neurodegenerative', pl: 'Neurodegeneracyjne', terms: [/alzheimer/i, /parkinson/i, /dementia/i, /huntington/i, /motor neuron disease/i] },
    demyelinating: { uk: 'Демієлінізуючі', en: 'Demyelinating', pl: 'Demielinizacyjne', terms: [/multiple sclerosis/i, /demyelinating/i] },
    epilepsy: { uk: 'Епілепсія', en: 'Epilepsy', pl: 'Padaczka', terms: [/epilepsy/i] },
    infections: { uk: 'Інфекції ЦНС', en: 'CNS infections', pl: 'Zakażenia OUN', terms: [/meningitis/i, /encephalitis/i, /central nervous system infection/i] },
    tbi: { uk: 'Черепно-мозкові травми', en: 'Traumatic brain injury', pl: 'Urazowe uszkodzenia mózgu', terms: [/traumatic brain injury/i, /intracranial injury/i] }
  };

  const lang = document.documentElement.lang.startsWith('pl') ? 'pl'
    : document.documentElement.lang.startsWith('en') ? 'en' : 'uk';
  const words = {
    uk: {
      loading: 'Завантажуємо оцінки ВООЗ…',
      error: 'Не вдалося завантажити дані ВООЗ. Перевірте підключення до інтернету або відкрийте джерело нижче.',
      noData: 'Для цієї групи немає зіставлених значень у вибраному наборі ВООЗ.',
      world: 'Світ', count: 'Кількість смертей у світі',
      rate: 'Смертність у світі на 100 000 населення (грубий коефіцієнт)',
      unitCount: 'осіб', unitRate: 'на 100 000',
      note: 'Показані модельні оцінки ВООЗ для всього світу, обох статей і всіх вікових груп за 2019–2023 роки. Тематичні групи сформовано зіставленням окремих причин смерті ВООЗ; включено лише причини, позначені ВООЗ як single cause. Відсутня точка означає, що значення не знайдено, а не нуль смертей.',
      source: 'Джерело: ВООЗ, Global Health Estimates 2023: Deaths by Cause, Age, Sex, by Country and by Region, 2000–2023 (публікація 2026).',
      caution: 'Показник на 100 000 є грубим, не віково-стандартизованим коефіцієнтом. Історичні оцінки ВООЗ можуть переглядатися.'
    },
    en: {
      loading: 'Loading WHO estimates…',
      error: 'WHO data could not be loaded. Check your internet connection or open the source below.',
      noData: 'No mapped values for this group were found in the selected WHO dataset.',
      world: 'World', count: 'Number of deaths worldwide',
      rate: 'Worldwide deaths per 100,000 population (crude rate)',
      unitCount: 'persons', unitRate: 'per 100,000',
      note: 'WHO modelled estimates for the world, both sexes and all ages, 2019–2023. Topic groups are mapped from individual WHO causes of death; only causes flagged by WHO as single cause are included. A missing point means no matched value was found, not zero deaths.',
      source: 'Source: WHO, Global Health Estimates 2023: Deaths by Cause, Age, Sex, by Country and by Region, 2000–2023 (published 2026).',
      caution: 'The rate per 100,000 is a crude, not age-standardized, rate. WHO may revise historical estimates.'
    },
    pl: {
      loading: 'Pobieranie szacunków WHO…',
      error: 'Nie udało się pobrać danych WHO. Sprawdź połączenie internetowe lub otwórz źródło poniżej.',
      noData: 'W wybranym zbiorze WHO nie znaleziono dopasowanych wartości dla tej grupy.',
      world: 'Świat', count: 'Liczba zgonów na świecie',
      rate: 'Zgony na świecie na 100 000 mieszkańców (współczynnik surowy)',
      unitCount: 'osób', unitRate: 'na 100 000',
      note: 'Przedstawiono modelowe szacunki WHO dla całego świata, obu płci i wszystkich grup wiekowych z lat 2019–2023. Grupy tematyczne przypisano do pojedynczych przyczyn zgonów WHO; uwzględniono wyłącznie przyczyny oznaczone przez WHO jako single cause. Brak punktu oznacza brak dopasowanej wartości, a nie zero zgonów.',
      source: 'Źródło: WHO, Global Health Estimates 2023: Deaths by Cause, Age, Sex, by Country and by Region, 2000–2023 (publikacja 2026).',
      caution: 'Wskaźnik na 100 000 jest współczynnikiem surowym, a nie standaryzowanym względem wieku. WHO może aktualizować historyczne szacunki.'
    }
  }[lang];

  const root = document.querySelector('[data-mortality-dashboard]');
  if (!root) return;
  const status = root.querySelector('[data-status]');
  const select = root.querySelector('[data-group]');
  const countChart = root.querySelector('[data-count-chart]');
  const rateChart = root.querySelector('[data-rate-chart]');
  let dataset = null;

  const format = (value, digits = 0) => new Intl.NumberFormat(
    lang === 'uk' ? 'uk-UA' : lang === 'pl' ? 'pl-PL' : 'en-US',
    { maximumFractionDigits: digits }
  ).format(value);

  async function fetchWorldRows() {
    const filter = "DIM_COUNTRY_CODE eq '" + WORLD_CODE +
      "' and DIM_YEAR_CODE ge 2019 and DIM_YEAR_CODE le 2023" +
      " and DIM_SEX_CODE eq 'TOTAL' and DIM_AGEGROUP_CODE eq 'TOTAL'";
    const params = new URLSearchParams({
      '$filter': filter,
      '$select': 'Sys_PK,DIM_COUNTRY_CODE,DIM_YEAR_CODE,DIM_GHECAUSE_CODE,DIM_GHECAUSE_TITLE,FLAG_SINGLE_CAUSE,VAL_DTHS_COUNT_NUMERIC,VAL_DTHS_RATE100K_NUMERIC',
      '$top': '10000',
      '$orderby': 'Sys_PK'
    });
    let url = API + '?' + params.toString();
    const rows = [];
    let pages = 0;
    while (url) {
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('WHO API HTTP ' + response.status);
      const payload = await response.json();
      if (!Array.isArray(payload.value)) throw new Error('Unexpected WHO API response');
      rows.push(...payload.value);
      url = payload['@odata.nextLink'] || null;
      pages += 1;
      if (pages > 20 || rows.length > 50000) throw new Error('WHO response exceeded the safety limit');
    }
    return rows;
  }

  function isSingleCause(value) {
    return value === true || value === 1 || value === '1' ||
      (typeof value === 'string' && value.toLowerCase() === 'true');
  }

  function normalizeRows(rows) {
    return rows.filter(row => isSingleCause(row.FLAG_SINGLE_CAUSE))
      .map(row => ({
        area: row.DIM_COUNTRY_CODE,
        year: Number(row.DIM_YEAR_CODE),
        cause: String(row.DIM_GHECAUSE_TITLE || ''),
        deaths: Number(row.VAL_DTHS_COUNT_NUMERIC),
        rate: Number(row.VAL_DTHS_RATE100K_NUMERIC)
      }))
      .filter(row => row.area === WORLD_CODE && YEARS.includes(row.year) &&
        row.cause && (Number.isFinite(row.deaths) || Number.isFinite(row.rate)));
  }

  function buildSeries(rows, group) {
    const terms = GROUPS[group].terms;
    return YEARS.map(year => {
      const matches = rows.filter(row => row.year === year && terms.some(term => term.test(row.cause)));
      if (!matches.length) return null;
      return matches.reduce((sum, row) => ({
        deaths: sum.deaths + (Number.isFinite(row.deaths) ? row.deaths : 0),
        rate: sum.rate + (Number.isFinite(row.rate) ? row.rate : 0)
      }), { deaths: 0, rate: 0 });
    });
  }

  function drawChart(container, group, measure) {
    const values = buildSeries(dataset, group);
    const key = measure === 'deaths' ? 'deaths' : 'rate';
    const available = values.map((value, index) =>
      value && Number.isFinite(value[key]) ? { year: YEARS[index], value: value[key], index } : null
    ).filter(Boolean);
    if (!available.length) {
      container.innerHTML = '<p class="mortality-no-data">' + words.noData + '</p>';
      return;
    }

    const max = Math.max(...available.map(point => point.value)) * 1.18 || 1;
    const width = 760, height = 300, left = 78, right = 22, top = 24, bottom = 48;
    const x = index => left + index * (width - left - right) / (YEARS.length - 1);
    const y = value => height - bottom - value / max * (height - top - bottom);
    const grid = Array.from({ length: 5 }, (_, index) => {
      const value = max * index / 4, yy = y(value);
      return '<line x1="' + left + '" y1="' + yy + '" x2="' + (width-right) +
        '" y2="' + yy + '" stroke="currentColor" opacity=".12"/>' +
        '<text x="' + (left-10) + '" y="' + (yy+4) +
        '" text-anchor="end" fill="currentColor" opacity=".7" font-size="11">' +
        format(value, measure === 'deaths' ? 0 : 1) + '</text>';
    }).join('');
    const path = available.map((point, index) =>
      (index ? 'L' : 'M') + x(point.index) + ' ' + y(point.value)
    ).join(' ');
    const dots = available.map(point =>
      '<circle cx="' + x(point.index) + '" cy="' + y(point.value) +
      '" r="4.5" fill="#0f9d78"><title>' + words.world + ' · ' + point.year +
      ': ' + format(point.value, measure === 'deaths' ? 0 : 2) + '</title></circle>'
    ).join('');
    const years = YEARS.map((year, index) =>
      '<text x="' + x(index) + '" y="' + (height-17) +
      '" text-anchor="middle" fill="currentColor" font-size="12">' + year + '</text>'
    ).join('');
    container.innerHTML =
      '<div class="mortality-legend"><span><i style="background:#0f9d78"></i>' + words.world + '</span></div>' +
      '<div class="mortality-svg-wrap"><svg viewBox="0 0 ' + width + ' ' + height +
      '" role="img" aria-label="' + GROUPS[group][lang] + ' — ' +
      (measure === 'deaths' ? words.count : words.rate) + '">' +
      '<g>' + grid + years +
      '<path d="' + path + '" fill="none" stroke="#0f9d78" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="mortality-line"/>' +
      dots + '</g></svg></div><p class="mortality-unit">' +
      (measure === 'deaths' ? words.unitCount : words.unitRate) + '</p>';
  }

  function render() {
    if (!dataset) return;
    drawChart(countChart, select.value, 'deaths');
    drawChart(rateChart, select.value, 'rate');
  }

  select.addEventListener('change', render);
  status.textContent = words.loading;
  root.querySelector('[data-note-text]').textContent = words.note;
  root.querySelector('[data-source-text]').textContent = words.source;
  root.querySelector('[data-caution-text]').textContent = words.caution;
  root.querySelector('[data-count-title]').textContent = words.count;
  root.querySelector('[data-rate-title]').textContent = words.rate;
  Object.entries(GROUPS).forEach(([key, group]) => {
    const option = select.querySelector('option[value="' + key + '"]');
    if (option) option.textContent = group[lang];
  });

  fetchWorldRows().then(rows => {
    dataset = normalizeRows(rows);
    if (!dataset.length) throw new Error('No world single-cause mortality rows found');
    render();
    status.textContent = '';
    root.querySelector('[data-notes]').hidden = false;
  }).catch(error => {
    console.error('[NeuroGuide mortality chart]', error);
    status.textContent = words.error;
  });
})();