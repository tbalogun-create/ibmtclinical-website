/* IBMT Clinical — site behaviour (no dependencies) */
(function () {
  document.documentElement.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Phone menu ---- */
  var menu = document.getElementById('mobile-nav');
  var openBtn = document.querySelector('.menu-btn');
  if (menu && openBtn) {
    var closeBtn = menu.querySelector('.menu-close');
    var setOpen = function (open) {
      menu.classList.toggle('open', open);
      openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) closeBtn.focus(); else openBtn.focus();
    };
    openBtn.addEventListener('click', function () { setOpen(true); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    menu.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) setOpen(false); });
  }

  /* ---- Hero rotating lines ---- */
  var rot = document.querySelector('.rotator');
  if (rot) {
    var items = rot.querySelectorAll('li');
    var ticks = document.querySelectorAll('.ticks li');
    var r = 0;
    var showLine = function (i) {
      items.forEach(function (el, k) {
        el.classList.toggle('is-active', k === i);
        el.classList.toggle('is-past', k < i);
      });
      ticks.forEach(function (el, k) { el.classList.toggle('is-active', k === i); });
    };
    showLine(0);
    if (!reduce) setInterval(function () { r = (r + 1) % items.length; showLine(r); }, 2500);
  }

  /* ---- Lineage scroll story ---- */
  var story = document.querySelector('.story-sec');
  if (story) {
    // build visual elements
    var seed = 11;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var cards = story.querySelector('.cards');
    var hl = [3, 9, 14, 20];
    for (var i = 0; i < 24; i++) {
      var c = document.createElement('span');
      if (hl.indexOf(i) > -1) c.className = 'hl';
      c.style.setProperty('--d', (i * 25) + 'ms');
      cards.appendChild(c);
    }
    var bars = story.querySelector('.bars');
    var grp = ['#FFB703', '#8ECAE6', '#219EBC'];
    for (i = 0; i < 48; i++) {
      var b = document.createElement('span');
      b.style.setProperty('--h', (20 + Math.round(rnd() * 125)) + 'px');
      b.style.setProperty('--c', grp[i % 3]);
      b.style.setProperty('--d', (i * 15) + 'ms');
      bars.appendChild(b);
    }
    var cohort = story.querySelector('.cohort');
    for (i = 0; i < 60; i++) {
      var p = document.createElement('span');
      if (rnd() > 0.58) p.className = 'r';
      p.style.setProperty('--d', (i * 12) + 'ms');
      cohort.appendChild(p);
    }

    var railBtns = story.querySelectorAll('.rail button');
    var arts = story.querySelectorAll('.story-text article');
    var layers = story.querySelectorAll('.layer');
    var current = -1;
    var setStep = function (s) {
      if (s === current) return;
      current = s;
      railBtns.forEach(function (el, k) {
        el.classList.toggle('is-active', k === s);
        el.classList.toggle('is-done', k < s);
        el.setAttribute('aria-selected', k === s ? 'true' : 'false');
      });
      arts.forEach(function (el, k) { el.classList.toggle('is-active', k === s); el.classList.toggle('is-past', k < s); });
      layers.forEach(function (el, k) { el.classList.toggle('is-active', k === s); });
    };
    setStep(0);

    var desktop = window.matchMedia('(min-width: 901px)');
    var timer = null;
    var startTimer = function () {
      clearInterval(timer);
      if (reduce) return;
      timer = setInterval(function () { setStep((current + 1) % 4); }, 4000);
    };

    // desktop: scroll position inside the pinned section picks the step
    var ticking = false;
    var onScroll = function () {
      if (!desktop.matches || ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var rect = story.getBoundingClientRect();
        var span = rect.height - 600;
        var p = Math.min(0.999, Math.max(0, (40 - rect.top) / span));
        setStep(Math.floor(p * 4));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    railBtns.forEach(function (el, k) {
      el.addEventListener('click', function () {
        if (desktop.matches) {
          // scroll to the point in the section that shows this step
          var top = story.getBoundingClientRect().top + window.scrollY - 40;
          var span = story.offsetHeight - 600;
          window.scrollTo({ top: top + span * (k + 0.5) / 4, behavior: reduce ? 'auto' : 'smooth' });
        } else {
          setStep(k); startTimer();
        }
      });
    });

    var applyMode = function () { if (desktop.matches) { clearInterval(timer); onScroll(); } else { startTimer(); } };
    if (desktop.addEventListener) desktop.addEventListener('change', applyMode); else desktop.addListener(applyMode);
    applyMode();
  }

  /* ---- Reveal on scroll ---- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---- Contact form (Formspree) ---- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      btn.disabled = true; btn.textContent = 'Sending…'; status.className = ''; status.textContent = '';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error();
          form.reset(); status.className = 'ok'; status.textContent = 'Message sent. We’ll reply within two business days.';
        })
        .catch(function () {
          status.className = 'err'; status.textContent = 'Your message didn’t send. Please try again or email info@ibmtclinical.com.';
        })
        .finally(function () { btn.disabled = false; btn.textContent = 'Send message'; });
    });
  }
})();
