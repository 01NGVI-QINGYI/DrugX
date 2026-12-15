import {groups, classByCode} from './japan-classes.js?v=20261216-jp2';
const get=id=>document.getElementById(id);
const q=get('q'), clear=get('clear'), pills=get('pills'), holder=get('items'), count=get('count'), order=get('jp-order');
const routeSelect=get('jp-route');
const groupLabels=new Map(groups);
const pager=get('pager'), pageLabel=get('page'), prev=get('prev'), next=get('next'), jump=get('jump-page'), error=get('jump-error');
const collator=new Intl.Collator('ja',{numeric:true});
const yen=new Intl.NumberFormat('ja-JP',{style:'currency',currency:'JPY',minimumFractionDigits:0,maximumFractionDigits:2});
const numbers=new Intl.NumberFormat('ja-JP');
const pageSize=24;
const status=['後発品の有無：分類欄に記載なし','後発品なし','後発品あり','後発品あり（原表：☆）'];
let rows=[],categories=[],route='',group='',page=1,totalPages=0,ready=false;
const el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n};
const normalized=(s='')=>s.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCodePoint(c.codePointAt(0)-96)).replace(/[^\p{L}\p{N}]/gu,'');
const stateFromUrl=()=>{
 const p=new URLSearchParams(location.search);
 q.value=(p.get('q')||'').slice(0,160);
 const r=p.get('route')||'';
 route=/^[0-3]$/.test(r)?r:'';
 const c=p.get('class')||'';
 group=groupLabels.has(c)?c:'';
 order.value=p.get('sort')==='name'?'name':'code';
 page=/^[1-9]\d{0,3}$/.test(p.get('page')||'')?Number(p.get('page')):1;
};
function syncUrl(){
 const u=new URL(location.href);
 for(const [key,value] of Object.entries({q:q.value.trim(),route,class:group,sort:order.value==='name'?'name':'',page:page>1?String(page):''})){
  if(value)u.searchParams.set(key,value);else u.searchParams.delete(key);
 }
 if(u.href!==location.href)history.replaceState(null,'',u);
}
function icon(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'), path=document.createElementNS(svg.namespaceURI,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');
 svg.classList.add('row-icon');path.setAttribute('d','M8.5 17.5 17.5 8.5M9 7l4-4a5.65 5.65 0 0 1 8 8l-4 4M15 17l-4 4a5.65 5.65 0 0 1-8-8l4-4');path.setAttribute('stroke-linecap','round');svg.append(path);return svg;
}
function card(r,i){
 const [code,ingredient,product,kind,strength,maker,price,classification,en,end,note]=r;
 const klass=classByCode[code.slice(0,3)];
 const groupLabel=groupLabels.get(klass?.[0])||'その他';
 const article=el('article','','drug');
 article.dataset.drugClass=klass?.[0]||'other';
 article.dataset.tone=String(kind);article.style.setProperty('--row-step',Math.min(i,10));
 const heading=el('div','','drug-heading jp-heading');
 const name=el('div','','drug-name jp-name');name.append(icon(),el('h3',product));
 if(ingredient)name.append(el('span',ingredient,'jp-ingredient small'));
 if(en){const english=el('span',en,'eng');english.lang='en';name.append(english)}
 const tags=el('div','','jp-tags');
 tags.append(el('span',groupLabel,'jp-therapy'),el('span',categories[kind],'jp-route'));
 const makerLabel=el('span',maker||'記載なし','jp-maker small');
 const priceLabel=el('span',price===null?'記載なし':yen.format(price),'jp-price small');
 priceLabel.title='薬価基準の規格単位あたりの金額（販売価格ではありません）';
 const toggle=el('button','規格・コード','disclosure');toggle.type='button';
 const details=el('div','','spec-motion');details.id='jp-details-'+code;details.setAttribute('aria-hidden','true');details.inert=true;
 toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',details.id);
 toggle.setAttribute('aria-label',product+'：規格・コードを開く');
 const clip=el('div','','spec-clip');const dl=el('dl','','jp-details');
 function field(label,value){const item=el('div');item.append(el('dt',label),el('dd',value));dl.append(item)}
 field('薬効分類（厚生労働省）',code.slice(0,3)+' '+(klass?.[1]||'名称未確認'));
 field('規格',strength);field('薬価基準収載医薬品コード',code);
 field('後発品区分',status[classification]);
 if(end)field('経過措置による使用期限',end);
 if(note)field('厚労省リスト備考',note);
 if(!en)field('英語一般名','JANで一致する名称を確認できませんでした');
 clip.append(dl);details.append(clip);
 heading.append(name,tags,makerLabel,priceLabel,toggle);article.append(heading,details);
 toggle.addEventListener('click',()=>{
  const open=toggle.getAttribute('aria-expanded')==='false';
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',product+'：'+(open?'詳細を閉じる':'規格・コードを開く'));
  toggle.textContent=open?'閉じる':'規格・コード';
  article.classList.toggle('is-expanded',open);details.setAttribute('aria-hidden',String(!open));details.inert=!open;
 });
 heading.addEventListener('click',e=>{
  if(e.target.closest('button,a')||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey)return;
  if(!getSelection()?.isCollapsed&&heading.contains(getSelection()?.anchorNode))return;
  toggle.click();
 });
 return article;
}
function setPills(){
 pills.replaceChildren(...[['','すべての薬効'],...groups].map(([value,name])=>{
  const b=el('button',name,'pill');b.type='button';b.dataset.group=value;b.setAttribute('aria-pressed',String(value===group));
  b.addEventListener('click',()=>{if(group===value)return;group=value;page=1;render()});return b;
 }));
 routeSelect.replaceChildren(new Option('すべての剤形',''),...categories.map((label,i)=>new Option(label,String(i))));
}
function render(animate=true){
 if(!ready)return;
 const terms=q.value.trim().split(/\s+/u).map(normalized).filter(Boolean);
 let found=rows.filter(({r,keys,drugClass})=>(route===''||String(r[3])===route)&&(!group||group===drugClass)&&terms.every(t=>keys.some(s=>s.includes(t))));
 if(order.value==='name')found.sort((a,b)=>collator.compare(a.r[2],b.r[2])||a.r[0].localeCompare(b.r[0]));
 totalPages=Math.ceil(found.length/pageSize);page=Math.max(1,Math.min(page,totalPages||1));
 clear.hidden=!q.value;error.textContent='';
 routeSelect.value=route;
 for(const b of pills.children)b.setAttribute('aria-pressed',String(b.dataset.group===group));
 const current=found.slice((page-1)*pageSize,page*pageSize);
 holder.classList.toggle('is-staggered',animate);
 holder.replaceChildren(...(current.length?current.map(({r},i)=>card(r,i)):[el('p','条件に一致する医薬品はありません。','empty')]));
 holder.setAttribute('aria-busy','false');
 count.textContent=found.length===rows.length?numbers.format(rows.length)+' 品目':numbers.format(found.length)+' 件 / 全 '+numbers.format(rows.length)+' 品目';
 pager.hidden=totalPages<2;
 pageLabel.textContent=page+' / '+totalPages+' ページ';
 prev.disabled=page<=1;next.disabled=page>=totalPages;jump.value='';jump.placeholder=page;
 syncUrl();
}
function turnPage(n){
 if(!ready||n<1||n>totalPages||n===page)return;
 page=n;render();get('catalog').scrollIntoView({block:'start'});
}
q.addEventListener('input',()=>{page=1;render(false)});
clear.addEventListener('click',()=>{q.value='';page=1;render(false);q.focus()});
get('jp-search').addEventListener('submit',e=>{e.preventDefault();page=1;render()});
routeSelect.addEventListener('change',()=>{route=routeSelect.value;page=1;render()});
order.addEventListener('change',()=>{page=1;render()});
prev.addEventListener('click',()=>turnPage(page-1));next.addEventListener('click',()=>turnPage(page+1));
get('page-jump').addEventListener('submit',e=>{
 e.preventDefault();const v=jump.value.normalize('NFKC').trim();
 if(!/^\d{1,4}$/.test(v)||Number(v)<1||Number(v)>totalPages){error.textContent='1〜'+totalPages+'のページ番号を入力してください。';return;}
 turnPage(Number(v));
});
addEventListener('popstate',()=>{stateFromUrl();render(false)});
stateFromUrl();
try{
 const res=await fetch('assets/catalog-jp.json?v=20261215');
 if(!res.ok)throw new Error('HTTP '+res.status);
 const data=await res.json();
 if(!Array.isArray(data.rows)||!data.rows.length||data.categories?.length!==4)throw new Error('Invalid catalog');
 categories=data.categories;
 rows=data.rows.map(r=>{
  const klass=classByCode[r[0].slice(0,3)];
  const drugClass=klass?.[0]||'other';
  return {r,drugClass,keys:[r[0],r[1],r[2],r[5],r[8],klass?.[1],groupLabels.get(drugClass)].map(normalized)};
 });
 ready=true;setPills();render();
}catch(e){
 holder.setAttribute('aria-busy','false');count.textContent='読み込みに失敗しました。';
 const retry=el('p','一覧を読み込めませんでした。ページを再読み込みしてください。','empty');
 holder.replaceChildren(retry);console.error(e);
}
