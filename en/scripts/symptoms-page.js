const locale=document.documentElement.lang==="pl"?"pl":document.documentElement.lang==="en"?"en":"uk";
const copy={
uk:{categories:{pain:"Pain and headache",sensory:"Sensitivity",motor:"Movement & Coordinates",cognitive:"Memory and thinking",speech:"Speech and consciousness",autonomic:"Other tips"},related:"Possible satellite expressions",more:"Details",less:"Shade",found:"Found",empty:"No questions found behind your request."},
en:{categories:{pain:"Pain and headache",sensory:"Sensation",motor:"Movement and coordination",cognitive:"Memory and thinking",speech:"Speech and awareness",autonomic:"Other symptoms"},related:"Possible accompanying features",more:"Learn more",less:"Collapse",found:"Found",empty:"No symptoms match your search."},
pl:{categories:{pain:"Ból i ból głowy",sensory:"Czucie",motor:"Ruch i koordynacja",cognitive:"Pamięć i myślenie",speech:"Mowa i świadomość",autonomic:"Inne objawy"},related:"Możliwe objawy towarzyszące",more:"Więcej informacji",less:"Zwiń",found:"Znaleziono",empty:"Nie znaleziono objawów pasujących do wyszukiwania."}
};
const rows={
uk:[
["headache","pain","Headache","Pain or a sense of pressure within the head. It can be different than localization, intensity, patience and character.","Nusa, sensitivity to light or sounds, tension in neck muscles."],
["migraine","pain","Mifurilla pain","The causes of the headache, often pulsating, on the one hand. Migraines can be accompanied by neurologic and common symptoms.","Nusa, vomiting, light and soundness; sometimes aura."],
["dizziness","motor","Fuzziness","A sense of resilience, of turning the environment or of your own body. The causes can flow around the internal ears, the nervous system, the circulatory system and other states.","Nusa, equilibrium disorder, unclear vision."],
["vertigo","motor","Vertigo (system freezing)","The illusion of rotation or movement, though the person or environment are stationary. Often connected to the operating system.","Nastu, puking, meek, worsening balance."],
["numbness","sensory","Idle","Destroying or losing sensitivity in a certain area of the body. Maybe you're going to hang out for a while or a long time.","Smoking, baking, frailty or awkward movements."],
["tingling","sensory","Sweep (partissia)","It's a weird feeling about skin -- \"ants,\" festimation, healing or drinking -- without an obvious outer lead.","Opium, change of sensitivity to touch or temperature."],
["weakness","motor","muscle weakness","Decreasation of the force that is harder to perform normal movements, keep objects, rise or walk. It's important to distinguish the true loss of strength from the other.","Fast tired, awkward, difficulties in walking."],
["tremor","motor","Tremore","Mindless rhythmic motion of parts of the body. Tremore may appear in peace when the posture or movement is held.","Oppression, slow movements, precision infringement."],
["seizure","speech","Surface attack","The sudden episode of excessive or synchronous electrical activity of the brain, which can occur differently from short extinction to judgment.","Changing awareness, peaceful movements, confusion after the episode."],
["balance","motor","Fix balance and walk","Hard to hold a steady position or a coordinated walk. They can have Accounts, Mosaic, sensory or muscular reasons.","Passion, fall, wide design of legs, uncertainty."],
["memory","cognitive","Memory violation","New information problems, event correction, or handling the required information.","Recreating questions, arrangements, difficulties with orientation."],
["concentration","cognitive","Attention Concentration","Focus, maintain attention or switch between tasks. It can affect sleep, stress, drugs and various diseases.","Fast mental secondary, negligence, slower tasks."],
["speech","speech","Speech resolution","Changing the ability to travel words, understand speech, speak sounds or form linked sentences.","Searching for words, a little pronunciation, a problem with understanding."],
["vision","sensory","View violation","Change of nudity, field of view or view. The reason can be in the eyes, the visual hats, or other structures of the nervous system.","Drill, falling part of the field of view, flares, or nebulae."],
["hearing","sensory","A noise in my ears","Taking a bell, a goose, a hissing or another sound without a suitable external source.","The feeling of hearing destruction, the sense of institution, of dizzy."],
["sleep","autonomic","Sleep violation","Sleep problems, sleep support, excessive drowsiness or unusual movements and behavior in dreams.","Denna drowsiness, secondary, mood swings and attention."],
["pain_neuropathic","sensory","Neurosoric pain","The pain associated with the uranium or the vascular nervous system. It's often described as a cave, a shooting or a kind of electric discharge.","Hunting, aerial, increased or reduced sensitivity."],
["consciousness","speech","Consumption of consciousness","The resolution of the clarity of thinking, attention or orientation. Suddenly there's a complication that requires urgent medical grades.","Disorience, unconnected speech, unusual behavior."]
],
en:[
["headache","pain","Headache","Pain or pressure in the head. It can vary in location, intensity, duration and character.","Nausea, sensitivity to light or sound, neck muscle tension."],
["migraine","pain","Migraine","Attacks of headache, often pulsating and sometimes affecting one side. Migraine may include neurological and general symptoms.","Nausea, vomiting, sensitivity to light and sound; sometimes aura."],
["dizziness","motor","Dizziness","A sense of unsteadiness, spinning surroundings or movement of one's body. Causes may involve the inner ear, nervous system, circulation and other conditions.","Nausea, balance problems, blurred vision."],
["vertigo","motor","Vertigo","An illusion that you or your surroundings are moving or spinning when no movement is occurring. It is often related to the vestibular system.","Nausea, vomiting, nystagmus, impaired balance."],
["numbness","sensory","Numbness","Reduced or absent sensation in an area of the body. It may be temporary or persistent.","Tingling, burning, weakness or clumsiness."],
["tingling","sensory","Tingling (paraesthesia)","Unusual skin sensations such as pins and needles, crawling or burning without an obvious external trigger.","Numbness, altered touch or temperature sensation."],
["weakness","motor","Muscle weakness","Reduced strength that makes usual movements, holding objects, standing or walking more difficult. It is different from general tiredness.","Fatigue, clumsiness, difficulty walking."],
["tremor","motor","Tremor","Involuntary rhythmic shaking of a body part. It may occur at rest, while holding a posture or during movement.","Stiffness, slowness of movement, reduced precision."],
["seizure","speech","Seizure","A sudden episode of abnormal excessive or synchronous electrical activity in the brain. It can range from brief staring to convulsions.","Altered awareness, involuntary movements, confusion afterwards."],
["balance","motor","Balance and gait problems","Difficulty maintaining a steady posture or coordinated walking. Causes may be vestibular, cerebellar, sensory or muscular.","Unsteadiness, falls, a wide-based gait, insecurity."],
["memory","cognitive","Memory problems","Difficulty learning new information, recalling events or retaining information when needed.","Repeating questions, forgetting appointments, getting disoriented."],
["concentration","cognitive","Difficulty concentrating","Difficulty focusing, sustaining attention or switching between tasks. Sleep, stress, medicines and various conditions can contribute.","Mental fatigue, distractibility, slower task completion."],
["speech","speech","Speech and language problems","Changes in finding words, understanding speech, producing sounds or forming coherent sentences.","Word-finding difficulty, slurred speech, trouble understanding."],
["vision","sensory","Vision changes","Changes in visual sharpness, visual field or perception. The cause may involve the eyes, visual pathways or other nervous system structures.","Double vision, missing parts of the visual field, flashes or blurring."],
["hearing","sensory","Ringing in the ears (tinnitus)","Hearing ringing, buzzing, hissing or another sound without a corresponding external source.","Hearing loss, ear fullness, dizziness."],
["sleep","autonomic","Sleep problems","Difficulty falling or staying asleep, excessive sleepiness, or unusual movements and behaviours during sleep.","Daytime sleepiness, fatigue, mood and attention changes."],
["pain_neuropathic","sensory","Neuropathic pain","Pain associated with a lesion or disease of the somatosensory nervous system. It may feel burning, shooting or electric.","Tingling, allodynia, increased or reduced sensation."],
["consciousness","speech","Confusion","Reduced clarity of thinking, attention or orientation. Sudden confusion needs urgent medical assessment.","Disorientation, incoherent speech, unusual behaviour."]
],
pl:[
["headache","pain","Ból głowy","Ból lub uczucie ucisku w obrębie głowy. Może różnić się lokalizacją, nasileniem, czasem trwania i charakterem.","Nudności, nadwrażliwość na światło lub dźwięki, napięcie mięśni szyi."],
["migraine","pain","Migrena","Napady bólu głowy, często pulsującego i czasem jednostronnego. Migrenie mogą towarzyszyć objawy neurologiczne i ogólne.","Nudności, wymioty, nadwrażliwość na światło i dźwięki; czasem aura."],
["dizziness","motor","Zawroty głowy","Uczucie niestabilności, wirowania otoczenia lub własnego ciała. Przyczyny mogą dotyczyć ucha wewnętrznego, układu nerwowego, krążenia i innych stanów.","Nudności, zaburzenia równowagi, niewyraźne widzenie."],
["vertigo","motor","Zawroty układowe (vertigo)","Złudzenie ruchu lub wirowania, mimo że osoba i otoczenie pozostają nieruchome. Często wiąże się z układem przedsionkowym.","Nudności, wymioty, oczopląs, zaburzenia równowagi."],
["numbness","sensory","Drętwienie","Osłabienie lub utrata czucia w określonej części ciała. Może być przejściowe lub utrzymywać się dłużej.","Mrowienie, pieczenie, osłabienie lub niezgrabność ruchów."],
["tingling","sensory","Mrowienie (parestezje)","Nietypowe odczucia skórne, takie jak „mrowienie”, kłucie, pełzanie lub pieczenie bez oczywistego bodźca zewnętrznego.","Drętwienie, zmienione odczuwanie dotyku lub temperatury."],
["weakness","motor","Osłabienie mięśni","Zmniejszenie siły utrudniające zwykłe ruchy, trzymanie przedmiotów, wstawanie lub chodzenie. Należy odróżnić je od ogólnego zmęczenia.","Szybkie męczenie się, niezgrabność, trudności w chodzeniu."],
["tremor","motor","Drżenie","Mimowolne, rytmiczne drgania części ciała. Mogą występować w spoczynku, podczas utrzymywania pozycji lub ruchu.","Sztywność, spowolnienie ruchów, mniejsza precyzja."],
["seizure","speech","Napad padaczkowy","Nagły epizod nieprawidłowej, nadmiernej lub synchronicznej aktywności elektrycznej mózgu. Może mieć różny przebieg — od krótkiego zawieszenia po drgawki.","Zmiana świadomości, mimowolne ruchy, splątanie po epizodzie."],
["balance","motor","Zaburzenia równowagi i chodu","Trudności z utrzymaniem stabilnej postawy lub skoordynowanym chodzeniem. Przyczyny mogą być przedsionkowe, móżdżkowe, czuciowe lub mięśniowe.","Niestabilność, upadki, szeroki rozstaw nóg, niepewność."],
["memory","cognitive","Zaburzenia pamięci","Trudności z zapamiętywaniem nowych informacji, przypominaniem wydarzeń lub zachowaniem potrzebnych danych.","Powtarzanie pytań, zapominanie spotkań, trudności z orientacją."],
["concentration","cognitive","Trudności z koncentracją","Problemy ze skupieniem, utrzymaniem uwagi lub przełączaniem się między zadaniami. Wpływ mogą mieć sen, stres, leki i różne choroby.","Zmęczenie umysłowe, rozproszenie, wolniejsze wykonywanie zadań."],
["speech","speech","Zaburzenia mowy","Zmiany zdolności dobierania słów, rozumienia mowy, wymawiania głosek lub budowania spójnych zdań.","Trudności w znajdowaniu słów, niewyraźna wymowa, problemy ze zrozumieniem."],
["vision","sensory","Zaburzenia widzenia","Zmiany ostrości, pola widzenia lub odbioru obrazu. Przyczyna może dotyczyć oczu, dróg wzrokowych lub innych struktur układu nerwowego.","Podwójne widzenie, ubytki pola widzenia, błyski lub zamglenie."],
["hearing","sensory","Szumy uszne","Słyszenie dzwonienia, buczenia, syczenia lub innego dźwięku bez odpowiadającego mu źródła zewnętrznego.","Pogorszenie słuchu, uczucie zatkania ucha, zawroty głowy."],
["sleep","autonomic","Zaburzenia snu","Trudności z zasypianiem lub utrzymaniem snu, nadmierna senność albo nietypowe ruchy i zachowania podczas snu.","Senność w dzień, zmęczenie, zmiany nastroju i uwagi."],
["pain_neuropathic","sensory","Ból neuropatyczny","Ból związany z uszkodzeniem lub chorobą somatosensorycznego układu nerwowego. Często jest opisywany jako piekący, przeszywający lub przypominający porażenie prądem.","Mrowienie, allodynia, zwiększona lub zmniejszona wrażliwość."],
["consciousness","speech","Splątanie","Zaburzenie jasności myślenia, uwagi lub orientacji. Nagłe pojawienie się splątania wymaga pilnej oceny medycznej.","Dezorientacja, niespójna mowa, nietypowe zachowanie."]
]
};
const ui=copy[locale];
const form=document.querySelector("#symptomsFilters");
const queryInput=document.querySelector("#symptomsQuery");
const categorySelect=document.querySelector("#symptomsCategory");
const sortSelect=document.querySelector("#symptomsSort");
const grid=document.querySelector("#symptomsGrid");
const status=document.querySelector("#symptomsStatus");
const list=rows[locale].map(([id,category,title,description,related])=>({id,category,title,description,related}));
for(const [value,label] of Object.entries(ui.categories)){const option=document.createElement("option");option.value=value;option.textContent=label;categorySelect.append(option);}
let state={q:"",category:"",sort:"asc"};
function render(){
 const term=state.q.toLocaleLowerCase(locale==="uk"?"uk-UA":locale==="pl"?"pl-PL":"en");
 const collator=new Intl.Collator(locale,{sensitivity:"base"});
 const filtered=list.filter(item=>(!state.category||item.category===state.category)&&(!term||[item.title,item.description,item.related,ui.categories[item.category]].some(v=>v.toLocaleLowerCase(locale==="uk"?"uk-UA":locale==="pl"?"pl-PL":"en").includes(term))));
 filtered.sort((a,b)=>collator.compare(a.title,b.title)*(state.sort==="desc"?-1:1));
 const fragment=document.createDocumentFragment();
 for(const item of filtered){
  const article=document.createElement("article");article.className="symptom-card";
  const top=document.createElement("div");top.className="symptom-card-top";
  const icon=document.createElement("span");icon.className="symptom-card-icon";icon.setAttribute("aria-hidden","true");icon.textContent=({pain:"◉",sensory:"⌁",motor:"↗",cognitive:"✧",speech:"◌",autonomic:"✦"})[item.category];
  const category=document.createElement("span");category.className="symptom-category";category.textContent=ui.categories[item.category];
  top.append(icon,category);
  const title=document.createElement("h3");title.textContent=item.title;
  const description=document.createElement("p");description.className="symptom-card-summary";description.textContent=item.description;
  const details=document.createElement("details");details.className="symptom-details";
  const summary=document.createElement("summary");summary.textContent=ui.more;
  const relatedTitle=document.createElement("strong");relatedTitle.textContent=ui.related;
  const related=document.createElement("p");related.textContent=item.related;
  const note=document.createElement("small");note.className="symptom-education-note";note.textContent=locale==="uk"?"Information to read, not diagnosis.":locale==="en"?"For information only; not a diagnosis.":"Informacja edukacyjna, nie diagnoza.";
  details.append(summary,relatedTitle,related,note);article.append(top,title,description,details);fragment.append(article);
 }
 grid.replaceChildren(fragment);
 status.textContent=filtered.length?ui.found+": "+filtered.length+" / "+list.length:ui.empty;
}
form.addEventListener("input",event=>{if(event.target===queryInput){state.q=queryInput.value;render();}});
form.addEventListener("change",event=>{if(event.target===categorySelect||event.target===sortSelect){state.category=categorySelect.value;state.sort=sortSelect.value;render();}});
form.addEventListener("reset",event=>{event.preventDefault();state={q:"",category:"",sort:"asc"};queryInput.value="";categorySelect.value="";sortSelect.value="asc";render();});
grid.addEventListener("toggle",event=>{if(event.target instanceof HTMLDetailsElement){const summary=event.target.querySelector("summary");if(summary)summary.textContent=event.target.open?ui.less:ui.more;}},true);
render();
