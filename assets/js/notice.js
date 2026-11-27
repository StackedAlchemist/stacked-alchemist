/* Active Alchemy notice: optional dismissal. Without JavaScript the notice simply shows, without a dismiss button.
   Remembers dismissals per notice id in this browser only; storage failures (private mode, blocked) are ignored. */
(function () {
  var KEY = 'sa-dismissed-notices';
  var el = document.querySelector('[data-notice-id]');
  if (!el) return;
  var id = el.getAttribute('data-notice-id');
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  if (read().indexOf(id) !== -1) { el.parentNode.removeChild(el); return; }
  var btn = el.querySelector('.notice-x');
  if (!btn) return;
  btn.hidden = false;
  btn.addEventListener('click', function () {
    try { var list = read(); list.push(id); localStorage.setItem(KEY, JSON.stringify(list.slice(-20))); } catch (e) { /* not remembered; fine */ }
    var main = document.getElementById('main');
    el.parentNode.removeChild(el);
    if (main) { main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); }
  });
})();
