// Tirage au sort de l'animateur·rice de la mini-session d'ancrage.
// Équité : on tire parmi les présent·es qui ont animé le MOINS de fois (tout le monde passe une fois
// avant que quiconque passe deux fois). Historique et absences en localStorage, rien n'est envoyé.
(function () {
  var source = document.getElementById('tirage-data');
  if (!source) return;
  var data = JSON.parse(source.textContent);
  var KEY = 'codemon:tirage';
  var ABSENT_KEY = 'codemon:tirage:absents';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var resultEl = document.querySelector('[data-result]');
  var drawBtn = document.querySelector('[data-draw]');
  var hintEl = document.querySelector('[data-hint]');
  var historyEl = document.querySelector('[data-history]');
  var resetBtn = document.querySelector('[data-reset]');
  var chapterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-day]'));
  var presenceBoxes = Array.prototype.slice.call(document.querySelectorAll('[data-present]'));

  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  var history = load(KEY, {});     // { "7": "login", ... }
  var absents = load(ABSENT_KEY, []);
  var selected = null;
  var pendingConfirm = null;       // bouton en attente d'un second clic de confirmation
  var spinning = false;

  function dayInfo(day) {
    for (var i = 0; i < data.days.length; i++) if (data.days[i].day === day) return data.days[i];
    return null;
  }
  function present() {
    return data.players.filter(function (login) { return absents.indexOf(login) === -1; });
  }
  // Nombre de passages par personne, sans compter le chapitre qu'on est en train de (re)tirer.
  function counts(exceptDay) {
    var c = {};
    data.players.forEach(function (login) { c[login] = 0; });
    Object.keys(history).forEach(function (day) {
      if (Number(day) !== exceptDay && c[history[day]] !== undefined) c[history[day]]++;
    });
    return c;
  }
  function candidates(day) {
    var c = counts(day);
    var pool = present();
    if (!pool.length) return [];
    var min = Math.min.apply(null, pool.map(function (l) { return c[l]; }));
    return pool.filter(function (l) { return c[l] === min; });
  }
  function randomIndex(n) {
    if (window.crypto && window.crypto.getRandomValues) {
      return window.crypto.getRandomValues(new Uint32Array(1))[0] % n;
    }
    return Math.floor(Math.random() * n);
  }
  function avatarUrl(login) { return 'https://github.com/' + encodeURIComponent(login) + '.png?size=160'; }

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showWinner(login, day, animated) {
    resultEl.innerHTML = '';
    var img = el('img', { class: 'avatar', src: avatarUrl(login), width: '80', height: '80', alt: '' });
    img.onerror = function () { img.style.visibility = 'hidden'; };
    var info = dayInfo(day);
    var box = el('div', { class: 'stack', style: 'gap:4px;align-items:center' });
    box.appendChild(el('span', { class: 'eyebrow' }, 'Chapitre ' + day + (info ? ' · ' + info.title : '')));
    box.appendChild(el('strong', { class: 'winner' + (animated ? ' pop' : '') }, login));
    box.appendChild(el('span', { class: 'muted', style: 'font-size:13px' }, 'prépare et anime l\'ancrage de demain matin · 40 min'));
    resultEl.appendChild(img);
    resultEl.appendChild(box);
  }

  function renderResult() {
    if (spinning) return;
    if (selected === null) {
      resultEl.innerHTML = '<span class="muted">Choisis un chapitre puis lance le tirage.</span>';
    } else if (history[selected]) {
      showWinner(history[selected], selected, false);
    } else {
      resultEl.innerHTML = '';
      resultEl.appendChild(el('span', { class: 'muted' }, 'Chapitre ' + selected + ' : personne n\'a encore été tiré·e.'));
    }
    var pool = selected === null ? [] : candidates(selected);
    drawBtn.disabled = selected === null || !pool.length;
    drawBtn.textContent = selected !== null && history[selected] ? '🎲 Retirer au sort' : '🎲 Tirer au sort';
    hintEl.textContent = !present().length
      ? 'Personne n\'est coché·e comme présent·e.'
      : selected === null ? '' : pool.length + ' personne' + (pool.length > 1 ? 's' : '') + ' en lice : ' + pool.join(', ') + '.';
  }

  function renderChapters() {
    chapterBtns.forEach(function (btn) {
      var day = Number(btn.dataset.day);
      btn.setAttribute('aria-pressed', String(day === selected));
      btn.classList.toggle('done', !!history[day]);
    });
  }

  function renderPresence() {
    var c = counts(null);
    presenceBoxes.forEach(function (box) {
      var login = box.dataset.present;
      box.checked = absents.indexOf(login) === -1;
      var countEl = document.querySelector('[data-count="' + login + '"]');
      if (countEl) countEl.textContent = c[login] ? 'a animé ' + c[login] + '×' : '';
    });
  }

  function renderHistory() {
    historyEl.innerHTML = '';
    data.days.forEach(function (d) {
      var li = el('li');
      li.appendChild(el('span', { class: 'num' }, String(d.day)));
      li.appendChild(el('span', { class: 't' }, d.icon + ' ' + d.title));
      var who = history[d.day];
      li.appendChild(el('span', { class: who ? 'login' : 'muted' }, who || '·'));
      if (who) {
        var undo = el('button', { type: 'button', class: 'btn btn-2 btn-sm', 'data-undo': String(d.day) }, 'Retirer');
        undo.setAttribute('aria-label', 'Retirer ' + who + ' du chapitre ' + d.day);
        li.appendChild(undo);
      } else {
        li.appendChild(el('span'));
      }
      historyEl.appendChild(li);
    });
  }

  function render() {
    renderChapters();
    renderPresence();
    renderHistory();
    renderResult();
  }

  // Un clic arme le bouton, un second clic dans les 4 s confirme (pas de confirm() bloquant).
  function confirmThen(btn, label, action) {
    if (pendingConfirm === btn) {
      pendingConfirm = null;
      action();
      return;
    }
    pendingConfirm = btn;
    var original = btn.textContent;
    btn.textContent = label;
    setTimeout(function () {
      if (pendingConfirm === btn) { pendingConfirm = null; btn.textContent = original; }
    }, 4000);
  }

  function draw() {
    var day = selected;
    var pool = candidates(day);
    if (!pool.length || spinning) return;
    var winner = pool[randomIndex(pool.length)];
    var finish = function () {
      spinning = false;
      history[day] = winner;
      save(KEY, history);
      render();
      showWinner(winner, day, true);
    };
    if (reduced) return finish();
    spinning = true;
    drawBtn.disabled = true;
    var names = present();
    var steps = 18 + randomIndex(6);
    var i = 0;
    (function tick() {
      resultEl.innerHTML = '';
      resultEl.appendChild(el('strong', { class: 'winner spin' }, names[(i + randomIndex(names.length)) % names.length]));
      i++;
      if (i >= steps) return finish();
      setTimeout(tick, 40 + i * 6);
    })();
  }

  function defaultChapter() {
    // Le chapitre du jour (tirage en fin de chapitre) : le plus grand jour de chapitre jusqu'à aujourd'hui inclus.
    var now = new Date();
    var today = now.getMonth() === 11 ? now.getDate() : 0;
    var before = data.days.filter(function (d) { return d.day <= today; });
    if (before.length) return before[before.length - 1].day;
    var free = data.days.filter(function (d) { return !history[d.day]; });
    return (free[0] || data.days[0]).day;
  }

  chapterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (spinning) return;
      selected = Number(btn.dataset.day);
      render();
    });
  });
  presenceBoxes.forEach(function (box) {
    box.addEventListener('change', function () {
      var login = box.dataset.present;
      absents = absents.filter(function (l) { return l !== login; });
      if (!box.checked) absents.push(login);
      save(ABSENT_KEY, absents);
      render();
    });
  });
  drawBtn.addEventListener('click', function () {
    if (selected !== null && history[selected]) {
      confirmThen(drawBtn, 'Confirmer : remplacer ' + history[selected] + ' ?', draw);
    } else {
      draw();
    }
  });
  historyEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-undo]');
    if (!btn || spinning) return;
    confirmThen(btn, 'Confirmer ?', function () {
      delete history[btn.dataset.undo];
      save(KEY, history);
      render();
    });
  });
  resetBtn.addEventListener('click', function () {
    if (spinning) return;
    confirmThen(resetBtn, 'Confirmer : tout effacer ?', function () {
      history = {};
      save(KEY, history);
      resetBtn.textContent = 'Réinitialiser';
      render();
    });
  });

  selected = defaultChapter();
  render();
})();
