(function(root){
 'use strict';
 const scenarios=['film','research','fde'],fields=['brief','context','output','checks'];
 const taskLinks={film:'#/task/c13',research:'#/task/c01',fde:'#/task/c17'};
 function normalize(value={}){return {scenario:scenarios.includes(value.scenario)?value.scenario:'film',...Object.fromEntries(fields.map(key=>[key,String(value[key]??'').slice(0,600)])),detail:Math.max(1,Math.min(3,Math.round(Number(value.detail)||2))),sources:!!value.sources,steps:!!value.steps,useExample:value.useExample!==false};}
 function effective(value,c){const s=normalize(value),example=c.scenarios[s.scenario];return {...s,...Object.fromEntries(fields.map(key=>[key,s[key]||(s.useExample?(key==='checks'?c.baseRule:example[key]):'')]))};}
 function validate(value,c){const s=effective(value,c),missing=fields.filter(key=>!s[key].trim());return {valid:missing.length===0,missing,completed:fields.length-missing.length};}
 function compose(value,c){const s=effective(value,c);return `${c.goalHeading}\n${s.brief}\n\n${c.contextHeading}\n${s.context}\n\n${c.outputHeading}\n${s.output}\n${c.depthHeading}: ${c.depths[s.detail-1]}\n\n${c.checksHeading}\n${[s.checks,s.sources?c.sourceRule:'',s.steps?c.stepRule:''].filter(Boolean).map(line=>'• '+line).join('\n')}`;}
 function create(ctx){
  const e=ctx.escape,doc=ctx.document||root.document,timeout=ctx.setTimeout||root.setTimeout.bind(root),clear=ctx.clearTimeout||root.clearTimeout.bind(root);
  let state=normalize({sources:true,steps:true}),selected=0,ready=false,notice='',version=0,validation=null,undoState=null,view='edit';
  const timers=new Set(),objectUrls=new Set();
  const copy=()=>{const data=ctx.data||root.TAI_PLAYGROUND_DATA;return data.locales[ctx.lang()]||data.locales.en;};
  const get=id=>doc?.getElementById(id),all=selector=>doc?.querySelectorAll(selector)||[];
  const result=()=>compose(state,copy());
  const status=c=>ready?(state.useExample?c.exampleChecked:c.ready):(state.useExample?c.example:c.draft);
  function render(){const c=copy(),s=effective(state,c);return `<section class="pg-section" id="tai-playground" tabindex="-1" aria-labelledby="pg-heading"><div class="pg-heading"><div><p class="pg-eyebrow">${e(c.demo)}</p><h2 id="pg-heading">${e(c.title)}</h2></div><p>${e(c.intro)}</p></div><div class="pg-shell"><div class="pg-toolbar"><div class="pg-scenarios" role="group" aria-label="${e(c.scenarioLabel)}">${scenarios.map(name=>`<button type="button" data-pg-scenario="${name}" aria-pressed="${state.scenario===name}">${e(c.scenarios[name].name)}</button>`).join('')}</div><span class="pg-local-badge">${e(c.localShort)}</span></div><div class="pg-mobile-tabs" role="group" aria-label="${e(c.viewLabel)}"><button type="button" data-pg-view="edit" aria-pressed="${view==='edit'}">${e(c.editView)}</button><button type="button" data-pg-view="preview" aria-pressed="${view==='preview'}">${e(c.preview)}</button></div><div class="pg-workspace" data-view="${view}"><div class="pg-build"><div class="pg-nodes" role="group" aria-label="${e(c.inspectorLabel)}">${c.nodeLabels.map((label,i)=>`<button type="button" class="pg-node${i===selected?' is-selected':''}" data-pg-node="${i}" aria-pressed="${i===selected}" aria-controls="pg-editor"><span aria-hidden="true">0${i+1}</span>${e(label)}</button>`).join('')}</div><div class="pg-editor" id="pg-editor"><label for="pg-field"><span id="pg-field-label">${e(c.nodeLabels[selected])}</span><span id="pg-count">${s[fields[selected]].length}/600</span></label><p id="pg-step-note">${e(c.nodeNotes[selected])}</p><textarea id="pg-field" data-pg-input="${fields[selected]}" maxlength="600" rows="6" aria-describedby="pg-step-note pg-brief-hint">${e(s[fields[selected]])}</textarea><p class="pg-hint" id="pg-brief-hint">${e(c.briefHint)}</p><div class="pg-depth"><label for="pg-depth">${e(c.detailLabel)}</label><input type="range" id="pg-depth" data-pg-input="detail" min="1" max="3" step="1" value="${state.detail}" aria-valuetext="${e(c.depths[state.detail-1])}"><output id="pg-depth-value" for="pg-depth">${e(c.depths[state.detail-1])}</output></div><div class="pg-constraints" role="group" aria-label="${e(c.constraints)}">${['sources','steps'].map(key=>`<button type="button" data-pg-constraint="${key}" aria-pressed="${state[key]}"><span aria-hidden="true">${state[key]?'✓':'+'}</span>${e(c[key])}</button>`).join('')}</div></div><div class="pg-build-actions"><button type="button" class="btn" data-pg-action="run">${e(c.run)}${ctx.icon?.('check')||''}</button><button type="button" class="pg-reset" data-pg-action="reset">${e(c.reset)}</button><button type="button" class="pg-undo" data-pg-action="undo" ${undoState?'':'hidden'}>${e(c.undo)}</button></div><p class="pg-validation" id="pg-validation" role="status">${e(validation?validationMessage(c):'')}</p></div><div class="pg-result" id="pg-result"><div class="pg-result-head"><h3>${e(c.preview)}</h3><span class="pg-status" id="pg-status">${e(status(c))}</span></div><pre class="pg-output" id="pg-output" role="region" tabindex="0" aria-label="${e(c.preview)}">${e(result())}</pre><div class="pg-result-actions"><button type="button" data-pg-action="copy">${e(c.copy)}</button><button type="button" data-pg-action="download">${e(c.download)}</button><span id="pg-notice" role="status">${e(notice)}</span></div><p class="pg-local-note">${e(c.localNote)}</p><a class="pg-task-link" id="pg-task-link" href="${taskLinks[state.scenario]}">${e(c.startTask)}${ctx.icon?.('arrow')||''}</a></div></div></div></section>`;}
  function validationMessage(c){if(!validation)return '';return validation.valid?c.checkPass:c.checkMissing+' '+validation.missing.map(key=>c.nodeLabels[fields.indexOf(key)]).join(' · ');}
  function sync(refreshEditor=false){const c=copy(),s=effective(state,c);
   if(get('pg-output'))get('pg-output').textContent=result();
   if(get('pg-status'))get('pg-status').textContent=status(c);
   if(get('pg-field-label'))get('pg-field-label').textContent=c.nodeLabels[selected];
   if(get('pg-step-note'))get('pg-step-note').textContent=c.nodeNotes[selected];
   const input=get('pg-field');if(input){input.dataset.pgInput=fields[selected];if(refreshEditor)input.value=s[fields[selected]];input.setAttribute('aria-invalid',String(!!validation?.missing.includes(fields[selected])));}
   if(get('pg-count'))get('pg-count').textContent=s[fields[selected]].length+'/600';
   if(get('pg-depth-value'))get('pg-depth-value').textContent=c.depths[state.detail-1];
   if(get('pg-depth')){get('pg-depth').value=state.detail;get('pg-depth').setAttribute('aria-valuetext',c.depths[state.detail-1]);}
   if(get('pg-notice'))get('pg-notice').textContent=notice;
   if(get('pg-validation')){get('pg-validation').textContent=validationMessage(c);get('pg-validation').classList.toggle('has-error',!!validation&&!validation.valid);}
   get('pg-task-link')?.setAttribute('href',taskLinks[state.scenario]);get('pg-result')?.classList.toggle('is-ready',ready);
   get('tai-playground')?.setAttribute('data-state',ready?'ready':state.useExample?'example':'draft');
   all('[data-pg-node]').forEach(button=>{const active=Number(button.dataset.pgNode)===selected;button.classList.toggle('is-selected',active);button.setAttribute('aria-pressed',String(active));});
   all('[data-pg-scenario]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.pgScenario===state.scenario)));
   all('[data-pg-constraint]').forEach(button=>{button.setAttribute('aria-pressed',String(state[button.dataset.pgConstraint]));const mark=button.querySelector?.('span');if(mark)mark.textContent=state[button.dataset.pgConstraint]?'✓':'+';});
   all('[data-pg-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.pgView===view)));
   all('.pg-workspace').forEach(el=>el.dataset.view=view);all('[data-pg-action="undo"]').forEach(button=>button.hidden=!undoState);
  }
  function edited(){version++;ready=false;validation=null;notice='';sync();}
  function handleInput(target){const key=target?.dataset?.pgInput;if(!key)return false;if(fields.includes(key)){if(state.useExample)state={...effective(state,copy()),useExample:false};state[key]=String(target.value).slice(0,600);}else if(key==='detail')state.detail=normalize({detail:target.value}).detail;else return false;edited();return true;}
  function handleClick(target){const button=target?.closest?.('[data-pg-scenario], [data-pg-node], [data-pg-constraint], [data-pg-action], [data-pg-view]');if(!button)return false;const d=button.dataset;
   if(scenarios.includes(d.pgScenario)){state.scenario=d.pgScenario;selected=0;edited();sync(true);}
   else if(d.pgNode!==undefined){const step=Number(d.pgNode);if(!Number.isInteger(step)||step<0||step>3)return false;selected=step;sync(true);}
   else if(['edit','preview'].includes(d.pgView)){view=d.pgView;sync();}
   else if(['sources','steps'].includes(d.pgConstraint)){state[d.pgConstraint]=!state[d.pgConstraint];edited();}
   else if(d.pgAction==='run'){version++;validation=validate(state,copy());ready=validation.valid;notice='';if(!ready){selected=fields.indexOf(validation.missing[0]);view='edit';}sync(true);if(!ready)get('pg-field')?.focus();}
   else if(d.pgAction==='reset'){undoState={...state};state=normalize({scenario:state.scenario,sources:true,steps:true});selected=0;edited();sync(true);}
   else if(d.pgAction==='undo'){if(undoState){state=undoState;undoState=null;edited();sync(true);}}
   else if(d.pgAction==='copy'){const generation=version;const written=root.navigator?.clipboard?.writeText?.(result());Promise.resolve(written===undefined?Promise.reject(new Error('clipboard unavailable')):written).then(()=>{if(generation===version){notice=copy().copied;sync();}},()=>{if(generation===version){notice=copy().copyFailed;sync();}});}
   else if(d.pgAction==='download'){const blob=new Blob([result()],{type:'text/plain;charset=utf-8'}),url=root.URL.createObjectURL(blob),anchor=doc.createElement('a');objectUrls.add(url);anchor.href=url;anchor.download=`TAI-${state.scenario}-brief.txt`;anchor.click();const timer=timeout(()=>{root.URL.revokeObjectURL(url);objectUrls.delete(url);timers.delete(timer);},1000);timers.add(timer);}
   else return false;return true;
  }
  function mount(){sync(true);}
  function destroy(){version++;timers.forEach(clear);timers.clear();objectUrls.forEach(url=>root.URL.revokeObjectURL(url));objectUrls.clear();}
  return {render,mount,destroy,handleClick,handleInput,getState:()=>({...state,selected,busy:false,ready,validation,output:result()})};
 }
 const api={create,compose,normalize,validate};root.TAI_PLAYGROUND=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
