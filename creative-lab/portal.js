// 2D Creative Lab: labels the 3D invitation for this device. Loads no 3D code or assets, sends nothing anywhere.
// Without this script the invitation still works: the 3D hall checks WebGL 2 itself (hall-gate.js) and offers 2D.
// Page load does only cheap checks. Creating a real WebGL 2 context costs main-thread time on slow phones, so that check
// runs when the visitor actually chooses a way into the hall (review finding G-01 and the Lighthouse TBT follow-up).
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

  var UNAVAILABLE = 'This device or browser can’t open the 3D portal (WebGL 2 isn’t available here). ' +
    'Nothing is missing: every concept and demo website is on this page.';

  // Every way into the hall on this page: the gold button, the header pill, the footer link.
  function closePortal() {
    box.classList.add('is-unavailable');
    var links = document.querySelectorAll('a[href="hall.html"]');
    for (var i = 0; i < links.length; i++) {
      links[i].removeAttribute('href'); links[i].setAttribute('aria-disabled', 'true'); links[i].hidden = true;
    }
    note.textContent = UNAVAILABLE;
  }

  // A real WebGL 2 context, released straight away (some devices expose the API but cannot create one).
  function webgl2() {
    try {
      var gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return false;
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return true;
    } catch (e) { return false; }
  }

  // Cheap check at load: no WebGL 2 API at all means no 3D, so close the portal now.
  if (typeof window.WebGL2RenderingContext === 'undefined') { closePortal(); return; }

  // Full check when the visitor chooses 3D; stay in 2D, and say why, if it fails.
  var checked = null;
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href="hall.html"]');
    if (!a) return;
    if (checked === null) checked = webgl2();
    if (!checked) { ev.preventDefault(); closePortal(); note.setAttribute('tabindex', '-1'); note.focus(); }
  });

  var msgs = [];
  var conn = navigator.connection || {};
  if (conn.saveData) msgs.push('Your browser has Data Saver on, so you may prefer to stay in 2D.');
  if ((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) {
    msgs.push('This device may find the 3D hall heavy. If it struggles, the 2D Lab has everything.');
  }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    msgs.push('Your device asks for reduced motion, and the 3D hall will follow that setting.');
  }
  if (msgs.length) note.textContent = msgs.join(' ');
})();
