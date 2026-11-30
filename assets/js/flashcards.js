// Paquet de flashcards : retournement (clic, Espace, Entrée), navigation (← →), mélange,
// auto-évaluation en localStorage (clé codemon:flashcards:<id>). Aucune donnée n'est envoyée.
(function () {
  var deck = document.querySelector('[data-deck]');
  if (!deck) return;
  var all = Array.prototype.slice.call(deck.querySelectorAll('.fc'));
  var order = all.slice();
  var index = 0;
  var counter = document.querySelector('[data-counter]');
  var rate = document.querySelector('[data-rate]');
  var end = document.querySelector('[data-end]');
  var stage = document.querySelector('[data-stage]');

  function get(id) { try { return localStorage.getItem('codemon:flashcards:' + id); } catch (e) { return null; } }
  function set(id, v) { try { localStorage.setItem('codemon:flashcards:' + id, v); } catch (e) {} }

  function flip(card, on) {
    card.classList.toggle('flipped', on);
    card.querySelector('.fc-inner').setAttribute('aria-expanded', String(on));
    card.querySelector('.fc-back').setAttribute('aria-hidden', String(!on));
    card.querySelector('.fc-front').setAttribute('aria-hidden', String(on));
    rate.hidden = !on;
  }
  function show(i) {
    index = Math.max(0, Math.min(order.length - 1, i));
    all.forEach(function (c) { c.classList.remove('current'); flip(c, false); });
    order[index].classList.add('current');
    counter.textContent = (index + 1) + ' / ' + order.length;
    stage.hidden = false;
    end.hidden = true;
  }
  function finish() {
    var known = 0, review = 0;
    order.forEach(function (c) { var v = get(c.dataset.id); if (v === 'known') known++; else if (v === 'review') review++; });
    end.querySelector('[data-known]').textContent = known;
    end.querySelector('[data-review]').textContent = review;
    end.querySelector('[data-again]').hidden = review === 0;
    stage.hidden = true;
    end.hidden = false;
    end.querySelector('h2').focus();
  }
  function next() { if (index === order.length - 1) finish(); else show(index + 1); }

  all.forEach(function (card) {
    card.querySelector('.fc-inner').addEventListener('click', function () { flip(card, !card.classList.contains('flipped')); });
  });
  document.querySelector('[data-prev]').addEventListener('click', function () { show(index - 1); });
  document.querySelector('[data-next]').addEventListener('click', next);
  document.querySelector('[data-shuffle]').addEventListener('click', function () {
    order = order.slice().sort(function () { return Math.random() - 0.5; });
    show(0);
  });
  rate.querySelectorAll('button').forEach(function (btn) {
    btn.addEventListener('click', function () { set(order[index].dataset.id, btn.dataset.value); next(); });
  });
  end.querySelector('[data-again]').addEventListener('click', function () {
    order = all.filter(function (c) { return get(c.dataset.id) === 'review'; });
    show(0);
  });
  end.querySelector('[data-restart]').addEventListener('click', function () { order = all.slice(); show(0); });
  document.addEventListener('keydown', function (e) {
    if (stage.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    var onControl = e.target.closest && e.target.closest('a, button');
    if ((e.key === ' ' || e.key === 'Enter') && !onControl) { e.preventDefault(); var c = order[index]; flip(c, !c.classList.contains('flipped')); }
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') show(index - 1);
  });
  show(0);
})();
