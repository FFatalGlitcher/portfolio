/*
  Логика страницы: подстановка контента из config.js, меню, тема «день/ночь»,
  индикатор уровней, кейсы, окно кейса, появление блоков.
*/
(function () {
  'use strict';

  var docEl = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- Язык: en (по умолчанию), ru, uk ---------- */
  var LOCALES = window.SITE_LOCALES || {};
  var LANG_KEY = 'portfolio-lang';
  var LANG = 'en';
  try { var savedLang = localStorage.getItem(LANG_KEY); if (savedLang && LOCALES[savedLang]) LANG = savedLang; } catch (e) {}
  var CFG = LOCALES[LANG] || window.SITE_CONFIG || {};
  var UI = CFG.ui || {};
  docEl.lang = LANG;
  function t(key, fallback) { return UI[key] != null ? UI[key] : (fallback != null ? fallback : key); }

  function applyUI() {
    $$('[data-i18n]').forEach(function (n) {
      var v = UI[n.getAttribute('data-i18n')];
      if (v != null) n.textContent = v;
    });
    $$('[data-i18n-aria]').forEach(function (n) {
      var v = UI[n.getAttribute('data-i18n-aria')];
      if (v != null) n.setAttribute('aria-label', v);
    });
    $$('[data-lang]').forEach(function (b) {
      var on = b.getAttribute('data-lang') === LANG;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.addEventListener('click', function () {
        var l = b.getAttribute('data-lang');
        if (l === LANG || !LOCALES[l]) return;
        try {
          localStorage.setItem(LANG_KEY, l);
          sessionStorage.setItem('portfolio-lang-scroll', String(window.pageYOffset || 0));
        } catch (e) {}
        location.reload();
      });
    });
  }
  applyUI();

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function text(sel, value) { var n = $(sel); if (n && value != null) n.textContent = value; }
  var ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12L12 4M12 4H6M12 4v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- Появление блоков ---------- */
  var revealObserver = null;
  if (hasIO && !reduced) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          revealObserver.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  }
  function reveal(node, delay) {
    if (!node) return;
    if (reduced || !revealObserver) { node.classList.add('is-in'); return; }
    node.classList.add('reveal');
    if (delay) node.style.setProperty('--d', delay + 's');
    revealObserver.observe(node);
  }
  $$('.reveal').forEach(function (n) {
    if (reduced || !revealObserver) n.classList.add('is-in');
    else revealObserver.observe(n);
  });

  /* ---------- Бренд и подвал ---------- */
  var B = CFG.brand || {};
  $$('[data-brand-mark]').forEach(function (n) { if (B.mark) n.textContent = B.mark; });
  text('[data-brand-name]', B.name);
  text('[data-footer-note]', (CFG.footer || {}).note);
  text('[data-footer-top]', ((CFG.footer || {}).top || t('footerTop', 'Back to top')) + ' ↑');
  text('[data-year]', new Date().getFullYear());
  if (CFG.seo) {
    if (CFG.seo.title) {
      document.title = CFG.seo.title;
      var ogt = $('meta[property="og:title"]'); if (ogt) ogt.setAttribute('content', CFG.seo.title);
    }
    if (CFG.seo.description) {
      var md = $('meta[name="description"]'); if (md) md.setAttribute('content', CFG.seo.description);
      var ogd = $('meta[property="og:description"]'); if (ogd) ogd.setAttribute('content', CFG.seo.description);
    }
  }

  // Текст на летающих панелях hero — по языку.
  var cardTexts = CFG.cards || [];
  $$('.g-card').forEach(function (c, i) {
    var d = cardTexts[i];
    if (!d) return;
    var ct = $('.g-tag', c), cb = $('.g-card__screen b', c);
    if (ct && d.tag) ct.textContent = d.tag;
    if (cb && d.title) cb.textContent = d.title;
  });

  /* ---------- Hero ---------- */
  var H = CFG.hero || {};
  text('[data-hero-kicker]', H.kicker);
  var titleEl = $('[data-hero-title]');
  if (titleEl && H.title && H.title.length) {
    titleEl.innerHTML = '';
    titleEl.setAttribute('aria-label', H.title.join(' '));
    H.title.forEach(function (line, i) {
      var s = document.createElement('span');
      s.className = 'hero__line' + (i === H.title.length - 1 ? ' hero__line--accent' : '');
      s.textContent = line;
      titleEl.appendChild(s);
    });
  }
  var inviteEl = $('[data-hero-invite]');
  if (inviteEl && H.invite) inviteEl.innerHTML = esc(H.invite.text) + ' <em>' + esc(H.invite.accent) + '</em>';
  text('[data-hero-intro]', H.intro);
  text('[data-hero-cue]', H.scrollHint);
  var hp = $('[data-hero-primary]');
  if (hp && H.primary) {
    hp.href = H.primary.href || '#work';
    hp.innerHTML = esc(H.primary.label) + ' <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  var hs = $('[data-hero-secondary]');
  if (hs && H.secondary) { hs.href = H.secondary.href || '#contact'; hs.textContent = H.secondary.label; }
  var avail = $('[data-hero-avail]');
  if (avail && H.availability) { avail.textContent = H.availability; avail.hidden = false; }

  var heroSeq = [$('[data-hero-kicker]'), titleEl, inviteEl, $('[data-hero-intro]'), $('.hero__actions'), avail];
  var delay = 0.05;
  heroSeq.forEach(function (node) {
    if (!node || node.hidden) return;
    if (node === titleEl) {
      $$('.hero__line', titleEl).forEach(function (line) { delay += 0.08; reveal(line, delay); });
    } else {
      reveal(node, delay);
      delay += 0.08;
    }
  });

  /* ---------- Обо мне ---------- */
  var A = CFG.about || {};
  text('[data-about-kicker]', A.kicker);
  text('[data-about-lead]', A.lead);
  text('[data-about-accent]', A.accent);
  var aboutText = $('[data-about-text]');
  if (aboutText && A.paragraphs) {
    aboutText.innerHTML = A.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
  }
  text('[data-stack-label]', A.stackLabel);
  var stackEl = $('[data-stack]');
  if (stackEl && A.stack) stackEl.innerHTML = A.stack.map(function (t) { return '<li class="chip">' + esc(t) + '</li>'; }).join('');

  /* ---------- Подход ---------- */
  var M = CFG.method || {};
  text('[data-method-kicker]', M.kicker);
  text('[data-method-title]', M.title);
  text('[data-method-sub]', M.subtitle);
  var stEl = $('[data-statement]');
  if (stEl && M.statement) {
    stEl.innerHTML = esc(M.statement.before) + '<span class="statement__accent">' + esc(M.statement.accent) + '</span>' + esc(M.statement.after);
  }
  var flowIn = $('[data-flow-in]');
  if (flowIn && M.inputs) {
    flowIn.innerHTML = M.inputs.map(function (n, i) {
      return '<div class="node node--in"><span class="node__num">' + (i < 9 ? '0' : '') + (i + 1) + '</span><h3>' + esc(n.title) + '</h3><p>' + esc(n.text) + '</p></div>';
    }).join('');
  }
  var hubEl = $('[data-flow-hub]');
  if (hubEl && M.hub) hubEl.innerHTML = '<div class="hub"><strong>' + esc(M.hub.title) + '</strong><span class="hub__sub">' + esc(M.hub.sub) + '</span></div>';
  var flowOut = $('[data-flow-out]');
  if (flowOut && M.outputs) {
    flowOut.innerHTML = M.outputs.map(function (n) {
      return '<div class="node node--out"><h3>' + esc(n.title) + '</h3><p>' + esc(n.text) + '</p></div>';
    }).join('');
  }
  text('[data-tech-title]', M.techTitle);
  var techEl = $('[data-tech]');
  if (techEl && M.tech) techEl.innerHTML = M.tech.map(function (t) { return '<li class="chip">' + esc(t) + '</li>'; }).join('');

  /* ---------- Работы ---------- */
  var W = CFG.works || {};
  text('[data-works-kicker]', W.kicker);
  text('[data-works-title]', W.title);
  text('[data-works-sub]', W.subtitle);
  var items = W.items || [];

  var MK = CFG.mocks || {};
  function mockHTML(kind) {
    if (kind === 'booking') {
      var b = MK.booking || { tag: 'барбершоп', title: 'Стрижка без ожидания', book: 'Записаться', label: 'Выберите время', confirm: 'Подтвердить' };
      return '<div class="mock mock--booking" style="--mk-bg:#131c0d;--mk-ac:#c2f76e;--mk-fg:#eefadf;">' +
        '<div class="mock__bar"><i></i><i></i><i></i><span class="mock__url"></span></div>' +
        '<div class="mock__page">' +
          '<div class="mk-nav"><span class="mk-logo"></span><span class="mk-links"><i></i><i></i><i></i></span><span class="mk-cta"></span></div>' +
          '<div class="mk-hero">' +
            '<div class="mk-copy"><span class="mk-tag">' + esc(b.tag) + '</span><span class="mk-title">' + esc(b.title) + '</span><span class="mk-line"></span><span class="mk-line mk-line--s"></span><span class="mk-pill">' + esc(b.book || '') + '</span></div>' +
            '<div class="mk-card"><span class="mk-card__label">' + esc(b.label) + '</span><div class="mk-days"><i class="is-on"></i><i></i><i></i><i></i><i></i></div><div class="mk-slots"><i class="is-on"></i><i></i><i></i><i></i><i></i><i></i></div><span class="mk-confirm">' + esc(b.confirm) + '</span></div>' +
          '</div>' +
        '</div></div>';
    }
    if (kind === 'shop') {
      var s = MK.shop || { tag: 'обжарка недели', title: 'Кофе к вашему столу', prices: ['690 ₽', '890 ₽', '1 190 ₽'] };
      var pr = s.prices || [];
      return '<div class="mock mock--shop" style="--mk-bg:#f1e6d2;--mk-ac:#b4601f;--mk-fg:#2a1d11;">' +
        '<div class="mock__bar"><i></i><i></i><i></i><span class="mock__url"></span></div>' +
        '<div class="mock__page">' +
          '<div class="mk-nav"><span class="mk-logo"></span><span class="mk-links"><i></i><i></i><i></i></span><span class="mk-cta"></span></div>' +
          '<div class="mk-hero">' +
            '<div class="mk-copy"><span class="mk-tag">' + esc(s.tag) + '</span><span class="mk-title">' + esc(s.title) + '</span></div>' +
            '<div class="mk-goods">' +
              '<div class="mk-good"><span class="mk-good__img"></span><span class="mk-line mk-line--s"></span><span class="mk-price">' + esc(pr[0] || '') + '</span></div>' +
              '<div class="mk-good"><span class="mk-good__img"></span><span class="mk-line mk-line--s"></span><span class="mk-price">' + esc(pr[1] || '') + '</span></div>' +
              '<div class="mk-good"><span class="mk-good__img"></span><span class="mk-line mk-line--s"></span><span class="mk-price">' + esc(pr[2] || '') + '</span></div>' +
            '</div>' +
          '</div>' +
        '</div></div>';
    }
    return '';
  }

  function pillsHTML(p) {
    var out = '';
    if (p.category) out += '<li class="pill">' + esc(p.category) + '</li>';
    (p.tags || []).forEach(function (t) { out += '<li class="pill">' + esc(t) + '</li>'; });
    return out;
  }

  var casesEl = $('[data-cases]');
  if (casesEl && items.length) {
    casesEl.innerHTML = items.map(function (p, idx) {
      var shot;
      if (p.image) shot = '<span class="case__shot"><img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy"></span>';
      else if (mockHTML(p.mock)) shot = '<span class="case__shot">' + mockHTML(p.mock) + '</span>';
      else shot = '';
      return '<article class="case tone-' + esc(p.tone || 'amber') + '">' +
        '<button class="case__media" type="button" data-open-case="' + idx + '" aria-label="' + esc(t('caseOpen', 'Открыть кейс: ') + p.title) + '">' + shot + '</button>' +
        '<div class="case__info">' +
          '<div class="case__top"><span class="case__num">' + esc(p.index || ('0' + (idx + 1))) + '</span><ul class="pills">' + pillsHTML(p) + '</ul></div>' +
          '<h3 class="case__title">' + esc(p.title) + '</h3>' +
          '<p class="case__desc">' + esc(p.description) + '</p>' +
          '<div class="case__foot">' +
            (p.year ? '<span class="case__year">' + esc(p.year) + '</span>' : '') +
            '<button class="btn btn--leaf" type="button" data-open-case="' + idx + '">' + esc(W.viewLabel || t('viewCase', 'Смотреть кейс')) + ' ' + ARROW + '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
    $$('.case', casesEl).forEach(function (c, i) { reveal(c, (i % 2) * 0.08); });
  }

  /* ---------- Окно кейса ---------- */
  var modal = $('[data-modal]');
  var lastFocus = null;
  var panel = modal ? $('.modal__panel', modal) : null;

  function openCase(p) {
    if (!modal) return;
    lastFocus = document.activeElement;
    panel.className = 'modal__panel tone-' + (p.tone || 'amber');
    var media = $('[data-modal-media]', modal);
    if (p.image) media.innerHTML = '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '">';
    else media.innerHTML = mockHTML(p.mock) || '';
    $('[data-modal-tags]', modal).innerHTML = pillsHTML(p);
    $('[data-modal-title]', modal).textContent = p.title || '';
    $('[data-modal-desc]', modal).textContent = p.description || '';
    var facts = [];
    var D = p.details || {};
    if (D.task) facts.push([t('factTask', 'Задача'), D.task]);
    if (D.solution) facts.push([t('factSolution', 'Решение'), D.solution]);
    if (D.result) facts.push([t('factResult', 'Результат'), D.result]);
    $('[data-modal-facts]', modal).innerHTML = facts.map(function (f) {
      return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>';
    }).join('');
    $('[data-modal-stack]', modal).innerHTML = (p.tags || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('');
    var link = $('[data-modal-link]', modal);
    if (p.url) { link.href = p.url; link.hidden = false; } else { link.hidden = true; link.removeAttribute('href'); }
    modal.hidden = false;
    docEl.style.overflow = 'hidden';
    $('.modal__panel', modal).scrollTop = 0;
    var closeBtn = $('.modal__close', modal);
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    docEl.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open-case]');
    if (opener) {
      var idx = parseInt(opener.getAttribute('data-open-case'), 10);
      if (items[idx]) openCase(items[idx]);
      return;
    }
    if (e.target.closest('[data-modal-close]')) closeModal();
  });

  if (modal) {
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeModal(); return; }
      if (e.key !== 'Tab') return;
      var focusables = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', panel).filter(function (n) {
        return !n.hidden && n.offsetParent !== null;
      });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- Бесконечность: фразы ---------- */
  var S = CFG.story || {};
  var phrasesEl = $('[data-story-phrases]');
  if (phrasesEl && S.phrases) {
    phrasesEl.innerHTML = S.phrases.map(function (t) {
      return '<p class="story__phrase"><span>' + esc(t) + '</span></p>';
    }).join('');
  }

  /* ---------- Финал и контакты ---------- */
  var C = CFG.contact || {};
  var CT = CFG.contacts || {};
  text('[data-contact-kicker]', C.kicker);
  text('[data-contact-top]', C.titleTop);
  text('[data-contact-accent]', C.titleAccent);
  text('[data-contact-text]', C.text);

  function contactItems() {
    var arr = [];
    if (CT.telegram) arr.push({ href: CT.telegram, label: t('tg', 'Написать в Telegram'), solid: true });
    if (CT.email) arr.push({ href: 'mailto:' + CT.email, label: CT.email, solid: false });
    if (CT.whatsapp) arr.push({ href: CT.whatsapp, label: 'WhatsApp', solid: false });
    if (CT.phoneLink) arr.push({ href: 'tel:' + CT.phoneLink, label: CT.phoneDisplay || t('call', 'Позвонить'), solid: false });
    if (CT.github) arr.push({ href: CT.github, label: 'GitHub', solid: false });
    return arr;
  }

  var cItems = contactItems();
  var actionsEl = $('[data-contact-actions]');
  var hintEl = $('[data-contact-hint]');
  if (actionsEl) {
    actionsEl.innerHTML = cItems.map(function (it) {
      var ext = /^https?:/i.test(it.href) ? ' target="_blank" rel="noopener"' : '';
      var cls = it.solid ? 'btn btn--solid' : 'btn btn--line';
      var arrow = it.solid ? ' ' + ARROW : '';
      return '<a class="' + cls + '" href="' + esc(it.href) + '"' + ext + '>' + esc(it.label) + arrow + '</a>';
    }).join('');
  }
  if (hintEl) {
    if (!cItems.length) {
      var hint = esc(C.hintEmpty || 'Укажите контакты в файле config.js.');
      hint = hint.replace(/config\.js/g, '<code>config.js</code>').replace(/\bcontacts\b/g, '<code>contacts</code>');
      hintEl.innerHTML = hint;
      hintEl.hidden = false;
    } else {
      hintEl.hidden = true;
    }
  }
  var menuContacts = $('[data-menu-contacts]');
  if (menuContacts && cItems.length) {
    menuContacts.innerHTML = cItems.map(function (it) {
      return '<a href="' + esc(it.href) + '">' + esc(it.label) + '</a>';
    }).join('');
  }

  /* ---------- Тема «день / ночь» ---------- */
  var themeBtn = $('[data-theme-toggle]');
  function applyMode(mode) {
    docEl.dataset.mode = mode === 'day' ? 'day' : 'night';
    var day = docEl.dataset.mode === 'day';
    if (themeBtn) {
      themeBtn.setAttribute('aria-checked', day ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', day ? t('themeToNight', 'Включить ночной режим') : t('themeToDay', 'Включить дневной режим'));
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', day ? '#f5eee1' : '#090c0b');
    document.dispatchEvent(new CustomEvent('themechange'));
  }
  applyMode(docEl.dataset.mode === 'day' ? 'day' : 'night');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = docEl.dataset.mode === 'day' ? 'night' : 'day';
      applyMode(next);
      try { localStorage.setItem('portfolio-mode', next); } catch (e) {}
    });
  }
  if (window.matchMedia) {
    var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mqReduce.addEventListener) {
      mqReduce.addEventListener('change', function () { if (mqReduce.matches) location.reload(); });
    }
  }

  /* ---------- Мобильное меню ---------- */
  var menuBtn = $('[data-menu-toggle]');
  var menu = $('[data-menu]');
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    docEl.style.overflow = open ? 'hidden' : '';
    if (open) {
      var first = menu.querySelector('a');
      if (first) first.focus();
    } else {
      menuBtn.focus();
    }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden && (!modal || modal.hidden)) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && !menu.hidden) { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); docEl.style.overflow = ''; }
    });
  }

  /* ---------- Настройка сайта: элемент, палитра, окно, сохранение ----------
     Клик выбирает элемент. Положение по осям X, Y, Z меняют ползунки, поля
     и стрелки-манипулятор (как в 3D-редакторе). Палитра хранит цвета отдельно
     для ночного и дневного режима. Всё пишется в localStorage и в файл
     custom-settings.json (через локальный сервер; без сервера файл качается). */
  (function initEditor() {
    var edPanel = $('[data-editor]');
    var edToggle = $('[data-edit-toggle]');
    if (!edPanel || !edToggle) return;

    var STORE_KEY = 'portfolio-custom';
    var WIN_KEY = 'portfolio-editor-win';
    var FILE_URL = 'custom-settings.json';
    var API_URL = 'api/custom';
    var BASE_API_URL = 'api/base';

    // Переменные, которые меняет палитра.
    var PAL_KEYS = ['--bg', '--bg-2', '--text', '--text-2', '--muted', '--green', '--green-ink',
      '--amber', '--amber-soft', '--btn-bg', '--btn-fg', '--scene-core', '--scene-accent', '--scene-warm'];
    var PAL = {
      '--bg': ['--bg'],
      '--text': ['--text'],
      '--green': ['--green', '--scene-accent'],
      '--amber': ['--amber', '--scene-warm']
    };
    // Готовые палитры: цвета ночного и дневного режима.
    function palSet(a) {
      var o = {};
      PAL_KEYS.forEach(function (k, i) { o[k] = a[i]; });
      return o;
    }
    var PRESETS = [
      { name: 'Тёплый вечер',
        night: palSet(['#090c0b', '#0d1210', '#fff8ef', '#e0d8cb', '#9a9284', '#ff8840', '#150b04', '#ffb464', '#ffd060', '#fff8ef', '#0f0c09', '#fff8ef', '#ff8840', '#ffb464']),
        day: palSet(['#f5eee1', '#efe5d2', '#231a12', '#3d3124', '#7a6b58', '#47761a', '#f8f4ec', '#b4601f', '#c97a34', '#241b12', '#f8f2e6', '#4a3521', '#5d8f20', '#c06a24']) },
      { name: 'Хвоя и медь',
        night: palSet(['#07100c', '#0a1712', '#eef5ec', '#c8d8ca', '#86a08c', '#86e0a2', '#05130a', '#e8a05a', '#f7c996', '#eef5ec', '#0a140e', '#eef5ec', '#86e0a2', '#e8a05a']),
        day: palSet(['#edf2e6', '#e3ead9', '#14231a', '#2d3f32', '#63766a', '#1f6b45', '#f4f8f2', '#a35a1c', '#bf7a3e', '#14231a', '#f4f8f2', '#24382a', '#2f8a58', '#b5661f']) },
      { name: 'Закат',
        night: palSet(['#140b0a', '#1b100d', '#fdeee2', '#e3cbbc', '#a98d7d', '#ffb26b', '#1c0e05', '#ff7d6b', '#ffc2a8', '#fdeee2', '#1c0e05', '#fdeee2', '#ffb26b', '#ff7d6b']),
        day: palSet(['#fbeee2', '#f4e2d2', '#2a1810', '#4a3226', '#85695a', '#b85a12', '#fff5ec', '#b83a2e', '#cf6a52', '#2a1810', '#fff5ec', '#3d2318', '#c96a1c', '#c2452f']) },
      { name: 'Океан',
        night: palSet(['#060d14', '#0a141d', '#e9f3fa', '#c3d6e4', '#7f95a8', '#6fd6f7', '#03121b', '#f4b25e', '#ffd6a0', '#e9f3fa', '#06131d', '#e9f3fa', '#6fd6f7', '#f4b25e']),
        day: palSet(['#e9f1f6', '#dde9f0', '#10202c', '#2b3e4c', '#5f7484', '#0f6d8f', '#f2faff', '#b05f1a', '#c87f3c', '#10202c', '#f2faff', '#1c3444', '#158aab', '#c06a24']) },
      { name: 'Слива и мята',
        night: palSet(['#0e0a14', '#140e1c', '#f2ecfa', '#d4c8e4', '#998aae', '#c9a6ff', '#130820', '#ff9ecb', '#ffc6dd', '#f2ecfa', '#150c20', '#f2ecfa', '#c9a6ff', '#ff9ecb']),
        day: palSet(['#f2ecf7', '#e9e0f1', '#201428', '#3e2f4a', '#75658a', '#6b3fc4', '#f8f3ff', '#b03d78', '#c8629a', '#201428', '#f8f3ff', '#33203f', '#7448cc', '#bd4a86']) },
      { name: 'Графит',
        night: palSet(['#0a0a0a', '#101010', '#f2f0ec', '#cfccc6', '#94918b', '#e8e4dc', '#111111', '#a8a29a', '#c9c4bc', '#f2f0ec', '#111111', '#f2f0ec', '#e8e4dc', '#a8a29a']),
        day: palSet(['#f4f2ee', '#eae7e1', '#161616', '#3a3a3a', '#6e6b66', '#1f1f1f', '#f7f6f3', '#6b6b6b', '#8a8a8a', '#161616', '#f7f6f3', '#262626', '#2b2b2b', '#6b6b6b']) }
    ];

    // state.vars = { night: {...}, day: {...} }; state.els = { путь: {x,y,z,s,c,bg} }.
    var state = { els: {}, vars: {} };
    var editing = false, sel = null, selPath = '', hoverEl = null, drag = null;

    var el = {
      name: $('[data-editor-name]', edPanel),
      x: $('[data-ed-x]', edPanel), y: $('[data-ed-y]', edPanel), z: $('[data-ed-z]', edPanel),
      xr: $('[data-ed-xr]', edPanel), yr: $('[data-ed-yr]', edPanel), zr: $('[data-ed-zr]', edPanel),
      s: $('[data-ed-s]', edPanel), sOut: $('[data-ed-s-out]', edPanel),
      c: $('[data-ed-color]', edPanel), cClear: $('[data-ed-color-clear]', edPanel),
      bg: $('[data-ed-bg]', edPanel), bgClear: $('[data-ed-bg-clear]', edPanel),
      parent: $('[data-ed-parent]', edPanel), reset: $('[data-ed-reset]', edPanel),
      resetAll: $('[data-ed-reset-all]', edPanel), save: $('[data-ed-save]', edPanel),
      status: $('[data-ed-status]', edPanel), close: $('[data-edit-close]', edPanel),
      modeBadge: $('[data-ed-mode]', edPanel), modeName: $('[data-ed-mode-name]', edPanel),
      presets: $('[data-ed-presets]', edPanel),
      palSave: $('[data-pal-save]', edPanel),
      saves: $('[data-ed-saves]', edPanel),
      saveName: $('[data-ed-save-name]', edPanel),
      saveNew: $('[data-ed-save-new]', edPanel),
      saveBase: $('[data-ed-save-base]', edPanel),
      saveReset: $('[data-ed-save-reset]', edPanel),
      winW: $('[data-win-w]', edPanel), winWOut: $('[data-win-w-out]', edPanel),
      winH: $('[data-win-h]', edPanel), winHOut: $('[data-win-h-out]', edPanel),
      winReset: $('[data-win-reset]', edPanel),
      grip: $('[data-ed-grip]', edPanel), dragHead: $('[data-ed-drag]', edPanel)
    };
    var palInputs = $$('[data-pal]', edPanel);
    var palReset = $('[data-pal-reset]', edPanel);
    var tabs = $$('[data-ed-tab]', edPanel);
    var panes = $$('[data-ed-pane]', edPanel);

    // Устойчивый путь к элементу: от ближайшего id или от body.
    function pathOf(node) {
      var parts = [];
      var cur = node;
      while (cur && cur.nodeType === 1 && cur !== document.documentElement && cur !== document.body) {
        if (cur.id) { parts.unshift('#' + cur.id); break; }
        var i = 1, sib = cur;
        while ((sib = sib.previousElementSibling)) { if (sib.tagName === cur.tagName) i++; }
        parts.unshift(cur.tagName.toLowerCase() + ':nth-of-type(' + i + ')');
        cur = cur.parentElement;
      }
      return parts.join(' > ');
    }
    function byPath(p) {
      if (!p) return null;
      try { return document.querySelector(p); } catch (e) { return null; }
    }
    function rgbToHex(str) {
      if (!str) return '';
      str = String(str).trim();
      if (/^#[0-9a-f]{6}$/i.test(str)) return str.toLowerCase();
      if (/^#[0-9a-f]{3}$/i.test(str)) return ('#' + str[1] + str[1] + str[2] + str[2] + str[3] + str[3]).toLowerCase();
      var m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(str);
      if (!m) return '';
      function h(n) { n = Math.round(clamp(+n, 0, 255)); return ('0' + n.toString(16)).slice(-2); }
      return '#' + h(m[1]) + h(m[2]) + h(m[3]);
    }
    function hexToRgba(hex, a) {
      hex = rgbToHex(hex);
      if (!hex) return '';
      var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
      return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + a + ')';
    }
    function readVar(v) {
      return rgbToHex(getComputedStyle(docEl).getPropertyValue(v).trim()) || '#000000';
    }
    function labelOf(node) {
      var cls = (node.getAttribute('class') || '').split(/\s+/).filter(function (c) {
        return c && !/^(ed-hover|ed-sel|is-in|reveal|is-active)$/.test(c);
      }).slice(0, 2).join('.');
      return node.tagName.toLowerCase() + (node.id ? '#' + node.id : '') + (cls ? '.' + cls : '');
    }
    function copyObj(o) {
      var out = {};
      Object.keys(o || {}).forEach(function (k) { out[k] = o[k]; });
      return out;
    }

    /* ----- Палитра: цвета отдельно для ночного и дневного режима ----- */
    function curMode() { return docEl.dataset.mode === 'day' ? 'day' : 'night'; }
    function isCard(node) {
      return !!(node.classList && node.classList.contains('g-card'));
    }
    // База карточки hero: её размер и глубина заданы переменными --sc и --z.
    function cardBase(node) {
      if (!node.dataset.edBase) {
        var cs = getComputedStyle(node);
        node.dataset.edBase = JSON.stringify({
          sc: parseFloat(cs.getPropertyValue('--sc')) || 1,
          z: parseFloat(cs.getPropertyValue('--z')) || 0
        });
      }
      try { return JSON.parse(node.dataset.edBase); } catch (e) { return { sc: 1, z: 0 }; }
    }
    function applyEl(node, s) {
      if (!node) return;
      var has = !!(s && typeof s === 'object');
      if (has && appliedNodes.indexOf(node) < 0) appliedNodes.push(node);
      s = s || {};
      var x = Math.round(+s.x || 0), y = Math.round(+s.y || 0), z = Math.round(+s.z || 0), sc = +s.s || 1;
      node.style.translate = (x || y) ? x + 'px ' + y + 'px' : '';
      node.style.color = s.c || '';
      node.style.backgroundColor = s.bg || '';
      if (isCard(node)) {
        // У карточки свой transform с большим сдвигом и поворотом. Свойство scale
        // умножило бы и этот сдвиг, и карточка уехала бы в сторону. Поэтому
        // размер и глубину меняем через её переменные --sc и --z.
        var b = cardBase(node);
        if (sc !== 1) node.style.setProperty('--sc', String(Math.round(b.sc * sc * 1000) / 1000));
        else node.style.removeProperty('--sc');
        if (z) node.style.setProperty('--z', Math.round(b.z + z) + 'px');
        else node.style.removeProperty('--z');
        return;
      }
      node.style.transform = z ? 'perspective(900px) translateZ(' + z + 'px)' : '';
      node.style.scale = sc !== 1 ? String(sc) : '';
      // Строчный элемент не масштабируется, пока у него нет блочного бокса.
      if (sc !== 1) {
        if (!node.dataset.edDisp && getComputedStyle(node).display === 'inline') {
          node.dataset.edDisp = '1';
          node.style.display = 'inline-block';
        }
      } else if (node.dataset.edDisp) {
        node.style.display = '';
        delete node.dataset.edDisp;
      }
    }
    var suppressTheme = false;
    function applyVars() {
      suppressTheme = true;
      PAL_KEYS.forEach(function (k) { docEl.style.removeProperty(k); });
      docEl.style.removeProperty('--glow-g');
      docEl.style.removeProperty('--glow-a');
      var m = curMode();
      var day = m === 'day';
      var v = state.vars[m] || {};
      Object.keys(v).forEach(function (k) {
        if (PAL_KEYS.indexOf(k) >= 0 && v[k]) docEl.style.setProperty(k, v[k]);
      });
      if (v['--green']) docEl.style.setProperty('--glow-g', hexToRgba(v['--green'], day ? .3 : .45));
      if (v['--amber']) docEl.style.setProperty('--glow-a', hexToRgba(v['--amber'], day ? .26 : .32));
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', rgbToHex(v['--bg'] || '') || (day ? '#f5eee1' : '#090c0b'));
      document.dispatchEvent(new CustomEvent('themechange'));
      suppressTheme = false;
    }
    document.addEventListener('themechange', function () {
      if (suppressTheme) return;
      applyVars();
      refreshPalette();
    });
    function setPal(key, val) {
      var m = curMode();
      var v = state.vars[m] || (state.vars[m] = {});
      (PAL[key] || [key]).forEach(function (n) { if (val) v[n] = val; else delete v[n]; });
      applyVars();
    }
    function refreshModeLabel() {
      var m = curMode();
      var day = m === 'day';
      if (el.modeBadge) el.modeBadge.textContent = day ? 'День' : 'Ночь';
      if (el.modeName) el.modeName.textContent = day ? 'дневной режим' : 'ночной режим';
      $$('[data-ed-mode-set]', edPanel).forEach(function (b) {
        var on = b.getAttribute('data-ed-mode-set') === m;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    // Переключение день/ночь прямо из окна настройки.
    $$('[data-ed-mode-set]', edPanel).forEach(function (b) {
      b.addEventListener('click', function () {
        var want = b.getAttribute('data-ed-mode-set');
        var tt = $('[data-theme-toggle]');
        if ((curMode() === 'day') !== (want === 'day') && tt) { tt.click(); return; }
        refreshModeLabel();
      });
    });
    function samePal(a, b) {
      if (!a || !b) return false;
      var keys = Object.keys(b);
      for (var i = 0; i < keys.length; i++) {
        if (String(a[keys[i]] || '').toLowerCase() !== String(b[keys[i]] || '').toLowerCase()) return false;
      }
      return true;
    }
    function activePreset() {
      var m = curMode();
      var v = state.vars[m];
      // Пустые цвета режима = цвета по умолчанию = первая палитра.
      if (!v || !Object.keys(v).length) return 0;
      for (var i = 0; i < PRESETS.length; i++) {
        if (samePal(v, PRESETS[i][m])) return i;
      }
      return -1;
    }
    function buildPresets() {
      if (!el.presets) return;
      el.presets.innerHTML = PRESETS.map(function (p, i) {
        var n = p.night, d = p.day;
        return '<button class="preset" type="button" data-preset="' + i + '">' +
          '<span class="preset__sw">' +
            '<i class="preset__half" style="background:' + n['--bg'] + '"><b style="background:' + n['--green'] + '"></b><b style="background:' + n['--amber'] + '"></b></i>' +
            '<i class="preset__half" style="background:' + d['--bg'] + '"><b style="background:' + d['--green'] + '"></b><b style="background:' + d['--amber'] + '"></b></i>' +
          '</span>' +
          '<span class="preset__n">' + p.name + '</span>' +
          '<span class="preset__m">ночь · день</span>' +
        '</button>';
      }).join('');
      $$('[data-preset]', el.presets).forEach(function (b) {
        b.addEventListener('click', function () { applyPreset(+b.getAttribute('data-preset')); });
      });
    }
    function refreshPresets() {
      if (!el.presets) return;
      var idx = activePreset();
      $$('[data-preset]', el.presets).forEach(function (b) {
        b.classList.toggle('is-active', +b.getAttribute('data-preset') === idx);
      });
    }
    function applyPreset(i) {
      var p = PRESETS[i];
      if (!p) return;
      // Готовая палитра меняет только открытый режим: ночь или день.
      var m = curMode();
      state.vars[m] = copyObj(p[m]);
      applyVars();
      refreshPalette();
      persist();
      setStatus('Палитра «' + p.name + '» применена к ' + (m === 'day' ? 'дневному' : 'ночному') + ' режиму.', 'ok');
    }
    function refreshPalette() {
      var v = state.vars[curMode()] || {};
      palInputs.forEach(function (inp) {
        var k = inp.getAttribute('data-pal');
        inp.value = rgbToHex(v[k] || '') || readVar(k) || '#000000';
      });
      refreshModeLabel();
      refreshPresets();
    }

    /* ----- Сохранения и запись в файл ----- */
    // store = { active: id, seq: n, items: [ { id, name, updated, els, vars } ] }.
    // state.els и state.vars — это данные активного сохранения.
    var store = { active: 'main', seq: 1, items: [] };
    // Базовый вид сайта: файл base.js. Он применяется сразу при загрузке, без скачка.
    // Копия отдельная: правки в store не должны менять базовый снимок.
    var baseStore = null;
    try { baseStore = JSON.parse(JSON.stringify(unpack(window.SITE_BASE))); } catch (e) { baseStore = null; }
    var appliedNodes = [];
    var autoTimer = null, autoBusy = false, autoAgain = false, fileWarned = false;

    function resetApplied() {
      appliedNodes.forEach(function (n) { applyEl(n, null); });
      appliedNodes = [];
    }
    function applyAll() {
      resetApplied();
      Object.keys(state.els).forEach(function (p) {
        var n = byPath(p);
        if (n) applyEl(n, state.els[p]);
      });
      applyVars();
    }
    function cleanEls(els) {
      var out = {};
      if (!els || typeof els !== 'object' || Array.isArray(els)) return out;
      Object.keys(els).forEach(function (k) {
        var s = els[k];
        if (!s || typeof s !== 'object') return;
        var o = {}, any = false;
        ['x', 'y', 'z', 's'].forEach(function (f) {
          if (s[f] != null && s[f] !== '' && !isNaN(+s[f])) { o[f] = +s[f]; any = true; }
        });
        if (s.c) { o.c = String(s.c); any = true; }
        if (s.bg) { o.bg = String(s.bg); any = true; }
        if (any) out[k] = o;
      });
      return out;
    }
    function cleanVars(v) { return copyVars(v) || {}; }
    function findItem(id) {
      for (var i = 0; i < store.items.length; i++) if (store.items[i].id === id) return store.items[i];
      return null;
    }
    function activeItem() {
      var it = findItem(store.active);
      if (!it) {
        it = { id: 'main', name: 'Основное', updated: Date.now(), els: {}, vars: {} };
        store.items.unshift(it);
        store.active = it.id;
      }
      return it;
    }
    function pack() {
      return { version: 3, active: store.active, seq: store.seq, items: store.items };
    }
    function unpack(d) {
      if (!d || typeof d !== 'object') return null;
      var items = [];
      if (Array.isArray(d.items)) {
        d.items.forEach(function (it) {
          if (!it || typeof it !== 'object' || !it.id) return;
          items.push({
            id: String(it.id), name: String(it.name || 'Сохранение'),
            updated: +it.updated || 0, els: cleanEls(it.els), vars: cleanVars(it.vars)
          });
        });
      } else if (d.els || d.vars) {
        // Старый формат (version 1 и 2): одна палитра и один набор блоков.
        items.push({ id: 'main', name: 'Основное', updated: +d.updated || Date.now(), els: cleanEls(d.els), vars: cleanVars(d.vars) });
      }
      if (!items.length) return null;
      var active = d.active && items.some(function (i) { return i.id === d.active; }) ? d.active : items[0].id;
      return { active: active, seq: Math.max(+d.seq || 0, items.length), items: items };
    }
    function mergeStores(a, b) {
      if (!a) return b;
      if (!b) return a;
      var map = {}, order = [];
      [a, b].forEach(function (s) {
        s.items.forEach(function (it) {
          if (!(it.id in map)) { map[it.id] = it; order.push(it.id); }
          else if ((it.updated || 0) > (map[it.id].updated || 0)) map[it.id] = it;
        });
      });
      function actTime(s) {
        var t = 0;
        s.items.forEach(function (i) { if (i.id === s.active) t = +i.updated || 0; });
        return t;
      }
      var newer = actTime(a) >= actTime(b) ? a : b;
      return {
        active: newer.active,
        seq: Math.max(a.seq || 1, b.seq || 1, order.length),
        items: order.map(function (id) { return map[id]; })
      };
    }
    function loadItem(it) {
      store.active = it.id;
      state.els = cleanEls(it.els);
      state.vars = cleanVars(it.vars);
    }
    // Записать текущие правки в активное сохранение.
    function commit() {
      var it = activeItem();
      it.els = cleanEls(state.els);
      it.vars = cleanVars(state.vars);
      it.updated = Date.now();
      return it;
    }
    function saveLocal() {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(pack())); } catch (e) {}
    }
    // Запись всех сохранений в файл custom-settings.json (через сервер).
    function saveFile(manual) {
      var payload = JSON.stringify(pack(), null, 2);
      if (!window.fetch) {
        if (manual) {
          download(payload);
          setStatus('Файл custom-settings.json скачан. Положите его рядом с index.html.', 'warn');
        }
        return Promise.resolve(false);
      }
      return fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return true; })
        .catch(function () { return false; })
        .then(function (ok) {
          if (ok) { fileWarned = false; return true; }
          if (manual) {
            download(payload);
            setStatus('Сервер сохранения недоступен: файл custom-settings.json скачан. Положите его рядом с index.html.', 'warn');
          } else if (!fileWarned) {
            fileWarned = true;
            setStatus('Сервер сохранения недоступен: правки пока хранятся только в этом браузере.', 'warn');
          }
          return false;
        });
    }
    function autoSaveNow() {
      if (autoBusy) { autoAgain = true; return; }
      autoBusy = true;
      saveFile(false).then(function (ok) {
        autoBusy = false;
        if (ok) {
          var st = el.status;
          if (st && !st.classList.contains('is-ok') && !st.classList.contains('is-warn')) {
            setStatus('Записано в файл custom-settings.json.', 'ok');
          }
        }
        if (autoAgain) { autoAgain = false; autoSaveNow(); }
      });
    }
    // Сохранить сейчас: в браузер и (после короткой паузы) в файл.
    function persist(opts) {
      commit();
      saveLocal();
      renderSaves();
      clearTimeout(autoTimer);
      if (opts && opts.now) { autoTimer = null; return saveFile(false); }
      autoTimer = setTimeout(function () { autoTimer = null; autoSaveNow(); }, 500);
      return Promise.resolve(true);
    }
    function copyVars(v) {
      if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
      var out = {};
      ['night', 'day'].forEach(function (m) {
        if (v[m] && typeof v[m] === 'object' && !Array.isArray(v[m])) {
          var o = {};
          Object.keys(v[m]).forEach(function (k) {
            if (PAL_KEYS.indexOf(k) >= 0 && v[m][k]) o[k] = String(v[m][k]);
          });
          if (Object.keys(o).length) out[m] = o;
        }
      });
      // Старый формат: плоский список переменных. Считаем его цветами текущего режима.
      var flat = {};
      Object.keys(v).forEach(function (k) {
        if (PAL_KEYS.indexOf(k) >= 0 && typeof v[k] === 'string' && v[k]) flat[k] = v[k];
      });
      if (Object.keys(flat).length) {
        var m0 = curMode();
        out[m0] = out[m0] || {};
        Object.keys(flat).forEach(function (k) { if (!(k in out[m0])) out[m0][k] = flat[k]; });
      }
      return out;
    }
    /* ----- Вкладка «Сохранения» ----- */
    function fmtTime(ts) {
      if (!ts) return '';
      var d = new Date(ts);
      function p(n) { return (n < 10 ? '0' : '') + n; }
      return p(d.getDate()) + '.' + p(d.getMonth() + 1) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    }
    function renderSaves() {
      if (!el.saves) return;
      el.saves.innerHTML = store.items.map(function (it) {
        var on = it.id === store.active;
        var v = it.vars || {};
        var nEls = Object.keys(it.els || {}).length;
        var pal = (Object.keys(v.night || {}).length ? 'своя ночь' : 'ночь по умолчанию') + ' · ' +
          (Object.keys(v.day || {}).length ? 'свой день' : 'день по умолчанию');
        var meta = (on ? 'активно · ' : '') + 'блоков: ' + nEls + ' · ' + pal + (it.updated ? ' · ' + fmtTime(it.updated) : '');
        return '<div class="saveitem' + (on ? ' is-active' : '') + '">' +
          '<button class="saveitem__main" type="button" data-save-apply="' + esc(it.id) + '" title="Применить это сохранение">' +
            '<b>' + esc(it.name) + '</b><span>' + esc(meta) + '</span>' +
          '</button>' +
          '<button class="saveitem__del" type="button" data-save-del="' + esc(it.id) + '" title="Удалить сохранение" aria-label="Удалить сохранение"' + (on || store.items.length < 2 ? ' disabled' : '') + '>×</button>' +
        '</div>';
      }).join('');
    }
    if (el.saves) el.saves.addEventListener('click', function (e) {
      var ap = e.target.closest && e.target.closest('[data-save-apply]');
      if (ap) {
        var it = findItem(ap.getAttribute('data-save-apply'));
        if (!it || it.id === store.active) return;
        commit();
        loadItem(it);
        applyAll();
        refreshControls();
        refreshPalette();
        persist();
        setStatus('Применено сохранение «' + it.name + '».', 'ok');
        return;
      }
      var dl = e.target.closest && e.target.closest('[data-save-del]');
      if (dl && !dl.disabled) {
        var dit = findItem(dl.getAttribute('data-save-del'));
        if (!dit) return;
        if (!window.confirm('Удалить сохранение «' + dit.name + '»?')) return;
        store.items = store.items.filter(function (i) { return i.id !== dit.id; });
        persist();
        setStatus('Сохранение «' + dit.name + '» удалено.', 'ok');
      }
    });
    if (el.saveNew) el.saveNew.addEventListener('click', function () {
      commit();
      store.seq = (+store.seq || 1) + 1;
      var name = (el.saveName && el.saveName.value || '').trim() || ('Сохранение ' + store.seq);
      var it = {
        id: 's' + Date.now().toString(36) + store.seq, name: name, updated: Date.now(),
        els: cleanEls(state.els), vars: cleanVars(state.vars)
      };
      store.items.push(it);
      store.active = it.id;
      if (el.saveName) el.saveName.value = '';
      persist();
      setStatus('Создано сохранение «' + name + '». Оно записано в файл и стало активным.', 'ok');
    });
    // Базовое сохранение для сброса: с тем же id или активное в base.js.
    function baseItemFor(id) {
      if (!baseStore || !baseStore.items || !baseStore.items.length) return null;
      var i, bs = baseStore.items;
      for (i = 0; i < bs.length; i++) if (bs[i].id === id) return bs[i];
      for (i = 0; i < bs.length; i++) if (bs[i].id === baseStore.active) return bs[i];
      return bs[0];
    }
    // Сброс активного сохранения к базовому виду сайта (base.js).
    function resetToDefault(ask) {
      var it = activeItem();
      if (ask && !window.confirm('Сбросить сохранение «' + it.name + '»? Сайт вернётся к базовому виду: положение блоков и цвета из base.js.')) return;
      resetApplied();
      var b = baseItemFor(it.id);
      state.els = b ? cleanEls(b.els) : {};
      state.vars = b ? cleanVars(b.vars) : {};
      applyAll();
      refreshControls();
      refreshPalette();
      persist();
      setStatus('Сохранение «' + it.name + '» сброшено к базовому виду сайта.', 'ok');
    }
    if (el.saveReset) el.saveReset.addEventListener('click', function () { resetToDefault(true); });
    // Сделать активное сохранение базовым видом: сайт будет открываться сразу с него.
    if (el.saveBase) el.saveBase.addEventListener('click', function () {
      var it = activeItem();
      if (!window.confirm('Сделать сохранение «' + it.name + '» базовым видом сайта? Старый базовый вид (base.js) будет заменён.')) return;
      commit();
      saveLocal();
      renderSaves();
      var payload = JSON.stringify(pack(), null, 2);
      setStatus('Записываю базовый вид…', '');
      function baseOk() {
        try { window.SITE_BASE = JSON.parse(payload); } catch (e) {}
        baseStore = unpack(window.SITE_BASE);
        setStatus('Базовый вид сайта заменён сохранением «' + it.name + '». Теперь сайт открывается сразу с него.', 'ok');
      }
      function baseFail() {
        download('window.SITE_BASE = ' + payload + ';\n', 'base.js', 'text/javascript');
        setStatus('Сервер недоступен: файл base.js скачан. Положите его рядом с index.html вместо старого.', 'warn');
      }
      if (!window.fetch) { baseFail(); return; }
      fetch(BASE_API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return true; })
        .catch(function () { return false; })
        .then(function (ok) { if (ok) baseOk(); else baseFail(); });
    });
    // Кнопка Save рядом с «Ночь/День»: записать палитру открытого режима сейчас.
    if (el.palSave) el.palSave.addEventListener('click', function () {
      var m = curMode();
      persist({ now: true }).then(function (ok) {
        if (ok) setStatus('Палитра ' + (m === 'day' ? 'дневного' : 'ночного') + ' режима записана в сохранение «' + activeItem().name + '».', 'ok');
      });
    });
    function setStatus(msg, kind) {
      if (!el.status) return;
      el.status.textContent = msg || '';
      el.status.className = 'editor__status' + (kind ? ' is-' + kind : '');
    }
    function download(text, name, type) {
      try {
        var blob = new Blob([text], { type: type || 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = name || 'custom-settings.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      } catch (e) {}
    }
    el.save.addEventListener('click', function () {
      setStatus('Сохраняю…', '');
      clearTimeout(autoTimer);
      autoTimer = null;
      commit();
      saveLocal();
      renderSaves();
      saveFile(true).then(function (ok) {
        if (ok) setStatus('Сохранено в файл custom-settings.json: все сохранения. Настройки применятся при каждом открытии.', 'ok');
      });
    });

    /* ----- Выбранный элемент: поля и ползунки ----- */
    function current() { return sel ? (state.els[selPath] || {}) : null; }
    function write(part) {
      if (!sel) return;
      var s = state.els[selPath] || (state.els[selPath] = {});
      Object.keys(part).forEach(function (k) { s[k] = part[k]; });
      applyEl(sel, s);
    }
    function refreshAxes() {
      if (!sel) return;
      var s = current() || {};
      var x = Math.round(+s.x || 0), y = Math.round(+s.y || 0), z = Math.round(+s.z || 0);
      el.x.value = x; el.y.value = y; el.z.value = z;
      el.xr.value = clamp(x, +el.xr.min, +el.xr.max);
      el.yr.value = clamp(y, +el.yr.min, +el.yr.max);
      el.zr.value = clamp(z, +el.zr.min, +el.zr.max);
    }
    function refreshControls() {
      var s = current();
      var on = !!s;
      el.name.textContent = on ? labelOf(sel) : 'Элемент не выбран — нажмите на любой элемент страницы';
      el.name.classList.toggle('is-empty', !on);
      [el.x, el.y, el.z, el.xr, el.yr, el.zr, el.s, el.c, el.bg, el.cClear, el.bgClear].forEach(function (i) { if (i) i.disabled = !on; });
      if (el.reset) el.reset.disabled = !on;
      if (el.parent) el.parent.disabled = !on || !sel.parentElement || sel.parentElement === document.body;
      refreshAxes();
      var sc = s && s.s ? +s.s : 1;
      el.s.value = sc;
      el.sOut.textContent = Math.round(sc * 100) + '%';
      if (on) {
        var cs = getComputedStyle(sel);
        el.c.value = rgbToHex(s.c) || rgbToHex(cs.color) || '#fff8ef';
        el.bg.value = rgbToHex(s.bg) || rgbToHex(cs.backgroundColor) || '#090c0b';
      }
    }
    function bindAxis(key, range, num) {
      range.addEventListener('input', function () {
        if (!sel) return;
        var v = parseInt(range.value, 10) || 0;
        num.value = v;
        var part = {}; part[key] = v;
        write(part);
        positionGizmo();
      });
      range.addEventListener('change', persist);
      num.addEventListener('input', function () {
        if (!sel) return;
        var v = parseInt(num.value, 10);
        if (isNaN(v)) v = 0;
        v = clamp(v, -3000, 3000);
        range.value = clamp(v, +range.min, +range.max);
        var part = {}; part[key] = v;
        write(part);
        positionGizmo();
      });
      num.addEventListener('change', function () {
        if (!sel) return;
        var v = parseInt(num.value, 10);
        if (isNaN(v)) v = 0;
        v = clamp(v, -3000, 3000);
        if (key === 'z') v = clamp(v, -400, 400);
        num.value = v;
        var part = {}; part[key] = v;
        write(part);
        persist();
      });
    }
    bindAxis('x', el.xr, el.x);
    bindAxis('y', el.yr, el.y);
    bindAxis('z', el.zr, el.z);
    el.s.addEventListener('input', function () {
      if (!sel) return;
      var v = clamp(parseFloat(el.s.value) || 1, 0.3, 2.5);
      el.sOut.textContent = Math.round(v * 100) + '%';
      write({ s: Math.round(v * 100) / 100 });
      positionGizmo();
    });
    el.s.addEventListener('change', persist);
    el.c.addEventListener('input', function () { if (!sel) return; write({ c: el.c.value }); });
    el.c.addEventListener('change', persist);
    el.bg.addEventListener('input', function () { if (!sel) return; write({ bg: el.bg.value }); });
    el.bg.addEventListener('change', persist);
    el.cClear.addEventListener('click', function () { if (!sel) return; write({ c: '' }); refreshControls(); persist(); });
    el.bgClear.addEventListener('click', function () { if (!sel) return; write({ bg: '' }); refreshControls(); persist(); });
    el.parent.addEventListener('click', function () {
      if (!sel) return;
      var p = sel.parentElement;
      if (!p || p === document.body || p === document.documentElement) return;
      select(p);
    });
    el.reset.addEventListener('click', function () {
      if (!sel) return;
      delete state.els[selPath];
      applyEl(sel, null);
      refreshControls();
      persist();
    });
    if (el.resetAll) el.resetAll.addEventListener('click', function () { resetToDefault(true); });

    // Свои цвета: меняют только открытый режим (ночь или день).
    palInputs.forEach(function (inp) {
      inp.addEventListener('input', function () {
        setPal(inp.getAttribute('data-pal'), inp.value);
        refreshPresets();
      });
      inp.addEventListener('change', persist);
    });
    if (palReset) palReset.addEventListener('click', function () {
      var m = curMode();
      delete state.vars[m];
      applyVars();
      refreshPalette();
      persist();
      setStatus('Палитра ' + (m === 'day' ? 'дневного' : 'ночного') + ' режима сброшена к исходным цветам.', 'ok');
    });

    /* ----- Выбор элемента и перенос мышью ----- */
    function select(node) {
      if (hoverEl) { hoverEl.classList.remove('ed-hover'); hoverEl = null; }
      if (sel && sel !== node) sel.classList.remove('ed-sel');
      if (!node || node === document.body || node === document.documentElement || (node.closest && node.closest('[data-editor],[data-gz]'))) node = null;
      sel = node;
      selPath = sel ? pathOf(sel) : '';
      if (sel) sel.classList.add('ed-sel');
      refreshControls();
      positionGizmo();
      return sel;
    }

    // Клик по части карточки-панели в hero выбирает всю панель: размер и глубина
    // тогда меняются у всей панели вместе с текстом.
    function wholeCard(node) {
      if (!node || !node.closest) return node;
      var c = node.closest('.g-card');
      return c || node;
    }

    // Подсветка элемента под курсором.
    document.addEventListener('pointermove', function (e) {
      if (!editing || drag || gdrag || e.pointerType === 'touch') return;
      var t = wholeCard(document.elementFromPoint(e.clientX, e.clientY));
      if (!t || (t.closest && t.closest('[data-editor],[data-edit-toggle],[data-gz],[data-theme-toggle]')) || t === document.body || t === document.documentElement) {
        if (hoverEl) { hoverEl.classList.remove('ed-hover'); hoverEl = null; }
        return;
      }
      if (t === hoverEl) return;
      if (hoverEl) hoverEl.classList.remove('ed-hover');
      hoverEl = t;
      if (hoverEl !== sel) hoverEl.classList.add('ed-hover');
    }, { passive: true });

    // Нажатие: выбрать элемент и начать перенос.
    document.addEventListener('pointerdown', function (e) {
      if (!editing) return;
      if (e.target && e.target.closest && e.target.closest('[data-editor],[data-edit-toggle],[data-gz],[data-theme-toggle]')) return;
      if (e.button != null && e.button !== 0) return;
      var target = wholeCard(e.target);
      if (!target || target.nodeType !== 1) return;
      var prev = sel;
      var node = select(target);
      if (!node) return;
      var touch = e.pointerType && e.pointerType !== 'mouse';
      // На телефоне первое касание только выбирает; переносить можно уже выбранный элемент.
      if (touch && node !== prev) return;
      if (!touch && e.cancelable) e.preventDefault();
      var s = state.els[selPath] || {};
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, el: sel, path: selPath, bx: +s.x || 0, by: +s.y || 0, moved: false };
    }, true);

    document.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      drag.moved = true;
      var s = state.els[drag.path] || (state.els[drag.path] = {});
      s.x = clamp(Math.round(drag.bx + dx), -3000, 3000);
      s.y = clamp(Math.round(drag.by + dy), -3000, 3000);
      applyEl(drag.el, s);
      if (drag.el === sel) refreshAxes();
      if (e.cancelable) e.preventDefault();
    });
    function endDrag(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      if (drag.moved) persist();
      drag = null;
    }
    document.addEventListener('pointerup', endDrag);
    document.addEventListener('pointercancel', endDrag);

    // В режиме настройки клики не открывают ссылки и кнопки: они выбирают элемент.
    document.addEventListener('click', function (e) {
      if (!editing) return;
      if (e.target && e.target.closest && e.target.closest('[data-editor],[data-edit-toggle],[data-gz],[data-theme-toggle]')) return;
      e.preventDefault();
      e.stopPropagation();
    }, true);

    /* ----- Стрелки-манипулятор (как в 3D-редакторе) ----- */
    var gizmo = document.createElement('div');
    gizmo.className = 'ed-gizmo';
    gizmo.setAttribute('aria-hidden', 'true');
    gizmo.innerHTML =
      '<span class="ed-gz__axis ed-gz__axis--x" data-gz="x" title="Двигать по X"><i>X</i></span>' +
      '<span class="ed-gz__axis ed-gz__axis--y" data-gz="y" title="Двигать по Y"><i>Y</i></span>' +
      '<span class="ed-gz__plane" data-gz="xy" title="Двигать по X и Y"></span>' +
      '<span class="ed-gz__z" data-gz="z" title="Глубина Z: тяните вверх или вниз">Z</span>';
    document.body.appendChild(gizmo);

    var gdrag = null;
    gizmo.addEventListener('pointerdown', function (e) {
      if (!editing || !sel) return;
      var h = e.target.closest && e.target.closest('[data-gz]');
      if (!h) return;
      if (e.button != null && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      var s = state.els[selPath] || {};
      gdrag = {
        id: e.pointerId, sx: e.clientX, sy: e.clientY, mode: h.getAttribute('data-gz'),
        path: selPath, el: sel,
        bx: Math.round(+s.x || 0), by: Math.round(+s.y || 0), bz: Math.round(+s.z || 0), moved: false
      };
    });
    function moveGizmoDrag(e) {
      if (!gdrag || e.pointerId !== gdrag.id) return;
      var dx = e.clientX - gdrag.sx, dy = e.clientY - gdrag.sy;
      if (!gdrag.moved && Math.abs(dx) + Math.abs(dy) < 2) return;
      gdrag.moved = true;
      var s = state.els[gdrag.path] || (state.els[gdrag.path] = {});
      var m = gdrag.mode;
      if (m === 'x' || m === 'xy') s.x = clamp(Math.round(gdrag.bx + dx), -3000, 3000);
      if (m === 'y' || m === 'xy') s.y = clamp(Math.round(gdrag.by + dy), -3000, 3000);
      if (m === 'z') s.z = clamp(Math.round(gdrag.bz - dy), -400, 400);
      applyEl(gdrag.el, s);
      if (gdrag.el === sel) refreshAxes();
      if (e.cancelable) e.preventDefault();
    }
    function endGizmoDrag(e) {
      if (!gdrag || (e && e.pointerId !== gdrag.id)) return;
      if (gdrag.moved) persist();
      gdrag = null;
    }
    window.addEventListener('pointermove', moveGizmoDrag);
    window.addEventListener('pointerup', endGizmoDrag);
    window.addEventListener('pointercancel', endGizmoDrag);

    function positionGizmo() {
      if (!editing || !sel || !document.contains(sel)) { gizmo.classList.remove('is-on'); return; }
      var r = sel.getBoundingClientRect();
      var vw = window.innerWidth, vh = window.innerHeight;
      if (r.width === 0 && r.height === 0) { gizmo.classList.remove('is-on'); return; }
      if (r.bottom < -20 || r.top > vh + 20 || r.right < -20 || r.left > vw + 20) { gizmo.classList.remove('is-on'); return; }
      gizmo.style.left = Math.round(clamp(r.left + r.width / 2, 8, vw - 8)) + 'px';
      gizmo.style.top = Math.round(clamp(r.top + r.height / 2, 8, vh - 8)) + 'px';
      gizmo.classList.add('is-on');
    }
    function gzLoop() {
      if (editing) positionGizmo();
      requestAnimationFrame(gzLoop);
    }
    requestAnimationFrame(gzLoop);

    /* ----- Окно настройки: перетаскивание, размер, вкладки ----- */
    var winState = null;
    try {
      var wraw = JSON.parse(localStorage.getItem(WIN_KEY) || 'null');
      if (wraw && typeof wraw === 'object') winState = wraw;
    } catch (e) { winState = null; }
    function saveWin() {
      try {
        if (winState) localStorage.setItem(WIN_KEY, JSON.stringify(winState));
        else localStorage.removeItem(WIN_KEY);
      } catch (e) {}
    }
    function syncWinSliders() {
      if (!el.winW) return;
      var r = edPanel.getBoundingClientRect();
      var w = edPanel.hidden ? ((winState && +winState.w) || 322) : Math.round(r.width || 322);
      var h = edPanel.hidden ? ((winState && +winState.h) || 420) : Math.round(r.height || 420);
      el.winW.value = clamp(w, +el.winW.min, +el.winW.max);
      el.winWOut.textContent = w;
      el.winH.value = clamp(h, +el.winH.min, +el.winH.max);
      el.winHOut.textContent = h;
    }
    function applyWin() {
      ['left', 'top', 'right', 'bottom', 'width', 'height', 'maxHeight'].forEach(function (p) { edPanel.style[p] = ''; });
      if (winState) {
        var vw = window.innerWidth, vh = window.innerHeight;
        var w = clamp(Math.round(+winState.w || 322), 240, Math.max(240, vw - 16));
        var h = clamp(Math.round(+winState.h || 420), 240, Math.max(240, vh - 16));
        var x = clamp(Math.round(winState.x != null ? +winState.x : vw - w - 20), 8 - w + 80, Math.max(8, vw - 80));
        var y = clamp(Math.round(winState.y != null ? +winState.y : 88), 8, Math.max(8, vh - 48));
        edPanel.style.left = x + 'px';
        edPanel.style.top = y + 'px';
        edPanel.style.right = 'auto';
        edPanel.style.bottom = 'auto';
        edPanel.style.width = w + 'px';
        edPanel.style.height = h + 'px';
        edPanel.style.maxHeight = 'none';
        winState.x = x; winState.y = y; winState.w = w; winState.h = h;
      }
      syncWinSliders();
    }
    var wdrag = null, rdrag = null;
    if (el.dragHead) el.dragHead.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('button, input, a')) return;
      if (e.button != null && e.button !== 0) return;
      var r = edPanel.getBoundingClientRect();
      wdrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, bx: r.left, by: r.top, w: r.width, h: r.height, moved: false };
      if (e.cancelable) e.preventDefault();
    });
    if (el.grip) el.grip.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button !== 0) return;
      var r = edPanel.getBoundingClientRect();
      rdrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: r.left, y: r.top, w: r.width, h: r.height };
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
    });
    window.addEventListener('pointermove', function (e) {
      var vw = window.innerWidth, vh = window.innerHeight;
      if (wdrag && e.pointerId === wdrag.id) {
        var dx = e.clientX - wdrag.sx, dy = e.clientY - wdrag.sy;
        if (!wdrag.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
        wdrag.moved = true;
        winState = {
          x: clamp(wdrag.bx + dx, 8 - wdrag.w + 80, Math.max(8, vw - 80)),
          y: clamp(wdrag.by + dy, 8, Math.max(8, vh - 48)),
          w: wdrag.w, h: wdrag.h
        };
        applyWin();
        if (e.cancelable) e.preventDefault();
      } else if (rdrag && e.pointerId === rdrag.id) {
        var rx = e.clientX - rdrag.sx, ry = e.clientY - rdrag.sy;
        winState = {
          x: rdrag.x, y: rdrag.y,
          w: clamp(Math.round(rdrag.w + rx), 240, Math.max(240, vw - rdrag.x - 8)),
          h: clamp(Math.round(rdrag.h + ry), 240, Math.max(240, vh - rdrag.y - 8))
        };
        applyWin();
        if (e.cancelable) e.preventDefault();
      }
    });
    window.addEventListener('pointerup', function (e) {
      if (wdrag && e.pointerId === wdrag.id) { if (wdrag.moved) saveWin(); wdrag = null; }
      if (rdrag && e.pointerId === rdrag.id) { saveWin(); rdrag = null; }
    });
    window.addEventListener('pointercancel', function (e) {
      if (wdrag && e.pointerId === wdrag.id) { if (wdrag.moved) saveWin(); wdrag = null; }
      if (rdrag && e.pointerId === rdrag.id) { saveWin(); rdrag = null; }
    });
    window.addEventListener('resize', function () { if (editing) { applyWin(); positionGizmo(); } });
    if (el.winW) el.winW.addEventListener('input', function () {
      var r = edPanel.getBoundingClientRect();
      var vw = window.innerWidth;
      var w = clamp(+el.winW.value || 322, 240, Math.max(240, vw - 16));
      winState = { x: Math.min(r.left, vw - 8 - w), y: r.top, w: w, h: r.height };
      applyWin();
    });
    if (el.winW) el.winW.addEventListener('change', saveWin);
    if (el.winH) el.winH.addEventListener('input', function () {
      var r = edPanel.getBoundingClientRect();
      var vh = window.innerHeight;
      var h = clamp(+el.winH.value || 420, 240, Math.max(240, vh - 16));
      winState = { x: r.left, y: Math.min(r.top, vh - 8 - h), w: r.width, h: h };
      applyWin();
    });
    if (el.winH) el.winH.addEventListener('change', saveWin);
    if (el.winReset) el.winReset.addEventListener('click', function () {
      winState = null;
      saveWin();
      applyWin();
      setStatus('Окно вернулось на своё место.', 'ok');
    });

    function setTab(name) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-ed-tab') === name;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panes.forEach(function (p) { p.hidden = p.getAttribute('data-ed-pane') !== name; });
      if (name === 'pal') refreshPalette();
      if (name === 'save') renderSaves();
      if (name === 'win') syncWinSliders();
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { setTab(t.getAttribute('data-ed-tab')); });
    });

    function setEditing(on) {
      editing = !!on;
      docEl.classList.toggle('is-editing', editing);
      edPanel.hidden = !editing;
      edToggle.setAttribute('aria-pressed', editing ? 'true' : 'false');
      if (editing) {
        applyWin();
        refreshPalette();
        refreshControls();
        renderSaves();
        setStatus('', '');
      } else {
        if (sel) sel.classList.remove('ed-sel');
        if (hoverEl) hoverEl.classList.remove('ed-hover');
        sel = null; selPath = ''; hoverEl = null; drag = null; gdrag = null;
        gizmo.classList.remove('is-on');
      }
    }
    edToggle.addEventListener('click', function () { setEditing(!editing); });
    if (el.close) el.close.addEventListener('click', function () { setEditing(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && editing && (!modal || modal.hidden)) setEditing(false);
    });

    buildPresets();

    // Загрузка сохранений: сначала base.js (базовый вид, применяется до первой отрисовки),
    // затем localStorage, затем файл custom-settings.json. Более новое сохранение побеждает.
    var localStore = null;
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) localStore = unpack(JSON.parse(raw));
    } catch (e) { localStore = null; }
    if (!store.items.length) activeItem();
    store = mergeStores(baseStore, localStore) || store;
    loadItem(activeItem());
    applyAll();
    renderSaves();
    refreshPalette();
    refreshControls();
    if (window.fetch && location.protocol !== 'file:') {
      fetch(FILE_URL, { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          var fs = unpack(d);
          if (!fs) return;
          store = mergeStores(fs, store);
          loadItem(activeItem());
          applyAll();
          saveLocal();
          renderSaves();
          refreshPalette();
          refreshControls();
        })
        .catch(function () {});
    }
  })();



  /* ---------- Индикатор уровней, шапка, параллакс ---------- */
  var levels = $$('[data-level]');
  var tops = [];
  function cacheTops() { tops = levels.map(function (l) { return l.getBoundingClientRect().top + window.pageYOffset; }); }
  cacheTops();
  window.addEventListener('resize', cacheTops);
  window.addEventListener('load', cacheTops);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(cacheTops).catch(function () {});

  var hudNum = $('[data-hud-num]');
  var hudLabel = $('[data-hud-label]');
  var hudBar = $('[data-hud-bar]');
  var navLinks = $$('[data-nav]');
  var header = $('[data-header]');
  var heroEl = $('.hero');
  var gallery = $('[data-gallery]');
  var lastLevel = -1, lastScrolled = null, lastHudW = -1, lastGallery = '';

  var tgx = 0, tgy = 0, gx = 0, gy = 0, gInit = false;
  var pointerFine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var cursor = $('[data-cursor-glow]');
  var cxT = 0, cyT = 0, cx = 0, cy = 0, cursorOn = false;
  if (pointerFine && cursor) { docEl.classList.add('has-pointer'); cursorOn = true; cxT = cx = window.innerWidth * 0.5; cyT = cy = window.innerHeight * 0.35; }

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    tgx = (e.clientX / window.innerWidth) * 2 - 1;
    tgy = (e.clientY / window.innerHeight) * 2 - 1;
    cxT = e.clientX; cyT = e.clientY;
    if (!gInit && gallery) { gx = tgx; gy = tgy; gInit = true; }
  }, { passive: true });

  function frame() {
    var sy = window.pageYOffset || 0;
    var vh = window.innerHeight;

    if (header) {
      var sc = sy > 24;
      if (sc !== lastScrolled) { header.classList.toggle('is-scrolled', sc); lastScrolled = sc; }
    }

    // Активный уровень
    var probe = sy + vh * 0.45, idx = 0;
    for (var i = 0; i < tops.length; i++) { if (tops[i] <= probe) idx = i; }
    if (idx !== lastLevel) {
      lastLevel = idx;
      var lvl = levels[idx];
      if (lvl) {
        if (hudNum) hudNum.textContent = (idx + 1 < 10 ? '0' : '') + (idx + 1);
        var key = lvl.getAttribute('data-level');
        if (hudLabel) hudLabel.textContent = (UI.levels && UI.levels[key]) || lvl.getAttribute('data-level-name') || '';
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-nav') === key); });
      }
      var hudEl = $('[data-hud]');
      if (hudEl) hudEl.classList.toggle('is-hidden', idx === levels.length - 1);
    }

    // Полоса прогресса
    var docH = docEl.scrollHeight - vh;
    var pct = docH > 0 ? clamp(sy / docH, 0, 1) : 0;
    var wNum = Math.round(pct * 100);
    if (hudBar && wNum !== lastHudW) { hudBar.style.width = wNum + '%'; lastHudW = wNum; }

    // Параллакс галереи в hero
    if (gallery && heroEl && !reduced && window.innerWidth > 1020) {
      gx += (tgx - gx) * 0.07;
      gy += (tgy - gy) * 0.07;
      var hr = heroEl.getBoundingClientRect();
      var hp = clamp(-hr.top / Math.max(1, hr.height), 0, 1.4);
      var tX = gx * -18, tY = gy * -10 - hp * 90;
      var tr = 'translate3d(' + tX.toFixed(2) + 'px,' + tY.toFixed(2) + 'px,0) rotateY(' + (gx * 5).toFixed(2) + 'deg) rotateX(' + (-gy * 3.5 + hp * 9).toFixed(2) + 'deg)';
      if (tr !== lastGallery) { gallery.style.transform = tr; lastGallery = tr; }
    }

    // Свет за курсором
    if (cursorOn && cursor) {
      cx += (cxT - cx) * 0.12;
      cy += (cyT - cy) * 0.12;
      var glowOff = (modal && !modal.hidden) || (menu && !menu.hidden);
      cursor.style.opacity = glowOff ? '0' : '';
      cursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
    }

    requestAnimationFrame(frame);
  }
  // После смены языка страница перезагружается: вернуть ту же позицию прокрутки.
  try {
    var langScroll = sessionStorage.getItem('portfolio-lang-scroll');
    if (langScroll) {
      sessionStorage.removeItem('portfolio-lang-scroll');
      docEl.style.scrollBehavior = 'auto';
      window.scrollTo(0, +langScroll || 0);
      requestAnimationFrame(function () { docEl.style.scrollBehavior = ''; });
    }
  } catch (e) {}
  requestAnimationFrame(frame);
})();
