/* ═══════════════════════════════════════════════════════
   ANKOMMER — Main Application
   Atmosphere · Wizard · Chapters · i18n · Gamification
═══════════════════════════════════════════════════════ */

/* ── GLOBAL LANG ───────────────────────────────────── */
const MQ_SHELL = 'not all and (min-width: 1024px)';
const MQ_DRAWER = 'not all and (min-width: 1024px)';
window.isSheetLayout = () => window.matchMedia(MQ_SHELL).matches;
window.isDrawerRail = () => window.matchMedia(MQ_DRAWER).matches;
// The hint under a tool's name in the tools list: the first clause of its description.
const firstClause = text => {
  const end = /\s[\u2014\u2013-]\s|[.\u06D4](?=\s|$)|[?!\u061F](?=\s|$)/.exec(text);
  if (!end) return text;
  return text.slice(0, /[?!\u061F]/.test(end[0]) ? end.index + 1 : end.index);
};

// Auto-detect from browser locale on first visit; fall back to English.
// localStorage is wrapped in try/catch — Safari private mode and some
// privacy-locked browsers throw `SecurityError` on any access, which
// would otherwise crash the entire boot.
const _SUPPORTED_LANGS = ['en','fr','ar','es','da','de','uk','pl','ur','fa'];
const _detectedLang = navigator.language?.slice(0,2).toLowerCase();
let _savedLang = null;
try { _savedLang = localStorage.getItem('ankommer_lang'); } catch (_) { /* private mode */ }
// `?lang=xx` overrides everything else — supports deep-links from hreflang
// alternates and shareable URLs like /ankommer/?lang=ar
const _urlLang = (() => {
  try {
    const v = new URLSearchParams(location.search).get('lang')?.toLowerCase();
    return v && _SUPPORTED_LANGS.includes(v) ? v : null;
  } catch (_) { return null; }
})();
window.currentLang = _urlLang || (_SUPPORTED_LANGS.includes(_savedLang) ? _savedLang : null)
  || (_SUPPORTED_LANGS.includes(_detectedLang) ? _detectedLang : 'en');

// Sync <html lang/dir> immediately so screen readers + RTL work from first paint
document.documentElement.setAttribute('lang', window.currentLang);
document.documentElement.setAttribute('dir', ['ar','ur','fa'].includes(window.currentLang) ? 'rtl' : 'ltr');

/* ── UI TRANSLATIONS ───────────────────────────────── */
const UI_T = {
  yourChecklist: { en:'Your Checklist', fr:'Votre Liste de Tâches', ar:'قائمة مهامك', es:'Tu Lista de Tareas', da:'Din Tjekliste', ur:'آپ کی چیک لسٹ', de:"Deine Checkliste", uk:"Твій список", pl:"Twoja lista", fa:'چک‌لیست شما' },
  tasksComplete: { en:(d,t)=>`${d} of ${t} tasks complete`, fr:(d,t)=>`${d} sur ${t} tâches terminées`, ar:(d,t)=>`${d} من ${t} مهام مكتملة`, es:(d,t)=>`${d} de ${t} tareas completas`, da:(d,t)=>`${d} af ${t} opgaver fuldført`, de:(d,t)=>`${d} von ${t} Aufgaben erledigt`, uk:(d,t)=>`${d} з ${t} завдань виконано`, pl:(d,t)=>`${d} z ${t} zadań ukończonych`, ur:(d,t)=>`${t} میں سے ${d} کام مکمل`, fa:(d,t)=>`${d} از ${t} وظیفه انجام شد` },
  complete:      { en:'✅ Complete!', fr:'✅ Terminé!', ar:'✅ مكتمل!', es:'✅ ¡Completo!', da:'✅ Færdig!', ur:'✅ مکمل!', de:"✅ Erledigt!", uk:"✅ Готово!", pl:"✅ Ukończone!", fa:'✅ کامل شد!' },
  readTime:      { en:(t)=>`⏱ ${t} read`, fr:(t)=>`⏱ ${t} de lecture`, ar:(t)=>`⏱ ${t} للقراءة`, es:(t)=>`⏱ ${t} de lectura`, da:(t)=>`⏱ ${t} læsning`, de:(t)=>`⏱ ${t} Lesezeit`, uk:(t)=>`⏱ ${t} читання`, pl:(t)=>`⏱ ${t} czytania`, ur:(t)=>`⏱ ${t} مطالعہ`, fa:(t)=>`⏱ ${t} مطالعه` },
  tasks:         { en:'tasks', fr:'tâches', ar:'مهام', es:'tareas', da:'opgaver', ur:'کام', de:"Aufgaben", uk:"завдань", pl:"zadań", fa:'وظایف' },
  bjornSays:     { en:'Bjørn says:', fr:'Bjørn dit :', ar:'يقول بيورن:', es:'Bjørn dice:', da:'Bjørn siger:', ur:'بیورن کہتا ہے:', de:"Bjørn sagt:", uk:"Бйорн каже:", pl:"Bjørn mówi:", fa:'بیورن می‌گوید:' },
  askBjorn:      { en:(t)=>`🛡️ Ask Bjørn about ${t}`, fr:(t)=>`🛡️ Demander à Bjørn sur ${t}`, ar:(t)=>`🛡️ اسأل بيورن عن ${t}`, es:(t)=>`🛡️ Preguntar a Bjørn sobre ${t}`, da:(t)=>`🛡️ Spørg Bjørn om ${t}`, de:(t)=>`🛡️ Bjørn zu ${t} fragen`, uk:(t)=>`🛡️ Запитати Бйорна про ${t}`, pl:(t)=>`🛡️ Zapytaj Bjørna o ${t}`, ur:(t)=>`🛡️ ${t} کے بارے میں بیورن سے پوچھیں`, fa:(t)=>`🛡️ از بیورن درباره ${t} بپرسید` },
  askBjornCh:    { en:'🛡️ Ask Bjørn about this chapter', fr:'🛡️ Demander à Bjørn sur ce chapitre', ar:'🛡️ اسأل بيورن عن هذا الفصل', es:'🛡️ Preguntar a Bjørn sobre este capítulo', da:'🛡️ Spørg Bjørn om dette kapitel', ur:'🛡️ اس باب کے بارے میں بیورن سے پوچھیں', de:"🛡️ Bjørn zu diesem Kapitel fragen", uk:"🛡️ Запитати Бйорна про цей розділ", pl:"🛡️ Zapytaj Bjørna o ten rozdział", fa:'🛡️ از بیورن درباره این فصل بپرسید' },
  chapterWord:   { en:'Chapter', fr:'Chapitre', ar:'فصل', es:'Capítulo', da:'Kapitel', ur:'باب', de:"Kapitel", uk:"Розділ", pl:"Rozdział", fa:'فصل' },
  comingSoonTitle:{ en:'Full content coming soon', fr:'Contenu complet bientôt disponible', ar:'المحتوى الكامل قريباً', es:'Contenido completo próximamente', da:'Fuldt indhold kommer snart', ur:'مکمل مواد جلد آ رہا ہے', de:"Vollständiger Inhalt kommt bald", uk:"Повний вміст незабаром", pl:"Pełna treść już wkrótce", fa:'محتوای کامل به زودی می‌آید' },
  comingSoonBody: { en:'This chapter is being researched and written to our ultra-high standard. In the meantime, Bjørn can answer any questions about this topic.', fr:'Ce chapitre est en cours de recherche et de rédaction selon nos normes les plus élevées. En attendant, Bjørn peut répondre à vos questions sur ce sujet.', ar:'يتم حالياً البحث في هذا الفصل وكتابته وفق أعلى معاييرنا. في هذه الأثناء، يمكن لبيورن الإجابة على أي أسئلة حول هذا الموضوع.', es:'Este capítulo está siendo investigado y redactado según nuestros más altos estándares. Mientras tanto, Bjørn puede responder cualquier pregunta sobre este tema.', da:'Dette kapitel er ved at blive undersøgt og skrevet til vores højeste standard. I mellemtiden kan Bjørn besvare spørgsmål om dette emne.', ur:'اس باب پر ہمارے اعلیٰ معیار کے مطابق تحقیق اور تحریر جاری ہے۔ اس دوران، بیورن اس موضوع کے کسی بھی سوال کا جواب دے سکتا ہے۔', de:"Dieses Kapitel wird gerade nach unserem höchsten Standard recherchiert und geschrieben. In der Zwischenzeit kann Bjørn alle Fragen zu diesem Thema beantworten.", uk:"Цей розділ зараз досліджується та пишеться за найвищими стандартами. Тим часом Бйорн може відповісти на будь-які питання з цієї теми.", pl:"Ten rozdział jest obecnie badany i pisany według naszych najwyższych standardów. Tymczasem Bjørn może odpowiedzieć na każde pytanie na ten temat.", fa:'این فصل در حال تحقیق و نگارش با بالاترین استانداردهای ما است. در این میان، بیورن می‌تواند هر سوالی درباره این موضوع را پاسخ دهد.' },
  // Roadmap strip
  roadmapTitle: { en:(c)=>`Your Denmark Roadmap — ${c}`, fr:(c)=>`Votre Feuille de Route — ${c}`, ar:(c)=>`خارطة طريقك — ${c}`, es:(c)=>`Tu Hoja de Ruta — ${c}`, da:(c)=>`Din Danmarksplan — ${c}`, ur:(c)=>`ڈنمارک کا آپ کا روڈ میپ — ${c}`, de:(c)=>`Dein Dänemark-Plan — ${c}`, uk:(c)=>`Ваш план Данії — ${c}`, pl:(c)=>`Twój plan Danii — ${c}`, fa:(c)=>`نقشه راه دانمارک شما — ${c}` },
  roadmapSub:   { en:(r)=>`Here for ${r} · Your top priorities`, fr:(r)=>`Ici pour ${r} · Vos priorités`, ar:(r)=>`هنا من أجل ${r} · أولوياتك`, es:(r)=>`Aquí para ${r} · Tus prioridades`, da:(r)=>`Her for ${r} · Dine prioriteter`, ur:(r)=>`${r} کے لیے یہاں · آپ کی اولین ترجیحات`, de:(r)=>`Hier wegen ${r} · Deine Prioritäten`, uk:(r)=>`Тут заради ${r} · Ваші пріоритети`, pl:(r)=>`Tu dla ${r} · Twoje priorytety`, fa:(r)=>`اینجا برای ${r} · اولویت‌های شما` },
  roadmapUpdate:{ en:'✏️ Update', fr:'✏️ Modifier', ar:'✏️ تعديل', es:'✏️ Actualizar', da:'✏️ Opdater', ur:'✏️ اپ ڈیٹ', de:"✏️ Aktualisieren", uk:"✏️ Оновити", pl:"✏️ Aktualizuj", fa:'✏️ به‌روزرسانی' },
  // Roadmap priority chip labels
  prio_cpr:    { en:'Register address & get CPR', fr:'Adresse & CPR', ar:'التسجيل والـ CPR', es:'Dirección & CPR', da:'Adresse & CPR', ur:'پتہ رجسٹر کریں اور CPR حاصل کریں', de:"Adresse & CPR", uk:"Адреса і CPR", pl:"Adres i CPR", fa:'ثبت آدرس و دریافت CPR' },
  prio_tax:    { en:'Get skattekort & NemKonto', fr:'Skattekort & NemKonto', ar:'Skattekort و NemKonto', es:'Skattekort & NemKonto', da:'Skattekort & NemKonto', ur:'Skattekort اور NemKonto حاصل کریں', de:"Skattekort & NemKonto", uk:"Skattekort і NemKonto", pl:"Skattekort i NemKonto", fa:'دریافت Skattekort و NemKonto' },
  prio_akasse: { en:"Join a-kasse (don't wait!)", fr:"A-kasse (n'attendez pas!)", ar:"انضم لـ a-kasse الآن!", es:"Unirse a a-kasse (¡ya!)", da:"Tilmeld a-kasse (vent ikke!)", ur:"a-kasse میں شامل ہوں (انتظار نہ کریں!)", de:"A-kasse beitreten (jetzt!)", uk:"Приєднатись до a-kasse (зараз!)", pl:"Dołącz do a-kasse (teraz!)", fa:"عضویت a-kasse (صبر نکنید!)" },
  prio_su:     { en:'Apply for SU grant', fr:'Demander la bourse SU', ar:'التقدم لمنحة SU', es:'Solicitar beca SU', da:'Ansøg om SU', ur:'SU گرانٹ کے لیے درخواست دیں', de:"SU beantragen", uk:"Подати на SU", pl:"Złóż wniosek o SU", fa:'درخواست بورسیه SU' },
  prio_cvr:    { en:'Register CVR number', fr:'Numéro CVR', ar:'رقم CVR', es:'Número CVR', da:'CVR-nummer', ur:'CVR نمبر رجسٹر کریں', de:"CVR-Nummer", uk:"Номер CVR", pl:"Numer CVR", fa:'ثبت شماره CVR' },
  prio_child:  { en:'Apply for childcare (waitlist!)', fr:'Crèche (liste d\'attente!)', ar:'الحضانة (قائمة انتظار!)', es:'Guardería (¡lista espera!)', da:'Daginstitution (venteliste!)', ur:'بچوں کی دیکھ بھال کے لیے درخواست دیں (ویٹ لسٹ!)', de:"Kita (Warteliste!)", uk:"Дитсадок (черга!)", pl:"Żłobek (lista!)", fa:'درخواست مراقبت از کودک (لیست انتظار!)' },
  prio_health: { en:'Join Sygeforsikring "danmark"', fr:'Sygeforsikring "danmark"', ar:'Sygeforsikring "danmark"', es:'Sygeforsikring "danmark"', da:'Sygeforsikring "danmark"', ur:'Sygeforsikring "danmark" میں شامل ہوں', de:"Sygeforsikring \"danmark\"", uk:"Sygeforsikring \"danmark\"", pl:"Sygeforsikring \"danmark\"", fa:'عضویت Sygeforsikring "danmark"' },
  prio_housing:{ en:'Find your housing', fr:'Trouver votre logement', ar:'ابحث عن مسكنك', es:'Encontrar tu vivienda', da:'Find din bolig', ur:'اپنی رہائش تلاش کریں', de:"Wohnung finden", uk:"Знайти житло", pl:"Znajdź mieszkanie", fa:'یافتن مسکن' },
  // Roadmap reason labels
  reason_work:   { en:'work', fr:'le travail', ar:'العمل', es:'trabajo', da:'arbejde', ur:'کام', de:"die Arbeit", uk:"роботу", pl:"pracy", fa:'کار' },
  reason_study:  { en:'study', fr:'les études', ar:'الدراسة', es:'estudios', da:'studier', ur:'تعلیم', de:"das Studium", uk:"навчання", pl:"studiów", fa:'تحصیل' },
  reason_love:   { en:'family', fr:'la famille', ar:'العائلة', es:'familia', da:'familie', ur:'خاندان', de:"die Familie", uk:"родину", pl:"rodziny", fa:'خانواده' },
  reason_startup:{ en:'a startup', fr:'une startup', ar:'مشروعك', es:'un startup', da:'en startup', ur:'ایک اسٹارٹ اپ', de:"ein Startup", uk:"стартап", pl:"startupu", fa:'یک استارتاپ' },
  reason_nomad:  { en:'remote work', fr:'le télétravail', ar:'العمل عن بُعد', es:'trabajo remoto', da:'fjernarbejde', ur:'ریموٹ کام', de:"Remote-Arbeit", uk:"віддалену роботу", pl:"pracy zdalnej", fa:'کار از راه دور' },
  reason_asylum: { en:'a new start', fr:'un nouveau départ', ar:'بداية جديدة', es:'un nuevo comienzo', da:'en ny start', ur:'ایک نئی شروعات', de:"einen Neuanfang", uk:"новий початок", pl:"nowy początek", fa:'یک شروع تازه' },
  continueJourney:    { en:'Continue My Journey →', fr:'Continuer mon parcours →', ar:'← متابعة رحلتي', es:'Continuar mi viaje →', da:'Fortsæt min rejse →', ur:'← میرا سفر جاری رکھیں', de:"Weiter →", uk:"Продовжити →", pl:"Kontynuuj →", fa:'← ادامه سفرم' },
  actionPlanHeading:  { en:'✦ Your personalised action plan', fr:'✦ Votre plan d\'action personnalisé', ar:'✦ خطتك الشخصية', es:'✦ Tu plan de acción personalizado', da:'✦ Din personlige handlingsplan', ur:'✦ آپ کا ذاتی ایکشن پلان', de:"✦ Dein persönlicher Aktionsplan", uk:"✦ Ваш персональний план дій", pl:"✦ Twój spersonalizowany plan", fa:'✦ برنامه عمل شخصی شما' },
  openChapterLink:    { en:(c)=>`→ Open ${c}`, fr:(c)=>`→ Ouvrir ${c}`, ar:(c)=>`→ افتح ${c}`, es:(c)=>`→ Abrir ${c}`, da:(c)=>`→ Åbn ${c}`, ur:(c)=>`← ${c} کھولیں`, de:(c)=>`→ ${c} öffnen`, uk:(c)=>`→ Відкрити ${c}`, pl:(c)=>`→ Otwórz ${c}`, fa:(c)=>`← باز کردن ${c}` },
  xpEarnedProfile:    { en:'✦ +100 Viking Points earned for completing your profile', fr:'✦ +100 Points Viking gagnés pour avoir complété votre profil', ar:'✦ +100 نقطة فايكنج للحصول عليها بإكمال ملفك الشخصي', es:'✦ +100 Puntos Vikingo ganados por completar tu perfil', da:'✦ +100 Vikingpoint optjent for at færdiggøre din profil', ur:'✦ پروفائل مکمل کرنے پر +100 وائیکنگ پوائنٹس', de:"✦ +100 Wikingerpunkte für dein Profil", uk:"✦ +100 очок вікінга за профіль", pl:"✦ +100 punktów wikinga za profil", fa:'✦ +100 امتیاز وایکینگ برای تکمیل پروفایل' },
  wizStep:            { en:(s,t)=>`Step ${s} of ${t}`, fr:(s,t)=>`Étape ${s} sur ${t}`, ar:(s,t)=>`خطوة ${s} من ${t}`, es:(s,t)=>`Paso ${s} de ${t}`, da:(s,t)=>`Trin ${s} af ${t}`, ur:(s,t)=>`${t} میں سے ${s} قدم`, de:(s,t)=>`Schritt ${s} von ${t}`, uk:(s,t)=>`Крок ${s} з ${t}`, pl:(s,t)=>`Krok ${s} z ${t}`, fa:(s,t)=>`مرحله ${s} از ${t}` },
  wizPct:             { en:(p)=>`${p}% complete`, fr:(p)=>`${p}% terminé`, ar:(p)=>`${p}% مكتمل`, es:(p)=>`${p}% completado`, da:(p)=>`${p}% fuldført`, ur:(p)=>`${p}% مکمل`, de:(p)=>`${p}% erledigt`, uk:(p)=>`${p}% виконано`, pl:(p)=>`${p}% ukończono`, fa:(p)=>`${p}% کامل` },
  wizNoneSelected:    { en:'None selected yet', fr:'Rien sélectionné', ar:'لم تُحدَّد خيارات بعد', es:'Ninguno seleccionado', da:'Intet valgt endnu', ur:'ابھی کچھ منتخب نہیں', de:"Noch nichts ausgewählt", uk:"Поки нічого не обрано", pl:"Nic jeszcze nie wybrano", fa:'هنوز چیزی انتخاب نشده' },
  wizBack:            { en:'← Back', fr:'← Retour', ar:'→ السابق', es:'← Atrás', da:'← Tilbage', de:'← Zurück', uk:'← Назад', pl:'← Wstecz', ur:'→ پیچھے', fa:'→ بازگشت' },
  wizSkipForNow:      { en:'Skip for now', fr:'Passer pour l\'instant', ar:'تخطَّ الآن', es:'Omitir por ahora', da:'Spring over', de:'Überspringen', uk:'Пропустити', pl:'Pomiń', ur:'ابھی چھوڑیں', fa:'فعلاً رد کن' },
  wizChooseUpTo:      { en:(n)=>`— choose up to ${n}`, fr:(n)=>`— choisir jusqu'à ${n}`, ar:(n)=>`— اختر حتى ${n}`, es:(n)=>`— elige hasta ${n}`, da:(n)=>`— vælg op til ${n}`, de:(n)=>`— bis zu ${n} wählen`, uk:(n)=>`— виберіть до ${n}`, pl:(n)=>`— wybierz do ${n}`, ur:(n)=>`— زیادہ سے زیادہ ${n} منتخب کریں`, fa:(n)=>`— حداکثر ${n} انتخاب کنید` },
  wizSelectUpTo:      { en:(n)=>`✦ Select up to ${n} that apply`, fr:(n)=>`✦ Sélectionnez jusqu'à ${n} pertinents`, ar:(n)=>`✦ اختر حتى ${n} ينطبق عليك`, es:(n)=>`✦ Selecciona hasta ${n} que apliquen`, da:(n)=>`✦ Vælg op til ${n} der passer`, de:(n)=>`✦ Bis zu ${n} passende auswählen`, uk:(n)=>`✦ Оберіть до ${n} відповідних`, pl:(n)=>`✦ Zaznacz do ${n} pasujących`, ur:(n)=>`✦ زیادہ سے زیادہ ${n} متعلقہ منتخب کریں`, fa:(n)=>`✦ تا ${n} مورد مرتبط انتخاب کنید` },
  wizSelected:        { en:(n)=>`${n} selected`, fr:(n)=>`${n} sélectionné(s)`, ar:(n)=>`${n} محدد`, es:(n)=>`${n} seleccionado(s)`, da:(n)=>`${n} valgt`, ur:(n)=>`${n} منتخب`, de:(n)=>`${n} ausgewählt`, uk:(n)=>`${n} обрано`, pl:(n)=>`${n} wybrano`, fa:(n)=>`${n} انتخاب شد` },
  wizContinue:        { en:(n)=>`Continue${n > 0 ? ` (${n})` : ''} →`, fr:(n)=>`Continuer${n > 0 ? ` (${n})` : ''} →`, ar:(n)=>`← متابعة${n > 0 ? ` (${n})` : ''}`, es:(n)=>`Continuar${n > 0 ? ` (${n})` : ''} →`, da:(n)=>`Fortsæt${n > 0 ? ` (${n})` : ''} →`, ur:(n)=>`← جاری رکھیں${n > 0 ? ` (${n})` : ''}`, de:(n)=>`Weiter${n > 0 ? ` (${n})` : ''} →`, uk:(n)=>`Продовжити${n > 0 ? ` (${n})` : ''} →`, pl:(n)=>`Kontynuuj${n > 0 ? ` (${n})` : ''} →`, fa:(n)=>`← ادامه${n > 0 ? ` (${n})` : ''}` },
  searchHint:      { en:'Search chapters, topics, tasks — try "CPR", "a-kasse", "dental", "tax card"…', fr:'Rechercher chapitres, sujets, tâches — essayez « CPR », « a-kasse », « logement »…', ar:'ابحث في الفصول، الموضوعات، المهام — جرّب "CPR"، "a-kasse"، "سكن"…', es:'Busca capítulos, temas, tareas — prueba "CPR", "a-kasse", "vivienda"…', da:'Søg i kapitler, emner, opgaver — prøv "CPR", "a-kasse", "bolig"…', ur:'ابواب، موضوعات، کام تلاش کریں — "CPR"، "a-kasse"، "رہائش" آزمائیں…', de:"Suche Kapitel, Themen, Aufgaben — versuche \"CPR\", \"a-kasse\", \"Wohnung\"…", uk:"Шукайте розділи, теми, завдання — спробуйте \"CPR\", \"a-kasse\", \"житло\"…", pl:"Szukaj rozdziałów, tematów, zadań — spróbuj \"CPR\", \"a-kasse\", \"mieszkanie\"…", fa:'جستجوی فصل‌ها، موضوعات، وظایف — "CPR"، "a-kasse"، "مسکن" را امتحان کنید…' },
  searchNoResults: { en:(q)=>`No results for "${q}" — try different keywords`, fr:(q)=>`Aucun résultat pour « ${q} » — essayez d'autres mots-clés`, ar:(q)=>`لا نتائج لـ "${q}" — جرّب كلمات مختلفة`, es:(q)=>`Sin resultados para "${q}" — prueba otras palabras`, da:(q)=>`Ingen resultater for "${q}" — prøv andre søgeord`, ur:(q)=>`"${q}" کے لیے کوئی نتیجہ نہیں — مختلف الفاظ آزمائیں`, de:(q)=>`Keine Ergebnisse für "${q}" — andere Suchwörter versuchen`, uk:(q)=>`Немає результатів для "${q}" — спробуйте інші слова`, pl:(q)=>`Brak wyników dla "${q}" — spróbuj innych słów`, fa:(q)=>`نتیجه‌ای برای "${q}" پیدا نشد — کلمات دیگری امتحان کنید` },
  searchTypeChapter:{ en:'Chapter', fr:'Chapitre', ar:'فصل', es:'Capítulo', da:'Kapitel', ur:'باب', de:"Kapitel", uk:"Розділ", pl:"Rozdział", fa:'فصل' },
  searchTypeTopic:  { en:'Topic', fr:'Sujet', ar:'موضوع', es:'Tema', da:'Emne', ur:'موضوع', de:"Thema", uk:"Тема", pl:"Temat", fa:'موضوع' },
  searchTypeTask:   { en:'Task', fr:'Tâche', ar:'مهمة', es:'Tarea', da:'Opgave', ur:'کام', de:"Aufgabe", uk:"Завдання", pl:"Zadanie", fa:'وظیفه' },
  tlUrgent:         { en:'Urgent', fr:'Urgent', ar:'عاجل', es:'Urgente', da:'Haster', de:'Dringend', uk:'Терміново', pl:'Pilne', ur:'فوری', fa:'فوری' },
  tlDone:           { en:(d,t)=>`${d}/${t} done`, fr:(d,t)=>`${d}/${t} effectué`, ar:(d,t)=>`${d}/${t} منجز`, es:(d,t)=>`${d}/${t} listo`, da:(d,t)=>`${d}/${t} klaret`, de:(d,t)=>`${d}/${t} erledigt`, uk:(d,t)=>`${d}/${t} виконано`, pl:(d,t)=>`${d}/${t} wykonano`, ur:(d,t)=>`${d}/${t} مکمل`, fa:(d,t)=>`${d}/${t} انجام شد` },
  tl_tab_week1:     { en:'Week 1',  fr:'Semaine 1', ar:'الأسبوع 1', es:'Semana 1',  da:'Uge 1',    de:'Woche 1',  uk:'Тиждень 1', pl:'Tydzień 1', ur:'ہفتہ 1',  fa:'هفته ۱' },
  tl_tab_month1:    { en:'Month 1', fr:'Mois 1',    ar:'الشهر 1',   es:'Mes 1',     da:'Måned 1',  de:'Monat 1',  uk:'Місяць 1',  pl:'Miesiąc 1', ur:'مہینہ 1', fa:'ماه ۱'  },
  tl_tab_month3:    { en:'Month 3', fr:'Mois 3',    ar:'الشهر 3',   es:'Mes 3',     da:'Måned 3',  de:'Monat 3',  uk:'Місяць 3',  pl:'Miesiąc 3', ur:'مہینہ 3', fa:'ماه ۳'  },
  tl_tab_month6:    { en:'Month 6', fr:'Mois 6',    ar:'الشهر 6',   es:'Mes 6',     da:'Måned 6',  de:'Monat 6',  uk:'Місяць 6',  pl:'Miesiąc 6', ur:'مہینہ 6', fa:'ماه ۶'  },
  tl_tab_year1:     { en:'Year 1',  fr:'An 1',      ar:'السنة 1',   es:'Año 1',     da:'År 1',     de:'Jahr 1',   uk:'Рік 1',     pl:'Rok 1',     ur:'سال 1',   fa:'سال ۱'  },
  minUnit:          { en:'min',     fr:'min',       ar:'دقيقة',     es:'min',       da:'min',      de:'Min.',     uk:'хв',        pl:'min',       ur:'منٹ',     fa:'دقیقه'  },
};

const AnkommerDownloadHelper = (() => {
  const IN_APP_UA = /FBAN|FBAV|Instagram|Messenger|LinkedInApp|TikTok|Twitter|Snapchat|Line\/|Pinterest|GSA/i;
  const defaultGuidance = 'Open ankommer.org in Safari or Chrome, then try saving again.';

  const isIOS = () => {
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  };

  // Only true in-app webviews (Instagram, Messenger, TikTok, etc.) genuinely
  // cannot save a file. A normal browser, including iOS Safari and Android
  // Chrome, must fall through to the anchor download, never this guidance
  // (telling a Safari user to open Safari is a dead end).
  const needsBrowserGuidance = () =>
    IN_APP_UA.test(navigator.userAgent || '');

  const isTouchDevice = () => {
    try {
      return window.matchMedia('(pointer: coarse)').matches || window.isSheetLayout?.();
    } catch (_) {
      return navigator.maxTouchPoints > 0;
    }
  };

  const revokeObjectURLLater = (url) => {
    let done = false;
    let timer = null;

    const cleanup = () => {
      if (done) return;
      done = true;
      URL.revokeObjectURL(url);
      window.removeEventListener('pagehide', cleanup);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (timer) clearTimeout(timer);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') cleanup();
    };

    timer = setTimeout(cleanup, 60000);
    window.addEventListener('pagehide', cleanup, { once: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
  };

  const shareFile = async (blob, { safeFilename, type, title, text }) => {
    if (typeof File !== 'function' || !navigator.share || !navigator.canShare) {
      return { ok: false, reason: 'unavailable' };
    }

    let file;
    let canShareFiles = false;
    try {
      file = new File([blob], safeFilename, { type });
      canShareFiles = navigator.canShare({ files: [file] });
    } catch (_) {
      canShareFiles = false;
    }

    if (!canShareFiles) {
      try {
        const alt = new File([blob], safeFilename, { type: 'text/plain' });
        if (navigator.canShare({ files: [alt] })) {
          file = alt;
          canShareFiles = true;
        }
      } catch (_) {}
    }

    if (!canShareFiles) return { ok: false, reason: 'unavailable' };

    try {
      await navigator.share({ files: [file], title: title || safeFilename, text: text || '' });
      return { ok: true, method: 'share' };
    } catch (err) {
      if (err?.name === 'AbortError') return { ok: false, reason: 'cancelled' };
      return { ok: false, reason: 'failed' };
    }
  };

  const triggerAnchorDownload = (blob, safeFilename) => {
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = safeFilename;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      revokeObjectURLLater(url);
      return true;
    } catch (_) {
      return false;
    }
  };

  const copyWithTextarea = (payloadText) => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = payloadText;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-1000px';
      textarea.style.left = '-1000px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const copied = document.execCommand && document.execCommand('copy');
      textarea.remove();
      return !!copied;
    } catch (_) {
      return false;
    }
  };

  const copyText = async (payloadText) => {
    if (!payloadText) return false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(payloadText);
        return true;
      }
    } catch (_) {}
    return copyWithTextarea(payloadText);
  };

  const showManualCopyPanel = (payloadText) => {
    if (!payloadText) return false;
    try {
      document.getElementById('ankommer-manual-copy')?.remove();

      const panel = document.createElement('div');
      panel.id = 'ankommer-manual-copy';
      panel.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;padding:14px;background:#fff;color:#1f2937;border:1px solid rgba(0,0,0,0.18);border-radius:8px;box-shadow:0 12px 32px rgba(0,0,0,0.22);font:14px/1.4 system-ui,sans-serif;';

      const message = document.createElement('p');
      message.textContent = 'Your plan is shown below. Copy it somewhere safe before closing this page.';
      message.style.cssText = 'margin:0 0 10px;font-weight:600;';

      const textarea = document.createElement('textarea');
      textarea.value = payloadText;
      textarea.setAttribute('readonly', '');
      textarea.style.cssText = 'width:100%;height:150px;box-sizing:border-box;margin:0 0 10px;padding:8px;font:12px/1.4 ui-monospace,monospace;';

      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = 'Close';
      close.style.cssText = 'padding:8px 12px;border:0;border-radius:6px;background:#2e6da4;color:#fff;font-weight:700;';
      close.addEventListener('click', () => panel.remove());

      panel.append(message, textarea, close);
      document.body.appendChild(panel);
      textarea.focus();
      textarea.select();
      return true;
    } catch (_) {
      return false;
    }
  };

  const download = async (blob, {
    filename,
    mimeType,
    title,
    text,
    copyText: fallbackCopyText,
    guidanceMessage
  } = {}) => {
    const safeFilename = filename || 'download';
    const type = mimeType || blob.type || 'application/octet-stream';
    const isTouch = isTouchDevice();

    // Prefer Web Share only on touch devices; on a laptop keep the direct
    // download (a.download works there and a share sheet would be a regression).
    // Desktop: a direct file download is the clean, expected behavior.
    if (!isTouch) {
      if (triggerAnchorDownload(blob, safeFilename)) return { ok: true, method: 'download' };
      return { ok: false, reason: 'guidance', message: guidanceMessage || defaultGuidance };
    }

    // Touch: Web Share first (best on iOS and Android, offers Save to Files).
    const shared = await shareFile(blob, { safeFilename, type, title, text });
    if (shared.ok || shared.reason === 'cancelled') return shared;

    // Share unavailable or failed. Prefer a copy fallback for text payloads (the
    // plan), since a.download is unreliable on iOS and would be a jarring extra
    // step. This guarantees the user keeps their data with no error and no
    // redundant double action.
    if (fallbackCopyText) {
      if (await copyText(fallbackCopyText)) return { ok: true, method: 'copy' };
      if (showManualCopyPanel(fallbackCopyText)) return { ok: true, method: 'manual-copy' };
    }

    // No copy payload (e.g. the calendar .ics) or copy was blocked: the anchor
    // download is the next best thing (on iOS an .ics opens into the Calendar
    // app, which is what the user wants there).
    if (triggerAnchorDownload(blob, safeFilename)) return { ok: true, method: 'download' };

    if (needsBrowserGuidance()) {
      return { ok: false, reason: 'guidance', message: guidanceMessage || defaultGuidance };
    }
    return {
      ok: false,
      reason: 'failed',
      message: guidanceMessage || 'Could not save your plan here. Please copy it before closing this page.'
    };
  };

  return { download };
})();
window.AnkommerDownloadHelper = AnkommerDownloadHelper;
const t_ = (key, lang, ...args) => {
  const val = UI_T[key]?.[lang] || UI_T[key]?.en;
  return typeof val === 'function' ? val(...args) : (val || '');
};
/* ── SAFE STORAGE HELPERS ──────────────────────────── */
// Guards against corrupted/tampered localStorage values crashing the app
const safeParseJSON = (str, fallback) => {
  try { const r = JSON.parse(str); return r ?? fallback; } catch (e) { return fallback; }
};
const plainObject = value => value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype ? value : {};
const safeGetJSON = (key, fallback) =>
  safeParseJSON(safeGetItem(key), fallback);

