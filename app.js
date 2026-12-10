(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var burger=document.getElementById('burger'),nav=document.getElementById('nav'),lenis=null;
  // WhatsApp pendiente de configurar: no navega
  document.querySelectorAll('[data-config="whatsapp-pendiente"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault()})});
  function setNav(on){
    if(on){nav.hidden=false}
    burger.setAttribute('aria-expanded',on);
    requestAnimationFrame(function(){nav.classList.toggle('on',on)});
    if(lenis){on?lenis.stop():lenis.start()}else{document.documentElement.style.overflow=on?'hidden':''}
  }
  burger.addEventListener('click',function(){setNav(burger.getAttribute('aria-expanded')!=='true')});
  nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){if(a.getAttribute('href')[0]==='#'&&!a.dataset.config){setNav(false)}})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&burger.getAttribute('aria-expanded')==='true')setNav(false)});

  window.addEventListener('DOMContentLoaded',init);
  if(document.readyState!=='loading')init();
  var done=false;
  function init(){
    if(done)return;done=true;
    if(reduce||!window.gsap||!window.ScrollTrigger){document.querySelectorAll('.rv').forEach(function(e){e.style.opacity=1;e.style.transform='none'});return}
    gsap.registerPlugin(ScrollTrigger);
    if(window.Lenis){
      lenis=new Lenis({duration:1.1,smoothWheel:true});
      lenis.on('scroll',ScrollTrigger.update);
      gsap.ticker.add(function(t){lenis.raf(t*1000)});
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var h=a.getAttribute('href');if(h.length>1&&!a.dataset.config){var t=document.querySelector(h);if(t){e.preventDefault();lenis.scrollTo(t,{offset:0})}}})});
    }
    // hero: letras suben una a una
    document.querySelectorAll('.ln .solid').forEach(function(s){
      var txt=s.textContent;s.textContent='';
      txt.split('').forEach(function(c){var sp=document.createElement('span');sp.className='ch';sp.textContent=c===' '?'\u00a0':c;sp.setAttribute('aria-hidden','true');s.appendChild(sp)});
    });
    function gaps(){document.querySelectorAll('.ln').forEach(function(l){l.style.setProperty('--gap',(l.querySelector('.solid').offsetWidth+36)+'px')})}
    gaps();addEventListener('resize',gaps);if(document.fonts)document.fonts.ready.then(gaps);
    var tl=gsap.timeline({defaults:{ease:'back.out(1.6)'}});
    tl.fromTo('.hero-kicker',{y:20,opacity:0,rotate:-8},{y:0,opacity:1,rotate:-3,duration:.6})
      .fromTo('.ln .ch',{yPercent:110,opacity:0,rotate:8},{yPercent:0,opacity:1,rotate:0,duration:.7,stagger:.035},'-=.2')
      .fromTo('.ln .echo',{opacity:0},{opacity:1,duration:.8,ease:'power2.out'},'-=.5')
      .fromTo('.float',{scale:.4,opacity:0},{scale:1,opacity:1,duration:.8,stagger:.15},'-=.5')
      .fromTo('.hero-cta .btn,.hero-meta',{y:24,opacity:0},{y:0,opacity:1,duration:.5,stagger:.1,ease:'power2.out'},'-=.4');
    // eco contorneado se desliza al hacer scroll (direcciones alternas)
    document.querySelectorAll('.ln .echo').forEach(function(e,i){
      gsap.fromTo(e,{xPercent:-50+(i%2?12:-12)},{xPercent:-50+(i%2?-12:12),ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    });
    // flotantes con parallax
    gsap.to('.f1',{yPercent:-35,rotate:-14,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    gsap.to('.f2',{yPercent:-55,rotate:14,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
    // aparición
    ScrollTrigger.batch('.rv',{start:'top 90%',once:true,onEnter:function(b){gsap.to(b,{opacity:1,y:0,duration:.8,stagger:.1,ease:'power3.out'})}});
    // fotos de familia: parallax + giro
    gsap.to('.p1',{yPercent:-8,rotate:-6,ease:'none',scrollTrigger:{trigger:'.fam-grid',start:'top bottom',end:'bottom top',scrub:true}});
    gsap.to('.p2',{yPercent:10,rotate:6,ease:'none',scrollTrigger:{trigger:'.fam-grid',start:'top bottom',end:'bottom top',scrub:true}});
    // eco de "La carta"
    gsap.fromTo('.echo2',{xPercent:-62},{xPercent:-38,ease:'none',scrollTrigger:{trigger:'.carta-head',start:'top bottom',end:'bottom top',scrub:true}});
    // cifras
    document.querySelectorAll('[data-count]').forEach(function(el){
      var end=parseFloat(el.dataset.count),o={v:0};
      ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:function(){gsap.to(o,{v:end,duration:1.4,ease:'power2.out',onUpdate:function(){el.textContent=o.v.toFixed(1)}})}});
    });
    ScrollTrigger.create({start:80,onToggle:function(t){document.querySelector('.logo').style.transform=t.isActive?'scale(.88)':'';}});
  }
})();
