(() => {
  "use strict";
  const locale = document.documentElement.lang.startsWith("pl") ? "pl" : document.documentElement.lang.startsWith("en") ? "en" : "uk";
  const copy = {
    uk: {all:"Усі категорії",search:"Пошук терміна або пояснення",count:"Термінів знайдено",empty:"За вашим запитом нічого не знайдено.",categories:["Усі категорії","Рухові порушення","Мовлення та ковтання","Чутливість і біль","Свідомість та пізнання","Інші терміни"],note:"Пояснення мають навчальний характер і не замінюють консультацію лікаря."},
    en: {all:"All categories",search:"Search terms or definitions",count:"Terms found",empty:"No terms match your search.",categories:["All categories","Movement disorders","Speech and swallowing","Sensation and pain","Consciousness and cognition","Other terms"],note:"These explanations are educational and do not replace medical advice."},
    pl: {all:"Wszystkie kategorie",search:"Szukaj terminu lub objaśnienia",count:"Znaleziono terminów",empty:"Nie znaleziono pasujących terminów.",categories:["Wszystkie kategorie","Zaburzenia ruchowe","Mowa i połykanie","Czucie i ból","Świadomość i poznanie","Inne terminy"],note:"Objaśnienia mają charakter edukacyjny i nie zastępują konsultacji lekarskiej."}
  }[locale];
  const data = {
    uk: [
      ["Агнозія","Свідомість та пізнання","Порушення впізнавання предметів, звуків або інших стимулів за збереженої базової чутливості."],
      ["Афазія","Мовлення та ковтання","Порушення розуміння або формування мовлення внаслідок ураження мовних мереж мозку."],
      ["Атаксія","Рухові порушення","Порушення координації рухів, рівноваги або точності; може впливати на ходу та рухи кінцівок."],
      ["Аура","Інші терміни","Короткочасні суб'єктивні відчуття або симптоми, які можуть передувати мігрені чи епілептичному нападу."],
      ["Геміпарез","Рухові порушення","Часткове зниження сили в руці та нозі з одного боку тіла."],
      ["Геміплегія","Рухові порушення","Параліч руки й ноги з одного боку тіла."],
      ["Гіпестезія","Чутливість і біль","Зниження чутливості до дотику, температури або болю."],
      ["Дизартрія","Мовлення та ковтання","Порушення чіткості вимови через розлади керування м'язами, що беруть участь у мовленні."],
      ["Дисгевзія","Чутливість і біль","Зміна або спотворення відчуття смаку."],
      ["Дисметрія","Рухові порушення","Неточність оцінювання відстані та амплітуди руху, через що людина промахується повз ціль."],
      ["Дисфагія","Мовлення та ковтання","Утруднення ковтання їжі, рідини або слини."],
      ["Дистонія","Рухові порушення","Мимовільні скорочення м'язів, що спричиняють повторні рухи або незвичні пози."],
      ["Запаморочення","Інші терміни","Суб'єктивне відчуття нестійкості, обертання або руху; важливо уточнювати характер відчуття."],
      ["Міоклонус","Рухові порушення","Короткі, раптові, мимовільні посмикування окремих м'язів або груп м'язів."],
      ["Невралгія","Чутливість і біль","Біль уздовж нерва або в зоні його іннервації, часто гострий чи стріляючий."],
      ["Нейропатія","Інші терміни","Ураження периферичних нервів, яке може спричиняти біль, оніміння або слабкість."],
      ["Ністагм","Інші терміни","Мимовільні ритмічні рухи очей."],
      ["Парез","Рухові порушення","Часткове зниження м'язової сили."],
      ["Парестезія","Чутливість і біль","Незвичні відчуття, наприклад поколювання, повзання мурашок або оніміння."],
      ["Параліч","Рухові порушення","Втрата довільного руху в м'язі або групі м'язів."],
      ["Радикулопатія","Чутливість і біль","Порушення функції нервового корінця, що може спричиняти біль, оніміння або слабкість уздовж кінцівки."],
      ["Синкопе","Свідомість та пізнання","Короткочасна втрата свідомості через тимчасове зниження кровопостачання мозку."],
      ["Спастичність","Рухові порушення","Підвищення м'язового тонусу та опору пасивному руху, що залежить від швидкості розтягнення."],
      ["Тремор","Рухові порушення","Мимовільні ритмічні коливальні рухи частини тіла."],
      ["Фонематичне порушення","Мовлення та ковтання","Труднощі розрізнення або відтворення мовних звуків; потребує уточнення в контексті мовленнєвого розладу."],
      ["Цефалгія","Чутливість і біль","Медичний термін на позначення головного болю."],
      ["Епілептичний напад","Свідомість та пізнання","Короткочасний епізод патологічної надмірної або синхронної активності нейронів мозку."],
      ["Екстрапірамідні симптоми","Рухові порушення","Рухові прояви, пов'язані з порушенням роботи мереж, що регулюють автоматизовані рухи та м'язовий тонус."]
    ],
    en: [
      ["Agnosia","Consciousness and cognition","Difficulty recognising objects, sounds or other stimuli despite basic sensory function being preserved."],
      ["Aphasia","Speech and swallowing","Impaired understanding or production of language due to disruption of brain language networks."],
      ["Ataxia","Movement disorders","Impaired coordination, balance or movement accuracy; it may affect walking and limb movements."],
      ["Aura","Other terms","Brief subjective sensations or symptoms that may precede migraine or an epileptic seizure."],
      ["Hemiparesis","Movement disorders","Partial weakness affecting the arm and leg on one side of the body."],
      ["Hemiplegia","Movement disorders","Paralysis of the arm and leg on one side of the body."],
      ["Hypoesthesia","Sensation and pain","Reduced sensitivity to touch, temperature or pain."],
      ["Dysarthria","Speech and swallowing","Imprecise speech caused by impaired control of the muscles involved in speaking."],
      ["Dysgeusia","Sensation and pain","Altered or distorted sense of taste."],
      ["Dysmetria","Movement disorders","Difficulty judging the distance or range of a movement, causing a person to overshoot or undershoot a target."],
      ["Dysphagia","Speech and swallowing","Difficulty swallowing food, liquids or saliva."],
      ["Dystonia","Movement disorders","Involuntary muscle contractions that cause repetitive movements or unusual postures."],
      ["Dizziness","Other terms","A subjective feeling of unsteadiness, spinning or movement; the exact sensation should be clarified."],
      ["Myoclonus","Movement disorders","Brief, sudden, involuntary jerks of a muscle or group of muscles."],
      ["Neuralgia","Sensation and pain","Pain along a nerve or within its distribution, often sharp or shooting."],
      ["Neuropathy","Other terms","Damage or disease of peripheral nerves that may cause pain, numbness or weakness."],
      ["Nystagmus","Other terms","Involuntary rhythmic movements of the eyes."],
      ["Paresis","Movement disorders","Partial loss or reduction of muscle strength."],
      ["Paresthesia","Sensation and pain","Abnormal sensations such as tingling, pins and needles or numbness."],
      ["Paralysis","Movement disorders","Loss of voluntary movement in a muscle or group of muscles."],
      ["Radiculopathy","Sensation and pain","A disorder of a nerve root that may cause pain, numbness or weakness along a limb."],
      ["Syncope","Consciousness and cognition","Brief loss of consciousness caused by temporarily reduced blood flow to the brain."],
      ["Spasticity","Movement disorders","Increased muscle tone and resistance to passive movement that varies with stretch speed."],
      ["Tremor","Movement disorders","Involuntary rhythmic oscillatory movement of a body part."],
      ["Vertigo","Other terms","An illusion of movement, often described as spinning or the surroundings moving."],
      ["Headache","Sensation and pain","Pain or discomfort in the head; a symptom with many possible causes."],
      ["Epileptic seizure","Consciousness and cognition","A transient episode of abnormal excessive or synchronous neuronal activity in the brain."],
      ["Extrapyramidal symptoms","Movement disorders","Movement-related features associated with disruption of networks that regulate automatic movement and muscle tone."]
    ],
    pl: [
      ["Agnozja","Świadomość i poznanie","Trudność rozpoznawania przedmiotów, dźwięków lub innych bodźców mimo zachowania podstawowych funkcji czuciowych."],
      ["Afazja","Mowa i połykanie","Zaburzenie rozumienia lub tworzenia mowy wskutek uszkodzenia mózgowych sieci językowych."],
      ["Ataksja","Zaburzenia ruchowe","Zaburzenie koordynacji, równowagi lub precyzji ruchów; może wpływać na chód i ruchy kończyn."],
      ["Aura","Inne terminy","Krótkotrwałe odczucia lub objawy, które mogą poprzedzać migrenę albo napad padaczkowy."],
      ["Niedowład połowiczy","Zaburzenia ruchowe","Częściowe osłabienie ręki i nogi po jednej stronie ciała."],
      ["Porażenie połowicze","Zaburzenia ruchowe","Porażenie ręki i nogi po jednej stronie ciała."],
      ["Hipoestezja","Czucie i ból","Osłabienie czucia dotyku, temperatury lub bólu."],
      ["Dyzartria","Mowa i połykanie","Niewyraźna mowa wynikająca z zaburzeń kontroli mięśni uczestniczących w mówieniu."],
      ["Dysgeuzja","Czucie i ból","Zmienione lub zniekształcone odczuwanie smaku."],
      ["Dysmetria","Zaburzenia ruchowe","Trudność w ocenie odległości i zakresu ruchu, prowadząca do nietrafiania w cel."],
      ["Dysfagia","Mowa i połykanie","Trudności w połykaniu pokarmów, płynów lub śliny."],
      ["Dystonia","Zaburzenia ruchowe","Mimowolne skurcze mięśni powodujące powtarzalne ruchy lub nietypowe ułożenie ciała."],
      ["Zawroty głowy","Inne terminy","Subiektywne poczucie niestabilności, wirowania lub ruchu; należy doprecyzować charakter odczucia."],
      ["Mioklonie","Zaburzenia ruchowe","Krótkie, nagłe, mimowolne szarpnięcia mięśnia lub grupy mięśni."],
      ["Neuralgia","Czucie i ból","Ból wzdłuż nerwu lub w obszarze jego unerwienia, często ostry albo przeszywający."],
      ["Neuropatia","Inne terminy","Uszkodzenie lub choroba nerwów obwodowych, mogąca powodować ból, drętwienie lub osłabienie."],
      ["Oczopląs","Inne terminy","Mimowolne, rytmiczne ruchy gałek ocznych."],
      ["Niedowład","Zaburzenia ruchowe","Częściowe osłabienie siły mięśniowej."],
      ["Parestezje","Czucie i ból","Nieprawidłowe odczucia, takie jak mrowienie, uczucie pełzania lub drętwienie."],
      ["Porażenie","Zaburzenia ruchowe","Utrata dowolnego ruchu mięśnia lub grupy mięśni."],
      ["Radikulopatia","Czucie i ból","Zaburzenie funkcji korzenia nerwowego, mogące powodować ból, drętwienie lub osłabienie kończyny."],
      ["Omdlenie","Świadomość i poznanie","Krótkotrwała utrata przytomności spowodowana przejściowym zmniejszeniem przepływu krwi przez mózg."],
      ["Spastyczność","Zaburzenia ruchowe","Zwiększone napięcie mięśniowe i opór przy ruchu biernym, zależne od szybkości rozciągania."],
      ["Drżenie","Zaburzenia ruchowe","Mimowolne, rytmiczne ruchy oscylacyjne części ciała."],
      ["Zawroty wirowe","Inne terminy","Iluzja ruchu, często opisywana jako wirowanie lub poruszanie się otoczenia."],
      ["Ból głowy","Czucie i ból","Ból lub dyskomfort w obrębie głowy; objaw o wielu możliwych przyczynach."],
      ["Napad padaczkowy","Świadomość i poznanie","Przemijający epizod nieprawidłowej, nadmiernej lub synchronicznej aktywności neuronów mózgu."],
      ["Objawy pozapiramidowe","Zaburzenia ruchowe","Objawy ruchowe związane z zaburzeniem działania sieci regulujących ruchy automatyczne i napięcie mięśni."]
    ]
  };
  const input = document.querySelector("#glossaryQuery");
  const category = document.querySelector("#glossaryCategory");
  const grid = document.querySelector("#glossaryGrid");
  const status = document.querySelector("#glossaryStatus");
  const letters = document.querySelector("#glossaryLetters");
  const rows = data[locale] || data.uk;
  let activeLetter = "";
  const collator = new Intl.Collator(locale, { sensitivity: "base" });
  function firstLetter(value) { return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toLocaleUpperCase(locale); }
  function makeLetterButton(letter, label) {
    const button = document.createElement("button");
    button.type = "button"; button.className = "glossary-letter";
    button.textContent = label; button.setAttribute("aria-pressed", String(activeLetter === letter));
    button.addEventListener("click", () => { activeLetter = letter; render(); });
    return button;
  }
  function renderLetters() {
    const unique = [...new Set(rows.map(row => firstLetter(row[0])))].sort((a,b)=>collator.compare(a,b));
    letters.replaceChildren(makeLetterButton("", "Усі".replace("Усі", locale==="uk"?"Усі":locale==="pl"?"Wszystkie":"All")));
    for (const letter of unique) letters.append(makeLetterButton(letter, letter));
  }
  function render() {
    const q = input.value.trim().toLocaleLowerCase(locale);
    const selected = category.value;
    const filtered = rows.filter(row => (!selected || row[1] === selected) &&
      (!activeLetter || firstLetter(row[0]) === activeLetter) &&
      (!q || row.join(" ").toLocaleLowerCase(locale).includes(q)));
    filtered.sort((a,b)=>collator.compare(a[0],b[0]));
    const fragment = document.createDocumentFragment();
    for (const [term, group, definition] of filtered) {
      const article = document.createElement("article"); article.className = "glossary-card";
      const meta = document.createElement("span"); meta.className = "glossary-card-category"; meta.textContent = group;
      const heading = document.createElement("h2"); heading.textContent = term;
      const description = document.createElement("p"); description.textContent = definition;
      article.append(meta, heading, description); fragment.append(article);
    }
    grid.replaceChildren(fragment);
    status.textContent = filtered.length + " " + copy.count.toLocaleLowerCase(locale);
    if (!filtered.length) { const empty = document.createElement("p"); empty.className = "glossary-empty"; empty.textContent = copy.empty; grid.append(empty); }
    letters.querySelectorAll("button").forEach(button => button.setAttribute("aria-pressed", String(button.textContent === activeLetter || (!activeLetter && button === letters.firstElementChild))));
  }
  for (const value of copy.categories.slice(1)) { const option = document.createElement("option"); option.value = value; option.textContent = value; category.append(option); }
  input.addEventListener("input", render);
  category.addEventListener("change", render);
  renderLetters(); render();
})();