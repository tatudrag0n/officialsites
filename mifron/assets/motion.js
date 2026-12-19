/* motion.js — Mifron Astra案の動き（2026-12-19 復元）
   配置で理解させ、操作で発見させ、動きで関係性を伝える。
   - 微視差: デスクトップ（hover + fine pointer）のみ。最大 8px / 5px + 1.025倍（CSS側）
   - 参加ドロワー: 右ドロワー（スマホは下シート、CSS側）。Esc / 背景 / 閉じる、フォーカス管理
   - 既存機能: タブ（滑るピル）/ 横スクロール（矢印・進捗・ドラッグ）/ reveal /
     カウントアップ / tilt / magnetic / スポットライト / スクロール進行バー
   prefers-reduced-motion では移動系を止め、内容は静止状態で完結する。 */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fineMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = () => reducedMQ.matches;
  const finePointer = () => fineMQ.matches && !reducedMQ.matches;

  /* ---------- スクロール進行バー ---------- */
  (() => {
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
    const request = () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  })();

  /* ---------- reveal + 数字カウントアップ ---------- */
  (() => {
    const revealEls = $$('.reveal');
    const countUp = (card) => {
      const b = $('b', card);
      if (!b || b.dataset.counted) return;
      const match = b.textContent.trim().match(/^(\d[\d,]*)(.*)$/s);
      if (!match) return; // 「Java / Bedrock」等、数字でないものはそのまま
      b.dataset.counted = '1';
      const target = parseInt(match[1].replace(/,/g, ''), 10);
      const suffix = match[2];
      const original = b.textContent;
      if (reduced() || target === 0) return;
      const duration = 900;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        b.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) window.requestAnimationFrame(tick);
        else b.textContent = original;
      };
      window.requestAnimationFrame(tick);
    };

    if (reduced() || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('in'));
      return;
    }
    document.documentElement.classList.add('motion-on');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        if (entry.target.classList.contains('summary-card')) countUp(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach((el) => io.observe(el));
  })();

  /* ---------- プロジェクトタブ（滑るピル + キーボード） ---------- */
  const tabState = { activate: null };
  (() => {
    const tabsRoot = $('.project-tabs');
    const tabs = $$('.project-tab[data-tab]', tabsRoot || document);
    if (!tabsRoot || !tabs.length) return;
    const pill = document.createElement('span');
    pill.className = 'tab-pill';
    pill.setAttribute('aria-hidden', 'true');
    tabsRoot.prepend(pill);

    const movePill = () => {
      const active = tabs.find((t) => t.classList.contains('is-on')) || tabs[0];
      pill.style.width = `${active.offsetWidth}px`;
      pill.style.height = `${active.offsetHeight}px`;
      pill.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
      tabsRoot.classList.add('has-pill');
    };

    const activate = (tab, focus = false) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls') || `panel-${t.dataset.tab}`);
        if (panel) panel.hidden = !on;
      });
      movePill();
      if (focus) tab.focus();
      document.dispatchEvent(new CustomEvent('mifron:tabchange'));
    };
    tabState.activate = activate;

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (event) => {
        let next = null;
        if (event.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (event.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (event.key === 'Home') next = tabs[0];
        else if (event.key === 'End') next = tabs[tabs.length - 1];
        if (next) { event.preventDefault(); activate(next, true); }
      });
    });

    // 初期状態をマークアップ（is-on / aria-selected）に合わせて確定する
    activate(tabs.find((t) => t.classList.contains('is-on')) || tabs[0]);
    window.addEventListener('resize', movePill);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
    if ('ResizeObserver' in window) new ResizeObserver(movePill).observe(tabsRoot);
  })();

  /* ---------- 横スクロール（矢印・進捗バー・ドラッグ） ---------- */
  (() => {
    const rows = $$('[data-row]');
    if (!rows.length) return;
    const prevBtn = $('[data-row-prev]');
    const nextBtn = $('[data-row-next]');

    rows.forEach((row) => {
      const progress = document.createElement('div');
      progress.className = 'row-progress';
      progress.setAttribute('aria-hidden', 'true');
      progress.innerHTML = '<i></i>';
      row.after(progress);
      row._progressFill = $('i', progress);

      // ドラッグで横スクロール（マウスのみ。タッチはネイティブスクロールに任せる）
      let drag = null;
      row.addEventListener('pointerdown', (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        drag = { x: event.clientX, left: row.scrollLeft, moved: false };
      });
      row.addEventListener('pointermove', (event) => {
        if (!drag) return;
        const dx = event.clientX - drag.x;
        if (Math.abs(dx) > 6) {
          drag.moved = true;
          row.classList.add('is-dragging');
          row.scrollLeft = drag.left - dx;
        }
      });
      const endDrag = () => {
        if (drag && drag.moved) {
          // ドラッグ直後のリンク誤クリックを1回だけ止める
          row.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); },
            { capture: true, once: true });
        }
        drag = null;
        row.classList.remove('is-dragging');
      };
      row.addEventListener('pointerup', endDrag);
      row.addEventListener('pointercancel', endDrag);
      row.addEventListener('pointerleave', endDrag);
    });

    const visibleRow = () => rows.find((row) => row.offsetParent !== null) || rows[0];
    const update = () => {
      rows.forEach((row) => {
        const max = row.scrollWidth - row.clientWidth;
        const ratio = max > 4 ? Math.min(1, Math.max(0, row.scrollLeft / max)) : 1;
        if (row._progressFill) row._progressFill.style.transform = `scaleX(${ratio})`;
      });
      const row = visibleRow();
      const max = row.scrollWidth - row.clientWidth;
      if (prevBtn) prevBtn.disabled = max <= 4 || row.scrollLeft <= 4;
      if (nextBtn) nextBtn.disabled = max <= 4 || row.scrollLeft >= max - 4;
    };
    const scrollByPage = (dir) => {
      const row = visibleRow();
      row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: reduced() ? 'auto' : 'smooth' });
    };
    if (prevBtn) prevBtn.addEventListener('click', () => scrollByPage(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => scrollByPage(1));
    rows.forEach((row) => row.addEventListener('scroll', update, { passive: true }));
    window.addEventListener('resize', update);
    document.addEventListener('mifron:tabchange', () => window.requestAnimationFrame(update));
    update();
  })();

  /* ---------- スポットライト + tilt（デスクトップのみ） ---------- */
  (() => {
    const spotEls = $$('.brand-card, .row-card, .summary-card');
    const tiltEls = $$('.brand-card, .row-card, .value-card, .quick-card');
    // card-in の fill が inline transform を上書きし続けないよう、終わったら外す
    $$('.project-panel .row-card').forEach((card) => {
      card.addEventListener('animationend', () => { card.style.animation = 'none'; }, { once: true });
    });
    if (!finePointer()) return;

    spotEls.forEach((el) => {
      el.addEventListener('pointermove', (event) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        el.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });

    tiltEls.forEach((el) => {
      el.addEventListener('pointermove', (event) => {
        if (!finePointer()) return;
        const rect = el.getBoundingClientRect();
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        el.style.transform =
          `perspective(900px) translateY(-4px) rotateX(${(-ny * 3.5).toFixed(2)}deg) rotateY(${(nx * 3.5).toFixed(2)}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  })();

  /* ---------- magnetic ボタン（デスクトップのみ） ---------- */
  (() => {
    if (!finePointer()) return;
    $$('.btn, .copy-button').forEach((el) => {
      el.addEventListener('pointermove', (event) => {
        if (!finePointer()) return;
        const rect = el.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const tx = Math.max(-6, Math.min(6, dx * 0.18));
        const ty = Math.max(-4, Math.min(4, dy * 0.25));
        el.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  })();

  /* ---------- ヒーロー微視差（デスクトップのみ・最大8px/5px） ---------- */
  (() => {
    const hero = $('.hero');
    const media = $('.hero-media', hero || document);
    if (!hero || !media) return;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const loop = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      media.style.setProperty('--par-x', `${currentX.toFixed(2)}px`);
      media.style.setProperty('--par-y', `${currentY.toFixed(2)}px`);
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        currentX = targetX;
        currentY = targetY;
        media.style.setProperty('--par-x', `${currentX.toFixed(2)}px`);
        media.style.setProperty('--par-y', `${currentY.toFixed(2)}px`);
        rafId = null;
      }
    };
    const kick = () => { if (rafId === null) rafId = window.requestAnimationFrame(loop); };
    const reset = () => { targetX = 0; targetY = 0; kick(); };

    hero.addEventListener('pointermove', (event) => {
      if (!finePointer() || event.pointerType !== 'mouse') return;
      const rect = media.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
      targetX = nx * 8;
      targetY = ny * 5;
      kick();
    });
    hero.addEventListener('pointerleave', reset);
    const onMediaChange = () => { if (!finePointer()) reset(); };
    if (reducedMQ.addEventListener) reducedMQ.addEventListener('change', onMediaChange);
    if (fineMQ.addEventListener) fineMQ.addEventListener('change', onMediaChange);
  })();

  /* ---------- 参加ドロワー ---------- */
  (() => {
    const backdrop = $('[data-join-backdrop]');
    const drawer = $('#join-drawer');
    const openers = $$('.join-open');
    if (!backdrop || !drawer || !openers.length) return;
    const closeBtn = $('[data-join-close]', drawer);
    const copyBtn = $('[data-join-copy]', drawer);
    const copyStatus = $('[data-join-copy-status]', drawer);
    const addressEl = $('#join-address', drawer);

    // アドレスは config.js を正とし、無ければマークアップの値をそのまま使う
    const configured = window.SITE_LINKS && window.SITE_LINKS.mifronJavaAddress;
    if (addressEl && typeof configured === 'string' && configured) {
      addressEl.textContent = configured;
    }
    const address = () => (addressEl ? addressEl.textContent.trim() : 'play.mct-official.com');

    let isOpen = false;
    let lastFocused = null;
    let closeTimer = null;
    let copyTimer = null;

    const focusables = () => $$('button, a[href]', drawer)
      .filter((el) => !el.disabled && el.offsetParent !== null);

    const open = (opener) => {
      if (isOpen) return;
      isOpen = true;
      lastFocused = opener || document.activeElement;
      if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
      backdrop.hidden = false;
      void backdrop.offsetWidth; // 遷移の開始状態を確定させる
      if (copyStatus) { copyStatus.hidden = true; copyStatus.textContent = ''; }
      backdrop.classList.add('is-open');
      document.body.classList.add('join-lock');
      openers.forEach((btn) => btn.setAttribute('aria-expanded', 'true'));
      if (closeBtn) closeBtn.focus();
    };

    const close = () => {
      if (!isOpen) return;
      isOpen = false;
      backdrop.classList.remove('is-open');
      document.body.classList.remove('join-lock');
      openers.forEach((btn) => btn.setAttribute('aria-expanded', 'false'));
      const finish = () => { backdrop.hidden = true; closeTimer = null; };
      if (reduced()) finish();
      else closeTimer = window.setTimeout(finish, 220);
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    };

    openers.forEach((btn) => btn.addEventListener('click', () => open(btn)));
    if (closeBtn) closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) close();
    });
    document.addEventListener('keydown', (event) => {
      if (!isOpen) return;
      if (event.key === 'Escape') { event.preventDefault(); close(); return; }
      if (event.key !== 'Tab') return;
      // フォーカストラップ: ドロワー内を循環させる
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      } else if (!drawer.contains(document.activeElement)) {
        event.preventDefault(); first.focus();
      }
    });

    if (copyBtn) {
      const originalLabel = copyBtn.textContent;
      const showResult = (label, done) => {
        copyBtn.textContent = label;
        copyBtn.classList.toggle('is-done', done);
        if (copyTimer) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyBtn.textContent = originalLabel;
          copyBtn.classList.remove('is-done');
          copyTimer = null;
        }, 1500);
      };
      const fallbackCopy = (text) => {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (_error) { ok = false; }
        textarea.remove();
        return ok;
      };
      copyBtn.addEventListener('click', async () => {
        const text = address();
        let ok = false;
        if (navigator.clipboard && window.isSecureContext) {
          try { await navigator.clipboard.writeText(text); ok = true; } catch (_error) { ok = false; }
        }
        if (!ok) ok = fallbackCopy(text);
        if (ok) {
          if (copyStatus) { copyStatus.hidden = true; copyStatus.textContent = ''; }
          showResult('✓コピーしました', true);
        } else {
          // 最後の手段: アドレスを選択状態にして手動コピーを促す
          if (addressEl) {
            const range = document.createRange();
            range.selectNodeContents(addressEl);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
          }
          if (copyStatus) {
            copyStatus.textContent = 'コピーできませんでした。アドレスを長押し／選択してコピーしてください。';
            copyStatus.hidden = false;
          }
          showResult('手動でコピーしてください', false);
        }
      });
    }
  })();

  /* ---------- メニュー開放時のスクロールロック（スマホ欠陥4） ----------
     メニュー開閉自体は site.js 側。ここでは .open / aria-expanded を
     監視し、開放中だけ body.menu-lock を付ける（CSS側でスマホ幅のみ有効）。 */
  (() => {
    const panel = $('#nav-panel');
    const button = $('.menu');
    if (!panel && !button) return;
    const sync = () => {
      const open = (panel && panel.classList.contains('open')) ||
        (button && button.getAttribute('aria-expanded') === 'true');
      document.body.classList.toggle('menu-lock', Boolean(open));
    };
    if ('MutationObserver' in window) {
      const observer = new MutationObserver(sync);
      if (panel) observer.observe(panel, { attributes: true, attributeFilter: ['class'] });
      if (button) observer.observe(button, { attributes: true, attributeFilter: ['aria-expanded'] });
    }
    if (button) button.addEventListener('click', () => window.requestAnimationFrame(sync));
    sync();
  })();

  /* ---------- ボクセルジオラマ（ヒーロー） ----------
     実ワールドの素材ではなく、展示台の上に置いた抽象ジオラマとして描く:
     前景（低く濃い）/ 中景（主役の塔と橋・木）/ 後景（淡いシルエット）の
     3層 + 浮遊する小片 + 破線リング + 四隅の枠。面は光源方向で明度を付ける。
     自動回転はしない。ドラッグで回し、離したら短い慣性
     （時定数55ms ≒ 120–200msで収束）で止まる。静止中は描画しない。
     reduced-motion では慣性なしでその場に止まる。DPR上限2。 */
  (() => {
    const canvas = document.querySelector('.hero-voxel');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const ROT_X_MIN = -1.05;
    const ROT_X_MAX = 0.35;
    let rotY = 0.62;
    let rotX = -0.38;
    let velY = 0; // rad/ms
    let velX = 0;
    let dragging = false;
    let visible = true;
    let raf = 0;
    let lastT = 0;
    let lastX = 0;
    let lastY = 0;
    let lastMoveT = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(2, Math.round(r.width * dpr));
      canvas.height = Math.max(2, Math.round(r.height * dpr));
    };

    /* 素材: top / side / bottom の色バリエーション。upper がある素材は
       側面上部だけその色になる（草ブロックの縁）。 */
    const GRASS_TOP = [[86, 172, 62], [76, 158, 54], [96, 186, 70], [70, 148, 50]];
    const DIRT = [[134, 96, 67], [121, 85, 58], [146, 106, 74], [112, 78, 52]];
    const MAT = {
      grass: { top: GRASS_TOP, upper: GRASS_TOP, side: DIRT, bottom: DIRT },
      dirt: { top: DIRT, side: DIRT, bottom: DIRT },
      stone: { top: [[168, 172, 180], [156, 161, 170]], side: [[148, 153, 162], [138, 143, 152], [158, 162, 170]], bottom: [[120, 125, 134]] },
      stoneDark: { top: [[128, 133, 144]], side: [[112, 117, 128], [102, 107, 118]], bottom: [[88, 92, 102]] },
      wood: { top: [[150, 116, 78]], side: [[122, 90, 58], [110, 80, 50]], bottom: [[96, 70, 44]] },
      leaf: { top: [[62, 140, 66], [54, 128, 58]], side: [[50, 120, 56], [44, 108, 50]], bottom: [[38, 94, 44]] },
      indigo: { top: [[110, 96, 255]], side: [[86, 70, 255], [76, 60, 232]], bottom: [[62, 50, 200]] },
      dark: { top: [[44, 46, 54]], side: [[36, 38, 46]], bottom: [[28, 30, 38]] },
      plinth: { top: [[244, 245, 247]], side: [[214, 216, 222]], bottom: [[190, 193, 200]] },
      plinthEdge: { top: [[86, 70, 255]], side: [[64, 54, 196]], bottom: [[52, 44, 168]] },
      paleGrass: { top: [[168, 205, 158]], upper: [[168, 205, 158]], side: [[196, 178, 158]], bottom: [[178, 160, 140]] },
      paleStone: { top: [[206, 209, 218]], side: [[194, 198, 208]], bottom: [[176, 180, 190]] }
    };

    /* ジオラマ構成。y は下向き正、地面（展示台上面）は y=1.55、
       ボクセル中心は 1.05 / 0.05 / -0.95 / -1.95。layer: 0前景 1中景 2後景 */
    const boxes = [];
    const addBox = (x, y, z, sx, sy, sz, mat, layer, only) => {
      boxes.push({ x, y, z, sx, sy, sz, mat, layer, only });
    };
    const addVoxel = (x, y, z, mat, layer, s = 0.96) => addBox(x, y, z, s, s, s, mat, layer);
    const column = (x, z, height, mat, capMat, layer) => {
      for (let i = 0; i < height; i++) {
        addVoxel(x, 1.05 - i, z, capMat && i === height - 1 ? capMat : mat, layer);
      }
    };

    // 展示台（抽象展示であることを形で示す）。上面はタイル分割して
    // 構造物との前後関係（描画順）が場所ごとに正しくなるようにする
    for (let ix = 0; ix < 8; ix++) {
      for (let iz = 0; iz < 5; iz++) {
        addBox(-3.2375 + ix * 0.925, 1.61, -1.92 + iz * 0.96, 0.925, 0.02, 0.96, 'plinth', 1, 'top');
        addBox(-3.45625 + ix * 0.9875, 1.96, -2.08 + iz * 1.04, 0.9875, 0.02, 1.04, 'plinthEdge', 1, 'top');
      }
    }
    addBox(0, 1.78, 2.39, 7.4, 0.36, 0.02, 'plinth', 1, 'side');
    addBox(0, 1.78, -2.39, 7.4, 0.36, 0.02, 'plinth', 1, 'side');
    addBox(-3.69, 1.78, 0, 0.02, 0.36, 4.8, 'plinth', 1, 'side');
    addBox(3.69, 1.78, 0, 0.02, 0.36, 4.8, 'plinth', 1, 'side');
    addBox(0, 2.04, 2.59, 7.9, 0.18, 0.02, 'plinthEdge', 1, 'side');
    addBox(0, 2.04, -2.59, 7.9, 0.18, 0.02, 'plinthEdge', 1, 'side');
    addBox(-3.94, 2.04, 0, 0.02, 0.18, 5.2, 'plinthEdge', 1, 'side');
    addBox(3.94, 2.04, 0, 0.02, 0.18, 5.2, 'plinthEdge', 1, 'side');
    // 後景: 淡いシルエットの丘と塔
    column(-3.0, -1.7, 2, 'paleStone', 'paleGrass', 2);
    column(-2.0, -1.85, 3, 'paleStone', 'paleGrass', 2);
    column(2.1, -1.85, 2, 'paleStone', 'paleGrass', 2);
    column(3.05, -1.7, 3, 'paleStone', 'paleGrass', 2);
    [-1.0, 0, 1.0].forEach((x) => addVoxel(x, 1.05, -1.9, 'paleGrass', 2));
    // 中景・主役: 高さの違う2塔 + 橋 + 中央の塔（シルエットで読める形）
    column(-1.7, -0.4, 4, 'stone', 'grass', 1);
    column(1.2, -0.5, 3, 'stone', 'grass', 1);
    column(-0.25, -1.05, 3, 'stoneDark', 'grass', 1);
    addVoxel(-0.7, -0.95, -0.45, 'stone', 1);
    addVoxel(0.25, -0.95, -0.45, 'stone', 1);
    // 中景・テラスと木
    [-2.7, -1.7, -0.7, 0.3, 1.3].forEach((x) => addVoxel(x, 1.05, 0.55, 'grass', 1));
    column(2.35, 0.35, 2, 'wood', null, 1);
    [[2.35, -0.95, 0.35], [1.85, -0.95, 0.35], [2.85, -0.95, 0.35],
     [2.35, -0.95, -0.15], [2.35, -0.95, 0.85], [2.35, -1.95, 0.35]
    ].forEach(([x, y, z]) => addVoxel(x, y, z, 'leaf', 1));
    // ブランド色の差し色と扉（面に貼る薄い板）
    addBox(-1.7, -0.95, 0.13, 0.34, 0.62, 0.08, 'indigo', 1);
    addBox(1.2, 0.05, 0.03, 0.34, 0.62, 0.08, 'indigo', 1);
    addBox(-0.25, -0.95, -0.52, 0.3, 0.5, 0.08, 'indigo', 1);
    addBox(-0.25, 1.12, -0.52, 0.42, 0.72, 0.08, 'dark', 1);
    // 前景: 両隅の低い草ブロックで奥行きの手前を作る（主役を隠さない高さ）
    addVoxel(-2.85, 1.05, 1.55, 'grass', 0);
    addVoxel(-2.85, 0.36, 1.55, 'indigo', 0, 0.42);
    addVoxel(-1.85, 1.3, 1.7, 'grass', 0, 0.5);
    addVoxel(2.9, 1.05, 1.5, 'grass', 0);
    addVoxel(2.9, 0.36, 1.5, 'leaf', 0, 0.42);
    // 浮遊する小片（実景ではなく展示模型である合図）
    addVoxel(-3.1, -2.35, -0.6, 'indigo', 2, 0.36);
    addVoxel(3.05, -2.6, 0.2, 'grass', 1, 0.4);
    addVoxel(0.9, -3.05, -1.3, 'indigo', 2, 0.3);
    addVoxel(-0.9, -2.8, 0.9, 'leaf', 0, 0.28);

    const FACES = [
      { n: [0, -1, 0], kind: 'top', c: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
      { n: [0, 1, 0], kind: 'bottom', c: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] },
      { n: [0, 0, 1], kind: 'side', c: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
      { n: [0, 0, -1], kind: 'side', c: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]] },
      { n: [1, 0, 0], kind: 'side', c: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]] },
      { n: [-1, 0, 0], kind: 'side', c: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] }
    ];
    const LIGHT = [-0.42, -0.78, 0.46]; // 左上前からの光（ほぼ単位ベクトル）

    const rotate = (p) => {
      const cy = Math.cos(rotY);
      const sy = Math.sin(rotY);
      const cx = Math.cos(rotX);
      const sx = Math.sin(rotX);
      const x = p[0] * cy + p[2] * sy;
      let z = -p[0] * sy + p[2] * cy;
      const y = p[1] * cx - z * sx;
      z = p[1] * sx + z * cx;
      return [x, y, z];
    };

    const faceColor = (box, face, faceIndex) => {
      const mat = MAT[box.mat];
      const variants = mat[face.kind] || mat.side;
      const seed = Math.abs(Math.round(box.x * 7 + box.y * 13 + box.z * 17 + faceIndex * 3));
      let rgb = variants[seed % variants.length];
      const n = rotate(face.n);
      const dot = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
      let shade = 0.55 + 0.45 * Math.max(0, dot);
      if (face.kind === 'bottom') shade *= 0.55;
      if (box.layer === 2) rgb = rgb.map((c) => Math.round(c + (240 - c) * 0.32)); // 後景は淡く
      if (box.layer === 0) shade *= 0.97; // 前景はわずかに濃く
      return 'rgb(' + rgb.map((c) => Math.min(255, Math.round(c * shade))).join(',') + ')';
    };

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      // 展示の破線リングと四隅の枠（図面のような合図）
      ctx.save();
      ctx.strokeStyle = 'rgba(124,58,237,.30)';
      ctx.lineWidth = Math.max(1, w / 360);
      ctx.setLineDash([w * 0.014, w * 0.01]);
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w * 0.44, h * 0.34, rotY * 0.12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(22,24,29,.38)';
      const ix = w * 0.025;
      const iy = h * 0.04;
      const lx = w * 0.055;
      const ly = h * 0.09;
      ctx.beginPath();
      [[ix, iy, 1, 1], [w - ix, iy, -1, 1], [ix, h - iy, 1, -1], [w - ix, h - iy, -1, -1]
      ].forEach(([x, y, dx, dy]) => {
        ctx.moveTo(x + dx * lx, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * ly);
      });
      ctx.stroke();
      ctx.restore();

      const scaleBase = Math.min(w / 8.9, h / 6.2);
      const project = (p) => {
        const r = rotate(p);
        const s = scaleBase * (10 / (10 - r[2]));
        return [w / 2 + r[0] * s, h / 2 + (r[1] + 0.5) * s, r[2]];
      };
      const polys = [];
      boxes.forEach((box) => {
        FACES.forEach((face, faceIndex) => {
          if (box.only && face.kind !== box.only) return;
          if (rotate(face.n)[2] <= 0.02) return; // 裏面は描かない
          const pts = face.c.map(([cx, cy, cz]) => project([
            box.x + (cx * box.sx) / 2,
            box.y + (cy * box.sy) / 2,
            box.z + (cz * box.sz) / 2
          ]));
          const z = pts.reduce((sum, p) => sum + p[2], 0) / 4;
          const mat = MAT[box.mat];
          if (face.kind === 'side' && mat.upper && box.sy <= 1.01) {
            // 草の縁: 側面上部30%だけ緑、下は土
            const t = 0.3;
            const midL = [pts[0][0] + (pts[3][0] - pts[0][0]) * t,
                          pts[0][1] + (pts[3][1] - pts[0][1]) * t];
            const midR = [pts[1][0] + (pts[2][0] - pts[1][0]) * t,
                          pts[1][1] + (pts[2][1] - pts[1][1]) * t];
            const upperColor = faceColor(box, { n: face.n, kind: 'upper' }, faceIndex);
            polys.push({ pts: [pts[0], pts[1], midR, midL], z, color: upperColor });
            polys.push({ pts: [midL, midR, pts[2], pts[3]], z, color: faceColor(box, face, faceIndex) });
          } else {
            polys.push({ pts, z, color: faceColor(box, face, faceIndex) });
          }
        });
      });
      polys.sort((a, b) => a.z - b.z).forEach(({ pts, color }) => {
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(20,24,18,.16)';
        ctx.lineWidth = Math.max(1, w / 420);
        ctx.stroke();
      });
    };

    const stopInertia = () => {
      velY = 0;
      velX = 0;
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    };
    const tick = (t) => {
      raf = 0;
      if (!visible || dragging) return;
      const dt = Math.min(50, Math.max(1, t - (lastT || t)));
      lastT = t;
      rotY += velY * dt;
      rotX += velX * dt;
      if (rotX < ROT_X_MIN) { rotX = ROT_X_MIN; velX = 0; }
      if (rotX > ROT_X_MAX) { rotX = ROT_X_MAX; velX = 0; }
      const decay = Math.exp(-dt / 55); // 時定数55ms: 120–200msで収束
      velY *= decay;
      velX *= decay;
      draw();
      if (Math.abs(velY) > 0.00012 || Math.abs(velX) > 0.00012) {
        raf = window.requestAnimationFrame(tick);
      } else {
        velY = 0;
        velX = 0; // 静止中は描画を止める
      }
    };
    const kickInertia = () => {
      if (reduced() || !visible) { stopInertia(); draw(); return; }
      if (!raf) { lastT = 0; raf = window.requestAnimationFrame(tick); }
    };

    canvas.addEventListener('pointerdown', (event) => {
      dragging = true;
      stopInertia();
      lastX = event.clientX;
      lastY = event.clientY;
      lastMoveT = performance.now();
      try { canvas.setPointerCapture(event.pointerId); } catch (_error) { /* 捕捉できなくてもドラッグは続く */ }
    });
    canvas.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const now = performance.now();
      const dt = Math.max(8, now - lastMoveT);
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      const dRotY = dx * 0.012;
      const dRotX = dy * 0.008;
      rotY += dRotY;
      rotX = Math.max(ROT_X_MIN, Math.min(ROT_X_MAX, rotX + dRotX));
      // 直近の速度を平滑化して慣性に渡す（上限つき）
      velY = Math.max(-0.004, Math.min(0.004, velY * 0.55 + (dRotY / dt) * 0.45));
      velX = Math.max(-0.002, Math.min(0.002, velX * 0.55 + (dRotX / dt) * 0.45));
      lastX = event.clientX;
      lastY = event.clientY;
      lastMoveT = now;
      draw();
    });
    canvas.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      // 止めてから離した場合は慣性を付けない
      if (performance.now() - lastMoveT > 90) { stopInertia(); draw(); return; }
      kickInertia();
    });
    canvas.addEventListener('pointercancel', () => {
      // 縦スクロール等にジェスチャを譲った場合は慣性なしで止める
      dragging = false;
      stopInertia();
      draw();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) { resize(); draw(); }
        else stopInertia();
      }).observe(canvas);
    }
    if (reducedMQ.addEventListener) {
      reducedMQ.addEventListener('change', () => { stopInertia(); draw(); });
    }
    window.addEventListener('resize', () => { resize(); draw(); });
    resize();
    draw(); // 静止画を1枚だけ描いて止まる
  })();
})();
