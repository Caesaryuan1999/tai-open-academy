(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TAI=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const LANGUAGES=['en','zh','fr','ru','es','ar'];
 const COUNTRIES='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
 const isMinor=age=>['0-5','6-12','6-9','10-12','13-17'].includes(age);
 const validCourse=id=>/^c(0[1-9]|1[0-9]|2[0-4])$/.test(id||'');
 function validateProfile(p){
  const errors={};
  if(!p.name||p.name.trim().length<2)errors.name='nameError';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email||''))errors.email='emailError';
  if(!['self','guardian','organization'].includes(p.role))errors.role='requiredError';
  if(!['0-5','6-12','13-17','18-24','25-44','45-64','65+'].includes(p.age))errors.age='requiredError';
  if(!COUNTRIES.includes(p.country))errors.country='requiredError';
  try{if(!p.timezone)throw Error();new Intl.DateTimeFormat('en',{timeZone:p.timezone}).format();}catch{errors.timezone='requiredError';}
  if(isMinor(p.age)&&(p.role!=='guardian'||p.guardian!==true))errors.guardian='guardianError';
  return errors;
 }
 function validateLearning(p){
  const errors={};
  if(p.age==='0-5'?p.course!=='family':!validCourse(p.course))errors.course='requiredError';
  if(!LANGUAGES.includes(p.language))errors.language='requiredError';
  if(!['self','group','unsure'].includes(p.format))errors.format='requiredError';
  return errors;
 }
 function filterCourses(courses,{query='',track='',level='',savedOnly=false,saved=[],age='',path='',access='',direction=''}={}){
  const q=query.trim().toLocaleLowerCase();
  return courses.filter(c=>(!q||[c.title,c.description,c.outcome,c.exercise?.title,c.exercise?.outcome].filter(Boolean).join(' ').toLocaleLowerCase().includes(q))&&(track===''||c.track===Number(track))&&(level===''||c.level===Number(level))&&(!savedOnly||saved.includes(c.id))&&(!age||c.ages?.includes(age))&&(!path||c.path===path)&&(!access||c.access===access)&&(!direction||c.directionId===direction));
 }
 const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const catalogValues={view:['practice','all'],show:['12','18','24'],age:['6-9','10-12','13-17','18-24','25-39','40-49','50-60'],direction:['foundation','film','visual-design','marketing','office-automation','data-analysis','app-development','knowledge-support','teaching-design','ai-quality','fde'],path:['core','film','fde','everyday'],access:['free','member','studio'],level:['1','2','3','4'],track:['0','1','2','3','4','5']};
 function catalogFilters(params){
  const filters={};
  for(const [key,values] of Object.entries(catalogValues)){const value=params.get(key);if(values.includes(value))filters[key]=value;}
  const query=(params.get('query')||'').trim().slice(0,200);if(query)filters.query=query;
  if(params.get('saved')==='1')filters.savedOnly=true;
  return filters;
 }
 function catalogHash(filters={}){
  const params=new URLSearchParams();
  for(const [key,values] of Object.entries(catalogValues)){const value=String(filters[key]??'');if(values.includes(value))params.set(key,value);}
  const query=String(filters.query||'').trim().slice(0,200);if(query)params.set('query',query);
  if(filters.savedOnly===true)params.set('saved','1');
  return '#/courses'+(params.size?'?'+params.toString():'');
 }
 function parseRoute(hash){
  const [path,query='']=String(hash||'#/').replace(/^#/,'').split('?');
  const clean=path.replace(/\/$/,'')||'/';
  if(clean==='/')return{page:'home'};
  if(clean==='/study')return {page:'study'};
  const studio=clean.match(/^\/studio\/c13(?:\/(intent|beats|shots|revision))?$/);
  if(studio)return {page:'studio',id:'c13',lesson:studio[1]||''};
  if(clean==='/lesson/c01')return{page:'lesson',id:'c01'};
  if(clean==='/ai'){const course=new URLSearchParams(query).get('course');return{page:'ai',...(validCourse(course)?{course}:{})};}
  if(['/public','/membership','/framework','/status','/ai','/ai-demo','/privacy'].includes(clean))return{page:clean.slice(1)};
  const task=clean.match(/^\/task\/(c01|c21|c13|c17)$/);
  if(task){
   const params=new URLSearchParams(query), source=params.get('source');
   const valid=['scope','outcome','step-1','step-2','step-3','criteria'].some(section=>source===task[1]+'-'+section);
   const route={page:'task',id:task[1]};
   const lesson=params.get('lesson');
   if(task[1]==='c13'&&['intent','beats','shots','revision'].includes(lesson))route.lesson=lesson;
   if(valid)route.source=source;
   else if(params.get('settings')==='drafts')route.draftSettings=true;
   else if(task[1]==='c13'&&params.get('example')==='revision')route.revisionExample=true;
   else if(params.get('resume')==='1')route.resume=true;
   return route;
  }
  if(clean==='/courses')return{page:'courses',...catalogFilters(new URLSearchParams(query))};
  if(['/about','/courses','/research'].includes(clean))return{page:clean==='/about'?'about':clean==='/courses'?'courses':'research'};
  if(clean==='/apply'){const params=new URLSearchParams(query),course=params.get('course'),plan=params.get('plan');return{page:'apply',...(validCourse(course)?{course}:{}),...(course==='c13'&&['recorded','mentor'].includes(plan)?{plan}:{})};}
  let m=clean.match(/^\/courses\/(c(?:0[1-9]|1[0-9]|2[0-4]))$/);if(m)return{page:'course',id:m[1]};
  m=clean.match(/^\/research\/(t0[1-6])$/);if(m)return{page:'topic',id:m[1]};
  return{page:'notfound'};
 }
 return {validateProfile,validateLearning,filterCourses,escapeHtml,parseRoute,catalogHash,LANGUAGES,COUNTRIES,isMinor,validCourse};
});
