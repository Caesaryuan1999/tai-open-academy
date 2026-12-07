(() => {
 'use strict';
 const {LANGUAGES,COUNTRIES,escapeHtml:e,parseRoute,filterCourses,validateProfile,validateLearning,isMinor}=TAI;
 const names={en:'English',zh:'中文',fr:'Français',ru:'Русский',es:'Español',ar:'العربية'};
 const shortNames={en:'EN',zh:'中文',fr:'FR',ru:'RU',es:'ES',ar:'العربية'};
 const storage={get(k,f){try{return JSON.parse(localStorage.getItem('tai-'+k))??f;}catch{return f;}},set(k,v){try{localStorage.setItem('tai-'+k,JSON.stringify(v));}catch{}}};
 let lang=storage.get('lang','zh');if(!LANGUAGES.includes(lang))lang='en';
 const queryLang=new URLSearchParams(location.search).get('lang');if(LANGUAGES.includes(queryLang))lang=queryLang;
 const cleanIDs=(v,pattern)=>Array.isArray(v)?v.filter(x=>typeof x==='string'&&pattern.test(x)):[];
 const state={lang,menu:false,route:parseRoute(location.hash),saved:cleanIDs(storage.get('saved',[]),/^c(0[1-9]|1[0-9]|2[0-4])$/),following:cleanIDs(storage.get('following',[]),/^t0[1-6]$/),filters:{query:'',track:'',level:'',savedOnly:false},forum:{query:'',category:''},notes:{},noteDrafts:{},step:1,errors:{},complete:false,reference:'',form:{name:'',email:'',role:'self',age:'',country:'',timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',guardian:false,course:'c01',language:lang,format:'unsure',goal:'',support:false,consent:false}};
 const metadata=[ [0,1,6],[0,1,6],[1,2,8],[1,2,8],[2,2,8],[2,2,12],[3,2,10],[3,3,10],[4,3,16],[4,3,14],[5,3,10],[5,4,24] ];
 const topicMeta=[{category:4,type:2,evidence:2},{category:0,type:1,evidence:1},{category:2,type:0,evidence:0},{category:3,type:1,evidence:1},{category:2,type:0,evidence:0},{category:1,type:2,evidence:2}];
 const ageCodes=['0-5','6-12','13-17','18-24','25-44','45-64','65+'];
 const roleCodes=['self','guardian','organization'];const formatCodes=['self','group','unsure'];
 let regionNames;let toastTimer;
 const icons={arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="M20 12H5m6-6-6 6 6 6"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',check:'<path d="m5 12 4 4L19 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/>',people:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',book:'<path d="M12 5C8 2 5 2 2 3v16c4-1 7 0 10 2 3-2 6-3 10-2V3c-3-1-6-1-10 2zm0 0v16"/>',spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'};
 function icon(name){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${['arrow','back'].includes(name)?'directional':''}">${icons[name]||icons.spark}</svg>`;}
 function mark(){return '';}
 const x=()=>TAI_EXPERIENCE.locales[state.lang];
 const cm=()=>TAI_COMMERCE.locales[state.lang];
 const ct=k=>e(cm()[k]);
 const curriculum=()=>TAI_CURRICULUM.locales[state.lang];
 const kt=k=>e(curriculum()[k]);
 const commerceState={annual:false,order:null,direction:'film'};
 const v=key=>TAI_OFFERS.labels[state.lang][key];
 const vt=key=>e(v(key));
 const taskState={};
 let launch,learning,effects,playground,v8Academics,v8Home,v8Community,lumo;
 function getLumo(){return lumo||(lumo=TAI_LUMO.create({lang:()=>state.lang,escape:e,icon}));}
 function v8Context(){return {lang:()=>state.lang,escape:e,icon,state,courses,topics,curriculum,content,x,t,cm,v,studyText,actionLink,notice,getPlayground,getEffects,getLumo,courseCard,publicBanner,getLaunch,notesList,topicResults,sampleTask};}
 function getAcademics(){return v8Academics||(v8Academics=TAI_V8_ACADEMICS.create(v8Context()));}
 function getV8Home(){return globalThis.TAI_V8_HOME?(v8Home||(v8Home=TAI_V8_HOME.create(v8Context()))):null;}
 let openForum=null;
 function getForum(){return globalThis.TAI_FORUM?(openForum||(openForum=TAI_FORUM.create({...v8Context(),legacy:getCommunity,notify,download:downloadText,rerender:()=>render({keepScroll:true})}))):null;}
 function getCommunity(){return globalThis.TAI_V8_COMMUNITY?(v8Community||(v8Community=TAI_V8_COMMUNITY.create(v8Context()))):null;}
 const at=k=>e(getAcademics().label(k));
 let catalogLimit=6;
 function getPlayground(){return playground||(playground=TAI_PLAYGROUND.create({lang:()=>state.lang,escape:e,icon}));}
 function getEffects(){return effects||(effects=TAI_EFFECTS.create({lang:()=>state.lang,escape:e,icon}));}
 function getLearning(){return learning||(learning=TAI_LEARNING.create({lang:()=>state.lang,escape:e,icon,onChange:()=>{if(['ai','ai-demo'].includes(state.route.page))render({keepScroll:true});}}));}
 function getLaunch(){return launch||(launch=TAI_LAUNCH.create({lang:()=>state.lang,escape:e,icon,onChange:()=>{const active=document.activeElement;const action=active?.dataset.launchAction;const value=active?.dataset.launchValue;render({keepScroll:true});if(action)Array.from(document.querySelectorAll('[data-launch-action]')).find(el=>el.dataset.launchAction===action&&el.dataset.launchValue===value)?.focus({preventScroll:true});}}));}
 function downloadText(name,body){const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function sampleTask(id){return curriculum().firstSampleTasks[id];}
 const taskCopy=()=>TAI_TASK_DRAFTS.labels(state.lang);
 function taskData(id){return taskState[id]||(taskState[id]=TAI_TASK_DRAFTS.open(id));}
 function canReviewTask(id,data){
  const draft=data.draft.trim();
  return !!draft&&!LANGUAGES.some(lang=>draft===TAI_V8_ACADEMICS.template(lang,id).trim()||(id==='c13'&&draft===TAI_V8_ACADEMICS.editorTemplate(lang,id)));
 }
 const unsavedTasks=new Set();
 const batchResults=new Map();
 const batchCopy={
  zh:['本次草稿保存结果','已保存','保存失败，请重试或下载草稿','另一页面已更改，请查看两份草稿','尚未保存','重试未保存的草稿'],
  en:['Draft saving results','Saved','Save failed. Retry or download your draft','Another tab made changes. Review both copies','Not saved yet','Retry unsaved drafts'],
  fr:['Enregistrement des brouillons','Enregistré','Échec. Réessayez ou téléchargez le brouillon','Un autre onglet a apporté des modifications. Vérifiez les deux copies','En attente','Réessayer les brouillons en attente'],
  es:['Guardado de borradores','Guardado','Error. Reintenta o descarga el borrador','Otra pestaña hizo cambios. Revisa ambas copias','Pendiente','Reintentar los borradores pendientes'],
  ru:['Сохранение черновиков','Сохранён','Не удалось сохранить. Повторите попытку или скачайте черновик','Другая вкладка внесла изменения. Сверьте обе копии','Ещё не сохранён','Повторить сохранение черновиков'],
  ar:['نتائج حفظ المسودات','تم الحفظ','تعذّر الحفظ. أعد المحاولة أو نزّل المسودة','أُجريت تغييرات في علامة تبويب أخرى. راجع النسختين','لم تُحفظ بعد','إعادة محاولة حفظ المسودات']
 };
 const hasTaskWork=(id,data)=>TAI_TASK_DRAFTS.hasData(data)||!!TAI_TASK_DRAFTS.previous(id);
 function persistTask(id,data,displaced){
  const result=TAI_TASK_DRAFTS.save(id,data,displaced);
  const rejected=result==='conflict'||result==='failed';
  const retained=hasTaskWork(id,rejected&&displaced!==undefined?taskState[id]:data);
  if(result==='saved'||result==='ready'||!retained)unsavedTasks.delete(id);
  else unsavedTasks.add(id);
  if(batchResults.has(id)){
   if(retained)batchResults.set(id,result==='ready'?'saved':result);
   else batchResults.delete(id);
  }
  return result;
 }
 function saveTask(){
  persistTask(state.route.id,taskData(state.route.id));
  syncTaskSaving();
 }
 function savePendingDrafts(retry=false){
  if(!retry){
   batchResults.clear();
   for(const [id,data] of Object.entries(taskState))if(hasTaskWork(id,data))batchResults.set(id,'off');
  }
  const enabled=TAI_TASK_DRAFTS.setEnabled(true);
  for(const [id,status] of batchResults){
   if(retry&&(status==='saved'||status==='conflict'))continue;
   if(enabled)persistTask(id,taskState[id]);
   else {batchResults.set(id,'failed');unsavedTasks.add(id);}
  }
  syncTaskSaving(!enabled);
 }
 function showBatchResults(){
  const panel=document.getElementById('task-save-batch');
  if(!panel)return;
  const copy=batchCopy[state.lang]||batchCopy.en;
  const labels={saved:1,failed:2,conflict:3,off:4};
  const rows=Array.from(batchResults,([id,result])=>{
   if(TAI_TASK_DRAFTS.details(id).status==='conflict'){result='conflict';batchResults.set(id,result);}
   const title=e(sampleTask(id).title);
   return `<li data-save-task="${id}" data-save-result="${result}">${result==='saved'?title:`<a href="#/task/${id}?settings=drafts">${title}</a>`} · ${e(copy[labels[result]])}</li>`;
  }).join('');
  panel.hidden=!rows;
  const list=panel.querySelector('ul');
  if(list.innerHTML!==rows)list.innerHTML=rows;
  document.getElementById('task-save-retry').hidden=!Array.from(batchResults.values()).some(s=>s==='off'||s==='failed');
 }
 window.addEventListener('beforeunload',event=>{
  if(unsavedTasks.size){event.preventDefault();event.returnValue='';}
 });
 function syncTaskSaving(failed=false){
  if(state.route.page!=='task')return;
  const id=state.route.id, info=TAI_TASK_DRAFTS.details(id), copy=taskCopy();
  const toggle=document.getElementById('task-local-save'), message=document.getElementById('task-save-status');
  if(!toggle||!message)return;
  const status=failed?'failed':info.status;
  toggle.checked=info.enabled;
  const labels={off:2,ready:3,saved:4,restored:5,failed:6,conflict:7};
  let note=copy[labels[status]??3];
  if((status==='saved'||status==='restored')&&info.updatedAt)note+=' · '+new Intl.DateTimeFormat(state.lang,{dateStyle:'short',timeStyle:'short'}).format(info.updatedAt);
  if(message.textContent!==note)message.textContent=note;
  document.getElementById('task-load-local').hidden=info.status!=='conflict';
  const recover=document.querySelector('[data-action="task-undo"]'), hint=document.getElementById('task-recovery-hint');
  const available=!!TAI_TASK_DRAFTS.previous(id);
  if(recover&&hint){recover.hidden=!available;hint.hidden=!available;}
  showBatchResults();
 }
 function taskSavingPanel(){
  const copy=taskCopy();
  return `<div class="task-save-options">
   <label><input type="checkbox" id="task-local-save" aria-describedby="task-save-privacy">${e(copy[1])}</label>
   <p class="help" id="task-save-privacy">${e(copy[9])}</p>
   <p class="help" id="task-save-status" role="status"></p>
   <button type="button" id="task-load-local" class="text-link" data-action="task-load-local" hidden>${e(copy[8])}</button>
   <div id="task-save-batch" hidden><div role="status"><strong>${e(batchCopy[state.lang][0])}</strong><ul></ul></div><button id="task-save-retry" type="button" class="text-link" data-action="task-save-retry" hidden>${e(batchCopy[state.lang][5])}</button></div>
   ${TAI_STUDY_DESK.editorSettings(state.lang,state.route.draftSettings)}
  </div>`;
 }
 function syncApplicationURL(){if(state.route.page!=='apply')return;const chosen=getApplication().selection();const hash=TAI_OFFERS.consultationUrl(chosen.plan,chosen.course);history.replaceState(null,'',location.pathname+location.search+hash);state.route=parseRoute(hash);}
 function syncTaskReview(){
  const id=state.route.id,d=taskData(id),canCheck=canReviewTask(id,d);
  const starter=document.querySelector('[data-action="task-template"]'), starterLabel=getAcademics().label(d.draft?'replaceTemplate':'template');
  if(starter.textContent!==starterLabel)starter.textContent=starterLabel;
  document.querySelectorAll('[data-task-check]').forEach(el=>{el.disabled=!canCheck;el.checked=d.checks.includes(Number(el.dataset.taskCheck));});
  document.getElementById('task-counter').textContent=TAI_PRACTICE.hasWork(d)&&!canCheck?taskCopy()[10]:TAI_PRACTICE.summary(state.lang,d,sampleTask(id).checks.length);
  document.querySelector('[data-action="task-download"]').disabled=!TAI_TASK_DRAFTS.hasData(d);
  const baseline=document.querySelector('[data-action="task-baseline"]');
  baseline.disabled=!TAI_PRACTICE.hasWork(d)||!!d.before;
  if(id==='c13')TAI_FILM_STUDIO.updateRevisionExample(state.lang,d,canCheck&&sampleTask(id).checks.every((_,index)=>d.checks.includes(index)),state.route.revisionExample);
 }
 function taskEditorStart(id,data){
  const copy=TAI_PRACTICE.editor(state.lang), recovery=TAI_TASK_RECOVERY.copy(state.lang);
  return `<h2><label for="task-draft-input">${vt('draft')}</label></h2>
   <div class="task-starter">
    <p id="task-starter-example"><strong>${e(copy.example)}</strong> · ${e(copy[id])}</p>
    <button type="button" class="text-link" data-action="task-template">${at(data.draft?'replaceTemplate':'template')}</button>
   </div>
   <textarea id="task-draft-input" maxlength="8000" rows="12" aria-describedby="task-starter-example task-draft-hint">${e(data.draft)}</textarea>
   <p class="help" id="task-draft-hint">${e(taskCopy()[11])}</p>
   <button type="button" class="btn secondary" data-action="task-undo" aria-describedby="task-recovery-hint" hidden>${e(recovery[4])}</button>
   <p class="help" id="task-recovery-hint" hidden>${e(recovery[5])}</p>`;
 }
 function publicTask(id){const task=sampleTask(id);const data=taskData(id);return `<main id="main" class="v8-academics" tabindex="-1"><div class="wrap page-head"><a class="text-link" href="#/public">${icon('back')}${ct('publicNav')}</a><p class="eyebrow">TAI / OPEN TASK · ${e(id.toUpperCase())}</p><h1>${e(task.title)}</h1><p id="source-${id}-outcome" tabindex="-1">${e(task.outcome)}</p><button type="button" data-action="task-edit" class="btn task-editor-jump">${e(taskCopy()[0])}${icon('arrow')}</button>${id==='c13'?`<a class="studio-inline" href="#/studio/c13">${e(studyText().studio)}${icon('arrow')}</a>`:''}</div><section class="wrap task-workspace section"><article><div class="notice" id="source-${id}-scope" tabindex="-1">${icon('info')}<p>${e(TAI_TASK_SCOPE.locales[state.lang][id==='c21'?'guardian':'adult'])}</p></div><section class="depth-source" id="source-${id}-step-1" tabindex="-1"><h2>${e(taskCopy()[12])} · ${e(TAI_PRACTICE.label(state.lang,0))}</h2><p>${e(task.steps[0])}</p><p class="help">${e(TAI_PRACTICE.label(state.lang,1))}</p></section><h2>${vt('steps')}</h2><ol class="task-steps" start="2">${task.steps.slice(1).map((step,i)=>`<li id="source-${id}-step-${i+2}" tabindex="-1">${e(step)}</li>`).join('')}</ol><h2 id="source-${id}-criteria" tabindex="-1">${vt('checks')}</h2><div class="task-checks">${task.checks.map((item,i)=>`<label><input type="checkbox" data-task-check="${i}" ${TAI_PRACTICE.hasWork(data)?'':'disabled'} ${data.checks.includes(i)?'checked':''}><span>${e(item)}</span></label>`).join('')}</div><p class="task-counter" id="task-counter" role="status">${e(TAI_PRACTICE.summary(state.lang,data,task.checks.length))}</p><p class="help">${e(TAI_PRACTICE.label(state.lang,12))}</p>${id==='c13'?TAI_FILM_STUDIO.revisionExample(state.lang,state.route.revisionExample):''}</article><aside class="task-draft"><details class="task-source-inline"><summary>${e(TAI_PRACTICE.label(state.lang,0))}</summary><p>${e(task.steps[0])}</p><button type="button" data-action="task-edit" class="text-link">${e(taskCopy()[0])}</button></details>${taskEditorStart(id,data)}${taskSavingPanel()}${id==='c13'?TAI_FILM_STUDIO.editorRubric(state.lang):''}${TAI_PRACTICE.record(state.lang,data,e)}<div class="form-actions"><button class="btn" data-action="task-download" ${TAI_PRACTICE.hasWork(data)?'':'disabled'}>${icon('download')}${vt('download')}</button><button class="btn secondary" data-action="task-reset">${at('resetAll')}</button></div><h3>${vt('next')}</h3>${id==='c13'?TAI_FILM_STUDIO.editorNavigation(state.lang,state.route.lesson):`<p>${e(task.next)}</p><div class="v8-task-next">${id==='c21'?actionLink(x().primary,'#/apply?course=c21',true):actionLink(t('navCourses'),'#/courses/'+id,true)}${id!=='c21'?actionLink(getAcademics().label('taskAI'),'#/ai?course='+id,true):''}</div>${id!=='c21'?`<p class="help">${at('taskTransferNote')}</p>`:''}`}</aside></section></main>`;}

 let videoTime=0,videoWasPlaying=false;
 const xt=k=>e(x()[k]);
 const lessonState={selected:null,checked:false,practice:''};
 let application;
 function getApplication(){return application||(application=TAI_APPLICATION.create({lang:()=>state.lang,courses,ui:t,escape:e,icon,regionName,changed:(id)=>{syncApplicationURL();render({keepScroll:true});if(id)document.getElementById(id)?.focus({preventScroll:true});}}));}
 function actionLink(label,href,secondary=false){return `<a class="btn${secondary?' secondary':''}" href="${href}">${e(label)}${icon('arrow')}</a>`;}
 function pathRows(){return `<div class="pathways">${x().paths.map((p,i)=>`<a class="pathway-row" href="#/apply?course=${p.courseId}"><span class="section-index">0${i+1}</span><h3>${e(p.title)}</h3><p>${e(p.body)}</p>${icon('arrow')}</a>`).join('')}</div>`;}
 function moduleRows(){return `<ol class="syllabus-list">${x().syllabus.map((m,i)=>`<li><span class="section-index">0${i+1}</span><div><h3>${e(m.title)}</h3><p>${e(m.body)}</p></div></li>`).join('')}</ol>`;}
 function sampleCard(){return `<div class="task-example"><div class="sample-meta"><span>TAI / OPEN CLASS</span><span>01</span></div><h3>${xt('sampleTitle')}</h3><p>${xt('sampleIntro')}</p><div class="task-before">${xt('samplePrompt')}</div><div class="task-after">${xt('sampleImproved')}</div>${actionLink(getAcademics().label('watch'),'#/lesson/c01')}</div>`;}

 function t(key,args={}){let value=TAI_UI[state.lang][key];if(typeof value==='string')for(const[k,v]of Object.entries(args))value=value.replaceAll('{'+k+'}',String(v));return value;}
 const text=(key,args)=>e(t(key,args));
 const content=()=>TAI_CONTENT.locales[state.lang];
 const courses=()=>curriculum().courses.map(c=>({...c,...TAI_CURRICULUM.courses.find(m=>m.id===c.id)}));
 const topics=()=>content().topics.map((topic,i)=>({...topic,...topicMeta[i],...(i===0?{title:x().caseTitle,body:x().caseIntro,type:1,evidence:1}:i===5?{type:0,evidence:0}:{})}));
 const courseName=id=>id==='family'?t('familyResources'):courses().find(c=>c.id===id)?.title||t('notProvided');
 const regionName=code=>{try{return regionNames.of(code)||code;}catch{return code;}};
 const btn=(label,href,secondary=false)=>`<a class="btn${secondary?' secondary':''}" href="${href}">${text(label)}${icon('arrow')}</a>`;
 function notice(key){return `<div class="notice">${icon('info')}<p>${text(key)}</p></div>`;}
 function brand(){return `<a class="brand" href="#/" aria-label="TAI Open Academy"><img class="brand-wordmark brand-wordmark-custom" src="assets/academy-wordmark.png" width="2000" height="800" alt=""><span class="brand-academy">Open Academy</span></a>`;}
 const studyCopy={
  zh:{desk:'我的学习',studio:'免费分镜课',intro:'跟着四节公开课，把一个短场景写成可以拍摄的分镜。',revise:'对照分镜量规修改',privacy:'打开“我的学习”可选择在本机记录课时，也可以随时清除课时记录。任务草稿在各任务的编辑器中管理。'},
  en:{desk:'My learning',studio:'Free storyboard lessons',intro:'Turn a short scene into a storyboard you can film in four open lessons.',revise:'Revise with the storyboard rubric',privacy:'In My learning you can save or clear lesson progress on this device. Manage task drafts in each task editor.'},
  fr:{desk:'Mon apprentissage',studio:'Cours de storyboard gratuit',intro:'En quatre leçons ouvertes, transformez une courte scène en storyboard prêt à tourner.',revise:'Réviser avec la grille du storyboard',privacy:'Dans Mon apprentissage, vous pouvez enregistrer ou effacer votre progression sur cet appareil. Gérez vos brouillons dans chaque exercice.'},
  es:{desk:'Mi aprendizaje',studio:'Curso gratuito de guion gráfico',intro:'Convierte una escena breve en un guion gráfico listo para rodar en cuatro lecciones abiertas.',revise:'Revisar con la rúbrica del guion gráfico',privacy:'En Mi aprendizaje puedes guardar o borrar el progreso de este dispositivo. Gestiona los borradores en el editor de cada ejercicio.'},
  ru:{desk:'Моё обучение',studio:'Бесплатные уроки раскадровки',intro:'За четыре открытых урока превратите короткую сцену в раскадровку для съёмки.',revise:'Доработать по критериям раскадровки',privacy:'В разделе «Моё обучение» можно сохранить или удалить прогресс на этом устройстве. Черновиками можно управлять в редакторе задания.'},
  ar:{desk:'تعلّمي',studio:'دروس مجانية في القصة المصوّرة',intro:'حوّل مشهداً قصيراً إلى لوحة قصة جاهزة للتصوير في أربعة دروس مفتوحة.',revise:'راجع عملك وفق معايير لوحة القصة',privacy:'من صفحة «تعلّمي» يمكنك حفظ تقدّم الدروس على هذا الجهاز أو مسحه. يمكنك إدارة كل مسودة من محرر تمرينها.'}
 };
 const studyText=()=>studyCopy[state.lang];
 function header(){const route=state.route.page;const nav=[['publicNav','public','lesson'],['navCourses','courses','course'],['frameworkNav','framework','framework'],['navForum','research','topic'],['membershipNav','membership','membership'],['ai','ai','ai']];return `<a class="skip-link" href="#main">${text('skip')}</a><header class="header"><div class="wrap header-inner">${brand()}<nav class="desktop-nav" aria-label="${text('menu')}">${nav.map(([k,p,detail])=>`<a href="#/${p}" class="${[p,detail].includes(route)?'active':''}" ${[p,detail].includes(route)?'aria-current="page"':''}>${e(cm()[k]||curriculum()[k]||v(k)||t(k))}</a>`).join('')}</nav><div class="header-tools"><label class="lang-control">${icon('globe')}<span class="sr-only">${text('language')}</span><select id="language-select" aria-label="${text('language')}">${LANGUAGES.map(l=>`<option value="${l}" ${state.lang===l?'selected':''}>${e(shortNames[l])}</option>`).join('')}</select></label><a class="btn small desk-link" href="#/study" ${route==='study'?'aria-current="page"':''}>${e(studyText().desk)}</a><button class="menu-btn" data-action="menu" aria-label="${text(state.menu?'close':'menu')}" aria-expanded="${state.menu}" aria-controls="mobile-navigation">${icon(state.menu?'close':'menu')}</button></div></div><nav id="mobile-navigation" class="mobile-nav ${state.menu?'open':''}" aria-label="${text('menu')}">${nav.map(([k,p])=>`<a href="#/${p}">${e(cm()[k]||curriculum()[k]||v(k)||t(k))}</a>`).join('')}<a href="#/study">${e(studyText().desk)}</a><a href="#/apply">${text('navApply')}</a></nav><span id="tai-read-progress" aria-hidden="true"></span></header>`;}
 function footer(){return `<footer class="footer"><div class="wrap"><div class="footer-top"><div>${brand()}<p>${xt('footerLine')}</p></div><div class="footer-links"><a href="#/study">${e(studyText().desk)}</a><a href="#/apply">${text('navApply')}</a><a href="#/status">${vt('status')}</a><a href="#/ai">${vt('ai')}</a><button data-action="info" data-kind="privacy">${text('privacy')}</button><button data-action="info" data-kind="terms">${text('terms')}</button><a class="text-link" href="#/about">${text('navAcademy')}${icon('arrow')}</a></div></div><div class="footer-bottom"><span>${text('copyright')} · ${text('footerNote')}</span><span class="prototype-label">${text('footerDemo')}</span></div></div></footer>`;}
 function courseCard(c){return getAcademics().courseCard(c);}

 function researchRows(){return `<div class="research-list">${topics().slice(0,3).map(c=>`<a class="research-row" href="#/research/${c.id}"><h3>${e(c.title)}</h3><span class="tag">${e(t('types')[c.type])}</span>${icon('arrow')}</a>`).join('')}</div>`;}
 function invitation(){return `<section class="wrap invitation"><div><h2>${xt('ctaTitle')}</h2><p>${xt('ctaBody')}</p></div>${actionLink(x().primary,'#/apply')}</section>`;}
 function home(){const upgraded=getV8Home()?.render();if(upgraded!==undefined&&upgraded!==null)return upgraded;return `<main id="main" tabindex="-1">${getEffects().renderHero({title:x().heroTitle,body:x().heroBody,primary:x().primary,secondary:x().secondary})}<div class="wrap language-strip"><p>${xt('globalTitle')}</p><div class="language-options">${LANGUAGES.map(l=>`<button data-action="language" data-lang="${l}" lang="${l}" class="${l===state.lang?'active':''}">${e(names[l])}</button>`).join('')}</div></div>${getPlayground().render()}<section class="wrap section"><div class="section-label"><span>01 / ${xt('pathsTitle')}</span></div><div class="section-head"><h2>${xt('pathsTitle')}</h2><p>${xt('pathsBody')}</p></div>${pathRows()}</section>${getLaunch().homeStrip()}${publicBanner()}<section class="featured-section"><div class="wrap featured-grid"><div class="featured-copy"><div class="section-label">02 / ${xt('featuredLabel')}</div><h2>${xt('featuredTitle')}</h2><p>${xt('featuredBody')}</p><div class="feature-meta"><span>L1</span><span>${text('hours',{count:6})}</span><span>${text('courseStatus')}</span></div>${actionLink(t('navCourses'),'#/courses/c01',true)}</div>${sampleCard()}</div></section><section class="wrap section"><div class="section-head"><div class="section-label">03 / ${text('navCourses')}</div>${btn('viewAll','#/courses')}</div><div class="course-grid">${[courses()[0],courses()[12],courses()[16]].map(courseCard).join('')}</div></section><section class="research-band"><div class="wrap"><div class="section-label">04 / TAI OPEN FORUM</div><div class="section-head"><h2>${xt('researchTitle')}</h2><p>${xt('researchBody')}</p></div>${researchRows()}${actionLink(x().caseLink,'#/research/t01',true)}</div></section>${invitation()}</main>`;}
 function about(){const upgraded=getCommunity()?.about();if(upgraded!==undefined&&upgraded!==null)return upgraded;return `<main id="main" tabindex="-1"><section class="wrap about-hero"><div><p class="eyebrow">${text('navAcademy')}</p><h1>${xt('aboutTitle')}</h1><p>${xt('aboutBody')}</p><div class="hero-actions">${actionLink(x().primary,'#/apply')}</div></div><img class="about-field" src="assets/neural-field.png" width="1672" height="941" alt=""></section><section class="wrap principles">${x().principles.map((p,i)=>`<article><span class="principle-number">0${i+1}</span><h3>${e(p.title)}</h3><p>${e(p.body)}</p></article>`).join('')}</section><section class="wrap section"><div class="section-head"><div><h2>${text('pathwayTitle')}</h2><p>${text('pathwayBody')}</p></div></div><div class="paths">${curriculum().agePathways.map(p=>`<a class="path" href="#/framework"><h3>${e(p.age)} · ${e(p.title)}</h3><p>${e(p.body)}</p>${icon('arrow')}</a>`).join('')}</div></section><section class="trust-section"><div class="wrap"><h2>${xt('trustTitle')}</h2><div class="trust-grid">${x().trustItems.map(p=>`<article><h3>${e(p.title)}</h3><p>${e(p.body)}</p></article>`).join('')}</div></div></section><section class="wrap section global-copy"><h2>${xt('globalTitle')}</h2><p>${xt('globalBody')}</p><div class="global-languages">${LANGUAGES.map(l=>`<button class="chip" data-action="language" data-lang="${l}">${e(names[l])}</button>`).join('')}</div></section>${invitation()}</main>`;}

 function catalogViews(){
  const modes=[['practice',TAI_OFFERS.sampleIds.length],['all',courses().length]];
  return `<div class="catalog-views" role="group" aria-label="${at('browseMode')}">${modes.map(([mode,count])=>`<button type="button" data-action="catalog-view" data-view="${mode}" aria-controls="catalog-results" aria-pressed="${state.filters.view===mode}">${at(mode==='practice'?'practiceView':'allView')} <bdi>(${count})</bdi></button>`).join('')}</div>`;
 }
 function catalogResults(){
  const entries=courses().map(c=>({...c,exercise:sampleTask(c.id)}));
  const matches=filterCourses(entries,{...state.filters,saved:state.saved});
  const found=state.filters.view==='practice'?matches.filter(c=>c.exercise):
   matches.sort((a,b)=>Number(!!b.exercise)-Number(!!a.exercise));
  const visible=found.slice(0,catalogLimit);
  const count=`${t('results',{count:found.length})} · ${getAcademics().label('showing')} ${visible.length}/${found.length}`;
  if(!found.length){
   if(matches.length){
    const single=matches.length===1;
    const href=single?'#/courses/'+matches[0].id:TAI.catalogHash({...state.filters,view:'all',show:''});
    const linkLabel=single?at('viewOutline')+' · '+e(matches[0].title):at('viewMatches')+' ('+matches.length+')';
    const total=getAcademics().label('practiceView')+' (0) · '+getAcademics().label('matchingOutlines')+' ('+matches.length+')';
    return {count:total,items:`<div class="empty"><h3>${at('noPractice')}</h3><a class="btn catalog-outline-fallback" href="${e(href)}">${linkLabel}${icon('arrow')}</a><button type="button" class="text-link" data-action="clear-filters">${text('clear')}</button></div>`};
   }
   const emptySaved=state.filters.savedOnly&&!state.saved.length;
   return {count,items:`<div class="empty"><h3>${emptySaved?at('savedEmpty'):text('noResults')}</h3><p>${emptySaved?at('savedHint'):text('noResultsBody')}</p><button class="btn secondary" data-action="clear-filters">${text('clear')}</button></div>`};
  }
  const cards=visible.map(c=>getAcademics().courseCard(c,state.filters.view)).join('');
  const more=visible.length<found.length?`<div class="v8-load-more"><button class="btn secondary" data-action="courses-more">${at('loadMore')} · ${found.length-visible.length}${icon('arrow')}</button></div>`:'';
  return {count,items:`<div class="course-grid">${cards}</div>${more}`};
 }
 function catalog(){
  const {count,items}=catalogResults();
  const showSaved=state.saved.length>0||state.filters.savedOnly;
  const savedFilter=`<button type="button" class="btn secondary ${state.filters.savedOnly?'is-saved':''}" data-action="saved-filter" aria-pressed="${state.filters.savedOnly}">${icon('bookmark')}${text('savedCourses')} (${state.saved.length})</button>`;
  const moreOpen=state.filters.level||state.filters.path||state.filters.access;
  return `<main id="main" class="v8-academics v8-catalog" tabindex="-1">
   <div class="wrap page-head"><p class="eyebrow">${text('curriculum')}</p><h1>${at('catalogTitle')}</h1><p>${at('catalogIntro')}</p></div>
   <section class="wrap section catalog-section"><h2 class="sr-only">${text('navCourses')}</h2>${catalogViews()}
    <div class="v8-catalog-toolbar${showSaved?' has-saved':''}">
     <label class="search-field">${icon('search')}<span class="sr-only">${text('search')}</span><input type="search" id="course-search" maxlength="200" placeholder="${text('searchPlaceholder')}" value="${e(state.filters.query)}" autocomplete="off"></label>
     <label class="v8-direction-select"><span class="sr-only">${vt('memberScope')}</span><select id="direction-filter"><option value="">${at('allDirections')}</option>${Object.entries(curriculum().directionNames).map(([id,title])=>`<option value="${e(id)}" ${state.filters.direction===id?'selected':''}>${e(title)}</option>`).join('')}</select></label>
     <label><span class="sr-only">${kt('ageLabel')}</span><select id="age-filter"><option value="">${at('allAges')}</option>${TAI_CURRICULUM.ageBands.map(a=>`<option value="${a}" ${state.filters.age===a?'selected':''}>${e(a)}</option>`).join('')}</select></label>
     ${showSaved?savedFilter:''}
    </div>
    <details class="v8-filter-details" ${moreOpen?'open':''}><summary>${at('filters')}</summary><div class="curriculum-filters">
     <label>${text('level')}<select id="level-filter"><option value="">${text('allLevels')}</option>${t('levels').map((v,i)=>`<option value="${i+1}" ${String(i+1)===state.filters.level?'selected':''}>L${i+1} · ${e(v)}</option>`).join('')}</select></label>
     <label>${kt('pathLabel')}<select id="path-filter"><option value="">${text('all')}</option>${Object.entries(curriculum().pathNames).map(([key,value])=>`<option value="${key}" ${state.filters.path===key?'selected':''}>${e(value)}</option>`).join('')}</select></label>
     <label>${at('availability')}<select id="access-filter"><option value="">${text('all')}</option>${(state.filters.view==='practice'?['free']:['free','member','studio']).map(a=>`<option value="${a}" ${state.filters.access===a?'selected':''}>${e(cm()[a==='free'?'freeLabel':a==='studio'?'cohortLabel':'memberLabel'])}</option>`).join('')}</select></label>
    </div>${showSaved?'':savedFilter}<p class="help">${kt('audienceNote')}</p></details>
    <p id="catalog-count" class="result-count" role="status" aria-atomic="true">${e(count)}</p><div id="catalog-results">${items}</div><div class="catalog-notice"><div class="notice">${icon('info')}<p>${e(getAcademics().filmCatalog().note)}</p></div></div>
   </section></main>`;
 }
 function courseDetail(id){
  const c=courses().find(c=>c.id===id);
  const flagship=id==='c01',film=id==='c13'?getAcademics().filmCatalog():null;
  const origin=history.state?.taiCatalogOrigin;
  const back=origin?.startsWith('#/')&&parseRoute(origin).page==='courses'?origin:TAI.catalogHash(state.filters.view?state.filters:{view:'all'});
  const openEntry=film?`<section class="catalog-open-entry" aria-label="${e(film.openLabel)}"><p>${e(film.forBeginners)}</p><div class="catalog-actions">${actionLink(film.studio,'#/studio/c13')}${actionLink(film.exercise,'#/task/c13',true)}</div></section>`:`<p>${e(c.description)}</p>`;
  return `<main id="main" class="v8-academics" tabindex="-1"><div class="wrap page-head"><a class="text-link" data-catalog-back href="${e(back)}">${icon('back')}${text('returnCourses')}</a><p class="eyebrow detail-eyebrow">${e(t('tracks')[c.track])}</p><h1>${e(c.title)}</h1>${openEntry}</div><div class="wrap course-detail"><article class="detail-copy">${film?`<h2>${e(film.planTitle)}</h2><p>${e(c.description)}</p>`:''}${getAcademics().artefact(c)}${flagship?`<h2>${xt('syllabusTitle')}</h2>${courseModuleRows(c)}<h2>${xt('outcomeTitle')}</h2><p>${xt('outcomeBody')}</p>${sampleCard()}<h2>${xt('supportTitle')}</h2><p>${xt('supportBody')}</p>`:`<h2>${kt('outcomesLabel')}</h2><p>${e(c.outcome)}</p><h2>${kt('modulesLabel')}</h2>${courseModuleRows(c)}<h2>${kt('deliveryLabel')}</h2><p>${e(c.delivery)}</p>`}<h2>${film?e(film.planPrerequisite):text('prerequisites')}</h2><p>${getAcademics().prerequisite(c)}</p><p class="help">${kt('productionNote')}</p></article><aside class="detail-side"><span class="status">${film?e(film.planTitle):at('readiness')}</span><dl><dt>${film?e(film.planLevel):text('level')}</dt><dd>L${c.level} · ${e(t('levels')[c.level-1])}</dd><dt>${film?e(film.planHours):at('estimated')}</dt><dd>${text('hours',{count:c.hours})}</dd></dl><p class="help">${at('hoursNote')}</p>${film?actionLink(cm().filmRecordedTitle+' · $79 / $399','#/membership',true):coursePurchase(c)}${actionLink(x().primary,`#/apply?course=${c.id}`,true)}<button class="btn secondary" data-action="save" data-id="${c.id}" aria-pressed="${state.saved.includes(c.id)}">${icon('bookmark')}${text(state.saved.includes(c.id)?'saved':'save')}</button><p class="help detail-help">${c.id==='c13'?xt('availability'):vt('candidate')}</p></aside></div></main>`;}
 function lesson(){return `<main id="main" class="v8-academics" tabindex="-1"><div class="wrap page-head"><a class="text-link" href="#/courses/c01">${icon('back')}${e(courseName('c01'))}</a><p class="eyebrow detail-eyebrow">TAI / OPEN CLASS · ${xt('minutesLabel')}</p><h1>${xt('sampleTitle')}</h1><p>${xt('sampleIntro')}</p></div><div class="wrap lesson-layout"><article class="lesson-content">${videoPlayer()}<div class="lesson-comparison"><div><span class="section-index">${at('original')}</span><p class="task-before">${xt('samplePrompt')}</p></div><div><span class="section-index">${at('improved')}</span><p class="task-after">${xt('sampleImproved')}</p></div></div><form id="lesson-form"><fieldset><legend>${xt('sampleQuestion')}</legend>${x().sampleChoices.map((choice,i)=>`<label class="quiz-option"><input type="radio" name="lesson-choice" value="${i}" ${lessonState.selected===i?'checked':''} required><span>${e(choice)}</span></label>`).join('')}</fieldset><button class="btn" type="submit">${xt('sampleCheck')}${icon('arrow')}</button></form>${lessonState.checked?`<div id="lesson-feedback" class="lesson-feedback ${TAI_V8_ACADEMICS.quizState(lessonState.selected,x().sampleCorrectIndex)}" role="status"><h3>${at(TAI_V8_ACADEMICS.quizState(lessonState.selected,x().sampleCorrectIndex))}</h3><p>${xt('sampleFeedback')}</p><p><strong>${e(x().sampleChoices[x().sampleCorrectIndex])}</strong></p></div>`:''}<div class="practice"><label for="practice-input"><h2>${xt('practiceLabel')}</h2></label><p class="help" id="practice-note-scope">${xt('practiceHint')}</p><textarea id="practice-input" maxlength="2000" aria-describedby="practice-note-scope" placeholder="${xt('practicePlaceholder')}">${e(lessonState.practice)}</textarea><button type="button" class="btn secondary" data-action="practice-download" ${lessonState.practice.trim()?'':'disabled'}>${xt('practiceDownload')}${icon('download')}</button></div></article><aside class="detail-side"><h3>${xt('outcomeTitle')}</h3><p>${xt('outcomeBody')}</p><div class="lesson-links">${actionLink(x().caseLink,'#/research/t01',true)}${actionLink(x().primary,'#/apply?course=c01')}</div></aside></div></main>`;}

 function topicResults(){const upgraded=getCommunity()?.topicResults();if(upgraded!==undefined&&upgraded!==null)return upgraded;const q=state.forum.query.trim().toLocaleLowerCase();const found=topics().filter(c=>(!q||(c.title+' '+c.body).toLocaleLowerCase().includes(q))&&(state.forum.category===''||c.category===Number(state.forum.category)));return `<p class="result-count" role="status">${text('results',{count:found.length})}</p><div class="forum-topics">${found.length?found.map(c=>`<a class="topic-row" href="#/research/${c.id}"><div class="topic-row-meta"><span>${e(t('forumCategories')[c.category])}</span><span>${e(t('types')[c.type])}</span></div><h3>${e(c.title)}</h3><p>${e(c.body)}</p><div class="topic-row-meta topic-bottom"><span>${text('editor')}</span><span>${text('reviewValue')}</span></div></a>`).join(''):`<div class="empty"><h3>${text('noResults')}</h3><p>${text('noResultsBody')}</p><button class="btn secondary" data-action="clear-topics">${text('clear')}</button></div>`}</div>`;}
 function research(){if(getForum())return getForum().research();const upgraded=getCommunity()?.research();if(upgraded!==undefined&&upgraded!==null)return upgraded;return `<main id="main" tabindex="-1"><div class="wrap page-head"><p class="eyebrow ltr">TAI OPEN FORUM</p><h1>${text('forumTitle')}</h1><p>${text('forumBody')}</p></div><div class="wrap">${getLaunch().forumNotice()}</div><section class="wrap forum-layout"><aside class="forum-sidebar"><div class="filter-chips" aria-label="${text('openFilters')}">${[t('allTopics'),...t('forumCategories')].map((v,i)=>`<button class="chip ${state.forum.category===(i===0?'':String(i-1))?'active':''}" data-action="topic-filter" data-category="${i===0?'':i-1}">${e(v)}</button>`).join('')}</div>${notice('rulesBody')}</aside><div><div class="catalog-tools"><label class="search-field">${icon('search')}<span class="sr-only">${text('searchTopics')}</span><input id="topic-search" type="search" value="${e(state.forum.query)}" placeholder="${text('searchTopics')}"></label></div><div id="topic-results">${topicResults()}</div></div></section></main>`;}
 function notesList(id){const upgraded=getCommunity()?.notesList(id);if(upgraded!==undefined&&upgraded!==null)return upgraded;return (state.notes[id]||[]).map(note=>`<div class="local-note"><small>${text('yourNote')}</small><p>${e(note)}</p></div>`).join('');}
 function topicDetail(id){if(getForum())return getForum().topicDetail(id);const upgraded=getCommunity()?.topicDetail(id);if(upgraded!==undefined&&upgraded!==null)return upgraded;const c=topics().find(c=>c.id===id);return `<main id="main" tabindex="-1"><div class="wrap page-head"><a class="text-link" href="#/research">${icon('back')}${text('returnForum')}</a><p class="eyebrow detail-eyebrow">${e(t('forumCategories')[c.category])}</p><h1 class="topic-heading">${e(c.title)}</h1><p>${text('editor')} · ${text('forumDemo')}</p></div><div class="wrap topic-layout"><article class="topic-article"><h2>${text('topicSummary')}</h2><p>${e(c.body)}</p>${id==='t01'?`<div class="case-example"><p class="task-before">${xt('samplePrompt')}</p><p class="task-after">${xt('sampleImproved')}</p></div><ol class="syllabus-list">${x().caseSteps.map((m,i)=>`<li><span class="section-index">0${i+1}</span><div><h3>${e(m.title)}</h3><p>${e(m.body)}</p></div></li>`).join('')}</ol><p class="case-result">${xt('caseResult')}</p><h2>${text('methodNote')}</h2><p>${xt('caseLimit')}</p>${actionLink(x().secondary,'#/lesson/c01',true)}`:`<h2>${text('methodNote')}</h2><p>${text('methodNoteBody')}</p>`}<section class="notes"><h2>${text('discussion')}</h2><form id="note-form" data-topic="${id}"><label class="sr-only" for="note-input">${text('discussion')}</label><textarea id="note-input" placeholder="${text('commentPlaceholder')}" maxlength="2000">${e(state.noteDrafts[id]||'')}</textarea><button class="btn" type="submit">${text('addNote')}${icon('arrow')}</button><p class="help">${text('noteHint')}</p></form><div id="notes-list">${notesList(id)}</div></section></article><aside class="evidence-box"><dl><dt>${text('topicType')}</dt><dd>${e(t('types')[c.type])}</dd><dt>${text('evidence')}</dt><dd>${e(t('evidenceValues')[c.evidence])}</dd><dt>${text('review')}</dt><dd>${text('reviewValue')}</dd></dl><button class="btn secondary" data-action="follow" data-id="${id}" aria-pressed="${state.following.includes(id)}">${icon(state.following.includes(id)?'check':'bookmark')}${text(state.following.includes(id)?'following':'follow')}</button></aside></div></main>`;}

 function apply(){return getApplication().html();}

 function courseModuleRows(c){return `<ol class="syllabus-list">${c.modules.map((title,i)=>`<li><span class="section-index">0${i+1}</span><div><h3>${e(title)}</h3></div></li>`).join('')}</ol>`;}
 function coursePurchase(c){return getAcademics().coursePurchase(c);}
 function publicBanner(){return `<section class="public-section"><div class="wrap public-banner"><div><div class="section-label">TAI OPEN CLASS</div><h2>${ct('publicHomeTitle')}</h2><p>${ct('publicHomeBody')}</p>${actionLink(cm().publicNav,'#/public',true)}</div><a class="video-poster" href="#/lesson/c01"><span>OPEN CLASS / 01 · 01:00</span><h3>${ct('lessonVideoTitle')}</h3><span>${at('watch')} ↗</span></a></div></section>`;}
 function publicCourses(){return `<main id="main" class="v8-academics" tabindex="-1"><div class="wrap page-head"><p class="eyebrow">TAI OPEN CLASS</p><h1>${ct('publicTitle')}</h1><p>${ct('publicBody')}</p><a class="text-link" href="#/studio/c13">${e(studyText().studio)}${icon('arrow')}</a></div><section class="wrap"><div class="public-task-grid v8-open-tasks">${TAI_OFFERS.sampleIds.map((id,i)=>{const task=sampleTask(id);return `<article class="task-card"><div class="v8-task-top"><span class="section-index">0${i+1}</span>${getAcademics().badge(courses().find(c=>c.id===id))}</div><h2>${e(task.title)}</h2><p>${e(task.outcome)}</p>${actionLink(v('task'),'#/task/'+id)}<p class="help">${e(task.next)}</p></article>`;}).join('')}</div><div class="public-banner v8-video-entry"><a class="video-poster" href="#/lesson/c01"><span>01:00 · ${at('watch')}</span><h2>${ct('lessonVideoTitle')}</h2><span>${icon('arrow')}</span></a><div><h2>${xt('sampleTitle')}</h2><p>${ct('lessonVideoNote')}</p>${actionLink(getAcademics().label('watch'),'#/lesson/c01',true)}</div></div></section></main>`;}
 function videoPlayer(){return `<section aria-label="${ct('lessonVideoTitle')}"><div class="lesson-video"><video id="open-class-video" controls playsinline preload="metadata" aria-label="${ct('lessonVideoTitle')}" poster="assets/open-class-poster.svg" src="assets/open-class-01.mp4"></video><div id="video-caption" class="video-caption">${e(cm().videoCues[0].text)}</div></div><div class="v8-video-state"><p id="video-state" role="status">${at('mediaLoading')}</p><button class="btn secondary" data-action="video-retry" hidden>${at('mediaRetry')}</button></div><div class="video-meta"><span>${ct('captionLabel')} · ${e(names[state.lang])}</span><span id="video-progress-text">${at('playback')} · 0%</span></div><progress id="video-progress" class="progress-track" max="60" value="0" aria-label="${at('playback')}"></progress><p class="help">${ct('lessonVideoNote')}</p><details class="transcript"><summary>${ct('transcriptLabel')}</summary><ol>${cm().videoCues.map(c=>`<li><b>00:${String(c.start).padStart(2,'0')}</b> ${e(c.text)}</li>`).join('')}</ol></details></section>`;}
 function bindVideo(){const video=document.getElementById('open-class-video');if(!video)return;const captions=video.addTextTrack('captions',names[state.lang],state.lang);for(const cue of cm().videoCues)captions.addCue(new VTTCue(cue.start,cue.end,cue.text));captions.mode='showing';const mediaStatus=(key,retry=false)=>{const status=document.getElementById('video-state'),button=document.querySelector('[data-action="video-retry"]');if(status)status.textContent=key==='playing'?cm().nowPlaying:getAcademics().label(key);if(button)button.hidden=!retry;};const update=()=>{videoTime=video.currentTime;const cue=cm().videoCues.find(c=>videoTime>=c.start&&videoTime<c.end)||cm().videoCues.at(-1);document.getElementById('video-caption').textContent=cue.text;document.getElementById('video-progress').value=Math.min(60,videoTime);document.getElementById('video-progress-text').textContent=getAcademics().label('playback')+' · '+Math.round(Math.min(60,videoTime)/60*100)+'%';};video.addEventListener('timeupdate',update);video.addEventListener('loadstart',()=>mediaStatus('mediaLoading'));video.addEventListener('loadeddata',()=>mediaStatus('mediaReady'));video.addEventListener('canplay',()=>mediaStatus(video.paused?'mediaReady':'playing'));video.addEventListener('playing',()=>mediaStatus('playing'));video.addEventListener('pause',()=>mediaStatus(video.ended?'mediaEnded':'mediaPaused'));video.addEventListener('ended',()=>mediaStatus('mediaEnded'));video.addEventListener('waiting',()=>mediaStatus('mediaWaiting'));video.addEventListener('stalled',()=>mediaStatus('mediaStalled',true));video.addEventListener('error',()=>mediaStatus('mediaError',true));video.addEventListener('loadedmetadata',()=>{if(videoTime)video.currentTime=Math.min(videoTime,video.duration||60);if(videoWasPlaying)video.play().catch(()=>{});update();});mediaStatus(video.error?'mediaError':video.readyState>=2?'mediaReady':'mediaLoading',!!video.error);}
 function membership(){const plans=cm().plans;return `<main id="main" class="v8-academics" tabindex="-1"><div class="wrap page-head"><p class="eyebrow">TAI / LEARNING ACCESS</p><h1>${ct('membershipTitle')}</h1><p>${e(TAI_OFFERS.publicAccess[state.lang].membership)}</p>${actionLink(TAI_OFFERS.publicAccess[state.lang].film,'#/studio/c13')}</div><section class="wrap section pricing-section"><div class="notice pricing-note">${icon('info')}<p>${ct('proposalNotice')}</p></div>${getAcademics().pilotScope()}<div class="pilot-pricing"><article class="price-card"><span class="eyebrow">01 / OPEN</span><h2>${e(plans[0].name)}</h2><div class="price"><bdi>$0</bdi><small>${ct('freeLabel')}</small></div><p>${e(plans[0].tagline)}</p><ul>${plans[0].features.map(f=>`<li>${e(f)}</li>`).join('')}</ul>${actionLink(v('task'),'#/public')}</article><article class="price-card featured"><span class="eyebrow">02 / FILM PILOT</span><h2>${ct('filmRecordedTitle')}</h2><div class="price"><bdi>$79</bdi><small>USD · ${ct('pilotLabel')}</small></div><p>${ct('filmRecordedBody')}</p><button class="btn" data-action="choose-plan" data-plan="recorded" data-course="c13">${vt('pilotPreview')}${icon('arrow')}</button>${actionLink(v('task'),'#/task/c13',true)}</article><article class="price-card"><span class="eyebrow">03 / GUIDED PILOT</span><h2>${e(plans.find(p=>p.id==='studio').name)}</h2><div class="price"><bdi>$399</bdi><small>USD · ${ct('pilotLabel')}</small></div><p>${vt('pilotIncludes')}</p><ul>${cm().mentorBenefits.map(f=>`<li>${e(f)}</li>`).join('')}</ul><button class="btn secondary" data-action="choose-plan" data-plan="mentor" data-course="c13">${vt('pilotPreview')}${icon('arrow')}</button></article></div><div class="direction-membership"><div><p class="v8-preview-label">${at('memberPreview')}</p><span class="eyebrow">04 / DIRECTION MEMBERSHIP</span><h2>${e(plans.find(p=>p.id==='member').name)}</h2><p>${vt('memberNote')}</p><p class="help">${ct('priceLadder')}</p></div><div class="membership-config"><label for="member-direction">${vt('memberScope')}</label><select id="member-direction">${TAI_CURRICULUM.candidateDirections.map(({id})=>`<option value="${e(id)}" ${commerceState.direction===id?'selected':''}>${e(curriculum().directionNames[id])}</option>`).join('')}</select><div class="membership-toggle" role="group" aria-label="${ct('membershipNav')}"><button data-action="billing" data-period="monthly" class="${commerceState.annual?'':'active'}" aria-pressed="${!commerceState.annual}">${ct('monthly')}</button><button data-action="billing" data-period="annual" class="${commerceState.annual?'active':''}" aria-pressed="${commerceState.annual}">${ct('annual')}</button></div><p class="member-selection" aria-live="polite">${e(curriculum().directionNames[commerceState.direction])} · ${commerceState.annual?ct('annual'):ct('monthly')}</p><strong class="pending-price">${vt('noPrice')}</strong>${actionLink(t('navCourses'),'#/courses?direction='+commerceState.direction,true)}</div></div>${getAcademics().membershipScope(commerceState.direction)}<p class="help pricing-note">${vt('quoteTax')}</p><h2>${ct('compareTitle')}</h2>${getAcademics().comparison()}<h2>${ct('faqTitle')}</h2><div class="faq-list">${cm().faq.map(f=>`<details><summary>${e(f.q)}</summary><p>${e(f.a)}</p></details>`).join('')}</div></section></main>`;}
 function openCheckout(plan,course){const quote=TAI_OFFERS.quote(plan,course);if(!quote)return;commerceState.order=quote;const name=plan==='recorded'?cm().filmRecordedTitle:cm().plans.find(p=>p.id==='studio').name;const dialog=document.getElementById('info-dialog');dialog.innerHTML=`<div class="dialog-heading"><h2 id="dialog-title">${vt('pilotPreview')}</h2><button class="icon-btn" data-action="close-dialog" aria-label="${text('close')}">${icon('close')}</button></div><p class="notice">${vt('quoteNotice')}</p><div class="checkout-summary"><h3>${e(name)}</h3><p>${e(courseName(course))}</p><strong><bdi>$${quote.amount} USD</bdi></strong><p>${plan==='mentor'?vt('pilotIncludes'):ct('filmRecordedBody')}</p>${plan==='mentor'?`<a class="text-link" href="#/task/c13?example=revision">${e(TAI_OFFERS.publicAccess[state.lang].reviewExample)}</a>`:''}</div><p>${vt('quoteTax')}</p><div class="checkout-actions"><button class="btn" data-action="quote-download">${icon('download')}${at('downloadPlan')}</button>${actionLink(TAI_OFFERS.publicAccess[state.lang].pathway,TAI_OFFERS.consultationUrl(plan,course),true)}</div>`;dialog.showModal();}
 function framework(){return getAcademics().framework();}

 function notfound(){const upgraded=getCommunity()?.notfound();if(upgraded!==undefined&&upgraded!==null)return upgraded;return `<main id="main" class="wrap section empty" tabindex="-1"><h1>${text('notFound')}</h1>${btn('homeReturn','#/')}</main>`;}
 function render({focus=false,keepScroll=false}={}){
  const currentVideo=document.getElementById('open-class-video');if(currentVideo){videoTime=currentVideo.currentTime;videoWasPlaying=state.route.page==='lesson'&&!currentVideo.paused;}else{videoWasPlaying=false;}
  const scroll=window.scrollY;document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='ar'?'rtl':'ltr';regionNames=new Intl.DisplayNames([state.lang],{type:'region'});
  const r=state.route;if(['ai','ai-demo'].includes(r.page)&&r.course)getLearning().setCourse?.(r.course);const pages={home,about,privacy:privacyPage,study:()=>TAI_STUDY_DESK.render(state.lang),studio:()=>TAI_FILM_STUDIO.render(state.lang,r.lesson),courses:catalog,research,apply,lesson,public:publicCourses,membership,framework,status:()=>`<main id="main" class="wrap" tabindex="-1">${getLaunch().renderStatus()}</main>`,ai:()=>`<main id="main" class="wrap" tabindex="-1">${getLearning().render()}</main>`,'ai-demo':()=>`<main id="main" class="wrap" tabindex="-1">${getLearning().render()}</main>`,notfound};const page=r.page==='task'?publicTask(r.id):r.page==='course'?courseDetail(r.id):r.page==='topic'?topicDetail(r.id):(pages[r.page]||notfound)();
  getEffects().destroy();
  getV8Home()?.destroy();
  lumo?.destroy();openForum?.destroy();
  getPlayground().destroy();
  document.getElementById('app').innerHTML=header()+page+footer()+(r.page==='home'?getLumo().renderShell():'');
  bindVideo();
  if(r.page==='studio'){
   TAI_FILM_STUDIO.bind(state.lang,downloadText);
   globalThis.TAI_FILM_SAMPLE?.bind(state.lang);
  }
  if(r.page==='task'){syncTaskReview();syncTaskSaving();}
  getEffects().mount();
  getPlayground().mount();
  if(r.page==='home'){getV8Home()?.mount();getLumo().mount();}
  if(['research','topic'].includes(r.page))getForum()?.mount();
  if(['ai','ai-demo'].includes(r.page))getLearning().afterRender();
  for(const key of ['guardian','consent']){if(!state.errors[key])continue;const field=document.getElementById('f-'+key);const error=field?.parentElement.nextElementSibling;if(field&&error?.classList.contains('error-message')){error.id='error-'+key;field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',error.id);}}
  const title=r.page==='studio'?(r.lesson?TAI_FILM_STUDIO.lessonTitle(state.lang,r.lesson):studyText().studio):r.page==='study'?studyText().desk:r.page==='course'?courseName(r.id):r.page==='topic'?topics().find(t=>t.id===r.id)?.title:r.page==='status'?v('status'):['ai','ai-demo'].includes(r.page)?v('ai'):r.page==='task'?sampleTask(r.id).title:r.page==='home'?'':r.page==='lesson'?x().sampleTitle:r.page==='public'?cm().publicNav:r.page==='membership'?cm().membershipNav:r.page==='framework'?curriculum().frameworkNav:t({about:'navAcademy',privacy:'privacy',courses:'navCourses',research:'navForum',apply:'navApply',notfound:'notFound'}[r.page]||'navHome');document.title=(title?title+' · ':'')+'TAI Open Academy';
  if(focus)document.getElementById('main')?.focus({preventScroll:true});if(keepScroll)window.scrollTo({top:scroll,behavior:'instant'});
 }
 function notify(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3300);}
 function changeLanguage(l){if(!LANGUAGES.includes(l))return;const focusId=document.activeElement?.id;const focusLang=document.activeElement?.dataset.lang;state.lang=l;storage.set('lang',l);const url=new URL(location.href);url.searchParams.set('lang',l);history.replaceState(history.state,'',url.pathname+url.search+url.hash);state.menu=false;render({keepScroll:true});if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});else if(LANGUAGES.includes(focusLang))document.querySelector(`[data-action="language"][data-lang="${focusLang}"]`)?.focus({preventScroll:true});}
 // Keep the position on the catalog history entry, so a new catalog visit starts fresh.
 let catalogDeparture=null;
 document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  const link=event.target.closest('a[href]');
  if(!link||link.target&&link.target!=='_self')return;
  if(link.hasAttribute('data-catalog-back')&&history.state?.taiCatalogOrigin===link.hash){
   event.preventDefault();history.back();return;
  }
  if(state.route.page!=='courses'||!link.closest('#catalog-results .v8-course-card, #catalog-results .catalog-outline-fallback'))return;
  const mark={href:link.hash,top:link.getBoundingClientRect().top,hash:location.hash};
  history.replaceState({...history.state,taiCatalogCard:mark},'');
  catalogDeparture={from:location.hash,to:link.hash};
 },true);
 function recordCatalogArrival(){
  const trip=catalogDeparture;catalogDeparture=null;
  if(trip&&state.route.page==='courses'&&location.hash===trip.to){
   const listDestination=parseRoute(trip.to).page==='courses';
   const destinationState=listDestination?{taiCatalogResults:true}:{taiCatalogOrigin:trip.from};
   history.replaceState({...history.state,...destinationState},'');
  }
 }
 function restoreCatalogPosition(){
  if(state.route.page!=='courses')return false;
  const mark=history.state?.taiCatalogCard;
  if(mark?.hash!==location.hash||!Number.isFinite(mark.top)){
   if(!history.state?.taiCatalogResults)return false;
   const first=document.querySelector('#catalog-results .course-card-link');
   if(!first)return false;
   first.focus({preventScroll:true});
   first.scrollIntoView({block:'center',behavior:'instant'});
   return true;
  }
  const link=Array.from(document.querySelectorAll('#catalog-results a')).find(item=>item.hash===mark.href);
  if(!link)return false;
  link.focus({preventScroll:true});
  window.scrollTo({top:scrollY+link.getBoundingClientRect().top-mark.top,behavior:'instant'});
  return true;
 }
 function restoreCatalogFilters(){
  const r=state.route;
  const legacyFilters=r.query||r.track||r.level||r.savedOnly||r.age||r.path||r.access||r.direction;
  state.filters={query:r.query||'',track:r.track||'',level:r.level||'',savedOnly:!!r.savedOnly,age:r.age||'',path:r.path||'',access:r.access||'',direction:r.direction||'',view:r.view||(legacyFilters?'all':'practice'),show:r.show||''};
  catalogLimit=Number(r.show)||6;
  // Older links may combine a planned-access filter with the open-exercise view.
  if(r.view==='practice'&&['studio','member'].includes(r.access)){
   state.filters.view='all';
   syncCatalogURL(false,true);
  }
 }
 function syncCatalogURL(push=false,keepLimit=false){
  if(state.route.page!=='courses')return;
  if(!keepLimit)catalogLimit=6;
  state.filters.show=catalogLimit>6?String(catalogLimit):'';
  const hash=TAI.catalogHash(state.filters);
  if(location.hash!==hash)history[push?'pushState':'replaceState'](null,'',location.pathname+location.search+hash);
  state.route=parseRoute(hash);
 }
 function focusTaskEditor(){
  const editor=document.getElementById('task-draft-input');
  if(!editor)return;
  editor.focus({preventScroll:true});
  const start=editor.value.trim()?editor:document.querySelector('.task-starter');
  start.scrollIntoView({block:'start',behavior:'instant'});
 }
 function focusTaskSource(){
  if(state.route.page!=='task')return;
  const target=state.route.source?document.getElementById('source-'+state.route.source):
   state.route.revisionExample?document.querySelector('#task-revision-example summary'):
   state.route.draftSettings?document.getElementById('task-local-save'):null;
  if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});}
  else if(state.route.resume)focusTaskEditor();
 }
 function updateResults(kind){
  if(kind==='courses'){
   const {count,items}=catalogResults();
   document.getElementById('catalog-count').textContent=count;
   document.getElementById('catalog-results').innerHTML=items;
  }else document.getElementById('topic-results').innerHTML=topicResults();
 }
 function privacyContent(standalone=false){
  const access=TAI_OFFERS.publicAccess[state.lang];
  const task=TAI_TASK_DRAFTS.savingState().id||TAI_TASK_DRAFTS.latest()?.id||'c13';
  const links=[{href:'#/task/'+task+'?settings=drafts',label:access.draftSettings},
   {href:'#/study',label:access.study},{href:'#/ai',label:access.examples}];
  const details=getCommunity()?.privacy(links,standalone)||
   `<p>${text('privacyBody')}</p><div class="form-actions">${links.map(({label,href})=>actionLink(label,href,true)).join('')}</div>`;
  return `${details}<button class="btn secondary" data-action="clear-local">${text('clearLocal')}</button>`;
 }
 function privacyPage(){
  return `<main id="main" class="wrap section privacy-page" tabindex="-1"><h1>${text('privacy')}</h1>${privacyContent(true)}</main>`;
 }
 function openInfo(kind){const dialog=document.getElementById('info-dialog');dialog.innerHTML=`<div class="dialog-heading"><h2 id="dialog-title">${text(kind)}</h2><button class="icon-btn" data-action="close-dialog" aria-label="${text('close')}">${icon('close')}</button></div>${kind==='privacy'?privacyContent():`<p>${text(kind+'Body')}</p>`}`;dialog.showModal();}

 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&state.menu&&!event.defaultPrevented&&!document.querySelector('dialog[open]')){event.preventDefault();state.menu=false;render({keepScroll:true});document.querySelector('.menu-btn')?.focus({preventScroll:true});}
 });
 document.addEventListener('click',event=>{
  if(getV8Home()?.handleClick?.(event.target))return;
  if(getEffects().handleClick(event.target))return;
  if(getPlayground().handleClick(event.target))return;
  if(learning?.handleClick(event.target))return;
  if(launch?.handleClick(event.target))return;
  if(application?.handle('click',event))return;
  if(event.target.closest('.skip-link')){event.preventDefault();const main=document.getElementById('main');main.focus({preventScroll:true});main.scrollIntoView({block:'start'});return;}
  const sameRouteLink=event.target.closest('#info-dialog a[href^="#/"]');
  if(sameRouteLink?.hash===location.hash&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){
   event.preventDefault();
   document.getElementById('info-dialog').close();
   if(state.route.draftSettings)focusTaskSource();
   else {const main=document.getElementById('main');main.focus({preventScroll:true});main.scrollIntoView({block:'start'});}
   return;
  }
  const control=event.target.closest('[data-action]');if(!control)return;const action=control.dataset.action;const id=control.dataset.id;
  if(getCommunity()?.handleAction?.(action,control,event))return;
  if(action==='v8-goal'){getAcademics().setGoal(control.dataset.goal);render({keepScroll:true});document.querySelector('[data-goal="'+control.dataset.goal+'"]')?.focus({preventScroll:true});return;}
  if(action==='task-compare-original'&&state.route.page==='task'&&state.route.id==='c13'){
   const original=document.querySelector('.depth-before');
   if(original){original.open=true;const summary=original.querySelector('summary');summary.focus({preventScroll:true});summary.scrollIntoView({block:'center'});}
   return;
  }
  if((action==='task-edit'||action==='task-revise-shot')&&state.route.page==='task'){
   if(action==='task-revise-shot'&&state.route.id==='c13'){
    const d=taskData('c13');
    if(TAI_PRACTICE.hasWork(d)&&!d.before){d.before=d.draft;saveTask();render({keepScroll:true});}
   }
   const disclosure=control.closest('.task-source-inline');if(disclosure)disclosure.open=false;
   focusTaskEditor();return;
  }
  if(action==='task-save-retry'&&state.route.page==='task'){savePendingDrafts(true);return;}
  if(action==='task-load-local'&&state.route.page==='task'){
   const id=state.route.id;
   const saved=TAI_TASK_DRAFTS.accept(id,taskData(id));
   if(!saved){syncTaskSaving(true);return;}
   taskState[id]=saved;
   if(batchResults.has(id)){
    if(TAI_TASK_DRAFTS.details(id).status==='failed')batchResults.set(id,'failed');
    else if(hasTaskWork(id,taskState[id]))batchResults.set(id,'saved');
    else batchResults.delete(id);
   }
   unsavedTasks.delete(id);
   render({keepScroll:true});document.getElementById('task-draft-input')?.focus({preventScroll:true});return;
  }
  if(state.route.page==='task'&&['task-reset','task-template','task-undo'].includes(action)){
   const id=state.route.id;
   const change=TAI_TASK_RECOVERY.prepare(action,id,state.lang,taskData(id));
   if(!change)return;
   const status=persistTask(id,change.next,change.displaced);
   if(status==='conflict'||status==='failed'){syncTaskSaving();return;}
   taskState[id]=change.next;
   render({keepScroll:true});document.getElementById('task-draft-input')?.focus({preventScroll:true});return;
  }
  if(action==='catalog-view'){
   const view=control.dataset.view;
   if((view!=='all'&&view!=='practice')||view===state.filters.view)return;
   state.filters.view=view;
   if(view==='practice'&&state.filters.access!=='free')state.filters.access='';
   syncCatalogURL(true);render({keepScroll:true});
   document.querySelector(`[data-action="catalog-view"][data-view="${view}"]`)?.focus({preventScroll:true});
   return;
  }
  if(action==='courses-more'){const firstNew=catalogLimit;catalogLimit+=6;syncCatalogURL(false,true);updateResults('courses');document.querySelectorAll('.course-card-link')[firstNew]?.focus();return;}
  if(action==='billing'){commerceState.annual=control.dataset.period==='annual';render({keepScroll:true});document.querySelector(`[data-action="billing"][data-period="${control.dataset.period}"]`)?.focus({preventScroll:true});return;}
  if(action==='task-baseline'&&state.route.page==='task'){const d=taskData(state.route.id);if(TAI_PRACTICE.hasWork(d)&&!d.before){d.before=d.draft;saveTask();render({keepScroll:true});document.getElementById('task-draft-input')?.focus({preventScroll:true});notify(TAI_PRACTICE.label(state.lang,9));}return;}
  if(action==='task-download'&&state.route.page==='task'){const id=state.route.id;const task=sampleTask(id);const d=taskData(id);downloadText('TAI-'+id+'-draft.txt',TAI_PRACTICE.exportText(state.lang,task,d));unsavedTasks.delete(id);return;}
  if(action==='quote-download'&&commerceState.order){const q=commerceState.order;downloadText('TAI-pilot-preview.txt','TAI Open Academy\n'+v('quoteNotice')+'\n'+(q.kind==='recorded'?cm().filmRecordedTitle:cm().plans.find(p=>p.id==='studio').name)+'\n'+courseName(q.courseId)+'\n'+v('pilotScopeNotice')+'\nUSD '+q.amount+'\n'+(q.kind==='mentor'?v('pilotIncludes'):cm().filmRecordedBody)+'\n'+v('quoteTax'));return;}
  if(action==='choose-plan'){openCheckout(control.dataset.plan,control.dataset.course);return;}
  if(action==='video-retry'){const video=document.getElementById('open-class-video');if(video){video.load();video.focus({preventScroll:true});}return;}
  if(action==='practice-download'&&state.route.page==='lesson'){if(lessonState.practice.trim())downloadText('TAI-c01-note.txt',lessonState.practice);return;}
  if(action==='menu'){state.menu=!state.menu;render({keepScroll:true});document.querySelector('.menu-btn')?.focus();}
  else if(action==='language')changeLanguage(control.dataset.lang);
  else if(action==='save'){state.saved=state.saved.includes(id)?state.saved.filter(v=>v!==id):[...state.saved,id];storage.set('saved',state.saved);render({keepScroll:true});notify(t(state.saved.includes(id)?'saved':'save'));(document.querySelector(`[data-action="save"][data-id="${id}"]`)||document.querySelector('[data-action="saved-filter"]')||document.getElementById('main'))?.focus({preventScroll:true});}
  else if(action==='track'){state.filters.track=control.dataset.track;syncCatalogURL(true);render({keepScroll:true});document.querySelector(`[data-action="track"][data-track="${state.filters.track}"]`)?.focus({preventScroll:true});}
  else if(action==='saved-filter'){state.filters.savedOnly=!state.filters.savedOnly;syncCatalogURL(true);render({keepScroll:true});document.querySelector('[data-action="saved-filter"]')?.focus({preventScroll:true});}
  else if(action==='clear-filters'){state.filters={view:state.filters.view,query:'',track:'',level:'',savedOnly:false};syncCatalogURL(true);render({keepScroll:true});document.getElementById('course-search')?.focus();}
  else if(action==='topic-filter'){state.forum.category=control.dataset.category;render({keepScroll:true});document.querySelector(`[data-action="topic-filter"][data-category="${state.forum.category}"]`)?.focus({preventScroll:true});}
  else if(action==='clear-topics'){state.forum={query:'',category:''};render({keepScroll:true});document.getElementById('topic-search')?.focus();}
  else if(action==='follow'){state.following=state.following.includes(id)?state.following.filter(v=>v!==id):[...state.following,id];storage.set('following',state.following);render({keepScroll:true});document.querySelector('[data-action="follow"]')?.focus({preventScroll:true});}
  else if(action==='previous'||action==='edit-step'){state.step=action==='previous'?state.step-1:Number(control.dataset.step);state.errors={};render({keepScroll:true});document.querySelector('.form-shell h2')?.scrollIntoView({block:'nearest'});document.querySelector('.form-shell select,.form-shell input')?.focus({preventScroll:true});}
  else if(action==='info'){
   const kind=control.dataset.kind, route=location.hash;
   const pending=kind==='privacy' && TAI_ROUTE_ASSETS.prepare('privacy');
   const show=()=>{if(location.hash===route && !document.getElementById('info-dialog').open)openInfo(kind);};
   if(pending)pending.then(show,show);else show();
  }
  else if(action==='close-dialog')document.getElementById('info-dialog').close();
  else if(action==='clear-local'){state.saved=[];state.following=[];for(const k of ['lang','saved','following'])try{localStorage.removeItem('tai-'+k);}catch{}document.getElementById('info-dialog').close();render({keepScroll:true});notify(t('cleared'));}
  else if(action==='restart')getApplication().reset();

 });
 document.addEventListener('input',event=>{
  if(getEffects().handleInput(event.target))return;
  if(getPlayground().handleInput(event.target))return;
  if(learning?.handleInput(event.target))return;
  if(launch?.handleInput(event.target))return;
  if(event.target.id==='task-draft-input'){const d=taskData(state.route.id);d.draft=event.target.value;d.checks=[];syncTaskReview();saveTask();return;}
  if(event.target.dataset.taskEvidence&&state.route.page==='task'){const key=event.target.dataset.taskEvidence;if(['reference','reason'].includes(key)){taskData(state.route.id)[key]=event.target.value;syncTaskReview();saveTask();}return;}
  if(application?.handle('input',event))return;
  const el=event.target;if(el.id==='practice-input'){lessonState.practice=el.value;document.querySelector('[data-action="practice-download"]').disabled=!el.value.trim();return;}if(el.id==='course-search'){state.filters.query=el.value;syncCatalogURL();updateResults('courses');}
  else if(el.id==='topic-search'){state.forum.query=el.value;updateResults('research');}
  else if(el.id==='note-input'){state.noteDrafts[state.route.id]=el.value;}
  else if(el.dataset.field){state.form[el.dataset.field]=el.type==='checkbox'?el.checked:el.value;}
 });
 document.addEventListener('change',event=>{
  if(learning?.handleChange(event.target))return;
  if(application?.handle('change',event))return;
  const el=event.target;
  if(el.id==='task-local-save'&&state.route.page==='task'){
   const requested=el.checked;
   if(!requested&&!window.confirm(taskCopy()[9])){syncTaskSaving();return;}
   if(requested)savePendingDrafts();
   else {
    batchResults.clear();
    if(!TAI_TASK_DRAFTS.setEnabled(false)){syncTaskSaving(true);return;}
    for(const [id,data] of Object.entries(taskState))if(TAI_TASK_DRAFTS.hasData(data))unsavedTasks.add(id);
    syncTaskSaving();
   }
   return;
  }
  if(el.hasAttribute('data-task-check')&&state.route.page==='task'){const d=taskData(state.route.id);const i=Number(el.dataset.taskCheck);if(!canReviewTask(state.route.id,d)){el.checked=false;return;}d.checks=el.checked?[...new Set([...d.checks,i])]:d.checks.filter(n=>n!==i);syncTaskReview();saveTask();return;}
  if(el.id==='member-direction'&&TAI_CURRICULUM.candidateDirections.some(d=>d.id===el.value)){commerceState.direction=el.value;render({keepScroll:true});document.getElementById('member-direction')?.focus();return;}
  if(el.name==='lesson-choice'){lessonState.selected=Number(el.value);lessonState.checked=false;return;}if(el.id==='language-select')changeLanguage(el.value);
  else if(['age-filter','path-filter','access-filter','direction-filter'].includes(el.id)){state.filters[el.id.split('-')[0]]=el.value;syncCatalogURL(true);updateResults('courses');}
  else if(el.id==='level-filter'){state.filters.level=el.value;syncCatalogURL(true);updateResults('courses');}
  else if(el.dataset.field){const key=el.dataset.field;state.form[key]=el.type==='checkbox'?el.checked:el.value;delete state.errors[key];if(key==='age'||key==='role'){if(state.form.age==='0-5')state.form.course='family';else if(state.form.course==='family')state.form.course='c01';state.form.guardian=false;render({keepScroll:true});document.getElementById('f-'+key)?.focus({preventScroll:true});}}
 });
 document.addEventListener('submit',event=>{
  if(learning?.handleSubmit(event))return;
  if(application?.handle('submit',event))return;
  event.preventDefault();const form=event.target;
  if(form.id==='lesson-form'){lessonState.checked=true;render({keepScroll:true});document.getElementById('lesson-feedback')?.scrollIntoView({block:'nearest'});return;}
  if(form.id==='note-form'){const id=form.dataset.topic;const note=(state.noteDrafts[id]||'').trim();if(!note){notify(t('noteEmpty'));return;}state.notes[id]=[...(state.notes[id]||[]),note.slice(0,2000)];state.noteDrafts[id]='';document.getElementById('notes-list').innerHTML=notesList(id);document.getElementById('note-input').value='';notify(t('noteAdded'));return;}

 });
 window.addEventListener('storage',event=>{
  const prefix=TAI_TASK_DRAFTS.prefix;
  if(event.key&&!event.key.startsWith(prefix))return;
  if(!event.key||event.key===prefix+'enabled'){
   if(!event.key||event.newValue===null)TAI_TASK_DRAFTS.forgetCopies();
   batchResults.clear();
   for(const [id,data] of Object.entries(taskState)){
    if(!hasTaskWork(id,data))continue;
    if(event.newValue!=='1')unsavedTasks.add(id);
    else if(unsavedTasks.has(id))batchResults.set(id,'off');
   }
  }
  syncTaskSaving();
 });
 const routeHints={
  zh:['正在打开页面…','页面资源未能加载。','重试','回到首页'],
  en:['Opening page…','Some page resources could not load.','Retry','Home'],
  fr:['Ouverture de la page…','Certaines ressources n’ont pas pu être chargées.','Réessayer','Accueil'],
  es:['Abriendo la página…','No se pudieron cargar algunos recursos.','Reintentar','Inicio'],
  ru:['Открываем страницу…','Не удалось загрузить материалы страницы.','Повторить','На главную'],
  ar:['يُفتح المحتوى…','تعذّر تحميل بعض ملفات الصفحة.','إعادة المحاولة','الرئيسية']
 };
 let navigation=0;
 function enterRoute(focus){
  const ticket=++navigation;
  const route=parseRoute(location.hash);
  const special=route.page==='task' && route.id==='c13'?'task-film':
    (route.page==='studio' && route.lesson==='shots'?'studio-shots':'');
  const pending=TAI_ROUTE_ASSETS.prepare(route.page,special);
  const message=document.getElementById('route-message');
  const app=document.getElementById('app');
  const hints=routeHints[state.lang];
  message.hidden=true;
  document.getElementById('info-dialog').close();
  function display(){
   if(ticket!==navigation)return;
   message.hidden=true;
   app.removeAttribute('aria-busy');
   state.route=route;state.menu=false;
   if(route.page==='courses')restoreCatalogFilters();
   if(route.page==='apply' && route.course)getApplication().setCourse(route.course,route.plan||'');
   render({focus});
   if(focus && !restoreCatalogPosition())window.scrollTo({top:0,behavior:'instant'});
   focusTaskSource();
  }
  if(!pending){display();return;}
  app.setAttribute('aria-busy','true');
  const main=document.getElementById('main');
  if(main)main.inert=true;
  message.dir=state.lang==='ar'?'rtl':'ltr';
  message.lang=state.lang;
  const timer=setTimeout(()=>{if(ticket===navigation){message.textContent=hints[0];message.hidden=false;}},200);
  pending.then(()=>{clearTimeout(timer);display();},()=>{
   clearTimeout(timer);
   if(ticket!==navigation)return;
   app.removeAttribute('aria-busy');
   message.innerHTML=`<span>${e(hints[1])}</span> <button type="button">${e(hints[2])}</button> <a href="#/">${e(hints[3])}</a>`;
   message.hidden=false;
   const retry=message.querySelector('button');
   retry.onclick=()=>enterRoute(focus);
   retry.focus({preventScroll:true});
  });
 }
 function visitHistoryEntry(){
  if(location.hash==='#main')return;
  recordCatalogArrival();
  // Back can revisit an older language query in the same document. Keep the
  // chosen interface language and make the restored URL reload in that language.
  const url=new URL(location.href);
  if(url.searchParams.has('lang')&&url.searchParams.get('lang')!==state.lang){
   url.searchParams.set('lang',state.lang);
   history.replaceState(history.state,'',url.pathname+url.search+url.hash);
  }
  enterRoute(true);
 }
 let traversal=null;
 window.addEventListener('popstate',()=>{
  const entry={href:location.href,rendered:false};
  traversal=entry;
  // The browser may restore native scroll after popstate. Apply our card
  // position afterwards, even for traversals that never emit hashchange.
  setTimeout(()=>{
   if(traversal!==entry||location.href!==entry.href)return;
   entry.rendered=true;
   visitHistoryEntry();
  },0);
 });
 window.addEventListener('hashchange',event=>{
  // Fragment traversals often dispatch both events. A traversal that also
  // changes the query can dispatch popstate alone.
  if(event.newURL!==location.href)return;
  if(!traversal?.rendered||traversal.href!==event.newURL)visitHistoryEntry();
  traversal=null;
 });
 enterRoute(false);
})();
