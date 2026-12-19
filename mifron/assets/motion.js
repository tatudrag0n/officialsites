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
          showResult('手動でコピーしてください', false);
        }
      });
    }
  })();

  /* ---------- 3Dボクセルブロック（ヒーロー） ----------
     ライブラリなしの自前3D投影。草ブロックを4×4ボクセル面で描く。
     ゆっくり自動回転し、ドラッグで回せる。省モーション時は静止。 */
  (() => {
    const canvas = document.querySelector('.hero-voxel');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let rotY = 0.7, rotX = -0.42, velY = 0, dragging = false;
    let lastX = 0, lastY = 0, visible = true, raf = 0, lastT = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(2, Math.round(r.width * dpr));
      canvas.height = Math.max(2, Math.round(r.height * dpr));
    };
    const project = (p, w, h) => {
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      const x = p[0] * cy + p[2] * sy;
      let z = -p[0] * sy + p[2] * cy;
      const y = p[1] * cx - z * sx;
      z = p[1] * sx + z * cx;
      const s = Math.min(w, h) * 0.36 * (3.6 / (3.6 - z));
      return [w / 2 + x * s, h / 2 + y * s, z];
    };
    // 面定義: 法線と、面内2軸。色は草ブロック（上面=草、側面=土+草の縁）
    const FACES = [
      { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], kind: 'top', shade: 1 },
      { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1], kind: 'bottom', shade: 0.45 },
      { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], kind: 'side', shade: 0.82 },
      { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], kind: 'side', shade: 0.62 },
      { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], kind: 'side', shade: 0.72 },
      { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], kind: 'side', shade: 0.55 }
    ];
    const cellColor = (kind, i, j, shade) => {
      const seed = (i * 7 + j * 13 + i * j * 3) % 5;
      let rgb;
      if (kind === 'top') rgb = [[86, 172, 62], [76, 158, 54], [96, 186, 70], [70, 148, 50], [90, 178, 66]][seed];
      else if (kind === 'side' && j === 0) rgb = [[86, 172, 62], [76, 158, 54], [96, 186, 70], [70, 148, 50], [90, 178, 66]][seed];
      else rgb = [[134, 96, 67], [121, 85, 58], [146, 106, 74], [112, 78, 52], [128, 92, 64]][seed];
      return 'rgb(' + rgb.map((c) => Math.round(c * shade)).join(',') + ')';
    };
    const draw = () => {
      const w = canvas.width, h = canvas.height;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const N = 4, cells = [];
      FACES.forEach((face) => {
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const corner = (a, b) => [0, 1, 2].map((k) =>
            face.n[k] * 0.5 + face.u[k] * (a / N - 0.5) + face.v[k] * (b / N - 0.5));
          const pts = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)]
            .map((p) => project(p, w, h));
          cells.push({ pts, z: pts.reduce((s, p) => s + p[2], 0) / 4,
                       color: cellColor(face.kind, i, j, face.shade) });
        }
      });
      cells.sort((a, b) => a.z - b.z).forEach(({ pts, color }) => {
        ctx.beginPath();
        pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.18)';
        ctx.lineWidth = Math.max(1, w / 300);
        ctx.stroke();
      });
    };
    const tick = (t) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(50, t - (lastT || t));
      lastT = t;
      if (!dragging) {
        rotY += (0.00022 + velY) * dt;
        velY *= 0.94;
        draw();
        raf = requestAnimationFrame(tick);
      }
    };
    const kick = () => {
      if (!raf && visible && !reduced()) { lastT = 0; raf = requestAnimationFrame(tick); }
    };
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true; velY = 0; lastX = e.clientX; lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      rotY += dx * 0.014;
      velY = dx * 0.0006;
      rotX = Math.max(-1.1, Math.min(0.5, rotX + dy * 0.008));
      lastX = e.clientX; lastY = e.clientY;
      draw();
    });
    const endDrag = () => { dragging = false; kick(); };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) { resize(); draw(); kick(); }
      }).observe(canvas);
    }
    window.addEventListener('resize', () => { resize(); draw(); });
    resize();
    draw();
    kick();
  })();
})();
