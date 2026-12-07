(function(root,factory){
  'use strict';
  const api=factory(root);root.TAI_LEARNING=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(root){
  'use strict';
  const data=root.TAI_LEARNING_DATA||(typeof require==='function'?require('./learning-ai.json'):null);
  const publicCurriculum=root.TAI_CURRICULUM||(typeof require==='function'?require('./curriculum.json'):null);
  const languages=['en','zh','fr','ru','es','ar'];
  const escapeDefault=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function safeCitationHref(value){
    const url=String(value||'');
    if(/^#\/(?:task\/(?:c01|c21|c13|c17)|lesson\/c01)$/.test(url))return url;
    if(/^#\/task\/(c01|c21|c13|c17)\?source=\1-(?:scope|outcome|step-[1-3]|criteria)$/.test(url))return url;
    if(!url.startsWith('/')||url.startsWith('//')||/[\\\s\x00-\x1f\x7f]/.test(url)||/%(?:0[0-9a-f]|1[0-9a-f]|2f|5c|7f)/i.test(url))return '';
    return url;
  }
  function errorKey(code,status){
    const name=String(code||'').toUpperCase();
    if(/IDEMPOTENCY|REQUEST_ALREADY_PROCESSED|REQUEST_IN_PROGRESS|CONCURRENT/.test(name))return 'busy';
    if(/COST|BUDGET|SPENDING/.test(name))return 'budget';
    if(/RATE|QUOTA|DAILY_LIMIT|REQUEST_LIMIT/.test(name)||status===429)return 'limit';
    if(/NOT_CONFIGURED|MODEL|PROVIDER|UPSTREAM|AI_DISABLED/.test(name)||status===503)return 'model';
    if(/CREDENTIAL|INVITATION|INVITE|LOGIN_FAILED|EMAIL_EXISTS/.test(name))return 'credentials';
    if(/PASSWORD/.test(name))return 'password';
    if(/CONSENT/.test(name))return 'consent';
    if(/ADULT|AGE/.test(name))return 'adult';
    if(/EXPIRED/.test(name))return 'expired';
    if(/UNAUTH|SESSION|CSRF/.test(name)||status===401)return 'auth';
    if(/FORBIDDEN|ACCESS|ENTITLEMENT/.test(name)||status===403)return 'forbidden';
    if(/MODERATION|SAFETY|BLOCKED/.test(name))return 'blocked';
    if(/INVALID|VALIDATION|TOO_LONG|EMPTY/.test(name)||status===400||status===413)return 'input';
    return 'generic';
  }
  function create(ctx={}){
    const e=ctx.escape||escapeDefault;
    const language=()=>languages.includes(ctx.lang?.())?ctx.lang():'en';
    const t=()=>data.locales[language()];
    const localizedTitle=value=>typeof value==='string'?value:typeof value?.[language()==='zh'?'zh':'en']==='string'?value[language()==='zh'?'zh':'en']:typeof value?.en==='string'?value.en:typeof value?.zh==='string'?value.zh:'';
    const state={uiLang:language(),loaded:false,backend:'loading',session:null,authGeneration:0,sessionSequence:0,ticketSequence:0,authMode:'login',mode:'question',preview:'question',externalCourse:'',pendingCourse:'',contextUnavailable:false,courseId:'',answerLanguage:language()==='zh'?'zh':'en',text:'',consent:false,result:null,error:'',notice:'',busy:'',controller:null,epoch:0,subject:'',body:'',humanConsent:false,tickets:[],ticketsLoaded:false,confirmDelete:'',focus:''};
    const byId=id=>root.document?.getElementById?.(id);
    const value=id=>String(byId(id)?.value||'');
    const checked=id=>Boolean(byId(id)?.checked);
    const user=()=>state.session?.user;
    const staff=()=>['admin','support'].includes(user()?.role);
    const courses=()=>Array.isArray(state.session?.courses)?state.session.courses:[];
    const maxChars=()=>Math.min(6000,Math.max(1,Number(state.session?.limits?.maxInputChars)||6000));
    const changed=focus=>{if(focus)state.focus=focus;ctx.onChange?.();};
    const amount=n=>'$'+Math.max(0,Number(n)||0).toFixed(3);
    const button=(label,action,id='',secondary=true,disabled=false)=>`<button type="button" class="btn${secondary?' secondary':''}" data-learning-action="${action}"${id?` data-learning-id="${e(id)}"`:''}${disabled?' disabled':''}>${e(label)}</button>`;
    function clearPrivate(){
      state.epoch++;state.controller?.abort();state.controller=null;
      if(state.busy==='ai')state.busy='';
      state.text='';state.result=null;state.consent=false;state.subject='';state.body='';state.humanConsent=false;state.error='';state.notice='';state.confirmDelete='';
    }
    function invalidateAnswer(){state.result=null;byId('learning-result')?.remove?.();}
    function applyCourseContext(){
      if(!user()||!state.pendingCourse)return;
      const id=state.pendingCourse;state.pendingCourse='';
      state.contextUnavailable=!courses().some(course=>course.id===id);
      if(!state.contextUnavailable&&id!==state.courseId){clearPrivate();state.courseId=id;}
    }
    function setCourse(id){
      if(!/^c(?:0[1-9]|1[0-9]|2[0-4])$/.test(String(id||''))||id===state.externalCourse)return false;
      state.externalCourse=id;state.pendingCourse=id;state.contextUnavailable=false;
      applyCourseContext();return true;
    }
    function setSession(payload){
      if(!payload||!Object.prototype.hasOwnProperty.call(payload,'user')||!Array.isArray(payload.courses))throw Object.assign(new Error('Invalid session'),{key:'network'});
      if(state.session?.user?.id!==payload.user?.id){state.authGeneration++;clearPrivate();state.tickets=[];state.ticketsLoaded=false;}
      state.session=payload;state.backend='ready';state.loaded=true;
      if(!courses().some(course=>course.id===state.courseId))state.courseId=courses()[0]?.id||'';
      applyCourseContext();
    }
    async function request(path,method='GET',body,options={}){
      const headers={'Accept':'application/json'};
      if(body!==undefined)headers['Content-Type']='application/json';
      if(method!=='GET'&&state.session?.csrfToken)headers['X-CSRF-Token']=state.session.csrfToken;
      if(options.idempotency)headers['Idempotency-Key']=options.idempotency;
      let response;
      try{response=await root.fetch(path,{method,credentials:'same-origin',cache:'no-store',headers,...(body===undefined?{}:{body:JSON.stringify(body)}),...(options.signal?{signal:options.signal}:{})});}
      catch(error){if(error.name==='AbortError')throw error;throw Object.assign(new Error('Network unavailable'),{key:'network'});}
      let payload;
      try{payload=await response.json();}catch{throw Object.assign(new Error('Invalid response'),{key:'network'});}
      if(!response.ok)throw Object.assign(new Error('Request failed'),{key:errorKey(payload?.error?.code,response.status),status:response.status});
      return payload;
    }
    function showError(error){
      if(error?.name==='AbortError')return;
      if(error?.status===401){state.authGeneration++;clearPrivate();state.session=null;state.tickets=[];state.ticketsLoaded=false;}
      state.error=Object.prototype.hasOwnProperty.call(t().errors,error?.key)?error.key:'generic';
    }
    async function refreshSession(quiet=false){
      if(root.TAI_SHARE_DEMO||!['http:','https:'].includes(root.location?.protocol)){state.loaded=true;state.backend='required';changed();return;}
      const sequence=++state.sessionSequence,generation=state.authGeneration;
      try{const payload=await request('/api/session');if(sequence!==state.sessionSequence||generation!==state.authGeneration)return;setSession(payload);}
      catch(error){if(sequence!==state.sessionSequence||generation!==state.authGeneration)return;if(!quiet){state.backend='required';showError(error);}}
      changed();
    }
    function afterRender(){
      if(state.focus){const id=state.focus;state.focus='';byId(id)?.focus?.();}
      if(!state.loaded){state.loaded=true;return refreshSession();}
    }
    function notice(){
      return `${state.error?`<div id="learning-error" class="learning-alert" role="alert" tabindex="-1">${e(t().errors[state.error]||t().errors.generic)}</div>`:''}${state.notice?`<p class="learning-notice" role="status">${e(t()[state.notice]||state.notice)}</p>`:''}`;
    }
    function authPanel(){
      const copy=t(),registration=state.authMode==='register';
      return `<section class="learning-panel learning-auth" aria-labelledby="learning-account-title"><h2 id="learning-account-title">${e(copy.account)}</h2><p>${e(copy.adultOnly)}</p>${state.pendingCourse?`<p class="learning-context">${e(copy.contextPending)}</p>`:''}<div class="learning-tabs" role="group" aria-label="${e(copy.account)}">${['login','register'].map(mode=>`<button type="button" data-learning-action="auth-mode" data-learning-id="${mode}" aria-pressed="${state.authMode===mode}">${e(copy[mode==='login'?'signIn':'register'])}</button>`).join('')}</div><form id="learning-auth-form"><label class="learning-field" for="learning-email">${e(copy.email)}<input id="learning-email" type="email" autocomplete="username" maxlength="254" dir="ltr" required></label><div class="learning-field"><label for="learning-password">${e(copy.password)}</label><div class="learning-password"><input id="learning-password" type="password" minlength="12" maxlength="128" autocomplete="${registration?'new-password':'current-password'}" aria-describedby="learning-password-hint" required><button type="button" id="learning-password-toggle" data-learning-action="password-visibility" aria-controls="learning-password" aria-label="${e(copy.passwordToggle)}" aria-pressed="false">${e(copy.showPassword)}</button></div></div><p id="learning-password-hint" class="learning-small">${e(copy.passwordHint)}</p>${registration?`<label class="learning-field" for="learning-invite">${e(copy.invite)}<input id="learning-invite" type="password" autocomplete="off" maxlength="256" required></label><label class="learning-checkbox"><input id="learning-adult" type="checkbox"> <span>${e(copy.adult)}</span></label>`:''}<div class="learning-actions"><button type="submit" id="learning-auth-submit" class="btn"${state.busy?' disabled':''}>${e(copy[registration?'register':'signIn'])}</button></div></form><p class="learning-small">${e(copy.authNotice)}</p>${accountHelp()}</section>`;
    }
    function accountHelp(){
      const copy=t();
      return `<details class="learning-help"><summary>${e(copy.helpTitle)}</summary><p>${e(copy.helpIntro)}</p><ol>${copy.helpSteps.map(step=>`<li>${e(step)}</li>`).join('')}</ol>${button(copy.helpDownload,'help-download')}</details>`;
    }
    function downloadHelp(){
      const copy=t(),content=['TAI Open Academy — '+copy.helpTitle,copy.helpIntro,'',...copy.helpSteps.map((step,index)=>(index+1)+'. '+step)].join('\n');
      const url=root.URL.createObjectURL(new root.Blob(['\ufeff'+content],{type:'text/plain;charset=utf-8'}));
      const anchor=root.document.createElement('a');anchor.href=url;anchor.download='TAI-account-help-'+language()+'.txt';root.document.body.append(anchor);anchor.click();anchor.remove();root.setTimeout(()=>root.URL.revokeObjectURL(url),1000);
      state.notice='helpNotSent';changed();
    }
    function previewPanel(){
      const copy=t(),check=state.preview==='selfcheck',id=state.externalCourse||'c01';
      const task=['c01','c13','c17','c21'].includes(id)?publicCurriculum?.locales?.[language()]?.firstSampleTasks?.[id]:null;
      if(!task)return `<section id="learning-preview-root" class="learning-panel learning-preview" aria-labelledby="learning-preview-title"><p class="learning-preview-label">${e(copy.previewLabel)}</p><h2 id="learning-preview-title" tabindex="-1">${e(copy.previewTitle)}</h2><p>${e(copy.previewUnavailable)}</p></section>`;
      const example=id==='c01'?{question:copy.previewQuestion,answer:copy.previewAnswer,draft:copy.previewDraft,feedback:copy.previewFeedback}:copy.coursePreviews[id];
      const source=`#/task/${id}?source=${id}-${check?'criteria':'step-1'}`;
      return `<section id="learning-preview-root" class="learning-panel learning-preview" data-learning-preview="${state.preview}" data-learning-preview-course="${id}" aria-labelledby="learning-preview-title"><p class="learning-preview-label">${e(copy.previewLabel)}</p><h2 id="learning-preview-title" tabindex="-1">${e(task.title)}</h2><p>${e(copy.previewIntro)}</p><div class="learning-tabs" role="group" aria-label="${e(copy.previewTitle)}">${['question','selfcheck'].map(mode=>`<button type="button" data-learning-action="preview" data-learning-id="${mode}" aria-pressed="${state.preview===mode}">${e(copy[mode])}</button>`).join('')}</div><div class="learning-example"><p class="learning-example-role">${e(copy[check?'evidence':'question'])}</p><p class="learning-example-input">${e(example[check?'draft':'question'])}</p><div class="learning-example-response"><span class="learning-source-mark" aria-hidden="true">${check?'03':'01'}</span><p>${e(example[check?'feedback':'answer'])}</p></div></div><details class="learning-preview-source"><summary>${e(copy[check?'previewCriterion':'previewSourceLabel'])}</summary>${check?`<ul>${task.checks.map(item=>`<li>${e(item)}</li>`).join('')}</ul>`:`<ol>${task.steps.map((step,index)=>`<li><blockquote>${e(step)}</blockquote><a class="text-link" href="#/task/${id}?source=${id}-step-${index+1}">${e(copy.previewSource)} <bdi>${index+1}</bdi></a></li>`).join('')}</ol>`}<a class="text-link" href="${source}">${e(copy.previewSource)} <span aria-hidden="true">↗</span></a></details><a class="text-link learning-preview-task" href="#/task/${id}">${e(copy.previewTask)} <span aria-hidden="true">→</span></a></section>`;
    }
    function privacyPanel(){
      const copy=t(),limits=state.session?.limits||{},usage=state.session?.usage||{};
      return `${!user()?`<ul class="learning-privacy-summary">${copy.privacySummary.map(item=>`<li>${e(item)}</li>`).join('')}</ul>`:''}<details class="learning-details"><summary>${e(copy.privacyDetails)}</summary><p>${e(copy.privacy)}</p><a href="https://platform.openai.com/docs/guides/your-data" target="_blank" rel="noopener noreferrer">${e(copy.providerPrivacy)}</a><p class="learning-small">${e(copy.privacyVersion)}: <bdi>${e(state.session?.privacy?.version||'2026-10-24')}</bdi></p>${user()?`<h3>${e(copy.usage)}</h3><dl class="learning-usage"><dt>${e(copy.requestsLeft)}</dt><dd>${e(usage.remainingRequests??'—')}</dd><dt>${e(copy.dailyLimit)}</dt><dd>${e(limits.dailyRequests??'—')}</dd><dt>${e(copy.spent)}</dt><dd><bdi>${amount(usage.spentUsd)}</bdi></dd><dt>${e(copy.reserved)}</dt><dd><bdi>${amount(usage.reservedUsd)}</bdi></dd><dt>${e(copy.budget)}</dt><dd><bdi>${amount(limits.userDailyUsd)}</bdi></dd></dl><p class="learning-small">${e(copy.usageNote)}</p>`:''}</details>`;
    }
    function accountPanel(){
      const copy=t();
      return `<details class="learning-details"><summary>${e(copy.accountSettings)}</summary><p>${e(copy.signedIn)} <bdi>${e(user()?.email)}</bdi></p>${button(copy.logout,'logout','',true,Boolean(state.busy))}<details class="learning-danger"><summary>${e(copy.deleteAccount)}</summary><p>${e(copy.deleteWarning)}</p><label class="learning-field" for="learning-delete-password">${e(copy.deletePassword)}<input id="learning-delete-password" type="password" autocomplete="current-password" maxlength="128"></label><label class="learning-checkbox"><input id="learning-delete-confirm" type="checkbox"><span>${e(copy.deleteConfirm)}</span></label>${button(copy.deleteAccount,'account-delete','',true,Boolean(state.busy))}</details></details>`;
    }
    function coursePicker(){
      const copy=t(),selected=courses().find(course=>course.id===state.courseId);
      return `<div class="learning-selectors"><label class="learning-field" for="learning-course">${e(copy.course)}<select id="learning-course" data-learning-field="courseId"${state.busy?' disabled':''}>${courses().map(course=>`<option value="${e(course.id)}"${state.courseId===course.id?' selected':''}>${e(localizedTitle(course.title))}</option>`).join('')}</select></label>${state.mode!=='human'?`<label class="learning-field" for="learning-answer-language">${e(copy.answerLanguage)}<select id="learning-answer-language" data-learning-field="answerLanguage"${state.busy?' disabled':''}><option value="en"${state.answerLanguage==='en'?' selected':''}>${e(copy.english)}</option><option value="zh"${state.answerLanguage==='zh'?' selected':''}>${e(copy.chinese)}</option></select></label>`:''}</div><p class="learning-small">${e(copy.courseVersion)}: <bdi>${e(selected?.version||'—')}</bdi> · ${e(copy.languageNote)}</p>`;
    }
    function resultPanel(){
      const result=state.result;if(!result)return '';
      const copy=t(),checks=Array.isArray(result.checks)?result.checks:[],citations=Array.isArray(result.citations)?result.citations:[];
      const checkStatus=status=>['pass','met','ok','meets'].includes(status)?'pass':['missing','insufficient'].includes(status)?'missing':['improve','fail','partial','needs_revision'].includes(status)?'improve':'unknown';
      return `<section id="learning-result" class="learning-result" tabindex="-1" aria-labelledby="learning-result-title"><div class="learning-result-heading"><h2 id="learning-result-title">${e(copy.results)}</h2>${state.mode==='selfcheck'?`<span class="learning-badge">${e(copy.notGrade)}</span>`:''}</div><p class="learning-output" dir="auto">${e(result.answer)}</p>${checks.length?`<h3>${e(copy.checks)}</h3><ol class="learning-checks">${checks.map(item=>`<li><div class="learning-check-heading"><strong>${typeof item.criterion==='string'?e(item.criterion):e(copy.criterion)+' <bdi>'+e(item.criterionId)+'</bdi>'}</strong><span class="learning-badge">${e(copy[checkStatus(item.status)])}</span></div><p dir="auto">${e(item.feedback)}</p>${item.evidence?`<blockquote dir="auto"><span class="learning-small">${e(copy.evidence)}</span><br>${e(item.evidence)}</blockquote>`:''}</li>`).join('')}</ol>`:''}<h3>${e(copy.sources)}</h3>${citations.length?`<ol class="learning-sources">${citations.map(item=>{const href=safeCitationHref(item.url);return `<li><details class="learning-source-detail"><summary><bdi>${e(item.id)}</bdi> · ${e(localizedTitle(item.title))}<span>${e(copy.sourceExpand)}</span></summary><blockquote dir="auto">${e(item.quote)}</blockquote>${href?`<a href="${e(href)}"${href.startsWith('/')?' target="_blank" rel="noopener noreferrer"':''}>${e(copy.sources)} <span aria-hidden="true">↗</span></a>`:''}<p class="learning-small"><bdi>${e(item.courseId||'')} · ${e(item.version||'')}</bdi></p></details></li>`;}).join('')}</ol>`:`<p class="learning-small">${e(copy.noSources)}</p>`}${result.needsHuman?`<p class="learning-human-needed">${e(copy.needsHuman)}</p>${button(copy.human,'mode','human')}`:''}<p class="learning-small">${e(copy.requestId)}: <bdi>${e(result.requestId||'—')}</bdi></p></section>`;
    }
    function aiPanel(){
      const copy=t(),selfcheck=state.mode==='selfcheck',available=Boolean(state.session?.ai?.configured);
      return `<section class="learning-panel" aria-labelledby="learning-input-title"><h2 id="learning-input-title">${e(copy[selfcheck?'selfcheck':'question'])}</h2>${coursePicker()}<label class="learning-field" for="learning-text">${e(copy[selfcheck?'selfcheckLabel':'questionLabel'])}<textarea id="learning-text" data-learning-field="text" rows="9" maxlength="${maxChars()}" dir="auto" aria-describedby="learning-input-hint learning-count"${state.busy==='ai'?' readonly':''}>${e(state.text)}</textarea></label><div class="learning-input-meta"><p id="learning-input-hint">${e(copy[selfcheck?'selfcheckHint':'questionHint'])}</p><span id="learning-count"><bdi>${state.text.length} / ${maxChars()}</bdi> ${e(copy.characters)}</span></div><label class="learning-checkbox"><input id="learning-consent" type="checkbox" data-learning-field="consent"${state.consent?' checked':''}${state.busy==='ai'?' disabled':''}><span>${e(copy.consent)}</span></label><p class="learning-small">${e(copy.privacy)}</p><div class="learning-actions">${state.busy==='ai'?button(copy.cancel,'cancel','',false):button(copy[selfcheck?'sendCheck':'send'],'send','',false,!available||Boolean(state.busy)||!state.courseId)}${button(copy.clear,'clear','',true,Boolean(state.busy)&&state.busy!=='ai')}</div>${state.busy==='ai'?`<p class="learning-pending" role="status">${e(copy.waiting)}</p>`:''}</section>${resultPanel()}`;
    }
    function ticketPanel(){
      const copy=t();
      return `<section class="learning-panel learning-tickets" aria-labelledby="learning-tickets-title"><div class="learning-result-heading"><h2 id="learning-tickets-title">${e(copy[staff()?'staffQueue':'tickets'])}</h2>${button(copy.refreshTickets,'support-refresh','',true,Boolean(state.busy))}</div>${state.tickets.length?state.tickets.map(ticket=>`<article class="learning-ticket"><div class="learning-result-heading"><h3 dir="auto">${e(ticket.subject)}</h3><span class="learning-badge">${e(copy[ticket.status==='resolved'?'resolved':'open'])}</span></div><p class="learning-small"><bdi>${e(ticket.id)} · ${e(ticket.courseId)}</bdi></p><p class="learning-output" dir="auto">${e(ticket.body)}</p>${ticket.reply?`<div class="learning-ticket-reply"><h4>${e(copy.reply)}</h4><p class="learning-output" dir="auto">${e(ticket.reply)}</p></div>`:''}<p class="learning-small">${e(copy.updated)}: <bdi>${e(formatDate(ticket.updatedAt||ticket.createdAt))}</bdi></p>${staff()?`<details><summary>${e(copy.replyLabel)}</summary><label class="learning-field" for="learning-reply-${e(ticket.id)}">${e(copy.replyLabel)}<textarea id="learning-reply-${e(ticket.id)}" rows="4" maxlength="4000" dir="auto">${e(ticket.reply||'')}</textarea></label><label class="learning-field" for="learning-status-${e(ticket.id)}">${e(copy.ticketStatus)}<select id="learning-status-${e(ticket.id)}"><option value="open"${ticket.status!=='resolved'?' selected':''}>${e(copy.open)}</option><option value="resolved"${ticket.status==='resolved'?' selected':''}>${e(copy.resolved)}</option></select></label>${button(copy.replySend,'support-reply',ticket.id,false,Boolean(state.busy))}</details>`:`<div class="learning-actions">${state.confirmDelete===ticket.id?button(copy.confirmTicket,'support-delete',ticket.id,true,Boolean(state.busy))+button(copy.keepTicket,'support-keep',ticket.id):button(copy.deleteTicket,'support-confirm',ticket.id,true,Boolean(state.busy))}</div>`}</article>`).join(''):`<p class="learning-empty">${e(copy.noTickets)}</p>`}</section>`;
    }
    function formatDate(input){const date=new Date(input);return Number.isNaN(date.getTime())?'—':date.toLocaleString(language());}
    function humanPanel(){
      const copy=t(),available=state.session?.supportAvailable!==false;
      return `<section class="learning-panel" aria-labelledby="learning-human-title"><h2 id="learning-human-title">${e(copy.humanTitle)}</h2><p>${e(copy.humanIntro)}</p>${coursePicker()}<label class="learning-field" for="learning-subject">${e(copy.subject)}<input id="learning-subject" data-learning-field="subject" maxlength="120" value="${e(state.subject)}" dir="auto"></label><label class="learning-field" for="learning-body">${e(copy.body)}<textarea id="learning-body" data-learning-field="body" maxlength="4000" rows="6" dir="auto">${e(state.body)}</textarea></label><label class="learning-checkbox"><input id="learning-human-consent" type="checkbox" data-learning-field="humanConsent"${state.humanConsent?' checked':''}><span>${e(copy.humanConsent)}</span></label><p class="learning-small">${e(copy.humanPrivacy)}</p>${!available?`<p class="learning-alert">${e(copy.supportUnavailable)}</p>`:''}<div class="learning-actions">${button(copy.sendSupport,'support-send','',false,!available||Boolean(state.busy)||!state.courseId)}${button(copy.clear,'clear','',true,Boolean(state.busy))}</div></section>${ticketPanel()}`;
    }
    function render(){
      if(state.uiLang!==language()){clearPrivate();state.uiLang=language();state.answerLanguage=language()==='zh'?'zh':'en';}
      const copy=t();
      if(root.TAI_SHARE_DEMO){
        const access=root.TAI_OFFERS.publicAccess[language()];
        return `<div class="learning-page" data-public-ai lang="${language()}" dir="${language()==='ar'?'rtl':'ltr'}"><header class="page-head learning-heading"><h1>${e(access.examples)}</h1><p>${e(access.examplesResult)}</p></header>${previewPanel()}<p class="notice">${e(access.future)}</p><div class="learning-actions"><a class="text-link" href="#/privacy">${e(root.TAI_UI[language()].privacy)}</a><a class="text-link" href="#/status">${e(access.status)}</a></div></div>`;
      }
      const header=`<header class="page-head learning-heading"><p class="eyebrow">${e(copy.eyebrow)}</p><h1>${e(copy.title)}</h1><p>${e(copy.intro)}</p>${!user()&&state.backend==='ready'?`<div class="learning-account-jump">${button(copy.signIn,'focus-account')}</div>`:''}</header>`;
      let content;
      if(state.backend==='required')content=`<div class="learning-guest-grid">${previewPanel()}<section class="learning-panel" data-learning-state="backend-required"><h2>${e(copy.backendRequired)}</h2><p>${e(copy.backendBody)}</p><div class="learning-actions">${button(copy.refresh,'refresh','',false)}</div>${accountHelp()}</section></div>`;
      else if(state.backend==='loading')content=`<div class="learning-panel" role="status">${e(copy.loading)}</div>`;
      else content=`<div class="learning-service" role="status"><span class="learning-badge">${e(copy[state.session?.ai?.configured?'ready':'notConfigured'])}</span>${!state.session?.ai?.configured?`<p>${e(copy.notConfiguredBody)}</p>`:''}</div>${!user()?`<div class="learning-guest-grid">${previewPanel()}${authPanel()}</div>`:`${state.contextUnavailable?`<p class="learning-notice">${e(copy.contextUnavailable)}</p>`:''}<div class="learning-workspace"><div class="learning-main"><div class="learning-tabs" role="group" aria-label="${e(copy.title)}">${['question','selfcheck','human'].map(mode=>`<button type="button" data-learning-action="mode" data-learning-id="${mode}" aria-pressed="${state.mode===mode}">${e(copy[mode])}</button>`).join('')}</div>${courses().length?state.mode==='human'?humanPanel():aiPanel():`<section class="learning-panel"><p>${e(copy.noCourses)}</p></section>`}</div><aside class="learning-sidebar">${accountPanel()}${privacyPanel()}</aside></div>`}`;
      return `<div class="learning-page" lang="${language()}" dir="${language()==='ar'?'rtl':'ltr'}">${header}${notice()}${content}${!user()?privacyPanel():''}</div>`;
    }
    async function authenticate(){
      if(state.busy)return;
      const email=value('learning-email').trim(),password=value('learning-password'),invite=value('learning-invite'),adult=checked('learning-adult');
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){state.error='credentials';changed('learning-email');return;}
      if(password.length<12||password.length>128){state.error='password';changed('learning-password');return;}
      if(state.authMode==='register'&&(!invite||!adult)){state.error=adult?'credentials':'adult';changed();return;}
      const payload=state.authMode==='register'?{email,password,invite,adult:true}:{email,password};
      const passwordElement=byId('learning-password'),inviteElement=byId('learning-invite');
      if(passwordElement)passwordElement.value='';if(inviteElement)inviteElement.value='';
      state.authGeneration++;state.busy='auth';state.error='';changed();
      try{setSession(await request('/api/auth/'+state.authMode,'POST',payload));}
      catch(error){showError(error);}finally{state.busy='';changed(state.error?'learning-error':'learning-course');}
    }
    function randomRequestId(){
      if(root.crypto?.randomUUID)return root.crypto.randomUUID();
      if(root.crypto?.getRandomValues){const bytes=new Uint8Array(16);root.crypto.getRandomValues(bytes);return Array.from(bytes,value=>value.toString(16).padStart(2,'0')).join('');}
      throw Object.assign(new Error('Secure randomness unavailable'),{key:'network'});
    }
    async function sendAI(){
      if(state.busy)return;
      state.error='';state.notice='';
      if(!user()){state.error='auth';changed();return;}
      if(!courses().some(course=>course.id===state.courseId)){state.error='course';changed();return;}
      if(!state.consent){state.error='consent';changed('learning-consent');return;}
      if(!state.text.trim()||state.text.length>maxChars()){state.error='input';changed('learning-text');return;}
      if(!state.session.ai?.configured){state.error='model';changed();return;}
      const epoch=++state.epoch;state.result=null;state.busy='ai';state.controller=new root.AbortController();changed();
      try{
        const result=await request('/api/ai','POST',{courseId:state.courseId,mode:state.mode,text:state.text.trim(),language:state.answerLanguage,consentVersion:state.session.privacy?.version||'2026-10-24'},{signal:state.controller.signal,idempotency:randomRequestId()});
        if(epoch!==state.epoch)return;
        if(typeof result?.answer!=='string')throw Object.assign(new Error('Invalid answer'),{key:'generic'});
        state.result=result;if(result.usage)state.session.usage={...state.session.usage,...result.usage};
      }catch(error){if(epoch===state.epoch)showError(error);}
      finally{if(epoch===state.epoch){await refreshSession(true);if(epoch===state.epoch){state.busy='';state.controller=null;changed(state.result?'learning-result':state.error?'learning-error':'learning-text');}}}
    }
    async function loadTickets(){
      if(!user())return;
      const userId=user().id,generation=state.authGeneration,sequence=++state.ticketSequence;
      const result=await request('/api/support');
      if(generation!==state.authGeneration||userId!==user()?.id||sequence!==state.ticketSequence)return;
      state.tickets=Array.isArray(result.tickets)?result.tickets:[];state.ticketsLoaded=true;
    }
    async function mutation(action){
      if(state.busy)return;
      state.busy='action';state.error='';state.notice='';changed();
      try{await action();}catch(error){showError(error);}finally{state.busy='';changed(state.error?'learning-error':undefined);}
    }
    async function sendSupport(){
      if(!state.subject.trim()||state.subject.length>120||!state.body.trim()||state.body.length>4000||!state.humanConsent){state.error='support';changed();return;}
      await mutation(async()=>{await request('/api/support','POST',{courseId:state.courseId,subject:state.subject.trim(),body:state.body.trim(),consent:true});state.subject='';state.body='';state.humanConsent=false;state.notice='sentSupport';await loadTickets();});
    }
    function handleClick(target){
      const control=target?.closest?.('[data-learning-action]')||(target?.dataset?.learningAction?target:null);if(!control)return false;
      const action=control.dataset.learningAction,id=control.dataset.learningId||'';
      if(action==='refresh'){state.error='';void refreshSession();}
      else if(action==='focus-account'){const input=byId('learning-email');input?.scrollIntoView?.({block:'center',behavior:'instant'});input?.focus?.({preventScroll:true});}
      else if(action==='preview'&&['question','selfcheck'].includes(id)){state.preview=id;const panel=byId('learning-preview-root');if(panel){panel.outerHTML=previewPanel();byId('learning-preview-title')?.focus?.();}else changed('learning-preview-title');}
      else if(action==='help-download')downloadHelp();
      else if(action==='password-visibility'){
        const input=byId('learning-password'),toggle=byId('learning-password-toggle');
        if(input&&toggle){const shown=input.type==='password';input.type=shown?'text':'password';toggle.textContent=t()[shown?'hidePassword':'showPassword'];toggle.setAttribute('aria-pressed',String(shown));}
      }
      else if(action==='auth-mode'&&['login','register'].includes(id)&&!state.busy){state.authMode=id;state.error='';changed('learning-email');}
      else if(action==='authenticate')void authenticate();
      else if(action==='mode'&&['question','selfcheck','human'].includes(id)){
        if(id===state.mode)return true;
        if((state.text||state.subject||state.body||state.result)&&root.confirm?.(t().confirmModeChange)===false)return true;
        clearPrivate();state.mode=id;changed();if(id==='human'&&user()&&!state.ticketsLoaded)void mutation(loadTickets);
      }
      else if(action==='clear'){clearPrivate();changed(state.mode==='human'?'learning-subject':'learning-text');}
      else if(action==='send')void sendAI();
      else if(action==='cancel'){state.epoch++;state.controller?.abort();state.controller=null;state.busy='';state.notice='cancelled';changed('learning-text');void refreshSession(true);}
      else if(action==='logout')void mutation(async()=>{state.authGeneration++;await request('/api/auth/logout','POST',{});clearPrivate();state.session=null;state.tickets=[];state.ticketsLoaded=false;await refreshSession();});
      else if(action==='account-delete'){
        const password=value('learning-delete-password');
        if(!checked('learning-delete-confirm')){state.error='confirmation';changed();}
        else if(!password){state.error='password';changed();}
        else{const input=byId('learning-delete-password');if(input)input.value='';void mutation(async()=>{state.authGeneration++;await request('/api/account/delete','POST',{password});clearPrivate();state.session=null;state.tickets=[];state.ticketsLoaded=false;await refreshSession();state.notice='deletedAccount';});}
      }
      else if(action==='support-send')void sendSupport();
      else if(action==='support-refresh')void mutation(loadTickets);
      else if(action==='support-confirm'){state.confirmDelete=id;changed();}
      else if(action==='support-keep'){state.confirmDelete='';changed();}
      else if(action==='support-delete'&&state.confirmDelete===id)void mutation(async()=>{await request('/api/support/'+encodeURIComponent(id),'DELETE');state.confirmDelete='';state.notice='ticketDeleted';await loadTickets();});
      else if(action==='support-reply'&&staff()){
        const reply=value('learning-reply-'+id).trim(),status=value('learning-status-'+id)==='resolved'?'resolved':'open';
        if(!reply||reply.length>4000){state.error='input';changed();}
        else void mutation(async()=>{await request('/api/support/'+encodeURIComponent(id)+'/reply','POST',{reply,status});state.notice='replySaved';await loadTickets();});
      }
      return true;
    }
    function handleInput(target){
      const field=target?.dataset?.learningField;
      if(!['text','subject','body'].includes(field))return false;
      const limit=field==='text'?maxChars():field==='subject'?120:4000;
      state[field]=String(target.value||'').slice(0,limit);state.error='';state.notice='';
      byId('learning-error')?.remove?.();
      if(field==='text'){invalidateAnswer();const counter=byId('learning-count');if(counter)counter.textContent=state.text.length+' / '+maxChars()+' '+t().characters;}
      return true;
    }
    function handleChange(target){
      const field=target?.dataset?.learningField;
      if(['consent','humanConsent'].includes(field)){state[field]=Boolean(target.checked);state.error='';byId('learning-error')?.remove?.();return true;}
      if(field==='courseId'){
        if(courses().some(course=>course.id===target.value)){clearPrivate();state.contextUnavailable=false;state.pendingCourse='';state.courseId=target.value;changed();}return true;
      }
      if(field==='answerLanguage'){
        if(['zh','en'].includes(target.value)){clearPrivate();state.answerLanguage=target.value;changed();}return true;
      }
      return false;
    }
    function handleSubmit(event){
      if(event?.target?.id!=='learning-auth-form')return false;
      event.preventDefault();void authenticate();return true;
    }
    return {render,afterRender,handleClick,handleInput,handleChange,handleSubmit,setCourse};
  }
  return {create,safeCitationHref,errorKey};
});
