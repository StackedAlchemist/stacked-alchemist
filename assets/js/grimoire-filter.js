// Grimoire: a link to /grimoire/#gf-<category> opens with that filter selected (review finding G-03).
// The filter itself works without JavaScript (radio buttons and CSS); this only honours the address.
(function () {
  try {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!/^gf-[a-z]+$/.test(id)) return;
    var r = document.getElementById(id);
    if (r && r.type === 'radio') { r.checked = true; r.focus({ preventScroll: true }); }
  } catch (e) { /* ignore */ }
})();
