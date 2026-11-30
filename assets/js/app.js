// Sélecteur de monde (mémorisé) et bascule Individuel / Par équipe. Fonctionne sans stockage.
(function () {
  var root = document.documentElement;
  function store(key, value) {
    try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { return null; }
  }
  document.querySelectorAll('[data-world-pick]').forEach(function (btn) {
    btn.setAttribute('aria-pressed', String(btn.dataset.worldPick === root.dataset.world));
    btn.addEventListener('click', function () {
      root.dataset.world = btn.dataset.worldPick;
      store('codemon:world', btn.dataset.worldPick);
      document.querySelectorAll('[data-world-pick]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
    });
  });
  document.querySelectorAll('[data-view]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('[data-view]').forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-pressed', String(on));
        document.getElementById(b.dataset.view).hidden = !on;
      });
    });
  });
  // Mémorise « mon » Codédex pour le lien de navigation.
  var me = document.body.dataset.player;
  if (me) store('codemon:me', me);
  var mine = store('codemon:me');
  var link = document.querySelector('[data-my-codedex]');
  if (link && mine) { link.href = link.dataset.myCodedex.replace('LOGIN', mine); link.hidden = false; }
})();
