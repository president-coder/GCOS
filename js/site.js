/* Interactive extras: count-up stats, globe language buttons, live search, back-to-top */
document.addEventListener('DOMContentLoaded',()=>{
 /* Stats: the real numbers are in the HTML. The count-up is decoration only (skipped for reduced motion);
    screen readers get the number from aria-label, never the moving digits. */
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const nums=document.querySelectorAll('.num');
 if(nums.length&&!calm&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
   const el=e.target,n=+el.dataset.n,suf=el.dataset.suf||'',fin=el.textContent,t0=performance.now();
   el.setAttribute('aria-label',fin);
   const step=t=>{const p=Math.min(1,(t-t0)/1400);el.textContent=p>=1?fin:Math.round(n*(1-Math.pow(1-p,3))).toLocaleString('en');if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.5});
   nums.forEach(n=>{const r=n.getBoundingClientRect();if(r.top>innerHeight)io.observe(n)})}
 /* Globe: the buttons under it switch the site language (six supported languages).
    The globe itself slowly highlights its words as decoration; that never changes the language. */
 const words=[...document.querySelectorAll('.globe .gl')],box=document.getElementById('gchips');
 if(box){
   const mark=()=>box.querySelectorAll('.chip').forEach((c,i)=>{c.classList.toggle('on',i===L);c.setAttribute('aria-pressed',i===L)});
   box.querySelectorAll('.chip').forEach((b,i)=>{const l=LANGS[i];
     b.onclick=()=>{setLang(i);mark()};
     const w=words.find(x=>x.dataset.lang===l[1]);if(w){w.style.cursor='pointer';w.onclick=b.onclick}});
   mark();const lg=document.getElementById('lg');if(lg)lg.addEventListener('change',mark);
   let i=0;if(!calm)setInterval(()=>{if(box.matches(':hover'))return;words.forEach(x=>x.classList.remove('hl'));words[i%words.length].classList.add('hl');i++},2600)}
 function filt(inp,sel,chipsSel){const q=document.getElementById(inp);if(!q)return;
   const run=()=>{const v=q.value.toLowerCase().trim(),c=document.querySelector(chipsSel+'.on');const cat=c?c.dataset.cat:'';let n=0;
     document.querySelectorAll(sel).forEach(x=>{const ok=(!v||x.textContent.toLowerCase().includes(v))&&(!cat||x.dataset.cat===cat);x.style.display=ok?'':'none';if(ok)n++});
     const e=document.getElementById('empty');if(e)e.style.display=n?'none':'block'};
   q.oninput=run;document.querySelectorAll(chipsSel).forEach(c=>c.onclick=()=>{const was=c.classList.contains('on');document.querySelectorAll(chipsSel).forEach(x=>x.classList.remove('on'));if(!was)c.classList.add('on');run()});
   window.afterApply=run}
 filt('tq','#tipgrid .card','.nochip');
 const top=document.getElementById('top');
 if(top){addEventListener('scroll',()=>top.style.display=scrollY>500?'block':'none');top.onclick=()=>scrollTo({top:0})}
});
