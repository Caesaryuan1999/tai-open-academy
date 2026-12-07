(function(root){
  'use strict';

  const prefix = 'tai-study-c13-v1:';
  const consentKey = prefix + 'enabled';
  const ids = ['intent', 'beats', 'shots', 'revision'];
  const blank = () => ({last:'', done:new Set()});
  let progress = blank();
  let consent = null;
  let readFailed = false;
  let actionFailed = false;
  // Failed writes can still be used in this tab. Review the corresponding field on an external update.
  const pending = new Map();
  const ui = {
    zh: {
      reviewed:'已自检',
      desk:'我的学习', courseLink:'课程概览', courseType:'公开文字课',
      start:'开始第一课', resume:'回到上次课时', next:'下一步', make:'写三镜头分镜', review:'查看或修改作品',
      count:'自己标记完成的课时', drafts:'最近的练习草稿', empty:'这里会显示你在这台设备上保存的练习草稿。进入任一免费任务，开启草稿自动保存后就能从这里接着写。',
      practice:'选择免费任务', setting:'课时进度', save:'在此设备保存课时进度', off:'目前只在这个标签页记录。开启后，下次用同一浏览器可找回上次课时和完成标记。',
      on:'已在当前浏览器保存上次课时和完成标记。练习草稿在各任务中单独管理。',
      failed:'此浏览器未能读写课时记录。你可以在这个标签页继续学习；重开后，请从课程概览选择课时。',
      remove:'关闭保存并删除这台设备上的课时进度？练习草稿仍可在任务中打开。',
      mark:'标记本课完成', marked:'已标记本课完成', saved:'保存于', toDesk:'查看我的学习'
    },
    en: {
      reviewed:'Self-reviewed',
      desk:'My learning', courseLink:'Course overview', courseType:'Open text lessons',
      start:'Start the first lesson', resume:'Resume your last lesson', next:'Next step', make:'Write a three-shot storyboard', review:'Review or revise your work',
      count:'Lessons you marked complete', drafts:'Recent practice drafts', empty:'Practice drafts you save on this device appear here. Open a free task and turn on draft autosave to pick it up here later.',
      practice:'Choose a free task', setting:'Lesson progress', save:'Save lesson progress on this device', off:'Progress stays in this tab. Turn on saving to return to your last lesson and completion marks in the same browser.',
      on:'Your last lesson and completion marks are saved in this browser. Manage each practice draft in its task.',
      failed:'This browser could not read or save lesson progress. You can keep learning in this tab. When you reopen the site, choose a lesson from the course overview.',
      remove:'Turn off saving and clear this device’s lesson progress? Your practice drafts will still be available in their tasks.',
      mark:'Mark lesson complete', marked:'Lesson marked complete', saved:'Saved', toDesk:'Go to my learning'
    },
    fr: {
      reviewed:'Critères autoévalués',
      desk:'Mon apprentissage', courseLink:'Aperçu du cours', courseType:'Leçons écrites en accès libre',
      start:'Commencer la première leçon', resume:'Reprendre la dernière leçon', next:'Prochaine étape', make:'Écrire un storyboard en trois plans', review:'Relire ou modifier le projet',
      count:'Leçons marquées comme terminées', drafts:'Brouillons récents', empty:'Les brouillons enregistrés sur cet appareil apparaissent ici. Ouvrez un exercice gratuit et activez la sauvegarde automatique pour le retrouver ici.',
      practice:'Choisir un exercice gratuit', setting:'Progression', save:'Enregistrer ma progression sur cet appareil', off:'La progression reste dans cet onglet. Activez la sauvegarde pour retrouver la dernière leçon et les leçons terminées dans ce navigateur.',
      on:'Ce navigateur conserve la dernière leçon consultée et les leçons marquées comme terminées. Chaque brouillon se gère dans son exercice.',
      failed:'Ce navigateur n’a pas pu lire ou enregistrer votre progression. Vous pouvez continuer dans cet onglet. À la prochaine visite, choisissez une leçon depuis l’aperçu du cours.',
      remove:'Désactiver la sauvegarde et effacer la progression sur cet appareil ? Vos brouillons resteront accessibles dans leurs exercices.',
      mark:'Marquer la leçon comme terminée', marked:'Leçon marquée comme terminée', saved:'Enregistré le', toDesk:'Mon apprentissage'
    },
    es: {
      reviewed:'Criterios autoevaluados',
      desk:'Mi aprendizaje', courseLink:'Ver el curso', courseType:'Lecciones escritas de libre acceso',
      start:'Empezar la primera lección', resume:'Volver a la última lección', next:'Siguiente paso', make:'Escribir un guion gráfico de tres planos', review:'Revisar o editar tu trabajo',
      count:'Lecciones que has marcado como completadas', drafts:'Borradores recientes', empty:'Aquí aparecen los borradores guardados en este dispositivo. Abre un ejercicio gratuito y activa el guardado automático para retomarlo aquí.',
      practice:'Elegir un ejercicio gratuito', setting:'Progreso', save:'Guardar el progreso en este dispositivo', off:'El progreso se conserva en esta pestaña. Activa el guardado para recuperar la última lección y las marcas de finalización en este navegador.',
      on:'La última lección y las marcas de finalización se guardan en este navegador. Gestiona los borradores dentro de cada ejercicio.',
      failed:'Este navegador no pudo leer o guardar tu progreso. Puedes seguir en esta pestaña. Al volver, elige una lección en la página del curso.',
      remove:'¿Desactivar el guardado y borrar el progreso de este dispositivo? Tus borradores seguirán disponibles en sus ejercicios.',
      mark:'Marcar la lección como completada', marked:'Lección marcada como completada', saved:'Guardado el', toDesk:'Ir a mi aprendizaje'
    },
    ru: {
      reviewed:'Самопроверка',
      desk:'Моё обучение', courseLink:'Обзор курса', courseType:'Открытые текстовые уроки',
      start:'Начать первый урок', resume:'Вернуться к последнему уроку', next:'Следующий шаг', make:'Написать раскадровку из трёх кадров', review:'Посмотреть или доработать работу',
      count:'Уроки, которые вы отметили как пройденные', drafts:'Последние черновики', empty:'Здесь появятся черновики, сохранённые на этом устройстве. Откройте бесплатное задание и включите автосохранение, чтобы позже вернуться к нему здесь.',
      practice:'Выбрать бесплатное задание', setting:'Ход обучения', save:'Сохранять ход обучения на этом устройстве', off:'Ход обучения сохраняется в этой вкладке. Включите сохранение, чтобы при следующем посещении найти последний урок и свои отметки в том же браузере.',
      on:'В этом браузере сохраняются последний урок и отметки о пройденных уроках. Черновиками можно управлять в соответствующих заданиях.',
      failed:'Браузеру не удалось прочитать или сохранить ход обучения. Можно продолжить в этой вкладке. При следующем посещении выберите урок в обзоре курса.',
      remove:'Выключить сохранение и удалить сведения о пройденных уроках на этом устройстве? Черновики останутся в заданиях.',
      mark:'Отметить урок как пройденный', marked:'Урок отмечен как пройденный', saved:'Сохранено', toDesk:'Моё обучение'
    },
    ar: {
      reviewed:'معايير راجعتها بنفسي',
      desk:'تعلّمي', courseLink:'نظرة عامة على المقرر', courseType:'دروس نصية مفتوحة',
      start:'ابدأ الدرس الأول', resume:'العودة إلى آخر درس', next:'الخطوة التالية', make:'اكتب لوحة من ثلاث لقطات', review:'راجع عملك أو عدّله',
      count:'الدروس التي حدّدتها كمكتملة', drafts:'مسودات التمارين الأخيرة', empty:'ستظهر هنا مسودات التمارين التي تحفظها على هذا الجهاز. افتح تمريناً مجانياً وفعّل الحفظ التلقائي للمتابعة من هنا لاحقاً.',
      practice:'اختر تمريناً مجانياً', setting:'تقدّم الدروس', save:'احفظ تقدّمي في الدروس على هذا الجهاز', off:'يُحتفظ بالتقدّم في علامة التبويب هذه. فعّل الحفظ للعودة إلى آخر درس وعلامات الإكمال في المتصفح نفسه.',
      on:'يحفظ هذا المتصفح آخر درس وعلامات الإكمال. يمكنك إدارة كل مسودة داخل التمرين الخاص بها.',
      failed:'تعذّرت قراءة تقدّم الدروس أو حفظه في هذا المتصفح. يمكنك المتابعة في علامة التبويب هذه. عند العودة، اختر درساً من صفحة المقرر.',
      remove:'هل تريد إيقاف الحفظ ومسح تقدّم الدروس من هذا الجهاز؟ ستظل مسودات التمارين متاحة داخل التمارين.',
      mark:'ضع علامة اكتمال على الدرس', marked:'تم تحديد الدرس كمكتمل', saved:'حُفظ في', toDesk:'عرض صفحة تعلّمي'
    }
  };

  function read() {
    try {
      const store = root.localStorage;
      const token = store.getItem(consentKey);
      if (token !== consent) {
        consent = token;
        progress = blank();
        pending.clear();
        actionFailed = false;
      }
      if (token) {
        const saved = blank();
        for (const id of ids) {
          if (store.getItem(prefix + 'done:' + id) === token) saved.done.add(id);
        }
        const savedLast = store.getItem(prefix + 'last') || '';
        const last = savedLast.slice(token.length + 1);
        if (savedLast.startsWith(token + '/') && ids.includes(last)) saved.last = last;
        for (const [key,value] of pending) apply(saved, key, value);
        progress = saved;
      }
      readFailed = false;
    } catch {
      readFailed = true;
    }
    return progress;
  }

  function apply(state, key, value) {
    if (key === 'last') state.last = value;
    else if (value) state.done.add(key);
    else state.done.delete(key);
  }

  function persist(key, value) {
    const token = consent;
    if (!token) return;
    const store = root.localStorage;
    if (store.getItem(consentKey) !== token) {
      read();
      return;
    }
    if (key === 'last') store.setItem(prefix + 'last', token + '/' + value);
    else if (value) store.setItem(prefix + 'done:' + key, token);
    else store.removeItem(prefix + 'done:' + key);
  }

  function changeField(key, value) {
    apply(progress, key, value);
    if (!consent) return;
    try {
      persist(key,value);
      pending.delete(key);
      if (!pending.size) actionFailed = false;
    } catch {
      pending.set(key,value);
      actionFailed = true;
    }
  }

  function visit(id) {
    if (!ids.includes(id)) return;
    const current = read();
    if (current.last !== id || pending.has('last')) {
      changeField('last', id);
      if (actionFailed) refresh();
    }
  }

  function enable() {
    const current = read();
    if (consent) return;
    // A new consent token prevents an interrupted clear from restoring a previous learner's data.
    const token = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    try {
      root.localStorage.setItem(consentKey,token);
    } catch {
      actionFailed = true;
      return;
    }
    consent = token;
    actionFailed = false;
    if (current.last) changeField('last', current.last);
    for (const id of current.done) changeField(id,true);
  }

  function erase() {
    try {
      const store = root.localStorage;
      store.removeItem(consentKey);
      progress = blank();
      consent = null;
      pending.clear();
      store.removeItem(prefix + 'last');
      ids.forEach(id => store.removeItem(prefix + 'done:' + id));
      actionFailed = false;
    } catch {
      actionFailed = true;
    }
  }

  function copy(lang) { return ui[lang] || ui.en; }
  const deviceCopy = {
    zh:{title:'本机保存设置',drafts:'练习草稿',on:'四个练习已开启本机自动保存。',off:'仅在当前标签页编辑；刷新前请开启保存或下载。',failed:'读写本机草稿失败。请在编辑器中下载仍可见的作品。',conflict:'另一个页面改过草稿。进入编辑器比较或下载当前文字。',manage:'打开草稿保存设置'},
    en:{title:'Device saving settings',drafts:'Practice drafts',on:'Autosave is on for all four tasks.',off:'Edits stay in this tab. Turn on saving or download before reloading.',failed:'This browser could not read or save a draft. Download any available work in the editor.',conflict:'Another tab changed a draft. Open the editor to review or download your text.',manage:'Open draft saving settings'},
    fr:{title:'Enregistrement sur cet appareil',drafts:'Brouillons des exercices',on:'La sauvegarde automatique est activée pour les quatre exercices.',off:'Les modifications restent dans cet onglet. Activez la sauvegarde ou téléchargez le texte avant d’actualiser.',failed:'La lecture ou la sauvegarde a échoué. Téléchargez le travail encore accessible dans l’éditeur.',conflict:'Un autre onglet a modifié un brouillon. Ouvrez l’éditeur pour vérifier ou télécharger votre texte.',manage:'Ouvrir les réglages des brouillons'},
    es:{title:'Guardado en este dispositivo',drafts:'Borradores de ejercicios',on:'Los cuatro ejercicios tienen el guardado automático activado.',off:'El texto se conserva en esta pestaña. Activa el guardado o descárgalo antes de recargar.',failed:'El navegador no pudo leer o guardar un borrador. Descarga el trabajo disponible en el editor.',conflict:'Otra pestaña modificó un borrador. Abre el editor para revisar o descargar tu texto.',manage:'Abrir los ajustes de borradores'},
    ru:{title:'Сохранение на устройстве',drafts:'Черновики заданий',on:'Автосохранение включено для всех четырёх заданий.',off:'Текст хранится в этой вкладке. Перед обновлением включите сохранение или скачайте текст.',failed:'Не удалось прочитать или сохранить черновик. Скачайте доступный текст в редакторе.',conflict:'Черновик изменён в другой вкладке. Откройте редактор для проверки или скачивания текста.',manage:'Открыть настройки черновиков'},
    ar:{title:'إعدادات الحفظ على الجهاز',drafts:'مسودات التمارين',on:'الحفظ التلقائي مفعّل للتمارين الأربعة.',off:'تبقى تعديلاتك في علامة التبويب هذه. فعّل الحفظ أو نزّل النص قبل تحديث الصفحة.',failed:'تعذّرت قراءة المسودة أو حفظها. نزّل العمل المتاح من المحرر.',conflict:'تغيّرت مسودة في علامة تبويب أخرى. افتح المحرر لمراجعة النص أو تنزيله.',manage:'فتح إعدادات حفظ المسودات'}
  };
  const esc = value => root.TAI.escapeHtml(value);
  const lessonUrl = id => '#/studio/c13/' + id;

  function settings(lang) {
    const t = copy(lang);
    const notice = readFailed || actionFailed ? t.failed : (consent ? t.on : t.off);
    return `<label class="sd-choice"><input data-study-save type="checkbox"${consent ? ' checked' : ''}><span>${esc(t.save)}</span></label>
      <p class="sd-note" data-study-notice role="status">${esc(notice)}</p>`;
  }

  function editorSettings(lang, expanded=false) {
    read();
    return `<details class="task-progress-settings" data-study-lang="${esc(lang)}"${expanded||readFailed||actionFailed?' open':''}>
      <summary>${esc(copy(lang).setting)}</summary><div class="sd-editor-setting" data-study-part="settings">${settings(lang)}</div></details>`;
  }

  function draftSetting(lang) {
    const t = deviceCopy[lang];
    const {status,id='c13'} = root.TAI_TASK_DRAFTS.savingState();
    return `<strong>${esc(t.drafts)}</strong><p class="sd-note" data-draft-setting="${status}" role="status">${esc(t[status])}</p>
      <a class="sd-link" href="#/task/${id}?settings=drafts">${esc(t.manage)}</a>`;
  }

  function completion(lang,id) {
    const t = copy(lang);
    const done = progress.done.has(id);
    return `<button type="button" class="btn secondary sd-complete" data-study-complete="${id}" aria-pressed="${done}">${done ? '<span aria-hidden="true">✓ </span>' : ''}${esc(done ? t.marked : t.mark)}</button>`;
  }

  function lessonControls(lang,id) {
    if (!ids.includes(id)) return '';
    read();
    const t = copy(lang);
    return `<div class="sd-lesson-controls" data-study-lang="${esc(lang)}" data-study-lesson="${id}">
      <div class="sd-inline-actions"><span data-study-part="completion">${completion(lang,id)}</span><a href="#/study" class="sd-link">${esc(t.toDesk)}</a></div>
      <div class="sd-settings" data-study-part="settings">${settings(lang)}</div>
    </div>`;
  }

  function lessonSummary(lang) {
    const t = copy(lang);
    const lessons = root.TAI_FILM_STUDIO.lessons(lang);
    const course = root.TAI_CURRICULUM.locales[lang].courses.find(item => item.id === 'c13');
    const last = lessons.find(item => item.id === progress.last);
    const next = lessons.find(item => !progress.done.has(item.id));
    const primary = last || lessons[0];
    const format = new Intl.NumberFormat(lang);
    const finished = format.format(progress.done.size) + ' / ' + format.format(lessons.length);
    const drafts = root.TAI_TASK_DRAFTS.list();
    const hasFilmDraft = drafts.some(draft => draft.id === 'c13');
    const nextUrl = next ? lessonUrl(next.id) : (hasFilmDraft ? '#/task/c13?resume=1' : '#/task/c13');
    const nextTitle = next ? next.title : (hasFilmDraft ? t.review : t.make);
    return `<div class="sd-course-head"><span class="sd-type">${esc(t.courseType)}</span><h2>${esc(course.title)}</h2></div>
      <div class="sd-progress"><span>${esc(t.count)}</span><strong data-study-count><bdi dir="ltr">${esc(finished)}</bdi></strong></div>
      <progress class="sd-meter" value="${progress.done.size}" max="${lessons.length}" aria-label="${esc(t.count)}"></progress>
      <div class="sd-course-actions"><a class="btn" href="${lessonUrl(primary.id)}" data-study-resume>${esc(last ? t.resume : t.start)}${last ? ' · ' + esc(last.title) : ''}</a>
      <a class="sd-link" href="#/studio/c13">${esc(t.courseLink)}</a></div>
      ${last || progress.done.size ? `<p class="sd-next"><span>${esc(t.next)}</span> <a href="${nextUrl}" data-study-next>${esc(nextTitle)}</a></p>` : ''}`;
  }

  function draftsList(lang) {
    const t = copy(lang);
    const drafts = root.TAI_TASK_DRAFTS.list(true);
    if (!drafts.length) return `<p>${esc(t.empty)}</p><a class="sd-link" href="#/courses?view=practice">${esc(t.practice)}</a>`;
    const tasks = root.TAI_CURRICULUM.locales[lang].firstSampleTasks;
    return `<ul>${drafts.map(({id,updatedAt,recoveryOnly,checks}) => {
      const date = new Date(updatedAt);
      let stamp = '';
      if (Number.isFinite(date.getTime())) {
        const time = new Intl.DateTimeFormat(lang,{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(date);
        stamp = `<time datetime="${date.toISOString()}">${esc(t.saved)} ${esc(time)}</time>`;
      }
      const total=tasks[id].checks.length;
      const review=recoveryOnly?'':`<div>${esc(t.reviewed)} · <bdi>${checks.filter(i=>i<total).length} / ${total}</bdi></div>`;
      return `<li><a href="#/task/${id}?resume=1">${esc(tasks[id].title)}${recoveryOnly ? ' · ' + esc(root.TAI_TASK_RECOVERY.copy(lang)[6]) : ''}</a>${review}${stamp}</li>`;
    }).join('')}</ul>`;
  }

  function render(lang) {
    if (!Object.prototype.hasOwnProperty.call(ui,lang)) lang = 'en';
    read();
    const t = copy(lang);
    return `<main class="study-desk" id="main" tabindex="-1" data-study-lang="${lang}">
      <div class="wrap sd-layout"><h1>${esc(t.desk)}</h1><div class="sd-columns">
      <section class="sd-course" data-study-part="summary">${lessonSummary(lang)}</section>
      <section class="sd-drafts"><h2>${esc(t.drafts)}</h2><div data-study-part="drafts" data-study-drafts>${draftsList(lang)}</div></section>
      </div><section class="sd-device"><h2>${esc(deviceCopy[lang].title)}</h2><div class="sd-saving-grid">
      <div data-study-part="settings">${settings(lang)}</div><div data-study-part="draftSetting">${draftSetting(lang)}</div></div></section>
      </div></main>`;
  }

  function refresh() {
    read();
    const views = {summary:lessonSummary, drafts:draftsList, settings, completion, draftSetting};
    for (const node of document.querySelectorAll('[data-study-part]')) {
      const context = node.closest('[data-study-lang]').dataset;
      const focusables = 'a,button,input';
      const previous = document.activeElement;
      const focused = node.contains(previous);
      const index = focused ? [...node.querySelectorAll(focusables)].indexOf(previous) : -1;
      const href = focused && previous.tagName === 'A' ? previous.getAttribute('href') : null;
      node.innerHTML = views[node.dataset.studyPart](context.studyLang,context.studyLesson);
      const panel=node.closest('.task-progress-settings');
      if(panel&&(readFailed||actionFailed))panel.open=true;
      if (index >= 0) {
        const elements = [...node.querySelectorAll(focusables)];
        const target = href ? elements.find(el=>el.getAttribute('href') === href) : elements[index];
        target?.focus({preventScroll:true});
      }
    }
  }

  document.addEventListener('change', event => {
    const input = event.target.closest('[data-study-save]');
    if (!input) return;
    const context = input.closest('[data-study-lang]').dataset;
    if (input.checked) {
      if (context.studyLesson) visit(context.studyLesson);
      enable();
    } else if (root.confirm(copy(context.studyLang).remove)) erase();
    refresh();
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-study-complete]');
    if (!button) return;
    const id = button.dataset.studyComplete;
    if (!ids.includes(id)) return;
    read();
    changeField(id,!progress.done.has(id));
    refresh();
  });
  root.addEventListener('storage', event => {
    if (event.key && !event.key.startsWith(prefix) && !event.key.startsWith(root.TAI_TASK_DRAFTS.prefix)) return;
    if (event.key && event.key.startsWith(prefix) && event.key !== consentKey) {
      const changed = event.key.slice(prefix.length).replace(/^done:/,'');
      pending.delete(changed);
    }
    if (!event.key || event.key === consentKey) {
      // A revocation must also clear any stale in-tab state before this tab edits again.
      read();
    }
    refresh();
  });
  root.addEventListener('pageshow',refresh);
  root.TAI_STUDY_DESK = {render,lessonControls,visit,editorSettings};
})(globalThis);