// Guards against localStorage quota exceeded errors
const safeSetItem = (key, value) => {
  try { localStorage.setItem(key, value); return true; }
  catch (e) { return false; } // quota exceeded or storage denied
};

// Safari private mode + disabled-storage browsers throw on read too —
// every direct localStorage read in this file goes through this helper now
const safeGetItem = (key, fallback = null) => {
  try { return localStorage.getItem(key) ?? fallback; } catch (e) { return fallback; }
};
// Mirror of safeSetItem for deletions: Safari private mode and disabled
// storage throw on removeItem too, so every deletion goes through here.
const safeRemoveItem = (key) => {
  try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
};

/* ══════════════════════════════════════════════════════
   PROGRESS: auto-saved locally, with one-tap Start over
   ──────────────────────────────────────────────────────
   Progress lives in localStorage and saves itself as the user
   goes. There is no export or import: the only control is
   "Start over", which clears the journey (points, tasks, wizard,
   roadmap) while keeping language, theme and Björn chat.
   No backend, no account, no cost.
══════════════════════════════════════════════════════ */
// The exact keys "Start over" clears. Preferences (lang, theme),
// housekeeping (pwa_dismissed, last_visit, global counters) and the
// Björn chat history are deliberately NOT in this list.
const JOURNEY_RESET_KEYS = [
  'ankommer_xp',
  'ankommer_tasks',
  'ankommer_tl_tasks',
  'ankommer_wizard',
  'ankommer_profile',
  'ankommer_roadmap_profile',
  'ankommer_roadmap_dismissed',
  'ankommer_ratings'
];

const RESET_FLAG = 'ankommer_reset_done';

// Wipe the journey, then reload to a fresh home. A one-shot sessionStorage
// flag survives the reload so the "Starting fresh" toast can show once the
// new page has booted (a toast fired before reload would never appear).
const resetJourney = () => {
  JOURNEY_RESET_KEYS.forEach(k => safeRemoveItem(k));
  try { sessionStorage.setItem(RESET_FLAG, '1'); } catch (_) {}
  try {
    if (window.location.hash) {
      // Drop the #chapter-N hash so we land on a clean home view.
      window.location.href = window.location.pathname + window.location.search;
    } else {
      window.location.reload();
    }
  } catch (_) {
    window.location.reload();
  }
};
window.resetJourney = resetJourney;

// Footer "Start over" button + its on-brand confirm dialog.
const initProgressReset = () => {
  // Post-reset toast: show once, after the fresh page has settled. Everything
  // is deferred into the timeout and individually guarded, so an init-time
  // hiccup (i18n or App not ready yet) can never swallow the toast or strand
  // the flag. The flag is cleared inside the timeout, right before showing.
  try {
    if (sessionStorage.getItem(RESET_FLAG)) {
      setTimeout(() => {
        try { sessionStorage.removeItem(RESET_FLAG); } catch (_) {}
        let doneMsg = 'Starting fresh';
        try { const m = i18n.t('footer_progress_reset_done'); if (m) doneMsg = m; } catch (_) {}
        try { if (window.App && App.showToast) App.showToast(doneMsg, 'success'); } catch (_) {}
      }, 600);
    }
  } catch (_) {}

  const btn = document.getElementById('progress-reset-btn');
  if (!btn) return;

  let overlay = null;
  let trap = null;
  let escHandler = null;

  const closeDialog = () => {
    if (!overlay) return;
    if (trap) { trap.deactivate(); trap = null; }
    if (escHandler) { document.removeEventListener('keydown', escHandler, true); escHandler = null; }
    overlay.remove();
    overlay = null;
    try { btn.focus(); } catch (_) {}
  };

  const openDialog = () => {
    if (overlay) return;
    const tr = (k, fb) => { const v = i18n.t(k); return v && v !== k ? v : fb; };

    overlay = document.createElement('div');
    overlay.className = 'reset-overlay';
    overlay.innerHTML =
      '<div class="reset-backdrop" data-reset-cancel></div>' +
      '<div class="reset-dialog" role="dialog" aria-modal="true" ' +
      'aria-labelledby="reset-dialog-title" aria-describedby="reset-dialog-body">' +
      '<h2 id="reset-dialog-title" class="reset-dialog-title"></h2>' +
      '<p id="reset-dialog-body" class="reset-dialog-body"></p>' +
      '<div class="reset-dialog-actions">' +
      '<button type="button" class="reset-btn reset-btn-cancel" data-reset-cancel></button>' +
      '<button type="button" class="reset-btn reset-btn-confirm"></button>' +
      '</div></div>';

    // Text via textContent only: never inject translation strings as HTML.
    overlay.querySelector('.reset-dialog-title').textContent = tr('footer_progress_reset_title', 'Start over?');
    overlay.querySelector('.reset-dialog-body').textContent  = tr('footer_progress_reset_body', 'This clears your progress on this device. Your language, theme and Björn chat stay. This cannot be undone.');
    const cancelBtn = overlay.querySelector('.reset-btn-cancel');
    const confirmBtn = overlay.querySelector('.reset-btn-confirm');
    cancelBtn.textContent = tr('footer_progress_reset_cancel', 'Cancel');
    confirmBtn.textContent = tr('footer_progress_reset_confirm', 'Start over');

    overlay.querySelectorAll('[data-reset-cancel]').forEach(el =>
      el.addEventListener('click', closeDialog)
    );
    confirmBtn.addEventListener('click', () => {
      confirmBtn.disabled = true;
      cancelBtn.disabled = true;
      resetJourney();
    });

    document.body.appendChild(overlay);

    // Focus trap. FocusTrap wires Escape via onEscape; the capture-phase
    // listener is a fallback in case focus ever lands outside the trap.
    trap = FocusTrap(overlay, { onEscape: closeDialog });
    trap.activate(btn);
    escHandler = (e) => { if (e.key === 'Escape') { e.preventDefault(); closeDialog(); } };
    document.addEventListener('keydown', escHandler, true);

    // Default focus on Cancel: the safe choice for a destructive action.
    setTimeout(() => { try { cancelBtn.focus(); } catch (_) {} }, 0);
  };

  btn.addEventListener('click', openDialog);
};

/* ── APP STATE ─────────────────────────────────────── */
const AppState = {
  xp: (() => { const n = parseInt(safeGetItem('ankommer_xp', '0'), 10); return Number.isFinite(n) ? Math.max(0, n) : 0; })(),
  completedTasks: plainObject(safeGetJSON('ankommer_tasks', {})),
  currentChapter: null,
  wizardDone: !!safeGetItem('ankommer_wizard'),
  profile: safeGetJSON('ankommer_profile', {}),
};

/* ══════════════════════════════════════════════════════
   FOCUS TRAP — accessibility for modals/dialogs
   Returns a handler obj: { activate(triggerEl), deactivate() }
   - Tab/Shift+Tab cycles focus inside `container`
   - Escape calls onEscape() if provided
   - Restores focus to the element that opened the modal
══════════════════════════════════════════════════════ */
const FocusTrap = (container, { onEscape } = {}) => {
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let lastFocused = null;
  let keyHandler = null;
  let focusHandler = null;

  const isVisible = el => !el.closest('[hidden], .hidden') &&
    (el.checkVisibility ? el.checkVisibility() : el.getClientRects().length > 0);
  const getFocusable = () => [...container.querySelectorAll(FOCUSABLE)].filter(isVisible);

  return {
    activate: (triggerEl) => {
      lastFocused = triggerEl || document.activeElement;
      keyHandler = (e) => {
        if (e.key === 'Escape' && onEscape && !e.defaultPrevented) {
          if (e.target.matches('[role="combobox"][aria-expanded="true"]')) return;
          e.preventDefault();
          onEscape(e);
          return;
        }
        if (e.key !== 'Tab') return;
        const items = getFocusable();
        if (!items.length) return;
        const first = items[0];
        const last  = items[items.length - 1];
        const outside = !container.contains(document.activeElement) || document.activeElement === container;
        if (outside) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus();
        }
      };
      focusHandler = e => {
        if (!container.contains(e.target) && !e.target.closest('#toast-container')) {
          getFocusable()[0]?.focus({ preventScroll: true });
        }
      };
      document.addEventListener('keydown', keyHandler, true);
      document.addEventListener('focusin', focusHandler, true);
    },
    deactivate: () => {
      if (keyHandler) document.removeEventListener('keydown', keyHandler, true);
      if (focusHandler) document.removeEventListener('focusin', focusHandler, true);
      keyHandler = null;
      focusHandler = null;
      // Restore focus to whatever opened us. A control that is still coming back into view
      // cannot take focus yet (with reduced motion every change of visibility is a very short
      // transition), so when the first try does not land, try again once it has been drawn.
      const back = lastFocused;
      lastFocused = null;
      const restore = () => {
        try {
          if (back?.isConnected && !back.closest('[inert]')) back.focus({ preventScroll: true });
        } catch (_) {}
      };
      restore();
      if (back && document.activeElement !== back) {
        let tries = 0;
        const retry = () => {
          const at = document.activeElement;
          if (at && at !== document.body && !container.contains(at)) return; // landed, or the reader moved on
          restore();
          if (document.activeElement !== back && ++tries < 10) requestAnimationFrame(retry);
        };
        requestAnimationFrame(retry);
      }
    }
  };
};

// Expose so bjorn.js (separate file) can use it
window.FocusTrap = FocusTrap;

const ScrollLock = (() => {
  const owners = new Set();
  let y = 0;
  const clearStyles = () => {
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.insetInline = '';
    document.body.style.width = '';
  };
  return {
    lock: owner => {
      if (owners.has(owner)) return;
      if (!owners.size) {
        y = window.scrollY || document.documentElement.scrollTop || 0;
        document.body.style.position = 'fixed';
        document.body.style.top = `${-y}px`;
        document.body.style.insetInline = '0';
        document.body.style.width = '100%';
      }
      owners.add(owner);
    },
    unlock: owner => {
      owners.delete(owner);
      if (!owners.size) {
        clearStyles();
        window.scrollTo({ top: y, behavior: 'instant' });
      }
    },
    clear: ({ restore = false } = {}) => {
      owners.clear();
      clearStyles();
      if (restore) window.scrollTo({ top: y, behavior: 'instant' });
    }
  };
})();
window.ScrollLock = ScrollLock;

const Isolate = (() => {
  const changed = [];
  const skip = el => el.matches('script, style, #mobile-overlay, #toast-container, #loader');
  const off = () => {
    changed.splice(0).reverse().forEach(item => {
      if ('inert' in item.el) item.el.inert = item.inert;
      if (item.aria === null) item.el.removeAttribute('aria-hidden');
      else item.el.setAttribute('aria-hidden', item.aria);
    });
  };
  return {
    on: el => {
      off();
      let node = el;
      while (node && node !== document.body) {
        const parent = node.parentElement;
        if (!parent) break;
        [...parent.children].forEach(sibling => {
          if (sibling === node || skip(sibling) || sibling.inert || sibling.getAttribute('aria-hidden') === 'true') return;
          const item = { el: sibling, inert: !!sibling.inert, aria: sibling.getAttribute('aria-hidden') };
          if ('inert' in sibling) sibling.inert = true;
          else sibling.setAttribute('aria-hidden', 'true');
          changed.push(item);
        });
        node = parent;
      }
    },
    off
  };
})();
window.Isolate = Isolate;

const Layer = (() => {
  const registrations = new Map();
  let current = null;
  let backPending = false;
  let afterBack = [];
  let closeSeq = 0;
  // A reload keeps history state; a mark left from before it would point at a sheet that is not open.
  if (history.state && (history.state.ankLayer || history.state.ankClosed)) {
    const fresh = { ...history.state };
    delete fresh.ankLayer;
    delete fresh.ankClosed;
    history.replaceState(fresh, '', location.href);
  }
  const setExpanded = (name, value) => {
    document.querySelectorAll(`[data-open="${name}"]`).forEach(el => el.setAttribute('aria-expanded', value ? 'true' : 'false'));
  };
  // A sheet closed by its own controls (not by Back) still owns the history entry it pushed.
  // Mark that entry as spent, then step back off it once the current task is done, so Back
  // never lands on an entry that changes nothing. Anything that navigates in the same task
  // (opening a chapter, opening another sheet) reuses the spent entry instead.
  const clearHistoryMark = name => {
    if (history.state?.ankLayer !== name) return;
    const state = { ...(history.state || {}) };
    delete state.ankLayer;
    const token = ++closeSeq;
    state.ankClosed = token;
    history.replaceState(state, '', location.href);
    setTimeout(() => {
      if (history.state?.ankClosed !== token || current) return;
      if (window.__chapterOpening && window.__chapterOpening === _chapterNavigation) return;
      backPending = true;
      setTimeout(() => { if (backPending) { backPending = false; afterBack.splice(0).forEach(run => run()); } }, 3000);
      history.back();
    }, 0);
  };
  const markOpen = name => {
    if (history.state?.ankLayer === name) return;
    const state = { ...(history.state || {}), ankLayer: name };
    if (state.ankClosed) {
      delete state.ankClosed;
      history.replaceState(state, '', location.href);
    } else {
      history.pushState(state, '', location.href);
    }
  };
  const open = (name, { el, close, reopen, scrim = true } = {}) => {
    if (current?.name === name) return;
    window.closeLangMenu?.();
    if (current) current.close?.();
    registrations.set(name, { el, close, reopen, scrim });
    if (backPending) afterBack.push(() => { if (current?.name === name) markOpen(name); });
    else markOpen(name);
    current = { name, el, close, scrim };
    ScrollLock.lock(name);
    Isolate.on(el);
    if (scrim) document.getElementById('mobile-overlay')?.classList.add('visible');
    document.body.dataset.layer = name;
    setExpanded(name, true);
  };
  const closed = name => {
    if (current?.name !== name) return;
    const hadScrim = current.scrim;
    current = null;
    Isolate.off();
    ScrollLock.unlock(name);
    if (hadScrim) document.getElementById('mobile-overlay')?.classList.remove('visible');
    if (document.body.dataset.layer === name) delete document.body.dataset.layer;
    setExpanded(name, false);
    clearHistoryMark(name);
  };
  const reset = () => {
    if (current) current.close?.();
    Isolate.off();
    ScrollLock.clear({ restore: false });
    document.getElementById('mobile-overlay')?.classList.remove('visible');
    delete document.body.dataset.layer;
    document.querySelectorAll('[data-open][aria-expanded="true"]').forEach(el => el.setAttribute('aria-expanded', 'false'));
  };
  const closeTop = () => current?.close?.();
  window.addEventListener('popstate', event => {
    if (backPending) {
      backPending = false;
      afterBack.splice(0).forEach(run => run());
      return;
    }
    const nextName = event.state?.ankLayer;
    if (current) {
      if (current.name !== nextName) current.close?.();
    } else if (nextName) {
      registrations.get(nextName)?.reopen?.();
    }
  });
  return { open, closed, reset, closeTop };
})();
window.Layer = Layer;

/* ── XP RANKS ──────────────────────────────────────── */
/* `label` was originally Danish-only and shown to users in every locale.
   Now each rank carries a per-language label; helpers below pick the
   right one based on window.currentLang. */
const XP_RANKS = [
  { min:0,    en:'Newcomer',     fr:'Nouveau venu',  ar:'وافد جديد',     es:'Recién llegado',  da:'Nybegynder',       de:'Neuankömmling',  uk:'Новачок',     pl:'Nowicjusz',     ur:'نووارد',        fa:'تازه‌وارد' },
  { min:100,  en:'Settler',      fr:'Installé',      ar:'مستقر',         es:'Asentado',        da:'Indvandrer',       de:'Siedler',        uk:'Оселений',     pl:'Osadnik',       ur:'آباد',         fa:'ساکن' },
  { min:300,  en:'Resident',     fr:'Résident',      ar:'مقيم',          es:'Residente',       da:'Bosiddende',       de:'Bewohner',       uk:'Резидент',     pl:'Rezydent',      ur:'مقیم',         fa:'مقیم' },
  { min:600,  en:'Dane at Heart',fr:'Danois de cœur',ar:'دنماركي القلب', es:'Danés de corazón',da:'Dansker i Sjælen', de:'Däne im Herzen', uk:'Данець у душі', pl:'Duńczyk sercem',ur:'دل سے ڈینش',    fa:'دانمارکی در دل' },
];
/* Pick the active-language label for a rank object */
const xpRankLabel = (rank) => rank[window.currentLang || 'en'] || rank.en || rank.label || '';

/* ══════════════════════════════════════════════════════
   i18n — TRANSLATION ENGINE
══════════════════════════════════════════════════════ */
/* Per-language home title + tagline used by updatePageTitle() so the
   browser tab + history entry stay in sync with the active language and
   the navigation state (home vs. chapter). Values match the natural
   marketing copy in each locale — kept inline rather than minted as
   data-i18n keys because they're only used here. */
const PAGE_TITLE_I18N = {
  en: { home: 'Moving to Denmark in 2026 — The Complete Guide | ANKOMMER',
        tagline: 'Moving to Denmark' },
  fr: { home: "S'installer au Danemark en 2026 — Le Guide Complet | ANKOMMER",
        tagline: "S'installer au Danemark" },
  ar: { home: 'الانتقال إلى الدنمارك في 2026 — الدليل الكامل | ANKOMMER',
        tagline: 'الانتقال إلى الدنمارك' },
  es: { home: 'Mudarse a Dinamarca en 2026 — La Guía Completa | ANKOMMER',
        tagline: 'Mudarse a Dinamarca' },
  da: { home: 'Flytte til Danmark i 2026 — Den Komplette Guide | ANKOMMER',
        tagline: 'Flytte til Danmark' },
  de: { home: 'Nach Dänemark ziehen 2026 — Der vollständige Leitfaden | ANKOMMER',
        tagline: 'Nach Dänemark ziehen' },
  uk: { home: 'Переїзд до Данії у 2026 — Повний посібник | ANKOMMER',
        tagline: 'Переїзд до Данії' },
  pl: { home: 'Przeprowadzka do Danii w 2026 — Kompletny przewodnik | ANKOMMER',
        tagline: 'Przeprowadzka do Danii' },
  ur: { home: 'ڈنمارک منتقلی 2026 — مکمل گائیڈ | ANKOMMER',
        tagline: 'ڈنمارک منتقلی' },
  fa: { home: 'مهاجرت به دانمارک در ۲۰۲۶ — راهنمای کامل | ANKOMMER',
        tagline: 'مهاجرت به دانمارک' },
};
/* Recompute and apply <title> based on active language + current state.
   Called from setLang (lang change), scrollToTop (home navigation), and
   chapter render (chapter open). Without this the title was set on
   chapter open and never updated again — a Polish user navigating
   home or switching language would still see "Before You Land —
   ANKOMMER" in their browser tab. */
window.updatePageTitle = () => {
  const lang = window.currentLang || 'en';
  const t = PAGE_TITLE_I18N[lang] || PAGE_TITLE_I18N.en;
  const ch = (typeof AppState !== 'undefined' && AppState.currentChapter !== null)
    ? CHAPTERS?.[AppState.currentChapter]
    : null;
  if (ch) {
    const chTitle = ch.title[lang] || ch.title.en;
    document.title = `${chTitle} — ANKOMMER | ${t.tagline}`;
  } else {
    document.title = t.home;
  }
};

const i18n = {
  t: (key) => {
    const lang = window.currentLang || 'en';
    return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS['en'][key] || key;
  },
  applyAll: () => {
    const lang = window.currentLang || 'en';
    document.documentElement.lang = lang;
    document.documentElement.dir = ['ar','ur','fa'].includes(lang) ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      const val = i18n.t(key);
      if (val) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-clause]').forEach(el => {
      const val = i18n.t(el.dataset.i18nClause);
      if (val) el.textContent = firstClause(val);
    });
    document.querySelectorAll('#bjorn-quick .quick-btn[data-msg]').forEach(el => {
      el.dataset.msg = i18n.t(el.dataset.i18n + '_question');
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.dataset.i18nPlaceholder;
      const val = i18n.t(key);
      if (val) el.placeholder = val;
    });
    // Translate aria-label / title attributes via [data-i18n-aria] /
    // [data-i18n-title]. Screen-reader users on non-English langs
    // would otherwise hear English for every nav button.
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const key = el.dataset.i18nAria;
      const val = i18n.t(key);
      if (val) el.setAttribute('aria-label', val);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.dataset.i18nTitle;
      const val = i18n.t(key);
      if (val) el.setAttribute('title', val);
    });
  },
  setLang: (lang) => {
    window.currentLang = lang;
    const families = {ar:'Cairo:wght@400;600;700', fa:'Vazirmatn:wght@400;600;700', ur:'Noto+Nastaliq+Urdu:wght@400;700'};
    let face = document.getElementById('script-font');
    if (families[lang]) {
      if (!face) {
        face = document.createElement('link'); face.id = 'script-font'; face.rel = 'stylesheet';
        // In the guide the list of font files is kept for the next visit (guide.html, ankFonts).
        if (window.ankFonts) { const link = face; link.onload = () => window.ankFonts.listed(link, 1); }
        document.head.appendChild(face);
      }
      face.href = 'https://fonts.googleapis.com/css2?family=' + families[lang] + '&display=swap';
    }
    safeSetItem('ankommer_lang', lang);
    try { sessionStorage.setItem('ankommer_lang_now', lang); } catch (_) { /* private mode */ }
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(history.state, '', url);

    // Update html[lang] and html[dir] for screen readers + RTL
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', ['ar','ur','fa'].includes(lang) ? 'rtl' : 'ltr');
    // Re-derive document.title for the new language. Without this the
    // browser tab + history entry stayed in the previous language even
    // after a full UI translate (audit-flagged: "user sees site in PL
    // but tab title still 'Before You Land — ANKOMMER'").
    updatePageTitle();

    // Always close the lang dropdown after a switch — defensive against
    // future code paths that call setLang without going through the
    // pill click handler (e.g. URL ?lang=, deep link, programmatic).
    const sel = document.querySelector('.lang-selector');
    if (sel?.classList.contains('open')) {
      window.closeLangMenu?.();
    }

    document.querySelectorAll('.lang-btn').forEach(b => {
      const active = b.dataset.lang === lang;
      b.classList.toggle('active', active);
      // The lang-btn lives inside a role="menu" with role="menuitemradio"
      // children — for radios, ARIA uses aria-checked (not aria-pressed,
      // which is for toggle buttons). Audit caught the role/state mismatch.
      b.setAttribute('aria-checked', active ? 'true' : 'false');
    });
    i18n.applyAll();
    if (AppState.currentChapter !== null) renderChapter(AppState.currentChapter);
    // Wizard step label, question, options, and step-name suffix are all
    // language-derived. If the wizard is open while the user switches
    // language, re-render so its UI tracks (audit caught: step label
    // stayed "Step 1 of 6 · Timeline" in English while the rest of the
    // page rendered in Polish).
    if (typeof Wizard !== 'undefined' &&
        document.getElementById('wizard-overlay') &&
        !document.getElementById('wizard-overlay').classList.contains('hidden')) {
      Wizard.renderStep(wizardState?.step ?? 0);
    }
    renderChaptersPreview();
    RoadmapStrip.refresh();
    updateDailyFeed();
    // Refresh the XP rank label — it's per-language now
    if (typeof XPSystem !== 'undefined' && XPSystem.updateUI) XPSystem.updateUI();
    // Refresh the timeline feed — task labels and aria-labels are per-language
    if (typeof updateDailyFeed === 'function') updateDailyFeed();
    window.dispatchEvent(new CustomEvent('langChange', { detail: lang }));
  }
};

/* ══════════════════════════════════════════════════════
   ATMOSPHERE — Time of Day · Season · Rain
══════════════════════════════════════════════════════ */
const Atmosphere = {
  // Internal: live animation token so we can swap effects when weather changes
  _rafToken: null,
  _resizeBound: null,
  _condition: 'cloudy',
  _heroVisible: true,
  _motionPaused: false,
  _starsReady: false,
  _sun: null,
  _skyTimer: 0,

  init: () => {
    Atmosphere.setSky();
    Atmosphere.setSeason();
    const hero = document.getElementById('hero');
    const syncMotion = () => {
      const paused = document.hidden || !Atmosphere._heroVisible || document.body.classList.contains('app-active');
      hero?.classList.toggle('hero-motion-paused', paused);
      if (paused === Atmosphere._motionPaused) return;
      Atmosphere._motionPaused = paused;
      if (paused) Atmosphere.stopPrecip();
      else Atmosphere.applyEffect(Atmosphere._condition);
    };
    if (hero) {
      new IntersectionObserver(([entry]) => {
        Atmosphere._heroVisible = entry.isIntersecting;
        syncMotion();
      }).observe(hero);
      new MutationObserver(syncMotion).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    document.addEventListener('visibilitychange', syncMotion);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) Atmosphere.setSky(); });
    // Keep the weather picture static while the forecast loads.
    Atmosphere.applyEffect('cloudy');
    Atmosphere.fetchWeather();
    // Re-fetch every 30 minutes so a sunny morning becomes a wet afternoon
    // without needing a reload.
    setInterval(Atmosphere.fetchWeather, 30 * 60 * 1000);
  },

  setTimeOfDay: () => {
    const h = new Date().getHours();
    let time = 'night';
    if (h >= 6  && h < 10) time = 'morning';
    else if (h >= 10 && h < 17) time = 'day';
    else if (h >= 17 && h < 21) time = 'evening';
    document.documentElement.setAttribute('data-time', time);
    if ((time === 'night' || time === 'evening') && !Atmosphere._starsReady) {
      Atmosphere.generateStars();
      Atmosphere._starsReady = true;
    }
  },

  // The sky follows the Copenhagen clock, with the measured sunrise and sunset once the forecast
  // has them. One timer waits for the next change; there is no polling.
  setSky: () => {
    const root = document.documentElement;
    clearTimeout(Atmosphere._skyTimer);
    Atmosphere.setTimeOfDay();
    let now;
    try { now = window.ankSky(new Date(), Atmosphere._sun); } catch (e) { return; }
    if (root.dataset.sky !== now.sky) root.dataset.sky = now.sky;
    if ((now.sky === 'night' || now.sky === 'dusk') && !Atmosphere._starsReady) {
      Atmosphere.generateStars();
      Atmosphere._starsReady = true;
    }
    if (!root.classList.contains('sky-ready')) requestAnimationFrame(() => root.classList.add('sky-ready'));
    const marks = [now.rise - .75, now.rise + .75, now.set - .75, now.set + .75, 24 + now.rise - .75].filter(mark => mark > now.hour);
    const clock = new Date();
    const local = clock.getHours() + clock.getMinutes() / 60 + clock.getSeconds() / 3600;
    const hourMark = [6, 10, 17, 21, 30].find(mark => mark > local);
    const wait = Math.min(Math.min(...marks) - now.hour, hourMark - local) * 36e5;
    Atmosphere._skyTimer = setTimeout(Atmosphere.setSky, Math.max(1000, Math.ceil(wait) + 1000));
  },

  setSeason: () => {
    const m = new Date().getMonth() + 1;
    let season = 'winter';
    if (m >= 3 && m <= 5)  season = 'spring';
    else if (m >= 6 && m <= 8)  season = 'summer';
    else if (m >= 9 && m <= 11) season = 'autumn';
    document.documentElement.setAttribute('data-season', season);
  },

  // Open-Meteo current weather for Copenhagen — free, no key, supports CORS.
  // Falls back to "cloudy" silently on any failure so we never hang the UI.
  fetchWeather: async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      if (navigator.onLine === false) throw new TypeError('Offline');
      const url = 'https://api.open-meteo.com/v1/forecast' +
        '?latitude=55.6761&longitude=12.5683' +
        '&current=weather_code,is_day,temperature_2m' +
        '&daily=sunrise,sunset' +
        '&timezone=Europe%2FCopenhagen';
      const r = await fetch(url, { cache: 'no-store', signal: controller.signal });
      if (!r.ok) throw new Error('http ' + r.status);
      const j = await r.json();
      const code  = j?.current?.weather_code;
      const isDay = j?.current?.is_day === 1;
      const cond  = Atmosphere.classifyWMO(code);
      const sunrise = j?.daily?.sunrise?.[0], sunset = j?.daily?.sunset?.[0];
      const hours = stamp => { const m = /T(\d\d):(\d\d)/.exec(stamp || ''); return m ? +m[1] + m[2] / 60 : NaN; };
      if (Number.isFinite(hours(sunrise)) && Number.isFinite(hours(sunset))) {
        Atmosphere._sun = { [sunrise.slice(0, 10)]: [hours(sunrise), hours(sunset)] };
        Atmosphere.setSky();
      }
      Atmosphere._condition = cond;
      document.documentElement.setAttribute('data-weather', cond);
      document.documentElement.setAttribute('data-daypart', isDay ? 'day' : 'night');
      Atmosphere.applyEffect(cond);
    } catch {
      // Resume the same fallback after the hero becomes visible again.
      Atmosphere._condition = 'cloudy';
      document.documentElement.setAttribute('data-weather', 'cloudy');
      Atmosphere.applyEffect('cloudy');
    } finally {
      clearTimeout(timer);
    }
  },

  // WMO weather code → simplified condition class. WMO codes are documented
  // at https://open-meteo.com/en/docs (search "Weather variable documentation").
  classifyWMO: (c) => {
    // WMO: 0 clear, 1 mainly clear, 2 partly cloudy, 3 overcast.
    // For the hero look we treat "mainly clear" the same as "clear" so a
    // typical Danish "sunny but a few clouds" day shows the sun glow.
    if (c === 0 || c === 1) return 'clear';
    if (c === 2 || c === 3) return 'cloudy';
    if (c === 45 || c === 48) return 'fog';
    if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'rain';
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
    if (c >= 95 && c <= 99) return 'rain'; // thunderstorms render as heavy rain
    return 'cloudy';
  },

  // Clear the old canvas while CSS presents the current weather.
  applyEffect: () => { Atmosphere.stopPrecip(); },

  stopPrecip: () => {
    if (Atmosphere._rafToken) {
      cancelAnimationFrame(Atmosphere._rafToken);
      Atmosphere._rafToken = null;
    }
    const canvas = document.getElementById('rain-canvas');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  },

  generateStars: () => {
    const container = document.getElementById('hero-stars');
    if (!container || window.ANK_HOME) return;
    const count = 150;
    container.innerHTML = Array.from({ length: count }, () => {
      const x    = Math.random() * 100;
      const y    = Math.random() * 60;
      const size = Math.random() * 2 + 0.5;
      return `<div style="position:absolute;inset-inline-start:${x}%;top:${y}%;width:${size}px;height:${size}px;border-radius:var(--r-pill);background:rgba(255,255,255,${0.02+Math.random()*0.06})"></div>`;
    }).join('');


  }
};

/* ══════════════════════════════════════════════════════
   DARK MODE
══════════════════════════════════════════════════════ */
const ThemeManager = {
  init: () => {
    const saved = safeGetItem('ankommer_theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    ThemeManager.set(saved);

    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      ThemeManager.set(current === 'dark' ? 'light' : 'dark');
    });
  },
  set: (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    safeSetItem('ankommer_theme', theme);
    // Sync the OS-level theme-color (iOS Safari address bar, Android
    // Chrome status bar, PWA standalone titlebar) to the active theme.
    // Audit caught: the meta tag was hardcoded to #C60C30 (red), so the
    // Safari address bar stayed red even in dark mode and matched
    // neither colour scheme cleanly. Now the bar follows the bg.
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', theme === 'dark' ? '#0F1B2D' : '#F5F2EC');
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      // aria-pressed reflects "dark mode is currently active"
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.setAttribute('aria-label', i18n.t(theme === 'dark' ? 'theme_light' : 'theme_dark'));
    }
    // Keep the phone drawer's proxy theme button in sync (the nav toggle is
    // display:none on phones, so screen-reader users rely on this one for state).
    const railBtn = document.querySelector('.rail-theme-btn');
    if (railBtn) railBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    if (btn) btn.replaceChildren(Icons.svg('i-theme'));
    window.dispatchEvent(new CustomEvent('themeChange', { detail: theme }));
  }
};

