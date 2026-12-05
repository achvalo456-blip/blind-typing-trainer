(function () {
  'use strict';

  var ROWS = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./'];
  var HOME = 'asdfjkl;';
  var WORDS_PER_ROUND = 12;
  var STORAGE_KEY = 'blind-typing-trainer-stats';

  var LESSONS = {
    home: { label: 'Home row', keys: HOME },
    top: { label: 'Top row', keys: 'qwertyuiop' },
    bottom: { label: 'Bottom row', keys: 'zxcvbnm,./' },
    letters: { label: 'All letters', keys: 'abcdefghijklmnopqrstuvwxyz' },
    weak: { label: 'My weak keys', keys: null }
  };

  var els = {
    lesson: document.getElementById('lesson'),
    blind: document.getElementById('blind'),
    restart: document.getElementById('restart'),
    text: document.getElementById('text'),
    wpm: document.getElementById('wpm'),
    acc: document.getElementById('acc'),
    errs: document.getElementById('errs'),
    result: document.getElementById('result'),
    keyboard: document.getElementById('keyboard')
  };

  var stats = loadStats();
  var state = null;
  var timer = null;

  function loadStats() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveStats() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) { /* storage unavailable, keep going */ }
  }

  function bump(key, field) {
    if (!stats[key]) stats[key] = { h: 0, m: 0 };
    stats[key][field] += 1;
  }

  function weakKeys() {
    return Object.keys(stats)
      .filter(function (k) { return stats[k].m > 0; })
      .sort(function (a, b) {
        var ra = stats[a].m / (stats[a].h + stats[a].m);
        var rb = stats[b].m / (stats[b].h + stats[b].m);
        return rb - ra;
      })
      .slice(0, 5);
  }

  function poolFor(lessonId) {
    var lesson = LESSONS[lessonId];
    if (lesson.keys) return lesson.keys.split('');
    var weak = weakKeys();
    if (!weak.length) return HOME.split('');
    var pool = [];
    weak.forEach(function (k) { pool.push(k, k, k); });
    return pool.concat('asdfjkl'.split(''));
  }

  function makeText(pool) {
    var words = [];
    for (var i = 0; i < WORDS_PER_ROUND; i++) {
      var len = 2 + Math.floor(Math.random() * 4);
      var w = '';
      for (var j = 0; j < len; j++) {
        w += pool[Math.floor(Math.random() * pool.length)];
      }
      words.push(w);
    }
    return words.join(' ');
  }

  function buildKeyboard() {
    els.keyboard.innerHTML = '';
    ROWS.forEach(function (row) {
      var r = document.createElement('div');
      r.className = 'kb-row';
      row.split('').forEach(function (k) {
        var d = document.createElement('div');
        d.className = 'key';
        d.dataset.key = k;
        d.textContent = k;
        r.appendChild(d);
      });
      els.keyboard.appendChild(r);
    });
    var sp = document.createElement('div');
    sp.className = 'kb-row';
    var space = document.createElement('div');
    space.className = 'key space';
    space.dataset.key = ' ';
    sp.appendChild(space);
    els.keyboard.appendChild(sp);
  }

  function highlightNext() {
    var prev = els.keyboard.querySelector('.next');
    if (prev) prev.classList.remove('next');
    if (!state || state.pos >= state.text.length) return;
    var expected = state.text[state.pos];
    var keys = els.keyboard.querySelectorAll('.key');
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].dataset.key === expected) {
        keys[i].classList.add('next');
        break;
      }
    }
  }

  function renderText() {
    els.text.innerHTML = '';
    state.spans = state.text.split('').map(function (c, i) {
      var s = document.createElement('span');
      s.className = 'ch' + (i === 0 ? ' cur' : '');
      s.textContent = c;
      els.text.appendChild(s);
      return s;
    });
  }

  function newRound() {
    clearInterval(timer);
    timer = null;
    var pool = poolFor(els.lesson.value);
    state = {
      text: makeText(pool),
      pos: 0,
      correct: 0,
      errors: 0,
      start: null,
      done: false,
      errAt: {},
      spans: []
    };
    renderText();
    els.result.hidden = true;
    updateStats();
    highlightNext();
  }

  function updateStats() {
    var minutes = state.start ? (Date.now() - state.start) / 60000 : 0;
    var wpm = minutes > 0 ? Math.round((state.correct / 5) / minutes) : 0;
    var total = state.correct + state.errors;
    var acc = total ? Math.round((state.correct / total) * 100) : 100;
    els.wpm.textContent = wpm;
    els.acc.textContent = acc;
    els.errs.textContent = state.errors;
    return { wpm: wpm, acc: acc };
  }

  function finish() {
    state.done = true;
    clearInterval(timer);
    var r = updateStats();
    saveStats();
    var weak = weakKeys();
    var msg = 'Round complete: ' + r.wpm + ' WPM at ' + r.acc + '% accuracy.';
    if (weak.length) {
      msg += ' Keys to practice: ' + weak.join(' ').toUpperCase() + '. Try the "My weak keys" lesson.';
    }
    els.result.textContent = msg;
    els.result.hidden = false;
  }

  function onKey(e) {
    if (!state || state.done) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length !== 1) return;
    if (e.key === ' ') e.preventDefault();
    if (e.target && /^(SELECT|INPUT|BUTTON)$/.test(e.target.tagName) && e.key === ' ') return;

    if (!state.start) {
      state.start = Date.now();
      timer = setInterval(updateStats, 250);
    }

    var expected = state.text[state.pos];
    var span = state.spans[state.pos];

    if (e.key === expected) {
      if (expected !== ' ') bump(expected, 'h');
      state.correct += 1;
      span.classList.remove('cur', 'wrong');
      span.classList.add('done');
      if (state.errAt[state.pos]) span.classList.add('had-error');
      state.pos += 1;
      if (state.pos >= state.text.length) {
        finish();
      } else {
        state.spans[state.pos].classList.add('cur');
      }
    } else {
      if (expected !== ' ') bump(expected, 'm');
      state.errors += 1;
      state.errAt[state.pos] = true;
      span.classList.add('wrong');
      setTimeout(function () { span.classList.remove('wrong'); }, 150);
    }
    updateStats();
    highlightNext();
  }

  function setBlind() {
    els.keyboard.classList.toggle('hidden', els.blind.checked);
  }

  Object.keys(LESSONS).forEach(function (id) {
    var o = document.createElement('option');
    o.value = id;
    o.textContent = LESSONS[id].label;
    els.lesson.appendChild(o);
  });

  buildKeyboard();
  els.lesson.addEventListener('change', newRound);
  els.restart.addEventListener('click', newRound);
  els.blind.addEventListener('change', setBlind);
  document.addEventListener('keydown', onKey);
  setBlind();
  newRound();
})();
