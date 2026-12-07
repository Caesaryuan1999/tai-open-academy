(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TAI_OFFERS=api;})(globalThis,function(){
 'use strict';
 const sampleIds=Object.freeze(['c01','c21','c13','c17']);
 function quote(kind,courseId){
  if(courseId!=='c13'||!['recorded','mentor'].includes(kind))return null;
  return {kind,courseId,amount:kind==='recorded'?79:399,currency:'USD',live:false};
 }
 function consultationUrl(kind,courseId){
  if(!/^c(0[1-9]|1[0-9]|2[0-4])$/.test(courseId||''))return '#/apply';
  return '#/apply?course='+courseId+(quote(kind,courseId)?'&plan='+kind:'');
 }
 const keys=['status','ai','directions','task','taskNotice','steps','checks','draft','draftHint','download','reset','next','pilotPreview','quoteNotice','quoteSaved','memberScope','memberNote','candidate','plannedHours','quoteTax','noPrice','pilotIncludes'];
 const rows={
 en:['Launch status','AI learning lab','10 candidate directions','Start the free task','A complete text exercise. Recorded lessons and instructor review are still in production.','Your task','Self-check','Your working draft','Keep this draft on this page or download it. It is not sent to a tutor; reloading clears it.','Download draft','Clear draft','Continue learning','Preview pilot package','Local quotation preview only. No payment is collected, no seat is booked and no access is activated.','Quotation preview ready','Choose a learning direction','Monthly or annual access will cover the published eligible catalogue of this direction. Mentoring and separately priced courses require explicit inclusion. Pricing and access terms will be published after validation.','Candidate · not open for enrolment','Planned hours','USD reference price; local tax, eligibility and refund terms must be shown before any live purchase.','Price to be confirmed','Includes the same film course, 2 group live sessions, 2 human reviews and 1 revision recheck.'],
 zh:['上线状态','AI 学习实验室','10 个候选方向','开始免费任务','这是一份完整的文字练习。录播课程和导师点评服务仍待制作与接入。','任务步骤','自检清单','我的练习草稿','内容只保留在当前页面，可下载带走；不会发送给导师，刷新后清空。','下载草稿','清空草稿','下一步学习','预览试点方案','仅为本地报价预览，不扣款、不占名额、不激活学习权限。','报价预览已准备','选择学习方向','方向月度或年度会员仅覆盖届时公布的本方向可订阅课程。导师服务和独立定价课程需明确列入才包含。验证成熟后公布价格及访问条款。','候选体系 · 尚未开课','规划学时','美元参考价；真实购买前需展示地区资格、税费、退款及服务条款。','价格待验证后公布','含同一影视录播课、2 场小组直播、2 次人工点评和 1 次修订复核。'],
 fr:['État du lancement','Laboratoire IA','10 parcours candidats','Commencer l’exercice gratuit','Exercice écrit complet. Les cours enregistrés et les évaluations humaines restent à produire et à intégrer.','Étapes','Auto-évaluation','Votre brouillon','Ce brouillon reste sur cette page et peut être téléchargé. Aucun envoi au mentor ; un rechargement l’efface.','Télécharger le brouillon','Effacer','Poursuivre','Voir l’offre pilote','Aperçu local uniquement : aucun paiement, aucune réservation ni activation d’accès.','Aperçu prêt','Choisir un parcours','L’abonnement mensuel ou annuel couvrira le catalogue admissible publié pour ce parcours. Le mentorat et les cours à prix distinct nécessitent une inclusion explicite. Tarifs et durées seront publiés après validation.','Parcours candidat · inscriptions fermées','Durée prévue','Prix indicatif en USD ; taxes, éligibilité et conditions de remboursement seront affichées avant tout achat réel.','Tarif à confirmer','Même cours de cinéma, 2 séances de groupe en direct, 2 évaluations humaines et 1 vérification après révision.'],
 ru:['Статус запуска','Лаборатория ИИ','10 направлений-кандидатов','Начать бесплатное задание','Полное текстовое упражнение. Видеоуроки и проверка преподавателем ещё готовятся.','Шаги','Самопроверка','Ваш черновик','Черновик остаётся на этой странице; его можно скачать. Он не отправляется наставнику и исчезнет после обновления.','Скачать черновик','Очистить','Продолжить обучение','Посмотреть пилотный пакет','Только локальный расчёт. Оплата не производится, место и доступ не предоставляются.','Предварительный расчёт готов','Выберите направление','Месячная или годовая подписка охватит опубликованный доступный каталог направления. Наставничество и отдельно оплачиваемые курсы включаются только явно. Цены и сроки доступа будут опубликованы после проверки.','Кандидат · набор не открыт','Плановая длительность','Ориентир в USD; перед покупкой будут указаны налоги, доступность по регионам и условия возврата.','Цена будет уточнена','Тот же курс кино, 2 групповые онлайн-встречи, 2 проверки преподавателя и 1 повторная проверка исправлений.'],
 es:['Estado del lanzamiento','Laboratorio de IA','10 rutas candidatas','Empezar la tarea gratuita','Ejercicio escrito completo. Las clases grabadas y la revisión docente aún están en preparación.','Pasos','Autoevaluación','Tu borrador','Se conserva en esta página y se puede descargar. No se envía a un tutor y se borra al recargar.','Descargar borrador','Borrar','Seguir aprendiendo','Ver paquete piloto','Solo vista previa local: no se cobra, no se reserva plaza ni se activa el acceso.','Vista previa preparada','Elige una ruta','La suscripción mensual o anual cubrirá el catálogo elegible publicado de esta ruta. La tutoría y los cursos de precio independiente requieren inclusión expresa. Precios y plazos se publicarán tras validarlos.','Ruta candidata · inscripción cerrada','Duración prevista','Precio orientativo en USD; impuestos, elegibilidad y reembolsos se mostrarán antes de una compra real.','Precio por confirmar','El mismo curso de cine, 2 sesiones grupales en directo, 2 revisiones humanas y 1 comprobación de la corrección.'],
 ar:['حالة الإطلاق','مختبر تعلّم الذكاء الاصطناعي','10 مسارات مرشحة','ابدأ المهمة المجانية','تمرين كتابي كامل. الدروس المسجلة ومراجعة المدرّس ما زالت قيد الإعداد والربط.','خطوات المهمة','مراجعة ذاتية','مسودتك','تبقى المسودة في هذه الصفحة ويمكن تنزيلها. لا تُرسل إلى المدرّس وتُحذف عند إعادة التحميل.','تنزيل المسودة','مسح المسودة','تابع التعلّم','عرض الحزمة التجريبية','معاينة محلية فقط؛ لا دفع ولا حجز مقعد ولا تفعيل صلاحيات.','المعاينة جاهزة','اختر مسار التعلّم','يغطي الاشتراك الشهري أو السنوي مقررات المسار المؤهلة والمنشورة. الإرشاد والمقررات ذات التسعير المستقل لا تُضم إلا بنص صريح. تُنشر الأسعار ومدد الوصول بعد التحقق.','مسار مرشح · التسجيل غير مفتوح','المدة المخططة','سعر استرشادي بالدولار؛ تُعرض الضرائب والأهلية وشروط الاسترداد قبل أي شراء فعلي.','يُحدد السعر بعد التحقق','مقرر صناعة الأفلام نفسه، وجلستان جماعيتان مباشرتان، ومراجعتان بشريتان، وفحص واحد بعد التعديل.']
 };
 const labels=Object.fromEntries(Object.entries(rows).map(([lang,values])=>[lang,Object.fromEntries(keys.map((key,i)=>[key,values[i]]))]));
 const detailKeys=['selectedOffer','recordedOffer','mentorOffer','scopeTitle','scopeNotice','scopeRules','pilotScopeTitle','pilotScopeNotice','recordedScope','consultation','scopeEmpty'];
 const detailRows={
  en:['Selected pilot outline','Recorded course','Recorded course + mentor support','Course frameworks in this direction','Membership is not on sale. These planned courses are not a confirmed membership catalogue.','Membership covers only explicitly listed courses during the paid period. Independently purchased courses keep their own access terms; mentor services require explicit inclusion.','The course behind both prices','Both pilot offers cover this one course, not the other filmmaking courses. Neither offer is on sale.','Recorded lessons, project materials and self-check. No individual human reviews.','Keep this plan in my consultation','No course framework is listed for this direction.'],
  zh:['已选试点方案','录播课程','录播课程＋导师辅导','本方向的课程框架','会员尚未开售。以下是已规划课程，不代表已确定的会员收录清单。','会员仅覆盖已付费周期内明确列出的课程。独立单购课程保留自身访问期限；导师服务须明确列入才包含。','两档价格对应的同一课程','79 和 399 美元方案均对应这一门课程，不包含其他影视课程。两档均尚未开售。','录播课程、项目材料和自检；不含逐份人工点评。','带着此方案继续咨询','该方向尚未列出具体课程框架。'],
  fr:['Offre pilote sélectionnée','Cours enregistré','Cours enregistré + mentorat','Programmes de ce parcours','L’abonnement n’est pas en vente. Ces cours prévus ne constituent pas un catalogue inclus confirmé.','L’abonnement couvre uniquement les cours explicitement listés pendant la période payée. Un achat séparé conserve sa propre durée ; le mentorat doit être expressément inclus.','Le même cours pour les deux offres','Les deux offres concernent uniquement ce cours, pas les autres cours de cinéma. Aucune offre n’est en vente.','Leçons enregistrées, supports de projet et auto-évaluation ; sans correction individuelle humaine.','Conserver cette offre dans ma demande','Aucun programme de cours n’est listé pour ce parcours.'],
  ru:['Выбранный пилотный пакет','Записанный курс','Записанный курс + наставник','Программы курсов направления','Подписка не продаётся. Эти запланированные курсы не являются утверждённым составом подписки.','Подписка включает только явно перечисленные курсы в оплаченный период. Отдельно купленные курсы сохраняют свои сроки доступа; наставничество включается только явно.','Один курс в обоих пакетах','Оба пакета относятся только к этому курсу, а не к другим курсам кино. Продажи не открыты.','Записанные уроки, материалы проекта и самопроверка; без индивидуальной проверки преподавателем.','Сохранить пакет в запросе','Программы курсов этого направления пока не перечислены.'],
  es:['Paquete piloto seleccionado','Curso grabado','Curso grabado + tutoría','Programas de esta ruta','La membresía no está a la venta. Estos cursos previstos no constituyen un catálogo de membresía confirmado.','La membresía cubre solo los cursos indicados durante el periodo pagado. Los cursos comprados por separado conservan su propio plazo; la tutoría requiere inclusión expresa.','El mismo curso en ambos paquetes','Ambos paquetes corresponden solo a este curso, no a los demás cursos de cine. Ninguno está a la venta.','Lecciones grabadas, materiales del proyecto y autoevaluación; sin revisión humana individual.','Conservar este paquete en mi consulta','Esta ruta aún no tiene programas de curso listados.'],
  ar:['الحزمة التجريبية المختارة','المقرر المسجل','المقرر المسجل مع إرشاد المدرّس','خطط مقررات هذا المسار','العضوية غير متاحة للبيع. هذه مقررات مخططة وليست قائمة مؤكدة لما تشمله العضوية.','تشمل العضوية المقررات المحددة صراحة خلال الفترة المدفوعة فقط. تحتفظ المقررات المشتراة منفردة بمدة وصولها الخاصة، ولا يُضم الإرشاد إلا بنص صريح.','المقرر نفسه في كلا العرضين','يشمل كلا العرضين هذا المقرر وحده وليس مقررات صناعة الأفلام الأخرى. لم يُفتح بيع أي منهما.','دروس مسجلة ومواد المشروع ومراجعة ذاتية؛ دون مراجعات بشرية فردية.','الاحتفاظ بهذه الحزمة في استشارتي','لا توجد خطط مقررات مدرجة لهذا المسار بعد.']
 };
 for(const [lang,values] of Object.entries(detailRows))Object.assign(labels[lang],Object.fromEntries(detailKeys.map((key,i)=>[key,values[i]])));
 const publicAccess = {
  zh: {
   status: "公开站服务",
   now: "当前可用",
   planned: "规划中的服务",
   archive: "研发历史与试点规划",
   history: "以下记录描述不同开发阶段；当前公开服务请以上方入口为准。",
   updated: "更新于",
   film: "四节免费分镜课",
   filmResult: "从戏剧意图、节拍和镜头表入手，参考样片和量规完成一份分镜。",
   tasks: "四个免费文字练习",
   tasksResult: "选择练习、编辑并下载作品。开启本机保存后可返回继续写。",
   study: "我的学习",
   studyResult: "查看本机保存的课时进度和最近的练习草稿。",
   examples: "课程问答与自检示例",
   examplesResult: "阅读公开课的预写问答、自检示例与相应原文。",
   pathway: "体验学习路径演示",
   pathwayResult: "按学习目标选择免费练习，可在本机下载推荐摘要。无需姓名或联系方式。",
   membership: "现在可免费学习四节分镜课、完成四个文字练习。79 美元录播方案与 399 美元导师方案均为规划价格，尚未开售。",
   future: "账号、跨设备同步、真实 AI 问答、报名收款及人工咨询暂未开放。",
   example: "使用示例体验",
   finish: "生成本机学习摘要",
   summary: "学习路径摘要",
   success: "已在此页面生成摘要，可下载留存。",
   goal: "选择学习方向与年龄段，或直接使用一个示例。"
  },
  en: {
   status: "Public site services",
   now: "Available now",
   planned: "Planned services",
   archive: "Development history and pilot plans",
   history: "These notes describe earlier development stages. The links above show what is available to visitors today.",
   updated: "Updated",
   film: "Four free storyboard lessons",
   filmResult: "Build a storyboard using dramatic intent, beats, a shot list, an example film and a revision rubric.",
   tasks: "Four free writing tasks",
   tasksResult: "Choose a task, edit and download your work. Enable device saving to continue later.",
   study: "My learning",
   studyResult: "Find lesson progress and recent drafts saved on this device.",
   examples: "Course Q&A and self-check examples",
   examplesResult: "Read prepared answers, self-checks and the passages they refer to.",
   pathway: "Explore the pathway demo",
   pathwayResult: "Choose a free task by goal and download your suggested path locally. No contact details needed.",
   membership: "Start with four free storyboard lessons or four free writing tasks. The US$79 recorded course and US$399 mentor plan are proposals; sales have not opened.",
   future: "Accounts, cross-device sync, live AI, enrollment, payments and human inquiries are not available yet.",
   example: "Try a sample pathway",
   finish: "Create my local summary",
   summary: "Learning pathway summary",
   success: "Your summary is ready here. Download a copy to keep it.",
   goal: "Choose a goal and age range, or start with an example."
  },
  fr: {
   status: "Services du site public",
   now: "Disponibles maintenant",
   planned: "Services prévus",
   archive: "Historique du développement et projets pilotes",
   history: "Ces notes retracent des étapes du projet. Les liens ci-dessus indiquent les services actuellement ouverts au public.",
   updated: "Mise à jour",
   film: "Quatre leçons gratuites de storyboard",
   filmResult: "Réalisez un storyboard à partir d’une intention, de temps forts et d’un découpage. Un film et une grille guident la révision.",
   tasks: "Quatre exercices écrits gratuits",
   tasksResult: "Choisissez un exercice, rédigez et téléchargez votre travail. Activez la sauvegarde sur cet appareil pour le reprendre.",
   study: "Mon apprentissage",
   studyResult: "Retrouvez les leçons et brouillons enregistrés sur cet appareil.",
   examples: "Exemples de questions et d’autoévaluation",
   examplesResult: "Lisez les réponses rédigées à l’avance, les exemples et les extraits du cours.",
   pathway: "Essayer la démo de parcours",
   pathwayResult: "Choisissez un exercice par objectif et téléchargez votre parcours. Aucune coordonnée nécessaire.",
   membership: "Quatre leçons de storyboard et quatre exercices écrits sont gratuits. Les tarifs prévus de 79 USD pour le cours vidéo et de 399 USD avec mentorat ne sont pas encore en vente.",
   future: "Les comptes, la synchronisation, l’IA en direct, les inscriptions, les paiements et les demandes à un conseiller sont en préparation.",
   example: "Essayer un exemple",
   finish: "Créer mon récapitulatif local",
   summary: "Récapitulatif du parcours",
   success: "Votre récapitulatif est prêt. Téléchargez-le pour le conserver.",
   goal: "Choisissez un objectif et une tranche d’âge ou essayez un exemple."
  },
  es: {
   status: "Servicios del sitio público",
   now: "Disponibles ahora",
   planned: "Servicios previstos",
   archive: "Historial de desarrollo y planes piloto",
   history: "Estas notas describen etapas de desarrollo. Los enlaces anteriores muestran los servicios disponibles hoy.",
   updated: "Actualizado",
   film: "Cuatro lecciones gratuitas de guion gráfico",
   filmResult: "Crea un guion gráfico con intención dramática, momentos clave y lista de planos. Revisa el resultado con un vídeo y una rúbrica.",
   tasks: "Cuatro ejercicios escritos gratuitos",
   tasksResult: "Elige un ejercicio, edita y descarga tu trabajo. Activa el guardado en este dispositivo para retomarlo.",
   study: "Mi aprendizaje",
   studyResult: "Consulta el progreso y los borradores guardados en este dispositivo.",
   examples: "Ejemplos de preguntas y autoevaluación",
   examplesResult: "Lee respuestas preparadas, ejemplos de autoevaluación y los pasajes correspondientes.",
   pathway: "Explorar la demo de itinerarios",
   pathwayResult: "Elige un ejercicio por objetivo y descarga el itinerario sugerido. No necesitas datos de contacto.",
   membership: "Hay cuatro lecciones gratuitas de guion gráfico y cuatro ejercicios escritos. El curso grabado de 79 USD y el plan con mentor de 399 USD son propuestas aún no disponibles para la compra.",
   future: "Las cuentas, la sincronización entre dispositivos, la IA en directo, las inscripciones, los pagos y las consultas personales todavía no están disponibles.",
   example: "Probar un ejemplo",
   finish: "Crear mi resumen local",
   summary: "Resumen del itinerario",
   success: "El resumen está listo. Puedes descargar una copia.",
   goal: "Elige un objetivo y un grupo de edad o prueba un ejemplo."
  },
  ru: {
   status: "Сервисы открытого сайта",
   now: "Доступно сейчас",
   planned: "В планах",
   archive: "История разработки и планы пилота",
   history: "Здесь описаны этапы разработки. Доступные посетителю сервисы перечислены выше.",
   updated: "Обновлено",
   film: "Четыре бесплатных урока раскадровки",
   filmResult: "Создайте раскадровку на основе замысла, эпизодов и монтажного плана. Сверьтесь с видео и критериями оценки.",
   tasks: "Четыре бесплатных письменных задания",
   tasksResult: "Выберите задание, напишите и скачайте работу. Включите сохранение на устройстве, чтобы вернуться к черновику.",
   study: "Моё обучение",
   studyResult: "Откройте сохранённый на этом устройстве прогресс и последние черновики.",
   examples: "Примеры вопросов и самопроверки",
   examplesResult: "Изучите подготовленные ответы, примеры самопроверки и фрагменты материалов.",
   pathway: "Попробовать подбор маршрута",
   pathwayResult: "Выберите упражнение по цели и скачайте маршрут. Контактные данные не требуются.",
   membership: "Сейчас доступны четыре бесплатных урока раскадровки и четыре письменных задания. Записанный курс за 79 USD и пакет с наставником за 399 USD только запланированы, продажи не открыты.",
   future: "Учётные записи, синхронизация, ответы ИИ в реальном времени, зачисление, оплата и обращения к сотрудникам пока недоступны.",
   example: "Попробовать пример",
   finish: "Создать сводку на устройстве",
   summary: "Сводка учебного маршрута",
   success: "Сводка готова. Скачайте её, чтобы сохранить копию.",
   goal: "Выберите цель и возрастную группу или откройте пример."
  },
  ar: {
   status: "خدمات الموقع العام",
   now: "متاح الآن",
   planned: "خدمات مخطط لها",
   archive: "سجل التطوير والخطط التجريبية",
   history: "تصف هذه الملاحظات مراحل التطوير. تعرض الروابط أعلاه الخدمات المتاحة للزوار اليوم.",
   updated: "آخر تحديث",
   film: "أربعة دروس مجانية في لوحة القصة",
   filmResult: "أنشئ لوحة قصة من الهدف الدرامي ونقاط التحول وقائمة اللقطات، وراجعها بمثال مصوّر ومعايير واضحة.",
   tasks: "أربعة تمارين كتابية مجانية",
   tasksResult: "اختر تمريناً وحرّر عملك ونزّله. فعّل الحفظ على هذا الجهاز للعودة لاحقاً.",
   study: "تعلّمي",
   studyResult: "اطّلع على تقدّم الدروس والمسودات المحفوظة على هذا الجهاز.",
   examples: "أمثلة على الأسئلة والمراجعة الذاتية",
   examplesResult: "اقرأ إجابات معدّة سلفاً وأمثلة المراجعة ومقاطع المادة المشار إليها.",
   pathway: "جرّب عرض المسار التعليمي",
   pathwayResult: "اختر تمريناً حسب هدفك ونزّل ملخص المسار على جهازك. لا حاجة إلى بيانات اتصال.",
   membership: "يمكنك الآن دراسة أربعة دروس مجانية للوحة القصة وحل أربعة تمارين كتابية. سعر المقرر المسجّل المقترح 79 دولاراً وخطة الإرشاد 399 دولاراً، ولم يبدأ البيع بعد.",
   future: "الحسابات والمزامنة بين الأجهزة والذكاء الاصطناعي المباشر والتسجيل والدفع والتواصل مع موظف غير متاحة حالياً.",
   example: "جرّب مساراً مثالياً",
   finish: "إنشاء ملخص على جهازي",
   summary: "ملخص المسار التعليمي",
   success: "ملخصك جاهز هنا. يمكنك تنزيل نسخة للاحتفاظ بها.",
   goal: "اختر هدفاً وفئة عمرية أو ابدأ بمثال."
  }
 };
 return {sampleIds,quote,consultationUrl,labels,publicAccess};
});