/* ══════════════════════════════════════════════════════
   GAMIFICATION — XP & RANKS
══════════════════════════════════════════════════════ */
// XP changed while the store refused a write. It is kept on top of whatever
// the store or another tab says, and cleared once a write goes through.
let unsavedXp = 0;
const saveXp = (delta) => {
  const saved = safeSetItem('ankommer_xp', AppState.xp);
  unsavedXp = saved ? 0 : unsavedXp + delta;
  return saved;
};
const XPSystem = {
  add: (points, label) => {
    AppState.xp += points;
    const saved = saveXp(points);
    XPSystem.updateUI();
    if (label) App.showToast(`+${points} XP — ${label}`, 'success');
    return saved;
  },
  getRank: () => {
    const rank = [...XP_RANKS].reverse().find(r => AppState.xp >= r.min);
    return rank || XP_RANKS[0];
  },
  updateUI: () => {
    const xpDisplay = document.getElementById('xp-display');
    const xpFill    = document.getElementById('xp-fill');
    const xpRank    = document.getElementById('xp-rank');
    const navPct    = document.getElementById('nav-progress-pct');
    const navFill   = document.getElementById('nav-progress-fill');
    const xpMotivate = document.getElementById('xp-motivate');
    const footerXp  = document.getElementById('footer-xp');

    if (xpDisplay) xpDisplay.textContent = AppState.xp;
    if (footerXp) footerXp.innerHTML = `<span class="num">${AppState.xp}</span> ${i18n.t('xp_label')}`;

    const rank = XPSystem.getRank();
    const rankLabel = xpRankLabel(rank);
    if (xpRank) xpRank.textContent = rankLabel;

    // Progress within current rank
    const rankIndex = XP_RANKS.indexOf(rank);
    const nextRank  = XP_RANKS[rankIndex + 1];
    const pct = nextRank
      ? Math.min(100, ((AppState.xp - rank.min) / (nextRank.min - rank.min)) * 100)
      : 100;
    if (xpFill) xpFill.style.width = pct + '%';

    // "X XP to next rank" motivation + tooltip on rank badge
    if (xpMotivate) {
      if (nextRank) {
        const xpNeeded = nextRank.min - AppState.xp;
        const nextLabel = xpRankLabel(nextRank);
        xpMotivate.textContent = `${xpNeeded} ${i18n.t('xp_label')} → ${nextLabel}`;
        xpMotivate.style.display = '';
        // Tooltip on the rank badge itself
        if (xpRank) xpRank.title = i18n.t('xp_more').replace('{points}', AppState.xp).replace('{needed}', xpNeeded).replace('{rank}', nextLabel);
      } else {
        xpMotivate.textContent = i18n.t('xp_max');
        xpMotivate.style.display = '';
        if (xpRank) xpRank.title = i18n.t('xp_highest').replace('{points}', AppState.xp);
      }
    }

    // Overall task progress
    const allTasks = CHAPTERS.flatMap(c => c.checklist || []);
    const doneTasks = allTasks.filter(t => AppState.completedTasks[t.id]).length;
    const totalPct = allTasks.length ? Math.round((doneTasks / allTasks.length) * 100) : 0;
    if (navPct) navPct.textContent = totalPct + '%';
    if (navFill) navFill.style.width = totalPct + '%';
  }
};

/* ══════════════════════════════════════════════════════
   WIZARD — Perfect Edition
══════════════════════════════════════════════════════ */
let wizardState = { step: 0, answers: {}, direction: 'forward' };

/* Wizard step names — per-language so they don't show as English words
   wedged into otherwise-translated step labels. Indexed by step number
   (0..5) matching WIZARD_QUESTIONS order. */
const STEP_NAMES_I18N = {
  en: ['Timeline',     'Purpose',    'Location',     'Household',     'Passport',  'Concerns'],
  fr: ['Calendrier',   'Objectif',   'Lieu',         'Foyer',         'Passeport', 'Inquiétudes'],
  ar: ['الجدول الزمني', 'الغرض',      'الموقع',        'الأسرة',        'جواز السفر', 'المخاوف'],
  es: ['Calendario',   'Propósito',  'Ubicación',    'Hogar',         'Pasaporte', 'Preocupaciones'],
  da: ['Tidsplan',     'Formål',     'Placering',    'Husstand',      'Pas',       'Bekymringer'],
  de: ['Zeitplan',     'Zweck',      'Ort',          'Haushalt',      'Pass',      'Sorgen'],
  uk: ['Часова шкала', 'Мета',       'Місце',        'Сім’я',         'Паспорт',   'Хвилювання'],
  pl: ['Harmonogram',  'Cel',        'Lokalizacja',  'Gospodarstwo',  'Paszport',  'Obawy'],
  ur: ['ٹائم لائن',     'مقصد',      'مقام',          'گھرانہ',         'پاسپورٹ',   'فکریں'],
  fa: ['زمان‌بندی',    'هدف',        'موقعیت',       'خانوار',        'پاسپورت',   'نگرانی‌ها'],
};
const stepName = (idx) => {
  const lang = window.currentLang || 'en';
  return (STEP_NAMES_I18N[lang] || STEP_NAMES_I18N.en)[idx] || STEP_NAMES_I18N.en[idx] || '';
};

const Wizard = {

  _focusTrap: null,

  _escHandler: null,
  _advanceTimer: null,
  _focusFrame: null,

  open: () => {
    const overlay = document.getElementById('wizard-overlay');
    if (!overlay || !overlay.classList.contains('hidden')) return;
    const trigger = document.activeElement;
    overlay.classList.remove('hidden');
    Layer.open('wizard', { el: overlay, close: Wizard.close, reopen: Wizard.open });
    wizardState = { step: 0, answers: {}, direction: 'forward' };
    // Reset progress wrap visibility
    const pw = document.getElementById('wiz-progress-wrap');
    if (pw) pw.style.display = '';
    // Hide result
    const res = document.getElementById('wizard-result');
    if (res) res.classList.add('hidden');
    Wizard.renderStep(0);
    // Activate focus trap (Tab cycles inside modal)
    Wizard._focusTrap = FocusTrap(overlay, { onEscape: Wizard.close });
    Wizard._focusTrap.activate(trigger);
    // Belt-and-suspenders: the FocusTrap's keydown listener is scoped to
    // the overlay, so an ESC keypress while focus is on document.body
    // (which can happen mid-session) wouldn't reach it. Catch ESC at the
    // document scope while the wizard is open.
    Wizard._escHandler = (e) => {
      if (e.key === 'Escape' && !document.getElementById('wizard-overlay').classList.contains('hidden')) {
        e.preventDefault();
        Wizard.close();
      }
    };
    document.addEventListener('keydown', Wizard._escHandler);
    // Defer initial focus to first focusable element so screen readers announce it
    Wizard._focusFrame = requestAnimationFrame(() => {
      Wizard._focusFrame = null;
      const first = overlay.querySelector('button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      first?.focus({ preventScroll: true });
    });
  },

  close: () => {
    const overlay = document.getElementById('wizard-overlay');
    if (!overlay) return;
    clearTimeout(Wizard._advanceTimer);
    Wizard._advanceTimer = null;
    if (Wizard._focusFrame !== null) cancelAnimationFrame(Wizard._focusFrame);
    Wizard._focusFrame = null;
    Layer.closed('wizard');
    // Tear down focus trap and restore focus to opener
    Wizard._focusTrap?.deactivate();
    Wizard._focusTrap = null;
    // Remove document-scope ESC handler
    if (Wizard._escHandler) {
      document.removeEventListener('keydown', Wizard._escHandler);
      Wizard._escHandler = null;
    }
    overlay.classList.remove('closing');
    overlay.classList.add('hidden');
  },

  updateProgress: (stepIndex) => {
    const total = WIZARD_QUESTIONS.length;
    const pct = Math.round((stepIndex / total) * 100);

    const labelEl   = document.getElementById('wiz-step-label');
    const pctEl     = document.getElementById('wiz-pct-label');
    const fillEl    = document.getElementById('wiz-bar-fill');

    const _wl = window.currentLang || 'en';
    if (labelEl) labelEl.textContent = `${t_('wizStep', _wl, stepIndex + 1, total)} · ${stepName(stepIndex)}`;
    if (pctEl)   pctEl.textContent   = pct > 0 ? t_('wizPct', _wl, pct) : '';
    if (fillEl)  fillEl.style.width  = pct + '%';

    document.querySelectorAll('.wdot').forEach((dot, i) => {
      dot.classList.toggle('active', i === stepIndex);
      dot.classList.toggle('done',   i < stepIndex);
    });
  },

  renderStep: (stepIndex) => {
    clearTimeout(Wizard._advanceTimer);
    Wizard._advanceTimer = null;
    wizardState.step = stepIndex;
    const q = WIZARD_QUESTIONS[stepIndex];
    if (!q) return;

    const lang = window.currentLang || 'en';
    Wizard.updateProgress(stepIndex);

    const container = document.getElementById('wizard-questions');
    if (!container) return;

    // Restore previously selected values for this step
    const prevAnswers = wizardState.answers[q.id];
    const selectedSet = new Set(
      Array.isArray(prevAnswers) ? prevAnswers :
      prevAnswers ? [prevAnswers] : []
    );

    // Layout: single column when ≤4 options or multi-select
    const singleCol = q.options.length <= 4 || q.multi;

    const optionsHtml = q.options.map(opt => `
      <button class="wiz-opt${selectedSet.has(opt.value) ? ' selected' : ''}" data-value="${opt.value}" type="button">
        <span class="wiz-opt-icon">${opt.icon}</span>
        <span class="wiz-opt-text">${opt.label[lang] || opt.label.en}</span>
      </button>
    `).join('');

    const backHtml = stepIndex > 0
      ? `<button class="wiz-back-btn" id="wiz-back" type="button">${t_('wizBack', lang)}</button>`
      : '<div></div>';

    const navHtml = q.multi ? `
      <div class="wizard-nav">
        ${backHtml}
        <button class="wizard-skip" id="wiz-skip" type="button">${t_('wizSkipForNow', lang)}</button>
        <button class="wiz-next-btn" id="wiz-next" type="button" ${selectedSet.size === 0 ? 'disabled' : ''}>
          ${t_('wizContinue', lang, selectedSet.size)}
        </button>
      </div>
    ` : `
      <div class="wizard-nav">
        ${backHtml}
        <button class="wizard-skip" id="wiz-skip" type="button">${t_('wizSkipForNow', lang)}</button>
        <div></div>
      </div>
    `;

    const counterHtml = q.multi ? `
      <div class="wiz-select-counter" id="wiz-counter">
        <strong id="wiz-sel-text">${selectedSet.size === 0 ? t_('wizNoneSelected', lang) : t_('wizSelected', lang, selectedSet.size)}</strong>
        &nbsp;<span>${t_('wizChooseUpTo', lang, q.maxSelect)}</span>
      </div>
    ` : '';

    container.innerHTML = `
      <div class="wizard-q${wizardState.direction === 'back' ? ' wiz-back-dir' : ''}">
        <div class="wizard-q-icon">${q.icon}</div>
        <h2 class="wizard-q-title">${q.title[lang] || q.title.en}</h2>
        <p class="wizard-q-sub">${q.sub[lang] || q.sub.en}</p>
        ${q.multi ? `<div class="wizard-multi-hint">${t_('wizSelectUpTo', lang, q.maxSelect)}</div>` : ''}
        <div class="wizard-options${singleCol ? ' single-col' : ''}">
          ${optionsHtml}
        </div>
        ${counterHtml}
        ${navHtml}
      </div>
    `;

    const advance = (delay) => {
      clearTimeout(Wizard._advanceTimer);
      Wizard._advanceTimer = setTimeout(() => {
        wizardState.direction = 'forward';
        Wizard.nextStep();
      }, delay);
    };
    container.querySelector('.wiz-opt')?.focus({ preventScroll: true });

    // ── Bind option clicks ──────────────────────────────
    container.querySelectorAll('.wiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        clearTimeout(Wizard._advanceTimer);
        Wizard._advanceTimer = null;
        const val = btn.dataset.value;

        if (q.multi) {
          if (selectedSet.has(val)) {
            selectedSet.delete(val);
            btn.classList.remove('selected');
          } else if (selectedSet.size < q.maxSelect) {
            selectedSet.add(val);
            btn.classList.add('selected');
          }
          // Update counter + next button live
          const nextBtn = document.getElementById('wiz-next');
          const selText = document.getElementById('wiz-sel-text');
          const _ml = window.currentLang || 'en';
          if (selText) selText.textContent = selectedSet.size === 0
            ? t_('wizNoneSelected', _ml)
            : t_('wizSelected', _ml, selectedSet.size);
          if (nextBtn) {
            nextBtn.disabled = selectedSet.size === 0;
            nextBtn.textContent = t_('wizContinue', _ml, selectedSet.size);
          }
          // Auto-advance when max reached
          if (selectedSet.size >= q.maxSelect) {
            wizardState.answers[q.id] = [...selectedSet];
            advance(520);
          }
        } else {
          // Single select — highlight + auto-advance
          container.querySelectorAll('.wiz-opt').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          wizardState.answers[q.id] = val;
          advance(360);
        }
      });
    });

    document.getElementById('wiz-next')?.addEventListener('click', () => {
      wizardState.answers[q.id] = [...selectedSet];
      wizardState.direction = 'forward';
      Wizard.nextStep();
    });
    document.getElementById('wiz-back')?.addEventListener('click', () => {
      wizardState.direction = 'back';
      Wizard.renderStep(stepIndex - 1);
    });
    document.getElementById('wiz-skip')?.addEventListener('click', () => {
      // "Skip for now" = dismiss the whole wizard (matches user expectation
      // from the label). Per-question skipping is already possible by not
      // selecting an option and clicking the next-step control.
      Wizard.close();
    });
  },

  nextStep: () => {
    clearTimeout(Wizard._advanceTimer);
    Wizard._advanceTimer = null;
    const next = wizardState.step + 1;
    if (next >= WIZARD_QUESTIONS.length) {
      Wizard.showResult();
    } else {
      Wizard.renderStep(next);
    }
  },

  /* ─── Result Screen ─────────────────────────────── */
  showResult: () => {
    const lang = window.currentLang || 'en';
    const a = wizardState.answers;

    const alreadyDone = AppState.wizardDone || !!safeGetItem('ankommer_wizard');
    // Persist profile
    AppState.profile = a;
    safeSetItem('ankommer_profile', JSON.stringify(a));
    safeSetItem('ankommer_wizard', '1');
    AppState.wizardDone = true;

    // Award XP
    if (!alreadyDone) XPSystem.add(100, 'Completed your journey profile!');

    // Dispatch events
    window.dispatchEvent(new CustomEvent('profileSet', { detail: a }));
    window.dispatchEvent(new CustomEvent('wizardComplete', { detail: { answers: a } }));
    // Also save to roadmap storage key
    safeSetItem('ankommer_roadmap_profile', JSON.stringify({ answers: a }));
    if (typeof Bjorn !== 'undefined') Bjorn.setProfile(a);

    // Build content pieces
    const heroData   = Wizard.buildHero(a);
    const chips      = Wizard.buildChips(a);
    const priorities = Wizard.buildPriorities(a);
    const bjornNote  = Wizard.buildBjornNote(a);

    // Hide progress, clear questions
    const pwEl        = document.getElementById('wiz-progress-wrap');
    const questionsEl = document.getElementById('wizard-questions');
    const resultEl    = document.getElementById('wizard-result');
    if (pwEl)        pwEl.style.display = 'none';
    if (questionsEl) questionsEl.innerHTML = '';
    if (!resultEl)   return;

    resultEl.innerHTML = `
      <div class="result-hero">
        <div class="result-hero-emoji">${heroData.emoji}</div>
        <div class="result-hero-title">${heroData.title}</div>
        <div class="result-hero-sub">${heroData.sub}</div>
      </div>

      <div class="result-chips">
        ${chips.map((c, i) => `
          <span class="result-chip" style="animation-delay:${i * 0.06}s">
            <span>${c.icon}</span> ${c.label}
          </span>
        `).join('')}
      </div>

      <div class="result-priorities-wrap">
        <div class="result-priorities-heading">${t_('actionPlanHeading', lang)}</div>
        ${priorities.map((p, i) => `
          <div class="result-priority-item${p.chapterIndex !== undefined ? ' clickable' : ''}" ${p.chapterIndex !== undefined ? `onclick="openChapter(${p.chapterIndex}); Wizard.close();" title="${p.chapter}"` : ''}>
            <div class="priority-badge p${i + 1}">${i + 1}</div>
            <div class="result-priority-body">
              <div class="result-priority-name">${p.title}</div>
              <div class="result-priority-desc">${p.desc}</div>
              ${p.chapter ? `<div class="result-priority-chapter">${t_('openChapterLink', lang, p.chapter)}</div>` : ''}
            </div>
            ${p.chapterIndex !== undefined ? '<div class="result-priority-arrow">›</div>' : ''}
          </div>
        `).join('')}
      </div>

      <div class="result-bjorn-card">
        <div class="result-bjorn-avatar" aria-hidden="true">🛡️</div>
        <div>
          <span class="result-bjorn-label">${t_('bjornSays', lang)}</span>
          <p class="result-bjorn-text">${bjornNote}</p>
        </div>
      </div>

      <div class="result-xp-strip">${t_('xpEarnedProfile', lang)}</div>

      <div class="result-ctas">
        <button class="btn-primary" id="wiz-start">${TRANSLATIONS[lang]?.wiz_result_cta || 'Start My Journey'} →</button>
        <button class="result-bjorn-btn" id="wiz-bjorn">💬 ${TRANSLATIONS[lang]?.wiz_result_bjorn || 'Chat with Bjørn'}</button>
      </div>
    `;

    resultEl.classList.remove('hidden');
    resultEl.querySelector('button')?.focus({ preventScroll: true });
    launchConfetti();

    document.getElementById('wiz-start')?.addEventListener('click', () => {
      Wizard.close();
      goWeek1();
    });
    document.getElementById('wiz-bjorn')?.addEventListener('click', () => {
      Wizard.close();
      if (typeof Bjorn !== 'undefined') Bjorn.open();
    });
  },

  /* ─── Content builders ───────────────────────────── */
  buildHero: (a) => {
    if (a.timing === 'just_arrived') return {
      emoji: '🛬',
      title: 'Your Denmark Roadmap',
      sub: 'Your personalised roadmap is ready. Let\'s get you settled — step by step.'
    };
    if (a.timing === 'settling') return {
      emoji: '🏠',
      title: 'Your Roadmap is Ready',
      sub: 'You\'re finding your footing. Here\'s exactly what to tackle next.'
    };
    if (a.timing === 'established') return {
      emoji: '⭐',
      title: 'Time to Level Up',
      sub: 'You\'re already here — let\'s make sure everything is properly sorted.'
    };
    if (a.timing === 'pre_arrival') return {
      emoji: '✈️',
      title: 'Your Pre-Arrival Plan',
      sub: 'Getting ahead before you land. Smart. Here\'s your preparation roadmap.'
    };
    return {
      emoji: '✨',
      title: 'Your Denmark Roadmap',
      sub: 'Personalised to your unique journey. Let\'s go.'
    };
  },

  buildChips: (a) => {
    const chips = [];
    const maps = {
      timing:   { just_arrived:'Just arrived', settling:'1–3 months in', established:'3+ months here', pre_arrival:'Pre-arrival' },
      reason:   { work:'Working', study:'Studying', love:'Partner/Family', startup:'Entrepreneur', nomad:'Remote worker', asylum:'§7 protection status' },
      location: { cph:'Copenhagen', aarhus:'Aarhus', odense:'Odense', aalborg:'Aalborg', small:'Smaller town', undecided:'Location TBD' },
      family:   { solo:'Solo', couple:'With partner', family_small:'Young family', family_school:'School-age kids', extended:'Extended family' },
      passport: { eu:'EU citizen', work_permit:'Work permit', student_visa:'Student visa', family_reunification:'Family reunification', refugee:'§7 protection status' },
    };
    const icons = { timing:'✈️', reason:'🎯', location:'📍', family:'👤', passport:'🛂' };
    Object.entries(maps).forEach(([key, labels]) => {
      const val = a[key];
      if (val && labels[val]) chips.push({ icon: icons[key], label: labels[val] });
    });
    return chips;
  },

  buildPriorities: (a) => {
    const p = [];

    if (a.timing === 'just_arrived' || a.timing === 'settling') {
      p.push({ title:'Register your address', desc:'borger.dk or Borgerservice — the absolute first step. Everything else depends on this.', chapter:'Chapter 2: First 72 Hours', chapterIndex:1 });
      p.push({ title:'Get your CPR number', desc:'Your Civil Registration number — required for doctors, banks, tax, phone contracts, everything.', chapter:'Chapter 2: First 72 Hours', chapterIndex:1 });
      p.push({ title:'Activate MitID & set up e-Boks', desc:'Your digital identity and official mail. Missing a letter from SKAT can be very costly.', chapter:'Chapter 2: First 72 Hours', chapterIndex:1 });
    }
    if (a.timing === 'pre_arrival') {
      if (a.passport !== 'eu' && a.passport !== 'nordic') p.push({ title:'Apply for your visa / residence permit', desc:'Start today at newtodenmark.dk — processing takes 1–4 months. Don\'t book a one-way ticket yet.', chapter:'Chapter 1: Before You Land', chapterIndex:0 });
      p.push({ title:'Start your housing search now', desc:'BoligPortal.dk and Lejebolig.dk — the Copenhagen market is competitive. Earlier is always better.', chapter:'Chapter 1: Before You Land', chapterIndex:0 });
      p.push({ title:'Set up Wise or Revolut', desc:'International banking sorted before you land. Bring funds for 2+ months of expenses as a buffer.', chapter:'Chapter 1: Before You Land', chapterIndex:0 });
    }
    if (a.timing === 'established') {
      p.push({ title:'Verify your tax situation with SKAT', desc:'SKAT.dk — make sure your skattekort is correct. Many newcomers overpay without knowing.', chapter:'Chapter 3: Papers & Legal Identity', chapterIndex:2 });
      p.push({ title:'Join an a-kasse if you haven\'t', desc:'Unemployment insurance is essential. You can\'t join while unemployed — do it now.', chapter:'Chapter 9: Employment', chapterIndex:8 });
    }
    if (a.reason === 'work' || a.reason === 'startup') {
      p.push({ title:'Get your skattekort (tax card) from SKAT', desc:'Register at skat.dk on day one. Without it, your employer deducts maximum tax (55%+).', chapter:'Chapter 3: Papers & Legal Identity', chapterIndex:2 });
      if (a.timing !== 'established') {
        p.push({ title:'Join an a-kasse within your first month', desc:'Unemployment insurance for workers. ASE and Krifa are popular English-friendly options.', chapter:'Chapter 9: Employment', chapterIndex:8 });
      }
    }
    if (a.reason === 'study') {
      p.push({ title:'Visit your university\'s international office first', desc:'They handle much of the admin — CPR, housing, permits. This is genuinely your best friend.', chapter:null });
      p.push({ title:'Sign up for free Danish classes now', desc:'State-subsidised Danskuddannelse — 3 years free. They fill up fast. Register before your first week is out.', chapter:null });
    }
    if (a.reason === 'asylum') {
      p.push({ title:'Contact Dansk Flygtningehjælp (Danish Refugee Council)', desc:'The state-funded body for free legal counsel on protection cases. ANKOMMER does not advise on any individual case — contact them directly.', chapter:null });
    }
    if (a.family === 'family_small' || a.family === 'family_school') {
      p.push({ title:'Join daycare / school waitlist immediately', desc:'Copenhagen waitlists for pasningsgaranti (guaranteed childcare) can be 6–18 months. Apply on day one.', chapter:null });
    }
    if (a.anxiety?.includes('health')) {
      p.push({ title:'Register with a local GP (læge) right away', desc:'sundhed.dk — find a doctor taking new patients near your address. This is your gateway to the health system.', chapter:'Chapter 6: Healthcare', chapterIndex:5 });
    }
    if (a.anxiety?.includes('housing') && a.timing !== 'pre_arrival') {
      p.push({ title:'Secure even temporary accommodation first', desc:'You need a registered address for your CPR. AirBnb or student housing works while you search properly.', chapter:'Chapter 4: Housing', chapterIndex:3 });
    }
    if (a.anxiety?.includes('money')) {
      p.push({ title:'Open a Danish bank account (requires CPR)', desc:'Compare Lunar, Danske Bank, Nordea, and Jyske Bank — fees and onboarding speed vary. Once open, designate it as your NemKonto at nemkonto.dk.', chapter:'Chapter 5: Money & Banking', chapterIndex:4 });
    }
    if (a.anxiety?.includes('language')) {
      p.push({ title:'Enroll in Danskuddannelse (free Danish lessons)', desc:'All newcomers are legally entitled to 3 years of free, subsidised Danish instruction. Enroll early.', chapter:null });
    }
    if (a.anxiety?.includes('social')) {
      p.push({ title:'Join InterNations or local expat groups', desc:'internations.org and Facebook groups for your city are excellent for early connections — meeting other newcomers often builds the strongest networks first.', chapter:null });
    }

    // Deduplicate and cap at 5
    const seen = new Set();
    return p.filter(item => {
      if (seen.has(item.title)) return false;
      seen.add(item.title); return true;
    }).slice(0, 5);
  },

  buildBjornNote: (a) => {
    if (a.passport === 'eu' || a.passport === 'nordic') {
      return `Good news — as an EU/EEA citizen, your path is dramatically simpler than most. No work permit, no immigration lawyer needed. Just register your address within 3 months and get your CPR number. You can be fully set up in a week. <em>Tillykke og velkommen!</em>`;
    }
    if (a.reason === 'asylum' || a.passport === 'refugee') {
      return `If you have §7 protection status or your case is being processed by Danish authorities, contact <strong>Dansk Flygtningehjælp</strong> (flygtningehjaelpen.dk) for free legal counsel — it is the state-funded body for this work. ANKOMMER does not handle, assess, advise on, or affect any immigration or protection case. This guide can help with the everyday Danish systems — CPR, healthcare, banking, housing — that apply to anyone legally resident in Denmark.`;
    }
    if (a.reason === 'study') {
      return `As a student, your university's international office is your most important first resource — make them your first stop after landing. And sign up for free Danish classes right away. They fill up within days of term starting. Learning even basic Danish transforms your social life here.`;
    }
    if (a.reason === 'nomad') {
      return `Digital nomad life in Denmark is wonderful — the infrastructure is world-class. But tax residency kicks in at 183+ days, and SKAT (the tax authority) is very thorough. Contact them proactively before you hit that threshold. Being ahead of SKAT is always better than being behind.`;
    }
    if (a.reason === 'startup') {
      return `Denmark is genuinely excellent for startups — low bureaucracy, well-educated workforce, strong engineering culture. Your first steps: CPR number, register your company (virk.dk), and get advice from the Danish Business Authority. They have a free English-language startup hotline.`;
    }
    if (a.reason === 'work' || a.passport === 'work_permit') {
      return `Welcome to the working majority of internationals here. Your employer handles the permit paperwork, but the CPR, MitID, skattekort, and a-kasse — those are on you, and they matter enormously. Get them done this week, not next month.`;
    }
    if (a.family === 'family_small' || a.family === 'family_school') {
      return `Denmark is consistently rated among the top countries for raising children — strong public childcare, well-resourced schools, safe streets. But the waitlists for daycare are very long. Apply for the pasningsgaranti (guaranteed childcare place) on your very first day. Everything else can wait a week. The daycare list cannot.`;
    }
    return `Your most important first move is registering your address at borger.dk or your local Borgerservice office. Bring your passport and proof of accommodation. Everything else in Denmark — your CPR, your bank account, your doctor, your tax card — all of it flows from that one step. I'm here whenever you need me. <em>Du klarer det!</em> (You've got this!)`;
  }
};

/* ══════════════════════════════════════════════════════
   CHAPTER SYSTEM
══════════════════════════════════════════════════════ */
const buildRailNav = () => {
  const nav = document.getElementById('rail-nav');
  if (!nav) return;
  const lang = window.currentLang || 'en';

  // Detect first visit: no tasks done and no chapter opened yet
  const totalDone = Object.values(AppState.completedTasks).filter(value => value === true).length;
  const isFirstVisit = totalDone === 0 && AppState.currentChapter === null;

  // Top of the rail: a "Home" entry so users always have a clear path
  // back to the landing page (especially important on phones where the
  // logo is small and the chapter view fills the screen).
  const homeLabel = homeLabelForLang(lang);
  const homeBtn = `<button class="rail-item rail-home"
    onclick="goHome()"
    aria-label="${homeLabel}">
    <span class="rail-icon" aria-hidden="true"><svg class="icon" aria-hidden="true" focusable="false"><use href="#i-home"></use></svg></span>
    <span class="rail-title">${homeLabel}</span>
  </button>`;

  const chapterButtons = CHAPTERS.map((ch, i) => {
    const allTasks = ch.checklist || [];
    const done = allTasks.filter(t => AppState.completedTasks[t.id]).length;
    const isComplete = allTasks.length > 0 && done === allTasks.length;
    const isActive = AppState.currentChapter === i;
    // Show "Start here →" badge only on first chapter during first visit
    const startHint = (isFirstVisit && i === 0)
      ? `<span class="rail-start-hint">${TRANSLATIONS[lang]?.rail_start_here || TRANSLATIONS.en.rail_start_here}</span>`
      : '';

    return `<button class="rail-item ${isActive ? 'active' : ''} ${isComplete ? 'completed' : ''}"
      onclick="openChapter(${i})"
      style="--ch-accent:${ch.color}"
      aria-label="${ch.title[lang] || ch.title.en}"
      aria-current="${isActive ? 'page' : 'false'}">
      <span class="rail-num num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <span class="rail-icon" aria-hidden="true"><svg class="icon" aria-hidden="true" focusable="false"><use href="#c-${i + 1}"></use></svg></span>
      <span class="rail-title">${ch.title[lang] || ch.title.en}</span>
      ${startHint}
      <span class="rail-check" aria-hidden="true">✓</span>
    </button>`;
  }).join('');

  // Rebuilding the list must not drop keyboard focus from it: put it back on the same row.
  const focusedRow = [...nav.querySelectorAll('.rail-item')].indexOf(document.activeElement);
  nav.innerHTML = homeBtn + chapterButtons;
  if (focusedRow >= 0) nav.querySelectorAll('.rail-item')[focusedRow]?.focus({ preventScroll: true });
};

/* The current row of the chapter list, scrolled into view inside the list only:
   scrollIntoView would also move the page. */
const revealRailRow = () => {
  const rail = document.getElementById('chapter-rail');
  const row = rail?.querySelector('.rail-item.active');
  if (!rail || !row) return;
  const box = rail.getBoundingClientRect();
  const r = row.getBoundingClientRect();
  if (r.top < box.top + 8) rail.scrollTop -= box.top + 8 - r.top;
  else if (r.bottom > box.bottom - 8) rail.scrollTop += r.bottom - box.bottom + 8;
};

const homeLabelForLang = lang => ({
  en:'Home', fr:'Accueil', ar:'الرئيسية', es:'Inicio', da:'Hjem',
  de:'Startseite', uk:'Головна', pl:'Strona główna', ur:'ہوم', fa:'خانه'
}[lang] || 'Home');

/* End-of-chapter navigator: lets users move to the previous / next
   chapter or jump to any chapter. Especially important on phones, where
   the only other way to switch chapters mid-flow is the hamburger menu. */
const _CH_NAV_LABELS = {
  prev:    { en:'Previous', fr:'Précédent', ar:'السابق',   es:'Anterior',  da:'Forrige',  de:'Zurück',   uk:'Попередній', pl:'Poprzedni', ur:'پچھلا',   fa:'قبلی' },
  next:    { en:'Next',     fr:'Suivant',  ar:'التالي',    es:'Siguiente', da:'Næste',    de:'Weiter',   uk:'Далі',       pl:'Następny',  ur:'اگلا',     fa:'بعدی' },
  pickAny: { en:'Pick another chapter', fr:'Choisir un autre chapitre', ar:'اختر فصلًا آخر', es:'Elegir otro capítulo', da:'Vælg et andet kapitel', de:'Anderes Kapitel wählen', uk:'Обрати інший розділ', pl:'Wybierz inny rozdział', ur:'دوسرا باب چنیں', fa:'فصل دیگری انتخاب کنید' }
};
const _renderChapterEndNav = (index, lang) => {
  const total = (window.CHAPTERS || []).length;
  const prev  = index > 0 ? CHAPTERS[index - 1] : null;
  const next  = index < total - 1 ? CHAPTERS[index + 1] : null;
  const L = (k) => _CH_NAV_LABELS[k][lang] || _CH_NAV_LABELS[k].en;
  const titleOf = (ch) => ch.title[lang] || ch.title.en || '';

  const prevBtn = prev ? `
    <button class="ch-end-btn ch-end-prev" onclick="openChapter(${index - 1})" aria-label="${L('prev')}: ${titleOf(prev)}">
      <small><span class="ch-end-arrow" aria-hidden="true">←</span>${L('prev')}</small>
      <b>${titleOf(prev)}</b>
    </button>` : `<span class="ch-end-spacer" aria-hidden="true"></span>`;
  const nextBtn = next ? `
    <button class="ch-end-btn ch-end-next${Math.max(...titleOf(next).split(/\s+/).map(word => word.length)) > 12 ? ' is-long' : ''}" onclick="openChapter(${index + 1})" aria-label="${L('next')}: ${titleOf(next)}">
      <span class="ch-end-num" aria-hidden="true">${String(index + 2).padStart(2, '0')}</span>
      <small>${L('next')}<span class="ch-end-arrow" aria-hidden="true">→</span></small>
      <b>${titleOf(next).replace(/[^ ]+-[^ ]+/g, word => `<span class="ch-end-nowrap">${word}</span>`)}</b>
      <span class="ch-end-go" aria-hidden="true"><svg class="icon flip" aria-hidden="true" focusable="false"><use href="#i-arrow"></use></svg></span>
    </button>` : `<span class="ch-end-spacer" aria-hidden="true"></span>`;

  return `
    <nav class="chapter-end-nav" aria-label="${L('pickAny')}">
      <div class="ch-end-row">
        ${prevBtn}
        ${nextBtn}
      </div>
      <button class="ch-end-all" onclick="event.stopPropagation(); window.openChapterRail?.();">
        <svg class="icon" aria-hidden="true" focusable="false"><use href="#i-chapters"></use></svg>${L('pickAny')}
      </button>
    </nav>
  `;
};

