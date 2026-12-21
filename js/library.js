/* Resource Library: renders sections from js/resources-data.js, plus Admin add/edit tools */
(function(){
const {esc,safe,chips,cards,section,path}=window.LibRender;
const KEY='gcs_res_override',BASE=window.RESOURCES;
let D;
function load(){D={version:BASE.version,sections:JSON.parse(JSON.stringify(BASE.sections))};
  if(Auth.canPublish())return; /* changes are published directly, nothing is kept in this browser */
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
   resources/<slug>.html already contains the collection (built by tools/build.js); it is redrawn here from
   js/resources-data.js so that a just-published change shows even before the page itself is rebuilt, and to add Edit links for admins.
   resource.html?s=<slug> is the old address: it forwards to the built page. */
function renderSec(){
 const root=$('secroot');if(!root)return;
 const qs=new URLSearchParams(location.search).get('s'),slug=qs||document.body.dataset.slug;
 const i=D.sections.findIndex(s=>s.slug===slug);
 if(qs){if(i>=0){location.replace(path(D.sections[i]));return}
   root.innerHTML='<section><div class="wrap"><h1>Not found</h1><p><a href="resources.html">← Back to the Resource Library</a></p></div></section>';return}
 if(i<0)return;
 root.innerHTML=section(D,i,ROOT,Auth.isAdmin());
 retr();
}

/* ---------- Admin tools ----------
   LIVE (normal): the form sends each change to the Google Sheet script, which saves it to GitHub; the site rebuilds itself.
   Otherwise (demo mode, or an admin login without a publishing token): changes stay in this browser and the admin
   downloads the updated file and uploads it to GitHub by hand. */
const LIVE=Auth.canPublish();
function secOpts(){return D.sections.map((s,i)=>`<option value="${esc(s.slug)}">${i+1}. ${esc(s.title)}</option>`).join('')}
function msg(t,err,html){const m=$('amsg');m.className='msg '+(err?'err':'ok');m.style.display='block';m.textContent=t;if(html)m.insertAdjacentHTML('beforeend',html)}
const SAVED='Saved in this browser. To show it to everyone, click “Download updated resource file” and upload that file to GitHub in the js folder (replace resources-data.js).';
const DOCURL='https://docs.google.com/document/d/1bOqjlT0UJ4CBlUu-99-dnyD5k2A-4sXlgtdhjORNJUQ/edit';
const DOCMSG={ok:' The Google Doc was updated too.',manual:' The Google Doc describes this in its own words, so please make this change there by hand: ',failed:' The Google Doc could not be updated, so please make this change there by hand: '};
const LIVEMSG='Visitors will see it in about 2 minutes.';
const ERR={auth:'Your admin login has expired. Nothing was published. ',network:'Could not reach the server, so this may not have been published. Check your connection and try again.',
  busy:'The server is busy. Nothing was published. Please try again in a moment.',gone:'This resource or section no longer exists; someone may have removed it. Reload the page to see the current list.',
  invalid:'Please check the title and the link. The link must start with https:// or be a page on this site.',
  dup:'A section with this title already exists.',bad:'The Google Sheet script needs updating before it can do this. Nothing was published. See “Automatic publishing” in the README.',
  github:'The server could not save to GitHub. The GitHub token may have expired; see “Automatic publishing” in the README.'};
const fail=r=>msg(ERR[r.err]||'Something went wrong on the server. Please try again.',true,r.err==='auth'?'<a href="login.html">Log in again</a>':'');
const newId=()=>'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const link=v=>{v=v.trim();return /^www\./i.test(v)?'https://'+v:v};
const badLink=u=>u&&!safe(u);
/* page address of a new section, from its title: "Water & Oceans" -> water-oceans */
const slugOf=t=>{let s=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+/,'').slice(0,50).replace(/-+$/,'');
  if(s.length<2||/^[0-9]/.test(s))s='section-'+(s||Date.now().toString(36));
  const b=s;for(let n=2;D.sections.some(x=>x.slug===s);n++)s=b+'-'+n;return s};
const ICONS=[['leaf','Leaf'],['book','Book'],['graduation','Graduation cap'],['users','People'],['chat','Conversation'],['globe','Globe'],['map','Map pin'],['building','Building'],['briefcase','Briefcase'],['tool','Tool'],['chart','Chart'],['check','Check mark'],['shield','Shield'],['award','Award'],['star','Star'],['bolt','Energy'],['sun','Sun'],['grid','Grid'],['link','Link'],['mail','Mail']];
function admin(){
 const box=$('admin');if(!box||!Auth.isAdmin())return;
 box.innerHTML=`<section class="admin" id="adminsec"><div class="wrap"><h2>Admin tools</h2>
 <div class="chips" style="justify-content:flex-start;margin:0 0 14px"><button class="chip on" type="button" data-tab="add">Add Resource</button><button class="chip" type="button" data-tab="edit">Edit or Remove Resource</button><button class="chip" type="button" data-tab="sec">Add New Section</button></div>
 <form id="fadd" class="panel afrm"><h3>Add Resource</h3>
  <label>Section<select id="a_sec"></select></label>
  <label>Title<input id="a_t" required maxlength="300"></label>
  <label>Description<textarea id="a_d" rows="3" maxlength="3000"></textarea></label>
  <label>Link (web address, optional)<input id="a_u" inputmode="url" placeholder="https://" maxlength="2000"></label>
  <button class="btn solid" type="submit">${LIVE?'Publish resource':'Add Resource'}</button></form>
 <form id="fedit" class="panel afrm" hidden><h3>Edit or Remove Resource</h3>
  <label>Section<select id="e_sec"></select></label>
  <label>Resource<select id="e_it"></select></label>
  <label>Title<input id="e_t" required maxlength="300"></label>
  <label>Description<textarea id="e_d" rows="3" maxlength="3000"></textarea></label>
  <label>Link (web address, optional)<input id="e_u" inputmode="url" placeholder="https://" maxlength="2000"></label>
  <div class="adminbar"><button class="btn solid" type="submit">${LIVE?'Publish changes':'Save changes'}</button><button class="btn ghost" id="e_del" type="button">Remove resource</button></div></form>
 <form id="fsec" class="panel afrm" hidden><h3>Add New Section</h3>
  <p class="note">This will be section <b id="s_n"></b> of the library, with its own page. Add resources to it afterwards.</p>
  <label>Section title<input id="s_t" required maxlength="200"></label>
  <label>Introduction (shown on the card and at the top of the section page)<textarea id="s_d" rows="4" required maxlength="3000"></textarea></label>
  <label>Category<select id="s_c"></select></label>
  <label>Icon<select id="s_i">${ICONS.map(i=>`<option value="${i[0]}">${i[1]}</option>`).join('')}</select></label>
  <button class="btn solid" type="submit">${LIVE?'Publish section':'Add section'}</button></form>
 <div id="amsg" class="msg ok" role="status" style="display:none"></div>
 ${LIVE?'<p class="note">Changes are published to the live site automatically. Every change is kept in the GitHub history, so it can be undone.</p>'
 :`<div class="adminbar"><button class="btn solid" id="dl" type="button">Download updated resource file</button><button class="btn ghost" id="dc" type="button">Discard changes in this browser</button></div>
 <p class="note">Changes are saved in this browser first. They become visible to all visitors only after you upload the downloaded <code>resources-data.js</code> file to the <code>js</code> folder on GitHub.${Auth.server()?' To publish automatically instead, log out and log in again.':''}</p>`}</div></section>`;
 const sec=slug=>D.sections.find(s=>s.slug===slug);
 const item=()=>{const s=sec($('e_sec').value);return s&&s.items.find(x=>x.id===$('e_it').value)};
 const fillEdit=()=>{const it=item();
   $('e_t').value=it?it.title:'';$('e_d').value=it?it.desc||'':'';$('e_u').value=it?it.url||'':'';
   $('fedit').querySelectorAll('button').forEach(b=>b.disabled=!it)};
 const fillItems=id=>{const s=sec($('e_sec').value);$('e_it').innerHTML=s.items.map(x=>`<option value="${esc(x.id)}">${esc(x.title)}</option>`).join('');
   if(id&&s.items.some(x=>x.id===id))$('e_it').value=id;fillEdit()};
 /* redraw the section lists after D changed, keeping what is selected */
 const fillSecs=id=>{$('s_n').textContent=D.sections.length+1;const c=$('s_c').value,cs=[...new Set(D.sections.map(s=>s.category))].sort();
   $('s_c').innerHTML=cs.map(x=>`<option>${esc(x)}</option>`).join('');if(cs.includes(c))$('s_c').value=c;
   const a=$('a_sec').value,e=$('e_sec').value;$('a_sec').innerHTML=$('e_sec').innerHTML=secOpts();
   if(sec(a))$('a_sec').value=a;if(sec(e))$('e_sec').value=e;fillItems(id)};
 const tab=t=>{$('fadd').hidden=t!=='add';$('fedit').hidden=t!=='edit';$('fsec').hidden=t!=='sec';box.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===t))};
 const busy=on=>box.querySelectorAll('form input,form textarea,form select,form button,[data-tab]').forEach(x=>x.disabled=on);
 let doc='',sending=false;
 async function send(action,data){if(sending)return false;sending=true;busy(true);msg('Publishing…');const r=await Auth.library(action,data);busy(false);sending=false;
   if(!r.ok){fail(r);return false}
   D.version=r.version;D.sections=r.sections;doc=r.doc||'';return true}
 /* shows the result, and whether the Google Doc was updated as well */
 const done=t=>{msg(t+(DOCMSG[doc]||''),false,doc==='manual'||doc==='failed'?`<a href="${DOCURL}" target="_blank" rel="noopener">open the document</a>`:'');doc=''};
 /* op: add | edit | delete. Resolves to true when saved. */
 async function change(op,slug,it){
   if(LIVE){if(!await send('library_save',{op,slug,item:it}))return false}
   else{const s=sec(slug),i=s.items.findIndex(x=>x.id===it.id);
     if(op==='add')s.items.push(it);else if(op==='delete')s.items.splice(i,1);else Object.assign(s.items[i],it);save()}
   renderLib();return true}
 box.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
 $('e_sec').onchange=()=>fillItems();$('e_it').onchange=fillEdit;fillSecs();
 let addId=newId(); /* kept until the add succeeds, so trying again never adds the same resource twice */
 const read=(p,id)=>({id,title:$(p+'_t').value.trim(),desc:$(p+'_d').value.trim(),url:link($(p+'_u').value)});
 const check=it=>{if(it.title&&!badLink(it.url))return true;msg(ERR.invalid,true);return false};
 $('fadd').onsubmit=async e=>{e.preventDefault();const slug=$('a_sec').value,it=read('a',addId);if(!check(it))return;
   if(!await change('add',slug,it))return;
   addId=newId();$('fadd').reset();fillSecs();$('a_sec').value=slug;
   done(`${LIVE?'Published':'Resource added'}: “${it.title}” in “${sec(slug).title}”. ${LIVE?LIVEMSG:SAVED}`)};
 $('fedit').onsubmit=async e=>{e.preventDefault();const o=item();if(!o)return;const it=read('e',o.id);if(!check(it))return;
   if(!await change('edit',$('e_sec').value,it))return;
   fillSecs(it.id);done(`${LIVE?'Published your changes to':'Resource updated:'} “${it.title}”. ${LIVE?LIVEMSG:SAVED}`)};
 $('e_del').onclick=async()=>{const o=item();if(!o||!confirm(`Remove “${o.title}” from the Resource Library?`))return;
   if(!await change('delete',$('e_sec').value,{id:o.id}))return;
   fillSecs();done(`Removed “${o.title}”. ${LIVE?LIVEMSG:SAVED}`)};
 let secSlug='',secTitle=''; /* same address when the admin tries again after a lost connection */
 $('fsec').onsubmit=async e=>{e.preventDefault();const title=$('s_t').value.trim(),intro=$('s_d').value.trim();
   if(!title||!intro){msg('Please enter a title and an introduction.',true);return}
   if(D.sections.some(s=>s.title.toLowerCase()===title.toLowerCase())){msg(ERR.dup,true);return}
   if(title!==secTitle){secTitle=title;secSlug=slugOf(title)}
   const s={slug:secSlug,title,icon:$('s_i').value,category:$('s_c').value,intro};
   if(LIVE){if(!await send('library_section',{section:s}))return}else{D.sections.push(Object.assign(s,{intro:[intro],items:[]}));save()}
   const n=D.sections.findIndex(x=>x.slug===s.slug)+1;renderLib();$('fsec').reset();fillSecs();secTitle='';
   tab('add');$('a_sec').value=s.slug;
   done(`${LIVE?'Published':'Added'} section ${n}: “${title}”. ${LIVE?LIVEMSG:SAVED} You can add its resources now.`)};
 if(!LIVE){
 $('dl').onclick=()=>{const out='/* Resource Library data. Replace js/resources-data.js on GitHub with this file. */\nwindow.RESOURCES='+JSON.stringify({version:Date.now(),sections:D.sections},null,1)+';\n';
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out],{type:'text/javascript'}));a.download='resources-data.js';document.body.appendChild(a);a.click();a.remove();
   msg('File downloaded. Upload it to GitHub in the js folder (replace resources-data.js) to publish your changes.')};
 $('dc').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}load();renderLib();admin();msg('Changes in this browser were discarded.')};
 }
 const id=new URLSearchParams(location.search).get('edit');
 const pick=()=>{const s=id&&D.sections.find(s=>s.items.some(x=>x.id===id));if(s){tab('edit');$('e_sec').value=s.slug;fillItems(id)}return s};
 if(pick())setTimeout(()=>$('adminsec').scrollIntoView(),50);
 /* The page can be a minute or two behind GitHub, so start the form from the latest saved list. */
 if(LIVE){busy(true);msg('Loading the latest list…');Auth.library('library_get').then(r=>{busy(false);
   if(!r.ok){fillEdit();if(r.err==='auth')fail(r);else msg('Could not load the latest list, so recent changes may be missing below.',true);return}
   D.version=r.version;D.sections=r.sections;renderLib();fillSecs();pick();$('amsg').style.display='none'})}
}

document.addEventListener('DOMContentLoaded',()=>{
 load();
 const qi=$('q');if(qi)qi.oninput=()=>{q=qi.value.toLowerCase().trim();filter()};
 renderLib();renderSec();admin();retr();
});
})();
