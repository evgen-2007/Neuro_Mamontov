(() => {
  "use strict";
  const locale = document.documentElement.lang.startsWith("pl") ? "pl" : document.documentElement.lang.startsWith("en") ? "en" : "uk";
  const copy = {
    uk: {all:"All Categories",search:"Search term or explanation",count:"Terminals found",empty:"No questions found behind your request.",categories:["All Categories","Moving Missions","Speech and swallowing","Sensitivity and pain","Consciousness and cognition","Other terms"],note:"Explanations have a learning character and they don't replace a doctor's consult."},
    en: {all:"All categories",search:"Search terms or definitions",count:"Terms found",empty:"No terms match your search.",categories:["All categories","Movement disorders","Speech and swallowing","Sensation and pain","Consciousness and cognition","Other terms"],note:"These explanations are educational and do not replace medical advice."},
    pl: {all:"Wszystkie kategorie",search:"Szukaj terminu lub objaśnienia",count:"Znaleziono terminów",empty:"Nie znaleziono pasujących terminów.",categories:["Wszystkie kategorie","Zaburzenia ruchowe","Mowa i połykanie","Czucie i ból","Świadomość i poznanie","Inne terminy"],note:"Objaśnienia mają charakter edukacyjny i nie zastępują konsultacji lekarskiej."}
  }[locale];
  const data = {
    uk: [
      ["Ignored","Consciousness and cognition","The ability to recognize objects, sounds or other incentives by saving basic sensitivity."],
      ["Aphaia","Speech and swallowing","The ability to understand or form speech is due to brain language damage."],
      ["Attack","Moving Missions","Adjusting moves, equilibrium or precision; can affect the movement of the limbs."],
      ["Aura","Other terms","Short-term subjective feelings or symptoms that can advance migraine or epileptical assault."],
      ["Helaporz","Moving Missions","Partial decline in strength in hand and leg on one side of the body."],
      ["Helium","Moving Missions","A stroke of hands and legs on one side of the body."],
      ["Hypatia","Sensitivity and pain","Decreasation of sensitivity to touch, temperature or pain."],
      ["Diacorum","Speech and swallowing","Massive pronunciation resolution through muscle control disorders involved in speech."],
      ["Dessgasia","Sensitivity and pain","A change or distortion of taste."],
      ["Divergence","Moving Missions","Unaccurate estimate of distances and amplitude, because people miss the target."],
      ["Disphage","Speech and swallowing","Hard swallowing food, fluid or mucus."],
      ["Discrete","Moving Missions","Brief muscles that cause repeated motion or unusual posture."],
      ["Fuzziness","Other terms","An objective sense of resilience, rotation or movement; it's important to clarify the nature of the senses."],
      ["Micronus","Moving Missions","Brief, sudden, minisfree to move individual muscles or muscle groups."],
      ["Neirligy","Sensitivity and pain","Pain along the nerve or innergy zone, often sharp or shooting."],
      ["Neurosum","Other terms","A peripheral nerve injury that can cause pain, tenderness or weakness."],
      ["Night","Other terms","Mindless rhythmic eye movements."],
      ["Panz","Moving Missions","Partly reduced muscle force."],
      ["Pastoria","Sensitivity and pain","It's an unconventional feeling, for example, of growing up, of crawling with ants or omniousness."],
      ["Parallel","Moving Missions","The loss of free movement in muscle or muscle group."],
      ["Radioculature","Sensitivity and pain","The solution to a nervous indigenous function that can cause pain, tenderness or weakness along the limbs."],
      ["Sync","Consciousness and cognition","Premature loss of consciousness due to a temporary decline in brain blood supply."],
      ["Solitude","Moving Missions","Increased muscle tonicity and resistance of passive motion, depending on the stretch speed."],
      ["Tremore","Moving Missions","Mindless rhythmic motion of parts of the body."],
      ["Phonetic Disfraction","Speech and swallowing","It's hard to distinguish or play language sounds; it requires clarification in the context of speech disorder."],
      ["Cepphagy","Sensitivity and pain","Medical term for headache."],
      ["Liquid Attack","Consciousness and cognition","A brief episode of pathological overweight or synchronous activity in brain neurons."],
      ["Extropyramid symptoms","Moving Missions","Moving forms that control automated movements and muscle tonicity."]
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
    letters.replaceChildren(makeLetterButton("", "All".replace("All", locale==="uk"?"All":locale==="pl"?"Wszystkie":"All")));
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