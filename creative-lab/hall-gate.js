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
    var s = document.createElement('script');
    s.type = 'module';
    s.src = 'build/lab.js';
    document.body.appendChild(s);
    return;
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
