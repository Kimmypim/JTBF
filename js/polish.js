/**
 * JTBF Senior-Friendly Modern Micro-Interactions
 * Toast notifications, sticky glass header, search highlights & scroll-reveal.
 */
(function () {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 0. Unified Font Size Scaling (標準 / 大 / 特大) across ALL pages
  function normalizeFontSize(val) {
    if (!val) return 'normal';
    const v = String(val).toLowerCase();
    if (v.includes('xlarge')) return 'xlarge';
    if (v.includes('large')) return 'large';
    return 'normal';
  }

  function applyGlobalFontSize(raw) {
    const mode = normalizeFontSize(raw);
    const html = document.documentElement;
    html.classList.remove('jtbf-fs-normal', 'jtbf-fs-large', 'jtbf-fs-xlarge');
    html.classList.add('jtbf-fs-' + mode);
    localStorage.setItem('jtbf-font-size', mode);

    // Sync fs-* button styles (admin / post / member-relay-essay pages)
    ['normal', 'large', 'xlarge'].forEach((s) => {
      const btn = document.getElementById('fs-' + s);
      if (!btn) return;
      if (s === mode) {
        btn.classList.add('bg-white', 'text-[#2f3270]');
        btn.classList.remove('text-white');
      } else {
        btn.classList.remove('bg-white', 'text-[#2f3270]');
        btn.classList.add('text-white');
      }
    });

    // Sync btn-size-* button styles (index / member / info / message pages)
    const mapBtn = {
      normal: document.getElementById('btn-size-standard'),
      large: document.getElementById('btn-size-large'),
      xlarge: document.getElementById('btn-size-xlarge')
    };
    if (mapBtn.normal || mapBtn.large || mapBtn.xlarge) {
      Object.entries(mapBtn).forEach(([key, btn]) => {
        if (!btn) return;
        if (key === mode) {
          btn.classList.add('bg-white', 'text-jtbf-navy', 'shadow-sm');
          btn.classList.remove('text-white', 'hover:bg-white/15');
        } else {
          btn.classList.remove('bg-white', 'text-jtbf-navy', 'shadow-sm');
          btn.classList.add('text-white', 'hover:bg-white/15');
        }
      });
    }
  }

  // Wrap any page-level window.setFontSize
  const origSetFontSize = window.setFontSize;
  window.setFontSize = function (size) {
    if (typeof origSetFontSize === 'function') {
      try { origSetFontSize(normalizeFontSize(size)); } catch (_) {}
    }
    applyGlobalFontSize(size);
  };

  // Bind click handlers for both button ID conventions
  [
    ['btn-size-standard', 'normal'],
    ['btn-size-large', 'large'],
    ['btn-size-xlarge', 'xlarge'],
    ['fs-normal', 'normal'],
    ['fs-large', 'large'],
    ['fs-xlarge', 'xlarge']
  ].forEach(([id, mode]) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => applyGlobalFontSize(mode));
  });

  // Apply saved preference immediately (and re-sync after DOMContentLoaded in case app.js runs later)
  applyGlobalFontSize(localStorage.getItem('jtbf-font-size'));
  document.addEventListener('DOMContentLoaded', () => {
    applyGlobalFontSize(localStorage.getItem('jtbf-font-size'));
  });

  // 0b. Site-Wide JA ⇄ EN Translation (Top-Bar Flag + EN/JP Toggle across ALL pages)
  (function initSiteTranslator() {
    const langLinks = Array.from(document.querySelectorAll('a')).filter((a) =>
      a.querySelector('img[src*="flag-en.png"]')
    );
    if (!langLinks.length) return;

    const jpFlagSvg =
      '<svg class="w-[26px] h-[22px] rounded" viewBox="0 0 26 22" width="26" height="22" aria-hidden="true" style="border-radius:4px;box-shadow:0 0 0 1px rgba(255,255,255,0.35);">' +
      '<rect width="26" height="22" fill="#ffffff"/>' +
      '<circle cx="13" cy="11" r="6" fill="#bc002d"/>' +
      '</svg>';

    // Store original EN flag src before toggling
    langLinks.forEach((a) => {
      a.classList.add('notranslate');
      a.setAttribute('translate', 'no');
      const img = a.querySelector('img[src*="flag-en.png"]');
      if (img) a.dataset.enFlagSrc = img.getAttribute('src');
    });

    function getLang() {
      const saved = localStorage.getItem('jtbf-lang');
      if (saved === 'en' || saved === 'ja') return saved;
      return /(?:^|;\s*)googtrans=\/ja\/en(?:;|$)/.test(document.cookie) ? 'en' : 'ja';
    }

    function setGoogTransCookie(value) {
      const host = window.location.hostname;
      if (!value) {
        document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        if (host && host !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
          document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.' + host;
        }
      } else {
        document.cookie = 'googtrans=' + value + '; path=/';
        if (host && host !== 'localhost' && !/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
          document.cookie = 'googtrans=' + value + '; path=/; domain=.' + host;
        }
      }
    }

    function renderToggleUI(lang) {
      langLinks.forEach((a) => {
        const flagSrc = a.dataset.enFlagSrc || 'assets/flag-en.png';
        if (lang === 'en') {
          a.setAttribute('title', '日本語に切り替え');
          a.innerHTML = jpFlagSvg + '<span class="text-[15.8px] font-medium underline">JP</span>';
        } else {
          a.setAttribute('title', 'Switch to English');
          a.innerHTML =
            '<img src="' + flagSrc + '" alt="English" class="w-[26px] h-[22px] object-cover rounded" />' +
            '<span class="text-[15.8px] font-medium underline">EN</span>';
        }
      });
    }

    let gtLoaded = false;
    function triggerGoogleTranslate(targetLang) {
      const combo = document.querySelector('.goog-te-combo');
      if (combo) {
        combo.value = targetLang;
        combo.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }
      return false;
    }

    function loadGoogleTranslate(autoSelectEn) {
      if (!document.getElementById('jtbf-google-translate')) {
        const holder = document.createElement('div');
        holder.id = 'jtbf-google-translate';
        holder.className = 'notranslate';
        document.body.appendChild(holder);
      }

      if (gtLoaded) {
        if (autoSelectEn) triggerGoogleTranslate('en');
        return;
      }
      gtLoaded = true;

      window.jtbfGoogleTranslateInit = function () {
        if (!window.google || !window.google.translate) return;
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'ja',
            includedLanguages: 'en,ja',
            autoDisplay: false
          },
          'jtbf-google-translate'
        );
        if (autoSelectEn) {
          let tries = 0;
          const timer = setInterval(() => {
            tries++;
            if (triggerGoogleTranslate('en') || tries > 40) {
              clearInterval(timer);
            }
          }, 150);
        }
      };

      const script = document.createElement('script');
      script.src = 'https://translate.google.com/translate_a/element.js?cb=jtbfGoogleTranslateInit';
      script.async = true;
      document.head.appendChild(script);
    }

    const initialLang = getLang();
    renderToggleUI(initialLang);
    if (initialLang === 'en') {
      setGoogTransCookie('/ja/en');
      loadGoogleTranslate(true);
    }

    langLinks.forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const current = getLang();
        if (current === 'ja') {
          localStorage.setItem('jtbf-lang', 'en');
          setGoogTransCookie('/ja/en');
          renderToggleUI('en');
          if (typeof window.jtbfToast === 'function') {
            window.jtbfToast('Translating page to English...', 'info');
          }
          if (!triggerGoogleTranslate('en')) {
            loadGoogleTranslate(true);
          }
        } else {
          localStorage.setItem('jtbf-lang', 'ja');
          setGoogTransCookie('');
          renderToggleUI('ja');
          window.location.reload();
        }
      });
    });
  })();

  // 1. Modern Toast Notification (replaces jarring browser alert())
  let toastContainer = null;
  function getToastContainer() {
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'jtbf-toast-container';
      toastContainer.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  }

  window.jtbfToast = function (message, type) {
    const text = String(message || '').trim();
    if (!text) return;

    const kind =
      type ||
      (/正しくありません|エラー|失敗|必須|exceed|invalid|error/i.test(text)
        ? 'error'
        : /完了|成功|保存|登録|送信|ダウンロード|作成|出力|追加/.test(text)
        ? 'success'
        : 'info');

    const iconSvg =
      kind === 'success'
        ? '<svg style="width:20px;height:20px;color:#1f7a4c;flex-shrink:0;margin-top:2px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>'
        : kind === 'error'
        ? '<svg style="width:20px;height:20px;color:#b02a2a;flex-shrink:0;margin-top:2px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01M12 3a9 9 0 100 18 9 9 0 000-18z"/></svg>'
        : '<svg style="width:20px;height:20px;color:#2e3170;flex-shrink:0;margin-top:2px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 16h-1v-4h-1m1-4h.01M12 3a9 9 0 100 18 9 9 0 000-18z"/></svg>';

    const toast = document.createElement('div');
    toast.className = 'jtbf-toast ' + kind;
    toast.innerHTML =
      iconSvg +
      '<div style="flex:1;font-weight:500;"></div>' +
      '<button type="button" aria-label="閉じる" style="color:#64748b;font-size:18px;line-height:1;padding:0 4px;cursor:pointer;background:transparent;border:none;">&times;</button>';
    toast.querySelector('div').textContent = text;

    const closeBtn = toast.querySelector('button');
    function dismiss() {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }
    closeBtn.addEventListener('click', dismiss);

    getToastContainer().appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(dismiss, 3800);
  };

  window.alert = function (msg) {
    window.jtbfToast(msg);
  };

  // 2. Subtle Top Reading Progress Bar
  const progressBar = document.createElement('div');
  progressBar.className = 'jtbf-scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progressBar);

  function onScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (docHeight <= 120) {
      progressBar.style.width = '0%';
    } else {
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      progressBar.style.width = pct.toFixed(1) + '%';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // 2b. Unified Left-Edge Vertical "目次へ" Back-to-Top Bookmark Button
  const legacyTopBtn = document.getElementById('back-to-top');
  if (legacyTopBtn) legacyTopBtn.remove();

  const sideTopBtn = document.createElement('button');
  sideTopBtn.id = 'jtbf-back-to-top';
  sideTopBtn.type = 'button';
  sideTopBtn.className = 'jtbf-side-top-btn';
  sideTopBtn.setAttribute('aria-label', '目次へ戻る');
  sideTopBtn.innerHTML =
    '<svg class="jtbf-side-top-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M12 19V5"></path><path d="M6 11l6-6 6 6"></path></svg>' +
    '<span class="jtbf-side-top-label"><span>目</span><span>次</span><span>へ</span></span>' +
    '<span class="jtbf-side-top-divider" aria-hidden="true"></span>' +
    '<span class="jtbf-side-top-page">1 / 1</span>';
  sideTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });
  document.body.appendChild(sideTopBtn);

  const sideTopPageEl = sideTopBtn.querySelector('.jtbf-side-top-page');

  function updateSideTopBtn() {
    const vh = Math.max(window.innerHeight || 800, 1);
    const totalHeight = document.documentElement.scrollHeight;
    const totalPages = Math.max(1, Math.ceil(totalHeight / vh));
    const maxScroll = Math.max(1, totalHeight - vh);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const currentPage = Math.min(totalPages, Math.max(1, Math.round(ratio * (totalPages - 1)) + 1));

    if (sideTopPageEl) {
      sideTopPageEl.textContent = currentPage + ' / ' + totalPages;
    }

    if (window.scrollY > 180) {
      sideTopBtn.classList.add('is-visible');
    } else {
      sideTopBtn.classList.remove('is-visible');
    }
  }

  window.addEventListener('scroll', updateSideTopBtn, { passive: true });
  window.addEventListener('resize', updateSideTopBtn, { passive: true });
  updateSideTopBtn();

  // 3. Real-Time Search Highlighting
  const searchSelectors = '#member-filter-input, #search-input, #minutes-search, #member-search';
  document.querySelectorAll(searchSelectors).forEach((input) => {
    input.addEventListener('input', () => {
      const term = input.value.trim();
      const targets = document.querySelectorAll(
        '.admin-card-row h3, .admin-card-row p, .minute-row h3, .post-item h3, .post-item p'
      );
      targets.forEach((el) => {
        if (!el.dataset.origText) {
          el.dataset.origText = el.textContent;
        }
        const raw = el.dataset.origText;
        if (!term) {
          el.textContent = raw;
          return;
        }
        const esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${esc})`, 'gi');
        el.innerHTML = raw
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(regex, '<mark class="jtbf-highlight">$1</mark>');
      });
    });
  });

  // 3b. Animated Stepper (入力 → 確認 → 完了): only animate the latest step transition
  document.querySelectorAll('.jtbf-stepper').forEach((stepper) => {
    const children = Array.from(stepper.children);
    const isLine = (el) => /h-\[2px\]/.test(el.className);
    const lines = children.filter(isLine);
    const steps = children.filter((el) => !isLine(el));

    // Find the last completed line index (only this one animates; earlier ones start already filled)
    let lastDoneIdx = -1;
    lines.forEach((line, idx) => {
      if (line.classList.contains('bg-jtbf-navy')) lastDoneIdx = idx;
    });

    // Build progress-bar lines
    lines.forEach((line, idx) => {
      const done = line.classList.contains('bg-jtbf-navy');
      line.classList.remove('bg-jtbf-navy', 'bg-[#9aa0c0]', 'h-[2px]');
      line.classList.add('jtbf-step-line');
      const fill = document.createElement('span');
      fill.className = 'jtbf-step-fill';
      line.appendChild(fill);

      if (done) {
        if (prefersReduced || idx < lastDoneIdx) {
          // Already completed in earlier step: show full immediately without re-animating
          fill.style.transition = 'none';
          line.classList.add('is-done');
        } else {
          // Latest transition (e.g. 1→2 on confirm, 2→3 on complete): animate fill
          fill.style.transitionDelay = '200ms';
          requestAnimationFrame(() => requestAnimationFrame(() => line.classList.add('is-done')));
        }
      }
    });

    // Circles: earlier completed steps stay static; only the active step pops in & pulses
    steps.forEach((step) => {
      const circle = step.firstElementChild;
      const label = step.querySelector('span');
      if (!circle) return;
      const isActive = label && label.classList.contains('font-bold');
      if (isActive) {
        if (!prefersReduced && lastDoneIdx >= 0) {
          circle.classList.add('jtbf-step-circle');
          circle.style.animationDelay = '700ms';
        }
        circle.classList.add('jtbf-step-active');
        circle.style.setProperty('--jtbf-pulse-delay', (lastDoneIdx >= 0 ? 850 : 200) + 'ms');
      }
    });
  });

  if (prefersReduced) return;

  // 4. Slow, Staggered Bidirectional Scroll-Reveal
  if (!('IntersectionObserver' in window)) return;

  // 4a. Row-by-row gentle reveal for roster page (役員組織 + 会員 cards + 委員会組織)
  const memberGrid = document.getElementById('member-cards-grid');
  if (memberGrid) {
    const rosterRoot = memberGrid.closest('main') || document;
    const rosterItems = [];

    // Section 1: 役員 / 顧問 cards / 名誉顧問
    rosterRoot.querySelectorAll('.bg-white.rounded-\\[10px\\].p-6 > .grid').forEach((row, idx) => {
      if (idx === 0) return; // keep column header ("区分 / 氏名") static
      const subCards = row.querySelectorAll('.grid.sm\\:grid-cols-2 > div');
      if (subCards.length) {
        subCards.forEach((c) => rosterItems.push(c));
      } else {
        rosterItems.push(row);
      }
    });

    // Section 2: Member cards grid
    memberGrid.querySelectorAll('.admin-card-row:not(.hidden)').forEach((c) => rosterItems.push(c));

    // Section 3: Committee table rows
    rosterRoot.querySelectorAll('table tbody tr').forEach((tr) => rosterItems.push(tr));

    const scrollTop = window.scrollY || 0;
    const rowMap = new Map();
    rosterItems.forEach((el) => {
      el.classList.add('jtbf-row-reveal');
      const absTop = el.getBoundingClientRect().top + scrollTop;
      const rowKey = Math.round(absTop / 24);
      if (!rowMap.has(rowKey)) rowMap.set(rowKey, []);
      rowMap.get(rowKey).push(el);
    });

    const rows = Array.from(rowMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map((entry) => entry[1]);

    const viewportH = window.innerHeight || 800;
    const leaderToRow = new Map();
    let initialRowIdx = 0;

    const rowObserver = new IntersectionObserver(
      (entries) => {
        let batchIdx = 0;
        entries.forEach((entry) => {
          const rowCards = leaderToRow.get(entry.target);
          if (!rowCards) return;
          if (entry.isIntersecting) {
            const delay = batchIdx * 420;
            batchIdx++;
            rowCards.forEach((c) => {
              c.style.transitionDelay = delay + 'ms';
              c.classList.add('is-visible');
            });
          } else if (entry.boundingClientRect.top > (window.innerHeight || 800)) {
            rowCards.forEach((c) => {
              c.style.transitionDelay = '0ms';
              c.classList.remove('is-visible');
            });
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );

    rows.forEach((rowCards) => {
      const leader = rowCards[0];
      leaderToRow.set(leader, rowCards);
      const rect = leader.getBoundingClientRect();
      if (rect.top <= viewportH * 0.92) {
        const delay = 120 + initialRowIdx * 450;
        initialRowIdx++;
        rowCards.forEach((c) => {
          c.style.transitionDelay = delay + 'ms';
        });
        requestAnimationFrame(() =>
          requestAnimationFrame(() => rowCards.forEach((c) => c.classList.add('is-visible')))
        );
      }
      rowObserver.observe(leader);
    });
  }

  const candidates = document.querySelectorAll(
    'main section, main article, .action-card, .minute-row, .gallery-item, .post-item, .admin-card-row:not(.hidden)'
  );

  const viewportH = window.innerHeight || 800;
  const toObserve = [];

  candidates.forEach((el, idx) => {
    if (el.closest('#member-cards-grid')) return;
    const rect = el.getBoundingClientRect();
    el.classList.add('jtbf-reveal');
    if (rect.top <= viewportH * 0.95) {
      el.style.transitionDelay = Math.min((idx % 4) * 70, 210) + 'ms';
      requestAnimationFrame(() => el.classList.add('is-visible'));
    } else {
      el.style.transitionDelay = ((idx % 3) * 80) + 'ms';
    }
    toObserve.push(el);
  });

  if (!toObserve.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        } else {
          entry.target.classList.remove('is-visible');
        }
      });
    },
    { threshold: 0.06, rootMargin: '40px 0px -16px 0px' }
  );

  toObserve.forEach((el) => observer.observe(el));
})();
