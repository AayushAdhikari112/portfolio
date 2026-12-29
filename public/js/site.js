{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=window.siteStill;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- data (edited from /admin) ---------- */
const DATA=JSON.parse($('#data').textContent);
const list=s=>String(s||'').split(',').map(x=>x.trim()).filter(Boolean);
const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
const projects=DATA.projects.map((p,i)=>({t:p.title,c:p.category||'Other',mo:p.date,d:p.description,tags:list(p.tags),lang:p.language,story:[['The problem',p.problem],['My part',p.role],['A key decision',p.decision],['What I would change',p.change]].filter(x=>x[1]),image:p.image,link:p.link,repo:p.repo,k:['bars','line','map','phone','grid','ring'][i%6]}));
const roles=[...DATA.experience.map(r=>({t:r.role,co:r.company,yr:r.period,b:lines(r.description),tags:list(r.tags)})),...DATA.education.map(r=>({t:r.degree,co:r.school,yr:r.period,b:lines(r.description),tags:list(r.tags)}))];
const skills={};DATA.skills.forEach(s=>(skills[s.category||'Other']??=[]).push([s.name,s.description]));
const tools=list(DATA.profile.tools);
const icons=['<circle cx="12" cy="12" r="3"/><path d="M3 12c2-4 5-6 9-6s7 2 9 6c-2 4-5 6-9 6s-7-2-9-6z"/>','<path d="M4 20l4-1 11-11-3-3L5 16z"/>','<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>','<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'];
const steps=DATA.process.map((s,i)=>[s.title,s.description,icons[i%4]]);
const roleWords=list(DATA.profile.roleWords);

/* ---------- hero name ---------- */
const split=(el,d0)=>{const w=el.textContent;el.innerHTML=[...w].map((ch,i)=>`<span style="animation-delay:${d0+i*.04}s">${esc(ch)}</span>`).join('')};
split($('#n1'),.1);split($('#n2'),.3);

/* typed roles */
if(roleWords.length){const el=$('#typed');let wi=0,ci=roleWords[0].length,del=true;el.textContent=roleWords[0];
 if(!RM){const tick=()=>{const w=roleWords[wi];
  if(del){ci--;if(ci<=0){del=false;wi=(wi+1)%roleWords.length}}
  else{ci++;if(ci>=roleWords[wi].length){del=true;el.textContent=roleWords[wi];return setTimeout(tick,1800)}}
  el.textContent=roleWords[wi].slice(0,Math.max(ci,0))||'​';setTimeout(tick,del?40:75)};
  setTimeout(tick,2200)}}

/* marquee */
{const items=list(DATA.profile.marquee);
 const row=items.map(s=>`<span>${esc(s)}</span>`).join('');$('#mq').innerHTML=row+row}

/* ---------- particle monogram ---------- */
{const field=$('#field'),cv=$('#cv'),ctx=cv.getContext('2d');let W=0,H=0,dpr=1,P=[],mouse={x:-9999,y:-9999},raf;
 const build=()=>{dpr=Math.min(devicePixelRatio||1,2);W=field.clientWidth;H=field.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  if(W<1||H<1)return; // hidden, for example in a closed window
  const o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d');
  const fs=Math.min(W*.62,H*.72);g.fillStyle='#000';g.font=`800 ${fs}px "Sofia Sans Condensed", Impact, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(DATA.profile.monogram||'A',W/2,H/2+fs*.04);
  const data=g.getImageData(0,0,W,H).data,gap=Math.max(5,Math.round(W/110));const old=P;P=[];
  for(let y=0;y<H;y+=gap)for(let x=0;x<W;x+=gap){if(data[(y*W+x)*4+3]>128){const q=old[P.length];P.push({hx:x,hy:y,x:q?q.x:Math.random()*W,y:q?q.y:Math.random()*H,vx:0,vy:0,r:gap*.36})}}
  // ambient dots
  for(let i=0;i<70;i++)P.push({hx:Math.random()*W,hy:Math.random()*H,x:Math.random()*W,y:Math.random()*H,vx:0,vy:0,r:1.2,amb:1,ph:Math.random()*6.28});
  if(RM)P.forEach(p=>{p.x=p.hx;p.y=p.hy});};
 const draw=t=>{ctx.clearRect(0,0,W,H);
  for(const p of P){
   let tx=p.hx,ty=p.hy;if(p.amb){tx+=Math.sin(t/1400+p.ph)*14;ty+=Math.cos(t/1700+p.ph)*14}
   const dx=p.x-mouse.x,dy=p.y-mouse.y,d2=dx*dx+dy*dy,R=110;
   if(d2<R*R&&!RM){const d=Math.sqrt(d2)||1,f=(R-d)/R*6;p.vx+=dx/d*f;p.vy+=dy/d*f}
   p.vx+=(tx-p.x)*.06;p.vy+=(ty-p.y)*.06;p.vx*=.82;p.vy*=.82;p.x+=p.vx;p.y+=p.vy;
   const sp=Math.min(Math.hypot(p.vx,p.vy)/6,1);
   ctx.fillStyle=p.amb?'rgba(255,255,255,.45)':(sp>.15?`rgba(13,13,13,${.5+sp*.5})`:'#fff');
   ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1+sp*.6),0,6.283);ctx.fill()}
  raf=requestAnimationFrame(draw)};
 field.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top});
 field.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-9999});
 field.addEventListener('click',e=>{if(RM)return;const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;for(const p of P){const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy)||1;const f=Math.max(0,260-d)/12;p.vx+=dx/d*f;p.vy+=dy/d*f}});
 const heroRO=new ResizeObserver(()=>build());heroRO.observe(field);
 (document.fonts?document.fonts.ready:Promise.resolve()).then(build);
 raf=requestAnimationFrame(draw);
 const visIO=new IntersectionObserver(([en])=>{cancelAnimationFrame(raf);if(en.isIntersecting)raf=requestAnimationFrame(draw)});visIO.observe(field);
}

/* ---------- stats ---------- */
{const S=DATA.stats.map(s=>[parseInt(s.value,10)||0,'',esc(s.label)]);
 $('#stats').innerHTML=S.map(s=>`<div><b data-n="${s[0]}">${s[0]}<sup>${s[1]}</sup></b><span>${s[2]}</span></div>`).join('');
 const statIO=new IntersectionObserver(es=>{es.forEach(en=>{if(!en.isIntersecting||RM)return;statIO.disconnect();$('#abw').classList.add('lit');
  $$('#stats b').forEach(b=>{const n=+b.dataset.n,sup=b.querySelector('sup').outerHTML,t0=performance.now();const f=t=>{const k=Math.min((t-t0)/1400,1),v=Math.round(n*(1-(1-k)**3));b.innerHTML=v+sup;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})})},{threshold:.4});
 statIO.observe($('#stats'))}

/* ---------- covers ---------- */
const cover=(k,seed)=>{const A='#d41451',K='#080808',Wt='#ffffff';let s='';
 const bg=[A,K,'#cdcbca',A,K,'#cdcbca'][seed%6],fg=bg===A?Wt:A,ln=bg==='#cdcbca'?K:Wt;
 if(k==='bars'){s=[40,62,48,80,70,96,88].map((h,i)=>`<rect x="${70+i*62}" y="${300-h*2.2}" width="38" height="${h*2.2}" rx="6" fill="${i===5?ln:fg}" opacity="${i===5?1:.9}"/>`).join('')+`<rect x="60" y="40" width="200" height="22" rx="11" fill="${ln}" opacity=".9"/><rect x="60" y="74" width="120" height="14" rx="7" fill="${ln}" opacity=".4"/>`}
 if(k==='map'){s=`<path d="M-20 260 C 120 200, 160 320, 280 230 S 460 120, 620 170" fill="none" stroke="${ln}" stroke-width="3" opacity=".35"/><path d="M40 300 C 140 250, 200 140, 300 150 S 450 80, 540 60" fill="none" stroke="${fg}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 22"/><circle cx="40" cy="300" r="16" fill="${fg}"/><circle cx="540" cy="60" r="22" fill="${ln}"/><circle cx="540" cy="60" r="8" fill="${bg}"/><path d="M0 330 L140 200 L230 280 L340 150 L460 250 L600 120 L600 375 L0 375z" fill="${ln}" opacity=".12"/>`}
 if(k==='ring'){s=`<circle cx="300" cy="188" r="120" fill="none" stroke="${ln}" stroke-opacity=".15" stroke-width="34"/><circle cx="300" cy="188" r="120" fill="none" stroke="${fg}" stroke-width="34" stroke-dasharray="520 1000" transform="rotate(-90 300 188)" stroke-linecap="round"/><circle cx="300" cy="188" r="66" fill="${ln}" opacity=".92"/><circle cx="90" cy="70" r="26" fill="${fg}" opacity=".6"/><circle cx="520" cy="310" r="40" fill="${fg}" opacity=".35"/>`}
 if(k==='grid'){for(let r=0;r<4;r++)for(let c=0;c<6;c++){const i=r*6+c,x=60+c*84,y=50+r*72,t=(i*7)%5;s+=t===0?`<circle cx="${x+30}" cy="${y+28}" r="26" fill="${fg}"/>`:t===1?`<rect x="${x}" y="${y}" width="60" height="56" rx="14" fill="${ln}" opacity=".85"/>`:t===2?`<rect x="${x}" y="${y+18}" width="60" height="20" rx="10" fill="${fg}" opacity=".7"/>`:`<rect x="${x}" y="${y}" width="60" height="56" rx="6" fill="none" stroke="${ln}" stroke-opacity=".4" stroke-width="2"/>`}}
 if(k==='phone'){s=`<rect x="220" y="24" width="160" height="330" rx="28" fill="${ln}"/><rect x="232" y="44" width="136" height="290" rx="16" fill="${bg}"/>`+[0,1,2,3].map(i=>`<rect x="246" y="${64+i*62}" width="${i===1?108:92}" height="44" rx="12" fill="${i===1?fg:ln}" opacity="${i===1?1:.2}"/>`).join('')+`<circle cx="130" cy="120" r="44" fill="${fg}" opacity=".5"/><circle cx="480" cy="270" r="56" fill="${fg}" opacity=".35"/>`}
 if(k==='line'){s=`<path d="M40 300 L120 250 L190 270 L270 180 L340 200 L420 110 L500 130 L570 60" fill="none" stroke="${fg}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="M40 300 L120 250 L190 270 L270 180 L340 200 L420 110 L500 130 L570 60 L570 375 L40 375z" fill="${fg}" opacity=".18"/>`+[1,2,3,4].map(i=>`<line x1="20" x2="580" y1="${i*75}" y2="${i*75}" stroke="${ln}" stroke-opacity=".12"/>`).join('')+`<circle cx="420" cy="110" r="12" fill="${ln}"/>`}
 return `<svg viewBox="0 0 600 375" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="600" height="375" fill="${bg}"/>${s}</svg>`};

const art=(p,i)=>p.image?`<img src="${esc(p.image)}" alt="">`:cover(p.k,i);

/* ---------- work grid ---------- */
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M9 7h8v8"/></svg>';
$('#grid').innerHTML=projects.map((p,i)=>`<button class="card" data-c="${esc(p.c)}" data-i="${i}" aria-label="Open project: ${esc(p.t)}"><div class="cov">${art(p,i)}</div><div class="cb"><div class="meta"><span>${esc(p.c)}</span><span>${esc(p.mo)}</span></div><h3>${esc(p.t)}${arrow}</h3><p class="muted">${esc(p.d)}</p><div class="tags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div></div></button>`).join('');
{const cats=['All',...new Set(projects.map(p=>p.c))];
 $('#chips').innerHTML=cats.map(c=>`<button class="chip" aria-pressed="${c==='All'}" data-c="${esc(c)}">${esc(c)}<small>${c==='All'?projects.length:projects.filter(p=>p.c===c).length}</small></button>`).join('');
 $('#chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;$$('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('.card').forEach((cd,i)=>{const show=b.dataset.c==='All'||cd.dataset.c===b.dataset.c;cd.classList.toggle('out',!show);cd.classList.remove('enter');if(show){void cd.offsetWidth;cd.style.animationDelay=(i*.05)+'s';cd.classList.add('enter')}})})}
// tilt
if(!RM&&matchMedia('(hover:hover)').matches)$$('.card').forEach(cd=>{cd.addEventListener('pointermove',e=>{const r=cd.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;cd.style.transform=`perspective(900px) rotateX(${-y*6}deg) rotateY(${x*8}deg) translateY(-6px)`});cd.addEventListener('pointerleave',()=>cd.style.transform='')});

/* ---------- case modal ---------- */
const dlg=$('#case');let cur=0;
const openCase=i=>{cur=(i+projects.length)%projects.length;const p=projects[cur];
 fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({project:p.t}),keepalive:true}).catch(()=>{});
 $('#sheet').innerHTML=`<div class="cov">${art(p,cur)}</div><div class="sh"><div class="top2"><div><p class="muted">${esc(p.c)}${p.mo?', last updated '+esc(p.mo):''}</p><h2 style="margin-top:6px">${esc(p.t)}</h2></div><div class="tags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div></div>
 <p style="font-size:19px;max-width:62ch">${esc(p.d)}</p>
 ${p.story.length?`<div class="story">${p.story.map(([h,t])=>`<div><h4>${h}</h4><p>${esc(t)}</p></div>`).join('')}</div>`:''}
 <div class="cols">${p.lang?`<div><h4>Main language</h4><p>${esc(p.lang)}</p></div>`:''}${p.repo?`<div><h4>Code</h4><p><a href="${esc(p.repo)}" target="_blank" rel="noopener">View repository</a></p></div>`:''}${p.link?`<div><h4>Live site</h4><p><a href="${esc(p.link)}" target="_blank" rel="noopener">Open the site</a></p></div>`:''}</div>
 <p><a href="/projects/${esc(String(p.t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''))}">Open as its own page</a></p>
 <div class="nav2"><button class="btn" id="pv">← ${esc(projects[(cur+projects.length-1)%projects.length].t)}</button><button class="btn p" id="nx">${esc(projects[(cur+1)%projects.length].t)} →</button></div></div>`;
 if(!dlg.open)dlg.showModal();$('#sheet').scrollTop=0;
 requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.met b').forEach(b=>b.style.width=b.dataset.w+'%')));
 $('#pv').onclick=()=>openCase(cur-1);$('#nx').onclick=()=>openCase(cur+1)};
