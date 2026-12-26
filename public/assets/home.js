/* Home page: loads the 3D scene after the page is on screen, and runs the scroll effects and the checklist. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = $('#stage'), stops = all('.stop');

  // ---------- 3D: only after the page itself is ready, and never on slow or saving connections ----------
  // The light version: one picture for the first screen, then one per service, each fetched only when it is near.
  var pics = null, names = ['all', 'web', 'app', 'software', 'ai', 'automation', 'design'];
  function still() {
    if (pics) return; pics = [];
    pic(0); addEventListener('scroll', turn, { passive: true }); turn();
  }
  function pic(n) {
    if (pics[n] || !names[n]) return; var i = pics[n] = new Image(); i.className = 'still' + (n ? ' one' : ''); i.alt = '';
    i.src = '/images/scene/' + names[n] + (!n && innerWidth / innerHeight < .95 ? '-phone' : '') + '.webp'; stage.appendChild(i);
  }
  function turn() {
    var n = 0, line = innerHeight * (innerWidth / innerHeight < .95 ? .85 : .55); stops.forEach(function (s, k) { if (s.getBoundingClientRect().top < line) n = k; });
    pic(n); if (scrollY > 40) pic(n + 1);
    pics.forEach(function (i, k) { i.classList.toggle('on', k === n); }); stage.style.setProperty('--veil', n ? 1 : 0);
  }
  // No graphics chip: show the picture instead. Add ?3d to the address to force the scene.
  function gl() { try { var c = document.createElement('canvas'); return !!c.getContext('webgl2', { failIfMajorPerformanceCaveat: !/[?&]3d/.test(location.search) }); } catch (e) { return false; } }
  var net = navigator.connection || {}, weak = net.saveData || /2g|3g/.test(net.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory < 2);
  function load() {
    if (weak || !gl()) return still();
    Promise.all([import('/assets/scene.js?v=1'), document.fonts ? Promise.all([document.fonts.load('600 20px "Schibsted Grotesk"'), document.fonts.load('500 20px "Schibsted Grotesk"')]) : 0])
      .then(function (r) { r[0].start(stage, stops, { calm: calm }); stage.classList.add('live'); }).catch(still);
  }
  var idle = window.requestIdleCallback || function (f) { setTimeout(f, 60); };
  if (document.readyState === 'complete') idle(load); else addEventListener('load', function () { idle(load); });

  // ---------- scroll effects ----------
  var shots = all('.reel li'), days = $('.days'), tick = 0;
  function frame() {
    tick = 0; var h = innerHeight;
    if (!calm) {
      stops.forEach(function (s) { // each text is clear in the middle of the screen and fades towards the edges
        var b = s.firstElementChild, r = b.getBoundingClientRect(), phone = innerWidth / h < .95, c = phone ? (r.bottom - h + 84) / h : (r.top + r.height / 2 - h / 2) / h;
        if (s === stops[0]) c = Math.min(0, s.getBoundingClientRect().top / h);
        b.style.opacity = Math.max(0, Math.min(1, 1.5 - Math.abs(c) * 3.4)).toFixed(3);
      });
      if (innerWidth > 700) shots.forEach(function (li, i) { // a project tips back as the next one slides over it
        var n = shots[i + 1]; if (!n) return;
        var t = 1 - (n.getBoundingClientRect().top - 88) / (li.offsetHeight + h * .14);
        li.firstElementChild.style.setProperty('--b', Math.max(0, Math.min(1, t)).toFixed(3));
      });
      if (days) { var d = days.getBoundingClientRect(); days.style.setProperty('--d', Math.max(.02, Math.min(1, (h * .9 - d.top) / (Math.min(d.height, h) * .55 + h * .25))).toFixed(3)); }
    }
  }
  function ask() { if (!tick) tick = requestAnimationFrame(frame); }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); frame();

  // ---------- the checklist fills in the form ----------
  var boxes = all('.todo input'), basket = $('#basket'), send = $('#sendList'), sel = $('#f-service'), msg = $('#f-msg'), mine = '';
  function picked() { return boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; }); }
  function show() {
    var p = picked();
    basket.innerHTML = p.length ? 'You picked <b>' + (p.length === 1 ? p[0] : p.slice(0, -1).join(', ') + ' and ' + p[p.length - 1]) + '</b>.' : 'Nothing ticked yet. Not sure? Send it empty and we will help you choose.';
    send.firstChild.textContent = p.length ? 'Send my list' : 'Help me choose';
  }
  boxes.forEach(function (b) { b.addEventListener('change', show); }); show();
  send.addEventListener('click', function () {
    var p = picked(), line = p.length ? 'I need: ' + p.join(', ') + '.' : '';
    if (sel) sel.value = p.length === 1 ? p[0] : p.length ? 'More than one thing' : 'Not sure yet';
    if (msg && (!msg.value || msg.value === mine)) { msg.value = line; mine = line; }
  });
})();
