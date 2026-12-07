(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TAI_NEURAL = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const TAU = Math.PI * 2;
  const MODES = ['learn', 'create', 'apply'];
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const fract = x => x - Math.floor(x);
  const hash = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);

  // Shared topology lets the GPU interpolate between three genuinely different structures.
  function sampleShape(mode, index, count, out) {
    out = out || [0, 0, 0];
    const steps = 32, branches = Math.ceil(count / steps), branch = Math.floor(index / steps);
    const t = (index % steps) / (steps - 1), seed = hash(branch + 1);
    const azimuth = branch * 2.3999632297;
    if (mode === 'create') {
      const a = t * TAU * 1.1 + branch % 5 * .16;
      const ribbon = (Math.floor(branch / 5) / Math.ceil(branches / 5) - .5) * .45;
      out[0] = Math.sin(a) * 1.32 + ribbon * Math.cos(a * 2);
      out[1] = (t - .5) * 2.45 + Math.cos(a) * .20 + (branch % 5 - 2) * .065;
      out[2] = Math.cos(a) * .67 + ribbon * Math.sin(a * 2);
    } else if (mode === 'apply') {
      // Eight satellite clusters, connected by a cubic frame rather than a spherical cloud.
      const cluster = branch % 8;
      const center = [(cluster & 1 ? 1 : -1) * .73, (cluster & 2 ? 1 : -1) * .73, (cluster & 4 ? 1 : -1) * .73];
      const theta = azimuth + t * 2.0, phi = Math.acos(clamp(2 * seed - 1, -.999, .999));
      const r = Math.sin(t * Math.PI / 2) * .29;
      const mix = Math.min(1, t * 3);
      out[0] = center[0] * mix + Math.cos(theta) * Math.sin(phi) * r;
      out[1] = center[1] * mix + Math.cos(phi) * r;
      out[2] = center[2] * mix + Math.sin(theta) * Math.sin(phi) * r;
    } else {
      const phi = Math.acos(1 - 2 * (branch + .5) / branches);
      const radius = .045 + Math.pow(t, .78) * (1.10 + seed * .13);
      const bend = Math.sin(t * 7.2 + seed * TAU) * .13 * Math.sin(t * Math.PI);
      const angle = azimuth + bend * 2 + t * .20;
      out[0] = Math.cos(angle) * Math.sin(phi + bend) * radius;
      out[1] = Math.cos(phi + bend) * radius;
      out[2] = Math.sin(angle) * Math.sin(phi + bend) * radius;
    }
    return out;
  }

  function buildGeometry(particleCount) {
    const count = Math.max(64, Math.min(4000, Math.floor(particleCount / 32) * 32));
    const points = new Float32Array(count * 13), lines = [], point = [0, 0, 0];
    function vertex(index, meta) {
      const result = [];
      for (const mode of MODES) {sampleShape(mode, index, count, point); result.push(...point);}
      return result.concat(meta || [1, .2, hash(index + 4), 0]);
    }
    function line(a, b, alpha, hue) {
      lines.push(...vertex(a, [alpha, hue, hash(a), 1]), ...vertex(b, [alpha, hue, hash(b), 1]));
    }
    const branches = count / 32;
    for (let i = 0; i < count; i++) {
      const t = (i % 32) / 31, branch = Math.floor(i / 32);
      const bright = i % 32 === 31 || i % 32 === 19;
      const hue = branch % 17 === 0 ? .95 : t < .24 ? .54 : hash(branch + 2) * .40;
      points.set(vertex(i, [bright ? 5.8 + hash(i) * 3.0 : 1.8 + hash(i) * 2.8, hue, hash(i + 4), 0]), i * 13);
      if (i % 32 !== 31) line(i, i + 1, .26 + t * .30, hue);
      if (i % 32 === 31) {
        // Nearby Fibonacci branches form a fine neural cage at the edge of the core.
        for (const offset of [8, 13]) {
          const other = ((branch + offset) % branches) * 32 + 31;
          const a = sampleShape('learn', i, count), b = sampleShape('learn', other, count);
          if (Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]) < .64) line(i, other, .43, .3);
        }
      }
    }
    function orbitPoint(a, ring) {
      const radius = 1.43 + ring * .13, x = Math.cos(a) * radius, z = Math.sin(a) * radius;
      const tilt = [-.28, .84, -.94][ring];
      const y = -z * Math.sin(tilt), zz = z * Math.cos(tilt);
      const theta = ring * .61;
      return [x * Math.cos(theta) - y * Math.sin(theta), x * Math.sin(theta) + y * Math.cos(theta), zz];
    }
    for (let ring = 0; ring < 3; ring++) {
      for (let step = 0; step < 160; step++) {
        // Deliberate breaks suggest orbital instruments without making a solid wire sphere.
        if ((step + ring * 11) % 53 > 45) continue;
        for (let end = 0; end < 2; end++) {
          const a = (step + end) / 160 * TAU, p = orbitPoint(a, ring);
          lines.push(...p, p[0]*.98,p[1]*.98,p[2]*.98, ...p,
            ring === 1 ? .50 : .28, ring === 1 ? .96 : .30, a / TAU, 2);
        }
      }
    }
    for(let i=0;i<48;i++){
      const ring=Math.floor(i/16),tail=i%16;
      points.set([ring,0,0,0,0,0,0,0,0, 1.4+(1-tail/16)*4.5,ring===1?.96:.32,tail*.008,4],(count-48+i)*13);
    }
    // A single soft nucleus is rendered as a sprite, not a fullscreen filter or bitmap.
    const glow = new Float32Array([0,0,0, 0,0,0, 0,0,0, 110,.35,0,3]);
    return {points, lines: new Float32Array(lines), glow, count};
  }

  const VERTEX = `
    precision highp float;
    attribute vec3 aLearn; attribute vec3 aCreate; attribute vec3 aApply; attribute vec4 aMeta;
    uniform vec3 uWeights; uniform vec2 uRotation; uniform vec2 uViewport;
    uniform float uTime; uniform float uDpr; uniform float uPulse; uniform float uIntensity;
    varying vec3 vColor; varying float vAlpha; varying float vKind;
    void main(){
      vec3 p = aLearn*uWeights.x+aCreate*uWeights.y+aApply*uWeights.z;
      if(aMeta.w>3.5){
        float ring=aLearn.x; float a=uTime*(.28+ring*.06)+ring*2.0-aMeta.z;
        float r=1.43+ring*.13; float tilt=ring<.5?-.28:ring<1.5?.84:-.94;
        float x=cos(a)*r; float y=-sin(a)*r*sin(tilt); float z=sin(a)*r*cos(tilt);
        p=vec3(x*cos(ring*.61)-y*sin(ring*.61),x*sin(ring*.61)+y*cos(ring*.61),z);
      }
      float radius=length(p); float pulseWave=exp(-pow((radius-uPulse*2.7)*5.5,2.0))*step(0.001,uPulse)*step(uPulse,1.0);
      if(aMeta.w<1.5){
        p *= 1.0 + sin(uTime*.85+aMeta.z*6.283)*.013*uIntensity + pulseWave*.075;
      }
      float ay=uRotation.x+uTime*.065; float ax=uRotation.y-.18;
      if(aMeta.w>1.5 && aMeta.w<2.5) ay+=uTime*.025;
      mat3 ry=mat3(cos(ay),0.,-sin(ay),0.,1.,0.,sin(ay),0.,cos(ay));
      mat3 rx=mat3(1.,0.,0.,0.,cos(ax),sin(ax),0.,-sin(ax),cos(ax));
      p=rx*ry*p;
      float perspective=4.6/(4.6-p.z); float aspect=uViewport.x/uViewport.y;
      float s=aspect<.9 ? .49*aspect : .57;
      gl_Position=vec4(p.x*s*perspective/aspect,p.y*s*perspective,0.,1.);
      float front=clamp((p.z+1.5)/3.,.0,1.);
      vec3 electric=vec3(.10,.40,1.0), cyan=vec3(.15,.91,1.0), white=vec3(.82,.96,1.0), gold=vec3(1.,.69,.29);
      vColor=mix(electric,cyan,clamp(aMeta.y*2.3,0.,1.));
      vColor=mix(vColor,white,smoothstep(.40,.64,aMeta.y));
      if(aMeta.y>.8) vColor=gold;
      vColor=mix(vColor,white,pulseWave*.85);
      float signal=pow(max(0.,sin(radius*7.-uTime*2.2+aMeta.z*1.7)),12.);
      vAlpha=(.25+front*.65)*(1.+signal*.65+ pulseWave*2.0)*uIntensity;
      vKind=aMeta.w;
      if(aMeta.w>.5 && aMeta.w<2.5) vAlpha*=aMeta.x*.62;
      float size=aMeta.x*3.7*(.8+front*.5)*perspective*uDpr;
      if(aMeta.w>2.5 && aMeta.w<3.5){size=min(uViewport.x,uViewport.y)*.58; vAlpha=.32*uIntensity;}
      if(aMeta.w>3.5) vAlpha*=max(.15,1.-aMeta.z*6.);
      gl_PointSize=clamp(size,1.,220.);
    }
  `;
  const FRAGMENT = `
    precision mediump float;
    varying vec3 vColor; varying float vAlpha; varying float vKind;
    void main(){
      float alpha=vAlpha;
      if(vKind<.5 || vKind>2.5){
        float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard;
        float halo=exp(-d*d*5.8)*.38;
        float core=exp(-d*d*56.)*.9;
        alpha*=vKind>2.5 && vKind<3.5 ? exp(-d*d*4.5)*.55 : halo+core;
      }
      gl_FragColor=vec4(vColor*alpha,alpha);
    }
  `;

  function mount(options) {
    options = options || {};
    const root = options.root || (typeof document !== 'undefined' ? document : null);
    const doc = root && (root.nodeType === 9 ? root : root.ownerDocument), view = doc && doc.defaultView;
    const canvas = root && root.querySelector && root.querySelector('#tai-motion-canvas');
    const stage = root && root.querySelector && root.querySelector('#tai-motion-stage');
    let gl, program, buffers = [], locations, geometry;
    let supported = false, failed = false, contextLost = false, destroyed = false, offscreen = false;
    let media, reducedMotion = false, manualPaused = options.paused === true ? true : null;
    let mode = MODES.includes(options.mode) ? options.mode : 'learn';
    let raf = 0, frames = 0, lastTime = null, elapsed = 0, width = 0, height = 0, dpr = 1;
    let intensity = 1, pulsePhase = -1, pointerX = 0, pointerY = 0, rotationX = -.38, rotationY = .12;
    let drag = null, userRotationX = 0, userRotationY = 0, dragDistance = 0;
    let intersection, resizeObserver;
    const cleanups = [], weights = MODES.map(value => Number(value === mode));
    const paused = () => manualPaused === null ? reducedMotion : manualPaused;
    const canDraw = () => supported && !failed && !destroyed && !contextLost && !offscreen && !doc.hidden;
    const canAnimate = () => canDraw() && !paused();
    const state = () => ({supported:supported && !failed, mode, paused:paused(), reducedMotion, offscreen, running:Boolean(raf), destroyed,
      contextLost, frameCount:frames, particleCount:geometry ? geometry.count : 0, renderer:'webgl', intensity, pulse:pulsePhase,
      rotation:[rotationX,rotationY], dragging:Boolean(drag)});
    function markState() {
      if (stage && stage.dataset) {stage.dataset.motion = !supported || failed ? 'unavailable' : contextLost ? 'recovering' : paused() ? 'paused' : offscreen || doc.hidden ? 'idle' : 'active'; stage.dataset.renderer = supported ? 'webgl' : 'none';}
    }
    function listen(target, event, fn, opts) {
      if (!target || !target.addEventListener) return;
      target.addEventListener(event, fn, opts); cleanups.push(() => target.removeEventListener(event, fn, opts));
    }
    function stop() {if (raf && view) view.cancelAnimationFrame(raf); raf = 0; lastTime = null;}
    function schedule() {if (!canAnimate()) stop(); else if (!raf) raf = view.requestAnimationFrame(tick); markState();}
    function compile(type, source) {
      const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {gl.deleteShader(shader); throw new Error('Neural shader unavailable');}
      return shader;
    }
    function release() {
      if (!gl || contextLost) return;
      for (const buffer of buffers) gl.deleteBuffer(buffer); buffers = [];
      if (program) gl.deleteProgram(program); program = null;
    }
    function initialise() {
      const vertex = compile(gl.VERTEX_SHADER, VERTEX), fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT);
      program = gl.createProgram(); gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
      gl.deleteShader(vertex); gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Neural program unavailable');
      locations = {attributes:['aLearn','aCreate','aApply','aMeta'].map(name => gl.getAttribLocation(program,name)),
        weights:gl.getUniformLocation(program,'uWeights'), rotation:gl.getUniformLocation(program,'uRotation'), viewport:gl.getUniformLocation(program,'uViewport'),
        time:gl.getUniformLocation(program,'uTime'), dpr:gl.getUniformLocation(program,'uDpr'), pulse:gl.getUniformLocation(program,'uPulse'), intensity:gl.getUniformLocation(program,'uIntensity')};
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE); gl.disable(gl.DEPTH_TEST); gl.clearColor(0,0,0,0);
      buffers = [gl.createBuffer(),gl.createBuffer(),gl.createBuffer()];
      geometry = null; width = 0; height = 0;
    }
    function upload() {
      for (const [i,data] of [geometry.points,geometry.lines,geometry.glow].entries()) {
        gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i]); gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      }
    }
    function resize() {
      if (!canDraw()) return;
      try {
        const rect = stage.getBoundingClientRect(), nextWidth = Math.max(1,Math.round(rect.width || 1)), nextHeight = Math.max(1,Math.round(rect.height || 1));
        const nextDpr = Math.min(Number(view.devicePixelRatio) || 1,1.5);
        if (nextWidth === width && nextHeight === height && nextDpr === dpr) return;
        width=nextWidth; height=nextHeight; dpr=nextDpr; canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
        const count=width<520 ? 1600 : 3200;
        if (!geometry || geometry.count!==count) {geometry=buildGeometry(count); upload();}
        gl.viewport(0,0,canvas.width,canvas.height); draw();
      } catch (_) {failed=true; stop(); markState();}
    }
    function bind(index) {
      gl.bindBuffer(gl.ARRAY_BUFFER,buffers[index]);
      for (let i=0;i<4;i++) {gl.enableVertexAttribArray(locations.attributes[i]); gl.vertexAttribPointer(locations.attributes[i],i===3?4:3,gl.FLOAT,false,52,i*12);}
    }
    function draw() {
      if (!canDraw() || !geometry) return;
      try {
        gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(program);
        gl.uniform3f(locations.weights,weights[0],weights[1],weights[2]);
        gl.uniform2f(locations.rotation,rotationX,rotationY); gl.uniform2f(locations.viewport,canvas.width,canvas.height);
        gl.uniform1f(locations.time,elapsed); gl.uniform1f(locations.dpr,dpr); gl.uniform1f(locations.pulse,pulsePhase); gl.uniform1f(locations.intensity,intensity);
        bind(2); gl.drawArrays(gl.POINTS,0,1);
        bind(1); gl.drawArrays(gl.LINES,0,geometry.lines.length/13);
        bind(0); gl.drawArrays(gl.POINTS,0,geometry.count);
        frames++;
      } catch (_) {failed=true; stop(); markState();}
    }
    function tick(time) {
      raf=0; if (!canAnimate()) return;
      // High refresh displays should not multiply GPU work for a decorative scene.
      if(lastTime!==null && time-lastTime<(width<520?32:16)){schedule();return;}
      const delta=lastTime===null?0:Math.min((time-lastTime)/1000,.05); lastTime=time; elapsed+=delta;
      const blend=1-Math.exp(-delta*3.2);
      for (let i=0;i<3;i++) weights[i]+=(Number(MODES[i]===mode)-weights[i])*blend;
      rotationX+=(userRotationX+pointerX*.18-.38-rotationX)*Math.min(1,delta*5);
      rotationY+=(userRotationY-pointerY*.12+.12-rotationY)*Math.min(1,delta*5);
      if (pulsePhase>=0) {pulsePhase+=delta*.72; if(pulsePhase>1.15)pulsePhase=-1;}
      draw(); schedule();
    }
    function refresh() {if(canDraw()){resize(); if(paused())draw();} schedule();}
    function setMode(value) {
      if(destroyed || !MODES.includes(value) || value===mode)return;
      mode=value; if(paused()){for(let i=0;i<3;i++)weights[i]=Number(MODES[i]===mode); draw();} else pulse(); schedule();
    }
    function setPaused(value){if(destroyed)return; manualPaused=Boolean(value); schedule();}
    function pulse(){if(destroyed || paused())return; pulsePhase=.001; schedule();}
    function setIntensity(value){if(destroyed || !Number.isFinite(Number(value)))return; intensity=clamp(Number(value),.3,1.4); if(paused())draw();}
    function endDrag(event){
      if(!drag || event.pointerId!==drag.id)return;
      if(dragDistance<5 && !paused())pulse();
      try{if(stage.hasPointerCapture && stage.hasPointerCapture(drag.id))stage.releasePointerCapture(drag.id);}catch(_){}
      drag=null; markState();
    }
    function destroy(){
      if(destroyed)return; destroyed=true; stop();
      if(drag){try{stage.releasePointerCapture(drag.id);}catch(_){} drag=null;}
      cleanups.forEach(fn=>fn()); if(intersection)intersection.disconnect(); if(resizeObserver)resizeObserver.disconnect();
      try{release();}catch(_){} geometry=null;
    }
    const controller={setMode,setPaused,destroy,getState:state,pulse,setIntensity};
    if(!canvas || !stage || !view || !view.requestAnimationFrame){markState();return controller;}
    try {
      gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
      if(!gl){markState();return controller;} initialise(); supported=true;
    }catch(_){failed=true;try{release();}catch(_){}markState();return controller;}
    try{media=view.matchMedia && view.matchMedia('(prefers-reduced-motion: reduce)');reducedMotion=Boolean(media&&media.matches);}catch(_){}
    listen(media,'change',event=>{reducedMotion=Boolean(event.matches);schedule();});
    listen(doc,'visibilitychange',refresh);
    listen(canvas,'webglcontextlost',event=>{event.preventDefault();contextLost=true;stop();markState();});
    listen(canvas,'webglcontextrestored',()=>{
      if(destroyed)return;contextLost=false;
      try{initialise();failed=false;refresh();}catch(_){failed=true;stop();markState();}
    });
    listen(stage,'pointerdown',event=>{
      if(paused() || event.button>0 || !canDraw() || (event.target.closest && event.target.closest('button,a,input')))return;
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,rx:userRotationX,ry:userRotationY};dragDistance=0;
      try{stage.setPointerCapture(event.pointerId);}catch(_){}
    });
    listen(stage,'pointermove',event=>{
      if(paused() || !canDraw())return;
      const rect=stage.getBoundingClientRect();
      if(drag && event.pointerId===drag.id){
        const dx=event.clientX-drag.x,dy=event.clientY-drag.y;dragDistance=Math.max(dragDistance,Math.hypot(dx,dy));
        userRotationX=drag.rx+dx*.009;userRotationY=clamp(drag.ry+dy*.006,-1.3,1.3);
      }else if(event.pointerType!=='touch'){
        pointerX=clamp((event.clientX-rect.left)/Math.max(1,rect.width)*2-1,-1,1);
        pointerY=clamp((event.clientY-rect.top)/Math.max(1,rect.height)*2-1,-1,1);
      }
    },{passive:true});
    listen(stage,'pointerup',endDrag);listen(stage,'pointercancel',endDrag);listen(stage,'lostpointercapture',()=>{drag=null;});
    listen(stage,'pointerleave',()=>{pointerX=0;pointerY=0;},{passive:true});
    if(view.IntersectionObserver){intersection=new view.IntersectionObserver(entries=>{if(destroyed||!entries.length)return;offscreen=!entries[0].isIntersecting;refresh();},{threshold:0});intersection.observe(stage);}
    if(view.ResizeObserver){resizeObserver=new view.ResizeObserver(resize);resizeObserver.observe(stage);}else listen(view,'resize',resize,{passive:true});
    resize();schedule();return controller;
  }
  return {mount,sampleShape,buildGeometry,MODES:Object.freeze(MODES.slice())};
});