// Pick the best-quality language variant for a multilingual content dict.
// Falls back to English when the target language is missing OR is a stub
// significantly shorter than the English version (e.g. Persian sections where
// only an intro sentence exists with no body content underneath). The 200-char
// + 4x-shorter-than-English rule avoids false positives where English itself
// is brief (short titles, labels, captions keep their native translation —
// genuine stub paragraphs have ~14x size differential vs ~1x for true short
// strings). Without this, Persian users see a one-line teaser followed by
// nothing on chapters where the fa translation is still in progress.
const pickLang = (dict, lang) => {
  if (!dict) return '';
  if (typeof dict === 'string') return dict;
  const val = dict[lang];
  const en = dict.en;
  if (lang !== 'en' && typeof val === 'string' && typeof en === 'string') {
    if (val.length < 200 && en.length > val.length * 4) return en;
  }
  return val || en || '';
};

const renderChapter = (index) => {
  const ch = CHAPTERS[index];
  if (!ch) return;
  const lang = window.currentLang || 'en';
  AppState.currentChapter = index;

  const allTasks = ch.checklist || [];
  const doneTasks = allTasks.filter(t => AppState.completedTasks[t.id]).length;
  const pct = allTasks.length ? Math.round((doneTasks / allTasks.length) * 100) : 0;

  const sectionsHtml = (ch.sections || []).map((sec, si) => `
    <div class="chapter-section" id="ch-sec-${index}-${si}">
      <h3 class="section-heading" id="ch-sec-${index}-${si}-heading">
        <button class="section-toggle"
                onclick="toggleSection('ch-sec-${index}-${si}', true)"
                aria-expanded="false"
                aria-controls="ch-sec-body-${index}-${si}">
          <span class="section-toggle-icon" aria-hidden="true">${sec.icon || '📌'}</span>
          <span>${sec.title[lang] || sec.title.en || sec.title}</span>
          <span class="section-toggle-arrow" aria-hidden="true">▼</span>
        </button>
      </h3>
      <div class="section-body" id="ch-sec-body-${index}-${si}" role="region" aria-labelledby="ch-sec-${index}-${si}-heading">
        ${pickLang(sec.content, lang)}
      </div>
    </div>
  `).join('');

  const checklistHtml = allTasks.length ? `
    <div id="ch-checklist-slot"><div class="mt-lg chapter-checklist" id="ch-checklist">
      <h3 id="ch-checklist-heading">✅ ${t_('yourChecklist', lang)}</h3>
      <p id="ch-progress-count" class="chapter-progress-count">${t_('tasksComplete', lang, doneTasks, allTasks.length)}</p>
      <div class="chapter-progress-bar">
        <div class="chapter-progress-fill" id="ch-progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="checklist" role="group" aria-labelledby="ch-checklist-heading">
        ${allTasks.map(task => `
          <div class="check-item ${AppState.completedTasks[task.id] ? 'done' : ''}"
              role="checkbox" tabindex="0" data-xp="${task.xp || 10}"
              aria-checked="${AppState.completedTasks[task.id] ? 'true' : 'false'}"
              onclick="toggleTask('${task.id}', ${task.xp || 10})"
              onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click();}">
            <div class="check-box" aria-hidden="true">${AppState.completedTasks[task.id] ? '✓' : ''}</div>
            <div>
              <div class="check-label">${task.text[lang] || task.text.en || task.text}</div>
            </div>
            <div class="check-xp" aria-hidden="true">+${task.xp || 10} XP</div>
          </div>
        `).join('')}
      </div>
    </div></div>
  ` : '';

  const bjornTip = ch.bjornTip ? `
    <div class="bjorn-tip">
      <div class="bjorn-tip-avatar" aria-hidden="true">🛡️</div>
      <div class="bjorn-tip-body">
        <strong>${t_('bjornSays', lang)}</strong>
        <p>${pickLang(ch.bjornTip, lang)}</p>
      </div>
    </div>
  ` : '';

  const comingSoon = (!ch.sections || ch.sections.length === 0) ? `
    <div style="text-align:center;padding:60px 20px">
      <div style="font-size:40px;margin-bottom:16px">${ch.icon}</div>
      <h3 style="margin-bottom:12px;color:var(--text-muted)">${t_('comingSoonTitle', lang)}</h3>
      <p style="color:var(--text-muted);max-width:400px;margin:0 auto 24px">
        ${t_('comingSoonBody', lang)}
      </p>
      <button class="ask-bjorn-btn" data-query="${i18n.t('ask_all').replace('{title}', ch.title[lang] || ch.title.en).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">
        ${t_('askBjorn', lang, ch.title[lang] || ch.title.en)}
      </button>
    </div>
  ` : '';

  // Honest fallback notice: when content for the active language hasn't been
  // translated yet, the chapter falls back to English. Tell the user instead
  // of silently pretending it's their language. (Tier-2 fix: silent fallback.)
  const T_NOTICE = {
    fr: "Ce chapitre n'est pas encore traduit en français — affiché en anglais.",
    ar: "لم يُترجم هذا الفصل إلى العربية بعد — يُعرض بالإنجليزية.",
    es: "Este capítulo aún no está traducido al español — se muestra en inglés.",
    da: "Dette kapitel er ikke oversat til dansk endnu — vist på engelsk.",
    de: "Dieses Kapitel ist noch nicht ins Deutsche übersetzt — auf Englisch angezeigt.",
    uk: "Цей розділ ще не перекладено українською — відображається англійською.",
    pl: "Ten rozdział nie jest jeszcze przetłumaczony na polski — wyświetlany po angielsku.",
    ur: "یہ باب ابھی اردو میں ترجمہ نہیں ہوا — انگریزی میں دکھایا گیا۔",
    fa: "این فصل هنوز به فارسی ترجمه نشده — به انگلیسی نمایش داده می‌شود."
  };
  // Round 2A/2B: don't trust the title alone — many chapters have translated
  // titles but English-only section bodies. Check the first section's content
  // too, so users get the honest "shown in English" notice when the body is.
  const titleIsTranslated = !!ch.title?.[lang];
  const firstSection = Array.isArray(ch.sections) ? ch.sections[0] : null;
  const bodyIsTranslated = !!firstSection?.content?.[lang];
  const fullyTranslated = titleIsTranslated && bodyIsTranslated;
  const fallbackNotice = (lang !== 'en' && !fullyTranslated) ? `
    <div style="margin:0 0 16px;padding:10px 14px;border-radius:10px;
                background:rgba(46,109,164,0.08);border-left:3px solid var(--nordic-blue,#2E6DA4);
                font-size:14px;color:var(--text-muted);">
      🌐 ${T_NOTICE[lang] || ''}
    </div>
  ` : '';

  const html = `
    <div class="chapter-page" style="--ch-accent:${ch.color}">
      <div class="chapter-header">
        <div class="chapter-num">${t_('chapterWord', lang)} ${index + 1} · ${ch.subtitle[lang] || ch.subtitle.en}</div>
        <div class="chapter-icon" aria-hidden="true"><svg class="icon" aria-hidden="true" focusable="false"><use href="#c-${index + 1}"></use></svg></div>
        <h2 class="chapter-title">${ch.title[lang] || ch.title.en}</h2>
        <p class="chapter-intro">${pickLang(ch.intro, lang)}</p>
        <div class="chapter-meta">
          <span class="chapter-meta-tag">${String(ch.readTime || '10').replace(/\s*min\s*$/i, '').trim()} ${t_('minUnit', lang)}</span>
          <span class="chapter-meta-tag">${allTasks.length} ${t_('tasks', lang)}</span>
          <span id="ch-complete-badge" class="chapter-meta-tag chapter-meta-done${pct === 100 ? '' : ' hidden'}">${t_('complete', lang)}</span>
          ${ch.lastUpdated ? `<span class="chapter-meta-tag chapter-meta-updated">${ {en:'Last reviewed',fr:'Dernière révision',ar:'آخر مراجعة',es:'Última revisión',da:'Sidst opdateret',de:'Zuletzt geprüft',uk:'Востаннє переглянуто',pl:'Ostatnio sprawdzono',ur:'آخری جائزہ',fa:'آخرین بررسی'}[lang] || 'Last reviewed' } ${ch.lastUpdated}</span>` : ''}
        </div>
      </div>
      ${fallbackNotice}
      ${bjornTip}
      ${sectionsHtml}
      ${comingSoon}
      ${checklistHtml}
      <button class="ask-bjorn-btn mt-lg" data-query="${i18n.t('ask_chapter').replace('{title}', ch.title[lang] || ch.title.en).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">
        ${t_('askBjornCh', lang)}
      </button>

      <div class="chapter-rating" id="chapter-rating-${index}">
        ${ChapterRating.render(index, lang)}
      </div>

      <div class="chapter-actions-row">
        <button class="print-chapter-btn" onclick="window.print()" title="${ {en:'Print this chapter',fr:'Imprimer ce chapitre',ar:'طباعة هذا الفصل',es:'Imprimir este capítulo',da:'Print dette kapitel',de:'Dieses Kapitel drucken',uk:'Друк цього розділу',pl:'Drukuj ten rozdział',ur:'یہ باب پرنٹ کریں',fa:'چاپ این فصل'}[lang] || 'Print this chapter' }">
          🖨️ ${{ en:'Print Chapter', fr:'Imprimer', ar:'طباعة', es:'Imprimir', da:'Print kapitel', de:'Kapitel drucken', uk:'Друк розділу', pl:'Drukuj rozdział', ur:'باب پرنٹ کریں', fa:'چاپ فصل' }[lang] || 'Print Chapter'}
        </button>
        <button class="print-chapter-btn" onclick="printChecklist()" title="${ {en:'Print full checklist',fr:'Imprimer la liste complète',ar:'طباعة القائمة الكاملة',es:'Imprimir lista completa',da:'Print hele tjeklisten',de:'Komplette Checkliste drucken',uk:'Друк повного списку',pl:'Drukuj pełną listę',ur:'مکمل چیک لسٹ پرنٹ کریں',fa:'چاپ چک‌لیست کامل'}[lang] || 'Print full checklist' }">
          📋 ${{ en:'Print My Checklist', fr:'Imprimer ma liste', ar:'طباعة قائمتي', es:'Imprimir mi lista', da:'Print min tjekliste', de:'Meine Checkliste drucken', uk:'Друк мого списку', pl:'Drukuj moją listę', ur:'میری چیک لسٹ پرنٹ کریں', fa:'چاپ چک‌لیست من' }[lang] || 'Print My Checklist'}
        </button>
      </div>

      ${_renderChapterEndNav(index, lang)}
    </div>
  `;

  const main = document.getElementById('main-content');
  const railHadFocus = !!document.getElementById('rail-nav')?.contains(document.activeElement);
  // Previous / Next sit inside the chapter and are replaced with it: carry keyboard focus to the new title.
  const mainHadFocus = !!main?.contains(document.activeElement) || (_carryTitleFocus && document.activeElement === document.body);
  _carryTitleFocus = false;
  if (main) {
    document.getElementById('chapter-aside')?.replaceChildren();
    main.innerHTML = html;
    // A warning that brings its own sign does not get a second one.
    main.querySelectorAll('.callout-warning').forEach(c => { if (/^\s*\p{Extended_Pictographic}/u.test(c.textContent)) c.classList.add('callout-signed'); });
    // The line icons go in now, so the page is measured once with them in place.
    if (typeof Icons !== 'undefined') Icons.decorate(main);
    _openDefaultSections();
    placeChecklist();
    main.scrollTop = 0;
    // A chapter that arrives starts at its top at once: scrolling up through it would hide the arrival.
    // The page's own smooth scrolling is set aside for that one jump.
    if (_chapterArriving) _jumpToTop();
    else window.scrollTo({ top: 0, behavior: scrollMode() });
    if (mainHadFocus) {
      const heading = main.querySelector('.chapter-title');
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    }
  }

  // Update page title & meta description for SEO / browser tab. Title
  // routes through updatePageTitle() so language switches re-derive it
  // (the "Moving to Denmark" tagline is now also localized).
  const chIntro = pickLang(ch.intro, lang);
  updatePageTitle();
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', chIntro.substring(0, 155));

  // Reading progress bar — tracks scroll within chapter
  ChapterProgress.init();

  // The title and the tables are measured while the page is freshly laid out, before the chapter list is rebuilt.
  fitChapterTitle();
  markChapterTables();
  buildRailNav();
  watchChapterTables();
  if (!window.isDrawerRail()) {
    if (railHadFocus) document.querySelector('#rail-nav .rail-item.active')?.focus({ preventScroll: true });
    revealRailRow();
  }
};

/* Laptop: every section open. Phone: the first one and any that carries a warning. */
const _openDefaultSections = () => {
  const all = !window.isDrawerRail();
  document.querySelectorAll('#main-content .chapter-section').forEach((sec, i) => {
    if (!all && i > 0 && !sec.querySelector('.section-body .callout-warning')) return;
    sec.classList.add('open');
    sec.querySelector('.section-toggle')?.setAttribute('aria-expanded', 'true');
  });
};

/* From 1280 the checklist sits in the pane beside the text; below that it follows the sections.
   The same node moves, so ids stay single and a focused task keeps focus. */
const MQ_PANE = '(min-width: 1280px)';
const placeChecklist = () => {
  const list = document.getElementById('ch-checklist');
  const aside = document.getElementById('chapter-aside');
  const slot = document.getElementById('ch-checklist-slot');
  let focused = null;
  if (list && aside && slot) {
    const target = window.matchMedia(MQ_PANE).matches ? aside : slot;
    if (list.parentElement !== target) {
      focused = list.contains(document.activeElement) ? document.activeElement : null;
      target.appendChild(list);
    }
  }
  if (aside) aside.hidden = !aside.firstElementChild;
  // refocus after the pane is shown: a hidden pane cannot take focus
  focused?.focus({ preventScroll: true });
};
window.placeChecklist = placeChecklist;
window.matchMedia(MQ_PANE).addEventListener?.('change', placeChecklist);

/* A title whose longest word is wider than its column (German "Gesundheitsversorgung") steps down
   one size instead of breaking inside the word. */
const _titleRuler = document.createElement('canvas').getContext('2d');
const fitChapterTitle = () => {
  const h = document.querySelector('#main-content .chapter-title');
  if (!h || !_titleRuler) return;
  // With "reduce motion" on, the stylesheet turns every change into a very short transition, and a size read
  // straight after a change is still the old one: the title then flipped between its two sizes each time it
  // was measured. So it is measured, and resized, with transitions off.
  h.style.setProperty('transition', 'none', 'important');
  h.classList.remove('fit');
  const cs = getComputedStyle(h);
  _titleRuler.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const widest = Math.max(0, ...h.textContent.trim().split(/\s+/).map(w => _titleRuler.measureText(w).width));
  h.classList.toggle('fit', widest > h.clientWidth);
  void h.offsetWidth;
  h.style.removeProperty('transition');
  if (!h.getAttribute('style')) h.removeAttribute('style');
};
window.fitChapterTitle = fitChapterTitle;
// A table wider than its box scrolls sideways inside it; such a table takes keyboard focus so it can be scrolled.
// On a wider screen a table is laid out as a table until it cannot fit its column (a long word that does not
// break); it is then marked wide, and the style sheet lets it scroll sideways inside the column as on a phone.
const _markTable = (t) => {
  if (t.classList.contains('wide')) {
    if (t.scrollWidth <= t.clientWidth + 1) t.classList.remove('wide');
  } else if (t.parentElement && getComputedStyle(t).display === 'table') {
    const box = getComputedStyle(t.parentElement);
    const room = t.parentElement.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight);
    if (room > 0 && t.offsetWidth > room + 1) t.classList.add('wide');
  }
  if (t.scrollWidth > t.clientWidth + 1) t.setAttribute('tabindex', '0'); else t.removeAttribute('tabindex');
};
// Marking a table can change its own box, so it is done in the next frame and not inside the observer's call.
const _tableBoxes = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
  const seen = entries.map(({ target }) => target);
  requestAnimationFrame(() => seen.forEach(t => { if (t.isConnected) _markTable(t); }));
}) : null;
const markChapterTables = () => {
  document.querySelectorAll('#main-content .section-body table').forEach(t => { if (t.offsetParent) _markTable(t); });
};
const watchChapterTables = () => {
  if (!_tableBoxes) return;
  _tableBoxes.disconnect();
  document.querySelectorAll('#main-content .section-body table').forEach(t => _tableBoxes.observe(t));
};
// A font that arrives late changes how wide a table's text runs without changing the table's own box,
// so the tables are measured again when fonts land.
const _fontsLanded = () => {
  fitChapterTitle();
  document.querySelectorAll('#main-content .section-body table').forEach(t => { if (t.offsetParent) _markTable(t); });
};
document.fonts?.ready.then(_fontsLanded);
document.fonts?.addEventListener?.('loadingdone', _fontsLanded);
{
  let fitFrame = 0;
  window.addEventListener('resize', () => {
    if (fitFrame) return;
    fitFrame = requestAnimationFrame(() => { fitFrame = 0; fitChapterTitle(); });
  }, { passive: true });
}

let _chapterNavigation = 0;
// Set when the loading line replaces a chapter that held keyboard focus, so the new title can take it.
let _carryTitleFocus = false;
let _chaptersFullLoaded = false;
let _chaptersLoadPromise = null;

const _loadFullChapters = () => {
  if (_chaptersFullLoaded) return Promise.resolve();
  if (_chaptersLoadPromise) return _chaptersLoadPromise;
  _chaptersLoadPromise = new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'js/data-chapters.js?v=41';
    let settled = false;
    const done = (ok) => {
      if (settled) return;
      settled = true;
      if (ok) {
        _chaptersFullLoaded = true;
      } else {
        // Clear the cached promise so a future retry (e.g. after the user
        // regains connectivity) actually re-injects the script instead of
        // hitting the resolved-but-failed cache and silently doing nothing.
        _chaptersLoadPromise = null;
      }
      resolve();
    };
    s.onload = () => done(true);
    s.onerror = () => done(false);
    // A stalled (but not errored) connection fires neither onload nor onerror,
    // which would otherwise hang the chapter view on its spinner forever. After
    // 15s, give up so the caller falls into the existing retry/Reload screen.
    setTimeout(() => done(false), 15000);
    document.head.appendChild(s);
  });
  return _chaptersLoadPromise;
};

/* One chapter's text (js/chapters/<n>.js, built by tools/build-chapters-meta.js). The guide asks for the
   chapter in its address from its first line (guide.html), so it is usually here before this file runs.
   The whole guide's text above stays the fallback, and is what search and offline reading use. */
const _adoptChapter = (index) => {
  const full = window.CHAPTER_FULL?.[index];
  if (!full || !window.CHAPTERS?.[index]) return false;
  if (!window.CHAPTERS[index].sections?.[0]?.content) window.CHAPTERS[index] = full;
  return true;
};
const _chapterLoads = {};
const _loadChapter = (index) => {
  if (_chaptersFullLoaded || _adoptChapter(index)) return Promise.resolve(true);
  if (!_chapterLoads[index]) {
    const early = window.__chapterText?.index === index ? window.__chapterText.ready : null;
    const own = early || new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = `js/chapters/${index}.js?v=41`;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
    // A stalled connection fires neither event: after 6 s the whole-guide copy is tried instead.
    const stalled = new Promise(resolve => setTimeout(() => resolve(false), 6000));
    _chapterLoads[index] = Promise.race([own, stalled])
      .then(ok => (ok && _adoptChapter(index)) || new Promise((resolve) => {
        // Whichever arrives first opens the chapter: the whole-guide copy, or the chapter's own file landing late.
        _loadFullChapters().then(() => resolve(_chaptersFullLoaded || _adoptChapter(index)));
        own.then(arrived => { if (arrived && _adoptChapter(index)) resolve(true); });
      }))
      .then(ok => {
        if (!ok) {
          // so a retry asks again instead of reusing the failed attempt
          delete _chapterLoads[index];
          if (window.__chapterText?.index === index) window.__chapterText = null;
        }
        return ok;
      });
  }
  return _chapterLoads[index];
};

/* A chapter that is opened arrives: its heading rises into place line by line and the text follows.
   The move adds to whatever the page itself sets, and nothing is left on the page when it ends. */
var _chapterArriving = false;
// To the top at once: the page's own smooth scrolling is set aside for this one jump.
function _jumpToTop() {
  const rootStyle = document.documentElement.style;
  const was = rootStyle.scrollBehavior;
  rootStyle.scrollBehavior = 'auto';
  // Read back so the browser applies the setting before the jump.
  void getComputedStyle(document.documentElement).scrollBehavior;
  window.scrollTo(0, 0);
  rootStyle.scrollBehavior = was;
}
const _chapterCanArrive = () => typeof Element.prototype.animate === 'function'
  && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches;
const _chapterArrival = () => {
  const main = document.getElementById('main-content');
  if (!main) return;
  const css = getComputedStyle(document.documentElement);
  // The fade is over quickly so the page is never blank; the lift keeps settling a little longer.
  const duration = parseFloat(css.getPropertyValue('--d-3')) || 560;
  const fadeFor = (parseFloat(css.getPropertyValue('--d-2')) || 240) + 120;
  const easing = 'cubic-bezier(.22, 1, .36, 1)';
  const shown = el => el && el.getClientRects().length > 0;
  const head = [...main.querySelectorAll('.chapter-page > .chapter-header > *')].filter(shown);
  const rest = [...main.querySelectorAll('.chapter-page > :not(.chapter-header)')].filter(shown).slice(0, 3);
  const aside = document.getElementById('chapter-aside');
  if (shown(aside) && aside.childElementCount) rest.push(aside);
  const rise = (el, distance, delay) => {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fadeFor, delay, easing, fill: 'backwards' });
    el.animate([{ transform: `translateY(${distance}px)` }, { transform: 'translateY(0)' }], { duration, delay, easing, fill: 'backwards', composite: 'add' });
  };
  head.forEach((el, i) => rise(el, 14, i * 35));
  rest.forEach((el, i) => rise(el, 10, 90 + head.length * 25 + i * 50));
};

const _finishOpenChapter = (index) => {
  document.documentElement.classList.remove('will-enter', 'is-entering');
  Layer.reset();
  showAppLayout();
  const arriving = _chapterCanArrive();
  _chapterArriving = arriving;
  renderChapter(index);
  _chapterArriving = false;
  if (arriving) _chapterArrival();
  // Use pushState so each chapter open creates a real browser-history
  // entry — pressing the back button goes to the PREVIOUS chapter (or
  // home), not off the site. Skip the push when the hash already
  // matches (e.g. direct deep-link load like /#chapter-3 — would
  // otherwise duplicate the entry on first render).
  const wantHash = '#chapter-' + index;
  if (location.hash !== wantHash) {
    if (history.pushState) {
      // A sheet that was just closed to open this chapter leaves a spent entry: reuse it.
      if (history.state?.ankClosed) history.replaceState({ chapter: index }, '', wantHash);
      else history.pushState({ chapter: index }, '', wantHash);
    } else {
      location.hash = wantHash;
    }
  }
  window._currentChapterIdx = index;
  window.__chapterOpening = 0;
  _shutChapterDrawer();
};

const _shutChapterDrawer = () => {
  document.getElementById('chapter-rail')?.classList.remove('open');
  const hb = document.getElementById('hamburger');
  if (hb) {
    hb.classList.remove('open');
    hb.setAttribute('aria-expanded', 'false');
  }
};

window.openChapter = (index) => {
  const navigation = ++_chapterNavigation;
  window.__chapterOpening = navigation;
  const ch = (window.CHAPTERS || [])[index];
  // If sections have no content yet (meta-only), bring in this chapter's text first
  const needsLoad = ch && ch.sections && ch.sections.length > 0 && !ch.sections[0].content && !_adoptChapter(index);
  if (needsLoad) {
    // Show app layout immediately so the UI isn't frozen
    showAppLayout();
    const main = document.getElementById('main-content');
    if (main) {
      const lang = window.currentLang || 'en';
      const loadingMsg = {en:'Loading chapter…',fr:'Chargement du chapitre…',ar:'جارٍ تحميل الفصل…',es:'Cargando capítulo…',da:'Indlæser kapitel…',de:'Kapitel wird geladen…',uk:'Завантаження розділу…',pl:'Wczytywanie rozdziału…',ur:'باب لوڈ ہو رہا ہے…',fa:'در حال بارگذاری فصل…'}[lang] || 'Loading chapter…';
      if (main.contains(document.activeElement)) _carryTitleFocus = true;
      main.innerHTML = `<div style="padding:3rem;text-align:center;opacity:.6;min-block-size:100vh">${loadingMsg}</div>`;
      // The short loading note sits at the top and holds the page's height: left where the reader was, the page would show only its footer.
      _jumpToTop();
    }
    return _loadChapter(index).then((loaded) => {
      if (navigation !== _chapterNavigation) return false;
      // _loadFullChapters resolves on both success and network failure to
      // keep the SPA from hanging — but on failure CHAPTERS is still empty
      // and renderChapter would show "Full content coming soon" for a
      // chapter that does have content. Check the load flag and show an
      // actionable retry instead.
      if (loaded) {
        _finishOpenChapter(index);
        return true;
      } else if (main) {
        // The message must not stay hidden behind the chapter list it was picked from,
        // and Reload has to come back to this chapter, not the one before it.
        _carryTitleFocus = false;
        Layer.reset();
        _shutChapterDrawer();
        // The list's own history entry stays: stepping back off it now would draw the old chapter over this message.
        if (history.state?.ankClosed) {
          const state = { ...history.state };
          delete state.ankClosed;
          history.replaceState(state, '', location.href);
        }
        window.__chapterOpening = 0;
        const lang = window.currentLang || 'en';
        const errMsg = {en:'Could not load this chapter — check your connection and try again.',fr:'Impossible de charger ce chapitre — vérifiez votre connexion et réessayez.',ar:'تعذر تحميل هذا الفصل — تحقق من اتصالك وحاول مرة أخرى.',es:'No se pudo cargar este capítulo — comprueba tu conexión y vuelve a intentarlo.',da:'Kunne ikke indlæse kapitlet — tjek din forbindelse og prøv igen.',de:'Kapitel konnte nicht geladen werden — bitte Verbindung prüfen und erneut versuchen.',uk:'Не вдалося завантажити розділ — перевірте з’єднання та повторіть.',pl:'Nie udało się załadować rozdziału — sprawdź połączenie i spróbuj ponownie.',ur:'یہ باب لوڈ نہیں ہو سکا — کنکشن چیک کریں اور دوبارہ کوشش کریں۔',fa:'بارگذاری این فصل ممکن نشد — اتصال خود را بررسی کنید و دوباره امتحان کنید.'}[lang] || 'Could not load this chapter — check your connection and try again.';
        const retryLabel = {en:'Reload',fr:'Recharger',ar:'إعادة تحميل',es:'Recargar',da:'Genindlæs',de:'Neu laden',uk:'Перезавантажити',pl:'Przeładuj',ur:'دوبارہ لوڈ کریں',fa:'بارگذاری مجدد'}[lang] || 'Reload';
        main.innerHTML = `<div style="padding:3rem;text-align:center;opacity:.7"><p style="margin-bottom:1rem">${errMsg}</p><button onclick="try{history.replaceState(null,'','#chapter-${index}')}catch(e){}location.reload()" style="padding:0.5rem 1.25rem;border-radius:8px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer">${retryLabel}</button></div>`;
      }
      return false;
    });
  }
  _finishOpenChapter(index);
  return Promise.resolve(true);
};

/* ══════════════════════════════════════════════════════
   CHAPTER READING PROGRESS BAR
══════════════════════════════════════════════════════ */
const ChapterProgress = (() => {
  let ticking = false;
  let _listenerAdded = false;  // prevent accumulating scroll listeners on every chapter open

  const update = () => {
    const bar = document.getElementById('chapter-read-bar');
    if (!bar) return;
    const main = document.getElementById('main-content');
    if (!main) return;
    const scrollTop = window.scrollY - (document.getElementById('app-layout')?.offsetTop || 0);
    const total = main.scrollHeight - window.innerHeight;
    const pct = total > 0 ? Math.min(100, Math.max(0, (scrollTop / total) * 100)) : 0;
    bar.style.width = pct + '%';
  };

  const init = () => {
    // Create bar if not present
    if (!document.getElementById('chapter-read-bar')) {
      const bar = document.createElement('div');
      bar.id = 'chapter-read-bar';
      bar.className = 'chapter-read-bar';
      document.getElementById('app-layout')?.prepend(bar);
    }
    // Only attach scroll listener once — re-calling init() on chapter switch just resets position
    if (!_listenerAdded) {
      window.addEventListener('scroll', () => {
        if (!ticking) {
          requestAnimationFrame(() => { update(); ticking = false; });
          ticking = true;
        }
      }, { passive: true });
      _listenerAdded = true;
    }
    update();
  };

  return { init, update };
})();

/* ══════════════════════════════════════════════════════
   CHAPTER RATING — "Was this helpful?"
══════════════════════════════════════════════════════ */
const ChapterRating = (() => {
  const KEY = 'ankommer_ratings';
  const getRatings = () => safeGetJSON(KEY, {});

  const rate = (chapterIndex, value) => {
    const ratings = getRatings();
    ratings[chapterIndex] = value;
    safeSetItem(KEY, JSON.stringify(ratings));
    // Re-render rating widget with thanks state
    const el = document.getElementById(`chapter-rating-${chapterIndex}`);
    if (el) {
      const lang = window.currentLang || 'en';
      el.innerHTML = `<div class="rating-thanks">
        ${value === 1 ? '👍' : '👎'}
        ${{ en:'Thanks for the feedback!', fr:'Merci pour votre retour !', ar:'شكراً على ملاحظاتك!', es:'¡Gracias por tu opinión!', da:'Tak for din feedback!', de:'Danke für Ihr Feedback!', uk:'Дякуємо за відгук!', pl:'Dziękujemy za opinię!', ur:'رائے دینے کا شکریہ!', fa:'از بازخورد شما سپاسگزاریم!' }[lang] || 'Thanks!'}
      </div>`;
    }
  };

  const render = (chapterIndex, lang = 'en') => {
    const ratings = getRatings();
    const existing = ratings[chapterIndex];
    if (existing !== undefined) {
      return `<div class="rating-thanks">${existing === 1 ? '👍' : '👎'} ${{ en:'Feedback recorded', fr:'Commentaire enregistré', ar:'تم تسجيل الملاحظة', es:'Opinión registrada', da:'Feedback registreret', de:'Feedback gespeichert', uk:'Відгук збережено', pl:'Opinia zapisana', ur:'آپ کی رائے محفوظ ہو گئی', fa:'بازخورد ثبت شد' }[lang] || 'Feedback recorded'}</div>`;
    }
    const label = { en:'Was this chapter helpful?', fr:'Ce chapitre était-il utile ?', ar:'هل كان هذا الفصل مفيداً؟', es:'¿Fue útil este capítulo?', da:'Var dette kapitel nyttigt?', de:'War dieses Kapitel hilfreich?', uk:'Чи був цей розділ корисним?', pl:'Czy ten rozdział był pomocny?', ur:'کیا یہ باب مددگار تھا؟', fa:'آیا این فصل مفید بود؟' }[lang] || 'Was this chapter helpful?';
    const yesT = {en:'Yes',fr:'Oui',ar:'نعم',es:'Sí',da:'Ja',de:'Ja',uk:'Так',pl:'Tak',ur:'ہاں',fa:'بله'}[lang] || 'Yes';
    const noT  = {en:'No',fr:'Non',ar:'لا',es:'No',da:'Nej',de:'Nein',uk:'Ні',pl:'Nie',ur:'نہیں',fa:'خیر'}[lang] || 'No';
    return `<div class="rating-prompt">
      <span class="rating-label">${label}</span>
      <button class="rating-btn" onclick="ChapterRating.rate(${chapterIndex}, 1)" title="${yesT}" aria-label="${yesT}">👍</button>
      <button class="rating-btn" onclick="ChapterRating.rate(${chapterIndex}, 0)" title="${noT}" aria-label="${noT}">👎</button>
    </div>`;
  };

  return { rate, render };
})();
window.ChapterRating = ChapterRating;

