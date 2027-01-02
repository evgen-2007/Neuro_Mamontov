(() => {
  "use strict";
  const locale = document.documentElement.lang.startsWith("pl") ? "pl" : document.documentElement.lang.startsWith("en") ? "en" : "uk";
  const copy = {
    uk: {all:"Wszystkie kategorie",search:"Termin wyszukiwania lub wyjaśnienie",count:"Znaleziono terminale",empty:"Żadnych pytań za twoją prośbą.",categories:["Wszystkie kategorie","Przenoszenie misji","Przemowa i połykanie","Wrażliwość i ból","Świadomość i poznanie","Inne warunki"],note:"Wyjaśnienia mają charakter uczenia się i nie zastępują konsultacji lekarza."},
    en: {all:"All categories",search:"Search terms or definitions",count:"Terms found",empty:"No terms match your search.",categories:["All categories","Movement disorders","Speech and swallowing","Sensation and pain","Consciousness and cognition","Other terms"],note:"These explanations are educational and do not replace medical advice."},
    pl: {all:"Wszystkie kategorie",search:"Szukaj terminu lub objaśnienia",count:"Znaleziono terminów",empty:"Nie znaleziono pasujących terminów.",categories:["Wszystkie kategorie","Zaburzenia ruchowe","Mowa i połykanie","Czucie i ból","Świadomość i poznanie","Inne terminy"],note:"Objaśnienia mają charakter edukacyjny i nie zastępują konsultacji lekarskiej."}
  }[locale];
  const data = {
    uk: [
      ["Ignored","Świadomość i poznanie","Możliwość rozpoznawania obiektów, dźwięków lub innych zachęt poprzez oszczędzanie podstawowej wrażliwości."],
      ["Afaia","Przemowa i połykanie","Zdolność rozumienia lub tworzenia mowy jest spowodowana uszkodzeniem języka mózgu."],
      ["Atak","Przenoszenie misji","Regulowanie ruchów, równowagi lub precyzji; może wpływać na ruch kończyn."],
      ["Aura","Inne warunki","Krótkoterminowe subiektywne uczucia lub objawy, które mogą przyspieszyć migrenę lub atak padaczkowy."],
      ["Helopaz","Przenoszenie misji","Częściowy spadek siły rąk i nóg po jednej stronie ciała."],
      ["Helium","Przenoszenie misji","Udar rąk i nóg po jednej stronie ciała."],
      ["Hypatia","Wrażliwość i ból","Zmniejszenie wrażliwości na dotyk, temperaturę lub ból."],
      ["Diacorum","Przemowa i połykanie","Ogromna rozdzielczość wymowy poprzez zaburzenia kontroli mięśni zaangażowane w mowę."],
      ["Dessgasia","Wrażliwość i ból","Zmiana lub zaburzenie smaku."],
      ["Rozbieżność","Przenoszenie misji","Niedokładne oszacowanie odległości i amplitudy, ponieważ ludzie nie trafiają w cel."],
      ["Fasola","Przemowa i połykanie","Trudne połknięcie pokarmu, płynu lub śluzu."],
      ["Dyskretne","Przenoszenie misji","Krótkie mięśnie powodujące powtarzający się ruch lub nietypową postawę."],
      ["Zawroty głowy","Inne warunki","obiektywne poczucie odporności, rotacji lub ruchu; ważne jest, aby wyjaśnić naturę zmysłów."],
      ["Mikronus","Przenoszenie misji","Krótkie, nagłe, minimalne możliwości poruszania się poszczególnych mięśni lub grup mięśni."],
      ["Neirligy","Wrażliwość i ból","Ból wzdłuż nerwu lub strefy innergii, często ostre lub strzelanie."],
      ["Neurosum","Inne warunki","Uraz nerwu obwodowego, który może powodować ból, tkliwość lub osłabienie."],
      ["Noc","Inne warunki","Bezmyślny rytm ruchów oczu."],
      ["Panz","Przenoszenie misji","Częściowo zmniejszona siła mięśni."],
      ["Pastoria","Wrażliwość i ból","To niekonwencjonalne uczucie, na przykład dorastania, rodzenia się od mrówek lub zmysłowości."],
      ["Równoległe","Przenoszenie misji","Utrata swobodnego ruchu w mięśniach lub grupach mięśni."],
      ["Radiokulatura","Wrażliwość i ból","Roztwór do nerwowej funkcji rodzimej, która może powodować ból, tkliwość lub osłabienie kończyn."],
      ["Sync","Świadomość i poznanie","Przedwczesna utrata przytomności z powodu tymczasowego spadku dopływu krwi do mózgu."],
      ["Samotność","Przenoszenie misji","Zwiększona tonalność mięśni i odporność ruchu biernego, w zależności od prędkości rozciągania."],
      ["Tremore","Przenoszenie misji","Bezmyślny ruch rytmiczny części ciała."],
      ["Zaburzenia fonetyczne","Przemowa i połykanie","Trudno rozróżnić lub odtworzyć dźwięki językowe; wymaga to wyjaśnienia w kontekście zaburzeń mowy."],
      ["Cepfagia","Wrażliwość i ból","Medyczny termin na ból głowy."],
      ["Atak płynny","Świadomość i poznanie","Krótki epizod patologicznej nadwagi lub aktywności synchronicznej neuronów mózgowych."],
      ["Objawy pozapiramidowe","Przenoszenie misji","Przenoszenie form, które kontrolują automatyczne ruchy i tonację mięśni."]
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
    letters.replaceChildren(makeLetterButton("", "Wszystkie".replace("Wszystkie", locale==="uk"?"Wszystkie":locale==="pl"?"Wszystkie":"All")));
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