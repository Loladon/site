/* Резюме X-ERA — собственный скрипт без библиотек */
(function () {
  'use strict';

  /* 1. Профессии: печатаем по очереди */
  var out = document.querySelector('.typed-text-output');
  var src = document.querySelector('.typed-text');
  if (out && src) {
    var words = src.textContent.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    src.remove();
    var wi = 0, ci = 0, deleting = false;
    (function tick() {
      var word = words[wi % words.length];
      ci += deleting ? -1 : 1;
      out.textContent = word.slice(0, ci);
      var delay = deleting ? 28 : 70;
      if (!deleting && ci >= word.length) { deleting = true; delay = 1600; }
      else if (deleting && ci <= 0) { deleting = false; wi++; delay = 320; }
      setTimeout(tick, delay);
    })();
  }

  /* 2. Полоски навыков заполняются при появлении */
  var bars = [].slice.call(document.querySelectorAll('.progress-bar'));
  function fillBars() {
    bars.forEach(function (bar) {
      var v = bar.getAttribute('aria-valuenow') || '0';
      bar.style.width = v + '%';
    });
  }
  if (bars.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { fillBars(); io.disconnect(); }
        });
      }, { threshold: 0.3 });
      var skills = document.querySelector('.progress');
      if (skills) io.observe(skills.parentElement || skills);
      else fillBars();
    } else { fillBars(); }
  }

  /* 3. Кнопка «наверх» */
  var top = document.querySelector('.back-to-top');
  if (top) {
    top.style.display = 'none';
    window.addEventListener('scroll', function () {
      top.style.display = window.scrollY > 200 ? 'block' : 'none';
    }, { passive: true });
    top.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 4. Плавная прокрутка по внутренним ссылкам */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* 5. Видео грузим после того, как страница отрисована */
  var box = document.querySelector('.profile-media');
  var video = box && box.querySelector('.profile-video');
  if (box && video) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var saveData = navigator.connection && navigator.connection.saveData;
    var narrow = window.matchMedia('(max-width: 700px)').matches;
    if (!reduce && !saveData && !narrow) {
      var start = function () {
        if (!video.getAttribute('src')) video.setAttribute('src', video.dataset.src || 'img/profile.mp4');
        video.addEventListener('playing', function () { box.classList.add('playing'); });
        video.addEventListener('ended', function () { box.classList.remove('playing'); });
        video.addEventListener('error', function () { box.classList.remove('playing'); });
        video.addEventListener('loadedmetadata', function () {
          if (video.duration && isFinite(video.duration)) {
            setTimeout(function () { box.classList.remove('playing'); }, video.duration * 1000 + 400);
          }
        });
        var p = video.play();
        if (p && p.catch) p.catch(function () { box.classList.remove('playing'); });
      };
      if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 1500 });
      else setTimeout(start, 600);
    }
  }

  /* 6. Убираем прелоадер шаблона */
  var spinnerEl = document.getElementById('spinner');
  if (spinnerEl) spinnerEl.remove();
})();
