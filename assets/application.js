(function (root, factory) {
  'use strict';
  const api = factory(root);
  root.TAI_APPLICATION = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';
  const core = root.TAI || (typeof require === 'function' ? require('./logic.js') : null);
  const GOALS = ['basics', 'work', 'create', 'engineering'];
  const ROLES = ['self', 'guardian', 'organization'];
  const AGES = ['6-9', '10-12', '13-17', '18-24', '25-39', '40-49', '50-60'];
  const AGE_LABELS = AGES.map(age => age.replace('-', '–'));
  const isMinor = age => AGES.slice(0,3).includes(age);
  const validCourse = id => /^c(0[1-9]|1[0-9]|2[0-4])$/.test(id || '');
  const TEAM_SIZES = ['2-10', '11-20', '21-50', '51-100', '101+'];
  const FORMATS = ['self', 'group', 'unsure'];
  const NAMES = {en:'English', zh:'中文', fr:'Français', ru:'Русский', es:'Español', ar:'العربية'};
  const COPY = {
    en: {
      steps:['Your goal','Your pathway','Contact & confirm'],
      title:'Find your way into AI.', body:'Start with what you want to do. Choose a pathway, then leave your contact preferences in this local demonstration.',
      goalTitle:'What would you like to explore?', goalBody:'No contact details needed yet. A few choices help us suggest a useful starting point.', priority:'Your learning priority',
      roleHints:['A pathway for my own interests and goals.','An age-appropriate pathway for a child or family.','A shared learning goal for a team or institution.'],
      personalGoal:'A question or project you have in mind', teamSize:'Number of learners', teamGoal:'What should your team be able to do?', teamHint:'Describe one shared outcome. No learner names or personal ages are needed.',
      optional:'Optional', ageHint:'Learners under 18 use the parent or guardian pathway.',
      selectedTitle:'Your selected pathway', recommended:'A starting point for you',
      goalLabels:['Start with AI basics','Use AI at work','Create films and visual stories','Build and deliver AI systems · FDE'],
      reasonGoals:['Build a practical foundation before moving into specialist topics.','Use AI to make documents, communication and everyday work more effective.','Develop a story into a film or visual project with a clear creative process.','Explore forward-deployed engineering: understand a real problem, build an AI solution and test it in context.'],
      reasonChild:'This age group starts with an adapted, supervised learning pathway. The course choices here follow the stated ages for each course.',
      reasonManual:'You selected this course. Check its prerequisites; the eventual format and support will be confirmed before enrollment.',
      reasonOrganization:'Your group size and shared goal will help define an appropriate team format.',
      canChange:'This is a suggestion. You can choose another eligible course below.', preview:'Try the sample lesson first',
      contactTitle:'Keep your learning preferences together.', contactBody:'Use sample details to finish this demonstration. This page does not send a real application or reserve a place.',
      learningSummary:'Your learning choices', teamError:'Choose the approximate number of learners.', goalError:'Describe a team goal in at least five characters.',
      goalTypeError:'Choose a learning priority.', ageError:'Choose an age group that matches this pathway.',
      minorRouteError:'For a learner under 18, select the parent or guardian pathway.', courseError:'Choose a course available for this learning pathway.',
      summaryNote:'Your selection stays with you as you explore these steps.', contactReview:'Your demo contact details',
      teamRoute:'Team learning', demoOnly:'Local demonstration only. No payment or real application.'
    },
    zh: {
      steps:['学习目标','推荐路径','联系与确认'],
      title:'找到你的 AI 学习起点。', body:'先说想做什么，再选择适合的学习路径，最后通过本地演示填写联系偏好。',
      goalTitle:'你想探索什么？', goalBody:'现在无需填写联系信息。几个简单选择，就能找到合适的起点。', priority:'最想学习的方向',
      roleHints:['根据自己的兴趣和目标寻找课程。','为孩子或家庭寻找适龄学习路径。','为团队或机构确定共同的学习目标。'],
      personalGoal:'你想探索的问题或项目', teamSize:'预计学习人数', teamGoal:'希望团队能够完成什么？', teamHint:'描述一个共同成果即可，无需填写成员姓名或个人年龄。',
      optional:'选填', ageHint:'未满18岁的学习者，请由家长或监护人选择相应路径。',
      selectedTitle:'当前选择的学习路径', recommended:'适合你的起点',
      goalLabels:['从 AI 基础开始','将 AI 用于工作','影视与视觉故事创作','构建与交付 AI 系统 · FDE'],
      reasonGoals:['先建立实用的 AI 基础，再进入感兴趣的专题。','使用 AI 改进文档、沟通和日常工作任务。','通过清楚的创作流程，把故事发展成影视或视觉作品。','探索前线部署工程：理解真实问题、构建 AI 方案，并在实际场景中验证。'],
      reasonChild:'这一年龄段从有人指导的适龄路径开始。这里的可选课程按各课程明确的适用年龄筛选。',
      reasonManual:'你已主动选择这门课程。请留意前置能力；实际开课形式与支持安排将在招生前确认。',
      reasonOrganization:'团队规模和共同目标将用于确定适合的组织学习形式。',
      canChange:'这是一项建议，也可以在下方改选其他适合的课程。', preview:'先体验一节样课',
      contactTitle:'汇总你的学习偏好。', contactBody:'请使用示例信息完成演示。本页面不会发送真实申请，也不会预留名额。',
      learningSummary:'你的学习选择', teamError:'请选择预计学习人数。', goalError:'请用至少五个字符描述团队目标。',
      goalTypeError:'请选择一个学习方向。', ageError:'请选择与当前路径相符的年龄段。',
      minorRouteError:'未满18岁的学习者，请选择由家长或监护人办理的路径。', courseError:'请选择当前学习路径可选的课程。',
      summaryNote:'浏览各个步骤时，已选路径会一直保留。', contactReview:'演示联系信息',
      teamRoute:'团队学习', demoOnly:'仅在本地演示，不付款、不提交真实申请。'
    },
    fr: {
      steps:['Votre objectif','Votre parcours','Contact et confirmation'],
      title:'Trouvez votre point de départ en IA.', body:'Commencez par ce que vous souhaitez réaliser. Choisissez un parcours, puis renseignez vos préférences de contact dans cette démonstration locale.',
      goalTitle:'Que souhaitez-vous explorer ?', goalBody:'Aucune coordonnée à fournir pour le moment. Quelques choix nous aident à proposer un point de départ utile.', priority:'Votre priorité d’apprentissage',
      roleHints:['Un parcours adapté à mes intérêts et objectifs.','Un parcours adapté à l’âge d’un enfant ou à une famille.','Un objectif commun pour une équipe ou un établissement.'],
      personalGoal:'Une question ou un projet qui vous intéresse', teamSize:'Nombre de participants', teamGoal:'Que souhaitez-vous que votre équipe sache faire ?', teamHint:'Décrivez un résultat commun. Les noms et âges individuels ne sont pas nécessaires.',
      optional:'Facultatif', ageHint:'Pour les moins de 18 ans, choisissez le parcours parent ou représentant légal.',
      selectedTitle:'Votre parcours sélectionné', recommended:'Un point de départ pour vous',
      goalLabels:['Découvrir les bases de l’IA','Utiliser l’IA au travail','Créer des films et des récits visuels','Concevoir et déployer des systèmes d’IA · FDE'],
      reasonGoals:['Acquérez des bases pratiques avant d’aborder des sujets spécialisés.','Améliorez les documents, la communication et le travail quotidien avec l’IA.','Développez un récit en film ou en création visuelle grâce à une démarche claire.','Découvrez l’ingénierie de déploiement sur le terrain : comprendre un problème réel, construire une solution d’IA et la tester en contexte.'],
      reasonChild:'Ce groupe d’âge commence par un parcours adapté et encadré. Les choix respectent les âges indiqués pour chaque cours.',
      reasonManual:'Vous avez choisi ce cours. Vérifiez les prérequis ; le format et l’accompagnement seront confirmés avant l’inscription.',
      reasonOrganization:'La taille du groupe et l’objectif commun aideront à définir le format adapté à votre équipe.',
      canChange:'Il s’agit d’une suggestion. Vous pouvez choisir un autre cours adapté ci-dessous.', preview:'Essayer d’abord la leçon de démonstration',
      contactTitle:'Rassemblez vos préférences d’apprentissage.', contactBody:'Utilisez des coordonnées fictives pour terminer la démonstration. Cette page n’envoie aucune candidature réelle et ne réserve aucune place.',
      learningSummary:'Vos choix d’apprentissage', teamError:'Choisissez le nombre approximatif de participants.', goalError:'Décrivez l’objectif de l’équipe en cinq caractères au minimum.',
      goalTypeError:'Choisissez une priorité d’apprentissage.', ageError:'Choisissez une tranche d’âge adaptée à ce parcours.',
      minorRouteError:'Pour un apprenant de moins de 18 ans, choisissez le parcours parent ou représentant légal.', courseError:'Choisissez un cours disponible pour ce parcours.',
      summaryNote:'Votre sélection vous accompagne à chaque étape.', contactReview:'Vos coordonnées de démonstration',
      teamRoute:'Apprentissage en équipe', demoOnly:'Démonstration locale uniquement. Aucun paiement ni candidature réelle.'
    },
    ru: {
      steps:['Ваша цель','Ваш путь','Контакты и подтверждение'],
      title:'Найдите свой путь в мир ИИ.', body:'Начните с того, что хотите сделать. Выберите направление, затем укажите контактные предпочтения в этой локальной демонстрации.',
      goalTitle:'Что вы хотите исследовать?', goalBody:'Контактные данные пока не нужны. Несколько ответов помогут предложить подходящую отправную точку.', priority:'Главное направление обучения',
      roleHints:['Траектория для моих интересов и целей.','Подходящий по возрасту путь для ребёнка или семьи.','Общая учебная цель команды или организации.'],
      personalGoal:'Вопрос или проект, который вас интересует', teamSize:'Количество участников', teamGoal:'Что ваша команда должна научиться делать?', teamHint:'Опишите один общий результат. Имена и возраст отдельных участников не нужны.',
      optional:'Необязательно', ageHint:'Для учащихся младше 18 лет выберите путь родителя или законного представителя.',
      selectedTitle:'Выбранная траектория', recommended:'Отправная точка для вас',
      goalLabels:['Начать с основ ИИ','Применять ИИ в работе','Создавать фильмы и визуальные истории','Создавать и внедрять системы ИИ · FDE'],
      reasonGoals:['Освойте практические основы, прежде чем переходить к специальным темам.','Используйте ИИ для документов, общения и повседневных рабочих задач.','Превратите историю в фильм или визуальную работу с понятным творческим процессом.','Познакомьтесь с инженерией внедрения: изучайте реальные задачи, создавайте решения с ИИ и проверяйте их в рабочих условиях.'],
      reasonChild:'Для этой возрастной группы предусмотрен адаптированный путь с сопровождением. Доступные варианты учитывают возрастные условия каждого курса.',
      reasonManual:'Вы выбрали этот курс. Проверьте предварительные требования; формат и поддержка будут подтверждены до записи.',
      reasonOrganization:'Размер группы и общая цель помогут определить подходящий формат для команды.',
      canChange:'Это рекомендация. Ниже можно выбрать другой подходящий курс.', preview:'Сначала попробовать пример урока',
      contactTitle:'Соберите учебные предпочтения вместе.', contactBody:'Завершите демонстрацию с вымышленными данными. Страница не отправляет настоящую заявку и не бронирует место.',
      learningSummary:'Ваш выбор обучения', teamError:'Выберите примерное количество участников.', goalError:'Опишите цель команды не менее чем пятью символами.',
      goalTypeError:'Выберите направление обучения.', ageError:'Выберите возрастную группу, подходящую этому пути.',
      minorRouteError:'Для учащегося младше 18 лет выберите путь родителя или законного представителя.', courseError:'Выберите курс, доступный для этой траектории.',
      summaryNote:'Ваш выбор сохраняется при переходе между шагами.', contactReview:'Контактные данные для демонстрации',
      teamRoute:'Командное обучение', demoOnly:'Только локальная демонстрация. Без оплаты и настоящей заявки.'
    },
    es: {
      steps:['Tu objetivo','Tu itinerario','Contacto y confirmación'],
      title:'Encuentra tu camino hacia la IA.', body:'Empieza por lo que quieres hacer. Elige un itinerario y después indica tus preferencias de contacto en esta demostración local.',
      goalTitle:'¿Qué te gustaría explorar?', goalBody:'Todavía no necesitamos datos de contacto. Unas pocas elecciones nos ayudan a sugerir un punto de partida útil.', priority:'Tu prioridad de aprendizaje',
      roleHints:['Un itinerario para mis intereses y objetivos.','Un itinerario adecuado para un niño o una familia.','Un objetivo compartido para un equipo o una institución.'],
      personalGoal:'Una pregunta o un proyecto que tengas en mente', teamSize:'Número de participantes', teamGoal:'¿Qué debería aprender a hacer tu equipo?', teamHint:'Describe un resultado compartido. No hacen falta nombres ni edades individuales.',
      optional:'Opcional', ageHint:'Para menores de 18 años, elige la vía del padre, madre o tutor legal.',
      selectedTitle:'Tu itinerario seleccionado', recommended:'Un punto de partida para ti',
      goalLabels:['Empezar con los fundamentos de IA','Usar la IA en el trabajo','Crear películas e historias visuales','Construir e implantar sistemas de IA · FDE'],
      reasonGoals:['Construye una base práctica antes de avanzar a temas especializados.','Mejora los documentos, la comunicación y el trabajo diario con IA.','Desarrolla una historia en una película o creación visual mediante un proceso claro.','Explora la ingeniería de despliegue en campo: comprende un problema real, construye una solución de IA y pruébala en su contexto.'],
      reasonChild:'Este grupo de edad comienza con un itinerario adaptado y supervisado. Las opciones respetan las edades indicadas para cada curso.',
      reasonManual:'Has elegido este curso. Revisa los requisitos; el formato y el apoyo se confirmarán antes de la matrícula.',
      reasonOrganization:'El tamaño del grupo y su objetivo compartido ayudarán a definir un formato adecuado para el equipo.',
      canChange:'Es una sugerencia. Puedes elegir otro curso adecuado a continuación.', preview:'Probar primero la lección de muestra',
      contactTitle:'Reúne tus preferencias de aprendizaje.', contactBody:'Usa datos ficticios para terminar la demostración. Esta página no envía una solicitud real ni reserva una plaza.',
      learningSummary:'Tus elecciones de aprendizaje', teamError:'Elige el número aproximado de participantes.', goalError:'Describe un objetivo del equipo con al menos cinco caracteres.',
      goalTypeError:'Elige una prioridad de aprendizaje.', ageError:'Elige un grupo de edad adecuado para este itinerario.',
      minorRouteError:'Para un alumno menor de 18 años, elige la vía del padre, madre o tutor legal.', courseError:'Elige un curso disponible para este itinerario.',
      summaryNote:'Tu selección se mantiene a lo largo de los pasos.', contactReview:'Tus datos de contacto de demostración',
      teamRoute:'Aprendizaje en equipo', demoOnly:'Solo demostración local. Sin pagos ni solicitud real.'
    },
    ar: {
      steps:['هدفك','مسارك','التواصل والتأكيد'],
      title:'اعثر على طريقك إلى الذكاء الاصطناعي.', body:'ابدأ بما تريد إنجازه. اختر مسارًا، ثم أدخل تفضيلات التواصل في هذا العرض المحلي.',
      goalTitle:'ما الذي ترغب في استكشافه؟', goalBody:'لا نحتاج إلى بيانات التواصل الآن. تساعدنا اختيارات بسيطة على اقتراح نقطة بداية مفيدة.', priority:'أولويتك في التعلم',
      roleHints:['مسار يناسب اهتماماتي وأهدافي.','مسار ملائم لعمر الطفل أو لاحتياجات الأسرة.','هدف تعلم مشترك لفريق أو مؤسسة.'],
      personalGoal:'سؤال أو مشروع تفكر فيه', teamSize:'عدد المتعلمين', teamGoal:'ما الذي تريد أن يتمكن فريقك من إنجازه؟', teamHint:'صِف نتيجة مشتركة واحدة. لا حاجة إلى أسماء المتعلمين أو أعمارهم الفردية.',
      optional:'اختياري', ageHint:'للمتعلمين دون 18 عامًا، اختر مسار أحد الوالدين أو الوصي القانوني.',
      selectedTitle:'مسارك المختار', recommended:'نقطة بداية تناسبك',
      goalLabels:['البدء بأساسيات الذكاء الاصطناعي','استخدام الذكاء الاصطناعي في العمل','صناعة الأفلام والقصص البصرية','بناء أنظمة الذكاء الاصطناعي ونشرها · FDE'],
      reasonGoals:['ابنِ أساسًا عمليًا قبل الانتقال إلى الموضوعات المتخصصة.','حسّن المستندات والتواصل ومهام العمل اليومية باستخدام الذكاء الاصطناعي.','طوّر قصة إلى فيلم أو عمل بصري عبر عملية إبداعية واضحة.','استكشف هندسة النشر الميداني: افهم مشكلة حقيقية، وابنِ حلًا بالذكاء الاصطناعي، واختبره في سياقه العملي.'],
      reasonChild:'تبدأ هذه الفئة العمرية بمسار ملائم وتحت إشراف. تراعي الخيارات الأعمار المحددة لكل دورة.',
      reasonManual:'اخترت هذه الدورة. راجع المتطلبات السابقة؛ وستُؤكَّد الصيغة والدعم قبل التسجيل.',
      reasonOrganization:'يساعد حجم المجموعة وهدفها المشترك في تحديد صيغة مناسبة للفريق.',
      canChange:'هذا اقتراح. يمكنك اختيار دورة أخرى مناسبة أدناه.', preview:'جرّب الدرس النموذجي أولًا',
      contactTitle:'اجمع تفضيلات تعلمك في مكان واحد.', contactBody:'استخدم بيانات تجريبية لإكمال العرض. لا ترسل هذه الصفحة طلبًا فعليًا ولا تحجز مقعدًا.',
      learningSummary:'اختياراتك في التعلم', teamError:'اختر العدد التقريبي للمتعلمين.', goalError:'صِف هدف الفريق بخمسة أحرف على الأقل.',
      goalTypeError:'اختر أولوية للتعلم.', ageError:'اختر فئة عمرية تناسب هذا المسار.',
      minorRouteError:'للمتعلم دون 18 عامًا، اختر مسار أحد الوالدين أو الوصي القانوني.', courseError:'اختر دورة متاحة لهذا المسار التعليمي.',
      summaryNote:'يبقى اختيارك محفوظًا أثناء التنقل بين هذه الخطوات.', contactReview:'بيانات التواصل التجريبية',
      teamRoute:'تعلم الفريق', demoOnly:'عرض محلي فقط. لا دفع ولا طلب تسجيل فعلي.'
    }
  };

  const V8_COPY={
    en:{pendingTitle:'Your starting point takes shape here.',pendingBody:'Choose a goal and an age group to see a suggested course.',preview:'Try the free task for this direction',startTask:'Start the related free task',searchCountry:'Filter countries or regions',searchTimezone:'Filter time zones',searchHint:'Type to narrow the list below. Your selected value remains available.',recordedFormats:['Recorded lessons · learn at my pace','Recorded lessons + live guidance','Help me choose']},
    zh:{pendingTitle:'从你的目标，找到起点。',pendingBody:'选择学习目标与年龄段后，再为你推荐课程。',preview:'体验这个方向的免费任务',startTask:'开始对应方向的免费任务',searchCountry:'筛选国家或地区',searchTimezone:'筛选时区',searchHint:'输入文字筛选下方选项；已选内容会保留。',recordedFormats:['录播为主 · 自主学习','录播 + 直播与人工辅导','希望获得建议']},
    fr:{pendingTitle:'Votre point de départ se dessine ici.',pendingBody:'Choisissez un objectif et une tranche d’âge pour découvrir un cours adapté.',preview:'Essayer la tâche gratuite de ce domaine',startTask:'Commencer la tâche gratuite associée',searchCountry:'Filtrer les pays ou régions',searchTimezone:'Filtrer les fuseaux horaires',searchHint:'Saisissez du texte pour filtrer la liste. La valeur sélectionnée reste disponible.',recordedFormats:['Cours enregistrés · à mon rythme','Cours enregistrés + accompagnement en direct','Aidez-moi à choisir']},
    ru:{pendingTitle:'Здесь начинается ваш путь.',pendingBody:'Выберите цель и возрастную группу, чтобы увидеть рекомендуемый курс.',preview:'Попробовать бесплатное задание направления',startTask:'Начать связанное бесплатное задание',searchCountry:'Фильтр стран и регионов',searchTimezone:'Фильтр часовых поясов',searchHint:'Введите текст для фильтрации списка. Выбранное значение останется доступным.',recordedFormats:['Записи уроков · в своём темпе','Записи + занятия с наставником онлайн','Помогите выбрать']},
    es:{pendingTitle:'Aquí comienza tu recorrido.',pendingBody:'Elige un objetivo y un grupo de edad para ver un curso recomendado.',preview:'Probar la tarea gratuita de esta área',startTask:'Comenzar la tarea gratuita relacionada',searchCountry:'Filtrar países o regiones',searchTimezone:'Filtrar zonas horarias',searchHint:'Escribe para filtrar la lista. La opción seleccionada seguirá disponible.',recordedFormats:['Clases grabadas · a mi ritmo','Clases grabadas + orientación en directo','Ayúdame a elegir']},
    ar:{pendingTitle:'من هنا تتضح نقطة البداية.',pendingBody:'اختر هدفًا وفئة عمرية لعرض دورة مقترحة.',preview:'جرّب المهمة المجانية لهذا المسار',startTask:'ابدأ المهمة المجانية ذات الصلة',searchCountry:'تصفية البلدان أو المناطق',searchTimezone:'تصفية المناطق الزمنية',searchHint:'اكتب لتصفية القائمة أدناه. يبقى الخيار المحدد متاحًا.',recordedFormats:['دروس مسجلة · وفق وتيرتي','دروس مسجلة مع إرشاد مباشر','أحتاج إلى مساعدة في الاختيار']}
  };
  for(const language of Object.keys(COPY))Object.assign(COPY[language],V8_COPY[language]);
  const PREVIEW_COPY = {
    zh:{exact:'本课免费任务',related:'同方向的免费练习',general:'这门课暂未提供专属免费任务。可以先看课程大纲，也可以选做下面的通用入门练习。',family:'这门课暂未提供适龄的主题任务。可以先看课程大纲。监护人也可以带孩子另做下面的家庭安全练习。',teen:'这门课暂未提供面向青少年的免费任务。请与监护人一起查看课程大纲中的学习目标和练习内容。',syllabus:'查看课程大纲',generalTask:'选做通用入门练习',familyTask:'监护人带领的安全练习',sample:'免费体验',outcome:'练习成果'},
    en:{exact:'Free task from this course',related:'Related free practice',general:'This course has no dedicated free task yet. Explore the syllabus or try the optional general introduction below.',family:'There is no age-appropriate sample on this topic yet. Start with the syllabus. A guardian can also lead the separate family safety activity below.',teen:'There is no free task for teenagers in this course yet. Review its learning goals and activities with a guardian.',syllabus:'View the course syllabus',generalTask:'Optional general introduction',familyTask:'Guardian-led safety practice',sample:'Free practice',outcome:'Practice outcome'},
    fr:{exact:'Exercice gratuit de ce cours',related:'Exercice gratuit sur un sujet voisin',general:'Ce cours ne propose pas encore d’exercice gratuit spécifique. Consultez le programme ou essayez l’initiation générale facultative ci-dessous.',family:'Aucun exercice sur ce thème n’est encore adapté à cet âge. Consultez le programme. Un adulte responsable peut aussi guider l’activité de sécurité en famille ci-dessous.',teen:'Ce cours ne propose pas encore d’exercice gratuit pour les adolescents. Avec un adulte responsable, consultez les objectifs et les activités du programme.',syllabus:'Consulter le programme du cours',generalTask:'Initiation générale facultative',familyTask:'Activité de sécurité guidée par un adulte',sample:'Exercice gratuit',outcome:'Résultat de l’exercice'},
    ru:{exact:'Бесплатное задание этого курса',related:'Бесплатная практика по близкой теме',general:'Для курса пока нет отдельного бесплатного задания. Посмотрите программу или попробуйте необязательное вводное упражнение ниже.',family:'Для этого возраста пока нет задания по теме курса. Посмотрите программу. Также можно выполнить отдельное семейное упражнение по безопасности под руководством взрослого.',teen:'Для подростков в этом курсе пока нет бесплатного задания. Вместе с родителем или опекуном изучите цели и упражнения в программе курса.',syllabus:'Посмотреть программу курса',generalTask:'Необязательное вводное упражнение',familyTask:'Практика безопасности со взрослым',sample:'Бесплатная практика',outcome:'Результат упражнения'},
    es:{exact:'Tarea gratuita de este curso',related:'Práctica gratuita de un tema afín',general:'Este curso aún no tiene una tarea gratuita propia. Consulta el programa o prueba la introducción general opcional que aparece abajo.',family:'Aún no hay una tarea de este tema adecuada para esta edad. Consulta el programa. Un adulto responsable también puede guiar la actividad de seguridad familiar que aparece abajo.',teen:'Este curso aún no tiene una tarea gratuita para adolescentes. Revisa los objetivos y las actividades del programa con un adulto responsable.',syllabus:'Ver el programa del curso',generalTask:'Introducción general opcional',familyTask:'Práctica de seguridad guiada por un adulto',sample:'Práctica gratuita',outcome:'Resultado de la práctica'},
    ar:{exact:'المهمة المجانية لهذا المقرر',related:'تدريب مجاني في موضوع ذي صلة',general:'لا توجد حاليًا مهمة مجانية مخصصة لهذا المقرر. اطّلع على المنهج أو جرّب التدريب التمهيدي العام الاختياري أدناه.',family:'لا تتوفر حاليًا مهمة في هذا الموضوع تناسب هذه الفئة العمرية. ابدأ بالمنهج. ويمكن لوليّ الأمر أيضًا الإشراف على نشاط السلامة الأسري المنفصل أدناه.',teen:'لا توجد حاليًا مهمة مجانية للمراهقين في هذا المقرر. راجع أهداف المقرر وأنشطته مع وليّ الأمر.',syllabus:'عرض منهج المقرر',generalTask:'تدريب تمهيدي عام اختياري',familyTask:'تدريب على السلامة بإشراف وليّ الأمر',sample:'التدريب المجاني',outcome:'حصيلة التدريب'}
  };
  function previewFor(id,courses,age){
    const course=(courses||root.TAI_CURRICULUM?.courses)?.find(item=>item.id===id);
    if(id==='c21')return {kind:'exact',task:'c21'};
    if(id==='c22'||age==='6-9'||age==='10-12')return {kind:'family',task:'c21'};
    if(age==='13-17')return {kind:'teen'};
    if(['c01','c13','c17'].includes(id))return {kind:'exact',task:id};
    if(course?.directionId==='film'||id==='c05')return {kind:'related',task:'c13'};
    if(course?.directionId==='fde')return {kind:'related',task:'c17'};
    if(course?.directionId==='foundation'||id==='c04')return {kind:'related',task:'c01'};
    return {kind:'general',task:'c01'};
  }
  function previewTask(id,courses,age){
    if(!age&&!courses&&!root.TAI_CURRICULUM){
      if(['c06','c14','c15','c16'].includes(id))return 'c13';
      if(['c18','c19','c20'].includes(id))return 'c17';
    }
    return previewFor(id,courses,age).task||null;
  }
  function filterChoices(choices,query,selected){
    const term=String(query||'').trim().toLocaleLowerCase();
    return choices.filter(([value,label])=>value===selected||!term||(value+' '+label).toLocaleLowerCase().includes(term));
  }
  const string = value => typeof value === 'string' ? value : '';
  function allowedCourses(data, courses) {
    const list=Array.isArray(courses)?courses:Array.from({length:24},(_,i)=>({id:'c'+String(i+1).padStart(2,'0')}));
    const minorDefaults={
      '6-9':['c01','c02','c03','c05','c21'],
      '10-12':['c01','c02','c03','c05','c22'],
      '13-17':['c01','c02','c03','c04','c05','c06','c07','c09','c11','c13','c14','c15','c16','c23']
    };
    return list.filter(course=>{
      if(!validCourse(course.id))return false;
      if(data.role==='organization'||!data.age)return true;
      if(!AGES.includes(data.age))return false;
      if(isMinor(data.age))return Array.isArray(course.ages)?course.ages.includes(data.age):minorDefaults[data.age].includes(course.id);
      if(course.path==='fde'||course.path==='film')return !Array.isArray(course.ages)||course.ages.some(age=>AGES.slice(3).includes(age));
      return !Array.isArray(course.ages)||course.ages.includes(data.age);
    }).map(course=>course.id);
  }
  function recommend(data,courses) {
    const index=Math.max(0,GOALS.indexOf(data.goalType));
    const child=data.role!=='organization'&&['6-9','10-12'].includes(data.age);
    const childChoices=data.age==='6-9'?['c21','c21','c22','c21']:['c21','c03','c22','c01'];
    const preferred=(child?childChoices:['c01','c04','c13','c17'])[index];
    const allowed=allowedCourses(data,courses);
    if(allowed.includes(preferred))return preferred;
    const fallback=child?'c01':['c01','c04','c05','c09'][index];
    return allowed.includes(fallback)?fallback:allowed[0]||'';
  }
  function validate(step, data, courses) {
    const errors = {};
    if (step === 1) {
      if (!ROLES.includes(data.role)) errors.role='requiredError';
      if (!GOALS.includes(data.goalType)) errors.goalType='goalTypeError';
      if (data.role === 'organization') {
        if (!TEAM_SIZES.includes(data.teamSize)) errors.teamSize='teamError';
        if (string(data.goal).trim().length < 5) errors.goal='goalError';
      } else {
        if (!AGES.includes(data.age) || (data.role==='guardian'&&!isMinor(data.age))) errors.age='ageError';
        if (isMinor(data.age)&&data.role!=='guardian') errors.role='minorRouteError';
      }
    }
    if (step === 2) {
      if (!allowedCourses(data,courses).includes(data.course)) errors.course='courseError';
      if (!core.LANGUAGES.includes(data.language)) errors.language='requiredError';
      if (!FORMATS.includes(data.format)) errors.format='requiredError';
    }
    return errors;
  }
  function timezoneLabel(zone, locale, now=new Date()) {
    try {
      const getName = style => new Intl.DateTimeFormat(locale,{timeZone:zone,timeZoneName:style}).formatToParts(now).find(p=>p.type==='timeZoneName')?.value;
      const name=getName('longGeneric') || zone;
      const offset=getName('shortOffset') || 'UTC';
      return name===offset ? name+' ('+zone+')' : name+' · '+offset+' ('+zone+')';
    } catch { return zone; }
  }

  function create(ctx) {
    const escape=ctx.escape || core.escapeHtml;
    const language=()=>core.LANGUAGES.includes(ctx.lang())?ctx.lang():'en';
    const offers=()=>root.TAI_OFFERS || (typeof require==='function'?require('./offers.js'):null);
    const copy=key=>COPY[language()][key] ?? offers()?.labels[language()]?.[key] ?? ctx.ui(key);
    const text=key=>escape(copy(key));
    const icon=name=>ctx.icon?ctx.icon(name):'';
    const state={step:1,errors:{},complete:false,manual:false,data:null};
    const access=()=>offers().publicAccess[language()];
    const newData=()=>({role:'self',age:'',goalType:'',goal:'',teamSize:'',support:false,course:'',plan:'',language:language(),format:'unsure'});
    state.data=newData();
    const changed=focus=>{if(ctx.changed)ctx.changed(focus);};
    const nameOfCourse=id=>ctx.courses().find(course=>course.id===id)?.title||ctx.ui('notProvided');
    function syncCourse() {
      if(!(state.manual&&allowedCourses(state.data,ctx.courses()).includes(state.data.course))){
        state.manual=false;
        state.data.course=Object.keys(validate(1,state.data,ctx.courses())).length?'':recommend(state.data,ctx.courses());
      }
      if(!offers()?.quote(state.data.plan,state.data.course))state.data.plan='';
    }
    function selectedOffer(){return offers()?.quote(state.data.plan,state.data.course)||null;}
    function offerText(){const q=selectedOffer();return q?nameOfCourse(q.courseId)+' · '+copy(q.kind==='mentor'?'mentorOffer':'recordedOffer')+' · '+q.amount+' USD':'';}
    function offerPanel(){const q=selectedOffer();return q?`<section class="depth-selected-offer review-block" data-selected-plan="${q.kind}"><h3>${text('selectedOffer')}</h3><p>${escape(offerText())}</p><p>${text(q.kind==='mentor'?'pilotIncludes':'recordedScope')}</p><p class="help">${text('quoteNotice')}</p></section>`:'';}
    const errorAttributes=key=>state.errors[key]?` aria-invalid="true" aria-describedby="v2-error-${key}"`:'';
    const errorMessage=key=>state.errors[key]?`<p class="error-message" id="v2-error-${key}">${text(state.errors[key])}</p>`:'';
    function options(values, labels, selected, blank=false) {
      return (blank?`<option value="">${text('choose')}</option>`:'')+values.map((value,index)=>`<option value="${escape(value)}"${value===selected?' selected':''}>${escape(labels[index])}</option>`).join('');
    }
    function select(key, values, labels, blank=false) {
      return `<select id="v2-${key}" data-v2-field="${key}" required${errorAttributes(key)}>${options(values,labels,state.data[key],blank)}</select>`;
    }
    function field(key, label, control, full=false, help='', required=true) {
      return `<div class="field${full?' full':''}${state.errors[key]?' error':''}"><label for="v2-${key}">${text(label)} ${required?'<span aria-hidden="true">*</span>':`<small>(${text('optional')})</small>`}</label>${control}${help?`<p class="help">${text(help)}</p>`:''}${errorMessage(key)}</div>`;
    }
    function supportOption() {
      return `<div class="check-field"><input type="checkbox" id="v2-support" data-v2-field="support"${state.data.support?' checked':''}><label for="v2-support">${text('support')}<span class="help">${text('supportHint')}</span></label></div>`;
    }
    function roles() {
      const selected=state.data.role;
      return `<fieldset class="route-options" id="v2-role"${errorAttributes('role')}><legend>${text('role')}</legend>${ROLES.map((role,index)=>`<label class="radio-option${selected===role?' selected':''}" for="v2-role-${role}"><input type="radio" id="v2-role-${role}" name="v2-role" data-v2-field="role" value="${role}"${selected===role?' checked':''} required${errorAttributes('role')}><span><strong>${escape(ctx.ui('roles')[index])}</strong><small>${escape(copy('roleHints')[index])}</small></span></label>`).join('')}</fieldset>${errorMessage('role')}`;
    }
    function goalStep() {
      const data=state.data; const team=data.role==='organization';
      const ageValues=data.role==='guardian'?AGES.slice(0,3):AGES;
      const ageLabels=ageValues.map(age=>AGE_LABELS[AGES.indexOf(age)]);
      return `<h2 id="v2-step-title" tabindex="-1">${text('goalTitle')}</h2><p class="intro">${escape(access().goal)}</p>${roles()}<div class="form-grid">${field('goalType','priority',select('goalType',GOALS,copy('goalLabels'),true),true)}${team?field('teamSize','teamSize',select('teamSize',TEAM_SIZES,TEAM_SIZES,true),true):field('age','age',select('age',ageValues,ageLabels,true),true,'ageHint')}${field('goal',team?'teamGoal':'personalGoal',`<textarea id="v2-goal" data-v2-field="goal" maxlength="1000" placeholder="${text('goalPlaceholder')}"${team?' required':''}${errorAttributes('goal')}>${escape(data.goal)}</textarea>`,true,team?'teamHint':'',team)}</div>${supportOption()}`;
    }
    function reason() {
      const data=state.data;
      const learnerCourse=ctx.courses().find(course=>course.id===data.course);
      const basic=state.manual?copy('reasonManual'):isMinor(data.age)?learnerCourse?.outcome:copy('reasonGoals')[Math.max(0,GOALS.indexOf(data.goalType))];
      const extra=data.role==='organization'?copy('reasonOrganization'):isMinor(data.age)?copy('reasonChild'):'';
      return [basic,extra].filter(Boolean).map(escape).join('<br><br>');
    }
    function sampleRecommendation() {
      const {course,age}=state.data;
      const {kind,task}=previewFor(course,ctx.courses(),age);
      const words=PREVIEW_COPY[language()];
      const sample=root.TAI_CURRICULUM.locales[language()].firstSampleTasks[task];
      const alternative=['family','general','teen'].includes(kind);
      const links=[];
      if(alternative)links.push({title:words.syllabus,href:'#/courses/'+course});
      if(sample){
        const label=kind==='family'?words.familyTask:kind==='general'?words.generalTask:words[kind];
        links.push({title:label+' · '+sample.title,href:'#/task/'+task});
      }
      return {kind,note:alternative?words[kind]:'',links,outcome:sample?.outcome};
    }
    function samplePreview(primaryClass) {
      const preview=sampleRecommendation();
      const links=preview.links.map((link,index)=>`<a class="${index?'text-link':primaryClass}" href="${escape(link.href)}">${escape(link.title)}${icon('arrow')}</a>`).join(' ');
      return `<div data-preview-kind="${preview.kind}">${preview.note?`<p>${escape(preview.note)}</p>`:''}${links}${preview.outcome?`<p class="help">${escape(PREVIEW_COPY[language()].outcome)} · ${escape(preview.outcome)}</p>`:''}</div>`;
    }
    function learningStep() {
      const data=state.data;
      const allowed=allowedCourses(data,ctx.courses());
      const choices=ctx.courses().filter(course=>allowed.includes(course.id));
      return `<h2 id="v2-step-title" tabindex="-1">${text('learningTitle')}</h2><p class="intro">${text('canChange')}</p><section class="recommendation"><p class="eyebrow">${text('recommended')}</p><h3>${escape(nameOfCourse(data.course))}</h3><p>${reason()}</p>${samplePreview('text-link')}</section><div class="form-grid">${field('course','courseChoice',select('course',choices.map(course=>course.id),choices.map(course=>course.title)),true)}${field('language','preferredLanguage',select('language',core.LANGUAGES,core.LANGUAGES.map(lang=>NAMES[lang])),true,'languageNote')}${field('format','format',select('format',FORMATS,copy('recordedFormats')),true)}</div>`;
    }
    function learningSummary() {
      const data=state.data;
      const rows=[['role',ctx.ui('roles')[ROLES.indexOf(data.role)]],['priority',GOALS.includes(data.goalType)?copy('goalLabels')[GOALS.indexOf(data.goalType)]:ctx.ui('notProvided')]];
      if(data.role==='organization')rows.push(['teamSize',data.teamSize]);
      else rows.push(['age',AGE_LABELS[AGES.indexOf(data.age)]||ctx.ui('notProvided')]);
      rows.push(['courseChoice',nameOfCourse(data.course)],['preferredLanguage',NAMES[data.language]],['format',copy('recordedFormats')[FORMATS.indexOf(data.format)]],['goal',data.goal||ctx.ui('notProvided')],['support',ctx.ui(data.support?'yes':'no')]);
      if(selectedOffer())rows.push(['selectedOffer',offerText()]);
      return `<div class="review-block"><div class="review-block-head"><h3>${text('learningSummary')}</h3>${!state.complete?`<button type="button" data-v2-action="edit" data-v2-step="1">${text('edit')}</button>`:''}</div><dl>${rows.map(([key,value])=>`<dt>${text(key)}</dt><dd>${escape(value)}</dd>`).join('')}</dl></div>`;
    }
    function selectedSummary() {
      const data=state.data;
      if(!data.course)return `<section class="selected-pathway pathway-pending" data-pathway-state="pending"><p>${text('pendingTitle')}</p><p class="help">${text('pendingBody')}</p></section>`;
      return `<details class="selected-pathway review-block" data-pathway-state="selected"><summary>${text('selectedTitle')}<strong>${escape(nameOfCourse(data.course))}</strong></summary><p>${escape(data.role==='organization'?copy('teamRoute'):ctx.ui('roles')[ROLES.indexOf(data.role)]||ctx.ui('roles')[0])}</p><p class="help">${text('summaryNote')}</p></details>${offerPanel()}`;
    }
    function completed() {
      return `<section class="success"><div class="success-icon">${icon('check')}</div><h2 id="v2-step-title" tabindex="-1">${escape(access().summary)}</h2><p>${escape(access().success)}</p><div class="application-complete-actions">${samplePreview('btn')}<button type="button" class="btn secondary" data-v2-action="download">${icon('download')}${text('download')}</button><button type="button" class="text-link" data-v2-action="restart">${text('restart')}</button></div></section>${learningSummary()}`;
    }
    function html() {
      const alert=Object.keys(state.errors).length?`<div class="form-alert" role="alert">${text('requiredError')}</div>`:'';
      const steps=copy('steps').slice(0,2).map((label,index)=>`<li class="${state.step===index+1?'active':state.step>index+1?'done':''}"${state.step===index+1?' aria-current="step"':''}><span class="step-number">${index+1}</span>${escape(label)}</li>`).join('');
      return `<main id="main" tabindex="-1"><section class="wrap apply-layout"><aside class="apply-intro"><p class="eyebrow">${text('prototype')}</p><h1>${escape(access().pathway)}</h1><p>${escape(access().pathwayResult)}</p>${selectedSummary()}<div class="notice">${icon('info')}<p>${text('demoOnly')}</p></div></aside><div class="form-shell">${state.complete?completed():`<ol class="steps" aria-label="${text('navApply')}">${steps}</ol><form id="v2-application" novalidate>${alert}${state.step===1?goalStep():learningStep()}<div class="form-actions">${state.step===1?`<button type="button" class="btn secondary" data-v2-action="example">${escape(access().example)}</button>`: ''}${state.step>1?`<button type="button" class="btn secondary" data-v2-action="previous">${icon('back')}${text('back')}</button>`:''}<button type="submit" class="btn">${state.step===2?escape(access().finish):text('next')}${icon('arrow')}</button></div></form>`}</div></section></main>`;
    }
    function focusFor(key) {return key==='role'?'v2-role-'+(ROLES.includes(state.data.role)?state.data.role:'self'):'v2-'+key;}
    function reset() {state.data=newData();state.step=1;state.errors={};state.complete=false;state.manual=false;}
    function setCourse(id,plan='') {
      if (!validCourse(id)) return;
      state.data.course=id;
      state.data.plan=offers()?.quote(plan,id)?plan:'';
      if(state.data.plan)state.data.format=plan==='mentor'?'group':'self';
      state.manual=true;
      syncCourse();
      if(state.complete){state.complete=false;state.step=1;}
      delete state.errors.course;
    }
    function summaryText() {
      const data=state.data;
      const pairs=[['role',ctx.ui('roles')[ROLES.indexOf(data.role)]],['priority',copy('goalLabels')[GOALS.indexOf(data.goalType)]]];
      if(data.role==='organization')pairs.push(['teamSize',data.teamSize]);
      else pairs.push(['age',AGE_LABELS[AGES.indexOf(data.age)]]);
      pairs.push(['goal',data.goal||ctx.ui('notProvided')],['courseChoice',nameOfCourse(data.course)],['preferredLanguage',NAMES[data.language]],['format',copy('recordedFormats')[FORMATS.indexOf(data.format)]],['support',ctx.ui(data.support?'yes':'no')]);
      const q=selectedOffer();if(q)pairs.push(['selectedOffer',offerText()]);
      const preview=sampleRecommendation();
      const address=link=>{
        const here=root.location;
        if(!here?.href&&!here?.origin)return link.href;
        const url=new URL(here.href||here.pathname||'/',here.origin);
        url.search='';
        url.searchParams.set('lang',language());
        url.hash=link.href;
        return url.href;
      };
      const practice=[PREVIEW_COPY[language()].sample,preview.note,...preview.links.map(link=>link.title+' · '+address(link)),preview.outcome].filter(Boolean);
      return ['TAI Open Academy',access().summary,access().success,'',...pairs.map(([key,value])=>copy(key)+': '+value),...(q?['',copy(q.kind==='mentor'?'pilotIncludes':'recordedScope'),copy('quoteNotice')]:[]),'',...practice,'',copy('demoOnly')].join('\n');
    }
    function download() {
      const summary=summaryText();
      const url=root.URL.createObjectURL(new root.Blob(['\ufeff'+summary],{type:'text/plain;charset=utf-8'}));
      const anchor=root.document.createElement('a');anchor.href=url;anchor.download='TAI-demo-summary-'+language()+'.txt';root.document.body.append(anchor);anchor.click();anchor.remove();root.setTimeout(()=>root.URL.revokeObjectURL(url),1000);
    }
    function handle(kind,event) {
      const target=event?.target;
      if(!target)return false;
      if(kind==='click') {
        const control=target.closest?.('[data-v2-action]');
        if(!control)return false;
        const action=control.dataset.v2Action;
        if(!['example','previous','edit','restart','download'].includes(action))return false;
        event.preventDefault?.();
        if(action==='example'){
          const {course,plan,format}=state.data;
          state.data={...newData(),role:'self',age:'25-39',goalType:course==='c17'?'engineering':course==='c13'?'create':'basics',course,plan,format};
          state.errors={};syncCourse();state.step=2;changed('v2-step-title');
        }
        if(action==='previous'){state.step=Math.max(1,state.step-1);state.errors={};changed('v2-step-title');}
        if(action==='edit'){state.step=Number(control.dataset.v2Step)===2?2:1;state.errors={};changed('v2-step-title');}
        if(action==='restart'){reset();changed('v2-step-title');}
        if(action==='download'&&state.complete)download();
        return true;
      }
      if(kind==='input'||kind==='change') {
        const fieldName=target.dataset?.v2Field;
        if(fieldName==='plan'||!Object.prototype.hasOwnProperty.call(state.data,fieldName))return false;
        const boolean=fieldName==='support';
        state.data[fieldName]=boolean?target.checked===true:string(target.value);
        if(kind==='input')return true;
        delete state.errors[fieldName];
        if(fieldName==='role'){state.data.age='';syncCourse();changed(focusFor('role'));}
        else if(fieldName==='age'||fieldName==='goalType'){syncCourse();changed(focusFor(fieldName));}
        else if(fieldName==='course'){state.manual=true;syncCourse();changed('v2-course');}
        else if(fieldName==='language'||fieldName==='format'){changed(focusFor(fieldName));}
        return true;
      }
      if(kind==='submit'&&target.id==='v2-application') {
        event.preventDefault?.();
        const steps=state.step===2?[1,2]:[1];
        for(const step of steps){const errors=validate(step,state.data,ctx.courses());if(Object.keys(errors).length){state.step=step;state.errors=errors;changed(focusFor(Object.keys(errors)[0]));return true;}}
        state.errors={};
        if(state.step===1){syncCourse();state.step=2;changed('v2-step-title');}
        else{state.complete=true;changed('v2-step-title');}
        return true;
      }
      return false;
    }
    function selection(){return {course:state.data.course,plan:selectedOffer()?state.data.plan:''};}
    return {html,handle,setCourse,reset,summaryText,selection};
  }
  return {create,validate,recommend,timezoneLabel,previewTask,filterChoices};
});
