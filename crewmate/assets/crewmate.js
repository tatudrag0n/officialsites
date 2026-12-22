(function(){
"use strict";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- genres ---------- */
var GENRES = [
  {id:"music",   name:"音楽",     color:"#ffb340"},
  {id:"game",    name:"ゲーム",   color:"#b7a6ff"},
  {id:"illust",  name:"イラスト", color:"#ff8fb5"},
  {id:"ai",      name:"AI",       color:"#4fe0f2"},
  {id:"movie",   name:"動画",     color:"#ff9466"},
  {id:"writing", name:"文章",     color:"#3ddc97"}
];
var RECIPES = {
  "ai+game":"AIにNPCの台詞やステージ生成を任せた、小さなプレイ可能デモ。遊べる形まで持っていくのが勝負どころ。",
  "ai+illust":"生成AIで出した案を自分の絵柄で描き直す、工程公開型のイラスト。AIと手の境界を見せる作品になる。",
  "ai+movie":"AI生成の映像・音声を素材に編集した短編動画。新技術の粗さごと表現に変えられるか試す場だ。",
  "ai+music":"AI作曲のフレーズを自分で編曲・演奏し直す一曲。機械の案と人間の判断、どちらが曲を決めるか。",
  "ai+writing":"AIと共作した短編小説。どこをAIに任せ、どこを自分で書いたか、その線引き自体が読みどころになる。",
  "game+illust":"自作イラストのキャラクターが動くミニゲーム。絵が「動く」瞬間の感動を、最小構成で作る。",
  "game+movie":"ゲームのプレイ映像を映画のように編集したトレーラー風動画。魅せ方の設計がそのまま作品になる。",
  "game+music":"ゲームのBGMと効果音を自作し、プレイ映像と合わせる。音が世界観をどれだけ変えるか実験できる。",
  "game+writing":"選択肢で分岐する短編ノベルゲーム。文章の力と、選ばせる仕掛けの掛け算。",
  "illust+movie":"イラストを動かす文字PV・動くイラスト。静止画の世界に時間を持ち込む表現だ。",
  "illust+music":"曲の世界観を一枚絵で描く、ジャケットアート的なイラスト。音を画に翻訳する仕事。",
  "illust+writing":"挿絵付きの短い物語。文章と絵、どちらが先でもいい。互いが互いを補い合う形を探る。",
  "movie+music":"演奏動画やMV。ピアノ動画のように、音と映像の両方で届かせる王道の融合。",
  "movie+writing":"朗読・字幕演出を軸にした動画。言葉の速度と映像の速度をどう合わせるかが腕の見せどころ。",
  "music+writing":"歌詞から作る一曲、あるいは物語に寄せたインスト。言葉と旋律、どちらが感情を運ぶか。"
};
var selected = {music:true, game:true};
var focusGenre = null;

function selectedList(){ return GENRES.filter(function(g){ return selected[g.id]; }); }
function fusionHTML(list){
  return list.map(function(g){
    return '<span class="g-'+g.id+'">'+g.name+'</span>';
  }).join('<span class="x">×</span>');
}
function fusionText(list){
  if(list.length===0) return "ジャンルを選ぶと、ここに組み合わせが出る。背景の流れも連動する。";
  if(list.length===1) return list[0].name+"だけでは、まだ交わっていない。もう1ジャンル足すと、融合が始まる。";
  if(list.length===2){
    var key=[list[0].id,list[1].id].sort().join("+");
    return RECIPES[key] || "この組み合わせはまだ誰も試していないかもしれない。だからこそ作る価値がある。";
  }
  return list.length+"ジャンルの多重融合。要素が多いほど、軸を1つ決めることが大事になる。主役を決めて、残りは引き立て役に回そう。";
}
function renderFusion(){
  var list = selectedList();
  var html = list.length ? fusionHTML(list) : "まだ何も混ざっていない";
  var text = fusionText(list);
  document.getElementById("fusionTitle").innerHTML = html;
  document.getElementById("fusionText").textContent = text;
  document.getElementById("mixerTitle").innerHTML = html;
  document.getElementById("mixerText").textContent = text;
  document.querySelectorAll(".chip").forEach(function(ch){
    ch.setAttribute("aria-pressed", selected[ch.dataset.genre] ? "true" : "false");
  });
}
function buildChips(containerId){
  var box = document.getElementById(containerId);
  GENRES.forEach(function(g){
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.dataset.genre = g.id;
    b.style.setProperty("--gc", g.color);
    b.setAttribute("aria-pressed", selected[g.id] ? "true" : "false");
    b.innerHTML = "<i></i>" + g.name;
    b.addEventListener("click", function(){
      selected[g.id] = !selected[g.id];
      renderFusion();
    });
    b.addEventListener("mouseenter", function(){ focusGenre = g.id; });
    b.addEventListener("mouseleave", function(){ focusGenre = null; });
    box.appendChild(b);
  });
}
buildChips("heroGenres");
buildChips("mixerGenres");
renderFusion();

document.getElementById("shuffle").addEventListener("click", function(){
  var pool = GENRES.slice();
  for(var i=pool.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=pool[i]; pool[i]=pool[j]; pool[j]=t; }
  var n = Math.random() < 0.3 ? 3 : 2;
  selected = {};
  pool.slice(0,n).forEach(function(g){ selected[g.id]=true; });
  renderFusion();
});

document.querySelectorAll(".pillar").forEach(function(p){
  p.addEventListener("mouseenter", function(){ focusGenre = p.dataset.focus; });
  p.addEventListener("mouseleave", function(){ focusGenre = null; });
});

/* ---------- background: genre streams crossing ---------- */
var canvas = document.getElementById("bg");
var ctx = canvas.getContext("2d");
var W=0,H=0,DPR=1, particles=[], pointer={x:.5,y:.5,tx:.5,ty:.5};
var STREAMS = GENRES.map(function(g,i){
  return { id:g.id, color:g.color,
    baseY: 0.14 + i*0.145,          /* spread vertically */
    amp: 0.10 + (i%3)*0.045,
    freq: 1.1 + i*0.32,
    phase: i*1.37,
    speed: 0.028 + i*0.006 };
});
function hexRGB(hex){
  return [parseInt(hex.slice(1,3),16), parseInt(hex.slice(3,5),16), parseInt(hex.slice(5,7),16)];
}
STREAMS.forEach(function(s){ s.rgb = hexRGB(s.color); });

function resize(){
  DPR = Math.min(window.devicePixelRatio||1, 1.5);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W*DPR; canvas.height = H*DPR;
  ctx.setTransform(DPR,0,0,DPR,0,0);
  buildParticles();
}
function buildParticles(){
  particles = [];
  var per = W < 640 ? 26 : 44;
  STREAMS.forEach(function(s,si){
    for(var i=0;i<per;i++){
      particles.push({ s:si, x:Math.random(), z:0.35+Math.random()*0.95,
        off:(Math.random()-0.5)*0.055, r:0.8+Math.random()*2.1, tw:Math.random()*Math.PI*2 });
    }
  });
}
function streamY(s, x, t){
  /* streams converge toward the middle band (mixing zone), then diverge */
  var mix = Math.exp(-Math.pow((x-0.52)/0.30, 2));       /* 1 at centre */
  var centre = 0.5 + (pointer.y-0.5)*0.16;
  var y = s.baseY + Math.sin(x*Math.PI*2*s.freq + s.phase + t*0.35)*s.amp*(1-mix*0.55);
  return y*(1-mix*0.72) + centre*(mix*0.72);
}
var start = performance.now();
function draw(now){
  var t = (now-start)/1000;
  pointer.x += (pointer.tx-pointer.x)*0.04;
  pointer.y += (pointer.ty-pointer.y)*0.04;
  ctx.clearRect(0,0,W,H);

  /* ribbons */
  STREAMS.forEach(function(s){
    var active = selected[s.id] || focusGenre===s.id;
    var dimmed = (focusGenre && focusGenre!==s.id);
    var a = dimmed ? 0.04 : (active ? 0.30 : 0.14);
    ctx.beginPath();
    for(var i=0;i<=60;i++){
      var x=i/60, px=x*W, py=streamY(s,x,t)*H + (pointer.x-0.5)*14*(s.baseY-0.5);
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.strokeStyle = "rgba("+s.rgb.join(",")+","+a+")";
    ctx.lineWidth = active ? 2.6 : 1.6;
    ctx.stroke();
  });

  /* particles flowing along streams */
  particles.forEach(function(p){
    var s = STREAMS[p.s];
    var active = selected[s.id] || focusGenre===s.id;
    var dimmed = (focusGenre && focusGenre!==s.id);
    if(!reduced){
      p.x += s.speed * p.z * (active?1.7:1) * 0.016 * 2.2;
      if(p.x>1.04){ p.x=-0.04; }
    }
    var x=p.x;
    var y=streamY(s,x,t) + p.off*(1-Math.exp(-Math.pow((x-0.52)/0.3,2))*0.7);
    var px=x*W + (pointer.x-0.5)*26*p.z;
    var py=y*H + (pointer.y-0.5)*18*p.z;
    var tw = 0.75 + 0.25*Math.sin(t*2+p.tw);
    var alpha = (dimmed?0.12:(active?0.95:0.62)) * p.z * tw;
    var r = p.r * p.z * (active?1.5:1);
    ctx.beginPath();
    ctx.arc(px,py,r,0,Math.PI*2);
    ctx.fillStyle="rgba("+s.rgb.join(",")+","+Math.min(alpha,1)+")";
    ctx.fill();
    if(active && p.z>1.05){
      ctx.beginPath();
      ctx.arc(px,py,r*3.2,0,Math.PI*2);
      ctx.fillStyle="rgba("+s.rgb.join(",")+",0.10)";
      ctx.fill();
    }
  });

  if(!reduced && !document.hidden) requestAnimationFrame(draw);
}
window.addEventListener("resize", function(){ resize(); if(reduced) draw(performance.now()); });
window.addEventListener("pointermove", function(e){
  pointer.tx = e.clientX/window.innerWidth;
  pointer.ty = e.clientY/window.innerHeight;
}, {passive:true});
document.addEventListener("visibilitychange", function(){
  if(!document.hidden && !reduced) requestAnimationFrame(draw);
});
resize();
requestAnimationFrame(draw);

/* ---------- intro ---------- */
var intro = document.getElementById("intro");
var introTimer = null;
function endIntro(){
  intro.classList.add("done");
  document.body.classList.add("ready");
  if(introTimer) clearTimeout(introTimer);
}
function playIntro(){
  if(reduced){ endIntro(); return; }
  intro.classList.remove("done");
  document.body.classList.remove("ready");
  /* restart CSS animations */
  var clone = intro.querySelector(".intro-in");
  var fresh = clone.cloneNode(true);
  clone.parentNode.replaceChild(fresh, clone);
  introTimer = setTimeout(endIntro, 1600);
}
document.getElementById("skip").addEventListener("click", endIntro);
intro.addEventListener("click", function(e){ if(e.target===intro) endIntro(); });
document.getElementById("replay").addEventListener("click", function(){
  window.scrollTo({top:0, behavior: reduced ? "auto" : "smooth"});
  playIntro();
});
if(reduced){ endIntro(); } else { introTimer = setTimeout(endIntro, 1600); }

/* ---------- bento menu ---------- */
var menu = document.getElementById("bentoMenu");
var bentoBtn = document.getElementById("bentoBtn");
function setMenu(open){
  menu.classList.toggle("open", open);
  bentoBtn.setAttribute("aria-expanded", open ? "true" : "false");
  bentoBtn.setAttribute("aria-label", open ? "ブランドメニューを閉じる" : "ブランドメニューを開く");
  if(open){
    var panel = menu.querySelector(".bento-panel");
    if(panel) panel.scrollTop = 0;
    document.getElementById("bentoClose").focus({preventScroll:true});
  }
}
bentoBtn.addEventListener("click", function(){ setMenu(!menu.classList.contains("open")); });
document.getElementById("bentoClose").addEventListener("click", function(){ setMenu(false); bentoBtn.focus(); });
document.getElementById("bentoHere").addEventListener("click", function(){ setMenu(false); });
menu.addEventListener("click", function(e){ if(e.target===menu) setMenu(false); });
document.addEventListener("keydown", function(e){ if(e.key==="Escape") setMenu(false); });

/* ---------- reveal ---------- */
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
},{threshold:0.12});
document.querySelectorAll(".reveal").forEach(function(el){ io.observe(el); });

/* ---------- event progress ---------- */
(function(){
  var startD = new Date(2026,11,21), endD = new Date(2026,11,28,23,59,59), now = new Date();
  var remain = document.getElementById("remain");
  var pDay = document.getElementById("pDay");
  var pFill = document.getElementById("pFill");
  if(now < startD){
    remain.innerHTML = "出航まで <b>あと"+Math.ceil((startD-now)/86400000)+"日</b>";
    pDay.textContent = "出航前";
  } else if(now > endD){
    remain.innerHTML = "<b>帰港済み</b> — 次の航海で会おう";
    pDay.textContent = "終了";
    pFill.style.width = "100%";
  } else {
    var day = Math.floor((now-startD)/86400000)+1;
    var left = Math.ceil((endD-now)/86400000);
    remain.innerHTML = "残り <b>あと"+left+"日</b>";
    pDay.textContent = day+"日目 / 8日間";
    requestAnimationFrame(function(){ pFill.style.width = (day/8*100)+"%"; });
  }
})();

/* ---------- works carousel ---------- */
var track = document.getElementById("worksTrack");
var dotsBox = document.getElementById("workDots");
var count = document.getElementById("workCount");
var idx = 0, total = 2;
for(var i=0;i<total;i++){
  (function(n){
    var b=document.createElement("button");
    b.type="button"; b.setAttribute("aria-label","作品"+(n+1)+"を表示");
    b.innerHTML="<i></i>";
    b.addEventListener("click", function(){ go(n); });
    dotsBox.appendChild(b);
  })(i);
}
function go(n){
  idx = ((n%total)+total)%total;
  track.style.transform = "translateX(-"+(idx*100)+"%)";
  count.textContent = (idx+1)+" / "+total;
  dotsBox.querySelectorAll("button").forEach(function(b,i){
    b.setAttribute("aria-current", i===idx ? "true" : "false");
  });
}
document.getElementById("prevWork").addEventListener("click", function(){ go(idx-1); });
document.getElementById("nextWork").addEventListener("click", function(){ go(idx+1); });
go(0);

/* ---------- piano ---------- */
var NOTES = [
  {n:"ド", f:261.63},{n:"レ", f:293.66},{n:"ミ", f:329.63},{n:"ファ", f:349.23},
  {n:"ソ", f:392.00},{n:"ラ", f:440.00},{n:"シ", f:493.88},{n:"ド", f:523.25}
];
var BLACKS = [
  {n:"ド♯", f:277.18, after:0},{n:"レ♯", f:311.13, after:1},
  {n:"ファ♯", f:369.99, after:3},{n:"ソ♯", f:415.30, after:4},{n:"ラ♯", f:466.16, after:5}
];
var keysBox = document.getElementById("keys");
var noteOut = document.getElementById("noteOut");
var audio = null;
function playNote(freq, name, el){
  noteOut.textContent = "♪ " + name;
  el.classList.add("hit");
  setTimeout(function(){ el.classList.remove("hit"); }, 220);
  try{
    if(!audio) audio = new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==="suspended") audio.resume();
    var t = audio.currentTime;
    var osc = audio.createOscillator(), osc2 = audio.createOscillator(), gain = audio.createGain();
    osc.type="triangle"; osc.frequency.value=freq;
    osc2.type="sine"; osc2.frequency.value=freq*2;
    var g2 = audio.createGain(); g2.gain.value=0.25;
    gain.gain.setValueAtTime(0.0001,t);
    gain.gain.exponentialRampToValueAtTime(0.32,t+0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001,t+1.4);
    osc.connect(gain); osc2.connect(g2); g2.connect(gain); gain.connect(audio.destination);
    osc.start(t); osc2.start(t); osc.stop(t+1.45); osc2.stop(t+1.45);
  }catch(e){ /* audio unavailable: visual only */ }
}
NOTES.forEach(function(note){
  var b=document.createElement("button");
  b.type="button"; b.className="key-w"; b.textContent=note.n;
  b.setAttribute("aria-label","ピアノの"+note.n);
  b.addEventListener("pointerdown", function(){ playNote(note.f, note.n, b); });
  keysBox.appendChild(b);
});
BLACKS.forEach(function(note){
  var b=document.createElement("button");
  b.type="button"; b.className="key-b";
  b.style.left = "calc("+((note.after+1)/8*100)+"% - 3.75%)";
  b.setAttribute("aria-label","ピアノの"+note.n);
  b.addEventListener("pointerdown", function(){ playNote(note.f, note.n, b); });
  keysBox.appendChild(b);
});

