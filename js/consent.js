/* Google Analytics 4 and Meta Pixel. Both load only after the visitor accepts,
   and only on the live domain. Never pass form contents or WhatsApp message text to events. */
(function () {
  'use strict';

  var GA_ID = 'G-EXSEVX06X4';
  var PIXEL_ID = '1194210196660340';
  var KEY = 'mtmera-consent';
  var isLive = /^(www\.)?mtmera\.com$/.test(location.hostname);
  var active = false;
  var loaded = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function loadScript(src) {
    if (!isLive) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  /* Meta's standard queue stub: calls wait here until fbevents.js loads */
  function initPixel() {
    if (window.fbq) return;
    var n = window.fbq = function () {
      if (n.callMethod) n.callMethod.apply(n, arguments); else n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
  }

  function start() {
    window['ga-disable-' + GA_ID] = false;
    if (active) return;
    active = true;
    if (loaded) { window.fbq('consent', 'grant'); return; }
    loaded = true;

    gtag('js', new Date());
    gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);

    initPixel();
    /* autoConfig off: stops Meta collecting button text and page metadata by itself */
    window.fbq('set', 'autoConfig', false, PIXEL_ID);
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    loadScript('https://connect.facebook.net/en_US/fbevents.js');
  }

  function stop() {
    window['ga-disable-' + GA_ID] = true;
    active = false;
    if (window.fbq) window.fbq('consent', 'revoke');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^(_ga|_fbp$|_fbc$)/.test(name)) return;
      ['', '; domain=.mtmera.com'].forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  window.mtmeraTrack = function (name, params) {
    if (!active) return;
    gtag('event', name, params || {});
    if (name === 'whatsapp_click') window.fbq('track', 'Contact', params || {});
    if (name === 'signup_click') window.fbq('trackCustom', 'SignupClick', params || {});
  };

  /* Direct links: WhatsApp, phone, email and product sign-up */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (a.hostname === 'wa.me') window.mtmeraTrack('whatsapp_click', { source: 'link' });
    else if (a.protocol === 'tel:') window.mtmeraTrack('phone_click');
    else if (a.protocol === 'mailto:') window.mtmeraTrack('email_click');
    else if (a.pathname === '/signup' && a.hostname !== location.hostname) {
      window.mtmeraTrack('signup_click', { product: a.hostname.split('.')[0] });
    }
  });

  var bar;
  function showBar() {
    if (bar) { bar.hidden = false; return; }
    bar = document.createElement('div');
    bar.className = 'consent-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookies / ملفات تعريف الارتباط');
    bar.innerHTML =
      '<p><span data-lang="en">Can we use Google and Meta cookies to measure visits and show you our ads on Facebook and Instagram? </span>' +
      '<span data-lang="ar">هل تسمح لنا باستخدام ملفات تعريف الارتباط من Google وMeta لقياس الزيارات وعرض إعلاناتنا لك على فيسبوك وإنستغرام؟ </span>' +
      '<a href="privacy.html"><span data-lang="en">Privacy</span><span data-lang="ar">الخصوصية</span></a></p>' +
      '<div class="consent-actions">' +
      '<button type="button" class="btn btn-ghost" data-consent="denied"><span data-lang="en">Decline</span><span data-lang="ar">رفض</span></button>' +
      '<button type="button" class="btn btn-ghost" data-consent="granted"><span data-lang="en">Accept</span><span data-lang="ar">موافق</span></button></div>';
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-consent]');
      if (!btn) return;
      var choice = btn.getAttribute('data-consent');
      localStorage.setItem(KEY, choice);
      if (choice === 'granted') start(); else stop();
      bar.hidden = true;
    });
    document.body.appendChild(bar);
  }

  var saved = localStorage.getItem(KEY);
  if (saved === 'granted') start();
  else if (saved !== 'denied') showBar();

  document.querySelectorAll('[data-consent-open]').forEach(function (btn) {
    btn.addEventListener('click', showBar);
  });
})();
