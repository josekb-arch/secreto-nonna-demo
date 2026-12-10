/* El Secreto de la Nonna · animaciones (código propio, GSAP + ScrollTrigger + Lenis) */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
  var SCRUB=fine?true:.5;                       // scrub directo con puntero fino, suavizado en táctil
  var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var burger=$('#burger'),nav=$('#nav'),lenis=null,cover=$('#cover');

  // WhatsApp pendiente de configurar: no navega
  $$('[data-config="whatsapp-pendiente"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault()})});

  var ovl=$('#ovl'),menuOpen=false,menuTl=null;
  function setNav(on){
    if(on===menuOpen)return;menuOpen=on;
    burger.setAttribute('aria-expanded',on);
    if(lenis){on?lenis.stop():lenis.start()}else{document.documentElement.style.overflow=on?'hidden':''}
    ovl.classList.toggle('on',on);
    var links=$$('.nav li, .nav .btn, .nav-info');
    if(menuTl)menuTl.kill();
    if(!window.gsap||reduce){nav.hidden=false;nav.classList.toggle('open',on);ovl.style.background=on?'rgba(0,0,0,.35)':'rgba(0,0,0,0)';nav.style.transform=on?'none':'scale(0)';return}
    if(on){
      nav.hidden=false;nav.classList.add('open');
      menuTl=gsap.timeline();
      menuTl.to(ovl,{backgroundColor:'rgba(0,0,0,.35)',duration:.2,ease:'power2.out'},0)
        .fromTo(nav,{scale:0,borderRadius:100},{scale:1,borderRadius:28,duration:.55,ease:'power3.out'},0)
        .fromTo(links,{opacity:0,x:-20},{opacity:1,x:0,duration:.35,stagger:.06,ease:'power3.out'},.2);
    }else{
      menuTl=gsap.timeline({onComplete:function(){nav.classList.remove('open')}});
      menuTl.to(ovl,{backgroundColor:'rgba(0,0,0,0)',duration:.2,ease:'power2.in'},0)
        .to(links,{opacity:0,x:-20,duration:.1,stagger:-.015,ease:'power3.in'},0)
        .to(nav,{scale:0,borderRadius:100,duration:.35,ease:'power3.in'},.08);
    }
  }
  burger.addEventListener('click',function(){setNav(!menuOpen)});
  ovl.addEventListener('click',function(){setNav(false)});
  $$('a',nav).forEach(function(a){a.addEventListener('click',function(){if(a.getAttribute('href')[0]==='#'&&!a.dataset.config){setNav(false)}})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setNav(false)});

  /* ---------- utilidades propias ---------- */
  // curva de entrada del hero: tres tramos bezier (muy rápida al inicio, asienta lento)
  var SEG=[[0,0,.219,.131,.268,.36,.3,.5],[.3,.5,.32,.59,.335,.77,.398,.864],[.398,.864,.473,.975,.704,1,1,1]];
  function bez(a,b,c,d,u){var v=1-u;return v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d}
  function heroEase(x){
    if(x<=0)return 0;if(x>=1)return 1;
    var s=SEG[x<SEG[0][6]?0:x<SEG[1][6]?1:2],lo=0,hi=1,u;
    for(var i=0;i<22;i++){u=(lo+hi)/2;bez(s[0],s[2],s[4],s[6],u)<x?lo=u:hi=u}
    return bez(s[1],s[3],s[5],s[7],(lo+hi)/2);
  }
  // separa un texto en palabras (sin cortarlas) y letras
  function splitChars(el){
    var t=el.textContent,out=[];el.setAttribute('aria-label',t);el.textContent='';
    t.split(' ').forEach(function(w,wi,arr){
      var wsp=document.createElement('span');wsp.className='w';wsp.setAttribute('aria-hidden','true');
      w.split('').forEach(function(c){var s=document.createElement('span');s.className='c';s.textContent=c;wsp.appendChild(s);out.push(s)});
      el.appendChild(wsp);if(wi<arr.length-1)el.appendChild(document.createTextNode(' '));
    });
    return out;
  }
  function showAll(){
    if(cover)cover.style.display='none';
    $$('.rv').forEach(function(e){e.style.opacity=1;e.style.transform='none'});
  }

  function init(){
    if(init.done)return;init.done=true;
    if(reduce||!window.gsap||!window.ScrollTrigger){showAll();return}
    gsap.registerPlugin(ScrollTrigger);

    /* Lenis: inercia 1.2 s con ease exponencial de salida */
    if(window.Lenis){
      lenis=new Lenis({duration:1.2,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},smoothWheel:true,touchMultiplier:2});
      lenis.on('scroll',ScrollTrigger.update);
      gsap.ticker.add(function(t){lenis.raf(t*1000)});
      gsap.ticker.lagSmoothing(0);
      $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var h=a.getAttribute('href');if(h.length>1&&!a.dataset.config){var t=$(h);if(t){e.preventDefault();lenis.scrollTo(t,{offset:0,duration:1.4})}}})});
    }

    var rows=$$('.ln .word'),kick=$('.hero-kicker'),kc=splitChars($('span',kick)),ctas=$('.hero-cta'),floats=$$('.float');
    gsap.set(kc,{opacity:0});gsap.set(ctas,{opacity:0});gsap.set($('.hero-meta'),{opacity:0});
    var ease=heroEase;

    /* ---------- cubierta de carga: se levanta con expo.out ---------- */
    function intro(){
      var tl=gsap.timeline();
      tl.to(cover,{yPercent:-105,duration:1,ease:'expo.out',delay:.35,onComplete:function(){cover.style.display='none'}},0);
      // filas del titular: entran de lados alternos (3.6 s, desfasadas)
      var dirs=[1,-1,1],del=[0,.1,.3];
      rows.forEach(function(r,i){tl.fromTo(r,{xPercent:100*dirs[i]},{xPercent:0,duration:3.6,ease:ease},.45+del[i])});
      // letras del texto manuscrito
      kc.forEach(function(c,i){tl.fromTo(c,{opacity:0,xPercent:120+i*20},{opacity:1,xPercent:0,duration:.2,delay:.05*i,ease:'power4.out'},1.2)});
      // fotos flotantes: escala con rebote elástico
      floats.forEach(function(f,i){tl.fromTo(f.firstElementChild,{scale:0},{scale:1,duration:.8,delay:.1*i,ease:'elastic.out(1, 0.5)'},1.7)});
      // botones: entran desde la derecha
      tl.fromTo(ctas,{opacity:0,xPercent:50},{opacity:1,xPercent:0,duration:1,ease:'circ.out'},2.1)
        .fromTo('.hero-meta',{opacity:0,y:14},{opacity:1,y:0,duration:.8,ease:'power2.out'},2.4);
      // trazo curvo de fondo: se dibuja al cargar y luego sigue el scroll
      var path=$('.hero-path path'),len=path.getTotalLength();
      gsap.set(path,{strokeDasharray:len,strokeDashoffset:len});
      tl.to(path,{strokeDashoffset:len*.55,duration:2,ease:'power2.inOut'},.8);
      tl.call(heroScroll,null,3.2);
      return tl;
    }
    // al terminar la entrada, las filas se van con el scroll (80vh)
    function heroScroll(){
      var st={trigger:'.hero',start:'top top',end:'+=80%',scrub:SCRUB};
      var tl=gsap.timeline({scrollTrigger:st});
      tl.to(rows[0],{xPercent:50,ease:'none',duration:1},0).to(rows[1],{xPercent:-50,ease:'none',duration:1},0).to(rows[2],{xPercent:50,ease:'none',duration:1},0).to(ctas,{x:'100vw',ease:'none',duration:1},0);
      gsap.to($('.hero-path path'),{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'+=100%',scrub:SCRUB}});
    }
    function start(){document.fonts&&document.fonts.ready?document.fonts.ready.then(intro):intro()}
    start();

    /* flotantes: parallax con el scroll + seguimiento suave del mouse (solo puntero fino) */
    gsap.to('.f1',{yPercent:-35,rotate:-14,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'+=100%',scrub:SCRUB}});
    gsap.to('.f2',{yPercent:-55,rotate:14,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'+=100%',scrub:SCRUB}});
    if(fine){
      var mx=innerWidth/2,my=innerHeight/2,qs=floats.map(function(f){var el=f.firstElementChild;return {x:gsap.quickTo(el,'x',{duration:.6,ease:'power2.out'}),y:gsap.quickTo(el,'y',{duration:.6,ease:'power2.out'}),el:f}});
      addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY},{passive:true});
      gsap.ticker.add(function(){
        if(scrollY>innerHeight)return;
        qs.forEach(function(q,i){var r=q.el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,k=20*(1+i*.6);
          q.x((mx-cx)/innerWidth*k);q.y((my-cy)/innerHeight*k)});
      });
    }
    document.documentElement.classList.add('has-js');
    interactions();
    sections();
    ScrollTrigger.refresh();
  }

  /* ---------- hovers, cursor, encabezado ---------- */
  function interactions(){
    // el encabezado (logo y horario) sube al bajar; el botón de menú se queda
    var hd=$$('.top .logo, .top .open');
    ScrollTrigger.create({start:60,end:'max',onUpdate:function(self){
      var away=self.scroll()>60;
      if(away===interactions.away)return;interactions.away=away;
      gsap.to(hd,{yPercent:away?-140:0,duration:away?.4:.7,ease:away?'power3.in':'elastic.out(1,0.6)',overwrite:true});
    }});
    // subrayado tipo marcador que se dibuja al pasar el mouse (power4.inOut .5 s; sale -len power2.in)
    function rnd(seed){var x=Math.sin(seed*999)*10000;return x-Math.floor(x)}
    $$('.mk').forEach(function(el,n){
      var svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');
      svg.setAttribute('class','mk-svg');svg.setAttribute('aria-hidden','true');svg.appendChild(path);el.appendChild(svg);
      var tw=null;
      function shape(){
        var w=el.offsetWidth+8,h=el.offsetHeight,d='M4 '+(h*.55),passes=4,x=4;
        for(var i=0;i<passes;i++){var left=i%2===1;x=left?4+rnd(n+i)*10:w-4-rnd(n+i+9)*10;d+=' L'+x.toFixed(1)+' '+(h*(.35+i*.18)+rnd(n*3+i)*4).toFixed(1)}
        svg.setAttribute('viewBox','0 0 '+w+' '+h);path.setAttribute('d',d);
      }
      el.addEventListener('mouseenter',function(){
        if(tw)tw.kill();shape();var L=path.getTotalLength();
        gsap.set(path,{strokeDasharray:L,strokeDashoffset:L});tw=gsap.to(path,{strokeDashoffset:0,duration:.5,ease:'power4.inOut'});
      });
      el.addEventListener('mouseleave',function(){
        if(tw)tw.kill();var L=path.getTotalLength();tw=gsap.to(path,{strokeDashoffset:-L,duration:.4,ease:'power2.in'});
      });
    });
    // botones: aparecen con escala al entrar en pantalla
    $$('.carta-cta .btn, .v-btns .btn').forEach(function(b,i){
      gsap.fromTo(b,{scale:0},{scale:1,duration:.5,delay:i*.1,ease:'back.out(2)',scrollTrigger:{trigger:b,start:'top 95%',toggleActions:'play none none reverse'}});
    });
    // logo del pie: se sacude al pasar el mouse
    var fl=$('.foot .logo');
    if(fl&&fine)fl.addEventListener('mouseenter',function(){gsap.timeline().to(fl,{rotate:10,duration:.2}).to(fl,{rotate:-10,duration:.2}).to(fl,{rotate:0,duration:.2})});
    // cursor propio: solo con puntero fino; círculo con etiqueta sobre fotos y platos
    if(fine){
      var cur=$('#mcur'),lab=document.createElement('b');cur.appendChild(lab);document.documentElement.classList.add('has-cursor');
      var qx=gsap.quickTo(cur,'x',{duration:.18,ease:'power3.out'}),qy=gsap.quickTo(cur,'y',{duration:.18,ease:'power3.out'});
      addEventListener('mousemove',function(e){qx(e.clientX);qy(e.clientY)},{passive:true});
      document.addEventListener('mouseover',function(e){var z=e.target.closest&&e.target.closest('[data-cursor]');if(z){lab.textContent=z.dataset.cursor;cur.classList.add('show')}else cur.classList.remove('show')});
      document.addEventListener('mouseleave',function(){cur.classList.remove('show')});
      addEventListener('mousedown',function(){cur.classList.add('down')});addEventListener('mouseup',function(){cur.classList.remove('down')});
    }
  }

  function sections(){
    /* ---- títulos en filas: texto repetido que cruza la pantalla con el scroll (power1.inOut) ---- */
    $$('.stitle').forEach(function(t){
      var lines=t.dataset.lines.split('|'),txt=t.textContent;
      t.textContent='';t.setAttribute('aria-label',txt);t.classList.add('built');
      var h=document.createElement('span');h.className='sr-only';h.textContent=txt;t.appendChild(h);
      var els=lines.map(function(l){
        var line=document.createElement('span');line.className='line';line.setAttribute('aria-hidden','true');
        // medimos una copia para saber cuántas caben (≈ 2.5 pantallas)
        var m=document.createElement('span');m.textContent=l;line.appendChild(m);t.appendChild(line);
        var w=m.offsetWidth+parseFloat(getComputedStyle(line).columnGap||0),side=Math.ceil(Math.ceil(innerWidth*2.5/w/2)/3)*3;
        line.textContent='';
        for(var i=0;i<side*2+1;i++){var s=document.createElement('span');s.textContent=l;if(Math.abs(i-side)%3===0)s.className='main';line.appendChild(s)}
        return line;
      });
      var tl=gsap.timeline({scrollTrigger:{trigger:t,start:'top bottom',end:'bottom top',scrub:SCRUB}});
      els.forEach(function(line,i){
        var d=i%2?1:-1;
        tl.fromTo(line,{x:d*55+'vw'},{x:0,duration:45,ease:'power1.inOut'},0)
          .to(line,{x:-d*55+'vw',duration:55,ease:'power1.inOut'},45);
      });
    });

    /* ---- letras con rebote elástico (toggle: restart play reverse reverse) ---- */
    $$('.reveal-chars').forEach(function(el){
      var cs=splitChars(el);
      gsap.fromTo(cs,{yPercent:50,opacity:0},{yPercent:0,opacity:1,duration:.4,ease:'elastic.out(1,0.5)',stagger:.03,
        scrollTrigger:{trigger:el,start:'top 82%',end:'top 40%',toggleActions:'restart play reverse reverse'}});
    });

    /* ---- reveal suave de párrafos y etiquetas ---- */
    $$('.rv').forEach(function(el){
      gsap.fromTo(el,{y:50,opacity:0},{y:0,opacity:1,duration:1.15,ease:'power4.inOut',
        scrollTrigger:{trigger:el,start:'top 90%',toggleActions:'play none none reverse'}});
    });

    /* ---- fotos de familia: entran inclinadas y suben (parallax por velocidad) ---- */
    [['.p1',-3,2],['.p2',3,3]].forEach(function(a){
      var el=$(a[0]),sp=a[2];
      gsap.fromTo(el,{y:50*sp,rotation:a[1]+8},{y:-25*sp,rotation:a[1],ease:'power4.out',scrollTrigger:{trigger:'.fam-grid',start:'top bottom',end:'bottom top',scrub:SCRUB}});
    });

    /* ---- platos: aparecen subiendo y enderezándose con el scroll ---- */
    $$('.dish').forEach(function(d,i){
      gsap.fromTo(d,{y:110,rotation:i%2?2.5:-2.5,opacity:0},{y:0,rotation:0,opacity:1,ease:'power3.out',
        scrollTrigger:{trigger:d,start:'top bottom-=30',end:'top 70%',scrub:SCRUB}});
    });
    /* ---- cifras: salen escalonadas (distancia 150, rotación ±5) ---- */
    $$('.stat').forEach(function(s,i){
      gsap.fromTo(s,{y:150*(1+.7*i),rotation:i%2?5:-5},{y:0,rotation:0,ease:'power3.out',
        scrollTrigger:{trigger:'.stats',start:'top bottom-=150',end:'bottom center',scrub:SCRUB}});
    });

    /* ---- líneas curvas que se dibujan con el scroll ---- */
    var cp=$('.carta-path path');
    if(cp){var L=cp.getTotalLength();gsap.fromTo(cp,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.carta',start:'top 65%',end:'bottom bottom',scrub:SCRUB}})}

    /* ---- tira inclinada: se desplaza con el scroll ---- */
    gsap.fromTo('.strip-in',{xPercent:0},{xPercent:-35,ease:'none',scrollTrigger:{trigger:'.strip-wrap',start:'top bottom',end:'bottom top',scrub:SCRUB}});

    /* ---- transición de sección: el verde nace como un círculo que crece ---- */
    gsap.fromTo('.datos',{clipPath:'circle(0% at 50% 0%)'},{clipPath:'circle(150% at 50% 0%)',ease:'power1.inOut',scrollTrigger:{trigger:'.datos',start:'top bottom',end:'top 30%',scrub:SCRUB}});
    gsap.fromTo('.visita',{borderRadius:'160px 160px 0 0'},{borderRadius:'44px 44px 0 0',ease:'power2.out',scrollTrigger:{trigger:'.visita',start:'top bottom',end:'top 40%',scrub:SCRUB}});

    /* ---- pie: sube con rebote elástico ---- */
    gsap.fromTo('.foot>*',{yPercent:75,opacity:0},{yPercent:0,opacity:1,duration:1,ease:'elastic.out(1,0.85)',stagger:.12,scrollTrigger:{trigger:'.foot',start:'top 92%',toggleActions:'play none none reverse'}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