/* ---------- stamps ---------- */
/* LINE stamps: one cat character, six poses, white-outline finish.
   The white halo comes from layered drop-shadows in CSS (.stamp svg),
   the same trick real stamps use to stay readable on any chat background. */
var INK = "#5a3a22", FUR = "#fff6e8", PATCH = "#f5a65b", PINK = "#ffb7c9";
function sparkle(cx, cy, r, fill){
  var q = r*0.16;
  return '<path d="M'+cx+' '+(cy-r)+' Q'+(cx+q)+' '+(cy-q)+' '+(cx+r)+' '+cy
    +' Q'+(cx+q)+' '+(cy+q)+' '+cx+' '+(cy+r)
    +' Q'+(cx-q)+' '+(cy+q)+' '+(cx-r)+' '+cy
    +' Q'+(cx-q)+' '+(cy-q)+' '+cx+' '+(cy-r)+' Z" fill="'+fill+'" stroke="'+INK+'" stroke-width="2.5" stroke-linejoin="round"/>';
}
function starEye(cx, cy, r){
  var pts = [];
  for(var i=0;i<10;i++){
    var ang = -Math.PI/2 + i*Math.PI/5, rad = (i%2===0) ? r : r*0.45;
    pts.push((cx+rad*Math.cos(ang)).toFixed(1)+","+(cy+rad*Math.sin(ang)).toFixed(1));
  }
  return '<polygon points="'+pts.join(" ")+'" fill="#ffb340" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>';
}
function armPaw(x1, y1, x2, y2, px, py, rot){
  return '<path d="M'+x1+' '+y1+' Q'+((x1+x2)/2+6)+' '+((y1+y2)/2)+' '+x2+' '+y2+'" fill="none" stroke="'+INK+'" stroke-width="17" stroke-linecap="round"/>'
    + '<path d="M'+x1+' '+y1+' Q'+((x1+x2)/2+6)+' '+((y1+y2)/2)+' '+x2+' '+y2+'" fill="none" stroke="'+FUR+'" stroke-width="11" stroke-linecap="round"/>'
    + '<ellipse cx="'+px+'" cy="'+py+'" rx="13" ry="15" transform="rotate('+rot+' '+px+' '+py+')" fill="'+FUR+'" stroke="'+INK+'" stroke-width="3.5"/>'
    + '<path d="M'+(px-5)+' '+(py-9)+' v7 M'+(px+4)+' '+(py-10)+' v7" stroke="'+INK+'" stroke-width="2.5" stroke-linecap="round"/>';
}
function stampSVG(st){
  var kind = st.kind;
  var s = '<svg viewBox="0 0 160 154" aria-hidden="true" font-family="\'Zen Kaku Gothic New\',sans-serif">';
  /* tail */
  s += '<path d="M120 132 Q146 130 142 104" fill="none" stroke="'+INK+'" stroke-width="16" stroke-linecap="round"/>'
     + '<path d="M120 132 Q146 130 142 104" fill="none" stroke="'+FUR+'" stroke-width="10" stroke-linecap="round"/>'
     + '<path d="M138 112 l7 3 M141 122 l7 1" stroke="'+PATCH+'" stroke-width="4" stroke-linecap="round"/>';
  /* ears */
  s += '<path d="M42 74 Q35 42 45 37 Q59 45 67 59 Z" fill="'+FUR+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>'
     + '<path d="M118 74 Q125 42 115 37 Q101 45 93 59 Z" fill="'+PATCH+'" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>'
     + '<path d="M46 64 Q44 49 48 46 Q55 51 59 58 Z" fill="'+PINK+'"/>'
     + '<path d="M114 64 Q116 49 112 46 Q105 51 101 58 Z" fill="'+PINK+'"/>';
  /* body + head */
  s += '<ellipse cx="80" cy="139" rx="37" ry="16" fill="'+FUR+'" stroke="'+INK+'" stroke-width="4"/>'
     + '<ellipse cx="80" cy="96" rx="47" ry="41" fill="'+FUR+'" stroke="'+INK+'" stroke-width="4"/>';
  if(kind!=="oyasumi" && kind!=="ganbare"){
    s += '<ellipse cx="102" cy="65" rx="13" ry="8" transform="rotate(18 102 65)" fill="'+PATCH+'"/>'
       + '<path d="M70 59 v7 M79 57 v8 M88 59 v7" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round" opacity=".32"/>';
  }
  /* cheeks + whiskers */
  var cheekY = (kind==="ganbare") ? 117 : 107;
  s += '<ellipse cx="49" cy="'+cheekY+'" rx="9" ry="5.5" fill="#ffb59d"/>'
     + '<ellipse cx="111" cy="'+cheekY+'" rx="9" ry="5.5" fill="#ffb59d"/>'
     + '<path d="M28 97 l15 2 M29 108 l14 -2 M132 97 l-15 2 M131 108 l-14 -2" stroke="#c9a37e" stroke-width="2.5" stroke-linecap="round" opacity=".85"/>';
  /* nose */
  if(kind!=="ganbare") s += '<ellipse cx="80" cy="101" rx="4" ry="3" fill="#f28bab"/>';
  /* default paws (poses may override) */
  var pawL = '<ellipse cx="45" cy="134" rx="13" ry="10" transform="rotate(-14 45 134)" fill="'+FUR+'" stroke="'+INK+'" stroke-width="3.5"/>';
  var pawR = '<ellipse cx="115" cy="134" rx="13" ry="10" transform="rotate(14 115 134)" fill="'+FUR+'" stroke="'+INK+'" stroke-width="3.5"/>';

  if(kind==="thanks"){
    s += '<path d="M52 94 q10 -11 20 0 M88 94 q10 -11 20 0" fill="none" stroke="'+INK+'" stroke-width="4.5" stroke-linecap="round"/>'
       + '<path d="M71 106 q9 9 18 0 q-2 9 -9 9 q-7 0 -9 -9 Z" fill="#a34a3a" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>'
       + '<ellipse cx="80" cy="112" rx="5" ry="3" fill="#ff9db4"/>'
       + sparkle(26,60,9,"#ffd94d") + sparkle(136,56,7,"#ff8fb5")
       + '<path d="M80 146 C58 131 55 113 68 110 C76 108 80 114 80 118 C80 114 84 108 92 110 C105 113 102 131 80 146 Z" fill="#ff6b9d" stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"/>'
       + '<path d="M66 117 q-4 4 -2 9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>'
       + '<ellipse cx="59" cy="130" rx="11" ry="9" transform="rotate(-18 59 130)" fill="'+FUR+'" stroke="'+INK+'" stroke-width="3.5"/>'
       + '<ellipse cx="101" cy="130" rx="11" ry="9" transform="rotate(18 101 130)" fill="'+FUR+'" stroke="'+INK+'" stroke-width="3.5"/>';
  } else if(kind==="otsukare"){
    s += '<path d="M52 90 q10 8 20 0 M88 90 q10 8 20 0" fill="none" stroke="'+INK+'" stroke-width="4.5" stroke-linecap="round"/>'
       + '<path d="M73 107 q3.5 4 7 0 q3.5 4 7 0" fill="none" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round"/>'
       + pawL
       + '<path d="M111 106 q-5 -7 0 -13 M124 106 q-5 -7 0 -13" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>'
       + '<path d="M133 121 q13 3 1 15" fill="none" stroke="'+INK+'" stroke-width="4.5"/>'
       + '<rect x="103" y="114" width="31" height="27" rx="7" fill="#7ec8e3" stroke="'+INK+'" stroke-width="3.5"/>'
       + '<ellipse cx="118.5" cy="117" rx="13" ry="3.6" fill="#8a5a33"/>'
       + '<circle cx="118" cy="129" r="5" fill="#fff" opacity=".8"/>'
       + '<ellipse cx="103" cy="132" rx="11" ry="9" transform="rotate(16 103 132)" fill="'+FUR+'" stroke="'+INK+'" stroke-width="3.5"/>';
  } else if(kind==="ryoukai"){
    s += '<path d="M52 90 q10 7 20 0" fill="none" stroke="'+INK+'" stroke-width="4.5" stroke-linecap="round"/>'
       + '<ellipse cx="98" cy="92" rx="4.5" ry="6.5" fill="'+INK+'"/>'
       + '<circle cx="99.5" cy="89.5" r="1.8" fill="#fff"/>'
       + '<path d="M70 105 q10 10 20 0 l-3 8 q-7 4 -14 0 Z" fill="#a34a3a" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>'
       + pawL
       + armPaw(114,124,132,90,134,82,12)
       + '<path d="M150 62 q7 12 3 26" fill="none" stroke="#2f9e6e" stroke-width="3.5" stroke-linecap="round"/>'
       + sparkle(24,58,7,"#3ddc97");
  } else if(kind==="sugoi"){
    s += starEye(62,92,12) + starEye(98,92,12)
       + '<ellipse cx="80" cy="111" rx="7.5" ry="9.5" fill="#a34a3a" stroke="'+INK+'" stroke-width="3"/>'
       + '<ellipse cx="80" cy="116" rx="4.5" ry="3.4" fill="#ff9db4"/>'
       + armPaw(46,124,28,90,26,82,-12)
       + armPaw(114,124,132,90,134,82,12)
       + sparkle(22,50,9,"#ffd94d") + sparkle(138,46,8,"#ff8fb5") + sparkle(80,42,6,"#4fe0f2")
       + '<circle cx="40" cy="66" r="3.4" fill="#ff6b9d"/><circle cx="122" cy="64" r="3.4" fill="#38d6e8"/><circle cx="118" cy="40" r="3" fill="#ffb340"/>';
  } else if(kind==="oyasumi"){
    s += '<path d="M52 90 q10 8 20 0 M88 90 q10 8 20 0" fill="none" stroke="'+INK+'" stroke-width="4.5" stroke-linecap="round"/>'
       + '<ellipse cx="80" cy="109" rx="4" ry="5" fill="#a34a3a" stroke="'+INK+'" stroke-width="2.5"/>'
       + '<path d="M44 68 Q52 36 96 38 Q122 40 124 28 Q142 42 130 64 Q86 48 44 68 Z" fill="#7a68d8" stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"/>'
       + '<path d="M42 68 Q84 52 128 66 L126 77 Q84 63 44 79 Z" fill="#a99bf0" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>'
       + '<circle cx="127" cy="30" r="9.5" fill="#ffffff" stroke="'+INK+'" stroke-width="3"/>'
       + sparkle(74,50,5,"#ffffff") + sparkle(102,46,4,"#ffd94d")
       + '<path d="M36 40 a15 15 0 1 0 9 25 a12 12 0 1 1 -9 -25 Z" fill="#ffd94d" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>'
       + '<text x="130" y="102" font-size="16" font-weight="900" fill="#5a4bb0" stroke="#ffffff" stroke-width="4.5" paint-order="stroke" stroke-linejoin="round" transform="rotate(12 130 102)">Zzz</text>'
       + '<path d="M42 140 Q80 124 118 140 L118 154 L42 154 Z" fill="#5fb8a6" stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"/>'
       + '<circle cx="62" cy="144" r="3" fill="#fff" opacity=".75"/><circle cx="88" cy="147" r="3" fill="#fff" opacity=".75"/><circle cx="104" cy="142" r="2.6" fill="#fff" opacity=".75"/>'
       + '<ellipse cx="56" cy="136" rx="11" ry="8" transform="rotate(-12 56 136)" fill="'+FUR+'" stroke="'+INK+'" stroke-width="3.5"/>'
       + '<ellipse cx="104" cy="136" rx="11" ry="8" transform="rotate(12 104 136)" fill="'+FUR+'" stroke="'+INK+'" stroke-width="3.5"/>';
  } else if(kind==="ganbare"){
    s += '<path d="M50 95 l20 6 M110 95 l-20 6" stroke="'+INK+'" stroke-width="4.5" stroke-linecap="round"/>'
       + '<ellipse cx="62" cy="107" rx="4" ry="5.5" fill="'+INK+'"/><ellipse cx="98" cy="107" rx="4" ry="5.5" fill="'+INK+'"/>'
       + '<ellipse cx="80" cy="121" rx="8.5" ry="7.5" fill="#a34a3a" stroke="'+INK+'" stroke-width="3"/>'
       + '<ellipse cx="80" cy="125" rx="5" ry="3" fill="#ff9db4"/>'
       + '<path d="M35 79 Q80 60 125 79 L123 94 Q80 75 37 94 Z" fill="#ffffff" stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"/>'
       + '<circle cx="80" cy="77" r="7.5" fill="#e23c3c"/>'
       + '<path d="M123 81 q17 -3 22 8 l-15 5 q-4 -7 -9 -9 Z" fill="#ffffff" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>'
       + '<path d="M121 92 q15 3 18 14 l-15 -1 q-2 -7 -7 -9 Z" fill="#ffffff" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>'
       + armPaw(46,126,28,92,26,84,-12)
       + '<path d="M134 76 v54" stroke="'+INK+'" stroke-width="4.5" stroke-linecap="round"/>'
       + '<path d="M134 76 h23 l-6 9 6 9 h-23 Z" fill="#ff6b9d" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>'
       + '<ellipse cx="132" cy="126" rx="11" ry="9" transform="rotate(14 132 126)" fill="'+FUR+'" stroke="'+INK+'" stroke-width="3.5"/>'
       + sparkle(24,54,7,"#ff8fb5");
  }
  /* stamp lettering: bold fill, thick white outline */
  s += '<text x="80" y="29" text-anchor="middle" font-size="'+st.size+'" font-weight="900" letter-spacing="1"'
     + ' fill="'+st.color+'" stroke="#ffffff" stroke-width="7" paint-order="stroke" stroke-linejoin="round">'+st.label+'</text>';
  s += '</svg>';
  return s;
}
var STAMPS = [
  {kind:"thanks",   label:"ありがとう",   size:24, color:"#e8547a", say:"ありがとう！"},
  {kind:"otsukare", label:"おつかれさま", size:20, color:"#c26a1d", say:"おつかれさま！"},
  {kind:"ryoukai",  label:"了解！",       size:27, color:"#1f9d63", say:"了解！まかせて"},
  {kind:"sugoi",    label:"すごい！！",   size:22, color:"#e07b1f", say:"すごい！！"},
  {kind:"oyasumi",  label:"おやすみ",     size:24, color:"#5a4bb0", say:"おやすみ…また明日"},
  {kind:"ganbare",  label:"がんばれ！",   size:22, color:"#d63c3c", say:"がんばれ！応援してる"}
];
var stampsBox = document.getElementById("stamps");
var stampSay = document.getElementById("stampSay");
var sayTimer = null;
STAMPS.forEach(function(st){
  var b=document.createElement("button");
  b.type="button"; b.className="stamp";
  b.setAttribute("aria-label","スタンプ「"+st.label+"」を押す");
  b.innerHTML = stampSVG(st);
  b.addEventListener("click", function(){
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    stampSay.textContent = st.say;
    stampSay.classList.add("show");
    if(sayTimer) clearTimeout(sayTimer);
    sayTimer = setTimeout(function(){ stampSay.classList.remove("show"); }, 1800);
  });
  stampsBox.appendChild(b);
});
})();
