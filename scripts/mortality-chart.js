(() => {
  'use strict';

  const GHE_API = 'https://xmart-api-public.who.int/DEX_CMS/GHE_FULL';
  const COUNTRY_API = 'https://xmart-api-public.who.int/REFMART/REF_COUNTRY';
  const YEARS = [2019, 2020, 2021, 2022, 2023];
  const PAGE_SIZE = 10000;
  const GROUPS = {
    cerebrovascular: {
      uk: 'Цереброваскулярні', en: 'Cerebrovascular', pl: 'Choroby naczyniowo-mózgowe',
      terms: [/stroke/i, /cerebrovascular/i]
    },
    neurodegenerative: {
      uk: 'Нейродегенеративні', en: 'Neurodegenerative', pl: 'Neurodegeneracyjne',
      terms: [/alzheimer/i, /parkinson/i, /dementia/i, /huntington/i, /motor neuron disease/i]
    },
    demyelinating: {
      uk: 'Демієлінізуючі', en: 'Demyelinating', pl: 'Demielinizacyjne',
      terms: [/multiple sclerosis/i, /demyelinating/i]
    },
    epilepsy: {
      uk: 'Епілепсія', en: 'Epilepsy', pl: 'Padaczka',
      terms: [/epilepsy/i]
    },
    infections: {
      uk: 'Інфекції ЦНС', en: 'CNS infections', pl: 'Zakażenia OUN',
      terms: [/meningitis/i, /encephalitis/i, /central nervous system infection/i]
    },
    tbi: {
      uk: 'Черепно-мозкові травми', en: 'Traumatic brain injury', pl: 'Urazowe uszkodzenia mózgu',
      terms: [/traumatic brain injury/i, /intracranial injury/i]
    }
  };

  const lang = document.documentElement.lang.startsWith('pl') ? 'pl'
    : document.documentElement.lang.startsWith('en') ? 'en' : 'uk';
  const words = {
    uk: {
      loading: 'Завантажуємо оцінки ВООЗ за країнами та обчислюємо світовий показник…',
      error: 'Не вдалося отримати повний набір даних ВООЗ. Перевірте з’єднання та повторіть спробу.',
      retry: 'Повторити завантаження',
      noData: 'Для цієї групи у наборі ВООЗ не знайдено відповідних причин смерті.',
      world: 'Світ',
      count: 'Кількість смертей у світі',
      rate: 'Смертність у світі на 100 000 населення',
      unitCount: 'осіб', unitRate: 'на 100 000 населення',
      note: 'Світовий показник обчислено як суму оцінок смертності для країн і територій, наявних у довіднику ВООЗ. Враховано обидві статі, усі вікові групи та 2019–2023 роки. Для уникнення подвійного рахунку використано лише окремі причини смерті (single cause), а не підсумкові категорії ієрархії.',
      source: 'Джерело: ВООЗ, Global Health Estimates 2023: Deaths by Cause, Age, Sex, by Country and by Region, 2000–2023 (публікація 2026).',
      caution: 'Коефіцієнт на 100 000 обчислено з агрегованої кількості смертей і сумарної чисельності населення країн у вибірці; це грубий, не віково-стандартизований показник.'
    },
    en: {
      loading: 'Loading WHO country estimates and calculating the world total…',
      error: 'The complete WHO dataset could not be retrieved. Check your connection and try again.',
      retry: 'Retry loading',
      noData: 'No matching causes of death were found for this group in the WHO dataset.',
      world: 'World',
      count: 'Number of deaths worldwide',
      rate: 'Worldwide deaths per 100,000 population',
      unitCount: 'persons', unitRate: 'per 100,000 population',
      note: 'The world indicator is calculated by summing country and territory estimates available in the WHO reference list. Both sexes, all ages and 2019–2023 are included. Only individual causes flagged as single cause are counted; overlapping hierarchy totals are excluded.',
      source: 'Source: WHO, Global Health Estimates 2023: Deaths by Cause, Age, Sex, by Country and by Region, 2000–2023 (published 2026).',
      caution: 'The rate per 100,000 is calculated from aggregated deaths divided by the summed population of countries in the dataset. It is a crude, not age-standardized, rate.'
    },
    pl: {
      loading: 'Pobieranie szacunków WHO dla krajów i obliczanie wartości światowej…',
      error: 'Nie udało się pobrać pełnego zbioru WHO. Sprawdź połączenie i spróbuj ponownie.',
      retry: 'Ponów pobieranie',
      noData: 'W zbiorze WHO nie znaleziono pasujących przyczyn zgonów dla tej grupy.',
      world: 'Świat',
      count: 'Liczba zgonów na świecie',
      rate: 'Zgony na świecie na 100 000 mieszkańców',
      unitCount: 'osób', unitRate: 'na 100 000 mieszkańców',
      note: 'Wartość światową obliczono jako sumę szacunków dla krajów i terytoriów dostępnych w wykazie WHO. Uwzględniono obie płcie, wszystkie grupy wiekowe i lata 2019–2023. Aby uniknąć podwójnego liczenia, uwzględniono wyłącznie pojedyncze przyczyny zgonów (single cause), bez sum hierarchicznych.',
      source: 'Źródło: WHO, Global Health Estimates 2023: Deaths by Cause, Age, Sex, by Country and by Region, 2000–2023 (publikacja 2026).',
      caution: 'Wskaźnik na 100 000 obliczono z łącznej liczby zgonów i sumy ludności krajów w zbiorze. Jest to współczynnik surowy, a nie standaryzowany względem wieku.'
    }
  }[lang];

  const root = document.querySelector('[data-mortality-dashboard]');
  if (!root) return;

  const status = root.querySelector('[data-status]');
  const select = root.querySelector('[data-group]');
  const countChart = root.querySelector('[data-count-chart]');
  const rateChart = root.querySelector('[data-rate-chart]');
  let dataset = null;
  let loading = false;

  const numberOrNaN = value => value === null || value === undefined || value === ''
    ? NaN : Number(value);

  const format = (value, digits = 0) => new Intl.NumberFormat(
    lang === 'uk' ? 'uk-UA' : lang === 'pl' ? 'pl-PL' : 'en-US',
    { maximumFractionDigits: digits }
  ).format(value);

  function setStatus(message, retry = false) {
    status.textContent = '';
    const text = document.createElement('span');
    text.textContent = message;
    status.appendChild(text);
    if (retry) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mortality-retry';
      button.textContent = words.retry;
      button.addEventListener('click', load);
      status.appendChild(button);
    }
  }

  async function fetchPages(base, filter, selectFields, maxRows) {
    const allRows = [];
    let offset = 0;
    let expectedCount = null;

    while (true) {
      const params = new URLSearchParams({
        '$select': selectFields,
        '$top': String(PAGE_SIZE),
        '$skip': String(offset),
        '$orderby': 'Sys_PK',
        '$count': 'true'
      });
      if (filter) params.set('$filter', filter);

      const response = await fetch(base + '?' + params.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store'
      });
      if (!response.ok) throw new Error('WHO API HTTP ' + response.status);

      const payload = await response.json();
      if (!payload || !Array.isArray(payload.value)) {
        throw new Error('WHO API returned an unexpected response format');
      }

      if (expectedCount === null && payload['@odata.count'] !== undefined) {
        expectedCount = Number(payload['@odata.count']);
        if (!Number.isFinite(expectedCount) || expectedCount < 0) {
          throw new Error('WHO API returned an invalid record count');
        }
      }

      allRows.push(...payload.value);
      if (allRows.length > maxRows) throw new Error('WHO query exceeded the record safety limit');

      if (expectedCount !== null) {
        if (allRows.length >= expectedCount) break;
      } else if (payload.value.length < PAGE_SIZE) {
        break;
      }

      if (payload.value.length === 0) break;
      offset += payload.value.length;
    }

    if (expectedCount !== null && allRows.length !== expectedCount) {
      throw new Error('WHO pagination was incomplete (' + allRows.length + '/' + expectedCount + ')');
    }
    return allRows;
  }

  function isSingleCause(value) {
    if (value === true || value === 1) return true;
    return ['1', 'true', 'yes', 'y'].includes(String(value).trim().toLowerCase());
  }

  async function fetchWorldDataset() {
    const countryRows = await fetchPages(
      COUNTRY_API,
      '',
      'Sys_PK,CODE_ISO_3',
      1000
    );
    const countryCodes = new Set(countryRows
      .map(row => String(row.CODE_ISO_3 || '').trim().toUpperCase())
      .filter(code => /^[A-Z]{3}$/.test(code)));

    if (!countryCodes.size) throw new Error('WHO country reference list is empty');

    const filter = "DIM_YEAR_CODE ge 2019 and DIM_YEAR_CODE le 2023" +
      " and DIM_SEX_CODE eq 'TOTAL' and DIM_AGEGROUP_CODE eq 'TOTAL'";
    const rows = await fetchPages(
      GHE_API,
      filter,
      'Sys_PK,DIM_COUNTRY_CODE,DIM_YEAR_CODE,DIM_GHECAUSE_CODE,DIM_GHECAUSE_TITLE,FLAG_SINGLE_CAUSE,VAL_DTHS_COUNT_NUMERIC,ATTR_POPULATION_NUMERIC',
      500000
    );

    return aggregateWorld(rows, countryCodes);
  }

  function aggregateWorld(rows, countryCodes) {
    const populationByCountryYear = new Map();
    const deathsByGroupYear = new Map();

    for (const row of rows) {
      const country = String(row.DIM_COUNTRY_CODE || '').trim().toUpperCase();
      const year = Number(row.DIM_YEAR_CODE);
      if (!countryCodes.has(country) || !YEARS.includes(year) || !isSingleCause(row.FLAG_SINGLE_CAUSE)) continue;

      const population = numberOrNaN(row.ATTR_POPULATION_NUMERIC);
      if (Number.isFinite(population) && population > 0) {
        populationByCountryYear.set(country + ':' + year, population);
      }

      const cause = String(row.DIM_GHECAUSE_TITLE || '');
      const deaths = numberOrNaN(row.VAL_DTHS_COUNT_NUMERIC);
      if (!cause || !Number.isFinite(deaths) || deaths < 0) continue;

      for (const [groupKey, group] of Object.entries(GROUPS)) {
        if (!group.terms.some(term => term.test(cause))) continue;
        const key = groupKey + ':' + year;
        deathsByGroupYear.set(key, (deathsByGroupYear.get(key) || 0) + deaths);
      }
    }

    const worldPopulation = new Map(YEARS.map(year => [year, 0]));
    for (const [key, population] of populationByCountryYear) {
      const year = Number(key.slice(key.lastIndexOf(':') + 1));
      worldPopulation.set(year, (worldPopulation.get(year) || 0) + population);
    }

    const output = {};
    for (const groupKey of Object.keys(GROUPS)) {
      output[groupKey] = YEARS.map(year => {
        const key = groupKey + ':' + year;
        if (!deathsByGroupYear.has(key)) return null;
        const deaths = deathsByGroupYear.get(key);
        const population = worldPopulation.get(year) || 0;
        return {
          deaths,
          rate: population > 0 ? deaths / population * 100000 : NaN,
          population
        };
      });
    }

    if (!Object.values(output).some(series => series.some(point => point && Number.isFinite(point.deaths)))) {
      throw new Error('No world single-cause mortality records matched the selected groups');
    }
    return output;
  }

  function drawChart(container, group, measure) {
    const values = dataset[group];
    const key = measure === 'deaths' ? 'deaths' : 'rate';
    const available = values.map((value, index) =>
      value && Number.isFinite(value[key])
        ? { year: YEARS[index], value: value[key], index } : null
    ).filter(Boolean);

    if (!available.length) {
      container.innerHTML = '';
      const empty = document.createElement('p');
      empty.className = 'mortality-no-data';
      empty.textContent = words.noData;
      container.appendChild(empty);
      return;
    }

    const max = Math.max(...available.map(point => point.value)) * 1.18 || 1;
    const width = 760, height = 300, left = 86, right = 22, top = 24, bottom = 48;
    const x = index => left + index * (width - left - right) / (YEARS.length - 1);
    const y = value => height - bottom - value / max * (height - top - bottom);

    const grid = Array.from({ length: 5 }, (_, index) => {
      const value = max * index / 4;
      const yy = y(value);
      return '<line x1="' + left + '" y1="' + yy + '" x2="' + (width - right) +
        '" y2="' + yy + '" stroke="currentColor" opacity=".14"/>' +
        '<text x="' + (left - 10) + '" y="' + (yy + 4) +
        '" text-anchor="end" fill="currentColor" opacity=".75" font-size="11">' +
        format(value, measure === 'deaths' ? 0 : 2) + '</text>';
    }).join('');

    const path = available.map((point, index) =>
      (index ? 'L' : 'M') + x(point.index) + ' ' + y(point.value)
    ).join(' ');
    const dots = available.map(point =>
      '<circle cx="' + x(point.index) + '" cy="' + y(point.value) +
      '" r="4.5" fill="#0f9d78"><title>' + words.world + ' · ' + point.year +
      ': ' + format(point.value, measure === 'deaths' ? 0 : 2) + '</title></circle>'
    ).join('');
    const yearLabels = YEARS.map((year, index) =>
      '<text x="' + x(index) + '" y="' + (height - 17) +
      '" text-anchor="middle" fill="currentColor" font-size="12">' + year + '</text>'
    ).join('');

    container.innerHTML =
      '<div class="mortality-legend"><span><i style="background:#0f9d78"></i>' +
      words.world + '</span></div>' +
      '<div class="mortality-svg-wrap"><svg viewBox="0 0 ' + width + ' ' + height +
      '" role="img" aria-label="' + GROUPS[group][lang] + ' — ' +
      (measure === 'deaths' ? words.count : words.rate) + '">' +
      '<g>' + grid + yearLabels +
      '<path d="' + path + '" fill="none" stroke="#0f9d78" stroke-width="3" ' +
      'stroke-linecap="round" stroke-linejoin="round" class="mortality-line"/>' +
      dots + '</g></svg></div><p class="mortality-unit">' +
      (measure === 'deaths' ? words.unitCount : words.unitRate) + '</p>';
  }

  function render() {
    if (!dataset) return;
    drawChart(countChart, select.value, 'deaths');
    drawChart(rateChart, select.value, 'rate');
  }

  async function load() {
    if (loading) return;
    loading = true;
    setStatus(words.loading);
    countChart.innerHTML = '<p class="mortality-chart-placeholder" role="status">…</p>';
    rateChart.innerHTML = '<p class="mortality-chart-placeholder" role="status">…</p>';
    try {
      dataset = await fetchWorldDataset();
      render();
      setStatus('');
      root.querySelector('[data-notes]').hidden = false;
    } catch (error) {
      console.error('[NeuroGuide WHO world mortality]', error);
      dataset = null;
      [countChart, rateChart].forEach(container => {
        container.innerHTML = '';
        const message = document.createElement('p');
        message.className = 'mortality-no-data mortality-load-error';
        message.textContent = words.error;
        container.appendChild(message);
      });
      setStatus(words.error, true);
    } finally {
      loading = false;
    }
  }

  root.querySelector('[data-note-text]').textContent = words.note;
  root.querySelector('[data-source-text]').textContent = words.source;
  root.querySelector('[data-caution-text]').textContent = words.caution;
  root.querySelector('[data-count-title]').textContent = words.count;
  root.querySelector('[data-rate-title]').textContent = words.rate;
  Object.entries(GROUPS).forEach(([key, group]) => {
    const option = select.querySelector('option[value="' + key + '"]');
    if (option) option.textContent = group[lang];
  });

  select.addEventListener('change', render);
  load();
})();