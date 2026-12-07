(function (root) {
  'use strict';
  const locales = {
    zh: ['清空这项练习的正文、自检、修改前版本和说明？','用起步模板替换正文并清除自检勾选？','本机会保留操作前的一版，重新打开后仍可恢复。','只在当前标签页保留操作前的一版，关闭或刷新后会丢失。','切换到上一版','再次点击可切回，包括刚写的修改。','可恢复上一版'],
    en: ['Clear the draft, checks, baseline and notes for this task?','Replace the draft with the starter template and clear its checks?','This device will keep one previous version, available after reopening.','One previous version will stay in this tab until it is closed or reloaded.','Switch to previous version','Select again to switch back, including your latest edits.','Previous version available'],
    fr: ['Effacer le brouillon, les cases cochées, la version de départ et les notes de cet exercice ?','Remplacer le brouillon par le modèle de départ et décocher les cases ?','Cet appareil conservera une version précédente, disponible à la réouverture.','Une version précédente restera dans cet onglet jusqu’à sa fermeture ou son actualisation.','Revenir à la version précédente','Sélectionnez à nouveau pour retrouver vos dernières modifications.','Version précédente disponible'],
    es: ['¿Borrar el borrador, las comprobaciones, la versión inicial y las notas de este ejercicio?','¿Reemplazar el borrador por la plantilla inicial y desmarcar las comprobaciones?','Este dispositivo conservará una versión anterior, disponible al volver a abrir la página.','Se conservará una versión anterior en esta pestaña hasta que la cierres o recargues.','Cambiar a la versión anterior','Pulsa de nuevo para volver a la otra versión con tus últimos cambios.','Versión anterior disponible'],
    ru: ['Очистить черновик, отметки, исходную версию и заметки этого задания?','Заменить черновик шаблоном и снять отметки проверки?','На устройстве сохранится одна предыдущая версия, доступная после повторного открытия.','Одна предыдущая версия останется в этой вкладке до её закрытия или перезагрузки.','Переключиться на предыдущую версию','Нажмите ещё раз, чтобы вернуться к версии с последними правками.','Доступна предыдущая версия'],
    ar: ['هل تريد مسح المسودة وعلامات المراجعة والنسخة الأولية والملاحظات لهذا التمرين؟','هل تريد استبدال المسودة بقالب البداية وإلغاء علامات المراجعة؟','سيحتفظ هذا الجهاز بنسخة سابقة واحدة يمكنك استعادتها عند فتح الصفحة مجددًا.','ستبقى نسخة سابقة واحدة في علامة التبويب هذه إلى أن تغلقها أو تعيد تحميلها.','التبديل إلى النسخة السابقة','اضغط مرة أخرى للعودة إلى النسخة التي تضم أحدث تعديلاتك.','تتوفر نسخة سابقة']
  };
  function copy(lang) {return locales[lang] || locales.en;}
  function prepare(action,id,lang,current) {
    const store = root.TAI_TASK_DRAFTS;
    const previous = store.previous(id);
    if (action === 'task-undo') return previous ? {next:previous, displaced:current} : null;
    const reset = action === 'task-reset';
    const next = reset ? store.empty() : {...current, draft:root.TAI_V8_ACADEMICS.editorTemplate(lang,id), checks:[]};
    if (reset && !store.hasData(current)) return null;
    if (!reset && current.draft === next.draft && !current.checks.length) return null;
    if (reset || current.draft || current.checks.length) {
      const t = copy(lang);
      if (!root.confirm(t[reset ? 0 : 1] + '\n\n' + t[store.details(id).enabled ? 2 : 3])) return null;
    }
    // Starting from an empty editor after a reset must retain the recoverable draft.
    return {next, displaced:store.hasData(current) ? current : (previous || current)};
  }
  root.TAI_TASK_RECOVERY = {copy, prepare};
})(globalThis);
