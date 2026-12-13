/* =========================================================
   MLF · app.js（WordPress 版）
   - 语言菜单（导航到 ?lang=xx，由服务端渲染对应语言）
   - 导航滚动状态 / 进度条
   - 滚动进场动画
   - 移动端菜单
   - 联系表单（mailto 静态方案）
   ========================================================= */

(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  };

  /* ---------------- 语言菜单 ---------------- */
  var langWrap, langBtn;

  function openLang() {
    if (!langWrap) return;
    langWrap.classList.add('open');
    langBtn.setAttribute('aria-expanded', 'true');
  }

  function closeLang() {
    if (!langWrap) return;
    langWrap.classList.remove('open');
    langBtn.setAttribute('aria-expanded', 'false');
  }

  function initLang() {
    langWrap = $('#lang');
    langBtn = $('#langBtn');
    if (!langWrap || !langBtn) return;

    langBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (langWrap.classList.contains('open')) closeLang();
      else openLang();
    });

    document.addEventListener('click', function (e) {
      if (!langWrap.contains(e.target)) closeLang();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLang();
    });

    window.addEventListener('resize', closeLang, { passive: true });

    // 选语言后记住偏好，方便下次直达（服务端也会读 cookie）
    $$('#langMenu a[data-code]').forEach(function (a) {
      a.addEventListener('click', function () {
        try {
          localStorage.setItem('mlf.lang', a.getAttribute('data-code'));
        } catch (err) {}
      });
    });
  }

  /* ---------------- 导航 ---------------- */
  function initNav() {
    var nav = $('#nav');
    var bar = $('#progressBar');
    var links = $$('#navLinks a');

    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop;
      if (nav) nav.classList.toggle('scrolled', y > 24);

      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) {
        bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
      }

      var cur = null;
      $$('main section[id]').forEach(function (sec) {
        if (sec.getBoundingClientRect().top <= 120) cur = sec.id;
      });
      links.forEach(function (a) {
        var href = a.getAttribute('href') || '';
        var hash = href.indexOf('#') > -1 ? href.slice(href.indexOf('#')) : href;
        a.classList.toggle('active', hash === '#' + cur);
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var burger = $('#burger');
    var navLinks = $('#navLinks');
    if (burger && navLinks) {
      burger.addEventListener('click', function () {
        var open = navLinks.classList.toggle('open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      navLinks.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
          navLinks.classList.remove('open');
          burger.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* ---------------- 滚动进场 ---------------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!els.length) return;

    function showAll() {
      els.forEach(function (el) { el.classList.add('in'); });
    }

    // 浏览器不支持 IntersectionObserver：直接全部显示，绝不留下空白
    if (!('IntersectionObserver' in window)) {
      document.documentElement.classList.add('no-io');
      showAll();
      return;
    }

    var delivered = false;

    var io = new IntersectionObserver(
      function (entries) {
        delivered = true;
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          var idx = Number(el.getAttribute('data-delay') || 0);
          setTimeout(function () { el.classList.add('in'); }, idx);
          io.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    els.forEach(function (el) { io.observe(el); });

    // 给网格容器里的子项排错峰延迟
    $$('.cards, .features, .regions, .stats, .timeline').forEach(function (wrap) {
      Array.prototype.slice.call(wrap.children).forEach(function (child, i) {
        if (child.classList && child.classList.contains('reveal') &&
            !child.hasAttribute('data-delay')) {
          child.setAttribute('data-delay', String(i * 70));
        }
      });
    });

    // 保险一：首次渲染后，把已经在视口内的元素立即显示
    //（处理带锚点直接进入 #products 之类的情况）
    requestAnimationFrame(function () {
      var vh = window.innerHeight;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) el.classList.add('in');
      });
    });

    // 保险二：若 2.5 秒内 observer 一次都没回调（被某些环境静默禁用），
    // 直接全部显示，宁可没有动画也不能让内容消失。
    setTimeout(function () {
      if (!delivered) showAll();
    }, 2500);

    // 保险三：打印前全部展开
    window.addEventListener('beforeprint', showAll);
  }

  /* ---------------- 联系表单 ---------------- */
  function initForm() {
    var form = $('#contactForm');
    if (!form) return;

    var status = $('#formStatus');
    var toEmail = form.getAttribute('data-email') || 'hello@example.com';

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = (form.elements.name.value || '').trim();
      var email = (form.elements.email.value || '').trim();
      var company = (form.elements.company.value || '').trim();
      var message = (form.elements.message.value || '').trim();
      var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !re.test(email) || !message) {
        var firstBad = !name
          ? form.elements.name
          : (!re.test(email) ? form.elements.email : form.elements.message);
        if (firstBad && firstBad.reportValidity) firstBad.reportValidity();
        else if (firstBad) firstBad.focus();
        return;
      }

      var subject = '[Website] ' + (company || name);
      var body =
        'Name: ' + name + '\n' +
        'Email: ' + email + '\n' +
        'Company: ' + (company || '-') + '\n' +
        'Language: ' + document.documentElement.getAttribute('data-lang') + '\n\n' +
        message;

      window.location.href = 'mailto:' + toEmail +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      if (status) status.hidden = false;
    });
  }

  /* ---------------- 其它 ---------------- */
  function initMisc() {
    var y = $('#year');
    if (y) y.textContent = String(new Date().getFullYear());
  }

  /* ---------------- 滚动视差 ----------------
     用 rAF 节流 + CSS 变量驱动，避免每帧读布局导致的重排。
     仅在：非触屏、视口够大、未开启「减少动效」时启用。 */
  function initParallax() {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var isTouch = window.matchMedia('(hover: none)').matches;

    if (reduce.matches || isTouch) {
      document.documentElement.classList.add('no-parallax');
      return;
    }

    var layers = [
      { el: document.querySelector('.hero-img-wrap'), speed: 0.18, axis: 'y' },
      { el: document.querySelector('.hero-bg'), speed: 0.18, axis: 'y' }
    ].filter(function (l) { return l.el; });

    if (!layers.length) return;

    var ticking = false;
    var lastY = -1;

    function apply() {
      var y = window.scrollY || window.pageYOffset;
      if (y === lastY) { ticking = false; return; }
      lastY = y;

      layers.forEach(function (l) {
        var offset = y * l.speed;
        // 只在合理范围内偏移，超出就不再计算
        if (Math.abs(offset) > 900) return;
        l.el.style.setProperty('--py', offset.toFixed(1) + 'px');
      });

      ticking = false;
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(apply);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    // 用户中途切换「减少动效」时立即停用
    if (reduce.addEventListener) {
      reduce.addEventListener('change', function (e) {
        if (e.matches) {
          document.documentElement.classList.add('no-parallax');
          layers.forEach(function (l) { l.el.style.removeProperty('--py'); });
          window.removeEventListener('scroll', onScroll);
        }
      });
    }
    apply();
  }

  /* ---------------- 卡片光标光斑 ----------------
     鼠标在卡片上移动时，用 CSS 变量把光斑位置同步给背景层，
     做出「光跟着指针走」的质感。触屏设备不启用。 */
  function initCardSpotlight() {
    if (window.matchMedia('(hover: none)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var cards = $$('.card, .feature');
    if (!cards.length) return;

    cards.forEach(function (card) {
      // 插一个专属光斑层（用 div，行内元素对 inset 无效）
      var spot = document.createElement('div');
      spot.className = 'mlf-spot';
      spot.setAttribute('aria-hidden', 'true');
      card.insertBefore(spot, card.firstChild);

      var raf = 0;
      var pendingX = 0;
      var pendingY = 0;

      function paint() {
        card.style.setProperty('--mx', pendingX + 'px');
        card.style.setProperty('--my', pendingY + 'px');
        raf = 0;
      }

      card.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = card.getBoundingClientRect();
        pendingX = Math.round(e.clientX - r.left);
        pendingY = Math.round(e.clientY - r.top);
        // 用类控制显隐：JS 派发的事件不会触发 CSS :hover
        if (!card.classList.contains('is-spotting')) {
          card.classList.add('is-spotting');
        }
        if (!raf) raf = requestAnimationFrame(paint);
      }, { passive: true });

      card.addEventListener('pointerleave', function () {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        card.classList.remove('is-spotting');
      }, { passive: true });
    });
  }

  /* 标签页进入后台时暂停所有 CSS 动画，回到前台再恢复 */
  function initAnimations() {
    if (!('getAnimations' in document)) return;
    var paused = [];
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        paused = document.getAnimations().filter(function (a) { return a.playState === 'running'; });
        paused.forEach(function (a) { a.pause(); });
      } else {
        paused.forEach(function (a) { try { a.play(); } catch (e) {} });
        paused = [];
      }
    });
  }

  function boot() {
    initLang();
    initNav();
    initReveal();
    initParallax();
    initCardSpotlight();
    initForm();
    initMisc();
    initAnimations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
