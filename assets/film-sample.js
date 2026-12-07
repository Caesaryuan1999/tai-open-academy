(function (root) {
  'use strict';
  const copy = {
    zh: ['看三个镜头怎样接起来', '《遗落的笔记本》', '逐镜文字与声音说明', '全景。失主离开工作桌，蓝色笔记本留在桌面。椅脚擦过地面。', '特写。拾到本子的人掀开封面，看见手绘的月牙。纸张沙沙响。', '中景。手提袋上的月牙和本子里的相同。拾到本子的人把它递还，脚步声停下。'],
    en: ['Watch the three cuts', 'The Lost Notebook', 'Shot descriptions and sound', 'Wide. The owner walks away from the worktable, leaving a blue notebook. A chair scrapes.', 'Insert. The finder opens the cover and sees a hand-drawn crescent. The paper rustles.', 'Medium. The tote bears the same crescent as the notebook. The finder hands it back. The footsteps stop.'],
    fr: ['Voir le raccord entre les trois plans', 'Le carnet oublié', 'Description des plans et des sons', 'Plan large. Le propriétaire quitte la table et y laisse un carnet bleu. Une chaise racle le sol.', 'Insert. La personne qui trouve le carnet ouvre la couverture et découvre un croissant dessiné à la main. Le papier bruisse.', 'Plan moyen. Le sac porte le même croissant que le carnet. Le carnet est rendu à son propriétaire. Les pas cessent.'],
    es: ['Ver cómo enlazan los tres planos', 'El cuaderno olvidado', 'Descripción de planos y sonidos', 'Plano general. La persona que se aleja de la mesa deja un cuaderno azul. Una silla roza el suelo.', 'Plano de detalle. Quien encuentra el cuaderno lo abre y ve una media luna dibujada a mano. Cruje el papel.', 'Plano medio. La bolsa lleva la misma media luna que el cuaderno. Quien lo encontró se lo devuelve a su dueño. Cesan los pasos.'],
    ru: ['Посмотреть склейки трёх планов', 'Забытый блокнот', 'Описание кадров и звуков', 'Общий план. Владелец уходит, оставив на столе синий блокнот. Стул скребёт по полу.', 'Деталь. Нашедший блокнот открывает обложку и видит нарисованный от руки полумесяц. Шуршит бумага.', 'Средний план. На сумке тот же полумесяц, что и в блокноте. Нашедший возвращает блокнот. Шаги затихают.'],
    ar: ['شاهد كيف ترتبط اللقطات الثلاث', 'الدفتر المنسي', 'وصف اللقطات والأصوات', 'لقطة عامة. يبتعد صاحب الدفتر عن طاولة العمل تاركاً عليها دفتراً أزرق. يُسمع احتكاك كرسي بالأرض.', 'لقطة تفصيلية. يفتح مَن عثر على الدفتر غلافه فيرى هلالاً مرسوماً باليد. تُسمع خشخشة الورق.', 'لقطة متوسطة. على الحقيبة الهلال نفسه المرسوم في الدفتر. يُعاد الدفتر إلى صاحبه ويتوقف صوت الخطوات.']
  };
  const cuts = [[0,4],[4,7],[7,12]];
  const names = {zh:'中文',en:'English',fr:'Français',es:'Español',ru:'Русский',ar:'العربية'};
  function render(lang) {
    const [heading,title,transcript,...cues]=copy[lang]||copy.en;
    const rows=cuts.map(([start,end],i)=>`<li><b dir="ltr">0:${String(start).padStart(2,'0')} – 0:${String(end).padStart(2,'0')}</b><span>${cues[i]}</span></li>`).join('');
    return `<section class="film-cut" aria-labelledby="film-cut-title"><h2 id="film-cut-title">${heading}</h2>
      <p>${title} · <span dir="ltr">00:12</span></p>
      <video id="film-cut" controls playsinline webkit-playsinline preload="metadata" poster="assets/c13-notebook-poster.png" aria-label="${title}" src="assets/c13-notebook.mp4"></video>
      <details><summary>${transcript}</summary><ol>${rows}</ol></details></section>`;
  }
  function bind(lang) {
    const player=document.getElementById('film-cut');
    if (!player) return;
    if (!root.VTTCue || !player.addTextTrack) return;
    const track=player.addTextTrack('captions',names[lang],lang);
    cuts.forEach(([start,end],i)=>track.addCue(new VTTCue(start,end,copy[lang][i+3])));
    track.mode='showing';
  }
  root.TAI_FILM_SAMPLE={render,bind};
})(globalThis);
