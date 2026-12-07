(() => {
  'use strict';

  const route = '#/studio/c13';
  const lessonIds = ['intent', 'beats', 'shots', 'revision'];
  const editions = {
    zh: {
      title: '影视叙事与分镜', format: 'C13 · 公开文字课', intro: '把“遗失的笔记本物归原主”写成一份 10–15 秒的三镜头分镜。只需纸笔或手机，无需拍摄经验。',
      availability: '四节文字课、样例和项目包可免费使用。正式录播和导师点评尚未开放。', outline: '学习顺序', start: '从戏剧意图开始', overview: '课程首页', desk: '我的学习',
      sequence: '分镜示例', scene: '遗失的蓝色笔记本', stills: ['发现', '找到线索', '归还'], times: ['0–4 秒', '4–7 秒', '7–12 秒'],
      shotLines: ['全景。主人离开工作桌，蓝色笔记本还在桌面。椅脚擦过地面。', '特写。拾到本子的人翻开封面，内侧有一弯手绘月牙。纸张沙沙响。', '中景。拾本者看见主人布包上相同的月牙，把本子递过去。脚步声停下。'],
      method: '怎么做', example: '示例', exercise: '轮到你写', check: '完成后检查', editor: '写我的三镜头分镜', next: '下一节', previous: '上一节',
      materials: '项目包', description: '内含完整课文、镜头表示例、空白工作单和自评量规，可离线使用。', download: '下载文字项目包（TXT）', read: '展开项目包全文', rubric: '分镜自评量规',
      levels: ['待补充', '可读懂', '可据此拍摄'], worksheet: '我的工作单', blanks: ['一句话戏剧意图', '发现 / 线索 / 归还', '每镜填写起止时间、景别、动作、声音', '素材、来源与使用许可', '原稿 / 改动 / 修改依据'],
      rows: [
        ['戏剧意图', '只写了主题或情绪。', '写明人物的目标与结尾变化。', '开头和结尾各有一个可见动作，观众能从动作推断意图。', '桌上无人认领的本子，最后被主人接住。'],
        ['镜头衔接', '切镜后看不出人物为何行动。', '相邻镜头之间有一条可辨认的线索。', '线索在交接前出现，剪掉对白也看得懂。', '第二镜封面内侧的月牙，在第三镜的布包上再次出现。'],
        ['时长可执行性', '有镜头没有时长，或总时长超出范围。', '各镜头时长相加为 10–15 秒。', '试演时动作能在分配的时间内完成，停顿也已计入。', '4 + 3 + 5 = 12 秒；用手试演翻封面的三秒。'],
        ['素材来源', '画面或声音来源未知。', '逐项写明自制、已授权或待确认。', '每个待确认素材都有可自制或已获许可的替代项。', '自己绘制月牙并录纸张声，拍摄时可用自己的布包。']
      ],
      lessons: [
        ['写一句戏剧意图', '用一句话说明观众最后会明白什么。', '写下谁想做什么、遇到什么疑问，再用一个能拍到的动作作结。抽象的心情可以换成动作。', '拾本者想找到失主。一开始本子留在桌上；最后，带月牙布包的人伸手接过它。', '用“当……，某人……，最后……”写一句话。圈出开头和结尾能拍到的两个动作。', '遮住人物对白，仅看首尾画面，还能认出发生了什么变化吗？'],
        ['把场景拆成三个节拍', '写三行，每行给观众一条新信息。', '依次安排发现、线索、归还。每一行都应解释下一个动作为什么发生。', '本子被留下 → 封面内侧有月牙 → 布包上有相同的月牙，拾本者认出主人。', '写三行节拍，再遮住中间一行读一次。补上能把开头和结尾联系起来的线索。', '如果删去第二行仍完全说得通，这条线索在故事里做了什么？'],
        ['写一张有时长的镜头表', '给三个节拍分别选择景别、动作、时长和声音。', '用全景交代位置，特写让观众看清线索，中景容纳交接动作。试演一次，把停顿也计入 10–15 秒。', '把三秒留给翻开封面。纸声随翻页响起；看到月牙之后再切到布包。', '仿照下方镜头表写自己的三行。逐行念出或试演动作，再算总时长。', '每个镜头有动作、声音和时长吗？三段时间是否首尾相接？'],
        ['对照量规修改第二稿', '保留原句，改清楚一处镜头衔接，再说明修改依据。', '按四项量规找出最难看懂的一处。先抄下原句，再写改句和原因，最后查看素材来源。', '原句“把本子还给一个人”。改为“月牙布包进入画面，拾本者递出本子”。布包上的月牙回应了上一镜的线索。', '为每项选一个符合稿件的描述。把一处修改和理由写进练习的修订区，注明画面与声音的来源。', '读者能指出哪一镜变了、为什么改，以及还需要确认哪项素材吗？']
      ]
    },
    en: {
      title: 'Film narrative and storyboarding', format: 'C13 · Open text lessons', intro: 'Turn a lost notebook finding its way home into a three-shot storyboard lasting 10–15 seconds. All you need is paper or a phone. No filming experience required.',
      availability: 'The four text lessons, examples and project pack are free. The full recorded course and mentor review are not yet available.', outline: 'Lesson sequence', start: 'Start with dramatic intent', overview: 'Course overview', desk: 'My learning',
      sequence: 'Sample shot sequence', scene: 'The lost blue notebook', stills: ['Discovery', 'Clue', 'Return'], times: ['0–4 s', '4–7 s', '7–12 s'],
      shotLines: ['Wide. The owner leaves the worktable. A blue notebook stays behind. A chair scrapes the floor.', 'Insert. The finder opens the cover. Inside is a hand-drawn crescent moon. Paper rustles.', 'Medium. The finder spots the same crescent on the owner’s tote and hands over the book. The footsteps stop.'],
      method: 'Method', example: 'Worked example', exercise: 'Try it', check: 'Check your work', editor: 'Write my three-shot storyboard', next: 'Next lesson', previous: 'Previous lesson',
      materials: 'Project pack', description: 'Take the lessons, worked shot list, blank worksheet and self-assessment rubric offline.', download: 'Download the text pack (TXT)', read: 'Read the full pack here', rubric: 'Storyboard self-assessment',
      levels: ['Needs detail', 'Clear on the page', 'Ready to shoot'], worksheet: 'My worksheet', blanks: ['Dramatic intent in one sentence', 'Discovery / clue / return', 'For each shot: start, end, framing, action and sound', 'Asset, source and permission', 'Original line / revision / reason'],
      rows: [
        ['Dramatic intent', 'Only a theme or feeling is named.', 'The character’s goal and the change at the end are clear.', 'A visible action opens and closes the scene so viewers can infer the intent.', 'The abandoned book ends up in its owner’s hands.'],
        ['Continuity', 'After a cut, the next action has no clear cause.', 'One recognizable clue connects adjacent shots.', 'The clue appears before the handover and works without dialogue.', 'The crescent inside the cover returns on the tote in shot three.'],
        ['Timing', 'A duration is missing or the total is outside the range.', 'The durations add up to 10–15 seconds.', 'A timed rehearsal fits each action and its pauses into the shot.', '4 + 3 + 5 = 12 seconds. Rehearse opening the cover in three.'],
        ['Asset sources', 'An image or sound has no known source.', 'Each asset is marked original, licensed or awaiting permission.', 'An original or licensed alternative is ready for each unresolved asset.', 'Draw the crescent, record paper sounds and use your own tote.']
      ],
      lessons: [
        ['Write the dramatic intent', 'State what the viewer should understand by the end.', 'Name who wants what and which question they must resolve. End with an action the camera can see. Replace an abstract feeling with a gesture.', 'The finder wants to locate the owner. At first the notebook lies on the table. At the end someone carrying a crescent-marked tote reaches for it.', 'Write one sentence beginning “When …, someone …, and finally …”. Underline two actions you could film, one at each end.', 'Hide the dialogue. Do the first and last images still show what changed?'],
        ['Break the scene into three beats', 'Give the viewer one new piece of information per line.', 'Order the beats as discovery, clue and return. Each beat should explain why the next action happens.', 'A notebook is left behind → a crescent is drawn inside the cover → a matching tote reveals the owner.', 'Write the three beats, then cover the middle one. Give the story a clue that connects the opening to the ending.', 'If nothing changes when the middle line disappears, what work is the clue doing?'],
        ['Time the shot list', 'Give each beat a framing, action, duration and sound.', 'Use a wide view for location, an insert for the clue and a medium shot for the exchange. Rehearse with pauses and keep the sequence within 10–15 seconds.', 'Allow three seconds to open the cover. Let the paper sound begin with the movement; cut to the tote after we see the crescent.', 'Use the shot list below as a model. Write three lines, time the actions aloud or by hand, then add the durations.', 'Does each shot have an action, sound and duration? Is there a gap between time ranges?'],
        ['Revise with the rubric', 'Keep the original line and explain a change to one cut.', 'Use the four criteria to find the least clear moment. Copy its original wording, revise it, explain why and check the asset sources.', 'Original: “Gives the notebook to someone.” Revision: “The crescent tote comes into frame; the finder holds out the notebook.” The tote recalls the clue in the previous shot.', 'Pick one description per criterion. Record one change and its reason in the practice editor. Credit the images and sounds.', 'Can a reader point to the changed shot, explain the reason and name any source still to check?']
      ]
    },
    fr: {
      title: 'Récit filmique et storyboard', format: 'C13 · Leçons écrites en libre accès', intro: 'Racontez en trois plans de 10 à 15 secondes au total comment un carnet perdu retrouve sa propriétaire. Du papier ou un téléphone suffisent, même pour débuter.',
      availability: 'Les quatre leçons écrites, les exemples et le dossier pratique sont gratuits. Le cours vidéo complet et les retours de mentors sont en préparation.', outline: 'Parcours', start: 'Commencer par l’intention', overview: 'Présentation du cours', desk: 'Mon apprentissage',
      sequence: 'Exemple de découpage', scene: 'Le carnet bleu oublié', stills: ['Découverte', 'Indice', 'Restitution'], times: ['0–4 s', '4–7 s', '7–12 s'],
      shotLines: ['Plan large. La propriétaire quitte la table de travail. Un carnet bleu reste sur la table. Une chaise racle le sol.', 'Insert. La personne qui trouve le carnet ouvre la couverture. Un croissant de lune y est dessiné à la main. Le papier bruisse.', 'Plan moyen. La même lune figure sur le sac de la propriétaire. On lui tend le carnet. Les bruits de pas cessent.'],
      method: 'Méthode', example: 'Exemple commenté', exercise: 'À vous', check: 'Point de contrôle', editor: 'Écrire mon découpage en trois plans', next: 'Leçon suivante', previous: 'Leçon précédente',
      materials: 'Dossier pratique', description: 'Emportez les leçons, le découpage commenté, la fiche à remplir et la grille d’autoévaluation.', download: 'Télécharger le dossier (TXT)', read: 'Lire le dossier en entier', rubric: 'Grille d’autoévaluation du storyboard',
      levels: ['À préciser', 'Lisible', 'Prêt à tourner'], worksheet: 'Ma fiche', blanks: ['Intention dramatique en une phrase', 'Découverte / indice / restitution', 'Pour chaque plan : début, fin, cadrage, action et son', 'Élément, source et autorisation', 'Version initiale / révision / motif'],
      rows: [
        ['Intention dramatique', 'Seuls un thème ou une émotion sont indiqués.', 'Le but du personnage et le changement final sont clairs.', 'Un geste visible ouvre et clôt la scène ; le public peut en déduire l’intention.', 'Le carnet oublié finit entre les mains de sa propriétaire.'],
        ['Raccords', 'Après une coupe, la cause du geste suivant manque.', 'Un indice reconnaissable relie deux plans successifs.', 'L’indice précède la restitution et reste lisible sans dialogue.', 'La lune de la couverture réapparaît sur le sac au troisième plan.'],
        ['Faisabilité du minutage', 'Une durée manque ou le total est hors limites.', 'Les plans totalisent 10 à 15 secondes.', 'Une répétition chronométrée laisse assez de temps pour les gestes et les pauses.', '4 + 3 + 5 = 12 secondes. Essayez d’ouvrir la couverture en trois secondes.'],
        ['Sources des éléments', 'L’origine d’une image ou d’un son est inconnue.', 'Chaque élément est personnel, autorisé ou en attente d’autorisation.', 'Une solution personnelle ou autorisée existe pour chaque élément en attente.', 'Dessinez la lune, enregistrez le papier et utilisez votre propre sac.']
      ],
      lessons: [
        ['Énoncer l’intention dramatique', 'Dites en une phrase ce que le public doit comprendre à la fin.', 'Qui veut quoi et quelle question faut-il résoudre ? Finissez par un geste visible. Remplacez une émotion abstraite par une action filmable.', 'La personne qui trouve le carnet cherche sa propriétaire. Au début, le carnet est sur la table. À la fin, une main se tend près d’un sac marqué d’une lune.', 'Écrivez « Quand…, quelqu’un…, et finalement… ». Soulignez deux gestes filmables, un au début et un à la fin.', 'Sans dialogue, le premier et le dernier plans montrent-ils le changement ?'],
        ['Découper la scène en trois temps', 'Apportez une information nouvelle à chaque ligne.', 'Enchaînez découverte, indice et restitution. Chaque temps explique le geste qui suit.', 'Un carnet est oublié → une lune figure dans la couverture → le sac porte la même lune et révèle la propriétaire.', 'Écrivez trois lignes puis cachez la deuxième. Ajoutez un indice qui relie le début à la fin.', 'Si retirer la deuxième ligne ne change rien, à quoi sert cet indice ?'],
        ['Minuter les trois plans', 'Attribuez à chaque temps un cadrage, un geste, une durée et un son.', 'Situez l’action en plan large, montrez l’indice en insert puis l’échange en plan moyen. Répétez avec les pauses pour tenir en 10 à 15 secondes.', 'Accordez trois secondes à l’ouverture du carnet. Le papier bruisse avec le geste ; coupez vers le sac après l’apparition de la lune.', 'Suivez le modèle ci-dessous. Écrivez trois lignes et mimez les gestes en les chronométrant. Additionnez les durées.', 'Chaque plan a-t-il un geste, un son et une durée ? Les intervalles se suivent-ils ?'],
        ['Réviser avec la grille', 'Gardez la phrase de départ et justifiez une modification de raccord.', 'Repérez avec les quatre critères le moment le moins clair. Recopiez la phrase, réécrivez-la, indiquez pourquoi puis vérifiez les sources.', 'Au lieu de « donne le carnet à quelqu’un », écrivez « Le sac à la lune entre dans le cadre ; la personne tend le carnet ». Le sac rappelle l’indice du plan précédent.', 'Choisissez une description par critère. Consignez une modification et sa raison dans l’exercice. Indiquez la provenance des images et des sons.', 'Votre lecteur peut-il retrouver le plan modifié, la raison et les sources encore à vérifier ?']
      ]
    },
    es: {
      title: 'Narrativa audiovisual y guion gráfico', format: 'C13 · Lecciones escritas abiertas', intro: 'Cuenta en tres planos de 10–15 segundos en total cómo un cuaderno perdido vuelve a su dueña. Basta con papel o un teléfono, sin experiencia previa de rodaje.',
      availability: 'Las cuatro lecciones escritas, los ejemplos y el material de trabajo son gratuitos. El curso grabado completo y la revisión con mentor aún están en preparación.', outline: 'Recorrido', start: 'Empezar por la intención', overview: 'Portada del curso', desk: 'Mi aprendizaje',
      sequence: 'Secuencia de ejemplo', scene: 'El cuaderno azul perdido', stills: ['Hallazgo', 'Pista', 'Devolución'], times: ['0–4 s', '4–7 s', '7–12 s'],
      shotLines: ['Plano general. La dueña se aleja de la mesa de trabajo. Queda un cuaderno azul. Una silla roza el suelo.', 'Plano detalle. Quien encuentra el cuaderno abre la tapa. Dentro hay una media luna dibujada a mano. Cruje el papel.', 'Plano medio. La misma luna aparece en la bolsa de la dueña. Le entregan el cuaderno y dejan de oírse pasos.'],
      method: 'Método', example: 'Ejemplo resuelto', exercise: 'Te toca', check: 'Revisa tu trabajo', editor: 'Escribir mi guion de tres planos', next: 'Lección siguiente', previous: 'Lección anterior',
      materials: 'Material de trabajo', description: 'Lleva contigo las lecciones, la lista de planos resuelta, la plantilla y la rúbrica de autoevaluación.', download: 'Descargar el material (TXT)', read: 'Leer todo el material', rubric: 'Rúbrica de autoevaluación',
      levels: ['Por concretar', 'Se entiende', 'Listo para rodar'], worksheet: 'Mi plantilla', blanks: ['Intención dramática en una frase', 'Hallazgo / pista / devolución', 'Para cada plano: inicio, fin, encuadre, acción y sonido', 'Recurso, fuente y permiso', 'Frase inicial / revisión / motivo'],
      rows: [
        ['Intención dramática', 'Solo se nombra un tema o una emoción.', 'Quedan claros el objetivo del personaje y el cambio final.', 'Un gesto visible abre y cierra la escena y permite deducir la intención.', 'El cuaderno abandonado termina en manos de su dueña.'],
        ['Continuidad', 'Tras un corte no se entiende el motivo de la acción.', 'Una pista reconocible une planos contiguos.', 'La pista precede a la entrega y se entiende sin diálogo.', 'La luna de la tapa reaparece en la bolsa en el tercer plano.'],
        ['Duración viable', 'Falta un tiempo o el total queda fuera del intervalo.', 'Las duraciones suman entre 10 y 15 segundos.', 'Un ensayo cronometrado deja espacio para cada acción y sus pausas.', '4 + 3 + 5 = 12 segundos. Ensaya abrir la tapa en tres.'],
        ['Origen de los recursos', 'Se desconoce el origen de alguna imagen o sonido.', 'Cada recurso figura como propio, autorizado o pendiente de permiso.', 'Hay una alternativa propia o autorizada para cada permiso pendiente.', 'Dibuja la luna, graba el papel y usa tu propia bolsa.']
      ],
      lessons: [
        ['Escribe la intención dramática', 'Resume qué debe entender el público al final.', 'Define quién quiere qué y qué duda debe resolver. Termina con una acción que la cámara pueda mostrar. Convierte un sentimiento abstracto en un gesto.', 'Quien encuentra el cuaderno quiere identificar a su dueña. Al principio queda en la mesa; al final alguien con una bolsa marcada con una luna extiende la mano.', 'Escribe «Cuando…, alguien…, y al final…». Subraya dos acciones que puedas filmar, una al principio y otra al final.', 'Oculta el diálogo. ¿Las imágenes de apertura y cierre siguen mostrando el cambio?'],
        ['Divide la escena en tres momentos', 'Aporta un dato nuevo al público en cada línea.', 'Ordena hallazgo, pista y devolución. Cada momento debe explicar la acción siguiente.', 'Alguien olvida el cuaderno → dentro hay una media luna → la misma luna en una bolsa revela quién es la dueña.', 'Escribe las tres líneas y tapa la central. Busca una pista que conecte el inicio con el final.', 'Si al quitar la segunda línea nada cambia, ¿para qué sirve la pista?'],
        ['Asigna tiempos a los planos', 'Da a cada momento un encuadre, una acción, una duración y un sonido.', 'Sitúa la acción en plano general, muestra la pista en detalle y la entrega en plano medio. Ensaya con pausas para mantener el total entre 10 y 15 segundos.', 'Reserva tres segundos para abrir la tapa. El papel suena con el gesto; corta a la bolsa después de que veamos la luna.', 'Toma como modelo los planos de abajo. Escribe tus tres líneas, cronometra los gestos y suma las duraciones.', '¿Cada plano tiene acción, sonido y duración? ¿Son consecutivos los intervalos?'],
        ['Revisa con la rúbrica', 'Conserva la frase original y justifica un cambio de continuidad.', 'Con los cuatro criterios, localiza el momento menos claro. Copia la frase, corrígela, explica el motivo y comprueba las fuentes.', 'Cambia «Da el cuaderno a alguien» por «La bolsa con la luna entra en cuadro; le tienden el cuaderno». La bolsa recupera la pista del plano anterior.', 'Elige una descripción por criterio. Anota un cambio y su motivo en el ejercicio. Indica el origen de las imágenes y los sonidos.', '¿Puede otra persona señalar el plano corregido, el motivo y cualquier fuente pendiente?']
      ]
    },
    ru: {
      title: 'Киноповествование и раскадровка', format: 'C13 · Открытые текстовые уроки', intro: 'Расскажите в трёх кадрах общей длительностью 10–15 секунд, как потерянный блокнот вернулся к хозяйке. Достаточно бумаги или телефона. Опыт съёмки не требуется.',
      availability: 'Четыре текстовых урока, примеры и рабочая тетрадь бесплатны. Полный видеокурс и разбор с наставником ещё готовятся.', outline: 'Порядок занятий', start: 'Начать с замысла', overview: 'О курсе', desk: 'Моё обучение',
      sequence: 'Пример раскадровки', scene: 'Потерянный синий блокнот', stills: ['Находка', 'Подсказка', 'Возвращение'], times: ['0–4 с', '4–7 с', '7–12 с'],
      shotLines: ['Общий план. Хозяйка отходит от рабочего стола. На столе остаётся синий блокнот. Ножка стула скребёт по полу.', 'Деталь. Нашедший блокнот открывает обложку. Внутри нарисован полумесяц. Слышен шелест бумаги.', 'Средний план. На сумке хозяйки виден тот же полумесяц. Ей протягивают блокнот. Шаги затихают.'],
      method: 'Как работать', example: 'Разбор примера', exercise: 'Попробуйте сами', check: 'Самопроверка', editor: 'Записать свои три кадра', next: 'Следующий урок', previous: 'Предыдущий урок',
      materials: 'Рабочая тетрадь', description: 'Все уроки, пример раскадровки, пустой бланк и критерии самопроверки можно взять с собой.', download: 'Скачать тетрадь (TXT)', read: 'Открыть полный текст тетради', rubric: 'Критерии самопроверки',
      levels: ['Нужно уточнить', 'Понятно на бумаге', 'Можно снимать'], worksheet: 'Мой рабочий лист', blanks: ['Замысел в одном предложении', 'Находка / подсказка / возвращение', 'Для каждого кадра: начало, конец, крупность, действие и звук', 'Материал, источник и разрешение', 'Исходная фраза / правка / причина'],
      rows: [
        ['Замысел', 'Указана только тема или эмоция.', 'Понятны цель героя и перемена в конце.', 'В начале и конце есть видимые действия, из которых зритель выводит замысел.', 'Блокнот со стола попадает в руки хозяйки.'],
        ['Связь кадров', 'После склейки непонятна причина следующего поступка.', 'Соседние кадры связывает узнаваемая деталь.', 'Подсказка видна до передачи блокнота и понятна без реплик.', 'Полумесяц с обложки появляется на сумке в третьем кадре.'],
        ['Хронометраж', 'Не указана длительность или сумма вне заданных пределов.', 'Кадры вместе занимают 10–15 секунд.', 'При репетиции по секундомеру действия и паузы укладываются в кадр.', '4 + 3 + 5 = 12 секунд. Проверьте, что обложку можно открыть за три секунды.'],
        ['Источники материалов', 'Происхождение изображения или звука неизвестно.', 'Для каждого материала указано авторство, разрешение или ожидание ответа.', 'Для каждого спорного материала есть свой или разрешённый запасной вариант.', 'Нарисуйте полумесяц, запишите шелест бумаги и возьмите свою сумку.']
      ],
      lessons: [
        ['Сформулируйте замысел', 'Одной фразой укажите, что зритель поймёт к концу.', 'Кто чего хочет и какой вопрос должен решить? Завершите мысль действием, которое можно снять. Замените отвлечённое чувство конкретным жестом.', 'Нашедший блокнот хочет узнать хозяйку. В начале блокнот лежит на столе, а в конце к нему тянется рука человека с сумкой, отмеченной полумесяцем.', 'Продолжите фразу «Когда…, герой…, и в конце…». Подчеркните два видимых действия — в начале и в конце.', 'Уберите реплики. По первому и последнему кадрам всё ещё ясно, что изменилось?'],
        ['Разбейте сцену на три такта', 'В каждой строке сообщите зрителю что-то новое.', 'Постройте цепочку: находка, подсказка, возвращение. Каждый такт должен объяснять следующее действие.', 'Блокнот забыли → на внутренней стороне обложки полумесяц → такой же знак на сумке указывает на хозяйку.', 'Запишите три строки и закройте среднюю. Найдите подсказку, которая связывает начало и конец.', 'Если без второй строки ничего не меняется, для чего нужна подсказка?'],
        ['Рассчитайте длительность кадров', 'Для каждого такта запишите крупность, действие, длительность и звук.', 'Общим планом покажите место, деталью — подсказку, средним планом — передачу блокнота. Отрепетируйте с паузами и уложитесь в 10–15 секунд.', 'Оставьте три секунды на открытие обложки. Бумага шелестит в момент движения; переходите к сумке после того, как зритель увидит полумесяц.', 'По примеру ниже запишите три строки, измерьте время действий и сложите длительности.', 'У всех кадров есть действие, звук и длительность? Между отрезками времени нет пропуска?'],
        ['Доработайте по критериям', 'Сохраните исходную фразу и объясните одну правку на стыке кадров.', 'Найдите по четырём критериям самое неясное место. Запишите исходную и обновлённую фразы, обоснуйте правку и проверьте источники.', 'Было: «Возвращает блокнот кому-то». Стало: «В кадре появляется сумка с полумесяцем. Хозяйке протягивают блокнот». Знак на сумке отсылает к подсказке в прошлом кадре.', 'Выберите одно описание по каждому критерию. В упражнении запишите изменение, причину и происхождение изображений и звуков.', 'Сможет ли читатель указать исправленный кадр, объяснить правку и назвать ещё не проверенный источник?']
      ]
    },
    ar: {
      title: 'السرد السينمائي ولوحة القصة', format: 'C13 · دروس نصية مفتوحة', intro: 'اروِ في ثلاث لقطات مجموعها من 10 إلى 15 ثانية كيف يعود دفتر مفقود إلى صاحبته. يكفيك ورق وقلم أو هاتف، ويمكنك البدء من دون خبرة في التصوير.',
      availability: 'الدروس النصية الأربعة والأمثلة وملف المشروع متاحة مجانًا. الدورة المسجلة الكاملة ومراجعة المرشد قيد الإعداد.', outline: 'مسار الدروس', start: 'ابدأ بالقصد الدرامي', overview: 'صفحة المقرر', desk: 'تعلّمي',
      sequence: 'مثال لتسلسل اللقطات', scene: 'الدفتر الأزرق المفقود', stills: ['العثور', 'الدليل', 'الإعادة'], times: ['من 0 إلى 4 ث', 'من 4 إلى 7 ث', 'من 7 إلى 12 ث'],
      shotLines: ['لقطة واسعة. تغادر صاحبة الدفتر طاولة العمل ويبقى دفتر أزرق فوقها. نسمع احتكاك الكرسي بالأرض.', 'لقطة تفصيلية. يفتح من عثر على الدفتر غلافه، فيظهر هلال مرسوم باليد على باطن الغلاف. نسمع حفيف الورق.', 'لقطة متوسطة. يلمح الهلال نفسه على حقيبة صاحبة الدفتر فيمدّه إليها. يتوقف صوت الخطوات.'],
      method: 'طريقة العمل', example: 'مثال تطبيقي', exercise: 'دورك الآن', check: 'راجع عملك', editor: 'اكتب لوحة قصتك في ثلاث لقطات', next: 'الدرس التالي', previous: 'الدرس السابق',
      materials: 'ملف المشروع', description: 'احتفظ بنصوص الدروس ونموذج قائمة اللقطات وورقة العمل الفارغة ومعايير التقييم الذاتي للقراءة دون اتصال.', download: 'تنزيل الملف النصي (TXT)', read: 'قراءة الملف كاملًا هنا', rubric: 'معايير تقييم لوحة القصة ذاتيًا',
      levels: ['يحتاج إلى تفصيل', 'واضح على الورق', 'جاهز للتصوير'], worksheet: 'ورقة عملي', blanks: ['القصد الدرامي في جملة', 'العثور / الدليل / الإعادة', 'لكل لقطة: البداية والنهاية وحجم اللقطة والفعل والصوت', 'المادة ومصدرها وإذن استخدامها', 'العبارة الأصلية / التعديل / السبب'],
      rows: [
        ['القصد الدرامي', 'لا يظهر إلا الموضوع أو الشعور.', 'يتضح هدف الشخصية وما يتغير في النهاية.', 'تبدأ اللقطة الأولى وتنتهي الأخيرة بفعل مرئي يستنتج منه المشاهد القصد.', 'ينتقل الدفتر المتروك على الطاولة إلى يدي صاحبته.'],
        ['ترابط اللقطات', 'بعد القطع لا يتضح سبب الفعل التالي.', 'يربط دليل معروف بين لقطتين متتاليتين.', 'يظهر الدليل قبل تسليم الدفتر ويظل مفهومًا دون حوار.', 'يعود الهلال المرسوم داخل الغلاف إلى الظهور على الحقيبة في اللقطة الثالثة.'],
        ['إمكان التنفيذ في الزمن المحدد', 'مدة إحدى اللقطات غير مذكورة أو المجموع خارج النطاق.', 'مجموع المدد بين 10 و15 ثانية.', 'تؤكد بروفة موقوتة أن الفعل وفترات التوقف يتسع لها زمن اللقطة.', 'أربع ثوانٍ ثم ثلاث ثم خمس، أي اثنتا عشرة ثانية. جرّب فتح الغلاف في ثلاث ثوانٍ.'],
        ['مصادر المواد', 'مصدر صورة أو صوت مجهول.', 'لكل مادة بيان بأنها من إنجازك أو مرخصة أو تنتظر الإذن.', 'لكل مادة تنتظر الإذن بديل من إنجازك أو مرخص.', 'ارسم الهلال بنفسك وسجّل حفيف الورق واستخدم حقيبتك الخاصة.']
      ],
      lessons: [
        ['اكتب القصد الدرامي', 'حدّد في جملة ما تريد أن يفهمه المشاهد في النهاية.', 'من يريد ماذا؟ وما السؤال الذي يحتاج إلى حل؟ اختم بفعل تراه الكاميرا وحوّل الشعور المجرد إلى حركة.', 'يريد من عثر على الدفتر معرفة صاحبته. في البداية نراه على الطاولة، وفي النهاية تمتد إليه يد تحمل صاحبتها حقيبة عليها هلال.', 'اكتب جملة تبدأ بـ «حين…، يقوم شخص بـ…، وفي النهاية…». ضع خطًا تحت فعلين يمكن تصويرهما، أحدهما في البداية والآخر في النهاية.', 'أخفِ الحوار. هل تظل الصورتان الأولى والأخيرة كافيتين لفهم ما تغيّر؟'],
        ['قسّم المشهد إلى ثلاث لحظات', 'أعطِ المشاهد معلومة جديدة في كل سطر.', 'رتّب اللحظات على نسق العثور ثم الدليل ثم الإعادة. اجعل كل لحظة تفسّر الفعل التالي.', 'يُترك الدفتر على الطاولة، ثم يظهر هلال داخل الغلاف، ثم يكشف الهلال نفسه على الحقيبة هوية صاحبته.', 'اكتب ثلاثة أسطر ثم غطّ السطر الأوسط. ابحث عن دليل يربط البداية بالنهاية.', 'إذا استغنيت عن السطر الثاني ولم يتغير شيء، فما وظيفة الدليل؟'],
        ['اضبط زمن اللقطات', 'حدّد لكل لحظة حجم اللقطة وفعلها ومدتها وصوتها.', 'عرّف بالمكان بلقطة واسعة، وأظهر الدليل بلقطة تفصيلية وصوّر التسليم بلقطة متوسطة. احسب التوقفات أثناء البروفة ضمن المدة الإجمالية من 10 إلى 15 ثانية.', 'خصّص ثلاث ثوانٍ لفتح الغلاف. يبدأ حفيف الورق مع الحركة، ويأتي القطع إلى الحقيبة بعد ظهور الهلال.', 'استعن بقائمة اللقطات أدناه. اكتب ثلاثة أسطر، جرّب الحركات مع مؤقّت ثم اجمع المدد.', 'هل لكل لقطة فعل وصوت ومدة؟ وهل ينتهي كل مقطع زمني حيث يبدأ التالي؟'],
        ['اكتب نسخة منقحة وفق المعايير', 'احتفظ بالصياغة الأولى واشرح تعديلًا يحسّن الانتقال بين لقطتين.', 'استخدم المعايير الأربعة لتحديد اللحظة الأقل وضوحًا. انسخ عبارتها ثم نقّحها واشرح السبب وتحقّق من مصادر المواد.', 'كانت العبارة «يسلّم الدفتر إلى شخص». أصبحت «تدخل الحقيبة ذات الهلال في الكادر فيمدّ الدفتر إلى صاحبتها». يذكّر الهلال بدليل اللقطة السابقة.', 'اختر وصفًا واحدًا لكل معيار. دوّن تعديلًا وسببه في التمرين واذكر مصادر الصور والأصوات.', 'هل يستطيع القارئ تحديد اللقطة المعدلة وسبب التعديل والمصادر التي لا تزال بحاجة إلى التحقق؟']
      ]
    }
  };

  const packVersion = 'C13 · v1';
  const edition = lang => Object.prototype.hasOwnProperty.call(editions, lang) ? editions[lang] : editions.en;
  const esc = value => globalThis.TAI.escapeHtml(value);

  function lessons(lang) {
    const text = edition(lang);
    return lessonIds.map((id, i) => ({id, title:text.lessons[i][0]}));
  }

  function lessonTitle(lang, id) {
    return lessons(lang).find(lesson => lesson.id === id)?.title || '';
  }

  function projectPack(lang) {
    const t = edition(lang);
    const sections = [packVersion + ' | ' + t.title, t.intro, t.availability, t.sequence + ' — ' + t.scene];
    t.shotLines.forEach((line, i) => sections.push(t.times[i] + ' · ' + t.stills[i] + '\n' + line));
    t.lessons.forEach(([title, outcome, method, example, task, check], i) => {
      sections.push((i + 1) + '. ' + title, outcome, t.method + '\n' + method, t.example + '\n' + example,
        t.exercise + '\n' + task, t.check + '\n' + check);
    });
    sections.push(t.rubric);
    for (const [criterion, first, second, third, example] of t.rows) {
      const levels = [first, second, third].map((line, i) => t.levels[i] + ' — ' + line);
      sections.push([criterion, ...levels, t.example + ' — ' + example].join('\n'));
    }
    sections.push(t.worksheet);
    const line = '________________________________________';
    const [intent, beats, shots, sources, change] = t.blanks;
    sections.push(intent + '\n' + line,
      [beats, ...t.stills.map(name => name + '   ' + line)].join('\n'),
      [shots, ...t.stills.map((name, i) => (i + 1) + ' · ' + name + '   ' + line)].join('\n'),
      sources + '\n' + line + '\n' + line,
      change + '\n' + line + '\n' + line + '\n' + line);
    return sections.join('\n\n') + '\n';
  }

  function packBlock(lang) {
    const t = edition(lang);
    return `<section class="film-pack" aria-labelledby="film-pack-heading">
      <h2 id="film-pack-heading">${esc(t.materials)}</h2>
      <p>${esc(t.description)}</p>
      <button type="button" id="film-pack-download" class="btn secondary">${esc(t.download)}</button>
      <details><summary>${esc(t.read)}</summary><pre id="film-pack-text" dir="auto">${esc(projectPack(lang))}</pre></details>
    </section>`;
  }

  function shotSequence(t, full) {
    return `<figure class="film-sequence${full ? ' film-sequence-full' : ''}">
      <figcaption><span>${esc(t.sequence)}</span><strong>${esc(t.scene)}</strong></figcaption>
      <ol>${t.stills.map((label, i) => `<li><span class="film-timing">${esc(t.times[i])}</span>
        <div><strong>${esc(label)}</strong>${full ? `<p>${esc(t.shotLines[i])}</p>` : ''}</div></li>`).join('')}</ol>
    </figure>`;
  }

  function overview(lang) {
    const t = edition(lang);
    return `<div class="wrap film-studio" data-film-studio data-film-lesson="">
      <div class="film-intro">
        <header><p class="film-kicker">${esc(t.format)}</p><h1>${esc(t.title)}</h1><p class="film-lead">${esc(t.intro)}</p>
        <a class="btn" href="${route}/intent">${esc(t.start)}</a></header>
        ${shotSequence(t, false)}
      </div>
      <section class="film-outline" aria-labelledby="film-outline-heading">
        <h2 id="film-outline-heading">${esc(t.outline)}</h2>
        <ol>${t.lessons.map(([title, outcome], i) => `<li><a href="${route}/${lessonIds[i]}">
          <span class="film-step">${i + 1}</span><span><strong>${esc(title)}</strong><span class="film-outcome">${esc(outcome)}</span></span>
          <span class="film-chevron" aria-hidden="true"></span></a></li>`).join('')}</ol>
        <p class="film-availability">${esc(t.availability)}</p>
      </section>
      ${packBlock(lang)}
      <a class="text-link" href="#/study">${esc(t.desk)}</a>
    </div>`;
  }

  function rubricRows(t) {
    return t.rows.map(([criterion, first, second, third, example], i) =>
        `<details${i === 0 ? ' open' : ''}><summary>${esc(criterion)}</summary>
        <dl>${[first, second, third].map((line, j) => `<dt>${esc(t.levels[j])}</dt><dd>${esc(line)}</dd>`).join('')}</dl>
        <p><strong>${esc(t.example)}</strong> · ${esc(example)}</p></details>`).join('');
  }

  function rubric(t) {
    return `<section class="film-rubric" aria-labelledby="film-rubric-heading"><h2 id="film-rubric-heading">${esc(t.rubric)}</h2>${rubricRows(t)}</section>`;
  }

  function editorRubric(lang) {
    const t = edition(lang);
    return `<details class="task-source-inline film-rubric task-inline-rubric" id="editor-rubric"><summary>${esc(t.rubric)}</summary>${rubricRows(t)}</details>`;
  }

  const revisionCopy = {
    zh: {
      title:'看一次修改示范', source:'学院为本练习编写的示例', labels:['原稿','教学点评','修订稿'],
      lines:['第二镜：她等着面试，很紧张。','“紧张”写出了心情。关掉对白，观众能从她的手上看到什么？给她一个可拍到的动作，再选一个触发动作的声音。','4–7 秒，手部特写。门里传来叫号声，她的拇指把号码纸捏出一道折痕。'],
      why:'叫号声有了画外来源，指间的折痕让观众自己看出紧张。挑你的一镜，把一句感受换成一个能看到或听到的细节。',
      start:'试写我的第一镜', revise:'改我自己的一镜', compare:'查看我的修订前版本'
    },
    en: {
      title:'See a worked revision', source:'Example written for this Academy exercise', labels:['First draft','Teaching note','Revised shot'],
      lines:['Shot 2. She waits for her interview, feeling nervous.','What could we see in her hands if we muted the dialogue? Give her one visible action and choose a sound that prompts it.','4–7 s, close-up on her hands. A number is called behind the door. Her thumb presses a crease into her ticket.'],
      why:'The call locates the sound offscreen. The crease lets viewers infer the feeling. Pick one of your shots and turn a feeling into something we can see or hear.',
      start:'Write my first shot', revise:'Revise one of my shots', compare:'View my draft before revision'
    },
    fr: {
      title:'Voir un exemple de révision', source:'Exemple rédigé pour cet exercice de l’Académie', labels:['Premier jet','Commentaire pédagogique','Plan révisé'],
      lines:['Plan 2. Elle attend son entretien, nerveuse.','Si on coupait le dialogue, que verrait-on dans ses mains ? Choisissez un geste et un son qui le déclenche.','4–7 s, gros plan sur ses mains. Derrière la porte, on appelle un numéro. Son pouce marque un pli dans son ticket.'],
      why:'L’appel situe le son hors champ. Le pli laisse deviner la nervosité. Dans un de vos plans, remplacez une émotion par un détail visible ou audible.',
      start:'Écrire mon premier plan', revise:'Réviser un de mes plans', compare:'Voir mon texte avant la révision'
    },
    es: {
      title:'Ver un ejemplo de revisión', source:'Ejemplo redactado para este ejercicio de la Academia', labels:['Primer borrador','Comentario docente','Plano revisado'],
      lines:['Plano 2. Está nerviosa mientras espera la entrevista.','Si silenciamos el diálogo, ¿qué veríamos en sus manos? Elige un gesto visible y un sonido que lo provoque.','4–7 s, primer plano de sus manos. Detrás de la puerta llaman un número. Con el pulgar marca un pliegue en su tique.'],
      why:'La llamada sitúa el sonido fuera de campo. El pliegue permite intuir sus nervios. Elige un plano tuyo y convierte una emoción en algo que podamos ver u oír.',
      start:'Escribir mi primer plano', revise:'Revisar uno de mis planos', compare:'Ver mi borrador anterior a la revisión'
    },
    ru: {
      title:'Посмотреть пример правки', source:'Пример подготовлен Академией для этого упражнения', labels:['Черновик','Комментарий к примеру','После правки'],
      lines:['Кадр 2. Она ждёт собеседования и нервничает.','Если убрать диалог, что зритель увидит в её руках? Выберите одно видимое движение и звук, который его вызывает.','4–7 с. Крупно руки. За дверью называют номер. Большим пальцем она сминает уголок талона.'],
      why:'Голос звучит из-за двери, а складка на талоне выдаёт волнение. Выберите один свой кадр и передайте чувство через видимую или слышимую деталь.',
      start:'Написать свой первый кадр', revise:'Доработать свой кадр', compare:'Посмотреть текст до правки'
    },
    ar: {
      title:'شاهد مثالاً على تنقيح لقطة', source:'مثال أعدّته الأكاديمية لهذا التمرين', labels:['المسودة الأولى','ملاحظة تعليمية','اللقطة بعد التنقيح'],
      lines:['اللقطة الثانية. تنتظر دورها للمقابلة وهي متوترة.','لو كتمنا الحوار، ماذا سنرى في يديها؟ اختر حركة مرئية وصوتاً يدفعها إلى القيام بها.','من الثانية ٤ إلى ٧، لقطة مقرّبة ليديها. ينادي صوت من خلف الباب رقماً. تضغط بإبهامها على تذكرة دورها فتترك فيها ثنية.'],
      why:'يحدّد النداء مصدر الصوت خارج الكادر، وتكشف الثنية عن توتّرها. اختر لقطة من عملك وعبّر عن شعور بتفصيل نراه أو نسمعه.',
      start:'أكتب لقطتي الأولى', revise:'أنقّح لقطة من عملي', compare:'أعرض مسودتي قبل التنقيح'
    }
  };

  function revisionExample(lang, open) {
    const t=revisionCopy[lang]||revisionCopy.en;
    const rows=t.labels.map((label,i)=>`<dt>${esc(label)}</dt><dd>${esc(t.lines[i])}</dd>`).join('');
    return `<details id="task-revision-example" class="film-revision-example"${open?' open':''}>
      <summary>${esc(t.title)}</summary><p class="help">${esc(t.source)}</p>
      <dl>${rows}</dl><p>${esc(t.why)}</p>
      <div class="film-revision-actions"><button type="button" class="btn secondary" data-action="task-revise-shot">${esc(t.start)}</button>
      <button type="button" class="text-link" data-action="task-compare-original" hidden>${esc(t.compare)}</button>
      <a class="text-link" href="${route}/revision">${esc(lessonTitle(lang,'revision'))}</a></div>
    </details>`;
  }

  function updateRevisionExample(lang, data, complete, linked) {
    const example=document.getElementById('task-revision-example');
    const t=revisionCopy[lang]||revisionCopy.en;
    example.hidden=!(complete||linked||data.before||example.open);
    const edit=example.querySelector('[data-action="task-revise-shot"]');
    const editLabel=data.draft.trim()?t.revise:t.start;
    if(edit.textContent!==editLabel)edit.textContent=editLabel;
    example.querySelector('[data-action="task-compare-original"]').hidden=!data.before;
    const next=document.querySelector('[data-standalone-next]');
    if(next){
      const goToRevision=complete||linked||!!data.before;
      const target=goToRevision?route+'/revision':route;
      if(next.getAttribute('href')!==target){
        next.setAttribute('href',target);
        next.textContent=goToRevision?lessonTitle(lang,'revision'):edition(lang).overview;
      }
    }
  }

  const returnToLesson = {zh:'返回本节', en:'Return to lesson', fr:'Revenir à la leçon', es:'Volver a la lección', ru:'Вернуться к уроку', ar:'العودة إلى الدرس'};

  function editorNavigation(lang, lesson) {
    const t = edition(lang);
    const index = lessonIds.indexOf(lesson);
    const back = index < 0 ? `<a class="btn" data-standalone-next href="${route}">${esc(t.overview)}</a>` :
      `<a class="btn" data-editor-return href="${route}/${lesson}">${esc(returnToLesson[lang])} · ${esc(t.lessons[index][0])}</a>`;
    const next = index >= 0 && index + 1 < lessonIds.length ?
      `<a class="btn secondary" rel="next" href="${route}/${lessonIds[index + 1]}">${esc(t.next)} · ${esc(t.lessons[index + 1][0])}</a>` :
      `<a class="btn secondary" href="#/study">${esc(t.desk)}</a>`;
    return `<nav class="v8-task-next" aria-label="${esc(t.outline)}">${back}${next}</nav>`;
  }

  function lessonPage(lang, id, index) {
    const t = edition(lang);
    const [title, outcome, method, example, task, check] = t.lessons[index];
    const prev = index > 0 ? `<a class="text-link" rel="prev" href="${route}/${lessonIds[index - 1]}">${esc(t.previous)} · ${esc(t.lessons[index - 1][0])}</a>` : '';
    const next = index + 1 < lessonIds.length ? `<a class="btn" rel="next" href="${route}/${lessonIds[index + 1]}">${esc(t.next)} · ${esc(t.lessons[index + 1][0])}</a>` : '';
    return `<article class="wrap film-studio film-lesson" data-film-studio data-film-lesson="${id}">
      <header><a class="film-back" href="${route}">${esc(t.overview)}</a>
        <p class="film-kicker">${esc(t.format)} · <bdi>${index + 1}/${lessonIds.length}</bdi></p>
        <h1>${esc(title)}</h1><p class="film-lead">${esc(outcome)}</p></header>
      <section class="film-method"><h2>${esc(t.method)}</h2><p>${esc(method)}</p></section>
      <section class="film-example"><h2>${esc(t.example)}</h2><p>${esc(example)}</p></section>
      ${id === 'shots' ? shotSequence(t, true) + (globalThis.TAI_FILM_SAMPLE?.render(lang) || '') : ''}
      ${id === 'revision' ? rubric(t) : ''}
      <section class="film-exercise"><h2>${esc(t.exercise)}</h2><p>${esc(task)}</p>
        <p class="film-check"><strong>${esc(t.check)}</strong> · ${esc(check)}</p>
        <a class="btn secondary film-editor" href="#/task/c13?resume=1&amp;lesson=${id}">${esc(t.editor)}</a></section>
      ${globalThis.TAI_STUDY_DESK?.lessonControls(lang, id) || ''}
      <nav class="film-paging" aria-label="${esc(t.outline)}">${next}${prev}</nav>
      ${packBlock(lang)}
    </article>`;
  }

  function render(lang, id = '') {
    const index = lessonIds.indexOf(id);
    const page = index < 0 ? overview(lang) : lessonPage(lang, id, index);
    return `<main id="main" tabindex="-1">${page}</main>`;
  }

  function bind(lang, downloadText) {
    const page = document.querySelector('[data-film-studio]');
    if (!page) return;
    const id = page.dataset.filmLesson;
    if (lessonIds.includes(id)) globalThis.TAI_STUDY_DESK?.visit(id);
    const download = page.querySelector('#film-pack-download');
    if (download && typeof downloadText === 'function') {
      download.onclick = () => downloadText('TAI-c13-project-' + lang + '.txt', projectPack(lang));
    }
  }

  globalThis.TAI_FILM_STUDIO = Object.freeze({render, bind, lessons, lessonTitle, editorRubric, editorNavigation, revisionExample, updateRevisionExample, lessonIds:Object.freeze(lessonIds)});
})();
