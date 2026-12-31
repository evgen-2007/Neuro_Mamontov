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

    const locale = location.pathname.split("/").includes("pl") ? "pl" : location.pathname.split("/").includes("en") ? "en" : "uk";
    if (locale !== "uk") {
        const translations = {"en":{"alzheimers-blood-test":["Alzheimer disease","28 December 2026","Blood test for amyloid pathology: new data on diagnostic accuracy","The study evaluates the PrecivityAD2 test for detecting amyloid pathology in people with cognitive symptoms. Combined with clinical assessment, it may help determine who needs further testing.","PrecivityAD2 is a blood test that measures biomarkers associated with amyloid pathology. The study assessed how well it identifies amyloid changes in people who already have cognitive complaints.","These tests may complement neurological assessment and help guide the next diagnostic step. Results should not be interpreted in isolation, but alongside symptoms, history and other investigations.","Important limitation: this is an adjunctive tool for symptomatic patients, not a universal screening test for people without symptoms.","JAMA Neurology — original clinical study"],"downbeat-nystagmus":["Neuro-ophthalmology","28 December 2026","Definition and phenomenological classification of downbeat nystagmus refined","A consensus publication proposes a more precise description of downbeat nystagmus subtypes. Unified terminology supports clinical examination, comparison of results and further research.","Downbeat nystagmus is a form of nystagmus in which a slow upward eye movement is followed by a corrective fast downward movement. It may accompany lesions of cerebellar structures and their connections, but can have other causes.","A more precise phenomenological description helps clinicians document the direction, characteristics and circumstances of nystagmus consistently. This improves communication between neurologists and neuro-ophthalmologists and makes studies more comparable.","Classification does not replace investigation of the cause. Clinical significance must be assessed in the context of associated symptoms, examination and additional tests.","JAMA Neurology — consensus publication"],"glp1-myopathy":["Neuromuscular disorders","28 December 2026","Cases of myopathy following GLP-1 receptor agonist use reported","A research letter describes clinical cases of myopathy after exposure to GLP-1 medicines. This warrants further study of possible muscle symptoms, but does not prove that the medicines cause myopathy.","The publication reviews clinical manifestations of myopathy observed after use of GLP-1 receptor agonists. Such reports are relevant to pharmacovigilance because they help generate hypotheses and identify questions for further research.","If unexplained muscle weakness, pain or other new symptoms occur during treatment, they should be clinically assessed and alternative causes considered.","Case reports do not establish causality. Controlled studies with an appropriate design are needed to assess risk.","JAMA Neurology — research letter"],"aqp4-nmosd":["Neuroimmunology","21 December 2026","AQP4-IgG seroreversion and relapse risk in NMOSD","A cohort study assesses whether seroreversion of aquaporin-4 antibodies is associated with a change in relapse risk in neuromyelitis optica spectrum disorder. The findings are relevant to interpretation of laboratory monitoring.","Neuromyelitis optica spectrum disorder (NMOSD) is an inflammatory disease of the central nervous system often associated with aquaporin-4 antibodies (AQP4-IgG). These antibodies are an important biomarker in diagnosis and management for some patients.","Seroreversion means that a previously positive antibody test later becomes negative. The study examines how this change relates to subsequent disease course and relapse risk.","Even when antibodies are no longer detected, treatment and risk decisions should not rely on a single laboratory result. Clinical history and specialist guidance remain important.","JAMA Neurology — cohort study"],"migraine-sphenopalatine":["Headache and migraine","9 December 2026","Onabotulinumtoxin A injections targeting the sphenopalatine ganglion in chronic migraine","A randomised clinical trial evaluates the efficacy and safety of bilateral onabotulinumtoxin A injections targeting the sphenopalatine ganglion in people with chronic migraine.","The sphenopalatine ganglion contributes to parasympathetic innervation of structures in the head. Its role in headache mechanisms has prompted study of local interventions as a potential adjunctive approach for chronic migraine.","The randomised study assesses bilateral onabotulinumtoxin A injections, their effect on days with moderate or severe headache, and their safety profile.","This is an investigational method and should not be considered a proven replacement for standard migraine prevention.","JAMA Neurology — randomised clinical trial"],"pacap-bocunebart":["Headache and migraine","December 2026","Anti-PACAP antibody bocunebart advances to phase III trials for chronic migraine","The ESTABLISH programme is studying bocunebart (Lu AG09222), a monoclonal antibody against PACAP, a target distinct from CGRP, for migraine prevention.","PACAP is a neuropeptide involved in signalling pathways associated with headache. Blocking this pathway is being investigated as an approach distinct from therapies targeting CGRP.","Bocunebart (Lu AG09222) is being studied in the ESTABLISH clinical programme, including in people with chronic migraine who have not responded adequately to previous preventive approaches.","Advancement to phase III means that efficacy and safety will be assessed in larger studies. It does not yet confirm approval or establish a treatment standard.","Lundbeck — announcement of the ESTABLISH programme, 3 December 2026"],"oceanic-stroke":["Cerebrovascular diseases","15 April 2026","Asundexian reduced recurrent ischaemic stroke risk in OCEANIC-STROKE","In the phase III OCEANIC-STROKE study, asundexian combined with antiplatelet therapy reduced recurrent ischaemic stroke risk compared with placebo; the rate of major bleeding did not differ substantially.","Factor XIa is part of the blood coagulation cascade. Its inhibition is being studied as a way to reduce thrombotic risk, potentially affecting bleeding risk differently from traditional anticoagulant strategies.","OCEANIC-STROKE evaluated asundexian for secondary prevention of ischaemic stroke. Trial findings should be interpreted using the full protocol, endpoints and published results.","This is a brief overview, not a recommendation to prescribe the medicine.","The New England Journal of Medicine — original OCEANIC-STROKE publication"],"multiple-sclerosis-btk":["Multiple sclerosis","21 October 2026","Fenebrutinib: new phase III results in relapsing and primary progressive MS","Roche reported results from the FENhance and FENtrepid programmes, which assessed fenebrutinib’s effects on relapses, chronic inflammation and disability progression in different forms of multiple sclerosis.","Fenebrutinib is an oral Bruton tyrosine kinase (BTK) inhibitor being investigated in both relapsing and primary progressive multiple sclerosis. BTK participates in signalling in B cells and myeloid cells.","In October 2026, Roche presented new phase III data on chronic active lesions and disease activity control. These results expand the evidence base but do not automatically mean the medicine has been approved.","The eventual place of this therapy will depend on full publications, regulatory assessment and clinical guidelines.","Roche — official report on MSToronto2026 results, 21 October 2026"],"parkinsons-infuson":["Parkinson disease","17 December 2026","Five-year InfusON data: benefits of continuous subcutaneous apomorphine infusion were maintained","Final data from the open-label InfusON extension suggest that reduced OFF time and improved ON time were maintained during long-term follow-up, with no new safety signals identified.","Some people with Parkinson disease develop motor fluctuations over time, alternating between periods of better mobility and periods when symptoms return. One treatment strategy is more continuous delivery of dopaminergic therapy.","The final analysis of the open-label InfusON extension assessed long-term continuous subcutaneous apomorphine infusion in people with Parkinson disease and motor fluctuations.","According to the reported results, reduced OFF time and increased ON time were maintained for up to five years. Because the study was open-label and relatively few participants completed the longest follow-up, the findings should be interpreted cautiously.","Long-term follow-up adds to, but does not replace, evidence from randomised controlled trials.","Movement Disorders — abstract of final long-term InfusON extension data"]},"pl":{"alzheimers-blood-test":["Choroba Alzheimera","28 grudnia 2026","Badanie krwi w kierunku patologii amyloidowej: nowe dane o dokładności diagnostycznej","Badanie ocenia test PrecivityAD2 wykrywający patologię amyloidową u osób z objawami zaburzeń poznawczych. W połączeniu z oceną kliniczną może pomóc ustalić, kto wymaga dalszej diagnostyki.","PrecivityAD2 to badanie krwi mierzące biomarkery związane z patologią amyloidową. W badaniu oceniano, jak dobrze test wykrywa zmiany amyloidowe u osób, które już zgłaszają problemy poznawcze.","Testy te mogą uzupełniać badanie neurologiczne i pomagać w wyborze kolejnego kroku diagnostycznego. Wyniku nie należy interpretować w oderwaniu od objawów, wywiadu i innych badań.","Ważne ograniczenie: jest to narzędzie pomocnicze dla pacjentów z objawami, a nie powszechne badanie przesiewowe osób bez dolegliwości.","JAMA Neurology — oryginalne badanie kliniczne"],"downbeat-nystagmus":["Neurookulistyka","28 grudnia 2026","Doprecyzowano definicję i klasyfikację fenomenologiczną oczopląsu z szybką fazą w dół","Publikacja konsensusowa proponuje dokładniejszy opis podtypów oczopląsu z szybką fazą w dół. Ujednolicona terminologia ułatwia badanie kliniczne, porównywanie wyników i dalsze badania.","Oczopląs z szybką fazą w dół to postać oczopląsu, w której powolny ruch oczu ku górze jest korygowany szybkim ruchem w dół. Może towarzyszyć uszkodzeniom struktur móżdżku i ich połączeń, ale może mieć też inne przyczyny.","Dokładniejszy opis fenomenologiczny pomaga klinicystom konsekwentnie dokumentować kierunek, cechy i okoliczności występowania oczopląsu. Ułatwia to komunikację między neurologami i neurookulistami oraz porównywanie badań.","Klasyfikacja nie zastępuje poszukiwania przyczyny. Znaczenie kliniczne należy oceniać z uwzględnieniem objawów towarzyszących, badania i dodatkowych testów.","JAMA Neurology — publikacja konsensusowa"],"glp1-myopathy":["Choroby nerwowo-mięśniowe","28 grudnia 2026","Opisano przypadki miopatii po zastosowaniu agonistów receptora GLP-1","List badawczy opisuje przypadki miopatii po ekspozycji na leki GLP-1. Wskazuje to na potrzebę dalszych badań możliwych objawów mięśniowych, ale nie dowodzi, że leki powodują miopatię.","Publikacja omawia objawy miopatii obserwowane po zastosowaniu agonistów receptora GLP-1. Takie doniesienia są ważne dla nadzoru nad bezpieczeństwem farmakoterapii, ponieważ pomagają formułować hipotezy i pytania do dalszych badań.","Jeśli podczas leczenia pojawi się niewyjaśnione osłabienie mięśni, ból lub inne nowe objawy, należy ocenić je klinicznie i rozważyć różne możliwe przyczyny.","Opisy przypadków nie dowodzą związku przyczynowo-skutkowego. Do oceny ryzyka potrzebne są odpowiednio zaprojektowane badania kontrolowane.","JAMA Neurology — list badawczy"],"aqp4-nmosd":["Neuroimmunologia","21 grudnia 2026","Serorewersja AQP4-IgG a ryzyko nawrotu w NMOSD","Badanie kohortowe ocenia, czy serorewersja przeciwciał przeciw akwaporynie 4 wiąże się ze zmianą ryzyka nawrotu w chorobie ze spektrum zapalenia nerwów wzrokowych i rdzenia. Wyniki mają znaczenie dla interpretacji monitorowania laboratoryjnego.","Choroba ze spektrum zapalenia nerwów wzrokowych i rdzenia (NMOSD) to zapalna choroba ośrodkowego układu nerwowego często związana z przeciwciałami przeciw akwaporynie 4 (AQP4-IgG). Przeciwciała te są ważnym biomarkerem diagnostycznym i terapeutycznym u części pacjentów.","Serorewersja oznacza sytuację, w której wcześniej dodatni wynik badania przeciwciał staje się później ujemny. Badanie analizuje związek tej zmiany z dalszym przebiegiem choroby i ryzykiem nawrotu.","Nawet jeśli przeciwciała przestają być wykrywane, decyzji dotyczących leczenia i ryzyka nie należy opierać na jednym wyniku laboratoryjnym. Ważne są wywiad kliniczny i zalecenia specjalisty.","JAMA Neurology — badanie kohortowe"],"migraine-sphenopalatine":["Bóle głowy i migrena","9 grudnia 2026","Iniekcje onabotulinotoksyny A ukierunkowane na zwój skrzydłowo-podniebienny w migrenie przewlekłej","Randomizowane badanie kliniczne ocenia skuteczność i bezpieczeństwo obustronnych iniekcji onabotulinotoksyny A ukierunkowanych na zwój skrzydłowo-podniebienny u osób z migreną przewlekłą.","Zwój skrzydłowo-podniebienny uczestniczy w unerwieniu przywspółczulnym struktur głowy. Jego rola w mechanizmach bólu głowy stała się podstawą badań nad miejscowymi interwencjami jako potencjalną metodą uzupełniającą w migrenie przewlekłej.","W badaniu randomizowanym ocenia się obustronne iniekcje onabotulinotoksyny A, ich wpływ na liczbę dni z umiarkowanym lub silnym bólem głowy oraz profil bezpieczeństwa.","Jest to metoda badana. Nie należy traktować jej jako udowodnionego zamiennika standardowej profilaktyki migreny.","JAMA Neurology — randomizowane badanie kliniczne"],"pacap-bocunebart":["Bóle głowy i migrena","Grudzień 2026","Przeciwciało anty-PACAP bocunebart przechodzi do badań III fazy w migrenie przewlekłej","Program ESTABLISH bada bocunebart (Lu AG09222), przeciwciało monoklonalne przeciw PACAP, czyli innemu celowi niż CGRP, w profilaktyce migreny.","PACAP to neuropeptyd uczestniczący w szlakach sygnałowych związanych z bólem głowy. Blokowanie tego szlaku jest badane jako odrębne podejście od terapii ukierunkowanych na CGRP.","Bocunebart (Lu AG09222) jest badany w programie klinicznym ESTABLISH, również u osób z migreną przewlekłą, u których wcześniejsze metody profilaktyki nie były wystarczająco skuteczne.","Przejście do III fazy oznacza dalszą ocenę skuteczności i bezpieczeństwa w większych badaniach. Nie potwierdza jeszcze rejestracji ani ustanowienia standardu leczenia.","Lundbeck — komunikat o rozpoczęciu programu ESTABLISH, 3 grudnia 2026 r."],"oceanic-stroke":["Choroby naczyniowo-mózgowe","15 kwietnia 2026","Asundeksian zmniejszył ryzyko ponownego udaru niedokrwiennego w badaniu OCEANIC-STROKE","W badaniu III fazy OCEANIC-STROKE asundeksian w połączeniu z leczeniem przeciwpłytkowym zmniejszył ryzyko ponownego udaru niedokrwiennego w porównaniu z placebo; częstość dużych krwawień nie różniła się istotnie.","Czynnik XIa jest elementem kaskady krzepnięcia krwi. Jego hamowanie bada się jako sposób ograniczenia ryzyka zakrzepowego, potencjalnie wpływający na ryzyko krwawienia inaczej niż tradycyjne strategie przeciwzakrzepowe.","OCEANIC-STROKE oceniało asundeksian w prewencji wtórnej udaru niedokrwiennego. Wyniki badań należy interpretować na podstawie pełnego protokołu, punktów końcowych i opublikowanych danych.","Ten materiał jest krótkim omówieniem tematu, a nie zaleceniem stosowania leku.","The New England Journal of Medicine — oryginalna publikacja OCEANIC-STROKE"],"multiple-sclerosis-btk":["Stwardnienie rozsiane","21 października 2026","Fenebrutinib: nowe wyniki badań III fazy w rzutowym i pierwotnie postępującym SM","Roche poinformowała o wynikach programów FENhance i FENtrepid, w których oceniano wpływ fenebrutinibu na rzuty, przewlekły stan zapalny i postęp niepełnosprawności w różnych postaciach stwardnienia rozsianego.","Fenebrutinib to doustny inhibitor kinazy tyrozynowej Brutona (BTK), badany zarówno w rzutowym, jak i pierwotnie postępującym stwardnieniu rozsianym. BTK uczestniczy w przekazywaniu sygnałów w limfocytach B i komórkach mieloidalnych.","W październiku 2026 r. Roche przedstawiła nowe dane III fazy dotyczące przewlekle aktywnych zmian i kontroli aktywności choroby. Wyniki poszerzają bazę dowodową, ale nie oznaczają automatycznej rejestracji leku.","Ostateczne miejsce tej terapii zależeć będzie od pełnych publikacji, oceny organów regulacyjnych i wytycznych klinicznych.","Roche — oficjalny komunikat o wynikach MSToronto2026, 21 października 2026 r."],"parkinsons-infuson":["Choroba Parkinsona","17 grudnia 2026","Dane z pięciu lat InfusON: utrzymywały się korzyści ciągłego podskórnego wlewu apomorfiny","Końcowe dane z otwartego przedłużenia InfusON wskazują, że skrócenie czasu OFF i poprawa czasu ON utrzymywały się podczas długotrwałej obserwacji; nie odnotowano nowych sygnałów bezpieczeństwa.","U części osób z chorobą Parkinsona z czasem pojawiają się fluktuacje ruchowe — naprzemienne okresy lepszej sprawności i nawrotu objawów. Jednym z kierunków leczenia jest bardziej ciągłe dostarczanie terapii dopaminergicznej.","W końcowej analizie otwartego przedłużenia badania InfusON oceniano długotrwałe stosowanie ciągłego podskórnego wlewu apomorfiny u osób z chorobą Parkinsona i fluktuacjami ruchowymi.","Według przedstawionych wyników skrócenie czasu OFF i wydłużenie czasu ON utrzymywało się do pięciu lat obserwacji. Ze względu na otwarty projekt i ograniczoną liczbę uczestników kończących najdłuższy okres, wyniki należy interpretować ostrożnie.","Dane z długoterminowej obserwacji uzupełniają, ale nie zastępują wyników randomizowanych badań kontrolowanych.","Movement Disorders — streszczenie końcowych danych z wieloletniego przedłużenia InfusON"]}};
        const dictionary = translations[locale] || {};
        for (const item of staticNews) {
            const values = dictionary[item.id];
            if (!values) continue;
            [item.category, item.date, item.title, item.summary] = values.slice(0, 4);
            item.body = values.slice(4, values.length - 1);
            item.source = values[values.length - 1];
        }
    }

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
        summaryLabel.textContent = locale === "pl" ? "Czytaj wiadomość" : locale === "en" ? "Read article" : "Читати новину";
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
