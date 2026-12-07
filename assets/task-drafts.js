(function (root) {
  'use strict';
  const ids = ['c01', 'c21', 'c13', 'c17'];
  const prefix = 'tai-open-task-v1:';
  const consent = prefix + 'enabled';
  let failedPreference = null;
  const snapshots = new Map();
  const empty = () => ({draft: '', checks: [], reference: '', reason: '', before: ''});
  const hasData = data => Boolean(data.draft || data.reference || data.reason || data.before || data.checks.length);

  function decode(raw) {
    if (raw === null) return {updatedAt: 0, data: empty()};
    const record = JSON.parse(raw);
    const data = record.data;
    if (record.version !== 1 || !Number.isSafeInteger(record.updatedAt) || record.updatedAt <= 0 ||
        !data || !Array.isArray(data.checks) || data.checks.length > 20 ||
        !data.checks.every(n => Number.isInteger(n) && n >= 0 && n < 20)) throw Error('Invalid task record');
    for (const [key,max] of Object.entries({draft:8000, reference:2000, reason:2000, before:8000})) {
      if (typeof data[key] !== 'string' || data[key].length > max) throw Error('Invalid task text');
    }
    return {updatedAt: record.updatedAt, data: {draft:data.draft, checks:[...new Set(data.checks)], reference:data.reference, reason:data.reason, before:data.before}};
  }
  function enabled() { return root.localStorage.getItem(consent) === '1'; }
  function open(id) {
    if (!ids.includes(id)) return empty();
    try {
      const raw = enabled() ? root.localStorage.getItem(prefix + id) : null;
      const {updatedAt,data} = decode(raw);
      snapshots.set(id, {raw, updatedAt, status: raw ? 'restored' : 'ready'});
      return data;
    } catch {
      snapshots.set(id, {raw:undefined, updatedAt:0, status:'failed'});
      return empty();
    }
  }
  function details(id) {
    const snap = snapshots.get(id) || {raw:null, updatedAt:0, status:'ready'};
    try {
      const active = enabled();
      if (failedPreference !== null && failedPreference !== active) return {...snap, enabled:active, status:'failed'};
      if (!active) return {...snap, enabled:false, status:snap.status==='failed'?'failed':'off'};
      if (snap.raw !== root.localStorage.getItem(prefix + id)) {
        return {...snap, enabled:true, status:snap.raw===undefined?'failed':'conflict'};
      }
      return {...snap, enabled:true, status:snap.status==='off'?'ready':snap.status};
    } catch { return {...snap, enabled:false, status:'failed'}; }
  }
  function save(id, data) {
    if (!ids.includes(id)) return 'failed';
    const snap = snapshots.get(id);
    if (!snap) return 'failed';
    try {
      if (!enabled()) return 'off';
      if (snap.raw === undefined) return 'failed';
      if (root.localStorage.getItem(prefix + id) !== snap.raw) return snap.status = 'conflict';
      const updatedAt = Date.now();
      const raw = hasData(data) ? JSON.stringify({version:1, updatedAt, data}) : null;
      if (raw) root.localStorage.setItem(prefix + id, raw);
      else root.localStorage.removeItem(prefix + id);
      Object.assign(snap,{raw, updatedAt:raw ? updatedAt : 0, status:raw ? 'saved' : 'ready'});
      return snap.status;
    } catch { return snap.status = 'failed'; }
  }
  function clearAll() {
    try {
      // Revoke consent first so another open page cannot repopulate a deleted draft.
      root.localStorage.removeItem(consent);
      ids.forEach(id => root.localStorage.removeItem(prefix + id));
      snapshots.clear();
      ids.forEach(id=>snapshots.set(id,{raw:null,updatedAt:0,status:'off'}));
      return true;
    } catch { return false; }
  }
  function setEnabled(value) {
    let ok = false;
    try {
      if (value) {root.localStorage.setItem(consent, '1');ok=true;}
      else ok=clearAll();
    } catch { /* Keep the failure visible on the editor and learning desk. */ }
    failedPreference = ok ? null : value;
    return ok;
  }

  // Reading the dashboard must not replace an editor's last-seen snapshot.
  function savingState() {
    try {
      const active = enabled();
      if (failedPreference !== null && failedPreference !== active) return {status:'failed'};
      if (!active) return {status:'off'};
      for (const id of ids) {
        if (snapshots.has(id)) {
          const {status} = details(id);
          if (status === 'conflict' || status === 'failed') return {status,id};
        } else {
          try {decode(root.localStorage.getItem(prefix + id));}
          catch {return {status:'failed',id};}
        }
      }
      return {status:'on'};
    } catch {return {status:'failed'};}
  }
  function list() {
    const records = [];
    try {
      if (!enabled()) return records;
      for (const id of ids) {
        try {
          const {updatedAt,data} = decode(root.localStorage.getItem(prefix + id));
          if (hasData(data)) records.push({id,updatedAt});
        } catch { /* A damaged entry cannot hide other tasks. */ }
      }
    } catch { /* The public site also works when storage is unavailable. */ }
    return records.sort((a,b)=>b.updatedAt-a.updatedAt);
  }
  function latest() {return list()[0] || null;}
  const copy = {
    zh: ['跳到草稿编辑器','在此设备自动保存四个练习的草稿','仅留在当前页面。刷新前可下载，或开启自动保存。','已开启本机保存，下一次编辑会自动保存。','上次保存','已恢复本机草稿','本机保存失败。当前文字仍可下载，请在离开前保留副本。','另一页面已更改本机副本。当前文字仍可下载。','载入本机副本','关闭后删除此设备上四个练习的已存副本。当前标签页仍可编辑和下载。','先修改起步模板中的内容，再逐项自检。','本地练习记录，未上传或评分。','步骤 1'],
    en: ['Go to draft editor','Autosave drafts for all four tasks on this device','This draft stays on this page. Download it before reloading, or enable autosave.','Device saving is on. Your next edit will be saved.','Last saved','Draft restored','Device saving failed. Download your current work before leaving.','Another tab changed the saved copy. Your current text can still be downloaded.','Load saved copy','Turning this off deletes saved copies of all four tasks on this device. You can still edit and download in this tab.','Edit the starter template before checking your work.','Local practice record. No upload or grading.','Step 1'],
    fr: ['Accéder au brouillon','Enregistrer automatiquement les quatre exercices sur cet appareil','Votre brouillon reste sur cette page. Téléchargez-le avant de la recharger ou activez la sauvegarde.','Sauvegarde activée. La prochaine modification sera enregistrée.','Dernière sauvegarde','Brouillon restauré','La sauvegarde a échoué. Téléchargez votre travail avant de quitter la page.','Un autre onglet a modifié la copie enregistrée. Vous pouvez télécharger votre texte actuel.','Charger la copie enregistrée','La désactivation efface les copies des quatre exercices sur cet appareil. Vous pouvez encore modifier et télécharger le brouillon dans cet onglet.','Modifiez le modèle avant la vérification.','Exercice local, sans envoi ni évaluation.','Étape 1'],
    es: ['Ir al editor del borrador','Guardar automáticamente los cuatro ejercicios en este dispositivo','El borrador permanece en esta página. Descárgalo antes de recargarla o activa el guardado.','Guardado activado. Se guardará el próximo cambio.','Último guardado','Borrador recuperado','No se pudo guardar. Descarga tu trabajo antes de salir.','Otra pestaña ha cambiado la copia guardada. Puedes descargar tu texto actual.','Cargar la copia guardada','Al desactivarlo se borran las copias de los cuatro ejercicios en este dispositivo. Puedes seguir editando y descargando en esta pestaña.','Edita la plantilla antes de comprobar tu trabajo.','Práctica local, sin envío ni calificación.','Paso 1'],
    ru: ['Перейти к черновику','Автоматически сохранять четыре задания на этом устройстве','Черновик находится на этой странице. Скачайте его перед обновлением или включите сохранение.','Сохранение включено. Следующее изменение будет сохранено.','Последнее сохранение','Черновик восстановлен','Сохранение не удалось. Скачайте текущую работу перед выходом.','В другой вкладке изменили сохранённую копию. Текущий текст можно скачать.','Загрузить сохранённую копию','При отключении сохранённые копии всех четырёх заданий удалятся с устройства. В этой вкладке можно продолжить работу и скачать текст.','Измените стартовый шаблон перед самопроверкой.','Локальная работа без отправки и оценки.','Шаг 1'],
    ar: ['انتقل إلى محرر المسودة','احفظ مسودات التمارين الأربعة تلقائياً على هذا الجهاز','تبقى المسودة في هذه الصفحة. نزّلها قبل إعادة التحميل أو فعّل الحفظ التلقائي.','الحفظ مفعّل. سيُحفظ التعديل التالي.','آخر حفظ','تمت استعادة المسودة','تعذّر الحفظ على الجهاز. نزّل عملك قبل المغادرة.','عُدّلت النسخة المحفوظة في علامة تبويب أخرى. يمكنك تنزيل النص الحالي.','تحميل النسخة المحفوظة','يؤدي إيقاف الحفظ إلى حذف النسخ المحفوظة للتمارين الأربعة من هذا الجهاز. يمكنك متابعة التحرير والتنزيل في علامة التبويب الحالية.','عدّل قالب البداية قبل مراجعة عملك.','تمرين محلي بلا إرسال أو تقييم.','الخطوة ١']
  };
  function labels(lang) {return copy[lang] || copy.en;}
  root.TAI_TASK_DRAFTS = {empty, hasData, open, accept:open, save, details, setEnabled, savingState, clearAll, list, latest, prefix, labels};
})(globalThis);
