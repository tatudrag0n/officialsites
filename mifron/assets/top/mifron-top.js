
(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var intro = document.getElementById("intro");
  function endIntro(){ intro.classList.add("done"); }
  if (reduced) { intro.remove(); }
  else {
    intro.addEventListener("pointerdown", endIntro);
    setTimeout(endIntro, 1400);
    setTimeout(function(){ intro.remove(); }, 2200);
  }

  /* hero carousel */
  (function(){
    var root = document.getElementById("heroCarousel");
    var view = document.getElementById("carView");
    var track = document.getElementById("carTrack");
    var slides = Array.prototype.slice.call(track.children);
    var dotsBox = document.getElementById("carDots");
    var count = document.getElementById("carCount");
    var bar = document.getElementById("carProgress");
    var DURATION = 4600;
    var idx = 0, elapsed = 0, lastT = null;
    var hover = false, focusIn = false, dragging = false, onScreen = true;

    var dots = slides.map(function(s, i){
      var d = document.createElement("button");
      d.type = "button"; d.className = "car-dot";
      d.setAttribute("aria-label", (i + 1) + "枚目を表示");
      d.innerHTML = "<i></i>";
      d.addEventListener("click", function(){ go(i); });
      dotsBox.appendChild(d);
      return d;
    });

    function render(){
      track.style.transform = "translateX(" + (-idx * 100) + "%)";
      slides.forEach(function(s, i){
        s.classList.toggle("active", i === idx);
        s.setAttribute("aria-hidden", i === idx ? "false" : "true");
        s.tabIndex = i === idx ? 0 : -1;
      });
      dots.forEach(function(d, i){ d.classList.toggle("on", i === idx); });
      count.textContent = ("0" + (idx + 1)).slice(-2) + " / " + ("0" + slides.length).slice(-2);
    }
    function go(i){
      idx = ((i % slides.length) + slides.length) % slides.length;
      elapsed = 0;
      bar.style.width = "0%";
      render();
    }
    document.getElementById("carPrev").addEventListener("click", function(){ go(idx - 1); });
    document.getElementById("carNext").addEventListener("click", function(){ go(idx + 1); });
    root.addEventListener("keydown", function(e){
      if (e.key === "ArrowLeft"){ e.preventDefault(); go(idx - 1); }
      if (e.key === "ArrowRight"){ e.preventDefault(); go(idx + 1); }
    });
    root.addEventListener("pointerenter", function(){ hover = true; });
    root.addEventListener("pointerleave", function(){ hover = false; });
    root.addEventListener("focusin", function(e){
      focusIn = !!(e.target.classList && e.target.classList.contains("car-slide"));
    });
    root.addEventListener("focusout", function(){ focusIn = false; });
    new IntersectionObserver(function(en){
      onScreen = en[0].isIntersecting;
    }, {threshold:.25}).observe(root);

    function playing(){
      return !reduced && !hover && !focusIn && !dragging && onScreen && !document.hidden;
    }
    function tick(t){
      if (lastT === null) lastT = t;
      var dt = t - lastT; lastT = t;
      if (playing()){
        elapsed += dt;
        if (elapsed >= DURATION){ go(idx + 1); }
        else bar.style.width = (elapsed / DURATION * 100) + "%";
      }
      requestAnimationFrame(tick);
    }
    render();
    if (!reduced) requestAnimationFrame(tick);
    else bar.style.display = "none";

    /* swipe / drag */
    var startX = 0, startY = 0, dx = 0, moved = false, suppressClick = false;
    view.addEventListener("pointerdown", function(e){
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true; moved = false; dx = 0;
      startX = e.clientX; startY = e.clientY;
      view.classList.add("dragging");
      try { view.setPointerCapture(e.pointerId); } catch(err){}
    });
    view.addEventListener("pointermove", function(e){
      if (!dragging) return;
      dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      if (!moved) return;
      var w = view.clientWidth || 1;
      var pct = -idx * 100 + (dx / w) * 100;
      /* rubber-band at the ends */
      if ((idx === 0 && dx > 0) || (idx === slides.length - 1 && dx < 0)) pct = -idx * 100 + (dx / w) * 34;
      track.style.transform = "translateX(" + pct + "%)";
    });
    function endDrag(){
      if (!dragging) return;
      dragging = false;
      view.classList.remove("dragging");
      if (moved){
        suppressClick = true;
        setTimeout(function(){ suppressClick = false; }, 80);
        if (dx <= -48) go(idx + 1);
        else if (dx >= 48) go(idx - 1);
        else render();
      }
      dx = 0;
    }
    view.addEventListener("pointerup", endDrag);
    view.addEventListener("pointercancel", endDrag);
    view.addEventListener("click", function(e){
      if (suppressClick){ e.preventDefault(); e.stopPropagation(); }
    }, true);
    view.addEventListener("dragstart", function(e){ e.preventDefault(); });
  })();

  /* main tabs: Mifron SMP / browser games / software */
  (function(){
    var wrap = document.getElementById("mainTabsWrap");
    var sentinel = document.getElementById("mainTabsSentinel");
    if (!wrap || !sentinel) return;
    var tablist = wrap.querySelector(".main-tabs");
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function(t){
      return document.getElementById(t.getAttribute("aria-controls"));
    });
    var keys = ["smp", "games", "software"];
    var hashMap = {"#smp":0, "#minecraft":0, "#games":1, "#software":2, "#apps":2};
    var cur = 0;

    function stickyTop(){
      return window.matchMedia("(max-width:760px)").matches ? 0 : 69;
    }
    function panelTopY(){
      return sentinel.getBoundingClientRect().top + (window.scrollY || 0) - stickyTop();
    }
    function scrollToPanel(instant){
      var y = Math.max(0, panelTopY());
      var far = Math.abs(y - (window.scrollY || 0)) > 900;
      window.scrollTo({top:y, behavior:(reduced || instant || far) ? "auto" : "smooth"});
    }
    function select(i, opts){
      opts = opts || {};
      var dir = i > cur ? 1 : (i < cur ? -1 : 0);
      cur = i;
      tablist.style.setProperty("--i", i);
      tabs.forEach(function(t, j){
        t.setAttribute("aria-selected", j === i ? "true" : "false");
        t.tabIndex = j === i ? 0 : -1;
      });
      panels.forEach(function(p, j){ p.hidden = j !== i; });
      if (!reduced && dir !== 0 && opts.animate !== false){
        var p = panels[i];
        p.style.setProperty("--dir", dir);
        p.classList.remove("enter");
        void p.offsetWidth;
        p.classList.add("enter");
      }
      if (opts.push){
        try { history.pushState(null, "", "#" + keys[i]); } catch(e){}
      }
      if (opts.focus) tabs[i].focus();
      if (opts.scroll) scrollToPanel(opts.instant);
    }
    tabs.forEach(function(t, i){
      t.addEventListener("click", function(){
        select(i, {push:true, scroll:true});
      });
    });
    tablist.addEventListener("keydown", function(e){
      var i = null;
      if (e.key === "ArrowRight") i = (cur + 1) % tabs.length;
      else if (e.key === "ArrowLeft") i = (cur - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") i = 0;
      else if (e.key === "End") i = tabs.length - 1;
      if (i !== null){
        e.preventDefault();
        select(i, {push:true, scroll:true, focus:true});
      }
    });
    document.querySelectorAll("[data-main-tab]").forEach(function(link){
      link.addEventListener("click", function(e){
        e.preventDefault();
        select(parseInt(link.getAttribute("data-main-tab"), 10), {push:true, scroll:true});
      });
    });
    window.addEventListener("hashchange", function(){
      var i = hashMap[window.location.hash];
      if (i !== undefined && i !== cur) select(i, {scroll:true});
    });

    /* shrink the bar once it sticks, so it covers less of a phone screen */
    var ticking = false;
    function updateStuck(){
      ticking = false;
      wrap.classList.toggle("stuck",
        sentinel.getBoundingClientRect().top <= stickyTop() + 1);
    }
    window.addEventListener("scroll", function(){
      if (!ticking){ ticking = true; requestAnimationFrame(updateStuck); }
    }, {passive:true});
    window.addEventListener("resize", updateStuck);
    updateStuck();

    var initial = hashMap[window.location.hash];
    if (initial !== undefined){
      select(initial, {scroll:true, instant:true, animate:false});
    }
  })();

  /* smp tabs */
  (function(){
    var tablist = document.querySelector(".smp-tabs");
    if (!tablist) return;
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function(t){
      return document.getElementById(t.getAttribute("aria-controls"));
    });
    var cur = 0;
    function select(i, focus){
      var dir = i > cur ? 1 : (i < cur ? -1 : 0);
      cur = i;
      tablist.style.setProperty("--i", i);
      tabs.forEach(function(t, j){
        t.setAttribute("aria-selected", j === i ? "true" : "false");
        t.tabIndex = j === i ? 0 : -1;
      });
      panels.forEach(function(p, j){ p.hidden = j !== i; });
      if (!reduced && dir !== 0){
        var p = panels[i];
        p.style.setProperty("--dir", dir);
        p.classList.remove("enter");
        void p.offsetWidth;
        p.classList.add("enter");
      }
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function(t, i){
      t.addEventListener("click", function(){ select(i, false); });
    });
    tablist.addEventListener("keydown", function(e){
      var i = null;
      if (e.key === "ArrowRight") i = (cur + 1) % tabs.length;
      else if (e.key === "ArrowLeft") i = (cur - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") i = 0;
      else if (e.key === "End") i = tabs.length - 1;
      if (i !== null){ e.preventDefault(); select(i, true); }
    });
  })();

  var games = [
    {name:"斬鞠", desc:"最大6人のオンライン対戦 レート戦あり", img:"assets/top/img-6a904f7b16.jpg", video:"assets/top/preview-4101d0e9fe.mp4", url:"https://kirimari.mct-official.com/", wide:true},
    {name:"Webパンチングマシーン", desc:"内カメラで拳を追跡して0から999で採点", img:"assets/top/img-53263599cb.jpg", url:"https://punch.mct-official.com/", wide:true},
    {name:"ONI PROTOCOL", desc:"鬼狩りアクション", img:"assets/top/img-6982afb4b7.jpg", url:"https://oni-protocol.mct-official.com/"},
    {name:"フライングディスク", desc:"1筆で描いて飛ばす", img:"assets/top/img-a53d71cd32.jpg", url:"https://discgame.mct-official.com/"},
    {name:"らくがきダッシュ", desc:"タイヤを手描きして走る", img:"assets/top/img-f4e43f5af3.jpg", url:"https://ohmycar.mct-official.com/"},
    {name:"Showater", desc:"シャワーの水圧でコップを満たす", img:"assets/top/img-6f9f4cf7d9.jpg", url:"https://showater.mct-official.com/", mid:true},
    {name:"bakudance", desc:"オンラインのホットポテト", img:"assets/top/img-862d811cba.jpg", url:"https://bakudance.mct-official.com/", wide:true}
  ];
  var grid = document.getElementById("gameGrid");
  games.forEach(function(g, i){
    var b = document.createElement("a");
    b.href = g.url; b.target = "_blank"; b.rel = "noopener";
    b.className = "game reveal" + (g.wide ? " wide featured" : "") + (g.mid ? " mid" : "");
    b.setAttribute("aria-label", g.name + "を遊ぶ");
    var shot = document.createElement("span"); shot.className = "shot";
    if (g.video){
      var v = document.createElement("video");
      v.src = g.video; v.poster = g.img;
      v.muted = true; v.loop = true; v.playsInline = true;
      v.preload = reduced ? "none" : "metadata";
      v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
      shot.appendChild(v);
      var badge = document.createElement("span");
      badge.className = "vid-badge"; badge.textContent = "動画プレビュー";
      shot.appendChild(badge);
    } else {
      var im = document.createElement("img");
      im.src = g.img; im.alt = g.name + "の画面"; im.loading = i < 2 ? "eager" : "lazy";
      shot.appendChild(im);
    }
    var play = document.createElement("span"); play.className = "play"; play.textContent = "遊ぶ →";
    shot.appendChild(play);
    var body = document.createElement("span"); body.className = "body";
    var no = document.createElement("span"); no.className = "no";
    no.textContent = "GAME " + ("0" + (i + 1)).slice(-2);
    var h = document.createElement("h3"); h.textContent = g.name;
    var p = document.createElement("p"); p.textContent = g.desc;
    body.appendChild(no); body.appendChild(h); body.appendChild(p);
    b.appendChild(shot); b.appendChild(body);
    b.addEventListener("pointerdown", function(ev){ burst(b, ev); });
    grid.appendChild(b);
  });

  /* video previews: play in view or on hover, still poster under reduced motion */
  (function(){
    if (reduced) return;
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    document.querySelectorAll(".game video").forEach(function(v){
      function play(){
        var p = v.play();
        if (p && p.catch) p.catch(function(){});
      }
      if (!saveData){
        new IntersectionObserver(function(en){
          if (en[0].isIntersecting) play(); else v.pause();
        }, {threshold:.35}).observe(v);
      }
      var card = v.closest(".game");
      if (card){
        card.addEventListener("pointerenter", play);
        card.addEventListener("focus", play);
      }
    });
  })();

  function burst(card, ev){
    if (reduced) return;
    var r = card.getBoundingClientRect();
    var x = ev.clientX - r.left, y = ev.clientY - r.top;
    for (var i = 0; i < 10; i++){
      var s = document.createElement("span");
      s.className = "burst";
      s.style.left = x + "px"; s.style.top = y + "px";
      if (i % 3 === 0) s.style.background = "#c084fc";
      card.appendChild(s);
      var ang = (Math.PI * 2 * i) / 10 + Math.random() * .5;
      var dist = 46 + Math.random() * 54;
      s.animate([
        {transform:"translate(-50%,-50%) rotate(0deg) scale(1)", opacity:1},
        {transform:"translate(" + (Math.cos(ang)*dist - 5) + "px," + (Math.sin(ang)*dist - 5) + "px) rotate(220deg) scale(.2)", opacity:0}
      ], {duration:560, easing:"cubic-bezier(.2,.8,.3,1)"}).onfinish = (function(el){
        return function(){ el.remove(); };
      })(s);
    }
  }

  document.querySelectorAll("[data-copy]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var text = btn.getAttribute("data-copy");
      function done(){
        btn.textContent = "コピーした";
        btn.classList.add("ok");
        setTimeout(function(){ btn.textContent = "コピー"; btn.classList.remove("ok"); }, 1800);
      }
      function fallback(){
        var ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch(e){}
        ta.remove();
      }
      if (navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(text).then(done, fallback);
      } else fallback();
    });
  });

  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, {threshold:.12});
  document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });

  var canvas = document.getElementById("bg");
  var ctx = canvas.getContext("2d");
  var W = 0, H = 0, DPR = 1;
  var hue = 272, hueTarget = 272;
  var px = 0, py = 0, tx = 0, ty = 0;
  var cubes = [];
  var FACES = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,3,7,4]];
  var NORMALS = [[0,0,-1],[0,0,1],[0,-1,0],[0,1,0],[1,0,0],[-1,0,0]];

  function makeCubes(){
    cubes = [];
    var n = W < 640 ? 30 : 48;
    for (var i = 0; i < n; i++){
      cubes.push({
        x:(Math.random()*2-1)*900, y:(Math.random()*2-1)*560,
        z:Math.random()*900, s:16+Math.random()*54,
        rx:Math.random()*Math.PI, ry:Math.random()*Math.PI,
        vx:(Math.random()-.5)*.006, vy:(Math.random()-.5)*.008,
        drift:6+Math.random()*16, ph:Math.random()*Math.PI*2,
        gold:Math.random()<.1, sat:62+Math.random()*30
      });
    }
  }
  function resize(){
    DPR = Math.min(window.devicePixelRatio || 1, 1.6);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR,0,0,DPR,0,0);
    makeCubes();
    if (reduced) draw(0);
  }
  function rot(p, ax, ay){
    var cy = Math.cos(ay), sy = Math.sin(ay);
    var x = p[0]*cy + p[2]*sy, z = -p[0]*sy + p[2]*cy, y = p[1];
    var cx = Math.cos(ax), sx = Math.sin(ax);
    var y2 = y*cx - z*sx, z2 = y*sx + z*cx;
    return [x, y2, z2];
  }
  function draw(t){
    ctx.clearRect(0,0,W,H);
    hue += (hueTarget - hue) * .012;
    /* cursor follow is deliberately faint and slow, barely noticeable */
    px += (tx - px) * .012; py += (ty - py) * .012;
    var scroll = window.scrollY || 0;
    var cx0 = W/2 + px*8, cy0 = H/2 + py*6;
    var sorted = cubes.slice().sort(function(a,b){ return b.z - a.z; });
    for (var i = 0; i < sorted.length; i++){
      var c = sorted[i];
      var bob = Math.sin(t*.0006 + c.ph) * c.drift;
      var z = c.z + 420;
      var f = 620 / z;
      var ox = cx0 + (c.x + px*c.z*.02) * f;
      var oy = cy0 + (c.y + bob - (scroll % 1400)*.06 + py*c.z*.014) * f;
      var s = c.s * f;
      if (ox < -140 || ox > W+140 || oy < -140 || oy > H+140) continue;
      var ax = c.rx + t*c.vx*.16, ay = c.ry + t*c.vy*.16;
      var v = [];
      for (var k = 0; k < 8; k++){
        var p = [(k&1?1:-1), (k&2?1:-1), (k&4?1:-1)];
        var r = rot(p, ax, ay);
        v.push([ox + r[0]*s, oy + r[1]*s, r[2]]);
      }
      var depthA = Math.max(.1, Math.min(.62, 1.05 - c.z/950));
      for (var fi = 0; fi < 6; fi++){
        var nrm = rot(NORMALS[fi], ax, ay);
        if (nrm[2] >= 0) continue;
        var light = .42 + Math.max(0, -nrm[2])*.5 + Math.max(0, -nrm[1])*.22;
        var face = FACES[fi];
        ctx.beginPath();
        ctx.moveTo(v[face[0]][0], v[face[0]][1]);
        for (var j = 1; j < 4; j++) ctx.lineTo(v[face[j]][0], v[face[j]][1]);
        ctx.closePath();
        if (c.gold){
          ctx.fillStyle = "hsla(42,92%," + (30+light*34) + "%," + (depthA*.85) + ")";
        } else {
          ctx.fillStyle = "hsla(" + hue + "," + c.sat + "%," + (26+light*38) + "%," + depthA + ")";
        }
        ctx.fill();
        ctx.strokeStyle = "hsla(" + (c.gold?42:hue) + ",90%,82%," + (depthA*.5) + ")";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }
  var running = true;
  function loop(t){
    if (!running) return;
    draw(t);
    requestAnimationFrame(loop);
  }
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", function(e){
    if (e.pointerType === "touch") return;
    tx = (e.clientX / W - .5) * 2;
    ty = (e.clientY / H - .5) * 2;
  }, {passive:true});
  document.addEventListener("visibilitychange", function(){
    if (document.hidden){ running = false; }
    else if (!reduced && !running){ running = true; requestAnimationFrame(loop); }
  });
  document.querySelectorAll(".tile[data-hue]").forEach(function(tile){
    tile.addEventListener("pointerenter", function(){
      hueTarget = parseFloat(tile.getAttribute("data-hue"));
    });
    tile.addEventListener("pointerleave", function(){ hueTarget = 272; });
  });
  resize();
  if (!reduced) requestAnimationFrame(loop);
})();