$('#grid').addEventListener('click',e=>{const c=e.target.closest('.card');if(c)openCase(+c.dataset.i)});
$('#cx').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener('keydown',e=>{if(e.key==='ArrowRight')openCase(cur+1);if(e.key==='ArrowLeft')openCase(cur-1)});

/* ---------- experience ---------- */
{$('#roles').innerHTML=roles.map((r,i)=>`<div class="rl${i===0?' open':''}" data-i="${i}"><button aria-expanded="${i===0}" id="rb${i}"><h3>${esc(r.t)}<span class="co">${esc(r.co)}</span></h3><span class="yr">${esc(r.yr)}</span><span class="pl"></span></button><div class="rb"><div><ul>${r.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="tags">${r.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div></div></div></div>`).join('');
 $('#roles').addEventListener('click',e=>{const b=e.target.closest('.rl>button');if(!b)return;const r=b.parentElement,on=!r.classList.contains('open');r.classList.toggle('open',on);b.setAttribute('aria-expanded',on)})}

/* ---------- skills ---------- */
{const seg=$('#seg'),cats=Object.keys(skills);
 seg.insertAdjacentHTML('beforeend',cats.map((c,i)=>`<button role="tab" id="tab-${i}" aria-selected="${i===0}">${esc(c)}</button>`).join(''));
 const show=c=>{$$('#seg button').forEach(b=>b.setAttribute('aria-selected',b.textContent===c));const b=$('#tab-'+cats.indexOf(c)),th=$('#thumb');th.style.left=b.offsetLeft+'px';th.style.width=b.offsetWidth+'px';th.style.top=b.offsetTop+'px';th.style.height=b.offsetHeight+'px';
  $('#bars').innerHTML=skills[c].map((s,i)=>`<div class="sr" style="animation-delay:${i*.08}s"><h3>${esc(s[0])}</h3><p class="muted">${esc(s[1]||'')}</p></div>`).join('')};
 seg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.textContent)});
 seg.addEventListener('keydown',e=>{if(!/Arrow(Left|Right)/.test(e.key))return;const i=cats.indexOf($('#seg [aria-selected=true]').textContent),n=cats[(i+(e.key==='ArrowRight'?1:cats.length-1))%cats.length];show(n);$('#tab-'+cats.indexOf(n)).focus()});
 $('#tools').innerHTML=tools.map(t=>`<span>${esc(t)}</span>`).join('');
 if(cats.length)show(cats[0]);const segRO=new ResizeObserver(()=>{const b=$('#seg [aria-selected=true]');if(!b)return;const th=$('#thumb');th.style.left=b.offsetLeft+'px';th.style.width=b.offsetWidth+'px';th.style.top=b.offsetTop+'px';th.style.height=b.offsetHeight+'px'});segRO.observe(seg)}

