// 2D Creative Lab: labels the 3D invitation for this device. Loads no 3D code or assets, sends nothing anywhere.
// Without this script the invitation still works: the 3D hall makes the same check itself and falls back to 2D.
(function () {
  'use strict';
  var box = document.getElementById('portal');
  var note = document.getElementById('portal-check');
  if (!box || !note) return;

  // Old links into the 3D hall used ?display=<concept>; in 2D that concept is an anchor on this page.
  try {
    var key = new URLSearchParams(location.search).get('display');
    if (key && /^[a-z]{2,20}$/.test(key) && !location.hash && document.getElementById(key)) location.hash = key;
  } catch (e) { /* ignore */ }

  // A real WebGL 2 context, released straight away (some devices expose the API but cannot create one).
  function webgl2() {
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
      if (!gl) return false;
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return true;
    } catch (e) { return false; }
  }

  var msgs = [];
  if (!webgl2()) {
    box.classList.add('is-unavailable');
    var enter = document.getElementById('portal-enter');
    if (enter) { enter.removeAttribute('href'); enter.setAttribute('aria-disabled', 'true'); enter.hidden = true; }
    note.textContent = 'This device or browser can’t open the 3D portal (WebGL 2 isn’t available here). ' +
      'Nothing is missing: every concept and demo website is on this page.';
    return;
  }
  var conn = navigator.connection || {};
  if (conn.saveData) msgs.push('Your browser has Data Saver on, so you may prefer to stay in 2D.');
  if ((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) {
    msgs.push('This device may find the 3D hall heavy. If it struggles, the 2D Lab has everything.');
  }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    msgs.push('Your device asks for reduced motion, and the 3D hall will follow that setting.');
  }
  note.textContent = msgs.length ? msgs.join(' ') : 'Your device supports the 3D hall.';
})();