/* ══════════════════════════════════════════════════════
   PWA INSTALL PROMPT
══════════════════════════════════════════════════════ */
const PWAInstall = (() => {
  let deferredPrompt = null;

  const init = () => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      // Show banner after 45s or after user opens first chapter
      setTimeout(showBanner, 45000);
    });

    window.addEventListener('appinstalled', () => {
      hideBanner();
      deferredPrompt = null;
    });

    document.getElementById('pwa-install-btn')?.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      hideBanner();
      deferredPrompt = null;
    });

    document.getElementById('pwa-dismiss-btn')?.addEventListener('click', () => {
      hideBanner();
      safeSetItem('ankommer_pwa_dismissed', 'true');
    });
  };

  const showBanner = () => {
    if (safeGetItem('ankommer_pwa_dismissed') === 'true') return;
    if (!deferredPrompt) return;
    const banner = document.getElementById('pwa-install-banner');
    if (banner) banner.classList.remove('hidden');
  };

  const hideBanner = () => {
    const banner = document.getElementById('pwa-install-banner');
    if (banner) banner.classList.add('hidden');
  };

  return { init, showBanner };
})();

// A section the reader opens or closes grows open and folds shut; one opened from search or a link is simply there.
const _sectionFolds = new WeakMap();
window.toggleSection = (id, animate) => {
  const sec = document.getElementById(id);
  if (!sec) return;
  const body = sec.querySelector('.section-body');
  const fold = _sectionFolds.get(sec);
  // A section still folding shut keeps its open class until the fold ends, so the fold in progress says which way it is going.
  const opened = fold ? !fold.opening : !sec.classList.contains('open');
  // Keep aria-expanded in sync so screen-reader users know the state
  // (audit caught: button had no aria-expanded — SR users couldn't tell
  // whether the section was open or closed).
  const btn = sec.querySelector('.section-toggle');
  if (btn) btn.setAttribute('aria-expanded', opened ? 'true' : 'false');
  // A fold turned round halfway starts the new one from the height and fade it had reached.
  const fromHeight = sec.getBoundingClientRect().height;
  const fromOpacity = fold && body ? Number(getComputedStyle(body).opacity) : (opened ? 0 : 1);
  if (fold) { _sectionFolds.delete(sec); fold.anims.forEach(a => a.cancel()); }
  sec.classList.remove('closing');
  sec.style.removeProperty('overflow');
  if (!animate || !body || typeof sec.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sec.classList.toggle('open', opened);
    return;
  }
  sec.classList.remove('open');
  const shutHeight = sec.getBoundingClientRect().height;
  sec.classList.add('open');
  const openHeight = sec.getBoundingClientRect().height;
  if (!opened) sec.classList.add('closing');
  // A long section takes a little longer than a short one, so neither one rushes nor drags.
  const travel = Math.abs((opened ? openHeight : shutHeight) - fromHeight);
  const duration = opened ? Math.min(520, 300 + travel * 0.12) : Math.min(420, 240 + travel * 0.08);
  const easing = opened ? 'cubic-bezier(.22, 1, .36, 1)' : 'cubic-bezier(.65, .05, .36, 1)';
  // Older Safari has no clip and keeps hidden.
  sec.style.overflow = 'hidden';
  sec.style.overflow = 'clip';
  const grow = sec.animate([{ height: fromHeight + 'px' }, { height: (opened ? openHeight : shutHeight) + 'px' }], { duration, easing, fill: 'forwards' });
  const fade = body.animate(opened
    ? [{ opacity: fromOpacity, transform: `translateY(${(1 - fromOpacity) * -6}px)` }, { opacity: 1, transform: 'none' }]
    : [{ opacity: fromOpacity }, { opacity: 0 }],
    { duration: opened ? duration : duration * 0.7, easing, fill: 'forwards' });
  const record = { opening: opened, anims: [grow, fade] };
  _sectionFolds.set(sec, record);
  grow.finished.then(() => {
    if (_sectionFolds.get(sec) !== record) return;
    _sectionFolds.delete(sec);
    // The open class, the overflow and the held end frame all change in one go, so no frame shows the section in between.
    if (!opened) sec.classList.remove('open');
    sec.classList.remove('closing');
    sec.style.removeProperty('overflow');
    grow.cancel();
    fade.cancel();
  }, () => {});
};

// Bring one checklist task into view and put keyboard focus on it (a task picked in search).
window.showChecklistTask = (taskId) => {
  if (!/^[\w-]+$/.test(taskId || '')) return;
  const find = () => document.querySelector(`.check-item[onclick*="'${taskId}'"]`);
  const row = find();
  if (!row || !row.offsetParent) return;
  row.scrollIntoView({ behavior: scrollMode(), block: 'center' });
  row.focus({ preventScroll: true });
  // While the page settles the focus can drop back to the page itself; the task takes it again.
  // Once the reader has moved it anywhere else, it is theirs.
  let checks = 0;
  const keep = setInterval(() => {
    const at = document.activeElement;
    if (++checks > 12 || (at && at !== document.body && at !== find())) { clearInterval(keep); return; }
    if (at === document.body) find()?.focus({ preventScroll: true });
  }, 200);
};

window.toggleTask = (taskId, xp) => {
  const wasComplete = !!AppState.completedTasks[taskId];
  if (wasComplete) {
    delete AppState.completedTasks[taskId];
    // Mirror XPSystem.add() for symmetry — mutate then persist + update UI
    const before = AppState.xp;
    AppState.xp = Math.max(0, AppState.xp - xp);
    saveXp(AppState.xp - before);
  } else {
    AppState.completedTasks[taskId] = true;
    // Pass a non-empty label so the +XP toast actually shows on task completion (Round 2A bug).
    const taskLabel = (typeof window.i18n?.t === 'function' && window.i18n.t('xpTaskDone')) || 'Task complete';
    XPSystem.add(xp, taskLabel);
  }
  safeSetItem('ankommer_tasks', JSON.stringify(AppState.completedTasks));

  const progress = syncChecklistUI();
  // Celebrate completion
  if (progress && !wasComplete && progress.total > 0 && progress.done === progress.total) {
    const awarded = plainObject(AppState.completedTasks._awardedChapters);
    if (!awarded[AppState.currentChapter]) {
      awarded[AppState.currentChapter] = true;
      AppState.completedTasks._awardedChapters = awarded;
      safeSetItem('ankommer_tasks', JSON.stringify(AppState.completedTasks));
      XPSystem.add(50);
    }
    App.showToast(i18n.t('complete_msg'), 'success');
    launchConfetti();
  }
  XPSystem.updateUI();
};

// Show the saved ticks on the open chapter IN PLACE rather than re-rendering it.
// A full renderChapter() destroys the focused <li>, closes the sections the reader
// opened and scrolls to the top, so only the ticks, the bar and the count change.
// Used for a tick here and for a tick made in another tab.
function syncChecklistUI() {
  document.querySelectorAll('.check-item').forEach(li => {
    const id = (li.getAttribute('onclick') || '').match(/toggleTask\('([\w-]+)'/)?.[1];
    if (!id) return;
    const done = !!AppState.completedTasks[id];
    li.classList.toggle('done', done);
    li.setAttribute('aria-checked', done ? 'true' : 'false');
    const box = li.querySelector('.check-box');
    if (box) box.textContent = done ? '✓' : '';
  });
  const ch = CHAPTERS[AppState.currentChapter];
  if (!ch) return null;
  const allTasks = ch.checklist || [];
  const done = allTasks.filter(t => AppState.completedTasks[t.id]).length;
  const pct = allTasks.length ? Math.round((done / allTasks.length) * 100) : 0;
  const fill = document.getElementById('ch-progress-fill');
  if (fill) fill.style.width = pct + '%';
  const cnt = document.getElementById('ch-progress-count');
  if (cnt) cnt.textContent = t_('tasksComplete', window.currentLang || 'en', done, allTasks.length);
  document.getElementById('ch-complete-badge')?.classList.toggle('hidden', pct !== 100);
  buildRailNav();
  return { done, total: allTasks.length };
}

/* ══════════════════════════════════════════════════════
   CONFETTI
══════════════════════════════════════════════════════ */
const launchConfetti = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#C60C30','#2E6DA4','#E8A020','#6A9E6A','#F5F2EC','#B87333'];
  const count = 80;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.style.cssText = `position:fixed;top:-10px;left:${Math.random()*100}%;width:${6+Math.random()*8}px;height:${6+Math.random()*8}px;background:${colors[Math.floor(Math.random()*colors.length)]};border-radius:${Math.random()>0.5?'50%':'2px'};pointer-events:none;z-index:9999;animation:confetti-fall ${1+Math.random()*2}s linear forwards`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3000);
    }, i * 20);
  }
  const style = document.getElementById('confetti-style') || document.createElement('style');
  style.id = 'confetti-style';
  style.textContent = `@keyframes confetti-fall{to{transform:translateY(110vh) rotate(${360+Math.random()*360}deg);opacity:0}}`;
  document.head.appendChild(style);
};

/* ══════════════════════════════════════════════════════
   STORIES
══════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════
   DAILY FEED
══════════════════════════════════════════════════════ */
const updateDailyFeed = () => {
  // Phrase of the day (based on date)
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const phrase = DAILY_PHRASES[dayOfYear % DAILY_PHRASES.length];
  const fact = CULTURE_FACTS[dayOfYear % CULTURE_FACTS.length];
  const nextFact = CULTURE_FACTS[(dayOfYear + 1) % CULTURE_FACTS.length];

  const phraseVal = document.getElementById('daily-phrase-val');
  const phraseSub = document.getElementById('daily-phrase-sub');
  const factVal   = document.getElementById('daily-fact-val');

  if (phraseVal) {
    phraseVal.textContent = phrase.danish;
    phraseVal.setAttribute('lang', 'da');
  }
  if (phraseSub) phraseSub.textContent = phrase.meaning;
  const dateVal = document.getElementById('daily-date');
  if (dateVal) dateVal.textContent = new Intl.DateTimeFormat(window.currentLang || 'en', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Copenhagen'
  }).format(new Date());
  if (factVal)   factVal.textContent = fact;

  // Daylight (approximate for Copenhagen)
  const m = new Date().getMonth() + 1;
  const daylightHours = {
    1:'7h 15min', 2:'9h 20min', 3:'12h 10min', 4:'14h 40min',
    5:'16h 50min', 6:'17h 30min', 7:'17h 5min', 8:'15h 10min',
    9:'12h 30min', 10:'10h 10min', 11:'8h 5min', 12:'7h 0min'
  };
  const lightVal = document.getElementById('daily-light-val');
  const lightSub = document.getElementById('daily-light-sub');
  if (lightVal) lightVal.textContent = daylightHours[m];
  if (lightSub) {
    const notes = {1:'Dark season. Get a daylight lamp.', 2:'Light returning. Hang in there!',
      3:'Spring is here. Cyclists rejoice.', 4:'Beautiful golden evenings.',
      5:'Nearly midsummer magic.', 6:'Midsummer! Barely dark at midnight.',
      7:'Peak Danish summer. Everyone\'s at the beach.', 8:'Still glorious.',
      9:'Autumn colours arriving.', 10:'Cosy season begins. Hygge time.',
      11:'Dark arrives early. Candles out.', 12:'Jul (Christmas). Magical, despite the cold.'};
    lightSub.textContent = notes[m];
  }

  // Weather placeholder (would use real API in production)
  const weatherVal = document.getElementById('daily-weather-val');
  const seasons = {
    spring: '11°C · Cloudy with some sun · Good cycling weather',
    summer: '22°C · Partly sunny · Perfect beach day',
    autumn: '8°C · Rain likely · Bring a jacket',
    winter: '2°C · Cold, possibly snowy · Layer up'
  };
  const season = document.documentElement.getAttribute('data-season') || 'spring';
  if (weatherVal && !weatherVal.dataset.live) weatherVal.textContent = seasons[season];
};

/* ══════════════════════════════════════════════════════
   LAYOUT HELPERS
══════════════════════════════════════════════════════ */
const showAppLayout = () => {
  const app = document.getElementById('app-layout');
  if (app) app.classList.remove('hidden');
  // Hero collapse is driven by body.app-active in CSS, NOT inline styles —
  // synchronous inline writes during render were defeating the transition.
  document.body.classList.add('app-active');
};

/* Real "go home" navigation — used by the ANKOMMER logo and the
   Home button at the top of the chapter rail. Hides the chapter view,
   restores the hero, clears #chapter-N from the URL, and brings the
   user fully back to the landing page. */
window.scrollToTop = () => {
  // As the guide (guide.html), home is the main page, a document of its own.
  if (window.ANK_HOME) {
    const to = window.ANK_HOME + '?lang=' + (window.currentLang || 'en') + (window.__homeAnchor || '');
    window.__homeAnchor = '';
    location.assign(to);
    return;
  }
  Layer.reset();
  ++_chapterNavigation;
  // Tear down chapter view if open
  const app  = document.getElementById('app-layout');
  const main = document.getElementById('main-content');
  if (app)  app.classList.add('hidden');
  const aside = document.getElementById('chapter-aside');
  if (aside) { aside.replaceChildren(); aside.hidden = true; }
  if (main) main.innerHTML = '';
  // Drop the body.app-active class — CSS handles the hero re-expansion
  // animation back to 100vh.
  document.body.classList.remove('app-active');
  // Reset state and URL
  if (typeof AppState !== 'undefined') AppState.currentChapter = null;
  window._currentChapterIdx = null;
  if (location.hash && history.replaceState) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  // Reset browser tab title to the home title in the active language
  // (audit caught: title persisted last visited chapter even after
  // returning home, hurting bookmarks and history readability).
  if (typeof updatePageTitle === 'function') updatePageTitle();
  // Close mobile rail if open
  const rail = document.getElementById('chapter-rail');
  const hb   = document.getElementById('hamburger');
  if (rail) rail.classList.remove('open');
  if (hb) {
    hb.classList.remove('open');
    hb.setAttribute('aria-expanded', 'false');
  }
  // Close lang dropdown too
  window.closeLangMenu?.();
  // Scroll to top
  window.scrollTo({ top: 0, behavior: scrollMode() });
};
// Public alias — clearer name for future callers
window.goHome = window.scrollToTop;

/* ══════════════════════════════════════════════════════
   PRINT CHECKLIST — collects all incomplete tasks
══════════════════════════════════════════════════════ */
window.printChecklist = () => {
  const lang = window.currentLang || 'en';
  // Translated print headers (everything visible in the printed document,
  // including the browser-tab <title> below)
  const PRINT_T = {
    title:    { en:'My Denmark Checklist', fr:'Ma Liste pour le Danemark', ar:'قائمتي للدنمارك', es:'Mi Lista de Dinamarca', da:'Min Danmarks-tjekliste', de:'Meine Dänemark-Checkliste', uk:'Мій список для Данії', pl:'Moja lista dla Danii', ur:'ڈنمارک کی میری چیک لسٹ', fa:'چک‌لیست دانمارک من' },
    printed:  { en:'Printed from ANKOMMER', fr:'Imprimé depuis ANKOMMER', ar:'طُبع من ANKOMMER', es:'Impreso desde ANKOMMER', da:'Udskrevet fra ANKOMMER', de:'Gedruckt aus ANKOMMER', uk:'Надруковано з ANKOMMER', pl:'Wydrukowano z ANKOMMER', ur:'ANKOMMER سے پرنٹ کیا گیا', fa:'چاپ شده از ANKOMMER' },
    done:     { en:'done', fr:'effectué', ar:'منجز', es:'listo', da:'klaret', de:'erledigt', uk:'виконано', pl:'wykonane', ur:'مکمل', fa:'انجام شد' },
    footer:   { en:'ANKOMMER · Your life in Denmark. Chapter by chapter.', fr:'ANKOMMER · Votre vie au Danemark. Chapitre par chapitre.', ar:'ANKOMMER · حياتك في الدنمارك. فصلاً تلو الآخر.', es:'ANKOMMER · Tu vida en Dinamarca. Capítulo a capítulo.', da:'ANKOMMER · Dit liv i Danmark. Kapitel for kapitel.', de:'ANKOMMER · Dein Leben in Dänemark. Kapitel für Kapitel.', uk:'ANKOMMER · Ваше життя в Данії. Розділ за розділом.', pl:'ANKOMMER · Twoje życie w Danii. Rozdział po rozdziale.', ur:'ANKOMMER · ڈنمارک میں آپ کی زندگی۔ باب در باب۔', fa:'ANKOMMER · زندگی شما در دانمارک. فصل به فصل.' }
  };
  const _pt = (key) => PRINT_T[key][lang] || PRINT_T[key].en;
  const lines = [];
  const printLang = /^[a-z]{2}$/.test(lang) ? lang : 'en';
  lines.push(`<html lang="${printLang}" dir="${['ar', 'fa', 'ur'].includes(printLang) ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${_pt('title')} — ANKOMMER</title>`);
  lines.push(`<style>
    body{font-family:Georgia,serif;max-width:680px;margin:40px auto;color:#1a1a2e;line-height:1.6}
    h1{font-size:26px;color:#C60C30;border-bottom:2px solid #C60C30;padding-bottom:8px}
    h2{font-size:20px;color:#2E6DA4;margin:24px 0 8px}
    .task{display:flex;align-items:flex-start;gap:10px;padding:6px 0;border-bottom:1px solid #eee}
    .box{width:16px;height:16px;border:2px solid #888;border-radius:3px;flex-shrink:0;margin-top:3px}
    .done .box{background:#6A9E6A;border-color:#6A9E6A}
    .done .label{text-decoration:line-through;color:#999}
    .xp{font-size:14px;color:#888;margin-inline-start:auto;flex-shrink:0;unicode-bidi:plaintext}
    .meta{font-size:14px;color:#888;margin-top:40px;border-top:1px solid #eee;padding-top:12px}
    @media print{body{margin:20px}}
  </style></head><body>`);
  const icon = (value, size) => (typeof Icons !== 'undefined' && Icons.markup) ? Icons.markup(value, size) : value;
  lines.push(`<h1>${icon('i-flag', 26)} ${_pt('title')}</h1>`);
  lines.push(`<p style="color:#888;font-size:14px">${_pt('printed')} · ankommer.org · ${new Date().toLocaleDateString()}</p>`);

  CHAPTERS.forEach(ch => {
    const tasks = ch.checklist || [];
    if (!tasks.length) return;
    const done = tasks.filter(t => AppState.completedTasks[t.id]).length;
    lines.push(`<h2>${icon(ch.icon)} ${ch.title[lang] || ch.title.en} <span style="font-size:14px;font-weight:400;color:#888">(${done}/${tasks.length} ${_pt('done')})</span></h2>`);
    tasks.forEach(t => {
      const isDone = !!AppState.completedTasks[t.id];
      const label = t.text[lang] || t.text.en || t.text;
      lines.push(`<div class="task ${isDone ? 'done' : ''}"><div class="box"></div><span class="label">${label}</span><span class="xp">+${t.xp || 10} VP</span></div>`);
    });
  });

  lines.push(`<div class="meta">${_pt('footer')}</div></body></html>`);
  const w = window.open('', '_blank');
  if (w) {
    w.document.write(lines.join(''));
    w.document.close();
    w.print();
  } else {
    // Popup blocked — silent fail leaves the user thinking the button is
    // broken. Surface a toast so they can re-trigger after allowing popups.
    const msg = {
      en: 'Allow pop-ups to print your checklist',
      fr: 'Autorisez les pop-ups pour imprimer votre liste',
      ar: 'يرجى السماح بالنوافذ المنبثقة لطباعة قائمتك',
      es: 'Permite las ventanas emergentes para imprimir tu lista',
      da: 'Tillad pop op-vinduer for at printe din tjekliste',
      de: 'Pop-ups erlauben, um die Checkliste zu drucken',
      uk: 'Дозвольте спливаючі вікна, щоб роздрукувати список',
      pl: 'Zezwól na wyskakujące okienka, aby wydrukować listę',
      ur: 'پرنٹ کرنے کے لیے پاپ اپ کی اجازت دیں',
      fa: 'برای چاپ، پنجره‌های بازشو را مجاز کنید'
    }[lang] || 'Allow pop-ups to print your checklist';
    if (typeof App !== 'undefined' && App.showToast) App.showToast(msg, 'warning');
  }
};

/* ══════════════════════════════════════════════════════
   COPY TOOL RESULT TO CLIPBOARD
══════════════════════════════════════════════════════ */
window.copyToolResult = (containerId) => {
  const el = document.getElementById(containerId);
  if (!el) return;
  // Extract plain text — strip HTML tags
  const text = el.innerText || el.textContent || '';
  const lang = window.currentLang || 'en';
  const COPY_T = {
    success: { en:'Result copied to clipboard ✓', fr:'Résultat copié ✓', ar:'تم النسخ ✓', es:'Copiado al portapapeles ✓', da:'Kopieret til udklipsholder ✓', de:'In Zwischenablage kopiert ✓', uk:'Скопійовано ✓', pl:'Skopiowano ✓', ur:'کلپ بورڈ پر کاپی کر دیا گیا ✓', fa:'در کلیپ‌بورد کپی شد ✓' },
    fail:    { en:'Copy failed — try selecting the text manually', fr:'Échec de la copie — sélectionnez le texte manuellement', ar:'فشل النسخ — حاول تحديد النص يدوياً', es:'Error al copiar — selecciona el texto manualmente', da:'Kopiering mislykkedes — vælg teksten manuelt', de:'Kopieren fehlgeschlagen — Text manuell auswählen', uk:'Помилка копіювання — виділіть текст вручну', pl:'Kopiowanie nie powiodło się — zaznacz ręcznie', ur:'کاپی ناکام — متن دستی طور پر منتخب کریں', fa:'کپی نشد — متن را دستی انتخاب کنید' }
  };
  navigator.clipboard.writeText(text.trim()).then(() => {
    App.showToast(COPY_T.success[lang] || COPY_T.success.en, 'success');
  }).catch(() => {
    App.showToast(COPY_T.fail[lang] || COPY_T.fail.en, 'error');
  });
};

/* ══════════════════════════════════════════════════════
   TOAST NOTIFICATIONS
══════════════════════════════════════════════════════ */
const App = {
  showToast: (msg, type = '') => {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'toast-out var(--d-2) var(--ease-in) forwards';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
};
window.App = App;
window.Wizard = Wizard;
window.openBjorn = () => Bjorn.open();

/* Skip-to-content chooses the visible focus target: the chapter container
   in chapter mode, or the hero on home. The chapter container has
   tabindex="-1" in HTML; the hero gets it on first activation. Both sit
   inside the persistent main landmark. */

const initNavSurface = () => {
  const nav = document.getElementById('main-nav');
  const hero = document.getElementById('hero');
  if (!nav || !hero) return;
  /* Clear only while the page rests at the top. Once the hero moves under
     the bar, its buttons, numbers and skyline would run through the bar's
     text, so the bar takes its tinted surface from the first scroll. The
     sentinel sits in the flow just before the hero and takes no space. */
  const sentinel = document.createElement('div');
  sentinel.className = 'nav-top-sentinel';
  sentinel.setAttribute('aria-hidden', 'true');
  hero.before(sentinel);
  let overHero = true;
  const sync = () => {
    const over = !window.ANK_HOME && overHero && !document.body.classList.contains('app-active');
    nav.classList.toggle('over-hero', over);
    document.documentElement.dataset.bar = over ? 'sky' : 'page';
  };
  const observer = new IntersectionObserver(([entry]) => {
    overHero = entry.isIntersecting;
    sync();
  }, {threshold: 0});
  observer.observe(sentinel);
  let wasChapter = document.body.classList.contains('app-active');
  new MutationObserver(() => {
    const chapter = document.body.classList.contains('app-active');
    if (chapter !== wasChapter) {
      wasChapter = chapter;
      observer.unobserve(sentinel);
      observer.observe(sentinel);
    }
    sync();
  }).observe(document.body, {attributes:true, attributeFilter:['class']});
  sync();
};

/* A thin light along the top edge of the glass bars and the open sheet follows the pointer.
   Only on a fine pointer, with motion and transparency allowed and effects on. */
const initEdgeLight = () => {
  const root = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const transparency = matchMedia('(prefers-reduced-transparency: reduce)');
  const glass = CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
  const frames = {
    nav: document.getElementById('main-nav'),
    tabbar: document.getElementById('tabbar'),
    bjorn: document.getElementById('bjorn-panel'),
    search: document.querySelector('.search-modal'),
    wizard: document.querySelector('.wizard-modal'),
    tools: document.getElementById('tools-section')
  };
  const last = new Map();
  let x = 0, frame = 0, on = false;
  const paint = () => {
    frame = 0;
    const list = [frames.nav, frames.tabbar, frames[document.body.dataset.layer]].filter(Boolean);
    const rects = list.map(el => el.getBoundingClientRect());
    list.forEach((el, i) => {
      const r = rects[i];
      if (!r.width) return;
      const px = Math.max(-.3 * r.width, Math.min(1.3 * r.width, x - r.left));
      if (Math.abs(px - (last.get(el) ?? -1e4)) < .5) return;
      last.set(el, px);
      el.style.setProperty('--lx', (px / r.width * 100).toFixed(1) + '%');
    });
  };
  const move = event => {
    x = event.clientX;
    if (!frame) frame = requestAnimationFrame(paint);
  };
  const sync = () => {
    const want = glass && fine.matches && !motion.matches && !transparency.matches && root.dataset.effects !== 'off' && !document.hidden;
    if (want === on) return;
    on = want;
    root.classList.toggle('edge-light', on);
    if (on) addEventListener('pointermove', move, { passive: true });
    else {
      removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
  [fine, motion, transparency].forEach(query => query.addEventListener?.('change', sync));
  document.addEventListener('visibilitychange', sync);
  sync();
};

/* One entrance for the hero sky on a first visit to the home page. It waits for the fonts
   (at most 700 ms) and for the visitor's language, then two frames, and never moves text. */
const initHeroEntrance = () => {
  const root = document.documentElement;
  if (!root.classList.contains('will-enter')) return;
  const fonts = Promise.race([document.fonts?.ready, new Promise(resolve => setTimeout(resolve, 700))]);
  const language = () => new Promise(resolve => {
    if (!root.classList.contains('i18n-pending')) { resolve(); return; }
    const watch = new MutationObserver(() => {
      if (root.classList.contains('i18n-pending')) return;
      watch.disconnect();
      resolve();
    });
    watch.observe(root, { attributes: true, attributeFilter: ['class'] });
  });
  fonts.then(language).then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!root.classList.contains('will-enter')) return;
    root.classList.add('is-entering');
    root.classList.remove('will-enter');
    setTimeout(() => root.classList.remove('is-entering'), 1500);
  })));
};

const initVisualViewport = () => {
  const viewport = window.visualViewport;
  if (!viewport) return;
  const sync = () => {
    const height = viewport.height || window.innerHeight;
    const keyboard = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
    document.documentElement.style.setProperty('--visual-viewport-height', `${height}px`);
    document.documentElement.style.setProperty('--keyboard-inset', `${keyboard}px`);
    // Bjørn's starter questions wrap into rows only when the visible screen is tall enough for them and the typing box.
    document.documentElement.classList.toggle('vv-short', height < 640);
  };
  sync();
  viewport.addEventListener('resize', sync);
  viewport.addEventListener('scroll', sync);
};

document.addEventListener('DOMContentLoaded', () => {
  const skip = document.querySelector('.skip-to-content');
  if (!skip) return;
  skip.addEventListener('click', (e) => {
    e.preventDefault();
    const main = document.getElementById('main-content');
    const app  = document.getElementById('app-layout');
    const hero = document.getElementById('hero');
    let target = main;
    // If chapter mode isn't active OR app-layout is hidden, focus hero.
    if (!app || app.classList.contains('hidden') || !document.body.classList.contains('app-active')) {
      target = hero;
    }
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    // Focus FIRST (synchronous), then scroll. Earlier order (scroll →
    // rAF → focus) failed because the smooth-scroll animation seemed to
    // interfere with focus() in some Chromium builds — focus would
    // silently bail back to <body>. Synchronous focus is rock-solid.
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: scrollMode(), block: 'start' });
  });
});

/* ══════════════════════════════════════════════════════
   SCROLL ANIMATIONS (Intersection Observer)
══════════════════════════════════════════════════════ */
const initScrollAnimations = () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  ['.tool-card', '.daily-card', '.section-header'].forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.style.cssText += `;opacity:0;transform:translateY(28px);transition:opacity 0.5s ${i * 0.07}s ease,transform 0.5s ${i * 0.07}s ease`;
      observer.observe(el);
    });
  });
};

/* ══════════════════════════════════════════════════════
   CHAPTERS PREVIEW GRID
   Renders all chapters as clickable cards on the landing
   page. Re-runs on every language switch.
══════════════════════════════════════════════════════ */
const renderChaptersPreview = () => {
  const grid = document.getElementById('chapters-preview-grid');
  if (!grid) return;
  const chapData = (typeof CHAPTERS !== 'undefined' && CHAPTERS) || window.CHAPTERS;
  if (!chapData || !Array.isArray(chapData)) return;
  const lang = window.currentLang || 'en';
  const L = l => (l && (l[lang] || l.en)) || '';

  grid.innerHTML = chapData.map(ch => {
    const title    = L(ch.title);
    const subtitle = L(ch.subtitle);
    const readTimeRaw = ch.readTime || '';
    const readTime    = readTimeRaw
      ? `${String(readTimeRaw).replace(/\s*min\s*$/i, '').trim()} ${t_('minUnit', lang)}`
      : '';
    const num      = String(ch.id + 1).padStart(2, '0');
    return `<li><button
      class="ch-preview-card"
      onclick="openChapter(${ch.id})"
      style="--ch-color: ${ch.color || 'var(--nordic-blue)'}"
    >
      <span class="ch-preview-icon" aria-hidden="true">${ch.icon}</span>
      <span class="ch-preview-num num" aria-hidden="true">${num}</span>
      <span class="vh">${i18n.t('chapter_label')} ${ch.id + 1}</span>
      <span class="ch-preview-title">${title}</span>
      <span class="ch-preview-sub">${subtitle}</span>
      ${readTime ? `<span class="ch-preview-time">${readTime}</span>` : ''}
    </button></li>`;
  }).join('');
  grid.style.setProperty('--rows', Math.ceil(chapData.length / 2));
};
window.renderChaptersPreview = renderChaptersPreview;

/* ══════════════════════════════════════════════════════
   LIVE STATS TRACKER
   Uses CountAPI (free, no-account hit counter) with
   localStorage fallback when offline.
══════════════════════════════════════════════════════ */
const StatsTracker = (() => {
  /* The site's own counter (cloudflare-worker/counter): two totals and no
     personal data. One hit per browser session for visitors, one per
     answered Bjørn question. Every answer carries both totals; they are
     cached in localStorage so the last known numbers show at once on the
     next visit. Only the live site counts: local copies and previews show
     the snapshot shipped in the HTML. */
  const API  = 'https://ankommer-counter.ankommer.workers.dev';
  const KEYS = ['visitors', 'bjorn-questions'];
  const LIVE_COUNTER = /^(www\.)?ankommer\.org$/.test(location.hostname);

  /* Smooth count-up animation — but the COUNTER MUST BE CORRECT even if
     rAF never fires. Browsers throttle rAF in backgrounded tabs (and in
     headless / automated testing tabs), so the previous version left the
     display frozen at the wrong number until the user re-focused the tab.
     New approach:
       1. Write the final value synchronously up-front (always correct).
       2. Then start an rAF animation from `fromRaw` toward `n`. If the
          rAF runs, the user sees a count-up. If rAF is throttled, the
          synchronous write already won — display = truth.
     Per-element token cancels prior in-flight animations so back-to-back
     updates can't stomp each other. */
  const _rafTokens = new WeakMap();
  /* The number currently shown, kept as a number. Re-reading textContent
     after toLocaleString() fails on locales with non-Latin digits (ar-EG,
     fa-IR), which made a repeat update count up from 0. The first read
     is the plain digits shipped in the HTML. */
  const _shown = new WeakMap();
  const animateTo = (el, target) => {
    if (!el) return;
    const n = parseInt(target);
    if (isNaN(n) || n < 0) return;
    const fromRaw = _shown.has(el)
      ? _shown.get(el)
      : (parseInt((el.textContent || '').replace(/[^0-9]/g, '')) || 0);
    _shown.set(el, n);
    // Cancel any prior animation on this element
    const prior = _rafTokens.get(el);
    if (prior) { cancelAnimationFrame(prior); _rafTokens.delete(el); }
    // Synchronous final value FIRST — rAF is icing.
    el.textContent = n.toLocaleString();
    if (fromRaw === n) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const dur = 1600;
    const start = performance.now();
    // Reset to start value for the animation if rAF is alive (will overwrite
    // the synchronous final value on first tick, then ease toward target).
    const tick = (now) => {
      const p    = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const v = Math.round(fromRaw + (n - fromRaw) * ease);
      _shown.set(el, v);
      el.textContent = v.toLocaleString();
      if (p < 1) {
        _rafTokens.set(el, requestAnimationFrame(tick));
      } else {
        _rafTokens.delete(el);
        el.textContent = n.toLocaleString();
      }
    };
    _rafTokens.set(el, requestAnimationFrame(tick));
  };

  /* Read the cached count from localStorage (no network needed). */
  const localGet  = (key) => parseInt(safeGetItem(`ankommer_cnt_${key}`)) || 0;

  /* The HTML ships a real snapshot of each counter; never show less.
     When the counter cannot be reached,
     falling back to this browser's own tally showed first-time visitors
     "1 newcomers helped". Read once in init(), before anything animates. */
  const snapshot = {};
  const readSnapshot = (elId, key) => {
    const el = document.getElementById(elId);
    snapshot[key] = parseInt((el?.textContent || '').replace(/[^0-9]/g, '')) || 0;
  };
  const seenNow = {};
  const bestKnown = (key) => Math.max(localGet(key), snapshot[key] || 0, seenNow[key] || 0);

  /* Add one to a counter and return its live total (or the cached value
     if that is higher). Caches every total the answer carries. */
  const apiHit = async (key) => {
    if (!LIVE_COUNTER) throw new Error('counter off');
    const r = await fetch(`${API}/hit/${key}`, { method: 'POST', cache: 'no-store', keepalive: true });
    if (!r.ok) throw new Error(r.status);
    const d = await r.json();
    const counts = d.counts || { [key]: d.count };
    for (const k of KEYS) {
      const n = parseInt(counts[k]) || 0;
      if (n > (seenNow[k] || 0)) seenNow[k] = n;
      if (n > localGet(k)) safeSetItem(`ankommer_cnt_${k}`, n);
    }
    // The answer counts even when this browser cannot store it.
    return Math.max(bestKnown(key), parseInt(counts[key]) || 0);
  };

  /* Show a cached count instantly if we have one, then the live API call
     updates it. With no cache yet, leave the HTML value (a real snapshot)
     in place rather than flashing 0 before the API responds. */
  const showCached = (elId, key) => {
    const el = document.getElementById(elId);
    if (!el) return;
    const cached = localGet(key);
    if (cached > (snapshot[key] || 0)) animateTo(el, cached);
  };

  /* Count visitor once per browser session */
  const trackVisitor = async () => {
    const el = document.getElementById('stat-visitors');
    // Show cached value immediately while fetch runs
    showCached('stat-visitors', 'visitors');
    try {
      if (sessionStorage.getItem('ankommer_session')) return; // already counted
      sessionStorage.setItem('ankommer_session', '1');
    } catch (_) { /* storage disabled (e.g. private mode) — count anyway, never throw */ }
    try {
      const count = await apiHit('visitors');
      animateTo(el, count);
      // The same answer carries the Bjørn total.
      showCached('stat-bjorn', 'bjorn-questions');
    } catch (_) {
      animateTo(el, bestKnown('visitors'));
    }
  };

  /* Count each answered Bjørn question */
  const trackBjornQuestion = async () => {
    const el = document.getElementById('stat-bjorn');
    try {
      const count = await apiHit('bjorn-questions');
      animateTo(el, count);
    } catch (_) {
      animateTo(el, bestKnown('bjorn-questions'));
    }
  };

  const init = () => {
    // Show the last known totals instantly while the live ones load.
    readSnapshot('stat-visitors', 'visitors');
    readSnapshot('stat-bjorn',    'bjorn-questions');
    showCached('stat-visitors',  'visitors');
    showCached('stat-bjorn',     'bjorn-questions');
    // Then fire live updates
    trackVisitor();
    window.addEventListener('bjornMessageSent', trackBjornQuestion);
  };

  return { init, trackBjornQuestion };
})();
window.StatsTracker = StatsTracker;

