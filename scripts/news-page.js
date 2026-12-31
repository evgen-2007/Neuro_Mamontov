/* Каталог новин: редакційні огляди українською та актуальні записи Europe PMC */
(() => {
    "use strict";

    const list = document.getElementById("newsList");
    const status = document.getElementById("newsPageStatus");
    const search = document.getElementById("newsSearch");
    if (!list) return;

    const staticNews = [
        {
            id: "alzheimers-blood-test",
            date: "28 грудня 2026",
            category: "Хвороба Альцгеймера",
            title: "Аналіз крові на амілоїдну патологію: нові дані щодо діагностичної точності",
            summary: "Дослідження оцінює тест PrecivityAD2 для виявлення амілоїдної патології у людей із когнітивними симптомами. У поєднанні з клінічною оцінкою такий тест може допомогти точніше визначати, кому потрібні подальші обстеження.",
            body: [
                "PrecivityAD2 — аналіз крові, який оцінює біомаркери, пов’язані з амілоїдною патологією. У дослідженні перевіряли, наскільки добре тест допомагає визначити наявність амілоїдних змін у людей, які вже мають когнітивні скарги.",
                "Клінічне значення таких тестів полягає у можливості доповнити неврологічне обстеження та допомогти обрати наступний діагностичний крок. Результат аналізу не слід трактувати ізольовано: його оцінюють разом із симптомами, анамнезом та іншими дослідженнями.",
                "Важливе обмеження: йдеться про допоміжний інструмент для симптомних пацієнтів, а не про універсальний скринінг людей без скарг."
            ],
            source: "JAMA Neurology — оригінальне клінічне дослідження",
            sourceUrl: "https://doi.org/10.1001/jamaneurol.2026.4884"
        },
        {
            id: "downbeat-nystagmus",
            date: "28 грудня 2026",
            category: "Нейроофтальмологія",
            title: "Уточнено визначення та феноменологічну класифікацію даун-біт ністагму",
            summary: "Консенсусна публікація пропонує точніше описувати підтипи downbeat nystagmus. Уніфікована термінологія важлива для клінічного обстеження, порівняння результатів і подальших досліджень.",
            body: [
                "Даун-біт ністагм — це форма ністагму, за якої переважає повільний рух очей догори з коригувальним швидким рухом донизу. Такий феномен може супроводжувати ураження структур мозочка та його зв’язків, а також мати інші причини.",
                "Уточнення феноменологічного опису допомагає фахівцям послідовніше документувати напрямок, характер і умови появи ністагму. Це полегшує комунікацію між неврологами та нейроофтальмологами й робить клінічні дослідження більш зіставними.",
                "Класифікація не замінює пошуку причини: клінічне значення знахідки визначають з урахуванням супутніх симптомів, огляду та додаткових обстежень."
            ],
            source: "JAMA Neurology — консенсусна публікація",
            sourceUrl: "https://doi.org/10.1001/jamaneurol.2026.4932"
        },
        {
            id: "glp1-myopathy",
            date: "28 грудня 2026",
            category: "Нервово-м’язові захворювання",
            title: "Описано випадки міопатії після застосування агоністів рецептора GLP‑1",
            summary: "Дослідницький лист описує клінічні випадки міопатії після експозиції до препаратів GLP‑1. Це привід уважніше вивчати можливі м’язові симптоми, але не доказ того, що препарати спричиняють міопатію.",
            body: [
                "У публікації розглянуто клінічні прояви міопатії, які спостерігали після застосування агоністів рецептора GLP‑1. Такі повідомлення важливі для фармаконагляду, оскільки допомагають формувати гіпотези та визначати питання для подальших досліджень.",
                "Якщо під час лікування з’являються незрозуміла м’язова слабкість, біль або інші нові симптоми, їх потрібно оцінювати клінічно та розглядати різні можливі причини.",
                "Опис випадків не встановлює причинно-наслідкового зв’язку. Для оцінки ризику потрібні контрольовані дослідження з відповідним дизайном."
            ],
            source: "JAMA Neurology — дослідницький лист",
            sourceUrl: "https://doi.org/10.1001/jamaneurol.2026.4996"
        },
        {
            id: "aqp4-nmosd",
            date: "21 грудня 2026",
            category: "Нейроімунологія",
            title: "Зникнення AQP4-IgG та ризик рецидиву при розладі спектра оптичного нейромієліту",
            summary: "Когортне дослідження оцінює, чи пов’язана серореверсія антитіл до аквапорину‑4 зі зміною ризику рецидиву NMOSD. Результати мають значення для інтерпретації лабораторного моніторингу.",
            body: [
                "Розлад спектра оптичного нейромієліту (NMOSD) — запальне захворювання центральної нервової системи, яке часто асоціюється з антитілами до аквапорину‑4 (AQP4-IgG). Ці антитіла є важливим біомаркером у діагностиці та веденні частини пацієнтів.",
                "Серореверсією називають ситуацію, коли раніше позитивний тест на антитіла згодом стає негативним. Дослідження вивчає, як така зміна пов’язана з подальшим перебігом хвороби та ризиком рецидиву.",
                "Навіть якщо антитіла більше не визначаються, рішення щодо лікування та оцінки ризику не можна ухвалювати лише за одним лабораторним показником. Потрібно враховувати клінічну історію та рекомендації профільного фахівця."
            ],
            source: "JAMA Neurology — когортне дослідження",
            sourceUrl: "https://doi.org/10.1001/jamaneurol.2026.4835"
        },
        {
            id: "migraine-sphenopalatine",
            date: "9 грудня 2026",
            category: "Головний біль і мігрень",
            title: "Досліджують ін’єкції онаботулотоксину A з прицілом на крилопіднебінний вузол при хронічній мігрені",
            summary: "Рандомізоване клінічне дослідження оцінює ефективність і безпеку двобічних ін’єкцій онаботулотоксину A, спрямованих на крилопіднебінний вузол, у людей із хронічною мігренню.",
            body: [
                "Крилопіднебінний вузол бере участь у парасимпатичній іннервації структур голови. Його роль у механізмах головного болю стала підставою для вивчення локальних втручань як потенційного додаткового підходу при хронічній мігрені.",
                "У рандомізованому дослідженні оцінюють двобічні ін’єкції онаботулотоксину A та їхній вплив на кількість днів із помірним або сильним головним болем, а також профіль безпеки.",
                "Це досліджуваний метод. Його не слід сприймати як доведену заміну стандартним підходам до профілактики мігрені."
            ],
            source: "JAMA Neurology — рандомізоване клінічне дослідження",
            sourceUrl: "https://doi.org/10.1001/jamaneurol.2026.4622"
        },
        {
            id: "pacap-bocunebart",
            date: "Грудень 2026",
            category: "Головний біль і мігрень",
            title: "Анти-PACAP антитіло бокунебарт переходить до III фази досліджень при хронічній мігрені",
            summary: "Програма ESTABLISH вивчає бокунебарт (Lu AG09222) — моноклональне антитіло проти PACAP, іншої мішені, ніж CGRP, у профілактиці мігрені.",
            body: [
                "PACAP — нейропептид, який бере участь у сигнальних механізмах, пов’язаних із головним болем. Блокування цього шляху розглядають як окремий напрям досліджень, відмінний від терапій, спрямованих на CGRP.",
                "Бокунебарт (Lu AG09222) досліджують у клінічній програмі ESTABLISH, зокрема у людей із хронічною мігренню, для яких попередні профілактичні підходи були недостатньо ефективними.",
                "Перехід до III фази означає подальшу перевірку ефективності та безпеки у масштабніших дослідженнях. Це ще не підтвердження реєстрації чи стандарту лікування."
            ],
            source: "Lundbeck — повідомлення про старт програми ESTABLISH, 3 грудня 2026 року",
            sourceUrl: "https://news.cision.com/h--lundbeck-a-s/r/lundbeck-advances-pacap-targeting-bocunebart-into-phase-3-with-establish-trials-in-chronic-migraine,c4431718"
        },
        {
            id: "oceanic-stroke",
            date: "15 квітня 2026",
            category: "Цереброваскулярні захворювання",
            title: "Асундексіан знизив ризик повторного ішемічного інсульту в дослідженні OCEANIC-STROKE",
            summary: "У фазі III OCEANIC-STROKE асундексіан у поєднанні з антитромбоцитарною терапією зменшив ризик повторного ішемічного інсульту порівняно з плацебо; частота великих кровотеч істотно не відрізнялася.",
            body: [
                "Фактор XIa є компонентом каскаду згортання крові. Його інгібування досліджують як спосіб зменшити тромботичний ризик, потенційно впливаючи на ризик кровотеч інакше, ніж традиційні антикоагулянтні стратегії.",
                "OCEANIC-STROKE — клінічна програма, присвячена оцінці асундексіану у вторинній профілактиці ішемічного інсульту. Результати таких випробувань необхідно інтерпретувати за повними даними протоколу, кінцевими точками та опублікованими результатами.",
                "Цей матеріал є коротким оглядом теми, а не рекомендацією щодо призначення препарату."
            ],
            source: "The New England Journal of Medicine — оригінальна публікація OCEANIC-STROKE",
            sourceUrl: "https://doi.org/10.1056/NEJMoa2513880"
        },
        {
            id: "multiple-sclerosis-btk",
            date: "21 жовтня 2026",
            category: "Розсіяний склероз",
            title: "Фенебрутиніб: нові результати III фази досліджень при рецидивуючому та первинно-прогресуючому РС",
            summary: "Roche повідомила про результати програм FENhance та FENtrepid: дослідження оцінювали вплив фенебрутинібу на рецидиви, хронічне запалення та прогресування інвалідизації при різних формах розсіяного склерозу.",
            body: [
                "Фенебрутиніб — пероральний інгібітор тирозинкінази Брутона (BTK), який досліджують як при рецидивуючому, так і при первинно-прогресуючому розсіяному склерозі. BTK бере участь у сигнальних процесах B-клітин та клітин мієлоїдного ряду.",
                "У жовтні 2026 року Roche представила нові дані III фази щодо хронічно активних уражень і контролю активності захворювання. Такі результати розширюють доказову базу, але не означають автоматичної реєстрації препарату.",
                "Остаточне місце терапії визначатиметься повними публікаціями, оцінкою регуляторних органів і клінічними рекомендаціями."
            ],
            source: "Roche — офіційне повідомлення про результати MSToronto2026, 21 жовтня 2026 року",
            sourceUrl: "https://www.roche.com/investors/updates/inv-update-2026-10-21"
        },
        {
            id: "parkinsons-infuson",
            date: "17 грудня 2026",
            category: "Хвороба Паркінсона",
            title: "П’ятирічні дані InfusON: ефект безперервної підшкірної інфузії апоморфіну зберігався",
            summary: "Фінальні дані відкритого продовження InfusON свідчать, що зменшення часу «OFF» і покращення часу «ON» зберігалися під час тривалого спостереження; нових сигналів безпеки не виявлено.",
            body: [
                "При хворобі Паркінсона у частини пацієнтів з часом виникають моторні флуктуації — чергування періодів кращої рухливості та періодів повернення симптомів. Один із напрямів лікування — більш безперервна доставка дофамінергічної терапії.",
                "У фінальному аналізі відкритого продовження дослідження InfusON оцінювали тривале застосування безперервної підшкірної інфузії апоморфіну в людей із хворобою Паркінсона та моторними флуктуаціями.",
                "За повідомленням про результати, зменшення часу «OFF» і збільшення часу «ON» зберігалися до п’яти років спостереження. Через відкритий дизайн і обмежену кількість учасників, які завершили найдовший період, ці дані слід інтерпретувати обережно.",
                "Результати довгострокового спостереження доповнюють, але не замінюють дані рандомізованих контрольованих досліджень."
            ],
            source: "Movement Disorders — тези фінальних даних багато-річного продовження InfusON",
            sourceUrl: "https://doi.org/10.1002/mds.70479"
        }
    ];

    function safeText(value) {
        return String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    }

    function makeCard(item) {
        const card = document.createElement("article");
        card.className = "news-card";
        card.id = item.id;
        card.dataset.search = [item.category, item.title, item.summary, item.source].join(" ").toLowerCase();

        const meta = document.createElement("span");
        meta.className = "news-card-meta";
        meta.textContent = [item.category, item.date, item.journal].filter(Boolean).join(" • ");

        const title = document.createElement("h2");
        title.textContent = item.title;

        const summary = document.createElement("p");
        summary.className = "news-card-summary";
        summary.textContent = item.summary;

        const details = document.createElement("details");
        const summaryLabel = document.createElement("summary");
        summaryLabel.textContent = "Читати новину";
        const body = document.createElement("div");
        body.className = "news-card-body";
        (item.body || [item.abstractText || "Для цієї публікації доступна бібліографічна картка та анотація у першоджерелі."]).forEach(paragraph => {
            const p = document.createElement("p");
            p.textContent = paragraph;
            body.appendChild(p);
        });
        details.append(summaryLabel, body);

        const source = document.createElement("div");
        source.className = "news-source";
        source.append(document.createTextNode("Джерело: "));
        const sourceLink = document.createElement("a");
        sourceLink.href = item.sourceUrl;
        sourceLink.target = "_blank";
        sourceLink.rel = "noopener noreferrer";
        sourceLink.textContent = item.source || "Відкрити першоджерело";
        source.appendChild(sourceLink);

        card.append(meta, title, summary, details, source);
        return card;
    }

    function render(items) {
        list.replaceChildren();
        if (!items.length) {
            const empty = document.createElement("p");
            empty.className = "news-empty";
            empty.textContent = "За вашим запитом новин не знайдено.";
            list.appendChild(empty);
            return;
        }
        const fragment = document.createDocumentFragment();
        items.forEach(item => fragment.appendChild(makeCard(item)));
        list.appendChild(fragment);
        const targetId = decodeURIComponent(location.hash.slice(1));
        if (targetId) {
            const target = document.getElementById(targetId);
            if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    let allNews = staticNews.slice();

    function applySearch() {
        const term = safeText(search?.value).toLowerCase();
        const filtered = allNews.filter(item =>
            [item.category, item.title, item.summary, item.source, item.abstractText]
                .join(" ").toLowerCase().includes(term)
        );
        render(filtered);
        if (status) status.textContent = `Показано новин: ${filtered.length} із ${allNews.length}`;
    }

    async function loadLiveNews() {
        const today = new Date();
        const from = new Date(today);
        from.setDate(from.getDate() - 120);
        const toISO = date => date.toISOString().slice(0, 10);
        const terms = [
            "neurology", "neurological", "stroke", "migraine", "epilepsy",
            "Parkinson", "Alzheimer", "multiple sclerosis", "neuromuscular",
            "dementia", "neuroimmunology"
        ];
        const topicQuery = terms.map(term => `TITLE_ABS:"${term}"`).join(" OR ");
        const query = `SRC:MED AND (${topicQuery}) AND FIRST_PDATE:[${toISO(from)} TO ${toISO(today)}]`;
        const url = "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query="
            + encodeURIComponent(query) + "&format=json&pageSize=100&resultType=core";

        try {
            const response = await fetch(url, { headers: { "Accept": "application/json" } });
            if (!response.ok) throw new Error("Europe PMC request failed");
            const data = await response.json();
            const live = (data?.resultList?.result || [])
                .filter(item => item.title && (item.doi || item.pmid))
                .sort((a, b) => (b.firstPublicationDate || "").localeCompare(a.firstPublicationDate || ""))
                .slice(0, 30)
                .map(item => {
                    const key = item.doi
                        ? item.doi.replace(/^https?:\/\/doi.org\//i, "")
                        : item.pmid;
                    const sourceUrl = item.doi
                        ? `https://doi.org/${key}`
                        : `https://europepmc.org/article/MED/${encodeURIComponent(item.pmid)}`;
                    return {
                        id: `live-${String(key).replace(/[^a-zA-Z0-9_-]/g, "-")}`,
                        date: item.firstPublicationDate || "Дата не вказана",
                        category: "Нова наукова публікація",
                        title: item.title,
                        summary: safeText(item.abstractText).slice(0, 500)
                            || "Нова публікація з неврологічної тематики. Відкрийте розгорнуту анотацію нижче або перейдіть до першоджерела.",
                        abstractText: safeText(item.abstractText),
                        body: [safeText(item.abstractText) || "Анотація відсутня у відкритому записі Europe PMC."],
                        source: item.journalTitle ? `${item.journalTitle} • Europe PMC` : "Europe PMC — бібліографічний запис",
                        sourceUrl,
                        journal: item.journalTitle || ""
                    };
                });
            const knownIds = new Set(allNews.map(item => item.id));
            const knownSources = new Set(allNews.map(item => (item.sourceUrl || "").toLowerCase()).filter(Boolean));
            const newItems = live.filter(item => !knownIds.has(item.id) && !knownSources.has((item.sourceUrl || "").toLowerCase()));
            allNews = [...newItems, ...allNews];
            applySearch();
            if (status) status.textContent = `Показано новин: ${allNews.length} • автоматичне оновлення з Europe PMC`;
        } catch (error) {
            if (status) status.textContent = `Показано ${allNews.length} новин • автоматичне джерело тимчасово недоступне`;
        }
    }

    search?.addEventListener("input", applySearch);
    render(allNews);
    if (status) status.textContent = `Показано новин: ${allNews.length} • перевіряємо нові публікації…`;
    loadLiveNews();
    window.setInterval(loadLiveNews, 6 * 60 * 60 * 1000);
})();
