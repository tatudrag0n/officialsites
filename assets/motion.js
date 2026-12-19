/* ============================================================
   motion.js — 「動き」の駆動側（motion.css が期待する状態クラスを入れる）
   - ブランドインデックス（Astra第2次「選ぶ」）: 選択状態は
     .brand-preview[data-active] を正とし、行の is-active・パネル・
     プリズム正面が常に一致する。hover は60msの意図判定、focus は即時、
     プリズムのドラッグは最寄り面へスナップして行/パネルにも反映し、
     スマホの左右ボタンでも面を切り替える。自動ローテーションなし。
     行クリックには一切介入しない（スマホは1タップで遷移する）。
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

    // hover の意図判定: 通過しただけでは切り替えず、60ms留まったら切り替える
    let hoverTimer = 0;
    let hoverBrand = null;
    const cancelHover = () => {
      if (hoverTimer) window.clearTimeout(hoverTimer);
      hoverTimer = 0;
      hoverBrand = null;
    };

    rows.forEach((row) => {
      // hover（マウス / ペンのみ。タッチはプレビュー切替を挟まず1タップで遷移）
      row.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'touch') return;
        cancelHover();
        hoverBrand = row.dataset.brand;
        hoverTimer = window.setTimeout(() => {
          hoverTimer = 0;
          hoverBrand = null;
          activate(row.dataset.brand);
        }, 60);
      });
      row.addEventListener('pointerleave', () => {
        if (hoverBrand === row.dataset.brand) cancelHover();
      });
      // キーボードフォーカスは意図が明確なので即時切り替える
      row.addEventListener('focus', () => {
        cancelHover();
        activate(row.dataset.brand);
      });
      // click には触らない: リンク本来の遷移を妨げない
    });

    // プリズムのドラッグ確定（最寄り面）を受けて行/パネル/data-active を揃える
    preview.addEventListener('brand-select', (event) => {
      cancelHover();
      activate(event.detail && event.detail.brand);
    });

    // スマホの左右ボタン: 行の並び順で前後の面へ（端では循環）
    const order = rows.map((row) => row.dataset.brand);
    preview.querySelectorAll('.brand-step[data-step]').forEach((button) => {
      button.addEventListener('click', () => {
        cancelHover();
        const step = Number(button.dataset.step) || 0;
        const current = Math.max(0, order.indexOf(active));
        activate(order[(current + step + order.length) % order.length]);
      });
    });

    // マークアップの初期状態（data-active / is-active）に合わせて正規化する
    const initial = preview.dataset.active;
    activate(panelBrands.has(initial) ? initial : rows[0].dataset.brand);
  };


  /* ---------- 3Dブランドプリズム（本体トップ） ----------
     ライブラリなしの自前3D投影。三角柱の3面＝3ブランド。
     preview[data-active] の面が正面を向くよう最短方向へ440msで回転し、
     ドラッグ終了時は最寄り面へスナップして brand-select で選択状態へ
     反映する（正面・行・パネル・data-active の食い違いを残さない）。
     rAF は回転アニメーション中だけ回し、静止中は描画を止める。
     省モーション時は結果を即時表示する。 */
  const initBrandPrism = () => {
    const canvas = document.querySelector('.brand-prism');
    const preview = document.querySelector('.brand-preview');
    if (!canvas || !preview || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const faces = [
      { brand: 'mifron', label: 'Mifron', fill: '#7a5cc9', edge: '#3f2a7a', ink: '#ffffff' },
      { brand: 'crewmate', label: 'CREWMATE', fill: '#2e7d6b', edge: '#123f35', ink: '#ffffff' },
      { brand: 'texroot', label: 'TEXROOT', fill: '#c07a2e', edge: '#6e3f0e', ink: '#ffffff' }
    ];
    const REST_X = -0.24;
    const targetFor = (brand) => {
      const i = Math.max(0, faces.findIndex((f) => f.brand === brand));
      // 落ち着いたら正面へ吸着させる（隣の面の縁がわずかに見える微傾きだけ残し、
      // 台形の歪みで文字が読めなくなる角度では止めない）。奥行きは回転中に見せる。
      return (60 + i * 120) * Math.PI / 180 + 0.14;
    };
    // 角度差を [-π, π] に畳む（常に最短方向へ回すため）
    const wrapAngle = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
    // 現在角度から最短で到達できる、その面の正面角度
    const nearestTargetFor = (brand) => rotY + wrapAngle(targetFor(brand) - rotY);
    // いま正面に一番近い面（ドラッグのスナップ先）
    const nearestBrand = () => faces.reduce((best, face) => (
      Math.abs(wrapAngle(targetFor(face.brand) - rotY)) <
        Math.abs(wrapAngle(targetFor(best.brand) - rotY)) ? face : best
    ), faces[0]).brand;
    let rotY = targetFor(preview.dataset.active);
    let rotX = REST_X;
    let dragging = false;
    let dragPointerId = null;
    let startX = 0, lastX = 0, lastY = 0, raf = 0, visible = true;
    let anim = null;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1); // DPR上限2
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
      const s = Math.min(w * 0.42, h * 0.44) * (3.4 / (3.4 - z));
      return [w / 2 + x * s, h / 2 + y * s, z, s];
    };
    const draw = () => {
      const w = canvas.width, h = canvas.height;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const R = 1, H = 1.02;
      const verts = [90, 210, 330].map((deg) => {
        const a = deg * Math.PI / 180;
        return [Math.cos(a) * R, Math.sin(a) * R];
      });
      const quads = faces.map((face, i) => {
        const a = verts[i], b = verts[(i + 1) % 3];
        const pts3 = [[a[0], -H, a[1]], [b[0], -H, b[1]], [b[0], H, b[1]], [a[0], H, a[1]]];
        const pts = pts3.map((p) => project(p, w, h));
        const z = pts.reduce((sum, p) => sum + p[2], 0) / 4;
        return { face, pts, z };
      }).sort((p, q) => p.z - q.z);
      // 上面（三角形の蓋）
      const cap = verts.map((v) => project([v[0], -H, v[1]], w, h));
      ctx.beginPath();
      cap.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.closePath();
      ctx.fillStyle = 'rgba(237,233,255,.95)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(22,24,29,.35)';
      ctx.lineWidth = Math.max(1, w / 330);
      ctx.stroke();
      quads.forEach(({ face, pts, z }) => {
        const front = Math.max(0, Math.min(1, (z + 0.55) / 1.1));
        ctx.beginPath();
        pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.closePath();
        ctx.globalAlpha = 0.30 + front * 0.58;
        const ys = pts.map((p) => p[1]);
        const shade = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
        shade.addColorStop(0, face.fill);
        shade.addColorStop(1, face.edge);
        ctx.fillStyle = shade;
        ctx.fill();
        // 面内の光のファセットで、正面でも平面に見えないようにする
        ctx.save();
        ctx.clip();
        const xs = pts.map((p) => p[0]);
        const facet = ctx.createLinearGradient(Math.min(...xs), 0, Math.max(...xs), 0);
        facet.addColorStop(0, 'rgba(255,255,255,.36)');
        facet.addColorStop(.38, 'rgba(255,255,255,0)');
        facet.addColorStop(.62, 'rgba(0,0,0,.10)');
        facet.addColorStop(1, 'rgba(0,0,0,.36)');
        ctx.fillStyle = facet;
        ctx.fillRect(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
        ctx.restore();
        ctx.strokeStyle = face.edge;
        ctx.lineWidth = Math.max(1.2, w / 240) * (0.6 + front * 0.7);
        ctx.stroke();
        if (front > 0.55) {
          const cxp = pts.reduce((s, p) => s + p[0], 0) / 4;
          const cyp = pts.reduce((s, p) => s + p[1], 0) / 4;
          const scale = pts[0][3];
          ctx.save();
          ctx.translate(cxp, cyp);
          // 面の傾きに合わせて文字も横に詰める（正面では等倍＝歪みなし）
          ctx.scale(0.72 + front * 0.28, 1);
          ctx.translate(-cxp, -cyp);
          ctx.globalAlpha = front;
          ctx.textAlign = 'center';
          ctx.fillStyle = face.ink;
          const labelSize = face.label.length > 7 ? 0.22 : 0.30;
          ctx.font = '700 ' + Math.round(scale * labelSize) + 'px "Chakra Petch", sans-serif';
          ctx.fillText(face.label, cxp, cyp + scale * 0.10);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      });
    };
    // 回転は時間で駆動する。面の切替（120°）は440ms、スナップの戻りは
    // 角度に比例して短くする。終わったら rAF を止め、静止中は描かない。
    const stopAnim = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      anim = null;
    };
    const finishAnim = () => {
      if (!anim) return;
      rotY = anim.toY;
      rotX = REST_X;
      stopAnim();
      if (visible) draw();
    };
    const tick = (now) => {
      raf = 0;
      if (!anim) return;
      const t = Math.min(1, (now - anim.start) / anim.duration);
      const eased = 1 - Math.pow(1 - t, 3);
      rotY = anim.fromY + (anim.toY - anim.fromY) * eased;
      // 回転中は上から覗く角度を深くして蓋と隣面で奥行きを見せ、
      // 着地で静止角度へ戻して文字面を正面に近づける
      const dip = Math.sin(Math.PI * t) * Math.min(0.22, Math.abs(anim.toY - anim.fromY) * 0.12);
      rotX = anim.fromX + (REST_X - anim.fromX) * eased - dip;
      draw();
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        rotY = anim.toY;
        rotX = REST_X;
        anim = null;
        draw();
      }
    };
    const rotateTo = (brand) => {
      const toY = nearestTargetFor(brand);
      const diff = Math.abs(toY - rotY);
      stopAnim();
      // 省モーション・画面外・ほぼ正面では結果を即時表示して描画を止める
      if (reducedMotion || !visible || (diff < 0.0015 && Math.abs(rotX - REST_X) < 0.002)) {
        rotY = toY;
        rotX = REST_X;
        if (visible) draw();
        return;
      }
      anim = {
        fromY: rotY,
        toY,
        fromX: rotX,
        start: performance.now(),
        duration: Math.max(160, Math.min(440, 160 + (diff / (Math.PI * 2 / 3)) * 280))
      };
      raf = requestAnimationFrame(tick);
    };
    new MutationObserver(() => {
      // ドラッグ中の選択反映（最寄り面の追従）では回転を奪わない。
      // 確定時のスナップは endDrag が行う。
      if (!dragging) rotateTo(preview.dataset.active);
    }).observe(preview, { attributes: true, attributeFilter: ['data-active'] });
    canvas.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || dragging) return;
      stopAnim();
      dragging = true;
      dragPointerId = e.pointerId;
      startX = e.clientX; lastX = e.clientX; lastY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (error) { /* capture不可でもドラッグは続く */ }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== dragPointerId) return;
      // 横方向中心のドラッグ。縦は小さな傾きだけに留め、
      // 縦スクロールは touch-action: pan-y でブラウザに任せる
      rotY += (e.clientX - lastX) * 0.012;
      rotX = Math.max(-0.42, Math.min(0.08, rotX + (e.clientY - lastY) * 0.0025));
      lastX = e.clientX; lastY = e.clientY;
      draw();
      // 最寄り面が変わったら行/パネル/data-active も追従させる
      const nearest = nearestBrand();
      if (nearest !== preview.dataset.active) {
        preview.dispatchEvent(new CustomEvent('brand-select', { detail: { brand: nearest } }));
      }
    });
    const endDrag = (e, cancelled) => {
      if (!dragging || e.pointerId !== dragPointerId) return;
      dragging = false;
      dragPointerId = null;
      // 中断（縦スクロールへ移行等）と小さな動きではその時点の選択面へ戻し、
      // それ以外は最寄り面へスナップして選択状態へ反映する
      const brand = (cancelled || Math.abs(e.clientX - startX) < 8)
        ? preview.dataset.active
        : nearestBrand();
      if (brand !== preview.dataset.active) {
        preview.dispatchEvent(new CustomEvent('brand-select', { detail: { brand } }));
        // data-active の変化を MutationObserver が受けてスナップ回転する
      } else {
        rotateTo(brand);
      }
    };
    canvas.addEventListener('pointerup', (e) => endDrag(e, false));
    canvas.addEventListener('pointercancel', (e) => endDrag(e, true));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) {
          resize();
          draw();
        } else {
          // 画面外では回転を確定させて描画を止める（再表示時に正面で描く）
          finishAnim();
        }
      }).observe(canvas);
    }
    // 静止中は描き直さないため、フォント到着後に一度だけ描き直す
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!anim && !dragging) draw(); });
    window.addEventListener('resize', () => { resize(); draw(); });
    preview.classList.add('has-prism');
    resize();
    draw();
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
      initBrandPrism,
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