const animateHeroStats = () => StatsTracker.init();

// Keep the original hero wherever it fits. Measure the main skyline spire,
// excluding the SVG's empty sky and thin decorative antenna above the roofs.
const initHeroFit = () => {
  const hero = document.getElementById('hero');
  const content = hero?.querySelector('.hero-content');
  const stats = hero?.querySelector('.hero-stats');
  const spire = hero?.querySelector('.sky-spire');
  // The hero now sticks behind the page and the counters sit in its text column, so nothing needs fitting.
  if (document.getElementById('tabbar') || !stats?.offsetParent || !content || !spire) return;
  const fit = () => {
    if (document.body.classList.contains('app-active')) return;
    hero.classList.remove('hero-crowded');
    hero.style.removeProperty('--hero-skyline-height');
    if (window.matchMedia('(min-width: 601px)').matches) {
      const bounds = hero.getBoundingClientRect();
      const skylineTop = spire.getBoundingClientRect().top - bounds.top;
      const statsBottom = content.offsetTop + stats.offsetTop + stats.offsetHeight;
      const rows = new Set([...stats.querySelectorAll('.hero-stat')].map(el => el.offsetTop));
      if (statsBottom > skylineTop || rows.size > 1) {
        hero.style.setProperty('--hero-skyline-height', `${bounds.height - skylineTop}px`);
        hero.classList.add('hero-crowded');
      }
    }
  };
  const observer = new ResizeObserver(fit);
  observer.observe(content);
  observer.observe(hero.querySelector('.hero-skyline'));
  window.addEventListener('resize', fit);
  window.addEventListener('langChange', fit);
  // Returning home: let the hero finish opening, then measure.
  let wasApp = document.body.classList.contains('app-active');
  const afterExpand = () => {
    const isApp = document.body.classList.contains('app-active');
    if (isApp === wasApp) return;
    wasApp = isApp;
    if (isApp) return;
    let done = false;
    const run = (e) => {
      if (done || (e && (e.target !== hero || e.propertyName !== 'height'))) return;
      done = true;
      hero.removeEventListener('transitionend', run);
      fit();
    };
    hero.addEventListener('transitionend', run);
    setTimeout(run, 450);
  };
  new MutationObserver(afterExpand).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.fonts.ready.then(fit);
  fit();
};

/* ══════════════════════════════════════════════════════
   MOBILE SIDEBAR
══════════════════════════════════════════════════════ */
const initMobileSidebar = () => {
  const hamburger = document.getElementById('hamburger');
  const rail = document.getElementById('chapter-rail');
  let railTrap = null;
  let railReturn = null;

  const closeRail = () => {
    if (!rail) return;
    rail.classList.remove('open');
    rail.setAttribute('role', 'complementary');
    rail.removeAttribute('aria-modal');
    rail.setAttribute('aria-labelledby', 'rail-header');
    hamburger?.classList.remove('open');
    hamburger?.setAttribute('aria-expanded', 'false');
    Layer.closed('rail');
    const returnTo = railReturn || hamburger;
    railTrap?.deactivate();
    railTrap = null;
    railReturn = null;
    if (returnTo?.isConnected && document.activeElement !== returnTo) returnTo.focus({ preventScroll: true });
  };
  window.closeChapterRail = closeRail;

  window.openChapterRail = () => {
    if (!rail) return;
    // From 1024 the list is a column beside the text, not a drawer: move focus to the current row.
    if (!window.isDrawerRail()) {
      (rail.querySelector('.rail-item.active') || rail.querySelector('.rail-item'))?.focus({ preventScroll: true });
      revealRailRow();
      return;
    }
    if (rail.classList.contains('open')) return;
    railReturn = document.activeElement;
    window.closeLangMenu?.();
    rail.classList.add('open');
    rail.setAttribute('role', 'dialog');
    rail.setAttribute('aria-modal', 'true');
    rail.setAttribute('aria-labelledby', 'rail-header');
    hamburger?.classList.add('open');
    hamburger?.setAttribute('aria-expanded', 'true');
    Layer.open('rail', { el: rail, close: closeRail, reopen: window.openChapterRail });
    railTrap = FocusTrap(rail, { onEscape: closeRail });
    railTrap.activate(railReturn);
    requestAnimationFrame(() => {
      (rail?.querySelector('.rail-item.active') || rail?.querySelector('.rail-item'))?.focus({ preventScroll: true });
      rail?.querySelector('.rail-item.active')?.scrollIntoView({ behavior: scrollMode(), block: 'center' });
    });
  };
  hamburger?.addEventListener('click', () => rail?.classList.contains('open') ? closeRail() : window.openChapterRail());
  // Crossing 1024: an open drawer closes as the list becomes a column (focus stays on its row);
  // focus left in the column moves to the text when the column becomes a closed drawer.
  window.matchMedia(MQ_DRAWER).addEventListener?.('change', e => {
    if (!e.matches && document.body.classList.contains('app-active')) _openDefaultSections();
    if (!rail) return;
    const inRail = rail.contains(document.activeElement) ? document.activeElement : null;
    if (!e.matches) {
      if (!rail.classList.contains('open')) return;
      closeRail();
      inRail?.focus({ preventScroll: true });
      revealRailRow();
    } else if (inRail && !rail.classList.contains('open')) {
      document.getElementById('main-content')?.focus({ preventScroll: true });
    }
  });
};

/* ══════════════════════════════════════════════════════
   LOADING SCREEN
══════════════════════════════════════════════════════ */
const hideLoader = () => { document.getElementById('loader')?.classList.add('done'); };

/* ══════════════════════════════════════════════════════
   LANGUAGE BUTTONS
══════════════════════════════════════════════════════ */
const initLangButtons = () => {
  const syncCurrentLang = () => {
    const selector = document.querySelector('.lang-selector');
    const currentLang = (window.currentLang || 'en').toUpperCase();
    if (selector) selector.dataset.currentLang = currentLang;
    const currentCode = selector?.querySelector('#lang-current-code');
    if (currentCode) currentCode.textContent = currentLang;
    document.querySelectorAll('.lang-btn').forEach(button => {
      const active = button.dataset.lang === (window.currentLang || 'en');
      button.classList.toggle('active', active);
      button.setAttribute('aria-checked', active ? 'true' : 'false');
      button.tabIndex = selector?.classList.contains('open') && active ? 0 : -1;
    });
  };
  syncCurrentLang();
  window.addEventListener('langChange', syncCurrentLang);

  const selector = document.querySelector('.lang-selector');
  const trigger = selector?.querySelector('.lang-trigger');
  const _closeLang = () => {
    selector?.classList.remove('open');
    trigger?.setAttribute('aria-expanded', 'false');
    document.querySelectorAll('.lang-btn').forEach(button => { button.tabIndex = -1; });
  };
  const _toggleLang = () => {
    const opening = !selector.classList.contains('open');
    selector.classList.toggle('open', opening);
    trigger?.setAttribute('aria-expanded', opening ? 'true' : 'false');
    if (opening) {
      syncCurrentLang();
      requestAnimationFrame(() => selector.querySelector('.lang-btn[aria-checked="true"]')?.focus({ preventScroll: true }));
    } else document.querySelectorAll('.lang-btn').forEach(button => { button.tabIndex = -1; });
  };
  window.closeLangMenu = _closeLang;
  if (selector) {
    selector.addEventListener('click', (e) => {
      if (e.target.closest('.lang-btn')) {
        const hadFocus = selector.contains(document.activeElement);
        i18n.setLang(e.target.closest('.lang-btn').dataset.lang);
        _closeLang();
        if (hadFocus) trigger?.focus({ preventScroll: true });
      } else if (e.target.closest('.lang-trigger')) _toggleLang();
    });
    selector.addEventListener('keydown', (e) => {
      if (e.target === trigger && ['Enter', ' ', 'Spacebar'].includes(e.key)) {
        e.preventDefault();
        _toggleLang();
        return;
      }
      const buttons = [...selector.querySelectorAll('.lang-btn')];
      const current = e.target.closest('.lang-btn');
      if (!current || !selector.classList.contains('open')) return;
      let next = buttons.indexOf(current);
      if (e.key === 'ArrowDown') next = (next + 1) % buttons.length;
      else if (e.key === 'ArrowUp') next = (next - 1 + buttons.length) % buttons.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = buttons.length - 1;
      else if (e.key === 'Escape') {
        e.preventDefault();
        _closeLang();
        trigger?.focus({ preventScroll: true });
        return;
      } else if (e.key === 'Tab') {
        _closeLang();
        return;
      } else return;
      e.preventDefault();
      buttons.forEach(button => { button.tabIndex = -1; });
      buttons[next].tabIndex = 0;
      buttons[next].focus({ preventScroll: true });
    });
    document.addEventListener('click', (e) => {
      if (selector.classList.contains('open') && !selector.contains(e.target) && !e.target.closest('#mobile-overlay')) {
        _closeLang();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && selector.classList.contains('open') && !selector.contains(e.target)) _closeLang();
    });
  }

  document.getElementById('mobile-overlay')?.addEventListener('click', () => Layer.closeTop());

};

/* ══════════════════════════════════════════════════════
   FILTER BUTTONS (stories)
══════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════
   BEGIN JOURNEY BUTTON
══════════════════════════════════════════════════════ */
const initBeginBtn = () => {
  const btn = document.getElementById('begin-btn');
  if (!btn) return;

  if (AppState.wizardDone) {
    btn.removeAttribute('data-open');
    btn.removeAttribute('aria-haspopup');
    btn.removeAttribute('aria-controls');
    btn.textContent = t_('continueJourney', window.currentLang || 'en');
    btn.addEventListener('click', () => goWeek1());
  } else {
    btn.dataset.open = 'wizard';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-controls', 'wizard-overlay');
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => Wizard.open());
  }
};

/* ══════════════════════════════════════════════════════
   WIZARD CLOSE
══════════════════════════════════════════════════════ */
const initWizardClose = () => {
  document.getElementById('wizard-close')?.addEventListener('click', () => Wizard.close());
  document.getElementById('wizard-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'wizard-overlay') Wizard.close();
  });
};

/* ══════════════════════════════════════════════════════
   MAIN INIT
══════════════════════════════════════════════════════ */
/* ══════════════════════════════════════════════════════
   GLOBAL SEARCH — Ctrl/Cmd+K across all chapter content
══════════════════════════════════════════════════════ */
const Search = (() => {
  let searchIndex = [];
  let selectedIdx = -1;
  let pointerAt = '';
  let hoverArmed = false;
  let debounce = null;
  let pendingQuery = false;

  const buildIndex = () => {
    searchIndex = [];
    (CHAPTERS || []).forEach(ch => {
      const lang = window.currentLang || 'en';
      const chTitle = ch.title?.[lang] || ch.title?.en || '';
      const chSub   = ch.subtitle?.[lang] || ch.subtitle?.en || '';
      const chIntro = ch.intro?.[lang] || ch.intro?.en || '';

      // Index the chapter itself
      searchIndex.push({
        type: 'chapter', chapterId: ch.id, icon: ch.icon,
        title: chTitle, sub: chSub,
        body: chIntro, color: ch.color,
      });

      // Index each section. sectionIdx is needed so a search hit on a
      // section can scroll-and-expand the matching <details> after the
      // chapter loads, instead of dropping the user at the chapter top.
      (ch.sections || []).forEach((sec, sectionIdx) => {
        const secTitle = sec.title?.[lang] || sec.title?.en || '';
        const secBody  = (sec.content?.[lang] || sec.content?.en || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
        searchIndex.push({
          type: 'section', chapterId: ch.id, sectionIdx, icon: sec.icon || ch.icon,
          title: secTitle, sub: `${ch.icon} ${chTitle}`,
          body: secBody, color: ch.color,
        });
      });

      // Index checklist items
      (ch.checklist || []).forEach(item => {
        const itemText = item.text?.[lang] || item.text?.en || '';
        searchIndex.push({
          type: 'task', chapterId: ch.id, taskId: item.id, icon: '☑️',
          title: itemText, sub: `${ch.icon} ${chTitle} · ${i18n.t('search_checklist')}`,
          body: '', color: ch.color,
        });
      });
    });
  };

  const query = (q) => {
    if (!q || q.length < 2) return [];
    // Quotes and punctuation around a word are not part of it: "CPR" and cpr. both find CPR.
    const typed = q.toLowerCase().split(/\s+/).filter(Boolean);
    const bare  = typed.map(t => t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter(Boolean);
    const terms = bare.length ? bare : typed;
    const scored = searchIndex.map(item => {
      const haystack = `${item.title} ${item.sub} ${item.body}`.toLowerCase();
      let score = 0;
      terms.forEach(t => {
        if (item.title.toLowerCase().includes(t)) score += 10;
        if (item.sub.toLowerCase().includes(t)) score += 5;
        if (item.body.toLowerCase().includes(t)) score += 2;
      });
      return { ...item, score };
    }).filter(r => r.score > 0).sort((a, b) => b.score - a.score);
    return scored.slice(0, 8);
  };

  // Escape HTML special chars — prevents XSS when user input is rendered into innerHTML
  const escapeHtml = (str) => String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

  const highlight = (text, q) => {
    const terms = q.split(/\s+/).filter(t => t.length >= 2)
      .sort((a, b) => b.length - a.length)
      .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!terms.length) return escapeHtml(text);
    const pattern = new RegExp(terms.join('|'), 'gi');
    let out = '', end = 0;
    for (const match of String(text).matchAll(pattern)) {
      out += escapeHtml(String(text).slice(end, match.index)) + '<mark>' + escapeHtml(match[0]) + '</mark>';
      end = match.index + match[0].length;
    }
    return out + escapeHtml(String(text).slice(end));
  };

  const render = (results, q) => {
    const el = document.getElementById('search-results');
    if (!el) return;
    const cbInput = document.getElementById('search-input');
    selectedIdx = -1;
    hoverArmed = false;
    // Combobox: a fresh render rebuilds the option list, so clear any
    // previously-tracked active descendant. Arrow keys re-establish it.
    if (cbInput) cbInput.removeAttribute('aria-activedescendant');

    const _l = window.currentLang || 'en';
    if (!q || q.length < 2) {
      if (cbInput) cbInput.setAttribute('aria-expanded', 'false');
      el.innerHTML = `<div class="search-empty">
        <div class="search-empty-icon">🔍</div>
        <div class="search-empty-text">${t_('searchHint', _l)}</div>
      </div>`;
      return;
    }

    if (!results.length) {
      if (cbInput) cbInput.setAttribute('aria-expanded', 'false');
      // escapeHtml prevents XSS from user query appearing in innerHTML
      el.innerHTML = `<div class="search-empty"><div class="search-empty-icon">🤷</div><div class="search-empty-text">${t_('searchNoResults', _l, escapeHtml(q))}</div></div>`;
      return;
    }

    if (cbInput) cbInput.setAttribute('aria-expanded', 'true');

    const typeLabel = { chapter: t_('searchTypeChapter', _l), section: t_('searchTypeTopic', _l), task: t_('searchTypeTask', _l) };

    el.innerHTML = `<ul class="search-result-list" role="listbox" id="search-listbox">
      ${results.map((r, i) => `
        <li class="search-result-item" role="option" id="search-opt-${i}" aria-selected="false" data-idx="${i}" data-chapter="${r.chapterId}" data-section="${r.sectionIdx ?? ''}" data-task="${/^[\w-]+$/.test(r.taskId || '') ? r.taskId : ''}">
          <div class="sri-icon">${r.icon}</div>
          <div class="sri-body">
            <div class="sri-title">${highlight(r.title, q)}</div>
            <div class="sri-sub"><span class="sri-context">${highlight(r.sub, q)}</span> <span class="sri-type">${typeLabel[r.type]}</span></div>
          </div>
          <div class="sri-arrow">→</div>
        </li>
      `).join('')}
    </ul>`;

    el.querySelectorAll('.search-result-item').forEach(item => {
      item.addEventListener('click', () => {
        activateResult(item);
      });
      // Results that appear under a resting pointer must not take the keyboard selection: only a real move does.
      item.addEventListener('mousemove', () => {
        if (!hoverArmed || selectedIdx === parseInt(item.dataset.idx)) return;
        el.querySelectorAll('.search-result-item').forEach(i => { i.classList.remove('active'); i.setAttribute('aria-selected', 'false'); });
        item.classList.add('active');
        item.setAttribute('aria-selected', 'true');
        selectedIdx = parseInt(item.dataset.idx);
        if (cbInput) cbInput.setAttribute('aria-activedescendant', item.id);
      });
    });
  };

  const activateResult = async (item) => {
    const chapter = parseInt(item.dataset.chapter);
    const section = item.dataset.section;
    const task = item.dataset.task;
    close();
    if (!await openChapter(chapter)) return;
    if (section !== '' && section !== undefined) {
      const sec = document.getElementById(`ch-sec-${chapter}-${parseInt(section)}`);
      if (sec) {
        if (!sec.classList.contains('open')) toggleSection(sec.id);
        sec.scrollIntoView({ behavior: scrollMode(), block: 'start' });
        sec.querySelector('.section-toggle')?.focus({ preventScroll: true });
      }
    } else if (task) window.showChecklistTask(task);
  };

  let focusTrap = null;
  let focusFrames = [];
  let focusTimer = null;

  const open = () => {
    const overlay = document.getElementById('search-overlay');
    const input   = document.getElementById('search-input');
    if (!overlay || !overlay.classList.contains('hidden')) return;
    const trigger = document.activeElement;
    if (document.getElementById('chapter-rail')?.classList.contains('open')) window.closeChapterRail?.();
    buildIndex();
    _loadFullChapters().then(() => {
      if (overlay.classList.contains('hidden')) return;
      buildIndex();
      // Once the reader has picked a result, the list stays as it is until they type again,
      // so the full index arriving cannot move or remove their choice.
      if (selectedIdx >= 0) return;
      const q = input.value.trim();
      render(query(q), q);
    });
    overlay.classList.remove('hidden');
    place();
    window.addEventListener('resize', place);
    Layer.open('search', { el: overlay, close, reopen: open });
    focusTrap = FocusTrap(overlay, { onEscape: close });
    focusTrap.activate(trigger);
    const focusInput = () => {
      if (overlay.classList.contains('hidden')) return;
      input?.focus({ preventScroll: true });
      input?.select();
    };
    focusFrames = [];
    focusFrames.push(requestAnimationFrame(() => {
      focusFrames.push(requestAnimationFrame(focusInput));
    }));
    focusTimer = setTimeout(() => {
      if (document.activeElement !== input) {
        focusInput();
      }
    }, 100);
    render([], '');
  };

  // At 1024 and wider the panel hangs under the search button
  const place = () => {
    const modal = document.querySelector('#search-overlay .search-modal');
    const rect = document.getElementById('search-open-btn')?.getBoundingClientRect();
    if (!modal || !rect || !rect.width || window.isSheetLayout?.()) return;
    const endGap = document.documentElement.dir === 'rtl' ? rect.left : window.innerWidth - rect.right;
    modal.style.setProperty('--search-end', `${Math.max(16, endGap)}px`);
  };

  const close = () => {
    const overlay = document.getElementById('search-overlay');
    if (!overlay || overlay.classList.contains('hidden')) return;
    window.removeEventListener('resize', place);
    focusFrames.forEach(cancelAnimationFrame);
    focusFrames = [];
    clearTimeout(focusTimer);
    focusTimer = null;
    // A search typed just before closing must not fill the next, empty search.
    clearTimeout(debounce);
    debounce = null;
    Layer.closed('search');
    focusTrap?.deactivate();
    focusTrap = null;
    overlay.classList.add('hidden');
    const input = document.getElementById('search-input');
    if (input) {
      input.value = '';
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
    }
  };

  const init = () => {
    document.getElementById('search-open-btn')?.addEventListener('click', open);
    document.getElementById('search-backdrop')?.addEventListener('click', close);
    document.getElementById('search-close')?.addEventListener('click', close);

    // Ctrl+K / Cmd+K opens. Belt-and-suspenders Escape close: the
    // FocusTrap's keydown only fires when focus is inside the overlay,
    // but Maria reported ESC sometimes failing — likely focus escaping
    // to the body in some edge case. Listen at document scope too.
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); open(); }
      else if (e.key === 'Escape') {
        const overlay = document.getElementById('search-overlay');
        if (overlay && !overlay.classList.contains('hidden')) {
          e.preventDefault();
          close();
        }
      }
    });

    // Input handler
    document.getElementById('search-input')?.addEventListener('input', (e) => {
      clearTimeout(debounce);
      const q = e.target.value.trim();
      pendingQuery = true;
      debounce = setTimeout(() => { pendingQuery = false; render(query(q), q); }, 140);
    });

    document.addEventListener('mousemove', (e) => {
      const at = e.screenX + ',' + e.screenY;
      if (at !== pointerAt) { pointerAt = at; hoverArmed = true; }
    }, true);

    // Keyboard navigation inside overlay
    document.getElementById('search-overlay')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && pendingQuery && !(e.target instanceof Element && e.target.closest('button, a'))) {
        clearTimeout(debounce);
        pendingQuery = false;
        const q = (document.getElementById('search-input')?.value || '').trim();
        render(query(q), q);
      }
      const items = document.querySelectorAll('.search-result-item');
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = Math.min(selectedIdx + 1, items.length - 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = Math.max(selectedIdx - 1, 0);
      } else if (e.key === 'Enter') {
        // Enter on the close button closes; it does not open a result.
        if (e.target instanceof Element && e.target.closest('button, a')) return;
        // If the user typed and pressed Enter without using arrow keys,
        // selectedIdx is still -1 — default to the first result so
        // typing+Enter works as a one-shot search (audit caught this
        // failing silently — common UX expectation).
        const idx = selectedIdx >= 0 ? selectedIdx : 0;
        const active = items[idx];
        if (active) {
          e.preventDefault();
          activateResult(active);
        }
        return;
      }
      items.forEach((item, i) => {
        const sel = i === selectedIdx;
        item.classList.toggle('active', sel);
        item.setAttribute('aria-selected', sel ? 'true' : 'false');
      });
      const cbInput = document.getElementById('search-input');
      if (cbInput) {
        if (selectedIdx >= 0 && items[selectedIdx]) cbInput.setAttribute('aria-activedescendant', items[selectedIdx].id);
        else cbInput.removeAttribute('aria-activedescendant');
      }
      items[selectedIdx]?.scrollIntoView({ behavior: scrollMode(), block: 'nearest' });
    });
  };

  return { init, open, close };
})();

const ToolsDock = (() => {
  let trigger = null;
  let focusTrap = null;
  let modeQuery = null;
  const section = () => document.getElementById('tools-section');
  const list = () => document.getElementById('dock-list');
  const cards = () => [...document.querySelectorAll('#tools-section .tool-card')];
  const rows = () => [...document.querySelectorAll('#dock-list .dock-tab')];
  const currentId = () => section()?.querySelector('.tool-card.is-current')?.id || null;

  const labelTool = id => {
    const panel = section();
    const title = document.querySelector(`#${id} h3`);
    if (!panel || !title) return;
    if (!title.id) title.id = `tool-title-${id}`;
    panel.setAttribute('aria-labelledby', title.id);
  };

  const select = id => {
    cards().forEach(card => card.classList.toggle('is-current', card.id === id));
    rows().forEach(row => {
      const selected = row.dataset.tool === id;
      if (window.isSheetLayout?.()) {
        row.classList.toggle('is-current', selected);
        if (selected) row.setAttribute('aria-current', 'page');
        else row.removeAttribute('aria-current');
      }
      else {
        row.setAttribute('aria-selected', selected ? 'true' : 'false');
        row.tabIndex = selected ? 0 : -1;
      }
    });
  };

  const focusCard = id => {
    const card = document.getElementById(id);
    if (!card) return;
    card.tabIndex = -1;
    card.focus({ preventScroll: true });
  };

  const showTool = id => {
    if (!section() || !document.getElementById(id)) return;
    select(id);
    section().dataset.view = 'tool';
    labelTool(id);
    const back = document.getElementById('tools-back');
    if (back) back.hidden = false;
    focusCard(id);
  };

  const close = () => {
    const panel = section();
    if (!panel?.classList.contains('is-open')) return;
    Layer.closed('tools');
    panel.classList.remove('is-open');
    panel.removeAttribute('role');
    panel.removeAttribute('aria-modal');
    panel.removeAttribute('aria-labelledby');
    panel.dataset.view = 'list';
    panel.setAttribute('aria-labelledby', 'tools-title');
    const back = document.getElementById('tools-back');
    if (back) back.hidden = true;
    focusTrap?.deactivate();
    focusTrap = null;
  };

  const open = (id = null) => {
    const panel = section();
    if (!panel) return;
    window.__startTools?.();
    if (panel.classList.contains('is-open')) {
      if (id) showTool(id);
      return;
    }
    trigger = document.activeElement;
    if (id) select(id);
    panel.dataset.view = id ? 'tool' : 'list';
    panel.classList.add('is-open');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'tools-title');
    if (id) labelTool(id);
    const back = document.getElementById('tools-back');
    if (back) back.hidden = !id;
    Layer.open('tools', { el: panel, close, reopen: () => open(id) });
    focusTrap = FocusTrap(panel, { onEscape: close });
    focusTrap.activate(trigger);
    requestAnimationFrame(() => {
      if (id) focusCard(id);
      else rows()[0]?.focus({ preventScroll: true });
    });
  };

  const show = id => {
    if (window.isSheetLayout?.()) {
      open(id);
      return;
    }
    select(id);
    if (window.ANK_HOME) window.__homeAnchor = /^[a-z]+-tool$/.test(id) ? '#' + id : '#tools-section';
    if (document.body.classList.contains('app-active')) window.goHome();
    requestAnimationFrame(() => {
      section()?.scrollIntoView({ behavior: scrollMode(), block: 'start' });
      rows().find(row => row.dataset.tool === id)?.focus({ preventScroll: true });
    });
  };

  const setMode = () => {
    const sheet = window.isSheetLayout?.();
    const dockList = list();
    if (!dockList) return;
    if (sheet) {
      dockList.removeAttribute('role');
      dockList.removeAttribute('aria-orientation');
      rows().forEach(row => {
        row.removeAttribute('role');
        row.removeAttribute('aria-selected');
        row.removeAttribute('tabindex');
      });
      cards().forEach(card => {
        card.removeAttribute('role');
        card.removeAttribute('aria-labelledby');
        card.removeAttribute('tabindex');
      });
    } else {
      dockList.setAttribute('role', 'tablist');
      dockList.setAttribute('aria-orientation', 'vertical');
      rows().forEach(row => {
        row.setAttribute('role', 'tab');
        row.id = `dock-tab-${row.dataset.tool}`;
        row.setAttribute('aria-controls', row.dataset.tool);
      });
      cards().forEach(card => {
        const row = document.querySelector(`#dock-tab-${card.id}`);
        card.setAttribute('role', 'tabpanel');
        card.setAttribute('aria-labelledby', row?.id || '');
        card.tabIndex = -1;
      });
      select(currentId() || rows()[0]?.dataset.tool);
    }
    if (!sheet && section()?.classList.contains('is-open')) close();
  };

  const init = () => {
    const dockList = list();
    dockList?.querySelectorAll('.dock-tab').forEach(row => {
      row.addEventListener('click', () => {
        if (window.isSheetLayout?.()) showTool(row.dataset.tool);
        else select(row.dataset.tool);
      });
    });
    dockList?.addEventListener('keydown', e => {
      if (window.isSheetLayout?.()) return;
      const row = e.target.closest('.dock-tab');
      if (!row || !dockList.contains(row)) return;
      const tabs = rows();
      const index = tabs.indexOf(row);
      let next = -1;
      if (e.key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (e.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next >= 0) {
        e.preventDefault();
        select(tabs[next].dataset.tool);
        tabs[next].focus({ preventScroll: true });
      } else if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        focusCard(row.dataset.tool);
      }
    });
    document.getElementById('tools-close')?.addEventListener('click', close);
    document.getElementById('tools-back')?.addEventListener('click', () => {
      const id = currentId();
      section().dataset.view = 'list';
      document.getElementById('tools-back').hidden = true;
      rows().find(row => row.dataset.tool === id)?.focus({ preventScroll: true });
    });
    modeQuery = window.matchMedia(MQ_SHELL);
    modeQuery.addEventListener?.('change', setMode);
    setMode();
  };

  return { init, open, close, select, show };
})();
window.ToolsDock = ToolsDock;

const placeToday = () => {
  const daily = document.getElementById('daily-section');
  const hero = document.getElementById('hero');
  const timeline = document.getElementById('timeline-section');
  const weather = document.getElementById('daily-weather');
  const head = document.getElementById('daily-head');
  const label = document.querySelector('#daily-head .daily-label, #daily-weather .daily-label');
  const value = document.getElementById('daily-weather-val');
  const date = document.getElementById('daily-date');
  const stats = document.getElementById('hero-stats');
  const ctas = document.getElementById('hero-ctas');
  if (!daily || !hero || !timeline || !weather || !head) return;

  if (window.matchMedia('(min-width: 1024px)').matches) {
    hero.appendChild(daily);
    daily.classList.add('tint-night');
    if (stats && stats.parentElement !== daily) daily.prepend(stats);
    if (label && label.parentElement !== head) head.append(label);
    if (date && date.parentElement !== head) head.append(date);
  } else {
    timeline.after(daily);
    daily.classList.remove('tint-night');
    if (stats && ctas && stats.parentElement !== ctas.parentElement) ctas.after(stats);
    if (label && label.parentElement !== weather) weather.insertBefore(label, value);
    if (date && date.parentElement !== weather) weather.append(date);
  }
};
window.placeToday = placeToday;

// The hero stays behind the page as it scrolls. When it is taller than the window it first
// scrolls until its last row is in view, so nothing at its foot is ever out of reach.
const initHeroPin = () => {
  const hero = document.getElementById('hero');
  if (!hero || !window.ResizeObserver) return;
  const set = () => {
    if (document.body.classList.contains('app-active')) return;
    hero.style.setProperty('--hero-top', `${Math.min(0, window.innerHeight - hero.offsetHeight)}px`);
  };
  new ResizeObserver(set).observe(hero);
  window.addEventListener('resize', set);
  set();
};

