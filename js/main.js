/* ==========================================================
   SHARPCAT — main.js
   Спільна логіка для всіх сторінок:
   1. Мобільне меню
   2. Підсвічування активного пункту навігації
   3. Плавна прокрутка до розділів
   4. Анімації появи елементів при прокручуванні
   5. Поточний рік у футері

   Кожен модуль перевіряє наявність потрібних елементів,
   тому код безпечно працює на будь-якій сторінці.
   ========================================================== */

(function () {
  'use strict';

  /* ---------- Налаштування ---------- */
  var MOBILE_BREAKPOINT = 860; // має збігатися з media-запитом у components.css

  /* ---------- Допоміжні функції ---------- */
  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function onReady(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }


  /* ==========================================================
     1. МОБІЛЬНЕ МЕНЮ
     Перемикає .is-open на #siteNav і aria-expanded на #navToggle
     ========================================================== */
  function initMobileMenu() {
    var toggle = document.getElementById('navToggle');
    var nav = document.getElementById('siteNav');
    if (!toggle || !nav) return;

    var labelOpen = 'Відкрити меню';
    var labelClose = 'Закрити меню';

    function isOpen() {
      return nav.classList.contains('is-open');
    }

    function openMenu() {
      nav.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', labelClose);
    }

    function closeMenu(returnFocus) {
      if (!isOpen()) return;
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', labelOpen);
      if (returnFocus) toggle.focus();
    }

    toggle.addEventListener('click', function () {
      if (isOpen()) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    // Закриття при кліку на пункт меню
    nav.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('a') : null;
      if (link) closeMenu(false);
    });

    // Закриття клавішею Escape
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' || event.key === 'Esc') {
        closeMenu(true);
      }
    });

    // Закриття при кліку поза меню
    document.addEventListener('click', function (event) {
      if (!isOpen()) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      closeMenu(false);
    });

    // Закриття при переході на широкий екран
    var wideQuery = window.matchMedia('(min-width: ' + (MOBILE_BREAKPOINT + 1) + 'px)');
    var onWide = function (event) {
      if (event.matches) closeMenu(false);
    };
    if (wideQuery.addEventListener) {
      wideQuery.addEventListener('change', onWide);
    } else if (wideQuery.addListener) {
      wideQuery.addListener(onWide); // старі браузери
    }
  }


  /* ==========================================================
     2. АКТИВНИЙ ПУНКТ НАВІГАЦІЇ
     Порівнює ім'я поточного файлу з href кожного посилання
     ========================================================== */
  function getPageName(pathname) {
    var name = pathname.split('/').pop();
    if (!name) return 'index.html';
    return name.toLowerCase();
  }

  function initActiveNav() {
    var links = document.querySelectorAll('.nav-link');
    if (!links.length) return;

    var current = getPageName(window.location.pathname);

    Array.prototype.forEach.call(links, function (link) {
      var href = link.getAttribute('href');
      if (!href || href.charAt(0) === '#') return;

      var linkPage;
      try {
        linkPage = getPageName(new URL(href, window.location.href).pathname);
      } catch (e) {
        return;
      }

      if (linkPage === current) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('is-active');
        link.removeAttribute('aria-current');
      }
    });
  }


  /* ==========================================================
     3. ПЛАВНА ПРОКРУТКА ДО РОЗДІЛІВ
     Працює з посиланнями виду href="#id" на поточній сторінці.
     Відступ під липку шапку задає scroll-padding-top у base.css
     ========================================================== */
  function initSmoothScroll() {
    document.addEventListener('click', function (event) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;

      var hash = link.getAttribute('href');
      if (!hash || hash.length < 2) return;

      var id;
      try {
        id = decodeURIComponent(hash.slice(1));
      } catch (e) {
        return;
      }

      var target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();

      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });

      // Оновлюємо адресу та переносимо фокус для користувачів клавіатури
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', hash);
      }
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
      }
      try {
        target.focus({ preventScroll: true });
      } catch (e) {
        target.focus();
      }
    });
  }


  /* ==========================================================
     4. АНІМАЦІЇ ПОЯВИ ПРИ ПРОКРУЧУВАННІ
     Елементам додається клас .reveal, а при потраплянні у вікно —
     .is-visible. Стилі додаються цим скриптом, тому без JS
     (або без IntersectionObserver) контент завжди видимий.
     Власні елементи можна позначити атрибутом data-reveal.
     ========================================================== */
  var REVEAL_SELECTOR = [
    '[data-reveal]',
    '.section-head',
    '.feature-card',
    '.pc-card',
    '.price-card',
    '.info-block',
    '.equipment-item',
    '.gallery-item',
    '.service-item',
    '.contact-item',
    '.cta-box'
  ].join(',');

  function injectRevealStyles() {
    var style = document.createElement('style');
    style.setAttribute('data-sharpcat', 'reveal');
    style.textContent =
      '.reveal{opacity:0;transform:translateY(24px);' +
      'transition:opacity .6s ease,transform .6s ease;' +
      'transition-delay:var(--reveal-delay,0ms);will-change:opacity,transform}' +
      '.reveal.is-visible{opacity:1;transform:none}' +
      '@media (prefers-reduced-motion:reduce){' +
      '.reveal{opacity:1;transform:none;transition:none}}';
    document.head.appendChild(style);
  }

  function initScrollReveal() {
    if (prefersReducedMotion()) return;
    if (!('IntersectionObserver' in window)) return;

    var items = document.querySelectorAll(REVEAL_SELECTOR);
    if (!items.length) return;

    injectRevealStyles();

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    Array.prototype.forEach.call(items, function (item) {
      item.classList.add('reveal');

      // Невелика затримка для карток в одному ряду (до 4 кроків)
      var parent = item.parentElement;
      if (parent && parent.classList.contains('grid')) {
        var index = Array.prototype.indexOf.call(parent.children, item);
        item.style.setProperty('--reveal-delay', Math.min(index, 3) * 90 + 'ms');
      }

      observer.observe(item);
    });
  }


  /* ==========================================================
     5. ПОТОЧНИЙ РІК У ФУТЕРІ
     ========================================================== */
  function initYear() {
    var year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());
  }


  /* ---------- Запуск ---------- */
  onReady(function () {
    initMobileMenu();
    initActiveNav();
    initSmoothScroll();
    initScrollReveal();
    initYear();
  });
})();