/* ---------- process ---------- */
if($('#steps')){$('#steps').insertAdjacentHTML('beforeend',steps.map((s,i)=>`<div class="st${i===0?' on':''}" data-i="${i}" tabindex="0"><span class="dot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${s[2]}</svg></span><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></div>`).join(''));
 const set=i=>{if(!steps[i])return;$$('.st').forEach((s,j)=>s.classList.toggle('on',j<=i));const st=$$('.st')[i];$('#fill').style.width=(st.offsetLeft+28)+'px'};
 let auto=0,timer;const go=()=>{set(auto);auto=(auto+1)%steps.length};
 $$('.st').forEach(s=>{const i=+s.dataset.i;['pointerenter','focus','click'].forEach(ev=>s.addEventListener(ev,()=>{clearInterval(timer);set(i)}))});
 set(0);if(!RM)timer=setInterval(go,2200)}


/* ---------- contact ---------- */
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2400)};
const copyMail=async()=>{try{await navigator.clipboard.writeText($('#mailT').textContent);toast('Email address copied')}catch(e){toast('Copy blocked. The address is shown on the page')}};
$('#copy')?.addEventListener('click',copyMail);
$('#form').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,n=f.name.value.trim(),m=f.msg.value.trim(),em=f.email.value.trim();
 if(!n||!m||!/^\S+@\S+\.\S+$/.test(em)){toast('Add your name, a valid email and a message');return}
 try{const res=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:n,email:em,message:`[${f.b.value}] ${m}`,company:f.company.value})});
  const body=await res.json();if(!res.ok)throw new Error(body.error);
  f.reset();f.classList.add('sent');$('#ok').textContent=`Thanks, ${n}. Your message was sent.`}catch(err){toast(err.message||'Could not send. Try again.')}});

