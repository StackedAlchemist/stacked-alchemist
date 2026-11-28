// 3D hall gate (Nov 27, 2026, review finding G-01). Checks WebGL 2 before the 3D bundle is requested, so a device that
// cannot run the hall downloads none of it (not even the mesh decoder) and is offered the 2D Lab straight away.
// The 3D runtime (build/lab.js) is unchanged; on capable devices it is loaded exactly as before, as a module.
(function () {
  'use strict';
  function webgl2() {
    try {
      var gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return false;
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return true;
    } catch (e) { return false; }
  }
  if (webgl2()) {
    // Start the largest download (the hall model) now, in parallel with the 3D code. It is the same request the loader
    // makes (fetch, same-origin credentials), so the browser reuses it instead of downloading twice.
    if (typeof WebAssembly === 'object' && !/[?&]glb=fallback/.test(location.search)) {
      var pl = document.createElement('link');
      pl.rel = 'preload'; pl.as = 'fetch'; pl.crossOrigin = 'anonymous'; pl.href = 'assets/hall/hallway.meshopt.glb';
      document.head.appendChild(pl);
    }
    showProgress();
    var s = document.createElement('script');
    s.type = 'module';
    s.src = 'build/lab.js';
    document.body.appendChild(s);
    return;
  }
  // Visible loading progress by stage. The hall's own percentage (#status) counts textures only, not the model, so it
  // cannot drive the bar alone: 15% once the code is on its way, 60% when the model has downloaded (from the browser's
  // own resource timing), 60 to 95% with the textures, then "Almost there" while the hall sets itself up.
  function showProgress() {
    var prog = document.getElementById('hall-progress'), st = document.getElementById('status'), enter = document.getElementById('enter');
    if (!prog || !st || !enter || !window.MutationObserver) return;
    var bar = prog.querySelector('span'), label = prog.querySelector('p');
    var modelDone = false, po = null;
    prog.hidden = false;
    var obs = new MutationObserver(update);
    try {
      po = new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (e) { if (/\/assets\/hall\/hallway(\.meshopt)?\.glb$/.test(e.name)) { modelDone = true; update(); } });
      });
      po.observe({ type: 'resource', buffered: true });
    } catch (e) { /* older browsers: textures and ready still drive the bar */ }
    function update() {
      var m = /(\d+)%/.exec(st.textContent || ''), tex = m ? +m[1] : 0;
      var pct = modelDone ? 60 + Math.round(tex * 0.35) : 15 + Math.round(tex * 0.2);
      bar.style.width = Math.min(95, pct) + '%';
      label.textContent = modelDone && tex >= 100 ? 'Almost there…' : 'Opening the portal…';
      var lab = window.__lab;
      if (!enter.disabled || (lab && (lab.ready || lab.error))) { prog.hidden = true; obs.disconnect(); if (po) po.disconnect(); }
    }
    obs.observe(st, { childList: true, characterData: true, subtree: true });
    obs.observe(enter, { attributes: true, attributeFilter: ['disabled'] });
    update();
  }

  // Same outcome the bundle produces in this case (main.js showNo3D), without loading it.
  var msg = 'This device cannot display the 3D hallway (WebGL 2 is unavailable).';
  window.__lab = { ready: false, error: 'no-webgl2', frames: [] };
  var status = document.getElementById('status');
  if (status) status.textContent = msg;
  var box = document.getElementById('no3d');
  if (box) {
    box.querySelector('p').textContent = msg + ' The 2D Lab has every concept and works on any device.';
    box.hidden = false;
    var a = box.querySelector('a');
    if (a) a.focus();
  }
  document.body.classList.remove('is-loading');
})();