const initTabbar = () => {
  const bar = document.getElementById('tabbar');
  if (!bar) return;
  const home = bar.querySelector('[data-tab="home"]');
  const chapters = bar.querySelector('[data-tab="chapters"]');
  const syncCurrent = () => {
    const active = document.body.classList.contains('app-active');
    if (active) {
      home?.removeAttribute('aria-current');
      chapters?.setAttribute('aria-current', 'page');
    } else {
      home?.setAttribute('aria-current', 'page');
      chapters?.removeAttribute('aria-current');
    }
  };
  syncCurrent();
  new MutationObserver(syncCurrent).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  home?.addEventListener('click', () => window.goHome());
  const showChapters = e => {
    e.stopPropagation();
    if (document.body.classList.contains('app-active')) {
      window.openChapterRail?.();
      return;
    }
    const title = document.getElementById('chapters-preview-title');
    if (title && !title.hasAttribute('tabindex')) title.tabIndex = -1;
    document.getElementById('chapters-preview-section')?.scrollIntoView({ behavior: scrollMode(), block: 'start' });
    title?.focus({ preventScroll: true });
  };
  chapters?.addEventListener('click', showChapters);
  document.querySelector('.topnav [data-nav="chapters"]')?.addEventListener('click', showChapters);
  document.querySelector('.topnav [data-nav="tools"]')?.addEventListener('click', () => {
    const current = document.querySelector('#tools-section .tool-card.is-current')?.id || 'salary-tool';
    ToolsDock.show(current);
  });
  bar.querySelectorAll('[data-open]').forEach(button => {
    button.addEventListener('click', () => {
      if (button.dataset.open === 'tools') ToolsDock.open();
      else if (button.dataset.open === 'search') Search.open();
      else if (button.dataset.open === 'bjorn') Bjorn.open();
    });
  });
};

/* ══════════════════════════════════════════════════════
   PERSISTENT ROADMAP STRIP — survives page refresh
══════════════════════════════════════════════════════ */
const RoadmapStrip = (() => {
  const STORAGE_KEY = 'ankommer_roadmap_profile';
  const DISMISS_KEY = 'ankommer_roadmap_dismissed';

  const CHAPTER_LABELS = {
    0: 'Before You Land', 1: 'First 72 Hours', 2: 'Papers & Legal',
    3: 'Housing', 4: 'Money & Banking', 5: 'Healthcare',
    6: 'Children & Family', 7: 'Education', 8: 'Employment', 9: 'Startups',
  };
  const CHAPTER_ICONS = {
    0:'✈️', 1:'⚡', 2:'📋', 3:'🏠', 4:'💰', 5:'🏥', 6:'👧', 7:'🎓', 8:'💼', 9:'🚀',
  };

  const buildPriorities = (answers, lang) => {
    const prios = [];
    const a = answers || {};
    const l = lang || window.currentLang || 'en';

    // Always: address + CPR first
    prios.push({ chapterIndex: 1, label: t_('prio_cpr', l), icon: '⚡', urgent: true });

    if (a.timing === 'just_arrived' || a.timing === 'settling') {
      prios.push({ chapterIndex: 4, label: t_('prio_tax', l), icon: '💰', urgent: true });
    }
    if (a.reason === 'work' || a.reason === 'startup') {
      prios.push({ chapterIndex: 8, label: t_('prio_akasse', l), icon: '💼', urgent: false });
    }
    if (a.reason === 'study') {
      prios.push({ chapterIndex: 7, label: t_('prio_su', l), icon: '🎓', urgent: false });
    }
    if (a.reason === 'startup') {
      prios.push({ chapterIndex: 9, label: t_('prio_cvr', l), icon: '🚀', urgent: false });
    }
    if (a.family === 'family_small' || a.family === 'family_school') {
      prios.push({ chapterIndex: 6, label: t_('prio_child', l), icon: '👧', urgent: false });
    }
    prios.push({ chapterIndex: 5, label: t_('prio_health', l), icon: '🏥', urgent: false });
    prios.push({ chapterIndex: 3, label: t_('prio_housing', l), icon: '🏠', urgent: false });

    return prios.slice(0, 4);
  };

  const show = (profile, lang) => {
    if (safeGetItem(DISMISS_KEY) === 'true') return;
    const strip = document.getElementById('my-roadmap-strip');
    if (!strip) return;

    const l = lang || window.currentLang || 'en';
    const a = profile.answers || {};
    const cityMap = { cph: 'Copenhagen', aarhus: 'Aarhus', odense: 'Odense', aalborg: 'Aalborg', small: 'your city', undecided: 'Denmark' };
    const city = cityMap[a.location] || 'Denmark';
    const reason = t_('reason_' + (a.reason || 'work'), l) || 'your journey';

    document.getElementById('roadmap-strip-title').textContent = t_('roadmapTitle', l, city);
    document.getElementById('roadmap-strip-sub').textContent = t_('roadmapSub', l, reason);
    // Update button text
    const editBtn = document.getElementById('roadmap-edit-btn');
    if (editBtn) editBtn.textContent = t_('roadmapUpdate', l);

    const prios = buildPriorities(a, l);
    const priEl = document.getElementById('roadmap-strip-priorities');
    if (priEl) {
      priEl.innerHTML = prios.map(p => `
        <button class="roadmap-prio-chip ${p.urgent ? 'urgent' : ''}" onclick="openChapter(${p.chapterIndex})">
          ${p.icon} ${p.label} ${p.urgent ? '<span class="prio-dot"></span>' : ''}
        </button>
      `).join('');
    }

    strip.classList.remove('hidden');
  };

  const hide = () => {
    const strip = document.getElementById('my-roadmap-strip');
    if (strip) strip.classList.add('hidden');
    safeSetItem(DISMISS_KEY, 'true');
  };

  // Re-render with current language (called on lang switch)
  const refresh = () => {
    if (safeGetItem(DISMISS_KEY) === 'true') return;
    const saved = safeGetItem(STORAGE_KEY);
    if (saved) {
      try { show(JSON.parse(saved), window.currentLang); } catch(e) {}
    }
  };

  const init = () => {
    document.getElementById('roadmap-dismiss-btn')?.addEventListener('click', hide);
    document.getElementById('roadmap-edit-btn')?.addEventListener('click', () => {
      try { localStorage.removeItem(DISMISS_KEY); } catch(_){}
      Wizard.open();
    });

    // Show if wizard already completed in a previous session
    const saved = safeGetItem(STORAGE_KEY);
    if (saved) {
      try { show(JSON.parse(saved)); } catch(e) {}
    }

    // Show when wizard completes (fresh run)
    window.addEventListener('wizardComplete', (e) => {
      if (e.detail) {
        safeSetItem(STORAGE_KEY, JSON.stringify(e.detail));
        localStorage.removeItem(DISMISS_KEY);
        show(e.detail);
      }
    });
  };

  return { init, show, hide, refresh };
})();

/* ══════════════════════════════════════════════════════
   TIMELINE VIEW — Week 1 / Month 1 / Month 3 / Year 1
══════════════════════════════════════════════════════ */
const Timeline = (() => {
  const TIMELINE_DATA = {
    week1: {
      label: { en:'Week 1 — The Critical Window', fr:'Semaine 1 — La fenêtre critique', ar:'الأسبوع 1 — النافذة الحرجة', es:'Semana 1 — La ventana crítica', da:'Uge 1 — Det kritiske vindue', de:'Woche 1 — Das kritische Fenster', uk:'Тиждень 1 — Критичне вікно', pl:'Tydzień 1 — Krytyczne okno', ur:'ہفتہ 1 — اہم ترین موقع', fa:'هفته ۱ — پنجره بحرانی' },
      icon: '⚡',
      color: '#C60C30',
      desc: { en:'Do all of these in your first 7 days, in any order.', fr:'Faites tout cela dans vos 7 premiers jours, dans n\'importe quel ordre.', ar:'قم بكل هذا في أول 7 أيام، بأي ترتيب.', es:'Haz todo esto en tus primeros 7 días, en cualquier orden.', da:'Gør dem alle i dine første 7 dage — i hvilken som helst rækkefølge.', de:'Erledige alle in den ersten 7 Tagen, in beliebiger Reihenfolge.', uk:'Виконайте все протягом перших 7 днів, у будь-якому порядку.', pl:'Zrób to wszystko w pierwszych 7 dniach, w dowolnej kolejności.', ur:'پہلے 7 دنوں میں یہ سب کریں، کسی بھی ترتیب میں۔', fa:'همه اینها را در ۷ روز اول انجام دهید، به هر ترتیبی.' },
      tasks: [
        { id:'tl_address',   icon:'📍', text:{ en:'Register your address at Borgerservice or borger.dk', fr:'Enregistrez votre adresse à Borgerservice ou sur borger.dk', ar:'سجّل عنوانك في Borgerservice أو على borger.dk', es:'Registra tu dirección en Borgerservice o en borger.dk', da:'Tilmeld din adresse på Borgerservice eller borger.dk', de:'Adresse beim Borgerservice oder auf borger.dk anmelden', uk:'Зареєструйте адресу в Borgerservice або на borger.dk', pl:'Zarejestruj adres w Borgerservice lub na borger.dk', ur:'Borgerservice یا borger.dk پر اپنا پتہ رجسٹر کریں', fa:'آدرس خود را در Borgerservice یا borger.dk ثبت کنید' }, source:'borger.dk', urgent:true,  chapter:1 },
        { id:'tl_cpr_book',  icon:'🆔', text:{ en:'Book ICS appointment to get your CPR number', fr:'Prenez rendez-vous au centre ICS pour obtenir votre numéro CPR', ar:'احجز موعداً في مركز ICS للحصول على رقم CPR', es:'Reserva cita en ICS para obtener tu número CPR', da:'Book ICS-tid for at få dit CPR-nummer', de:'ICS-Termin buchen für die CPR-Nummer', uk:'Запишіться до ICS для отримання номера CPR', pl:'Zarezerwuj wizytę w ICS aby otrzymać numer CPR', ur:'CPR نمبر کے لیے ICS اپوائنٹمنٹ بک کریں', fa:'برای دریافت شماره CPR وقت ICS رزرو کنید' }, source:'nyidanmark.dk', urgent:true, chapter:1 },
        { id:'tl_mitid',     icon:'🔐', text:{ en:'Activate MitID — your Danish digital identity', fr:'Activez MitID — votre identité numérique danoise', ar:'فعّل MitID — هويتك الرقمية الدنماركية', es:'Activa MitID — tu identidad digital danesa', da:'Aktivér MitID — din digitale danske identitet', de:'MitID aktivieren — Ihre dänische digitale Identität', uk:'Активуйте MitID — вашу цифрову датську ідентичність', pl:'Aktywuj MitID — swoją duńską tożsamość cyfrową', ur:'MitID فعال کریں — آپ کی ڈینش ڈیجیٹل شناخت', fa:'MitID را فعال کنید — هویت دیجیتال دانمارکی شما' }, source:'mitid.dk', urgent:true, chapter:1 },
        { id:'tl_ebox',      icon:'📬', text:{ en:'Set up e-Boks and enable push notifications', fr:'Configurez e-Boks et activez les notifications push', ar:'أعدّ e-Boks وفعّل الإشعارات الفورية', es:'Configura e-Boks y activa las notificaciones push', da:'Opsæt e-Boks og aktivér push-notifikationer', de:'e-Boks einrichten und Push-Benachrichtigungen aktivieren', uk:'Налаштуйте e-Boks та увімкніть push-повідомлення', pl:'Skonfiguruj e-Boks i włącz powiadomienia push', ur:'e-Boks ترتیب دیں اور پش نوٹیفکیشن فعال کریں', fa:'e-Boks را راه‌اندازی کنید و اعلان‌های فوری را فعال کنید' }, source:'e-boks.com', urgent:true, chapter:1 },
        { id:'tl_sim',       icon:'📱', text:{ en:'Get a Danish SIM card (TDC, Lebara, Oister, Lycamobile)', fr:'Obtenez une carte SIM danoise (TDC, Lebara, Oister, Lycamobile)', ar:'احصل على شريحة SIM دنماركية (TDC، Lebara، Oister، Lycamobile)', es:'Consigue una tarjeta SIM danesa (TDC, Lebara, Oister, Lycamobile)', da:'Få et dansk SIM-kort (TDC, Lebara, Oister, Lycamobile)', de:'Dänische SIM-Karte besorgen (TDC, Lebara, Oister, Lycamobile)', uk:'Придбайте датську SIM-карту (TDC, Lebara, Oister, Lycamobile)', pl:'Zdobądź duńską kartę SIM (TDC, Lebara, Oister, Lycamobile)', ur:'ڈینش سم کارڈ حاصل کریں (TDC, Lebara, Oister, Lycamobile)', fa:'سیم‌کارت دانمارکی بگیرید (TDC، Lebara، Oister، Lycamobile)' }, source:'—', urgent:false, chapter:1 },
        { id:'tl_emergency', icon:'🚨', text:{ en:'Save 1813 (urgent medical, Copenhagen region) and 112 (emergency) in phone', fr:'Enregistrez le 1813 (urgences médicales, Région de Copenhague) et le 112 (urgences) dans votre téléphone', ar:'احفظ 1813 (طوارئ طبية، منطقة كوبنهاغن) و112 (طوارئ) في هاتفك', es:'Guarda el 1813 (urgencias médicas, Región de Copenhague) y el 112 (emergencias) en tu teléfono', da:'Gem 1813 (akut lægelig, Region Hovedstaden) og 112 (nødopkald) i telefonen', de:'1813 (medizinischer Notfall, Region Kopenhagen) und 112 (Notruf) im Telefon speichern', uk:'Збережіть 1813 (медична допомога, Регіон Копенгагена) та 112 (екстрений) у телефоні', pl:'Zapisz 1813 (nagłe medyczne, Region Kopenhagi) i 112 (ratunkowy) w telefonie', ur:'فون میں 1813 (ہنگامی طبی، کوپن ہیگن علاقہ) اور 112 (ہنگامی) محفوظ کریں', fa:'1813 (اورژانس پزشکی، Region Hovedstaden) و 112 (اضطراری) را در تلفن ذخیره کنید' }, source:'sundhed.dk', urgent:true, chapter:5 },
        { id:'tl_insurance', icon:'🛡️', text:{ en:'Confirm you have health insurance until yellow card arrives', fr:'Vérifiez que vous avez une assurance maladie jusqu\'à l\'arrivée de la carte jaune', ar:'تأكد من وجود تأمين صحي حتى وصول البطاقة الصفراء', es:'Confirma que tienes seguro médico hasta que llegue la tarjeta amarilla', da:'Bekræft at du har sundhedsforsikring indtil det gule sundhedskort ankommer', de:'Krankenversicherung bis zur gelben Karte bestätigen', uk:'Переконайтесь у медичній страховці до отримання жовтої картки', pl:'Potwierdź ubezpieczenie zdrowotne do otrzymania żółtej karty', ur:'تصدیق کریں کہ پیلا کارڈ آنے تک صحت بیمہ موجود ہے', fa:'مطمئن شوید که تا دریافت کارت زرد بیمه درمانی دارید' }, source:'—', urgent:true, chapter:5 },
      ]
    },
    month1: {
      label: { en:'Month 1 — Building the Foundation', fr:'Mois 1 — Construire les bases', ar:'الشهر 1 — بناء الأساس', es:'Mes 1 — Construyendo la base', da:'Måned 1 — Byg fundamentet', de:'Monat 1 — Das Fundament legen', uk:'Місяць 1 — Будуємо фундамент', pl:'Miesiąc 1 — Budowanie fundamentów', ur:'مہینہ 1 — بنیاد تیار کرنا', fa:'ماه ۱ — ساختن پایه' },
      icon: '🏗️',
      color: '#2E6DA4',
      desc: { en:'Get the essentials working. Your financial and healthcare life starts here.', fr:'Mettez en place l\'essentiel. Votre vie financière et médicale commence ici.', ar:'تجهيز الأساسيات. حياتك المالية والصحية تبدأ هنا.', es:'Pon a funcionar lo esencial. Tu vida financiera y sanitaria empieza aquí.', da:'Få det grundlæggende på plads. Dit finansielle og sundhedsmæssige liv starter her.', de:'Grundlagen einrichten. Ihr finanzielles und medizinisches Leben beginnt hier.', uk:'Налагодьте основне. Ваше фінансове та медичне життя починається тут.', pl:'Uruchom podstawy. Twoje życie finansowe i zdrowotne zaczyna się tutaj.', ur:'ضروری چیزیں ترتیب دیں۔ مالی اور صحت کی زندگی یہاں سے شروع ہوتی ہے۔', fa:'ضروریات را راه‌اندازی کنید. زندگی مالی و بهداشتی از اینجا شروع می‌شود.' },
      tasks: [
        { id:'tl_skattekort', icon:'📊', text:{ en:'Get your skattekort (tax card) from skat.dk before first paycheck', fr:'Obtenez votre skattekort (carte fiscale) sur skat.dk avant le premier salaire', ar:'احصل على skattekort من skat.dk قبل أول راتب', es:'Consigue tu skattekort en skat.dk antes del primer sueldo', da:'Hent dit skattekort fra skat.dk inden første lønudbetaling', de:'Skattekort vor dem ersten Gehalt auf skat.dk beantragen', uk:'Отримайте skattekort на skat.dk до першої зарплати', pl:'Pobierz skattekort ze skat.dk przed pierwszą wypłatą', ur:'پہلی تنخواہ سے پہلے skat.dk سے skattekort حاصل کریں', fa:'قبل از اولین حقوق skattekort را از skat.dk بگیرید' }, source:'skat.dk', urgent:true, chapter:4 },
        { id:'tl_bank',       icon:'🏦', text:{ en:'Open a Danish bank account (Lunar, Nordea, or Danske Bank)', fr:'Ouvrez un compte bancaire danois (Lunar, Nordea ou Danske Bank)', ar:'افتح حساباً بنكياً دنماركياً (Lunar أو Nordea أو Danske Bank)', es:'Abre una cuenta bancaria danesa (Lunar, Nordea o Danske Bank)', da:'Åbn en dansk bankkonto (Lunar, Nordea eller Danske Bank)', de:'Dänisches Bankkonto eröffnen (Lunar, Nordea oder Danske Bank)', uk:'Відкрийте датський рахунок (Lunar, Nordea або Danske Bank)', pl:'Otwórz duńskie konto bankowe (Lunar, Nordea lub Danske Bank)', ur:'ڈینش بینک اکاؤنٹ کھولیں (Lunar، Nordea یا Danske Bank)', fa:'حساب بانکی دانمارکی باز کنید (Lunar، Nordea یا Danske Bank)' }, source:'—', urgent:true, chapter:4 },
        { id:'tl_nemkonto',   icon:'💳', text:{ en:'Register your NemKonto at nemkonto.dk', fr:'Enregistrez votre NemKonto sur nemkonto.dk', ar:'سجّل NemKonto على nemkonto.dk', es:'Registra tu NemKonto en nemkonto.dk', da:'Registrér din NemKonto på nemkonto.dk', de:'NemKonto auf nemkonto.dk registrieren', uk:'Зареєструйте NemKonto на nemkonto.dk', pl:'Zarejestruj NemKonto na nemkonto.dk', ur:'nemkonto.dk پر NemKonto رجسٹر کریں', fa:'NemKonto خود را در nemkonto.dk ثبت کنید' }, source:'nemkonto.dk', urgent:true, chapter:4 },
        { id:'tl_mobilepay',  icon:'📱', text:{ en:'Download and activate MobilePay', fr:'Téléchargez et activez MobilePay', ar:'نزّل وفعّل MobilePay', es:'Descarga y activa MobilePay', da:'Download og aktivér MobilePay', de:'MobilePay herunterladen und aktivieren', uk:'Завантажте та активуйте MobilePay', pl:'Pobierz i aktywuj MobilePay', ur:'MobilePay ڈاؤنلوڈ اور فعال کریں', fa:'MobilePay را دانلود و فعال کنید' }, source:'mobilepay.dk', urgent:false, chapter:4 },
        { id:'tl_gp',         icon:'👨‍⚕️', text:{ en:'Register with a GP (doctor) at sundhed.dk', fr:'Inscrivez-vous chez un médecin généraliste sur sundhed.dk', ar:'سجّل لدى طبيب عام على sundhed.dk', es:'Regístrate con un médico de cabecera en sundhed.dk', da:'Tilmeld dig hos en praktiserende læge på sundhed.dk', de:'Beim Hausarzt auf sundhed.dk registrieren', uk:'Зареєструйтесь у сімейного лікаря на sundhed.dk', pl:'Zarejestruj się u lekarza rodzinnego na sundhed.dk', ur:'sundhed.dk پر GP کے ساتھ رجسٹر کریں', fa:'در sundhed.dk با پزشک عمومی ثبت‌نام کنید' }, source:'sundhed.dk', urgent:true, chapter:5 },
        { id:'tl_sygesik',    icon:'🦷', text:{ en:'Join Sygeforsikring "danmark" for dental coverage', fr:'Adhérez à Sygeforsikring "danmark" pour la couverture dentaire', ar:'انضم إلى Sygeforsikring "danmark" للتغطية الصحية للأسنان', es:'Únete a Sygeforsikring "danmark" para cobertura dental', da:'Tilmeld dig Sygeforsikring "danmark" for tandlægedækning', de:'Sygeforsikring "danmark" für Zahnversicherung beitreten', uk:'Вступіть до Sygeforsikring "danmark" для стоматологічного покриття', pl:'Dołącz do Sygeforsikring "danmark" na ubezpieczenie stomatologiczne', ur:'دانتوں کی کوریج کے لیے Sygeforsikring "danmark" میں شامل ہوں', fa:'برای پوشش دندانپزشکی به Sygeforsikring "danmark" بپیوندید' }, source:'sygeforsikring.dk', urgent:false, chapter:5 },
        { id:'tl_akasse',     icon:'🛡️', text:{ en:'Join an a-kasse (unemployment insurance) — 12 month wait starts now', fr:'Adhérez à une a-kasse (assurance chômage) — le délai de 12 mois commence', ar:'انضم إلى a-kasse (تأمين ضد البطالة) — فترة الانتظار 12 شهراً تبدأ الآن', es:'Únete a una a-kasse (seguro de desempleo) — la espera de 12 meses empieza ya', da:'Meld dig ind i en a-kasse (dagpengeforsikring) — 12-måneders ventetid starter nu', de:'A-kasse beitreten (Arbeitslosenversicherung) — 12 Monate Wartezeit beginnt', uk:'Вступіть до a-kasse (страхування від безробіття) — 12 місяців очікування починається', pl:'Dołącz do a-kasse (ubezpieczenie od bezrobocia) — 12 miesięcy oczekiwania zaczyna się', ur:'a-kasse میں شامل ہوں — 12 ماہ کی انتظاری مدت ابھی شروع', fa:'به a-kasse بپیوندید — دوره انتظار ۱۲ ماهه از الان شروع می‌شود' }, source:'ase.dk', urgent:true, chapter:8 },
        { id:'tl_childcare',  icon:'🍼', text:{ en:'Apply for vuggestue/børnehave if you have young children', fr:'Faites une demande de crèche/jardin d\'enfants si vous avez de jeunes enfants', ar:'تقدّم بطلب للحضانة/روضة الأطفال إذا كان لديك أطفال صغار', es:'Solicita vuggestue/børnehave si tienes hijos pequeños', da:'Søg om vuggestue/børnehave hvis du har små børn', de:'Vuggestue/Børnehave beantragen bei kleinen Kindern', uk:'Подайте заявку на vuggestue/børnehave при наявності маленьких дітей', pl:'Złóż wniosek o vuggestue/børnehave jeśli masz małe dzieci', ur:'اگر چھوٹے بچے ہیں تو vuggestue/børnehave کے لیے درخواست دیں', fa:'اگر فرزند کوچک دارید برای vuggestue/børnehave درخواست دهید' }, source:'borger.dk', urgent:false, chapter:6 },
        { id:'tl_rejsekort',  icon:'🚌', text:{ en:'Buy a Rejsekort for public transport', fr:'Achetez un Rejsekort pour les transports en commun', ar:'اشترِ Rejsekort لوسائل النقل العامة', es:'Compra un Rejsekort para el transporte público', da:'Køb et Rejsekort til offentlig transport', de:'Rejsekort für den öffentlichen Nahverkehr kaufen', uk:'Придбайте Rejsekort для громадського транспорту', pl:'Kup Rejsekort na transport publiczny', ur:'عوامی نقل و حمل کے لیے Rejsekort خریدیں', fa:'Rejsekort برای حمل‌ونقل عمومی بخرید' }, source:'rejsekort.dk', urgent:false, chapter:10 },
      ]
    },
    month3: {
      label: { en:'Month 3 — Settling In', fr:'Mois 3 — S\'installer', ar:'الشهر 3 — الاستقرار', es:'Mes 3 — Asentándose', da:'Måned 3 — At slå rødder', de:'Monat 3 — Einleben', uk:'Місяць 3 — Облаштування', pl:'Miesiąc 3 — Osiedlanie się', ur:'مہینہ 3 — آباد ہونا', fa:'ماه ۳ — جا افتادن' },
      icon: '🌱',
      color: '#6A9E6A',
      desc: { en:'The paperwork is done. Now build your actual life.', fr:'Les démarches administratives sont terminées. Construisez maintenant votre vraie vie.', ar:'انتهت الأوراق. الآن ابنِ حياتك الحقيقية.', es:'El papeleo está hecho. Ahora construye tu vida real.', da:'Papirarbejdet er klaret. Nu skal du bygge dit rigtige liv.', de:'Die Bürokratie ist erledigt. Jetzt das richtige Leben aufbauen.', uk:'Паперова робота виконана. Тепер будуйте справжнє життя.', pl:'Papierkologia jest zrobiona. Teraz buduj swoje prawdziwe życie.', ur:'کاغذی کارروائی مکمل ہو گئی۔ اب اپنی اصل زندگی بنائیں۔', fa:'اسناد تمام شد. حالا زندگی واقعی خود را بسازید.' },
      tasks: [
        { id:'tl_danish',     icon:'🗣️', text:{ en:'Enrol in free Danskuddannelse language classes at your municipality', fr:'Inscrivez-vous aux cours de langue Danskuddannelse gratuits dans votre commune', ar:'التحق بدروس اللغة المجانية Danskuddannelse في بلديتك', es:'Inscríbete en clases de idioma Danskuddannelse gratuitas en tu municipio', da:'Tilmeld dig gratis Danskuddannelse sprogkurser i din kommune', de:'Kostenlose Danskuddannelse-Kurse in der Gemeinde belegen', uk:'Запишіться на безкоштовні мовні курси Danskuddannelse у комуні', pl:'Zapisz się na bezpłatne kursy Danskuddannelse w gminie', ur:'میونسپلٹی میں مفت Danskuddannelse کلاسوں میں داخلہ لیں', fa:'در کلاس‌های رایگان Danskuddannelse شهرداری ثبت‌نام کنید' }, source:'nyidanmark.dk', urgent:false, chapter:11 },
        { id:'tl_union',      icon:'🤝', text:{ en:'Consider joining a union (fagforening) for contract protection', fr:'Envisagez d\'adhérer à un syndicat (fagforening) pour la protection contractuelle', ar:'فكّر في الانضمام إلى نقابة (fagforening) لحماية العقد', es:'Considera unirte a un sindicato (fagforening) para protección contractual', da:'Overvej at melde dig ind i en fagforening for kontraktbeskyttelse', de:'Gewerkschaftsbeitritt (fagforening) für Vertragsschutz erwägen', uk:'Розгляньте вступ до профспілки (fagforening) для захисту договору', pl:'Rozważ wstąpienie do fagforening dla ochrony umowy', ur:'معاہدے کے تحفظ کے لیے یونین (fagforening) میں شامل ہونے پر غور کریں', fa:'برای حفاظت از قرارداد به اتحادیه (fagforening) پیوستن را در نظر بگیرید' }, source:'—', urgent:false, chapter:8 },
        { id:'tl_pension',    icon:'🏛️', text:{ en:'Confirm your employer pension (arbejdsmarkedspension) is active', fr:'Confirmez que votre pension professionnelle (arbejdsmarkedspension) est active', ar:'تأكد من أن معاش صاحب العمل (arbejdsmarkedspension) نشط', es:'Confirma que tu pensión laboral (arbejdsmarkedspension) está activa', da:'Bekræft at din arbejdsmarkedspension er aktiv', de:'Arbeitgeberrente (arbejdsmarkedspension) auf Aktivität bestätigen', uk:'Переконайтесь що пенсія від роботодавця (arbejdsmarkedspension) активна', pl:'Potwierdź że emerytura pracownicza (arbejdsmarkedspension) jest aktywna', ur:'تصدیق کریں کہ آجر پنشن (arbejdsmarkedspension) فعال ہے', fa:'مطمئن شوید که بازنشستگی کارفرما (arbejdsmarkedspension) فعال است' }, source:'pensionsinfo.dk', urgent:false, chapter:4 },
        { id:'tl_yellowcard', icon:'💛', text:{ en:'Receive and use your yellow sundhedskort at your GP', fr:'Recevez et utilisez votre sundhedskort jaune chez votre médecin', ar:'استلم واستخدم sundhedskort الأصفر لدى طبيبك', es:'Recibe y usa tu sundhedskort amarillo en tu médico de cabecera', da:'Modtag og brug dit gule sundhedskort hos din læge', de:'Gelbe Sundhedskort beim Hausarzt erhalten und nutzen', uk:'Отримайте та використовуйте жовту sundhedskort у лікаря', pl:'Odbierz żółte sundhedskort i używaj go u lekarza', ur:'GP سے پیلا sundhedskort وصول اور استعمال کریں', fa:'sundhedskort زرد را دریافت کنید و پیش پزشک استفاده کنید' }, source:'sundhed.dk', urgent:false, chapter:5 },
        { id:'tl_bike',       icon:'🚲', text:{ en:'Buy a bicycle — you will use it every day', fr:'Achetez un vélo — vous l\'utiliserez tous les jours', ar:'اشترِ دراجة هوائية — ستستخدمها كل يوم', es:'Compra una bicicleta — la usarás todos los días', da:'Køb en cykel — du vil bruge den hver dag', de:'Fahrrad kaufen — täglich im Einsatz', uk:'Купіть велосипед — ви будете ним користуватись щодня', pl:'Kup rower — będziesz go używać codziennie', ur:'سائیکل خریدیں — آپ اسے ہر روز استعمال کریں گے', fa:'دوچرخه بخرید — هر روز از آن استفاده خواهید کرد' }, source:'—', urgent:false, chapter:10 },
        { id:'tl_expat',      icon:'👥', text:{ en:'Join an expat community (InterNations, local Facebook groups)', fr:'Rejoignez une communauté d\'expatriés (InterNations, groupes Facebook locaux)', ar:'انضم إلى مجتمع المغتربين (InterNations، مجموعات فيسبوك المحلية)', es:'Únete a una comunidad expat (InterNations, grupos de Facebook locales)', da:'Deltag i et expat-fællesskab (InterNations, lokale Facebook-grupper)', de:'Expat-Community beitreten (InterNations, lokale Facebook-Gruppen)', uk:'Приєднайтесь до спільноти експатів (InterNations, місцеві групи)', pl:'Dołącz do społeczności expat (InterNations, lokalne grupy na Facebooku)', ur:'ایکسپیٹ کمیونٹی میں شامل ہوں (InterNations، Facebook گروپس)', fa:'به جامعه اکسپت بپیوندید (InterNations، گروه‌های محلی فیسبوک)' }, source:'—', urgent:false, chapter:12 },
        { id:'tl_insurance2', icon:'🏠', text:{ en:'Get indboforsikring (home contents insurance)', fr:'Souscrivez une indboforsikring (assurance habitation)', ar:'احصل على indboforsikring (تأمين محتويات المنزل)', es:'Consigue indboforsikring (seguro de contenido del hogar)', da:'Tegn en indboforsikring', de:'Indboforsikring (Hausratsversicherung) abschließen', uk:'Оформіть indboforsikring (страхування домашнього майна)', pl:'Wykup indboforsikring (ubezpieczenie zawartości domu)', ur:'indboforsikring (گھریلو سامان بیمہ) حاصل کریں', fa:'indboforsikring (بیمه لوازم منزل) بگیرید' }, source:'—', urgent:false, chapter:3 },
        { id:'tl_sport',      icon:'⚽', text:{ en:'Join a sports club or forening — this is how Danes socialise', fr:'Rejoignez un club sportif ou une forening — c\'est ainsi que les Danois socialisent', ar:'انضم إلى نادٍ رياضي أو forening — هكذا يتواصل الدنماركيون', es:'Únete a un club deportivo o forening — así es como socializan los daneses', da:'Meld dig ind i en sportsklub eller forening — det er sådan danskere socialiserer', de:'Sportverein oder Forening beitreten — so knüpfen Dänen Kontakte', uk:'Вступіть до спортивного клубу або forening — так датчани спілкуються', pl:'Dołącz do klubu sportowego lub forening — tak Duńczycy się socjalizują', ur:'کھیل کلب یا forening میں شامل ہوں — ڈینش لوگ اسی طرح میل جول رکھتے ہیں', fa:'به باشگاه ورزشی یا forening بپیوندید — اینگونه دانمارکی‌ها معاشرت می‌کنند' }, source:'—', urgent:false, chapter:12 },
      ]
    },
    month6: {
      label: { en:'Month 6 — Taking Root', fr:'Mois 6 — Prendre racine', ar:'الشهر 6 — تأصيل الجذور', es:'Mes 6 — Echando raíces', da:'Måned 6 — At slå rod', de:'Monat 6 — Wurzeln schlagen', uk:'Місяць 6 — Пускаємо коріння', pl:'Miesiąc 6 — Zapuszczanie korzeni', ur:'مہینہ 6 — جڑیں پکڑنا', fa:'ماه ۶ — ریشه دواندن' },
      icon: '🌳',
      color: '#B87333',
      desc: { en:'Half a year in. Time to think longer-term.', fr:'Un semestre passé. Il est temps de penser à plus long terme.', ar:'نصف عام مضى. حان وقت التفكير على المدى البعيد.', es:'Medio año. Es hora de pensar a más largo plazo.', da:'Et halvt år inde. Tid til at tænke langsigtet.', de:'Halbes Jahr geschafft. Zeit für langfristiges Denken.', uk:'Пів року позаду. Час думати довгостроково.', pl:'Pół roku za sobą. Czas myśleć długoterminowo.', ur:'نصف سال گزر گیا۔ طویل مدتی سوچنے کا وقت۔', fa:'نیم سال گذشت. وقت تفکر بلندمدت است.' },
      tasks: [
        { id:'tl_pd1',        icon:'📝', text:{ en:'Book your first Danish language test (PD1 or PD2)', fr:'Réservez votre premier test de langue danoise (PD1 ou PD2)', ar:'احجز أول اختبار لغة دنماركية (PD1 أو PD2)', es:'Reserva tu primera prueba de danés (PD1 o PD2)', da:'Book din første danske sprogtest (PD1 eller PD2)', de:'Ersten Dänisch-Sprachtest buchen (PD1 oder PD2)', uk:'Запишіться на перший тест з датської (PD1 або PD2)', pl:'Zarezerwuj pierwszy test języka duńskiego (PD1 lub PD2)', ur:'پہلا ڈینش زبان امتحان بک کریں (PD1 یا PD2)', fa:'اولین آزمون زبان دانمارکی را رزرو کنید (PD1 یا PD2)' }, source:'—', urgent:false, chapter:11 },
        { id:'tl_perm_date',  icon:'📅', text:{ en:'Calculate your permanent residency eligibility date', fr:'Calculez votre date d\'éligibilité à la résidence permanente', ar:'احسب تاريخ استحقاق الإقامة الدائمة', es:'Calcula tu fecha de elegibilidad para la residencia permanente', da:'Beregn din dato for permanent opholdstilladelse', de:'Datum der dauerhaften Aufenthaltserlaubnis berechnen', uk:'Розрахуйте дату права на постійне проживання', pl:'Oblicz datę uprawnienia do stałego pobytu', ur:'مستقل رہائش کی اہلیت کی تاریخ حساب کریں', fa:'تاریخ واجد شرایط شدن برای اقامت دائم را محاسبه کنید' }, source:'nyidanmark.dk', urgent:false, chapter:2 },
        { id:'tl_tax_check',  icon:'💰', text:{ en:'Review and update your forskudsopgørelse at skat.dk', fr:'Vérifiez et mettez à jour votre forskudsopgørelse sur skat.dk', ar:'راجع وحدّث forskudsopgørelse على skat.dk', es:'Revisa y actualiza tu forskudsopgørelse en skat.dk', da:'Gennemgå og opdater din forskudsopgørelse på skat.dk', de:'Forskudsopgørelse auf skat.dk prüfen und aktualisieren', uk:'Перегляньте та оновіть forskudsopgørelse на skat.dk', pl:'Sprawdź i zaktualizuj forskudsopgørelse na skat.dk', ur:'skat.dk پر forskudsopgørelse کا جائزہ اور اپ ڈیٹ کریں', fa:'forskudsopgørelse خود را در skat.dk بررسی و به‌روز کنید' }, source:'skat.dk', urgent:false, chapter:4 },
        { id:'tl_social_hous',icon:'🏘️', text:{ en:'Join social housing (almen bolig) waitlist if planning long-term', fr:'Inscrivez-vous sur la liste d\'attente du logement social (almen bolig) si vous planifiez à long terme', ar:'انضم لقائمة انتظار الإسكان الاجتماعي (almen bolig) للمدى البعيد', es:'Únete a la lista de espera de vivienda social (almen bolig) si planeas a largo plazo', da:'Tilmeld dig ventelisten til almen bolig hvis du planlægger at blive her', de:'Warteliste für Sozialwohnungen (almen bolig) beitreten bei Langzeitplan', uk:'Запишіться до черги на соціальне житло (almen bolig) при довгострокових планах', pl:'Wpisz się na listę almen bolig przy długoterminowych planach', ur:'طویل مدتی منصوبے کے لیے سماجی رہائش (almen bolig) کی انتظاری فہرست میں شامل ہوں', fa:'اگر برنامه بلندمدت دارید در فهرست انتظار almen bolig ثبت‌نام کنید' }, source:'—', urgent:false, chapter:3 },
        { id:'tl_driving',    icon:'🚗', text:{ en:'Sort your driving licence conversion if applicable', fr:'Réglez la conversion de votre permis de conduire si nécessaire', ar:'أنهِ تحويل رخصة القيادة إذا كان منطبقاً عليك', es:'Gestiona la conversión de tu carnet de conducir si corresponde', da:'Sørg for konvertering af dit kørekort hvis det er relevant', de:'Führerscheinumschreibung erledigen falls erforderlich', uk:'За потреби оформіть обмін водійського посвідчення', pl:'Ureguluj wymianę prawa jazdy w razie potrzeby', ur:'اگر متعلقہ ہو تو ڈرائیونگ لائسنس کی تبدیلی ترتیب دیں', fa:'در صورت نیاز تبدیل گواهینامه رانندگی را انجام دهید' }, source:'borger.dk', urgent:false, chapter:2 },
        { id:'tl_atp',        icon:'🏛️', text:{ en:'Check your ATP pension balance at atp.dk', fr:'Vérifiez votre solde de pension ATP sur atp.dk', ar:'تحقق من رصيد معاشك ATP على atp.dk', es:'Comprueba tu saldo de pensión ATP en atp.dk', da:'Tjek din ATP-pensionsopsparing på atp.dk', de:'ATP-Pensionsbalance auf atp.dk prüfen', uk:'Перевірте баланс пенсії ATP на atp.dk', pl:'Sprawdź saldo emerytury ATP na atp.dk', ur:'atp.dk پر ATP پنشن بیلنس چیک کریں', fa:'موجودی بازنشستگی ATP را در atp.dk بررسی کنید' }, source:'atp.dk', urgent:false, chapter:4 },
      ]
    },
    year1: {
      label: { en:'Year 1 Complete — Well Done', fr:'An 1 terminé — Bravo', ar:'السنة الأولى مكتملة — أحسنت', es:'Año 1 completo — Bien hecho', da:'År 1 færdigt — Godt gået', de:'Jahr 1 abgeschlossen — Gut gemacht', uk:'1-й рік завершено — Молодець', pl:'Rok 1 ukończony — Brawo', ur:'سال 1 مکمل — شاباش', fa:'سال ۱ کامل شد — آفرین' },
      icon: '🎉',
      color: '#C60C30',
      desc: { en:'You\'ve made it through the first year. Check these milestones.', fr:'Vous avez traversé la première année. Vérifiez ces jalons.', ar:'لقد اجتزت السنة الأولى. تحقق من هذه الإنجازات.', es:'Has superado el primer año. Revisa estos hitos.', da:'Du er kommet igennem det første år. Tjek disse milepæle.', de:'Das erste Jahr geschafft. Diese Meilensteine prüfen.', uk:'Ви пройшли перший рік. Перевірте ці віхи.', pl:'Pierwszy rok za sobą. Sprawdź te kamienie milowe.', ur:'آپ نے پہلا سال مکمل کیا۔ یہ سنگ میل چیک کریں۔', fa:'از سال اول گذشتید. این نقاط عطف را بررسی کنید.' },
      tasks: [
        { id:'tl_aarsopg',   icon:'📋', text:{ en:'Check your årsopgørelse in March — claim your tax refund!', fr:'Vérifiez votre årsopgørelse en mars — réclamez votre remboursement d\'impôts !', ar:'تحقق من årsopgørelse في مارس — اطلب استرداد ضرائبك!', es:'Consulta tu årsopgørelse en marzo — ¡reclama tu devolución!', da:'Tjek din årsopgørelse i marts — kræv din skatterefusion!', de:'Årsopgørelse im März prüfen — Steuererstattung einfordern!', uk:'Перевірте årsopgørelse у березні — оформіть повернення податків!', pl:'Sprawdź årsopgørelse w marcu — odbierz zwrot podatku!', ur:'مارچ میں årsopgørelse چیک کریں — ٹیکس کی واپسی لیں!', fa:'در مارس årsopgørelse را بررسی کنید — بازپرداخت مالیات بگیرید!' }, source:'skat.dk', urgent:true, chapter:4 },
        { id:'tl_cpr_update',icon:'🔄', text:{ en:'Update your CPR address if you moved during the year', fr:'Mettez à jour votre adresse CPR si vous avez déménagé durant l\'année', ar:'حدّث عنوان CPR إذا انتقلت خلال العام', es:'Actualiza tu dirección CPR si te mudaste durante el año', da:'Opdater din CPR-adresse hvis du er flyttet i løbet af året', de:'CPR-Adresse aktualisieren falls Sie umgezogen sind', uk:'Оновіть адресу CPR якщо переїжджали протягом року', pl:'Zaktualizuj adres CPR jeśli przeprowadziłeś się w ciągu roku', ur:'اگر سال میں منتقل ہوئے تو CPR پتہ اپ ڈیٹ کریں', fa:'اگر در طول سال جابه‌جا شدید آدرس CPR را به‌روز کنید' }, source:'borger.dk', urgent:false, chapter:1 },
        { id:'tl_pd2',       icon:'📝', text:{ en:'Aim to pass PD2 Danish language test by end of year 1', fr:'Visez à réussir le test de langue danoise PD2 d\'ici la fin de l\'année 1', ar:'اسعَ لاجتياز اختبار اللغة الدنماركية PD2 بنهاية السنة الأولى', es:'Intenta aprobar el test de danés PD2 antes del final del año 1', da:'Sigt efter at bestå PD2 dansk sprogtest inden udgangen af år 1', de:'Ziel: PD2-Dänischtest bis Ende Jahr 1 bestehen', uk:'Намагайтесь скласти PD2 з датської до кінця 1-го року', pl:'Dąż do zdania PD2 do końca pierwszego roku', ur:'سال 1 کے اختتام تک PD2 امتحان پاس کرنے کا ہدف رکھیں', fa:'هدف داشته باشید تا پایان سال اول PD2 را قبول شوید' }, source:'—', urgent:false, chapter:11 },
        { id:'tl_network',   icon:'💼', text:{ en:'Attend at least one professional networking event in Denmark', fr:'Participez à au moins un événement de réseautage professionnel au Danemark', ar:'احضر فعالية تواصل مهني واحدة على الأقل في الدنمارك', es:'Asiste al menos a un evento de networking profesional en Dinamarca', da:'Deltag i mindst ét professionelt netværksarrangement i Danmark', de:'Mindestens eine Networking-Veranstaltung in Dänemark besuchen', uk:'Відвідайте хоча б один профнетворкінг-захід у Данії', pl:'Weź udział w co najmniej jednym wydarzeniu networkingowym w Danii', ur:'ڈنمارک میں کم از کم ایک پیشہ ورانہ نیٹ ورکنگ تقریب میں شرکت کریں', fa:'حداقل در یک رویداد شبکه‌سازی حرفه‌ای در دانمارک شرکت کنید' }, source:'—', urgent:false, chapter:8 },
        { id:'tl_perm_check',icon:'⏱️', text:{ en:'Review permanent residency requirements and progress', fr:'Évaluez les exigences de résidence permanente et vos progrès', ar:'راجع متطلبات الإقامة الدائمة وتقدمك', es:'Revisa los requisitos de residencia permanente y tu progreso', da:'Gennemgå kravene til permanent opholdstilladelse og dine fremskridt', de:'Anforderungen und Fortschritte für dauerhaften Aufenthalt prüfen', uk:'Перегляньте вимоги та прогрес щодо постійного проживання', pl:'Sprawdź wymagania i postępy w zakresie stałego pobytu', ur:'مستقل رہائش کی ضروریات اور پیش رفت کا جائزہ لیں', fa:'الزامات اقامت دائم و پیشرفت خود را بررسی کنید' }, source:'nyidanmark.dk', urgent:false, chapter:2 },
        { id:'tl_pension_rv',icon:'🏛️', text:{ en:'Review your pension contributions at pensionsinfo.dk', fr:'Vérifiez vos cotisations retraite sur pensionsinfo.dk', ar:'راجع مساهماتك التقاعدية على pensionsinfo.dk', es:'Revisa tus contribuciones de pensión en pensionsinfo.dk', da:'Gennemgå dine pensionsindbetalinger på pensionsinfo.dk', de:'Renteneinzahlungen auf pensionsinfo.dk überprüfen', uk:'Перегляньте пенсійні внески на pensionsinfo.dk', pl:'Sprawdź składki emerytalne na pensionsinfo.dk', ur:'pensionsinfo.dk پر پنشن کنٹریبیوشن کا جائزہ لیں', fa:'کمک‌های بازنشستگی را در pensionsinfo.dk بررسی کنید' }, source:'pensionsinfo.dk', urgent:false, chapter:4 },
        { id:'tl_celebrate', icon:'🎊', text:{ en:'You\'ve built a life in Denmark. That\'s remarkable.', fr:'Vous avez construit une vie au Danemark. C\'est remarquable.', ar:'لقد بنيت حياة في الدنمارك. ذلك أمر رائع.', es:'Has construido una vida en Dinamarca. Es extraordinario.', da:'Du har bygget et liv i Danmark. Det er bemærkelsesværdigt.', de:'Sie haben sich ein Leben in Dänemark aufgebaut. Bemerkenswert.', uk:'Ви побудували життя в Данії. Це чудово.', pl:'Zbudowałeś życie w Danii. To godne podziwu.', ur:'آپ نے ڈنمارک میں زندگی بنائی۔ یہ قابل تعریف ہے۔', fa:'شما در دانمارک زندگی ساختید. شگفت‌انگیز است.' }, source:'—', urgent:false, chapter:0 },
      ]
    }
  };

  let completedTasks = safeGetJSON('ankommer_tl_tasks', {});
  let currentPhase = 'week1';
  // Ticks made while the store refused writes. They are merged over whatever
  // the store holds, so another tab's progress survives, and are handed back
  // as soon as a write goes through.
  let pendingTasks = {};
  const saveTasks = () => {
    const saved = safeSetItem('ankommer_tl_tasks', JSON.stringify(completedTasks));
    if (saved) pendingTasks = {};
    return saved;
  };
  const syncProgress = (handBackXp = true) => {
    let stored, storedXp;
    try {
      stored = safeParseJSON(localStorage.getItem('ankommer_tl_tasks'), {});
      storedXp = parseInt(localStorage.getItem('ankommer_xp') || '0', 10) || 0;
    } catch (_) { return; } // unreadable store: the session keeps its own state
    completedTasks = { ...stored, ...pendingTasks };
    AppState.xp = Math.max(0, storedXp + unsavedXp);
    if (Object.keys(pendingTasks).length) saveTasks();
    // Another tab writes its tasks, then its XP. Held-back XP is handed over on
    // that XP event (crossTabSync) or on the next tick here, never in between.
    if (handBackXp && unsavedXp) saveXp(0);
  };

  const saveTask = (id, done) => {
    completedTasks[id] = done;
    if (!saveTasks()) pendingTasks[id] = done;
  };

  const render = (phase) => {
    currentPhase = phase;
    const data = TIMELINE_DATA[phase];
    const el   = document.getElementById('timeline-content');
    if (!el || !data) return;

    const lang  = window.currentLang || 'en';
    const done  = data.tasks.filter(t => completedTasks[t.id]).length;
    const total = data.tasks.length;
    const pct   = Math.round((done / total) * 100);
    const phaseLabel  = data.label[lang]  || data.label.en;
    const phaseDesc   = data.desc[lang]   || data.desc.en;
    const urgentLabel = t_('tlUrgent', lang);

    el.innerHTML = `
      <div class="tl-phase-card tl-panel">
        <div class="tl-phase-header" style="--phase-color:${data.color}">
          <div class="tl-phase-title">${data.icon} ${phaseLabel}</div>
          <div class="tl-phase-progress">
            <div class="tl-progress-bar"><div class="tl-progress-fill" style="width:${pct}%;background:${data.color}"></div></div>
            <span class="tl-progress-label">${t_('tlDone', lang, done, total)}</span>
          </div>
        </div>
        <p class="tl-phase-desc">${phaseDesc}</p>
        <ul class="tl-task-list tasks">
          ${data.tasks.map(t => {
            const markDone = {en:'Mark done',fr:'Marquer comme fait',ar:'تحديد كمنجز',es:'Marcar como hecho',da:'Marker som færdig',de:'Als erledigt markieren',uk:'Позначити виконаним',pl:'Oznacz jako zrobione',ur:'مکمل کا نشان لگائیں',fa:'علامت‌گذاری انجام شد'}[lang] || 'Mark done';
            const openCh   = {en:'Open chapter',fr:'Ouvrir le chapitre',ar:'افتح الفصل',es:'Abrir capítulo',da:'Åbn kapitel',de:'Kapitel öffnen',uk:'Відкрити розділ',pl:'Otwórz rozdział',ur:'باب کھولیں',fa:'باز کردن فصل'}[lang] || 'Open chapter';
            return `
            <li class="tl-task task ${completedTasks[t.id] ? 'done' : ''} ${t.urgent ? 'urgent' : ''}" data-id="${t.id}" data-chapter="${t.chapter}">
              <button class="tl-check-btn" aria-label="${markDone}" aria-pressed="${completedTasks[t.id] ? 'true' : 'false'}" onclick="Timeline.toggle('${t.id}')">
                ${completedTasks[t.id] ? Icons.svg('i-check') : ''}
              </button>
              <div class="tl-task-body">
                <span class="tl-task-icon">${t.icon}</span>
                <span class="tl-task-text">${t.text[lang] || t.text.en}</span>
                ${t.urgent ? `<span class="tl-urgent-badge">${urgentLabel}</span>` : ''}
              </div>
              <button class="tl-chapter-btn" onclick="openChapter(${t.chapter})" title="${openCh}" aria-label="${openCh}">→</button>
            </li>`;
          }).join('')}
        </ul>
      </div>
    `;

  };

  const toggle = (id) => {
    syncProgress();
    const done = !completedTasks[id];
    const focused = document.activeElement?.closest('.tl-task')?.dataset.id;
    saveTask(id, done);
    if (done) {
      const task = TIMELINE_DATA[currentPhase].tasks.find(task => task.id === id);
      XPSystem.add(15, `${task?.icon || ''} Timeline task`);
    }
    else {
      const before = AppState.xp;
      AppState.xp = Math.max(0, AppState.xp - 15);
      saveXp(AppState.xp - before);
      XPSystem.updateUI();
    }
    render(currentPhase);
    if (focused === id) document.querySelector(`.tl-task[data-id="${id}"] .tl-check-btn`)?.focus({ preventScroll: true });
  };

  const init = () => {
    const tabs = [...document.querySelectorAll('.tl-tab')];
    const tabList = document.getElementById('timeline-tabs');
    const activate = tab => {
      tabs.forEach(t => {
        const selected = t === tab;
        t.classList.toggle('active', selected);
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.tabIndex = selected ? 0 : -1;
      });
      document.getElementById('timeline-content')?.setAttribute('aria-labelledby', tab.id);
      render(tab.dataset.phase);
      requestAnimationFrame(() => tab.scrollIntoView({ behavior: scrollMode(), block: 'nearest', inline: 'nearest' }));
    };
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        activate(tab);
      });
    });
    tabList?.addEventListener('keydown', e => {
      const current = e.target.closest('.tl-tab');
      if (!current) return;
      const index = tabs.indexOf(current);
      let next = index;
      if (e.key === 'ArrowRight') next += document.dir === 'rtl' ? -1 : 1;
      else if (e.key === 'ArrowLeft') next += document.dir === 'rtl' ? 1 : -1;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      else return;
      e.preventDefault();
      next = (next + tabs.length) % tabs.length;
      tabs[next].focus();
      tabs[next].click();
    });
    render('week1');
    const selected = tabs.find(tab => tab.getAttribute('aria-selected') === 'true') || tabs[0];
    if (selected) document.getElementById('timeline-content')?.setAttribute('aria-labelledby', selected.id);
    window.addEventListener('storage', (e) => {
      if (e.key !== 'ankommer_tl_tasks') return;
      syncProgress(false);
      const focused = document.activeElement?.closest('.tl-task')?.dataset.id;
      render(currentPhase);
      if (focused) document.querySelector(`.tl-task[data-id="${focused}"] .tl-check-btn`)?.focus({ preventScroll: true });
    });
    // Re-render when user switches language so task texts update immediately
    window.addEventListener('langChange', () => render(currentPhase));
  };

  return { init, render, toggle };
})();