/* ---------- ask about a service: fill in the form ---------- */
{let filled='';$$('.ask').forEach(b=>b.addEventListener('click',()=>{const f=$('#form'),name=b.dataset.service;
  const kind=/video/i.test(name)?'Video editing':'Freelance project';
  $$('input[name=b]').forEach(r=>r.checked=r.value===kind);
  // Never overwrite something the visitor typed.
  if(!f.msg.value.trim()||f.msg.value===filled){filled=`I’m interested in ${name}. `;f.msg.value=filled}
  $('#contact').scrollIntoView({behavior:RM?'auto':'smooth'});
  if(matchMedia('(pointer:fine)').matches)f.elements.name.focus({preventScroll:true})}))}

/* ---------- nav, progress, cursor, magnetic ---------- */
{const pr=$('#prog');addEventListener('scroll',()=>{const h=document.documentElement;pr.style.transform=`scaleX(${h.scrollTop/(h.scrollHeight-h.clientHeight||1)})`},{passive:true});
 const navIO=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)$$('.links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+en.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
 $$('section[id]').forEach(s=>navIO.observe(s));
 $('#toTop').addEventListener('click',()=>scrollTo({top:0,behavior:RM?'auto':'smooth'}));
 const c=$('#cur');let cx=0,cy=0,tx=0,ty=0;
 if(matchMedia('(pointer:fine)').matches&&!RM){addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;c.classList.toggle('big',!!e.target.closest('a,button,.st,label'))});const loop=()=>{cx+=(tx-cx)*.2;cy+=(ty-cy)*.2;c.style.transform=`translate(${cx}px,${cy}px)`;requestAnimationFrame(loop)};loop()}
 if(!RM)$$('.mag').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')})}

