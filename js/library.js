/* Resource Library: renders sections from js/resources-data.js, plus Admin add/edit tools */
(function(){
const {esc,chips,cards,section,path}=window.LibRender;
const KEY='gcs_res_override',BASE=window.RESOURCES;
let D;
function load(){D={version:BASE.version,sections:JSON.parse(JSON.stringify(BASE.sections))};
  try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.base===BASE.version&&Array.isArray(o.sections)){D.sections=o.sections;D.local=true}}catch(e){}}
function save(){D.local=true;try{localStorage.setItem(KEY,JSON.stringify({base:D.version,sections:D.sections}))}catch(e){}}
const $=id=>document.getElementById(id);
const ROOT=document.body.dataset.root||'';
const retr=()=>{if(typeof apply==='function')apply()};

/* ---------- Library index ---------- */
let q='',cat='';
function renderLib(){
 const grid=$('libgrid');if(!grid)return;
 $('libchips').innerHTML=chips(D,cat);
 grid.innerHTML=cards(D,ROOT);
 document.querySelectorAll('.fc').forEach(c=>c.onclick=()=>{cat=cat===c.dataset.cat?'':c.dataset.cat;renderLib()});
 filter();
}
function filter(){let n=0;document.querySelectorAll('.rc').forEach(c=>{const ok=(!q||c.dataset.hay.includes(q))&&(!cat||c.dataset.cat===cat);c.style.display=ok?'':'none';if(ok)n++});
 const e=$('empty');if(e)e.style.display=n?'none':'block'}

/* ---------- Section page ----------
   resources/<slug>.html already contains the collection (built by tools/build.js); it is redrawn here only
   for admins (Edit links) or when this browser holds unpublished admin changes.
   resource.html?s=<slug> is the old address: it forwards to the built page. */
function renderSec(){
 const root=$('secroot');if(!root)return;
 const qs=new URLSearchParams(location.search).get('s'),slug=qs||document.body.dataset.slug;
 const i=D.sections.findIndex(s=>s.slug===slug);
 if(qs){if(i>=0){location.replace(path(D.sections[i]));return}
   root.innerHTML='<section><div class="wrap"><h1>Not found</h1><p><a href="resources.html">← Back to the Resource Library</a></p></div></section>';return}
 if(i<0)return;
 const adm=Auth.isAdmin();if(!adm&&!D.local)return;
 root.innerHTML=section(D,i,ROOT,adm);
 retr();
}

/* ---------- Admin tools ---------- */
function secOpts(){return D.sections.map((s,i)=>`<option value="${esc(s.slug)}">${i+1}. ${esc(s.title)}</option>`).join('')}
function msg(t,err){const m=$('amsg');m.className='msg '+(err?'err':'ok');m.style.display='block';m.textContent=t}
const SAVED='Saved in this browser. To show it to everyone, click “Download updated resource file” and upload that file to GitHub in the js folder (replace resources-data.js).';
function admin(){
 const box=$('admin');if(!box||!Auth.isAdmin())return;
 box.innerHTML=`<section class="admin" id="adminsec"><div class="wrap"><h2>Admin tools</h2>
 <div class="chips" style="justify-content:flex-start;margin:0 0 14px"><button class="chip on" type="button" data-tab="add">Add Resource</button><button class="chip" type="button" data-tab="edit">Edit Resource</button></div>
 <form id="fadd" class="panel afrm"><h3>Add Resource</h3>
  <label>Section<select id="a_sec">${secOpts()}</select></label>
  <label>Title<input id="a_t" required></label>
  <label>Description<textarea id="a_d" rows="3"></textarea></label>
  <label>Link (web address, optional)<input id="a_u" type="url" placeholder="https://"></label>
  <button class="btn solid" type="submit">Add Resource</button></form>
 <form id="fedit" class="panel afrm" hidden><h3>Edit Resource</h3>
  <label>Section<select id="e_sec">${secOpts()}</select></label>
  <label>Resource<select id="e_it"></select></label>
  <label>Title<input id="e_t" required></label>
  <label>Description<textarea id="e_d" rows="3"></textarea></label>
  <label>Link (web address, optional)<input id="e_u" placeholder="https://"></label>
  <button class="btn solid" type="submit">Save changes</button></form>
 <div class="adminbar"><button class="btn solid" id="dl" type="button">Download updated resource file</button><button class="btn ghost" id="dc" type="button">Discard changes in this browser</button></div>
 <p class="note">Changes are saved in this browser first. They become visible to all visitors only after you upload the downloaded <code>resources-data.js</code> file to the <code>js</code> folder on GitHub.</p>
 <div id="amsg" class="msg ok" role="status" style="display:none"></div></div></section>`;
 const sec=slug=>D.sections.find(s=>s.slug===slug);
 const fillItems=(sel)=>{const s=sec($('e_sec').value);$('e_it').innerHTML=s.items.map(x=>`<option value="${esc(x.id)}">${esc(x.title)}</option>`).join('');fillEdit()};
 const fillEdit=()=>{const s=sec($('e_sec').value),it=s&&s.items.find(x=>x.id===$('e_it').value);
   $('e_t').value=it?it.title:'';$('e_d').value=it?it.desc||'':'';$('e_u').value=it?it.url||'':''};
 const tab=t=>{$('fadd').hidden=t!=='add';$('fedit').hidden=t!=='edit';box.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===t))};
 box.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
 $('e_sec').onchange=fillItems;$('e_it').onchange=fillEdit;fillItems();
 $('fadd').onsubmit=e=>{e.preventDefault();const s=sec($('a_sec').value);
   s.items.push({id:'n'+Date.now().toString(36),title:$('a_t').value.trim(),desc:$('a_d').value.trim(),url:$('a_u').value.trim()});
   save();renderLib();$('fadd').reset();fillItems();msg('Resource added to “'+s.title+'”. '+SAVED)};
 $('fedit').onsubmit=e=>{e.preventDefault();const s=sec($('e_sec').value),it=s.items.find(x=>x.id===$('e_it').value);if(!it)return;
   it.title=$('e_t').value.trim();it.desc=$('e_d').value.trim();it.url=$('e_u').value.trim();
   save();renderLib();fillItems();$('e_it').value=it.id;fillEdit();msg('Resource updated. '+SAVED)};
 $('dl').onclick=()=>{const out='/* Resource Library data. Replace js/resources-data.js on GitHub with this file. */\nwindow.RESOURCES='+JSON.stringify({version:Date.now(),sections:D.sections},null,1)+';\n';
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out],{type:'text/javascript'}));a.download='resources-data.js';document.body.appendChild(a);a.click();a.remove();
   msg('File downloaded. Upload it to GitHub in the js folder (replace resources-data.js) to publish your changes.')};
 $('dc').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}load();renderLib();admin();msg('Changes in this browser were discarded.')};
 const id=new URLSearchParams(location.search).get('edit');
 if(id){const s=D.sections.find(s=>s.items.some(x=>x.id===id));if(s){tab('edit');$('e_sec').value=s.slug;fillItems();$('e_it').value=id;fillEdit();setTimeout(()=>$('adminsec').scrollIntoView(),50)}}
}

document.addEventListener('DOMContentLoaded',()=>{
 load();
 const qi=$('q');if(qi)qi.oninput=()=>{q=qi.value.toLowerCase().trim();filter()};
 renderLib();renderSec();admin();retr();
});
})();