window.Timeline = Timeline;
window.goWeek1 = () => {
  if (window.ANK_HOME) window.__homeAnchor = '#timeline-section';
  if (document.body.classList.contains('app-active')) window.goHome();
  const tab = document.querySelector('.tl-tab[data-phase="week1"]');
  if (!tab) return;
  tab.click();
  requestAnimationFrame(() => {
    document.getElementById('timeline-section')?.scrollIntoView({ behavior: scrollMode(), block: 'start' });
    document.getElementById('timeline-title')?.focus({ preventScroll: true });
  });
};

document.addEventListener('DOMContentLoaded', () => {

  const _try = (label, fn) => {
    try { fn(); } catch (e) { console.error(`[ANKOMMER] ${label} failed:`, e); }
  };

  const _homeAfterPaint = (label, fn) => {
    if (window.isSheetLayout?.() && !location.hash) {
      requestAnimationFrame(() => requestAnimationFrame(() => _try(label, fn)));
    } else _try(label, fn);
  };

  // Core systems
  _try('NavSurface', () => initNavSurface());
  _homeAfterPaint('EdgeLight', () => initEdgeLight());
  _try('ThemeManager', () => ThemeManager.init());
  _try('Atmosphere',   () => Atmosphere.init());
  _try('HeroEntrance', () => initHeroEntrance());
  _try('VisualViewport', () => initVisualViewport());
  _try('i18n',         () => i18n.applyAll());
  // Localize document.title on first paint. applyAll() translates the visible
  // UI + sets html[lang]/[dir] but does NOT touch <title>; updatePageTitle was
  // only called from setLang (manual switch) and chapter render. A crawler
  // hitting ?lang=pl renders Polish body text under the static English title —
  // hreflang + sitemap advertise 10 per-language URLs that all shared one
  // SERP title. This call derives the title from the active language at load.
  _try('pageTitle',    () => updatePageTitle());

  // UI
  _try('hideLoader',       () => hideLoader());
  _try('initLangButtons',  () => initLangButtons());
  _try('initBeginBtn',     () => initBeginBtn());
  _try('initWizardClose',  () => initWizardClose());
  _try('initMobileSidebar',() => initMobileSidebar());
  _try('initHeroFit',      () => initHeroFit());
  _try('initProgressReset', () => initProgressReset());

  // Content
  // The day's card and the tall hero belong to the main page: the guide (guide.html) never shows them.
  if (!window.ANK_HOME) _try('updateDailyFeed', () => updateDailyFeed());
  _try('placeToday', () => {
    placeToday();
    window.matchMedia('(min-width: 1024px)').addEventListener?.('change', placeToday);
  });
  if (!window.ANK_HOME) {
    _try('heroPin', initHeroPin);
    window.addEventListener('langChange', updateDailyFeed);
  }
  _try('buildRailNav',          () => buildRailNav());
  _try('XPSystem',              () => XPSystem.updateUI());
  _homeAfterPaint('ChaptersPreview', () => renderChaptersPreview());

  // Search, Roadmap, Timeline
  _try('Search',      () => Search.init());
  _try('ToolsDock',   () => ToolsDock.init());
  _try('Tabbar',      () => initTabbar());
  _try('Roadmap',     () => RoadmapStrip.init());
  _homeAfterPaint('Timeline', () => Timeline.init());

  // Tools, and their live data (exchange rates, DAWA, weather, transport, jobs).
  // In the guide they live in the tools sheet, so they start when it is first opened (ToolsDock).
  const startTools = () => {
    _try('Calculators', () => Calculators.init());
    _homeAfterPaint('APIs', () => { if (typeof APIs !== 'undefined') APIs.init(); });
  };
  if (window.ANK_HOME) window.__startTools = () => { window.__startTools = null; startTools(); };
  else startTools();

  // Bjørn
  _try('Bjorn', () => {
    Bjorn.init();
    if (AppState.profile) Bjorn.setProfile(AppState.profile);
  });

  // PWA install prompt
  _try('PWAInstall', () => PWAInstall.init());

  // Round 2B: cross-tab sync. Without this, two open tabs each hold a stale
  // copy of completedTasks/xp; the last writer wins and silently overwrites
  // the other tab's progress. Listen for storage events and re-hydrate state.
  _try('crossTabSync', () => {
    window.addEventListener('storage', (e) => {
      if (!e.key || !e.key.startsWith('ankommer_')) return;
      // "Start over" in another tab removes the journey keys. Reload this tab so
      // it adopts the fresh state, instead of letting stale in-memory data (a
      // timeline tick, roadmap, wizard) rewrite a just-cleared key. Only
      // resetJourney removes these keys, so a removal here unambiguously means a
      // reset happened in another tab.
      if (e.newValue === null && JOURNEY_RESET_KEYS.includes(e.key)) {
        window.location.reload();
        return;
      }
      if (e.key === 'ankommer_xp') {
        const n = parseInt(safeGetItem('ankommer_xp', e.newValue || '0'), 10);
        AppState.xp = Math.max(0, (Number.isFinite(n) ? n : 0) + unsavedXp);
        if (unsavedXp) saveXp(0);
        XPSystem.updateUI();
      } else if (e.key === 'ankommer_tasks') {
        try { AppState.completedTasks = plainObject(JSON.parse(e.newValue || '{}')); } catch { /* keep current */ }
        if (AppState.currentChapter !== null) syncChecklistUI();
      } else if (e.key === 'ankommer_profile') {
        try { AppState.profile = JSON.parse(e.newValue || '{}') || {}; } catch { /* keep current */ }
      }
    });
  });

  _try('heroStats',        () => animateHeroStats());

  // Resume journey if wizard was completed
  if (AppState.wizardDone && AppState.profile) {
    window.dispatchEvent(new CustomEvent('profileSet', { detail: AppState.profile }));
  }

  // ── URL hash deep-link / browser back & forward navigation ──
  // openChapter() now uses history.pushState so each chapter open
  // creates a real history entry. The handler below picks up:
  //   • direct deep-links on first load (#chapter-N in URL)
  //   • back / forward navigation between chapters (#chapter-N → #chapter-M)
  //   • back navigation from chapter to home (hash cleared → close view)
  const _openFromHash = (hash) => {
    const m = hash.match(/^#chapter-(\d+)$/);
    if (m) {
      const idx = parseInt(m[1], 10);
      const total = (window.CHAPTERS || []).length;
      if (idx >= 0 && idx < total) {
        // Closing a sheet steps through history without leaving the chapter: keep the page as the reader left it.
        if (idx === window._currentChapterIdx && document.body.classList.contains('app-active') &&
            document.querySelector('#main-content .chapter-title')) return;
        window.openChapter(idx);
      } else if (total > 0) {
        // Out-of-range chapter (e.g. #chapter-99) — strip the bad hash
        // so the URL doesn't keep the bogus state, and show home. Was
        // silently failing: URL stayed at #chapter-99, page stuck.
        if (history.replaceState) {
          history.replaceState(null, '', location.pathname + location.search);
        }
        if (window.ANK_HOME) { location.replace(window.ANK_HOME + location.search); return; }
        if (document.body.classList.contains('app-active')) {
          window.scrollToTop?.();
        }
      }
    } else if (document.body.classList.contains('app-active')) {
      // Hash cleared while a chapter was open → user pressed back to
      // home. Tear down the chapter view (clears app-active, restores
      // hero, releases scroll lock, etc.).
      window.scrollToTop?.();
    }
  };
  // A section picked in the main page's search: open it once its chapter is in.
  let jumped = false;
  try {
    const goto = sessionStorage.getItem('ankommer_goto');
    if (goto) {
      sessionStorage.removeItem('ankommer_goto');
      const [c, s, at] = goto.split('|').slice(0, 3).map(Number);
      const task = goto.split('|')[3] || '';
      if (location.hash === '#chapter-' + c && Date.now() - at < 30000) {
        jumped = true;
        Promise.resolve(window.openChapter(c)).then(ok => {
          if (!ok) return;
          if (task) { window.showChecklistTask(task); return; }
          const sec = document.getElementById(`ch-sec-${c}-${s}`);
          if (!sec) return;
          if (!sec.classList.contains('open')) toggleSection(sec.id);
          sec.scrollIntoView({ behavior: scrollMode(), block: 'start' });
          sec.querySelector('.section-toggle')?.focus({ preventScroll: true });
        });
      }
    }
  } catch (e) {}
  if (!jumped) _openFromHash(location.hash);
  window.addEventListener('hashchange', () => _openFromHash(location.hash));
  // popstate fires for browser back/forward across pushState entries
  // even when the hash doesn't change (e.g. ?query swaps). Belt-and-
  // suspenders alongside hashchange.
  window.addEventListener('popstate', () => {
    // An older entry of this page still carries the language it was opened in.
    try {
      const url = new URL(location.href);
      if (window.currentLang && url.searchParams.get('lang') !== window.currentLang) {
        url.searchParams.set('lang', window.currentLang);
        history.replaceState(history.state, '', url);
      }
    } catch (_) { /* leave the address as it is */ }
    _openFromHash(location.hash);
  });

  // ── Re-entry prompt: welcome back returning users ──
  const _VISIT_KEY  = 'ankommer_last_visit';
  const _VISIT_NOW  = Date.now();
  const _lastVisit  = parseInt(safeGetItem(_VISIT_KEY, '0'), 10);
  safeSetItem(_VISIT_KEY, _VISIT_NOW);

  // Show nudge if: returning after 2+ days AND has started the journey
  if (_lastVisit > 0 && _VISIT_NOW - _lastVisit > 2 * 86400000 && AppState.wizardDone) {
    const _lang = window.currentLang || 'en';
    // Find their next incomplete task
    let _nextTask = null;
    for (const ch of CHAPTERS) {
      for (const t of (ch.checklist || [])) {
        if (!AppState.completedTasks[t.id]) {
          _nextTask = { task: t.text[_lang] || t.text.en, chapterTitle: ch.title[_lang] || ch.title.en };
          break;
        }
      }
      if (_nextTask) break;
    }
    const _msg = {
      en: _nextTask ? `Welcome back 🇩🇰 Next up: "${_nextTask.task}" in ${_nextTask.chapterTitle}` : 'Welcome back 🇩🇰 All tasks complete — Dansker i Sjælen!',
      fr: _nextTask ? `Content de vous revoir 🇩🇰 Prochain: "${_nextTask.task}"` : 'Content de vous revoir 🇩🇰',
      ar: _nextTask ? `مرحباً بعودتك 🇩🇰 التالي: "${_nextTask.task}"` : 'مرحباً بعودتك 🇩🇰',
      es: _nextTask ? `Bienvenido de nuevo 🇩🇰 Siguiente: "${_nextTask.task}"` : 'Bienvenido de nuevo 🇩🇰',
      da: _nextTask ? `Velkommen tilbage 🇩🇰 Næste: "${_nextTask.task}"` : 'Velkommen tilbage 🇩🇰 Alt klaret!',
      de: _nextTask ? `Willkommen zurück 🇩🇰 Als Nächstes: "${_nextTask.task}" in ${_nextTask.chapterTitle}` : "Willkommen zurück 🇩🇰 Alle Aufgaben erledigt, Dansker i Sjælen!",
      uk: _nextTask ? `З поверненням 🇩🇰 Наступне завдання: "${_nextTask.task}" у розділі «${_nextTask.chapterTitle}»` : "З поверненням 🇩🇰 Усі завдання виконано, Dansker i Sjælen!",
      pl: _nextTask ? `Witaj ponownie 🇩🇰 Następne zadanie: "${_nextTask.task}" w rozdziale „${_nextTask.chapterTitle}”` : "Witaj ponownie 🇩🇰 Wszystkie zadania wykonane, Dansker i Sjælen!",
      ur: _nextTask ? `واپسی پر خوش آمدید 🇩🇰 اگلا کام: "${_nextTask.task}"، باب «${_nextTask.chapterTitle}» میں` : "واپسی پر خوش آمدید 🇩🇰 تمام کام مکمل، Dansker i Sjælen!",
      fa: _nextTask ? `خوش برگشتید 🇩🇰 کار بعدی: "${_nextTask.task}" در فصل «${_nextTask.chapterTitle}»` : "خوش برگشتید 🇩🇰 همه کارها انجام شده، Dansker i Sjælen!",
    };
    setTimeout(() => App.showToast(_msg[_lang] || _msg.en, 'info'), 1200);
  }

  // Smooth scroll to section when fragment links used
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      if (a.dataset.tool && window.ToolsDock) { e.preventDefault(); return ToolsDock.show(a.dataset.tool); }
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: scrollMode(), block: 'start' });
      }
    });
  });

  console.log('%cANKOMMER 🇩🇰', 'font-size:26px;font-weight:bold;color:#C60C30;font-family:serif');
  console.log('%cYour life in Denmark. Chapter by chapter.', 'color:#2E6DA4;font-size:14px');
});
