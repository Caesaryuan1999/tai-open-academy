(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TAI_FORUM_CORE=api;})(globalThis,function(){
 'use strict';
 const KEY='tai-forum-drafts-v1',LIMITS={title:120,body:6000,tried:3000,help:2000,evidence:2000};
 const categories=['0','1','2','3','4','5'],kinds=['0','1','2','3'];
 function filters(hash){const p=new URLSearchParams(String(hash||'').split('?')[1]||'');return{query:(p.get('query')||'').trim().slice(0,200),category:categories.includes(p.get('category'))?p.get('category'):'',kind:kinds.includes(p.get('kind'))?p.get('kind'):'',followed:p.get('followed')==='1'};}
 function hash(f={},id=''){const p=new URLSearchParams();if(f.query?.trim())p.set('query',f.query.trim().slice(0,200));if(categories.includes(f.category))p.set('category',f.category);if(kinds.includes(f.kind))p.set('kind',f.kind);if(f.followed)p.set('followed','1');return '#/research'+(/^t0[1-6]$/.test(id)?'/'+id:'')+(p.size?'?'+p.toString():'');}
 function links(value){return String(value||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);}
 function validate(d){const errors={};if(!String(d.title||'').trim())errors.title='fieldRequired';else if(d.title.trim().length<6)errors.title='titleShort';if(!String(d.body||'').trim())errors.body='fieldRequired';else if(d.body.trim().length<20)errors.body='bodyShort';for(const [key,max]of Object.entries(LIMITS))if(String(d[key]||'').length>max)errors[key]='tooLong';const urls=links(d.evidence);if(urls.length>5)errors.evidence='tooManyLinks';else for(const link of urls){try{const u=new URL(link);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error();}catch{errors.evidence='invalidLink';break;}}return errors;}
 function normalize(d){if(!d||typeof d!=='object'||!/^d-[a-z0-9-]{1,64}$/i.test(d.id||''))return null;const result={id:d.id};for(const [key,max]of Object.entries(LIMITS)){if(typeof d[key]!=='string'||d[key].length>max)return null;result[key]=d[key];}result.category=categories.includes(d.category)?d.category:'0';result.kind=kinds.includes(d.kind)?d.kind:'0';result.topic=/^t0[1-6]$/.test(d.topic||'')?d.topic:'';result.replyKind=['0','1','2'].includes(d.replyKind)?d.replyKind:'0';result.updated=Number.isFinite(d.updated)&&d.updated>=0&&d.updated<=8640000000000000?d.updated:0;return result;}
 function repository(storage){
  function read(){try{const raw=storage?.getItem(KEY);if(!raw)return{drafts:[],error:null};if(raw.length>350000)throw Error();const data=JSON.parse(raw);if(!Array.isArray(data)||data.length>20)throw Error();const drafts=data.map(normalize);if(drafts.some(d=>!d)||new Set(drafts.map(d=>d.id)).size!==drafts.length)throw Error();return{drafts,error:null};}catch{return{drafts:[],error:'loadFailed'};}}
  function write(drafts){try{if(!storage)throw Error();const serialized=JSON.stringify(drafts);if(serialized.length>350000)throw Error();storage.setItem(KEY,serialized);return{drafts,error:null};}catch{return{drafts:[],error:'saveFailed'};}}
  function save(draft,expectedDraft){
   const d=normalize(draft);if(!d)return{error:'saveFailed'};const data=read();if(data.error)return data;
   // Detect sequential edits from an older snapshot. localStorage does not provide atomic compare-and-write.
   if(expectedDraft!==undefined){const expected=expectedDraft===null?null:normalize(expectedDraft),existing=data.drafts.find(item=>item.id===d.id)||null;if(expectedDraft!==null&&(!expected||expected.id!==d.id))return{error:'saveFailed'};if(JSON.stringify(existing)!==JSON.stringify(expected))return{error:'conflict'};}
   const list=data.drafts.filter(item=>item.id!==d.id);if(list.length>=20)return{error:'limitReached'};return write([d,...list]);
  }
  function remove(id){const data=read();if(data.error)return data;return write(data.drafts.filter(d=>d.id!==id));}
  function backup(){try{if(!storage)throw Error();const raw=storage.getItem(KEY);if(typeof raw!=='string')throw Error();return{raw,error:null};}catch{return{raw:null,error:'backupFailed'};}}
  function resetCorrupt(){const data=read();if(!data.error)return{drafts:data.drafts,error:'resetNotNeeded'};try{if(!storage)throw Error();storage.removeItem(KEY);if(storage.getItem(KEY)!==null)throw Error();return{drafts:[],error:null};}catch{return{drafts:[],error:'resetFailed'};}}
  return{read,save,remove,backup,resetCorrupt};
 }
 return{KEY,LIMITS,filters,hash,links,validate,normalize,repository};
});
