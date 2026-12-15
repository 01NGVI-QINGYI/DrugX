const byId=id=>document.getElementById(id);
const q=byId('q'), form=byId('form'), order=byId('order');
const pills=byId('pills'), items=byId('items'), count=byId('count'), pager=byId('pager');
const locale=new Intl.Collator('zh-CN-u-co-pinyin',{numeric:true,sensitivity:'base'});
const pageSize=24;
let cat='', page=0, maxPages=0, db=[], categories=[], categoryName=new Map();
const el=(tag,t='',cls='')=>{const n=document.createElement(tag);if(t)n.textContent=t;if(cls)n.className=cls;return n};
const normal=s=>(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const format=n=>n.toLocaleString('zh-CN');
function params() {
 const p=new URLSearchParams(location.search);
 q.value=(p.get('q')??'').slice(0,160);
 const c=p.get('category')??'';
 cat=categoryName.has(c)?c:'';
 page=0;
}
function updateUrl(){
 const u=new URL(location.href);u.searchParams.delete('rx');
 for(const [name,value] of [['q',q.value.trim()],['category',cat]]){if(value)u.searchParams.set(name,value);else u.searchParams.delete(name)}
 history.replaceState(null,'',u);
}
let entrySeq=0;
function entryBlock(r, variants, id){
 const card=el('div','','entry'), main=el('div','','entry-main');
 const brand=[...new Set([r.b,r.eb].filter(Boolean))].join(' · ');
 const text=el('div','','entry-identity');
 text.append(el('strong',brand||'商品名未列'),el('span',r.m||'厂商未列','sub'),el('span',r.f?'剂型：'+r.f:'剂型未列','sub'));
 const meta=el('div','','entry-meta');
 if(r.atc)meta.append(el('div','ATC：'+r.atc,'sub'));
 if(r.alt)meta.append(el('div','候选用途：'+r.alt,'sub'));
 if(r.u && /^https:\/\/www\.nmpa\.gov\.cn\//.test(r.u)){const a=el('a','药监局公告 ↗');a.href=r.u;a.target='_blank';a.rel='noopener noreferrer';meta.append(a)}
 main.append(text,meta);
 const reveal=el('div','','spec-motion');
 reveal.id=id;reveal.setAttribute('aria-hidden','true');
 const clip=el('div','','spec-clip'), content=el('dl','','spec-list');
 for(const v of variants){
  const row=el('div','','spec-row'), s=el('div'),a=el('div');
  s.append(el('dt','规格'),el('dd',v.s||'未列'));a.append(el('dt','编号原值'),el('dd',v.a||'未列'));
  row.append(s,a);content.append(row);
 }
 clip.append(content);reveal.append(clip);card.append(main,reveal);
 return card;
}
function rowIcon(){
 const ns='http://www.w3.org/2000/svg', icon=document.createElementNS(ns,'svg'), pill=document.createElementNS(ns,'rect'), seam=document.createElementNS(ns,'path');
 icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('fill','none');icon.classList.add('row-icon');
 pill.setAttribute('x','4');pill.setAttribute('y','8');pill.setAttribute('width','16');pill.setAttribute('height','8');pill.setAttribute('rx','4');pill.setAttribute('transform','rotate(-44 12 12)');
 seam.setAttribute('d','M12 8v8');seam.setAttribute('transform','rotate(-44 12 12)');
 icon.append(pill,seam);return icon;
}
function item(group){
 const d=el('article','','drug'), header=el('div','','drug-heading'), rec=group.list;
 const ens=[...new Set(rec.map(x=>x.en).filter(Boolean))], uses=[...new Set(rec.map(x=>categoryName.get(x.c)).filter(Boolean))];
 const name=el('h3',group.name);
 if(/^(?:0[1-9]|1[0-5])$/.test(rec[0].c))d.dataset.tone=String((Number(rec[0].c)-1)%5);
 const specCount=format(rec.length)+' 条规格';
 const btn=el('button',specCount,'disclosure');btn.type='button';
 btn.setAttribute('aria-label','展开 '+group.name+' 的规格和编号（'+specCount+'）');
 btn.setAttribute('aria-expanded','false');
 const byMeta=new Map();
 for(const r of rec){
  const k=JSON.stringify([r.b,r.eb,r.f,r.m,r.atc,r.alt,r.u]);
  if(!byMeta.has(k))byMeta.set(k,[]);
  byMeta.get(k).push(r);
 }
 const blocks=el('div','','entry-variants'), reveals=[];
 for(const variants of byMeta.values()){
  const key='entry-spec-'+(++entrySeq), block=entryBlock(variants[0],variants,key);
  reveals.push(block.querySelector('.spec-motion'));blocks.append(block);
 }
 btn.setAttribute('aria-controls',reveals.map(x=>x.id).join(' '));
 header.addEventListener('click',e=>{
  if(e.defaultPrevented||e.target.closest('a,button,input,select,textarea,[contenteditable]')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const selection=getSelection();
  if(selection&&!selection.isCollapsed&&header.contains(selection.anchorNode))return;
  btn.click();
 });
 btn.addEventListener('click',()=>{
  const expanded=btn.getAttribute('aria-expanded')!=='true';
  btn.setAttribute('aria-expanded',String(expanded));d.classList.toggle('is-expanded',expanded);
  btn.textContent=expanded?'收起':specCount;
  btn.setAttribute('aria-label',(expanded?'收起 ':'展开 ')+group.name+' 的规格和编号（'+specCount+'）');
  for(const r of reveals)r.setAttribute('aria-hidden',String(!expanded));
 });
 const english=el('span',ens[0]||'英文通用名待核','eng small');
 const purpose=el('span',uses.join('、'),'key small purpose-badge');
 const identity=el('div','','drug-name');identity.append(rowIcon(),name,english);
 const cnBrand=[...new Set(rec.map(r=>r.b).filter(Boolean))].join('、');
 const enBrand=[...new Set(rec.map(r=>r.eb).filter(Boolean))].join(' · ');
 const trade=el('div','','drug-brand');
 if(cnBrand)trade.append(el('strong',cnBrand));
 if(enBrand)trade.append(el('span',enBrand,'eng small'));
 if(!cnBrand&&!enBrand)trade.append(el('span','未列商品名','small'));
 if(!cnBrand&&enBrand)trade.firstElementChild.classList.add('english-only');
 if(byMeta.size===1){
  const visible=blocks.querySelector('.entry-main');
  const inline=el('div','','compact-info');
  inline.append(purpose);
  visible.querySelector('.entry-identity > strong')?.remove();
  for (const wrapper of visible.children) inline.append(...wrapper.children);
  const reveal=reveals[0];
  header.classList.add('compact');
  header.append(identity,trade,inline,btn);
  const row=el('div','','compact-reveal');row.append(reveal);
  d.append(header,row);
 }else{
  header.append(identity,trade,purpose,btn);
  d.append(header,blocks);
 }
 return d;
}
const filterMenus=[];
let openMenu=null;
function dropdown(select){
 const source=select.parentElement, title=source.firstChild.textContent.trim();
 const wrap=el('div','','filter-field'), caption=el('span',title,'filter-title');
 const labelId=select.id+'-title', menuId=select.id+'-list', valueId=select.id+'-display';
 caption.id=labelId;
 const trigger=el('button','','filter-trigger');trigger.type='button';
 trigger.setAttribute('aria-labelledby',labelId+' '+valueId);
 trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',menuId);
 const value=el('span','','filter-value');value.id=valueId;
 const ns='http://www.w3.org/2000/svg', caret=document.createElementNS(ns,'svg'), arrow=document.createElementNS(ns,'path');
 caret.classList.add('filter-caret');caret.setAttribute('viewBox','0 0 16 16');caret.setAttribute('aria-hidden','true');
 arrow.setAttribute('d','m4 6 4 4 4-4');caret.append(arrow);trigger.append(caption,value,caret);
 const panel=el('div','','filter-options');panel.id=menuId;panel.setAttribute('role','listbox');panel.setAttribute('aria-labelledby',labelId);panel.setAttribute('aria-hidden','true');panel.inert=true;
 const options=[...select.options].map(o=>{
  const button=el('button',o.label,'filter-option');button.type='button';button.tabIndex=-1;button.setAttribute('role','option');
  button.addEventListener('click',()=>{select.value=o.value;close(true);select.dispatchEvent(new Event('change',{bubbles:true}));});panel.append(button);return {button,value:o.value};
 });
 const popup=el('div','','filter-popup'), rail=el('div','','filter-scrollrail'), thumb=el('span','','filter-scrollthumb');
 rail.setAttribute('aria-hidden','true');rail.append(thumb);popup.append(panel,rail);
 source.replaceWith(wrap);select.hidden=true;wrap.append(trigger,popup,select);
 function paintScroll(){
  const range=panel.scrollHeight-panel.clientHeight;
  rail.hidden=range<=1;if(rail.hidden)return;
  const span=rail.clientHeight, size=Math.min(span,Math.max(26,span*panel.clientHeight/panel.scrollHeight));
  thumb.style.height=size+'px';
  thumb.style.transform='translateY('+((span-size)*panel.scrollTop/range)+'px)';
 }
 panel.addEventListener('scroll',paintScroll,{passive:true});
 new ResizeObserver(paintScroll).observe(panel);
 let offset=0;
 function scrollFromPointer(e){
  const rect=rail.getBoundingClientRect(), height=thumb.offsetHeight;
  panel.scrollTop=(e.clientY-rect.top-offset)/Math.max(1,rect.height-height)*(panel.scrollHeight-panel.clientHeight);
 }
 rail.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();offset=e.target===thumb?e.clientY-thumb.getBoundingClientRect().top:thumb.offsetHeight/2;
  rail.setPointerCapture(e.pointerId);scrollFromPointer(e);
 });
 rail.addEventListener('pointermove',e=>{if(rail.hasPointerCapture(e.pointerId))scrollFromPointer(e);});
 function sync(){value.textContent=select.selectedOptions[0]?.label||'';for(const o of options)o.button.setAttribute('aria-selected',String(select.value===o.value));}
 function focus(i){const next=options[(i+options.length)%options.length];next?.button.focus({preventScroll:true});if(!next)return;const b=next.button, top=b.offsetTop, bottom=top+b.offsetHeight;if(top<panel.scrollTop)panel.scrollTop=top;else if(bottom>panel.scrollTop+panel.clientHeight)panel.scrollTop=bottom-panel.clientHeight;}
 function close(refocus=false){
  if(openMenu!==menu)return;
  if(refocus)trigger.focus();
  openMenu=null;wrap.classList.remove('is-menu-open');trigger.setAttribute('aria-expanded','false');panel.setAttribute('aria-hidden','true');panel.inert=true;
 }
 function open(focusLast=false){
  if(openMenu===menu){close(true);return;}
  openMenu?.close();openMenu=menu;sync();
  wrap.classList.add('is-menu-open');trigger.setAttribute('aria-expanded','true');panel.inert=false;panel.setAttribute('aria-hidden','false');
  focus(focusLast?options.length-1:Math.max(0,options.findIndex(x=>x.value===select.value)));
  popup.style.marginLeft='0px';
  const rect=popup.getBoundingClientRect();
  const edge=document.documentElement.clientWidth-8;
  popup.style.marginLeft=(rect.left<8?8-rect.left:rect.right>edge?edge-rect.right:0)+'px';
  paintScroll();
 }
 const menu={wrap,close,sync};filterMenus.push(menu);
 trigger.addEventListener('click',()=>open());
 trigger.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(openMenu!==menu)open(e.key==='ArrowUp');}
  if(e.key==='Escape')close(true);
 });
 panel.addEventListener('keydown',e=>{
  const at=options.findIndex(x=>x.button===document.activeElement);
  if(e.key==='Escape'){e.preventDefault();close(true);}
  if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
   e.preventDefault();focus(e.key==='Home'?0:e.key==='End'?options.length-1:at+(e.key==='ArrowDown'?1:-1));
  }
 });
}
document.addEventListener('pointerdown',e=>{if(openMenu&&!openMenu.wrap.contains(e.target))openMenu.close();});
document.addEventListener('focusin',e=>{if(openMenu&&!openMenu.wrap.contains(e.target))openMenu.close();});
function clearPageError(){byId('jump-page').removeAttribute('aria-invalid');byId('jump-error').textContent='';}
function refresh({scroll=false,fade=false}={}){
 const terms=q.value.trim().split(/\s+/).map(normal).filter(Boolean);
 const fs=form.value;
 const groups=new Map();let n=0;
 for(const x of db){
  if(cat&&x.c!==cat||fs&&x.f!==fs||terms.some(t=>!x.index.includes(t)))continue;
  n++;
  if(!groups.has(x.n))groups.set(x.n,{name:x.n,list:[],first:x.c});
  groups.get(x.n).list.push(x);
 }
 const a=[...groups.values()].sort((a,b)=>{
  if(order.value==='records'&&a.list.length!==b.list.length)return b.list.length-a.list.length;
  if(order.value==='class'&&a.first!==b.first)return a.first.localeCompare(b.first);
  return locale.compare(a.name,b.name);
 });
 const max=maxPages=Math.ceil(a.length/pageSize);
 page=Math.min(page,Math.max(0,max-1));
 count.textContent=format(a.length)+' 个通用名 · '+format(n)+' 条规格';
 const rows=a.length?a.slice(page*pageSize,(page+1)*pageSize).map(item):[el('p','没找到符合条件的记录。试试更短的药名，或清除筛选。','empty')];
 items.classList.toggle('is-staggered',fade);
 if(fade)rows.forEach((row,i)=>row.style.setProperty('--row-step',String(Math.min(i,10))));
 items.replaceChildren(...rows);
 pager.hidden=max<2;
 byId('page').textContent=(page+1)+' / '+max;
 byId('jump-page').value=String(page+1);clearPageError();
 byId('prev').disabled=page<=0;byId('next').disabled=page+1>=max;
 byId('clear').hidden=!q.value;
 byId('reset').hidden=!q.value.trim()&&!cat&&!form.value&&order.value==='class';
 for(const menu of filterMenus)menu.sync();
 for(const b of pills.children)b.setAttribute('aria-pressed',String(b.dataset.category===cat));
 updateUrl();if(scroll)byId('catalog').scrollIntoView({block:'start'});
}
async function start(){
 const response=await fetch(new URL('./catalog.json',import.meta.url));
 if(!response.ok)throw new Error('目录加载失败');
 const data=await response.json();
 categories=data.categories;categoryName=new Map(categories.map(x=>[x.id,x.name]));
 db=data.records;
 for(const r of db)r.index=normal([r.n,r.en,r.b,r.eb,r.f,r.s,r.m,r.a,r.atc].join(' '));
 for(const f of [...new Set(db.map(r=>r.f).filter(Boolean))].sort(locale.compare)){const option=el('option',f);option.value=f;form.append(option)}
 for(const c of [{id:'',name:'全部用途',count:db.length},...categories]){
  const b=el('button',c.name,'pill');b.type='button';b.dataset.category=c.id;b.title=format(c.count)+' 条规格';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{if(cat===c.id)return;cat=c.id;page=0;refresh({fade:true})});pills.append(b);
 }
 for(const f of [form,order])dropdown(f);
 params();items.setAttribute('aria-busy','false');refresh({fade:true});
 q.addEventListener('input',()=>{page=0;refresh()});
 byId('search-form').addEventListener('submit',e=>{e.preventDefault();page=0;refresh({scroll:true})});
 byId('clear').addEventListener('click',()=>{q.value='';page=0;refresh();q.focus()});
 for(const f of [form,order])f.addEventListener('change',()=>{page=0;refresh({fade:true})});
 byId('reset').addEventListener('click',()=>{q.value='';form.value='';order.value='class';cat='';page=0;refresh()});
 byId('prev').addEventListener('click',()=>{page--;refresh({scroll:true,fade:true})});
 byId('next').addEventListener('click',()=>{page++;refresh({scroll:true,fade:true})});
 byId('jump-page').addEventListener('input',clearPageError);
 byId('page-jump').addEventListener('submit',e=>{
  e.preventDefault();
  const input=byId('jump-page'), value=input.value.normalize('NFKC').trim(), target=Number(value);
  if(!/^\d+$/.test(value)||target<1||target>maxPages){
   input.setAttribute('aria-invalid','true');
   byId('jump-error').textContent='请输入 1–'+maxPages+' 之间的页码。';
   input.focus();input.select();return;
  }
  page=target-1;refresh({scroll:true,fade:true});
 });
 addEventListener('popstate',()=>{params();refresh()});
}
start().catch(()=>{items.setAttribute('aria-busy','false');count.textContent='目录暂未加载成功';const p=el('p','可刷新重试，或 ','empty');const a=el('a','在 GitHub 查看分类目录');a.href='https://github.com/01NGVI-QINGYI/DrugX#按用途查看';p.append(a);items.replaceChildren(p)});