/* clock */
{const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kathmandu',hour:'2-digit',minute:'2-digit',second:'2-digit'});const tk=()=>$('#clock').textContent=fmt.format(new Date());tk();setInterval(tk,1000)}

/* ---------- command palette ---------- */
{const pal=$('#pal'),q=$('#pq'),ul=$('#pl');let sel=0,list=[];
 const acts=[...[['About','about'],['Projects','work'],['Services','services'],['Education and experience','experience'],['Skills','skills'],['Process','process'],['Contact','contact']].filter(([,id])=>document.getElementById(id)).map(([s,id])=>({l:s,h:'Section',f:()=>$('#'+id).scrollIntoView({behavior:RM?'auto':'smooth'})})),
  ...projects.map((p,i)=>({l:p.t,h:'Project',f:()=>openCase(i)})),{l:'Copy email address',h:'Action',f:copyMail},{l:'Back to top',h:'Action',f:()=>scrollTo({top:0})}];
 const render=()=>{const s=q.value.toLowerCase();list=acts.filter(a=>a.l.toLowerCase().includes(s));sel=Math.min(sel,Math.max(list.length-1,0));
  ul.innerHTML=list.length?list.map((a,i)=>`<li class="${i===sel?'on':''}" data-i="${i}">${esc(a.l)}<small>${a.h}</small></li>`).join(''):'<li>No matches</li>'};
 const run=i=>{const a=list[i];if(!a)return;pal.close();setTimeout(a.f,60)};
 const open=()=>{q.value='';sel=0;render();pal.showModal();if(matchMedia('(pointer:fine)').matches)q.focus()};
 $('#openPal').addEventListener('click',open);
 addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal.open?pal.close():open()}});
 q.addEventListener('input',()=>{sel=0;render()});
 q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){sel=(sel+1)%list.length;render();e.preventDefault()}if(e.key==='ArrowUp'){sel=(sel-1+list.length)%list.length;render();e.preventDefault()}if(e.key==='Enter')run(sel)});
 ul.addEventListener('click',e=>{const li=e.target.closest('li[data-i]');if(li)run(+li.dataset.i)});
 pal.addEventListener('click',e=>{if(e.target===pal)pal.close()})}
}
