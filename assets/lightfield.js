(function (root) {
  'use strict';
  const TAU = Math.PI * 2, MODES = ['learn', 'create', 'apply'];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function shape(mode, t, band = 0) {
    const a = t * TAU;
    if (mode === 'create') {
      const radius = .84 + .29 * Math.cos(3 * a);
      return [radius * Math.cos(2 * a), .56 * Math.sin(3 * a) + band * .02, radius * Math.sin(2 * a)];
    }
    if (mode === 'apply') {
      // The eight corners are genuinely connected, not decorative activity counts.
      const corners = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[-1,-1,1]];
      const f = (t % 1) * (corners.length - 1), i = Math.floor(f), k = f-i;
      return corners[i].map((v,axis)=>(v+(corners[i+1][axis]-v)*k)*.73);
    }
    const latitude = (band / 8 - .5) * Math.PI * .82;
    return [Math.cos(a)*Math.cos(latitude), Math.sin(latitude), Math.sin(a)*Math.cos(latitude)];
  }
  function create(stage, options = {}) {
    const doc = options.document || root.document, view = options.view || doc?.defaultView || root;
    const canvas = stage?.querySelector?.('canvas'), ctx = canvas?.getContext?.('2d', {alpha:true});
    let mode = MODES.includes(options.mode) ? options.mode : 'create';
    let destroyed = false, failed = !ctx, paused = Boolean(options.paused), visible = true, frame = 0;
    let width = 600, height = 420, dpr = 1, time = 0, last = null, renderedAt = -Infinity, draws = 0;
    let pointer = [0,0], camera = [0,0], blend = 1, previousMode = mode;
    const cleanup = [], pref = view.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reduced = Boolean(pref?.matches), resizeObserver, intersectionObserver;
    function listen(target, event, handler, options) {
      if (!target?.addEventListener) return;
      target.addEventListener(event, handler, options);
      cleanup.push(()=>target.removeEventListener(event, handler, options));
    }
    function point(p) {
      const y = time * .36 + .47 + camera[0], x = -.27 + camera[1];
      let px = p[0] * Math.cos(y) + p[2] * Math.sin(y), pz = p[2] * Math.cos(y) - p[0] * Math.sin(y);
      const py = p[1] * Math.cos(x) - pz * Math.sin(x); pz = p[1]*Math.sin(x)+pz*Math.cos(x);
      const perspective = 4.8 / (4.8 - pz), scale = Math.min(width*.30,height*.345);
      return [width*.5+px*scale*perspective, height*.47+py*scale*perspective, pz, perspective];
    }
    function path(points, color, line = 1, close = false) {
      ctx.beginPath(); points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
      if (close) ctx.closePath(); ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke();
    }
    function halo(x,y,r,color) {
      const gradient=ctx.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,color);gradient.addColorStop(1,'rgba(39,132,255,0)');
      ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
    }
    function orb(p, radius, alpha=1) {
      halo(p[0],p[1],radius*3,`rgba(29,141,255,${alpha*.22})`);
      ctx.beginPath();ctx.arc(p[0],p[1],radius,0,TAU);ctx.fillStyle=`rgba(20,106,237,${alpha})`;ctx.fill();
      ctx.beginPath();ctx.arc(p[0]-radius*.22,p[1]-radius*.25,Math.max(.65,radius*.34),0,TAU);ctx.fillStyle=`rgba(222,251,255,${alpha})`;ctx.fill();
    }
    function drawSculpture(which, opacity=1) {
      ctx.save();ctx.globalAlpha=opacity;
      const lines=[], ribbons=[], nodes=[];
      if (which === 'create') {
        for(let i=0;i<168;i++) {
          const a=shape('create',i/168),b=shape('create',(i+1)/168);
          const normal=p=>{const r=Math.hypot(p[0],p[2]);return [p[0]/r*.12,.065,p[2]/r*.12];};
          const na=normal(a),nb=normal(b);
          const vertices=[a.map((v,j)=>v-na[j]),b.map((v,j)=>v-nb[j]),b.map((v,j)=>v+nb[j]),a.map((v,j)=>v+na[j])].map(point);
          ribbons.push({vertices,depth:vertices.reduce((v,p)=>v+p[2],0)/4,index:i});
        }
        ribbons.sort((a,b)=>a.depth-b.depth).forEach(({vertices,depth,index})=>{
          const light=clamp((depth+1.3)/2.6,0,1), shine=Math.sin(index/168*TAU*3+time*.3)*.5+.5;
          ctx.beginPath();vertices.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
          ctx.fillStyle=`rgba(${Math.round(20+light*20)},${Math.round(76+light*90+shine*25)},${Math.round(204+light*45)},${.34+light*.52})`;ctx.fill();
          path([vertices[0],vertices[1]],`rgba(14,81,205,${.2+light*.48})`,.9);
          path([vertices[3],vertices[2]],`rgba(139,235,255,${.45+light*.55})`,1.8);
          if(index%4===0)path([vertices[0],vertices[3]],'rgba(219,249,255,.22)',.65);
        });
        for(let i=0;i<7;i++)nodes.push(point(shape('create',(time*.075+i/7)%1)));
      } else if (which === 'learn') {
        for(let band=0;band<=8;band++)lines.push(Array.from({length:97},(_,i)=>point(shape('learn',i/96,band))));
        for(let band=0;band<12;band++) {
          const a=band/12*TAU;
          lines.push(Array.from({length:65},(_,i)=>{const t=i/64*Math.PI;return point([Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)]);}));
        }
        lines.forEach((line,i)=>path(line,i<9?'rgba(32,111,232,.48)':'rgba(23,121,247,.23)',i<9?1.5:.8));
        for(let i=0;i<18;i++){const a=time*.5+i*2.399963,z=1-2*(i+.5)/18,r=Math.sqrt(1-z*z);nodes.push(point([Math.cos(a)*r,z,Math.sin(a)*r]));}
        halo(width*.5,height*.47,Math.min(width,height)*.24,'rgba(63,166,255,.17)');
      } else {
        const corners=Array.from({length:8},(_,i)=>[i&1?.73:-.73,i&2?.73:-.73,i&4?.73:-.73]);
        corners.forEach((a,i)=>corners.forEach((b,j)=>{
          const diff=i^j;if(j>i && (diff===1||diff===2||diff===4)) {
            path([point(a),point(b)],'rgba(22,105,235,.66)',2);
            const k=(time*.35+(i+j)/10)%1;nodes.push(point(a.map((v,n)=>v+(b[n]-v)*k)));
          }
        }));
        corners.forEach(p=>{const a=point(p);orb(a,5*a[3],.82);path([point([0,0,0]),a],'rgba(0,169,222,.22)',.85);});
        // Projected planes make the architecture readable in depth.
        [[0,1,3,2],[4,5,7,6]].forEach(ids=>{
          const points=ids.map(i=>point(corners[i]));ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p.slice(0,2)):ctx.moveTo(...p.slice(0,2)));ctx.closePath();ctx.fillStyle='rgba(40,144,255,.045)';ctx.fill();
        });
      }
      nodes.sort((a,b)=>a[2]-b[2]).forEach(p=>orb(p,2.7*p[3],.72));
      ctx.restore();
    }
    function draw() {
      if(destroyed||failed||!visible||doc?.hidden)return;
      try {
        ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
        halo(width*.5,height*.5,Math.min(width,height)*.54,'rgba(70,158,255,.12)');
        // The projection is anchored to a ground plane, rather than floating UI cards.
        const groundY=height*.87, groundR=Math.min(width*.32,height*.4);
        ctx.save();ctx.translate(width*.5,groundY);ctx.scale(1,.19);
        halo(0,0,groundR,'rgba(28,110,239,.18)');
        [1,.75,.48].forEach((r,i)=>{ctx.beginPath();ctx.ellipse(0,0,groundR*r,groundR*r,0,0,TAU);ctx.strokeStyle=`rgba(49,132,238,${.14+i*.035})`;ctx.lineWidth=1.8;ctx.stroke();});ctx.restore();
        const orbit=Array.from({length:121},(_,i)=>{const a=i/120*TAU;return point([Math.cos(a)*1.48,Math.sin(a)*.21,Math.sin(a)*1.13]);});
        path(orbit,'rgba(35,119,230,.22)',1);
        for(let i=0;i<3;i++){
          const a=time*.8+i/3*TAU;
          for(let j=10;j>=0;j--){const t=a-j*.017,p=point([Math.cos(t)*1.48,Math.sin(t)*.21,Math.sin(t)*1.13]);ctx.beginPath();ctx.arc(p[0],p[1],(j===0?3.2:1.2)*p[3],0,TAU);ctx.fillStyle=`rgba(0,155,227,${(1-j/12)*.85})`;ctx.fill();}
        }
        if(blend<1)drawSculpture(previousMode,1-blend);
        drawSculpture(mode,blend);
        // Stable sparse spatial markers, never synthetic analytics or a model status.
        for(let i=0;i<13;i++){
          const a=i*2.399963+time*.055,p=point([Math.cos(a)*(1.4+(i%3)*.12),Math.sin(i*1.7)*.85,Math.sin(a)*.7]);
          ctx.fillStyle='rgba(41,123,231,.26)';ctx.fillRect(p[0],p[1],1.7,1.7);
        }
        draws++;if(stage?.dataset)stage.dataset.lightfieldFrames=String(draws);
      } catch(error) {failed=true;cancel();stage?.classList?.add('lightfield-fallback');}
    }
    function canRun(){return !destroyed&&!failed&&!paused&&!reduced&&visible&&!doc?.hidden;}
    function cancel(){if(frame){view.cancelAnimationFrame?.(frame);frame=0;}last=null;}
    function tick(stamp){frame=0;if(!canRun())return;
      if(last===null)last=stamp;const delta=Math.min(.08,Math.max(0,(stamp-last)/1000));last=stamp;time+=delta;
      camera=camera.map((v,i)=>v+(pointer[i]-v)*.09);blend=Math.min(1,blend+delta*3);
      if(stamp-renderedAt>=1000/30-1){draw();renderedAt=stamp;}
      if(canRun())frame=view.requestAnimationFrame(tick);
    }
    function sync(){cancel();if(canRun())frame=view.requestAnimationFrame?.(tick)||0;}
    function resize(){if(destroyed)return;const box=stage.getBoundingClientRect();width=Math.max(1,box.width);height=Math.max(1,box.height);dpr=Math.min(view.devicePixelRatio||1,width<600?1.5:1.75);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);draw();}
    function setMode(next){if(destroyed||!MODES.includes(next)||next===mode)return;previousMode=mode;mode=next;blend=canRun()?0:1;stage?.setAttribute?.('data-field-mode',mode);draw();}
    function setPaused(next){if(destroyed)return;paused=Boolean(next);if(paused){pointer=[0,0];camera=[0,0];}sync();}
    function destroy(){if(destroyed)return;destroyed=true;cancel();cleanup.forEach(fn=>fn());cleanup.length=0;resizeObserver?.disconnect();intersectionObserver?.disconnect();}
    const api={setMode,setPaused,destroy,getState:()=>({mode,paused,reduced,visible,hidden:Boolean(doc?.hidden),destroyed,supported:!failed,frameCount:draws,running:Boolean(frame),time,rotation:camera.slice(),pixelRatio:dpr})};
    if(failed){stage?.classList?.add('lightfield-fallback');return api;}
    stage.setAttribute?.('data-field-mode',mode);
    listen(stage,'pointermove',event=>{if(paused||reduced||event.pointerType==='touch')return;const r=stage.getBoundingClientRect();pointer=[clamp((event.clientX-r.left)/r.width-.5,-.5,.5)*.55,clamp((event.clientY-r.top)/r.height-.5,-.5,.5)*.3];},{passive:true});
    listen(stage,'pointerleave',()=>{pointer=[0,0];},{passive:true});
    listen(doc,'visibilitychange',()=>{sync();if(!doc.hidden)draw();});
    listen(pref,'change',()=>{reduced=Boolean(pref.matches);pointer=[0,0];camera=[0,0];blend=1;sync();draw();});
    if(view.ResizeObserver){resizeObserver=new view.ResizeObserver(resize);resizeObserver.observe(stage);}else listen(view,'resize',resize);
    if(view.IntersectionObserver){intersectionObserver=new view.IntersectionObserver(entries=>{visible=entries.some(entry=>entry.isIntersecting);sync();if(visible)draw();},{threshold:.01});intersectionObserver.observe(stage);}
    resize();sync();return api;
  }
  const api={create,shape,MODES};root.TAI_LIGHTFIELD=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
