document.addEventListener('DOMContentLoaded', () => {

  const hasGSAP = typeof gsap !== 'undefined';
  const hasST = typeof ScrollTrigger !== 'undefined';
  if(hasGSAP && hasST) gsap.registerPlugin(ScrollTrigger);

  /* ---------- custom cursor ---------- */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
  if(matchMedia('(hover:hover)').matches){
    window.addEventListener('mousemove', e=>{ mx=e.clientX; my=e.clientY; dot.style.left=mx+'px'; dot.style.top=my+'px'; });
    (function loop(){ rx+=(mx-rx)*0.18; ry+=(my-ry)*0.18; ring.style.left=rx+'px'; ring.style.top=ry+'px'; requestAnimationFrame(loop); })();
    document.querySelectorAll('a,button,.skill-card,.proj-card,input,textarea').forEach(el=>{
      el.addEventListener('mouseenter',()=>ring.classList.add('grow'));
      el.addEventListener('mouseleave',()=>ring.classList.remove('grow'));
    });
  } else { document.body.classList.add('no-custom-cursor'); }

  /* ---------- preloader ---------- */
  const pre = document.getElementById('preloader');
  const fill = document.getElementById('preFill');
  const preSpan = document.querySelector('#preName span');
  if(hasGSAP){
    gsap.set(preSpan,{y:'110%'});
    gsap.to(preSpan,{y:'0%',duration:.9,delay:.2,ease:'power3.out'});
    gsap.to(fill,{width:'100%',duration:1.5,delay:.3,ease:'power2.inOut'});
  } else {
    preSpan.style.transition='transform .9s ease .2s';
    requestAnimationFrame(()=>{ preSpan.style.transform='translateY(0%)'; });
    fill.style.transition='width 1.5s ease .3s';
    requestAnimationFrame(()=>{ fill.style.width='100%'; });
  }
  let heroStarted=false;
  function finishPreload(){
    pre.classList.add('done');
    document.body.style.overflow='auto';
    if(!heroStarted){ heroStarted=true; runHeroIn(); }
  }
  window.addEventListener('load', ()=>{ setTimeout(finishPreload,1500); });
  setTimeout(()=>{ if(!pre.classList.contains('done')) finishPreload(); },3200);

  /* ---------- hero entrance ---------- */
  function runHeroIn(){
    if(hasGSAP){
      gsap.to('.hero h1 .line span',{y:'0%',duration:1,stagger:.12,ease:'power4.out',delay:.1});
      gsap.to('.hero .reveal',{opacity:1,y:0,duration:.9,stagger:.12,delay:.5,ease:'power3.out'});
    } else {
      document.querySelectorAll('.hero h1 .line span').forEach((s,i)=>{
        s.style.transition='transform .8s ease '+(i*0.12)+'s'; s.style.transform='translateY(0%)';
      });
      document.querySelectorAll('.hero .reveal').forEach((s,i)=>{
        setTimeout(()=>s.classList.add('in'), 400+i*120);
      });
    }
  }

  /* ---------- nav overlay ---------- */
  const overlay = document.getElementById('overlay');
  const menuOpen = document.getElementById('menuOpen');
  const menuClose = document.getElementById('menuClose');
  const setOverlayState = (isOpen) => {
    overlay.classList.toggle('open', isOpen);
    overlay.setAttribute('aria-hidden', String(!isOpen));
    if(menuOpen) menuOpen.setAttribute('aria-expanded', String(isOpen));
  };
  if(menuOpen) menuOpen.addEventListener('click',()=>setOverlayState(true));
  if(menuClose) menuClose.addEventListener('click',()=>setOverlayState(false));
  document.querySelectorAll('.ovlink').forEach(a=>a.addEventListener('click',()=>setOverlayState(false)));
  setOverlayState(false);

  /* ---------- theme toggle ---------- */
  const themeToggle = document.getElementById('themeToggle');
  const progressBar = document.getElementById('scrollProgress');
  const savedTheme = localStorage.getItem('portfolio-theme') || 'light';
  const applyTheme = (theme) => {
    document.body.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    if(themeToggle){
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
      themeToggle.querySelector('.theme-toggle__icon').textContent = theme === 'dark' ? '☾' : '☀︎';
    }
  };
  applyTheme(savedTheme);
  if(themeToggle){
    themeToggle.addEventListener('click', ()=>{
      const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('portfolio-theme', nextTheme);
      applyTheme(nextTheme);
    });
  }
  const updateScrollProgress = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const percent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    if(progressBar) progressBar.style.width = `${Math.min(percent, 100)}%`;
  };
  window.addEventListener('scroll', updateScrollProgress, {passive:true});
  updateScrollProgress();

  /* ---------- scroll reveals ---------- */
  function wireReveal(el){
    if(el.closest('.hero')) return;
    if(hasGSAP && hasST){
      gsap.to(el,{opacity:1,y:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%'}});
    } else if('IntersectionObserver' in window){
      const io = new IntersectionObserver((entries)=>{
        entries.forEach(en=>{ if(en.isIntersecting){ el.classList.add('in'); io.unobserve(el); } });
      },{threshold:.15});
      io.observe(el);
    } else { el.classList.add('in'); }
  }
  document.querySelectorAll('.reveal').forEach(wireReveal);

  if(hasGSAP){
    gsap.utils.toArray('.section-title').forEach(t=>{
      gsap.from(t,{opacity:0,y:26,duration:1,ease:'power3.out',scrollTrigger:{trigger:t,start:'top 90%'}});
    });
  }

  /* ---------- counters ---------- */
  function wireCounter(el){
    const target = +el.dataset.count;
    const run = () => {
      if(hasGSAP){
        let obj={v:0};
        gsap.to(obj,{v:target,duration:1.6,ease:'power2.out',onUpdate:()=>{ el.childNodes[0].nodeValue = Math.round(obj.v); }});
      } else {
        let start=null;
        function step(ts){ if(!start) start=ts; const p=Math.min((ts-start)/1200,1);
          el.childNodes[0].nodeValue = Math.round(target*(1-Math.pow(1-p,3))); if(p<1) requestAnimationFrame(step); }
        requestAnimationFrame(step);
      }
    };
    if(hasGSAP && hasST){
      ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:run});
    } else if('IntersectionObserver' in window){
      const io = new IntersectionObserver((entries)=>{ entries.forEach(en=>{ if(en.isIntersecting){ run(); io.unobserve(el); } }); },{threshold:.4});
      io.observe(el);
    } else { run(); }
  }
  document.querySelectorAll('.num[data-count]').forEach(wireCounter);

  /* ---------- skill bars fill on view ---------- */
  function wireBar(bar){
    const go = () => { bar.style.width = bar.dataset.w+'%'; };
    if(hasGSAP && hasST){ ScrollTrigger.create({trigger:bar,start:'top 92%',once:true,onEnter:go}); }
    else if('IntersectionObserver' in window){
      const io = new IntersectionObserver((entries)=>{ entries.forEach(en=>{ if(en.isIntersecting){ go(); io.unobserve(bar); } }); },{threshold:.3});
      io.observe(bar);
    } else { go(); }
  }
  document.querySelectorAll('.skill-bar i').forEach(wireBar);

  /* ---------- marquee content ---------- */
  const techs = ['Flutter','Dart','Firebase','Hive DB','Python','Java','Bloc','Provider','Git','GitHub','REST APIs','C'];
  const track = document.getElementById('marqueeTrack');
  const build = () => techs.map(t=>`<span><i></i>${t}</span>`).join('');
  if(track) track.innerHTML = build() + build();

  /* ---------- skills grid content ---------- */
  const skills = [
    {n:'Flutter',w:92,ic:'FL'},{n:'Dart',w:90,ic:'DT'},{n:'Firebase',w:85,ic:'FB'},
    {n:'Hive Database',w:82,ic:'HV'},{n:'Bloc',w:86,ic:'BL'},{n:'Provider',w:84,ic:'PR'},
    {n:'REST APIs',w:88,ic:'API'},{n:'Python',w:78,ic:'PY'},{n:'Java',w:74,ic:'JV'},
    {n:'C',w:68,ic:'C'},{n:'Git & GitHub',w:86,ic:'GIT'},{n:'Mobile App Dev',w:90,ic:'APP'}
  ];
  const grid = document.getElementById('skillsGrid');
  if(grid){
    grid.innerHTML = skills.map(s=>`
      <div class="skill-card reveal">
        <div class="skill-ic">${s.ic}</div>
        <div class="skill-name">${s.n}</div>
        <div class="skill-bar"><i data-w="${s.w}"></i></div>
        <span class="skill-pct">Proficiency — ${s.w}%</span>
      </div>`).join('');
    // re-run reveal + bar observers for injected nodes
    grid.querySelectorAll('.reveal').forEach(wireReveal);
    grid.querySelectorAll('.skill-bar i').forEach(wireBar);
    grid.querySelectorAll('.skill-card').forEach(el=>{
      el.addEventListener('mouseenter',()=>ring.classList.add('grow'));
      el.addEventListener('mouseleave',()=>ring.classList.remove('grow'));
    });
  }

  /* ---------- hero parallax on mouse ---------- */
  const visual = document.querySelector('.hero-visual');
  if(visual && hasGSAP){
    document.querySelector('.hero').addEventListener('mousemove', e=>{
      const r = visual.getBoundingClientRect();
      const dx = (e.clientX - (r.left+r.width/2))/r.width;
      const dy = (e.clientY - (r.top+r.height/2))/r.height;
      gsap.to('.phone',{x:dx*18,y:dy*14,rotateZ:dx*3,duration:.6,ease:'power2.out'});
      gsap.to('.code-chip',{x:dx*-14,y:dy*-10,duration:.6,ease:'power2.out'});
      gsap.to('.stat-chip',{x:dx*22,y:dy*16,duration:.6,ease:'power2.out'});
    });
  }

  /* ---------- project filtering ---------- */
  const filterButtons = document.querySelectorAll('.proj-filter');
  function applyFilter(tag){
    document.querySelectorAll('.proj-card').forEach(card=>{
      const tags = (card.dataset.tags||'').split(',').map(t=>t.trim().toLowerCase());
      if(tag==='all' || tags.includes(tag)){
        card.classList.remove('is-hidden');
      } else {
        card.classList.add('is-hidden');
      }
    });
  }
  filterButtons.forEach(btn=>btn.addEventListener('click',()=>{
    filterButtons.forEach(b=>b.classList.remove('btn-primary'));
    btn.classList.add('btn-primary');
    applyFilter(btn.dataset.filter);
  }));

  /* ---------- contact form ---------- */
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  if(form){
    form.addEventListener('submit', e=>{
      e.preventDefault();
      const name=document.getElementById('fname').value.trim();
      const email=document.getElementById('femail').value.trim();
      const subject=document.getElementById('fsubject').value.trim();
      const msg=document.getElementById('fmessage').value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      note.classList.remove('error','success');
      if(!name || !emailOk || !msg){
        note.classList.add('error');
        note.textContent = 'Please provide your name, a valid email, and a message.';
        if(hasGSAP){ gsap.fromTo(form,{x:-6},{x:0,duration:.4,ease:'elastic.out(1,.4)'}); }
        return;
      }
      // prepare mailto as fallback; show friendly success UI
      const mailtoLink = `mailto:mahinkaruppusamy2006@gmail.com?subject=${encodeURIComponent(subject || 'Portfolio enquiry')}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${msg}`)}`;
      // open mail client
      window.location.href = mailtoLink;
      note.classList.add('success');
      note.textContent = 'Success — your mail client should open with the message prepared.';
      form.reset();
    });
  }

});
