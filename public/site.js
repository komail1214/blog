
/* FAQ accordion */
document.querySelectorAll('.faq-q').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var item = btn.closest('.faq-item');
    var wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(function (i) { i.classList.remove('open'); });
    if (!wasOpen) item.classList.add('open');
  });
});

/* v2.1: tool-card icons (injected so already-seeded pages get them too) */
(function () {
  var S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var icons = {
    'water-eject': '<svg ' + S + '><path d="M12 2.7S6.5 9.6 6.5 13.5a5.5 5.5 0 0 0 11 0C17.5 9.6 12 2.7 12 2.7z"/></svg>',
    'speaker-test': '<svg ' + S + '><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    'iphone-speaker-cleaner': '<svg ' + S + '><rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M10.5 5h3"/><circle cx="12" cy="18.5" r="0.5" fill="currentColor"/></svg>',
    'android-speaker-cleaner': '<svg ' + S + '><path d="M7 10h10v7a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2z"/><path d="M7 10a5 5 0 0 1 10 0"/><path d="M8.5 5 7 2.5M15.5 5 17 2.5"/><circle cx="10" cy="7.5" r="0.5" fill="currentColor"/><circle cx="14" cy="7.5" r="0.5" fill="currentColor"/></svg>',
    'airpods-speaker-cleaner': '<svg ' + S + '><path d="M7 3a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M7 13v6a2 2 0 0 0 4 0"/><path d="M17 3a3 3 0 0 1 3 3v4a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"/><path d="M17 13v6a2 2 0 0 1-4 0"/></svg>',
    'speaker-dust-cleaner': '<svg ' + S + '><path d="M3 8h9a3 3 0 1 0-3-3"/><path d="M3 12h13a3 3 0 1 1-3 3"/><path d="M3 16h6"/></svg>',
    'ear-speaker-cleaner': '<svg ' + S + '><path d="M6 9a6 6 0 0 1 12 0c0 2-1 3-2 3.5V15a3 3 0 0 1-6 0v-2"/><path d="M6 9v3a3 3 0 0 0 3 3"/></svg>'
  };
  document.querySelectorAll('a.guide-card[href]').forEach(function (card) {
    if (card.querySelector('.tool-icon')) return;
    var slug = card.getAttribute('href').split('/').filter(Boolean).pop();
    if (!icons[slug]) return;
    var span = document.createElement('span');
    span.className = 'tool-icon';
    span.innerHTML = icons[slug];
    card.insertBefore(span, card.firstChild);
  });
})();
/* v2.1: honest-stats count-up (skipped for reduced motion) */
(function () {
  var nums = document.querySelectorAll('.stat-num[data-count]');
  if (!nums.length) return;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function render(el, val) {
    el.textContent = (el.dataset.prefix || '') + Math.round(val) + (el.dataset.suffix || '');
  }
  if (reduced || !('IntersectionObserver' in window)) {
    nums.forEach(function (el) { render(el, parseFloat(el.dataset.count)); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      var el = entry.target, target = parseFloat(el.dataset.count), t0 = null;
      function step(ts) {
        if (!t0) t0 = ts;
        var t = Math.min(1, (ts - t0) / 900);
        render(el, target * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  nums.forEach(function (el) { io.observe(el); });
})();
