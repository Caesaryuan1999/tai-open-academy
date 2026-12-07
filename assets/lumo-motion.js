(function(root){
  'use strict';
  const TAU=Math.PI*2;
  const clamp=(n,low,high)=>Math.max(low,Math.min(high,n));
  const modes={learn:[1.22,-.32,.24],create:[.98,.25,.08],apply:[.64,-.46,.45]};

  // A local, bounded scene: perspective-projected paths behind and in front of the approved portrait.
  function create(host,options={}){
    const doc=options.document||host?.ownerDocument||root.document,win=doc?.defaultView||root;
    const back=host?.querySelector('[data-lumo-depth="back"]'),front=host?.querySelector('[data-lumo-depth="front"]'),body=host?.querySelector('.lumo-body');
    let contexts;
    try{contexts=[back?.getContext('2d'),front?.getContext('2d')];}catch{contexts=[];}
    let destroyed=false,raf=0,frames=0,greetings=0,paused=Boolean(options.paused),time=0,last=0,renderedAt=0;
    let width=600,height=460,radius=215,dpr=1,centerX=318,centerY=210,quality='full',rect=null;
    let mode=modes[options.mode]?options.mode:'create',pose=[...modes[mode]],greetAt=-100;
    let mouse={x:0,y:0},current={x:0,y:0},velocity={x:0,y:0};
    let resizeObserver=null,performanceSamples=0,slowSamples=0,lowPower=false;
    const blocked=new Set(),abort=new AbortController(),signal=abort.signal;
    const pref=win.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reduced=Boolean(pref?.matches);
    const ready=Boolean(host&&body&&contexts?.every(Boolean)&&contexts.length===2&&win.requestAnimationFrame);
    const allowed=()=>ready&&!destroyed&&!paused&&!reduced&&!blocked.size;
    const getState=()=>({running:Boolean(raf),paused,reduced,mode,frames,greetings,destroyed,quality,blocked:[...blocked]});
    function stateLabel(){if(host?.dataset)host.dataset.motionState=destroyed?'destroyed':!ready?'fallback':reduced?'reduced':paused?'paused':blocked.size?[...blocked][0]:'running';}
    function schedule(){if(allowed()&&!raf)raf=win.requestAnimationFrame(tick);stateLabel();}
    function sync(){if(!allowed()){if(raf)win.cancelAnimationFrame(raf);raf=0;last=0;renderedAt=0;}else schedule();stateLabel();}

    function project(x,y,z){
      const perspective=680/(680-z);
      return {x:centerX+x*perspective,y:centerY+y*perspective,z,k:perspective};
    }
    function orbit(angle,ring,expand=1){
      const r=radius*(1+ring*.14)*expand,tilt=pose[0]+ring*.18+Math.sin(time*.28+ring)*.05;
      const turn=pose[1]+ring*.36+current.x*.06+Math.sin(time*.17)*.045;
      const x=Math.cos(angle)*r,y=Math.sin(angle)*r;
      const yy=y*Math.cos(tilt),z=y*Math.sin(tilt);
      return project(x*Math.cos(turn)-yy*Math.sin(turn),x*Math.sin(turn)+yy*Math.cos(turn)+24,z);
    }
    function line(ctx,a,b,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
    function dot(ctx,p,size,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,size,0,TAU);ctx.fill();}
    function ellipse(ctx,x,y,rx,ry,color,lineWidth=1){ctx.strokeStyle=color;ctx.lineWidth=lineWidth;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.stroke();}
    function draw(dt=0){
      if(!ready||destroyed)return;
      const [rear,fore]=contexts;
      for(const ctx of contexts){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);}
      const greeting=Math.max(0,1-(time-greetAt)/2.1),greetingWave=Math.sin((1-greeting)*Math.PI);
      const float=Math.sin(time*1.35)*10,lean=Math.sin(time*.7)*1.5;
      const lift=greetingWave*24,hello=greeting*Math.sin((time-greetAt)*11)*6;
      body.style.transform=`perspective(850px) translate3d(${(current.x*15).toFixed(2)}px,${(float+current.y*9-lift).toFixed(2)}px,0) rotateX(${(-current.y*7).toFixed(2)}deg) rotateY(${(current.x*10).toFixed(2)}deg) rotateZ(${(lean+current.x*3+hello).toFixed(2)}deg)`;

      // A still-light pedestal and air particles give scale without affecting content contrast.
      const floorY=centerY+radius*.83;
      const pool=rear.createRadialGradient(centerX,floorY,2,centerX,floorY,radius*.9);
      pool.addColorStop(0,'rgba(143,203,255,.16)');pool.addColorStop(.45,'rgba(82,164,255,.06)');pool.addColorStop(1,'rgba(82,164,255,0)');
      rear.save();rear.translate(centerX,floorY);rear.scale(1,.22);rear.fillStyle=pool;
      rear.translate(-centerX,-floorY);rear.fillRect(centerX-radius,floorY-radius,radius*2,radius*2);rear.restore();
      for(let i=0;i<3;i++)ellipse(rear,centerX,floorY,radius*(.55+i*.17),radius*(.07+i*.027),`rgba(183,214,255,${.2-i*.045})`);
      const stars=quality==='full'?42:22;
      for(let i=0;i<stars;i++){
        const phase=i*2.39996,spread=.65+(i%13)/17;
        const x=centerX+Math.cos(phase+time*.022)*radius*spread*1.28+current.x*4;
        const y=centerY+Math.sin(phase)*radius*.95+Math.sin(time*.5+i)*5;
        const alpha=.14+.25*(.5+.5*Math.sin(time*.7+i*1.4));
        dot(rear,{x,y},i%7===0?1.5:.7,`rgba(223,237,255,${alpha})`);
      }
      const segments=quality==='full'?100:64;
      for(let ring=0;ring<3;ring++){
        let a=orbit(0,ring,1+greetingWave*.035);
        for(let j=1;j<=segments;j++){
          const b=orbit(j/segments*TAU,ring,1+greetingWave*.035),ctx=(a.z+b.z)>0?fore:rear;
          const brightness=ring===0?.35:.16;
          line(ctx,a,b,`rgba(184,220,255,${brightness})`,ring===0?1.1:.7);a=b;
        }
        // Short luminous tails travel through the same 3D path, including correct occlusion.
        const theta=time*(.48-ring*.09)*(ring===1?-1:1)+ring*2.2;
        for(let n=24;n>=0;n--){
          const phase=theta-n*.018*(ring===1?-1:1),a=orbit(phase,ring),b=orbit(phase+.024*(ring===1?-1:1),ring);
          const ctx=a.z>0?fore:rear,alpha=(1-n/25)*.78;
          const color=ring===1?`rgba(251,216,59,${alpha})`:`rgba(211,242,255,${alpha})`;
          line(ctx,a,b,color,(ring===1?2:2.6)*a.k);
        }
        const head=orbit(theta+.02,ring),ctx=head.z>0?fore:rear;
        dot(ctx,head,7*head.k,ring===1?'rgba(251,216,59,.1)':'rgba(141,218,255,.13)');
        dot(ctx,head,2.4*head.k,ring===1?'#fbd83b':'#f2fbff');
      }
      // Connecting paths are a visual cue for the existing "Build a system" mode.
      if(pose[2]>.13){
        const nodes=Array.from({length:6},(_,i)=>orbit(i/6*TAU+time*.11,1));
        for(let i=0;i<6;i++){const a=nodes[i],b=nodes[(i+2)%6],ctx=a.z+b.z>0?fore:rear;
          line(ctx,a,b,`rgba(184,220,255,${pose[2]*.42})`,.7);
          dot(ctx,a,2,'rgba(251,216,59,.65)');}
      }
      if(greeting>0){
        for(let wave=0;wave<2;wave++){
          const progress=clamp((time-greetAt-wave*.23)/1.8,0,1);
          if(progress<=0||progress>=1)continue;
          const rr=radius*(.35+progress*1.12),alpha=(1-progress)*.64;
          ellipse(fore,centerX,centerY+radius*.7,rr,rr*.22,`rgba(251,216,59,${alpha})`,1.6*(1-progress)+.5);
        }
      }
      frames++;
    }
    function tick(now){
      raf=0;if(!allowed()){sync();return;}
      const interval=quality==='full'?1000/60:1000/30;
      if(renderedAt&&now-renderedAt<interval-1){schedule();return;}
      const elapsed=last?now-last:interval,dt=Math.min(elapsed/1000,.04);last=now;renderedAt=now;time+=dt;
      // Damped physical follow, bounded timestep; no layout reads inside the animation loop.
      for(const axis of ['x','y']){velocity[axis]+=(mouse[axis]-current[axis])*90*dt;velocity[axis]*=Math.exp(-13*dt);current[axis]+=velocity[axis]*dt;}
      const blend=1-Math.exp(-4*dt);pose=pose.map((value,i)=>value+(modes[mode][i]-value)*blend);
      draw(dt);
      if(quality==='full'&&++performanceSamples<=120){if(elapsed>34)slowSamples++;if(performanceSamples===120&&slowSamples>36){lowPower=true;quality='economy';}}
      schedule();
    }
    function resize(){
      if(!ready||destroyed)return;
      rect=host.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);
      quality=width<460||lowPower?'economy':'full';radius=Math.min(width*.37,205);centerX=width*.53;centerY=height*.44;
      const portrait=host.querySelector('.lumo-portrait');
      if(portrait?.getBoundingClientRect){const box=portrait.getBoundingClientRect();centerX=box.left+box.width/2-rect.left;centerY=box.top+box.height/2-rect.top;}
      dpr=Math.min(win.devicePixelRatio||1,quality==='full'?2:1.5);
      for(const canvas of [back,front]){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
      draw();
    }
    function setPaused(value){if(destroyed)return;paused=Boolean(value);sync();}
    function setMode(value){if(destroyed||!modes[value])return;mode=value;if(host?.dataset)host.dataset.lumoMode=mode;}
    function setBlocked(reason,value){if(destroyed)return;if(value)blocked.add(reason);else blocked.delete(reason);sync();}
    function greet(){if(!allowed())return false;greetAt=time;greetings++;return true;}
    function destroy(){if(destroyed)return;destroyed=true;abort.abort();resizeObserver?.disconnect();pref?.removeEventListener?.('change',preference);if(raf)win.cancelAnimationFrame(raf);raf=0;host?.classList.remove('lumo-scene-ready');stateLabel();}
    function preference(){reduced=Boolean(pref.matches);greetAt=-100;mouse={x:0,y:0};current={x:0,y:0};velocity={x:0,y:0};sync();if(reduced){pose=[...modes[mode]];draw();}}
    if(ready){
      host.classList.add('lumo-scene-ready');setMode(mode);resize();
      host.addEventListener('pointermove',event=>{
        if(event.pointerType==='touch'||!allowed())return;
        // Read the rect on input only, so scroll cannot leave stale pointer coordinates.
        rect=host.getBoundingClientRect();mouse.x=clamp((event.clientX-rect.left)/rect.width*2-1,-1,1);mouse.y=clamp((event.clientY-rect.top)/rect.height*2-1,-1,1);
      },{signal,passive:true});
      host.addEventListener('pointerleave',()=>{mouse={x:0,y:0};},{signal,passive:true});
      if(win.ResizeObserver){resizeObserver=new win.ResizeObserver(resize);resizeObserver.observe(host);}
      else win.addEventListener?.('resize',resize,{signal,passive:true});
      pref?.addEventListener?.('change',preference);
      schedule();
    }else stateLabel();
    return {setPaused,setMode,setBlocked,greet,destroy,getState};
  }
  const api={create};root.TAI_LUMO_MOTION=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
