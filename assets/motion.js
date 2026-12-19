/* ============================================================
   motion.js — 「動き」の駆動側（motion.css が期待する状態クラスを入れる）
   - ブランドインデックス（Astra層）: 行の hover / focus で
     .brand-row.is-active / .brand-panel.is-active /
     .brand-preview[data-active] を切り替える。自動ローテーションなし。
     クリックには一切介入しない（スマホは1タップで遷移する）。
   - 旧 Segmented は .brand-grid があるページでのみ生成する。
     本体トップはブランドインデックスに統合済みで .brand-grid が
     ないため、生成もエラーも起きない。
   - reveal / tilt / magnetic / スクロール進行バー /
     プロジェクトタブ等は、対象要素がないページでは何もしない。
   ============================================================ */
(() => {
  'use strict';

  const mq = (query) => (window.matchMedia ? window.matchMedia(query) : { matches: false });
  const reducedMotion = mq('(prefers-reduced-motion: reduce)').matches;
  const finePointer = mq('(hover: hover) and (pointer: fine)').matches;

  /* ---------- ブランドインデックス（本体トップ） ---------- */
  const initBrandIndex = () => {
    const preview = document.querySelector('.brand-preview');
    const rows = Array.from(document.querySelectorAll('.brand-row[data-brand]'));
    const panels = Array.from(document.querySelectorAll('.brand-panel[data-brand]'));
    if (!preview || !rows.length || !panels.length) return;

    const panelBrands = new Set(panels.map((panel) => panel.dataset.brand));
    let active = null;

    const syncVideo = () => {
      // 非表示パネルの動画は止め、表示に戻ったら（画面内にあるときだけ）再開する。
      // 省モーション / データ節約時は site.js の制御どおり再生しない。
      const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      const saveData = Boolean(
        connection && (connection.saveData || /^(2g|3g)$/.test(connection.effectiveType || ''))
      );
      panels.forEach((panel) => {
        panel.querySelectorAll('video[data-smart-video]').forEach((video) => {
          if (panel.dataset.brand !== active || reducedMotion || saveData) {
            video.pause();
            return;
          }
          const rect = preview.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            video.play().catch(() => {});
          }
        });
      });
    };

    const activate = (brand) => {
      if (!brand || brand === active || !panelBrands.has(brand)) return;
      active = brand;
      preview.dataset.active = brand;
      rows.forEach((row) => row.classList.toggle('is-active', row.dataset.brand === brand));
      panels.forEach((panel) => panel.classList.toggle('is-active', panel.dataset.brand === brand));
      syncVideo();
    };

    rows.forEach((row) => {
      // hover（マウス / ペンのみ。タッチはプレビュー切替を挟まず1タップで遷移）
      row.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'touch') return;
        activate(row.dataset.brand);
      });
      // キーボードフォーカスでも切り替える
      row.addEventListener('focus', () => activate(row.dataset.brand));
      // click には触らない: リンク本来の遷移を妨げない
    });

    // マークアップの初期状態（data-active / is-active）に合わせて正規化する
    const initial = preview.dataset.active;
    activate(panelBrands.has(initial) ? initial : rows[0].dataset.brand);
  };

  /* ---------- 旧 Segmented（.brand-grid があるページだけ） ---------- */
  const initSegmented = () => {
    const grid = document.querySelector('.brand-grid');
    if (!grid) return; // 本体トップ等、ブランドカードを廃止したページでは生成しない
    if (document.querySelector('.seg')) return; // 二重生成防止
    const cards = Array.from(grid.querySelectorAll('.brand-card'));
    if (cards.length < 2) return;

    const seg = document.createElement('div');
    seg.className = 'seg';
    seg.style.setProperty('--seg-n', String(cards.length));
    const pill = document.createElement('span');
    pill.className = 'seg-pill';
    pill.setAttribute('aria-hidden', 'true');
    seg.appendChild(pill);

    const buttons = cards.map((card, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'seg-btn';
      const label = card.querySelector('h3, h2');
      button.textContent = (label && label.textContent.trim()) || card.dataset.brand || String(index + 1);
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => select(index));
      seg.appendChild(button);
      return button;
    });

    const select = (index) => {
      pill.style.transform = `translateX(${index * 100}%)`;
      buttons.forEach((button, i) => {
        button.classList.toggle('is-on', i === index);
        button.setAttribute('aria-pressed', String(i === index));
      });
      cards.forEach((card, i) => {
        card.classList.toggle('is-focus', i === index);
        card.classList.toggle('is-dim', i !== index);
      });
    };

    grid.parentNode.insertBefore(seg, grid);
    select(0);
  };

  /* ---------- スクロール出現（reveal） ---------- */
  const initReveal = () => {
    const targets = Array.from(document.querySelectorAll('.reveal'));
    if (!targets.length) return;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('in'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((el) => observer.observe(el));
  };

  /* ---------- スクロール進行バー ---------- */
  const initProgress = () => {
    if (document.querySelector('.motion-progress')) return;
    const bar = document.createElement('div');
    bar.className = 'motion-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  };

  /* ---------- Tilt + スポットライト（--mx / --my） ---------- */
  const initTilt = () => {
    if (!finePointer || reducedMotion) return;
    const cards = document.querySelectorAll(
      '.brand-card, .project-card, .value-card, .summary-card, .quick-card'
    );
    cards.forEach((card) => {
      let glare = card.querySelector(':scope > .tilt-glare');
      if (!glare) {
        glare = document.createElement('span');
        glare.className = 'tilt-glare';
        glare.setAttribute('aria-hidden', 'true');
        card.appendChild(glare);
      }
      card.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        const rotateY = ((x / rect.width) - 0.5) * 6;
        const rotateX = (0.5 - (y / rect.height)) * 6;
        card.style.transform =
          `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
        glare.style.background =
          `radial-gradient(420px circle at ${x}px ${y}px, rgba(255,255,255,.28), transparent 65%)`;
        glare.style.opacity = '1';
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
        glare.style.opacity = '0';
      });
    });
  };

  /* ---------- Magnetic（ボタンがカーソルに寄る） ---------- */
  const initMagnetic = () => {
    if (!finePointer || reducedMotion) return;
    document.querySelectorAll('.btn, .copy-button').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const rect = button.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const clamp = (value, max) => Math.max(-max, Math.min(max, value));
        button.style.transform =
          `translate(${clamp(dx * 0.18, 6).toFixed(1)}px, ${clamp(dy * 0.18, 4).toFixed(1)}px)`;
      });
      button.addEventListener('pointerleave', () => {
        button.style.transform = '';
      });
    });
  };

  /* ---------- 数字カードのカウントアップ ---------- */
  const initCountUp = () => {
    if (reducedMotion || typeof IntersectionObserver === 'undefined') return;
    const values = Array.from(document.querySelectorAll('.summary-card b'))
      .map((el) => {
        const match = el.textContent.trim().match(/^([\d,]+)(.*)$/);
        return match ? { el, end: Number(match[1].replace(/,/g, '')), suffix: match[2] } : null;
      })
      .filter(Boolean);
    if (!values.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        const item = values.find((value) => value.el === entry.target);
        if (!item) return;
        const started = performance.now();
        const duration = 900;
        const tick = (now) => {
          const t = Math.min(1, (now - started) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          item.el.textContent = `${Math.round(item.end * eased).toLocaleString('ja-JP')}${item.suffix}`;
          if (t < 1) window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    values.forEach((value) => observer.observe(value.el));
  };

  /* ---------- プロジェクトタブ + 横スクロール行（Mifron） ---------- */
  const initProjectTabs = () => {
    const tabBar = document.querySelector('.project-tabs');
    const tabs = Array.from(document.querySelectorAll('.project-tab[data-tab]'));
    if (!tabBar || !tabs.length) return;

    let pill = tabBar.querySelector(':scope > .tab-pill');
    if (!pill) {
      pill = document.createElement('span');
      pill.className = 'tab-pill';
      pill.setAttribute('aria-hidden', 'true');
      tabBar.prepend(pill);
    }
    tabBar.classList.add('has-pill');

    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls') || ''));
    const rows = Array.from(document.querySelectorAll('.project-row'));
    const prevButton = document.querySelector('[data-row-prev]');
    const nextButton = document.querySelector('[data-row-next]');

    const visibleRow = () => rows.find((row) => row.offsetParent !== null) || null;

    const updateRowState = () => {
      rows.forEach((row) => {
        const progress = row.nextElementSibling;
        if (!progress || !progress.classList.contains('row-progress')) return;
        const max = row.scrollWidth - row.clientWidth;
        const ratio = max > 0 ? row.scrollLeft / max : 1;
        progress.firstElementChild.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
      });
      const row = visibleRow();
      if (prevButton) prevButton.disabled = !row || row.scrollLeft <= 4;
      if (nextButton) {
        nextButton.disabled = !row || row.scrollLeft >= row.scrollWidth - row.clientWidth - 4;
      }
    };

    rows.forEach((row) => {
      if (!row.nextElementSibling || !row.nextElementSibling.classList.contains('row-progress')) {
        const progress = document.createElement('div');
        progress.className = 'row-progress';
        progress.setAttribute('aria-hidden', 'true');
        progress.appendChild(document.createElement('i'));
        row.after(progress);
      }
      row.addEventListener('scroll', updateRowState, { passive: true });
    });

    const scrollRow = (direction) => {
      const row = visibleRow();
      if (!row) return;
      row.scrollBy({
        left: direction * row.clientWidth * 0.8,
        behavior: reducedMotion ? 'auto' : 'smooth'
      });
    };
    if (prevButton) prevButton.addEventListener('click', () => scrollRow(-1));
    if (nextButton) nextButton.addEventListener('click', () => scrollRow(1));

    const movePill = () => {
      const current = tabs.find((tab) => tab.classList.contains('is-on')) || tabs[0];
      pill.style.width = `${current.offsetWidth}px`;
      pill.style.height = `${current.offsetHeight}px`;
      pill.style.transform = `translate(${current.offsetLeft}px, ${current.offsetTop}px)`;
    };

    const select = (index, focusTab) => {
      tabs.forEach((tab, i) => {
        tab.classList.toggle('is-on', i === index);
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        if (panels[i]) panels[i].hidden = i !== index;
      });
      movePill();
      updateRowState();
      if (focusTab) tabs[index].focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index, false));
      tab.addEventListener('keydown', (event) => {
        let next = null;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        select(next, true);
      });
    });

    const initial = Math.max(0, tabs.findIndex((tab) => tab.classList.contains('is-on')));
    select(initial, false);
    window.addEventListener('resize', () => { movePill(); updateRowState(); });
    window.addEventListener('load', movePill);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
  };

  /* ---------- 起動（1つ失敗しても他を止めない） ---------- */
  const init = () => {
    // JS 駆動に切り替える印。CSS の :has フォールバック（JSなし用）を止め、
    // reveal の初期状態（html.motion-on .reveal）を有効にする。
    document.documentElement.classList.add('motion-on');
    [
      initBrandIndex,
      initSegmented,
      initReveal,
      initProgress,
      initTilt,
      initMagnetic,
      initCountUp,
      initProjectTabs
    ].forEach((feature) => {
      try {
        feature();
      } catch (error) {
        if (window.console && console.warn) console.warn('[motion]', error);
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
