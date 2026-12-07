(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TAI_MOTION = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const TAU = Math.PI * 2;
  const MODES = ['learn', 'create', 'apply'];
  const LINE_COLORS = ['rgba(170,127,66,.10)', 'rgba(199,151,80,.23)', 'rgba(231,188,114,.43)', 'rgba(255,225,165,.69)'];
  const POINT_COLORS = ['rgba(180,146,91,.32)', 'rgba(228,185,114,.55)', 'rgba(255,226,174,.78)', 'rgba(255,246,217,.94)'];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  // Shared continuous parameterization lets every strand morph without allocating particles.
  function sampleShape(mode, u, v, time, out) {
    out = out || [0, 0, 0];
    const a = u * TAU, band = v * 2 - 1;
    const drift = Math.sin(a * 5 + time * .33) * .025;
    if (mode === 'create') {
      const twist = a * 1.5 + time * .08;
      out[0] = Math.sin(a) * 1.35 + band * .22 * Math.cos(twist);
      out[1] = Math.sin(a * 2) * .60 + band * .30 * Math.sin(twist);
      out[2] = Math.cos(a) * .70 + band * .20 * Math.cos(twist) + drift;
    } else if (mode === 'apply') {
      const inclination = band * 1.10 + .65;
      const radius = 1.13 + Math.cos(v * TAU) * .09;
      out[0] = Math.cos(a) * radius + band * .10;
      out[1] = Math.sin(a) * Math.cos(inclination) * 1.10;
      out[2] = Math.sin(a) * Math.sin(inclination) * 1.15 + drift;
    } else {
      const radius = 1.01 + .22 * Math.cos(a * 3) + band * .12;
      out[0] = radius * Math.cos(a * 2);
      out[1] = radius * Math.sin(a * 2) * .86;
      out[2] = .50 * Math.sin(a * 3) + band * .23 * Math.cos(a * 3) + drift;
    }
    return out;
  }

  function mount(options) {
    options = options || {};
    const root = options.root || (typeof document !== 'undefined' ? document : null);
    const doc = root && (root.nodeType === 9 ? root : root.ownerDocument);
    const view = doc && doc.defaultView;
    const canvas = root && root.querySelector && root.querySelector('#tai-motion-canvas');
    const stage = root && root.querySelector && root.querySelector('#tai-motion-stage');
    let context;
    try { context = canvas && canvas.getContext('2d', {alpha: true}); } catch (_) {}
    let mode = MODES.includes(options.mode) ? options.mode : 'learn';
    let manualPaused = options.paused === true ? true : null;
    let reducedMotion = false, offscreen = false, destroyed = false, failed = false;
    let raf = 0, frameCount = 0, lastTime = null, phase = .8, width = 0, height = 0;
    let rows = 0, columns = 0, count = 0, positions, backgroundGlow;
    let pointerX = 0, pointerY = 0, cameraX = 0, cameraY = 0;
    const weights = [mode === 'learn' ? 1 : 0, mode === 'create' ? 1 : 0, mode === 'apply' ? 1 : 0];
    const a = new Float32Array(3), b = new Float32Array(3), c = new Float32Array(3);
    const cleanup = [];
    let intersection, resizeObserver, media;
    const supported = Boolean(context && stage && view && view.requestAnimationFrame);
    const paused = () => manualPaused === null ? reducedMotion : manualPaused;
    const canAnimate = () => supported && !destroyed && !failed && !paused() && !offscreen && !doc.hidden;
    const canDraw = () => supported && !destroyed && !failed && !offscreen && !doc.hidden;
    const state = () => ({supported: supported && !failed, mode, paused: paused(), reducedMotion, offscreen,
      running: Boolean(raf), destroyed, frameCount, particleCount: count});

    function markState() {
      if (stage && stage.dataset) stage.dataset.motion = failed || !supported ? 'unavailable' : paused() ? 'paused' : offscreen || doc.hidden ? 'idle' : 'active';
    }
    function listen(target, event, fn, config) {
      if (!target || !target.addEventListener) return;
      target.addEventListener(event, fn, config);
      cleanup.push(() => target.removeEventListener(event, fn, config));
    }
    function stop() {
      if (raf) view.cancelAnimationFrame(raf);
      raf = 0; lastTime = null;
    }
    function schedule() {
      if (!canAnimate()) stop();
      else if (!raf) raf = view.requestAnimationFrame(tick);
      markState();
    }
    function resize() {
      if (!canDraw()) return;
      const rect = stage.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.round(rect.width || 1));
      const nextHeight = Math.max(1, Math.round(rect.height || 1));
      if (nextWidth === width && nextHeight === height) return;
      width = nextWidth; height = nextHeight;
      const dpr = Math.min(Number(view.devicePixelRatio) || 1, width < 500 ? 1.4 : 1.6);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      rows = width < 500 ? 7 : 12; columns = width < 500 ? 64 : 80;
      count = rows * columns;
      positions = new Float32Array(count * 4);
      backgroundGlow = context.createRadialGradient(width * .51, height * .48, 0, width * .51, height * .48, Math.max(width, height) * .48);
      backgroundGlow.addColorStop(0, 'rgba(178,126,48,.055)');
      backgroundGlow.addColorStop(.5, 'rgba(139,98,35,.024)');
      backgroundGlow.addColorStop(1, 'rgba(139,98,35,0)');
      draw();
    }
    function project() {
      const tiltX = -.35 + cameraY * .23;
      const tiltY = -.37 + Math.sin(phase * .11) * .42 + cameraX * .33;
      const tiltZ = -.30 + Math.sin(phase * .08) * .13;
      const cx = Math.cos(tiltX), sx = Math.sin(tiltX), cy = Math.cos(tiltY), sy = Math.sin(tiltY), cz = Math.cos(tiltZ), sz = Math.sin(tiltZ);
      const scale = Math.min(width * .34, height * .39);
      for (let row = 0; row < rows; row++) {
        const v = row / (rows - 1);
        for (let column = 0; column < columns; column++) {
          const u = column / columns;
          sampleShape('learn', u, v, phase, a); sampleShape('create', u, v, phase, b); sampleShape('apply', u, v, phase, c);
          let x = a[0] * weights[0] + b[0] * weights[1] + c[0] * weights[2];
          let y = a[1] * weights[0] + b[1] * weights[1] + c[1] * weights[2];
          let z = a[2] * weights[0] + b[2] * weights[1] + c[2] * weights[2];
          const y1 = y * cx - z * sx, z1 = y * sx + z * cx;
          const x1 = x * cy + z1 * sy;
          z = -x * sy + z1 * cy; x = x1 * cz - y1 * sz; y = x1 * sz + y1 * cz;
          const perspective = 6 / (6 - z);
          const i = (row * columns + column) * 4;
          positions[i] = width * .51 + x * scale * perspective;
          positions[i + 1] = height * .49 + y * scale * perspective;
          positions[i + 2] = z;
          positions[i + 3] = clamp(Math.floor((z + 1.3) / .65), 0, 3);
        }
      }
    }
    function draw() {
      if (!canDraw() || !positions) return;
      try {
        context.clearRect(0, 0, width, height);
        context.fillStyle = backgroundGlow; context.fillRect(0, 0, width, height);
        // Deterministic quiet dust, well below the main surface's contrast.
        context.fillStyle = 'rgba(218,193,146,.22)'; context.beginPath();
        for (let i = 0; i < (width < 640 ? 18 : 34); i++) {
          const x = ((i * 137.508) % width) + cameraX * (i % 3);
          const y = ((i * 89.173 + 27) % height) + cameraY * (i % 3);
          context.moveTo(x + .7, y); context.arc(x, y, i % 5 === 0 ? .8 : .45, 0, TAU);
        }
        context.fill(); project();
        // Batch each depth band rather than applying expensive shadows to hundreds of points.
        for (let depth = 0; depth < 4; depth++) {
          context.strokeStyle = LINE_COLORS[depth]; context.lineWidth = depth === 3 ? .80 : .62; context.beginPath();
          for (let row = 0; row < rows; row++) {
            for (let column = 0; column < columns; column++) {
              const i = (row * columns + column) * 4;
              if (positions[i + 3] !== depth) continue;
              const j = (row * columns + (column + 1) % columns) * 4;
              const previous = (row * columns + (column + columns - 1) % columns) * 4;
              const after = (row * columns + (column + 2) % columns) * 4;
              context.moveTo(positions[i], positions[i + 1]);
              context.bezierCurveTo(positions[i] + (positions[j] - positions[previous]) / 6,
                positions[i + 1] + (positions[j + 1] - positions[previous + 1]) / 6,
                positions[j] - (positions[after] - positions[i]) / 6,
                positions[j + 1] - (positions[after + 1] - positions[i + 1]) / 6,
                positions[j], positions[j + 1]);
              if (row < rows - 1 && column % 7 === 0) {
                const k = i + columns * 4;
                context.moveTo(positions[i], positions[i + 1]); context.lineTo(positions[k], positions[k + 1]);
              }
            }
          }
          context.stroke();
          context.fillStyle = POINT_COLORS[depth]; context.beginPath();
          for (let n = 0; n < count; n++) {
            const i = n * 4;
            if (positions[i + 3] !== depth) continue;
            const radius = .52 + depth * .15 + (n % 17 === 0 ? .30 : 0);
            context.moveTo(positions[i] + radius, positions[i + 1]); context.arc(positions[i], positions[i + 1], radius, 0, TAU);
          }
          context.fill();
        }
        // Moving packets travel along the luminous strands; sparse cyan supplies a second wavelength.
        const travel = (phase * 5.5) % columns, head = Math.floor(travel), fraction = travel - head;
        for (let row = 0; row < rows; row += 2) {
          const column = (head + row * 7) % columns, i = (row * columns + column) * 4;
          const j = (row * columns + (column + 1) % columns) * 4;
          const x = positions[i] + (positions[j] - positions[i]) * fraction;
          const y = positions[i + 1] + (positions[j + 1] - positions[i + 1]) * fraction, cyan = row % 6 === 0;
          context.fillStyle = cyan ? 'rgba(160,226,236,.10)' : 'rgba(255,220,150,.10)';
          context.beginPath(); context.arc(x, y, 7, 0, TAU); context.fill();
          context.fillStyle = cyan ? 'rgba(191,242,246,.94)' : 'rgba(255,246,216,.98)';
          context.beginPath(); context.arc(x, y, 1.7, 0, TAU); context.fill();
        }
        frameCount++;
      } catch (_) {
        // A device losing its canvas must never break the academy's functional navigation.
        failed = true; stop(); markState();
      }
    }
    function tick(time) {
      raf = 0;
      if (!canAnimate()) {lastTime = null; markState(); return;}
      if (lastTime === null) lastTime = time - 32;
      const elapsed = time - lastTime;
      if (elapsed >= 25) {
        const delta = Math.min(elapsed, 70) / 1000;
        lastTime = time; phase += delta;
        const ease = 1 - Math.exp(-delta * 3.4), pointerEase = 1 - Math.exp(-delta * 4);
        for (let i = 0; i < weights.length; i++) weights[i] += ((MODES[i] === mode ? 1 : 0) - weights[i]) * ease;
        cameraX += (pointerX - cameraX) * pointerEase; cameraY += (pointerY - cameraY) * pointerEase;
        draw();
      }
      schedule();
    }
    function visibilityChanged() {
      if (canDraw()) {resize(); if (paused()) draw();}
      schedule();
    }
    function setMode(value) {
      if (destroyed || !MODES.includes(value) || value === mode) return;
      mode = value;
      if (paused()) {
        for (let i = 0; i < weights.length; i++) weights[i] = MODES[i] === mode ? 1 : 0;
        draw();
      }
      schedule();
    }
    function setPaused(value) {
      if (destroyed) return;
      manualPaused = Boolean(value); schedule();
    }
    function destroy() {
      if (destroyed) return;
      destroyed = true; stop();
      cleanup.forEach(fn => fn());
      if (intersection) intersection.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
    }

    const controller = {setMode, setPaused, destroy, getState: state};
    if (!supported) {markState(); return controller;}
    try {media = view.matchMedia && view.matchMedia('(prefers-reduced-motion: reduce)'); reducedMotion = Boolean(media && media.matches);} catch (_) {}
    listen(media, 'change', event => {reducedMotion = Boolean(event.matches); schedule();});
    listen(doc, 'visibilitychange', visibilityChanged);
    listen(stage, 'pointermove', event => {
      if (paused() || offscreen || event.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      pointerX = clamp((event.clientX - rect.left) / Math.max(rect.width, 1) * 2 - 1, -1, 1);
      pointerY = clamp((event.clientY - rect.top) / Math.max(rect.height, 1) * 2 - 1, -1, 1);
    }, {passive: true});
    listen(stage, 'pointerleave', () => {pointerX = 0; pointerY = 0;}, {passive: true});
    if (view.IntersectionObserver) {
      intersection = new view.IntersectionObserver(entries => {
        if (destroyed) return;
        offscreen = !entries[0].isIntersecting; visibilityChanged();
      }, {threshold: 0});
      intersection.observe(stage);
    }
    if (view.ResizeObserver) {resizeObserver = new view.ResizeObserver(resize); resizeObserver.observe(stage);}
    else listen(view, 'resize', resize, {passive: true});
    resize(); schedule();
    return controller;
  }

  return {mount, sampleShape, MODES: Object.freeze(MODES.slice())};
});
