(function (root, factory) {
  'use strict';
  const api=factory(root);
  root.TAI_LAUNCH=api;
  if(typeof module==='object'&&module.exports) module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(root){
  'use strict';
  const languages=['en','zh','fr','ru','es','ar'];
  const data=root.TAI_LAUNCH_DATA||(typeof require==='function'?require('./launch.json'):null);
  const escapeDefault=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  function create(ctx={}) {
    const e=ctx.escape||escapeDefault;
    const language=()=>languages.includes(ctx.lang?.())?ctx.lang():'en';
    const copy=()=>data.locales[language()];
    const state={filter:'all',example:'',question:'',draft:false,error:false,download:''};
    const changed=()=>ctx.onChange?.();
    const button=(label,action,value='',secondary=true)=>`<button type="button" class="btn${secondary?' secondary':''}" data-launch-action="${action}"${value?` data-launch-value="${e(value)}"`:''}>${e(label)}</button>`;
    const start=()=>`<div class="launch-page" lang="${language()}" dir="${language()==='ar'?'rtl':'ltr'}">`;
    const heading=(title,body)=>`<header class="page-head"><p class="eyebrow">${e(copy().eyebrow)}</p><h1>${e(title)}</h1><p>${e(body)}</p></header>`;
    const criteria=item=>`<dl class="launch-criteria"><dt>${e(copy().nextLabel)}</dt><dd>${e(item.next)}</dd><dt>${e(copy().acceptLabel)}</dt><dd>${e(item.accept)}</dd></dl>`;
    function renderStatus() {
      const t=copy();
      const access=root.TAI_OFFERS.publicAccess[language()];
      const entries=[['film','#/studio/c13'],['tasks','#/courses?view=practice'],['study','#/study'],['examples','#/ai'],['pathway','#/apply']];
      return start()+heading(access.status,access.updated+' · 2026-12-07')+
        `<section aria-labelledby="launch-capabilities"><h2 id="launch-capabilities">${e(access.now)}</h2><div class="launch-status-grid">${entries.map(([key,href])=>`<article class="launch-status-card" data-public-capability="${key}"><h3><a href="${href}">${e(access[key])}</a></h3><p>${e(access[key+'Result'])}</p></article>`).join('')}</div></section>`+
        `<section aria-labelledby="launch-planned"><h2 id="launch-planned">${e(access.planned)}</h2><p>${e(access.future)}</p><a href="#/membership">${e(root.TAI_OFFERS.labels[language()].pilotPreview)}</a></section>`+
        `<details class="v8-status-more" data-development-archive><summary>${e(access.archive)}</summary><p>${e(access.history)}</p><div class="launch-status-grid">${t.capabilities.map(item=>`<article class="launch-status-card"><span class="badge">${e(t.filters[item.state])}</span><h3>${e(item.title)}</h3><p>${e(item.body)}</p></article>`).join('')}</div>`+
        `<details class="v8-status-more"><summary id="launch-decisions">${e(t.decisionsTitle)}</summary><div class="launch-decision-list">${t.decisions.map(item=>`<details class="launch-decision" data-decision-id="${e(item.id)}"><summary><bdi>${e(item.id)}</bdi> ${e(item.title)}</summary><p>${e(item.body)}</p>${criteria(item)}</details>`).join('')}</div></details>`+
        `<details class="v8-status-more"><summary id="launch-phases">${e(t.phasesTitle)}</summary><p>${e(t.phasesNotice)}</p><ol class="launch-phases">${t.phases.map(item=>`<li><h3>${e(item.title)}</h3><p>${e(item.body)}</p><p><strong>${e(t.acceptLabel)}</strong> ${e(item.accept)}</p></li>`).join('')}</ol></details></details></div>`;
    }
    function exampleResult() {
      const t=copy(),sample=t.examples.find(item=>item.id===state.example);
      if(!sample)return '';
      const source=sample.id==='selfcheck'?'#/task/c13':'#/lesson/c01';
      return `<article class="launch-example" data-launch-result="prewritten" aria-live="polite"><p class="badge">${e(t.prewritten)}</p><h3>${e(sample.title)}</h3><blockquote>${e(sample.prompt)}</blockquote><p>${e(sample.answer)}</p><ul class="launch-checklist">${sample.checks.map(text=>`<li>${e(text)}</li>`).join('')}</ul><a href="${source}">${e(sample.sourceLabel)}</a></article>`;
    }
    function draftResult() {
      if(!state.draft)return '';
      const t=copy();
      return `<section class="launch-draft" data-launch-result="draft" aria-live="polite"><h3>${e(t.draftTitle)}</h3><p>${e(t.draftNotice)}</p><blockquote dir="auto">${e(state.question.trim())}</blockquote><p>${e(t.draftNext)}</p>${button(t.download,'download')}<p role="status">${state.download?e(t[state.download]):''}</p></section>`;
    }
    function renderAI() {
      const t=copy();
      return start()+heading(t.aiTitle,t.aiBody)+`<ul class="launch-ai-status">${t.aiStatus.map(text=>`<li>${e(text)}</li>`).join('')}</ul>`+
        `<div class="launch-ai-grid"><section class="launch-panel" aria-labelledby="launch-example-title"><h2 id="launch-example-title">${e(t.exampleTitle)}</h2><p>${e(t.exampleBody)}</p><div class="form-actions">${t.examples.map(item=>button(item.title,'example',item.id)).join('')}</div>${exampleResult()}</section>`+
        `<section class="launch-panel" aria-labelledby="launch-question-title"><h2 id="launch-question-title">${e(t.questionTitle)}</h2><p>${e(t.privacy)}</p><div class="field"><label for="launch-question">${e(t.questionLabel)}</label><textarea id="launch-question" data-launch-field="question" rows="6" maxlength="2000" dir="auto" placeholder="${e(t.placeholder)}" aria-describedby="launch-question-note${state.error?' launch-question-error':''}"${state.error?' aria-invalid="true"':''}>${e(state.question)}</textarea><p id="launch-question-note">${e(t.limitNote)}</p>${state.error?`<p id="launch-question-error" class="error-message" role="alert">${e(t.emptyQuestion)}</p>`:''}</div><div class="form-actions">${button(t.prepare,'prepare','',false)}${button(t.reset,'reset')}</div>${draftResult()}</section></div></div>`;
    }
    function handleInput(target) {
      if(target?.dataset?.launchField!=='question')return false;
      state.question=String(target.value??'').slice(0,2000);
      state.draft=false;state.error=false;state.download='';
      // Keep the focused textarea in place. Invalidate its old preview immediately.
      const panel=target.closest?.('.launch-panel');
      panel?.querySelector?.('.launch-draft')?.remove();
      panel?.querySelector?.('#launch-question-error')?.remove();
      target.removeAttribute?.('aria-invalid');
      target.setAttribute?.('aria-describedby','launch-question-note');
      return true;
    }
    function downloadDraft() {
      if(!state.draft||!state.question.trim())return;
      const t=copy();
      let url,anchor;
      try {
        const content=[t.draftTitle,t.draftNotice,'',state.question.trim(),'',t.draftNext].join('\n');
        url=root.URL.createObjectURL(new root.Blob(['\uFEFF'+content],{type:'text/plain;charset=utf-8'}));
        anchor=root.document.createElement('a');anchor.href=url;anchor.download='TAI-human-request-draft.txt';
        root.document.body.appendChild(anchor);anchor.click();state.download='downloaded';
      } catch {state.download='downloadFailed';}
      finally {anchor?.remove();if(url)root.URL.revokeObjectURL(url);}
      changed();
    }
    function handleClick(target) {
      const control=target?.closest?.('[data-launch-action]')||target;
      const {launchAction:action,launchValue:value}=control?.dataset||{};
      if(action==='filter') {
        if(!['all','local','demo','pending'].includes(value))return false;
        state.filter=value;changed();return true;
      }
      if(action==='example') {
        if(!copy().examples.some(item=>item.id===value))return false;
        state.example=value;changed();return true;
      }
      if(action==='prepare') {
        state.error=!state.question.trim();state.draft=!state.error;state.download='';changed();return true;
      }
      if(action==='reset') {
        state.example='';state.question='';state.draft=false;state.error=false;state.download='';changed();return true;
      }
      if(action==='download'){downloadDraft();return true;}
      return false;
    }
    const notice=(body,linkLabel,href)=>`<aside class="notice launch-strip"><p>${e(body)}</p><a href="${href}">${e(linkLabel)}</a></aside>`;
    const homeStrip=()=>`<aside class="notice launch-strip"><strong>${e(copy().homeTitle)}</strong><p>${e(copy().homeBody)}</p><a href="#/status">${e(copy().statusLink)}</a></aside>`;
    const courseNotice=courseId=>notice(copy().courseNote,copy().aiLink,'#/ai');
    const forumNotice=()=>notice(copy().forumNote,copy().statusLink,'#/status');
    return {renderStatus,renderAI,handleClick,handleInput,homeStrip,courseNotice,forumNotice};
  }
  return {create};
});
