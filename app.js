'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const mobile = matchMedia('(max-width:740px)');
const compact = matchMedia('(max-width:1020px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const topbar = $('header');
const nav = $('#menu');
const menuButton = $('.menu-btn');
function menu(open){
  nav.hidden=compact.matches && !open;
  menuButton.setAttribute('aria-expanded',String(compact.matches && open));
  menuButton.setAttribute('aria-label',open?'Закрыть меню':'Меню');
}
menu(false);
compact.addEventListener('change',()=>menu(false));
menuButton.onclick=()=>menu(nav.hidden);
nav.addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(!link)return;
  event.preventDefault();
  menu(false);
  if(location.hash!==link.hash)history.pushState(null,'',link.hash);
  requestAnimationFrame(()=>$(link.hash).scrollIntoView({block:'start'}));
});
document.addEventListener('click',e=>{
  if(!menuButton.contains(e.target))menu(false);
});
document.addEventListener('focusin',e=>{ if(!topbar.contains(e.target))menu(false); });
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && compact.matches && !nav.hidden){menu(false);menuButton.focus();}
});
function syncHeader(){
  topbar.classList.toggle('fixed',window.scrollY>16);
}
syncHeader();
window.addEventListener('scroll',syncHeader,{passive:true});
let pastHero=false,atMap=false,atOrder=false;
function mobileBar(){
 const show=mobile.matches && pastHero && !atMap && !atOrder;
 $('.mbar').classList.toggle('on',show);
 $('.mbar').inert=!show;
}
mobile.addEventListener('change',mobileBar);
new IntersectionObserver(([entry])=>{
 pastHero=!entry.isIntersecting && entry.boundingClientRect.top<0;
 mobileBar();
},{rootMargin:'55px 0px 0px'}).observe($('.actions'));
new IntersectionObserver(([entry])=>{
 atMap=entry.isIntersecting || entry.boundingClientRect.top<0;
 mobileBar();
}).observe($('#contacts'));
new IntersectionObserver(([entry])=>{
 atOrder=entry.isIntersecting;
 mobileBar();
},{rootMargin:'-65px 0px 0px'}).observe($('#request'));
function theme(){
 const night=root.dataset.view==='night';
 const text=night?'Светлая тема':'Тёмная тема';
 $('#theme span').textContent=text;
 $('#theme').setAttribute('aria-label',text);
 $('#theme use').setAttribute('href','assets/symbols.svg?v=3#'+(night?'sun':'moon'));
}
theme();
$('#theme').onclick=()=>{
 root.dataset.view=root.dataset.view==='night'?'day':'night';
 theme();
 try{localStorage.setItem('perm-view',root.dataset.view)}catch{}
};
function reveal(node){
  if(!reduced.matches)node.animate([{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
}
const works=all('#cases article');
const filters=all('[data-filter]');
const more=$('#more');
function group(filter,expanded=false) {
 filters.forEach(btn=>btn.setAttribute('aria-pressed',String(filter===btn.dataset.filter)));
 works.forEach((card,i)=>{
   card.hidden=filter==='all'? !expanded && i>1 : filter!==card.dataset.category;
 });
 more.hidden=filter!=='all';
 more.setAttribute('aria-expanded',String(expanded));
 more.querySelector('span').textContent=expanded?'Свернуть':'Ещё 4 работы';
}
filters.forEach(b=>b.onclick=()=>{
  group(b.dataset.filter);
  reveal($('#cases'));
});
more.onclick=()=>{
 const open=more.getAttribute('aria-expanded')!=='true';
 group('all',open);
 const focus=open?works[2]:$('#works');
 focus.scrollIntoView({block:'start'});
 if(open) works[2].querySelector('button').focus({preventScroll:true});
 else filters[0].focus({preventScroll:true});
};
$('[data-show]').onclick=e=>group(e.currentTarget.dataset.show);
const large=$('#look'),frame=$('.single'),shot=$('#zoomed');
const sides=all('.view-options button');
let activeWork,side,detail;
function preview(){
  const title=activeWork.querySelector('h3').textContent;
  $('#look-title').textContent=title;
  sides.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(side===i)));
  frame.classList.toggle('after',side===1);
  frame.classList.toggle('detail',detail);
  frame.dataset.id=activeWork.dataset.id;
  const src='assets/img/work-'+activeWork.dataset.id+'-'+(detail?'detail':'front')+'-1280.webp';
  if(shot.getAttribute('src')!==src)shot.src=src;
  shot.alt=title+', '+(side?'после':'до')+' переделки';
  $('#flip span').textContent=detail?'Первый ракурс':'Другой ракурс';
  reveal(frame);
}
all('[data-image]').forEach(btn=>btn.onclick=()=>{
  activeWork=btn.closest('article');
  side=Number(btn.dataset.image);
  detail=btn.classList.contains('expand');
  preview();
  $('#use-work span').textContent=activeWork.dataset.category==='tone'?'Выбрать услугу':'Выбрать фасон';
  large.showModal();
  large.scrollTop=0;
});
sides.forEach((btn,i)=>btn.onclick=()=>{side=i;preview()});
$('#flip').onclick=()=>{detail=!detail;preview()};
large.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    side=1-side;
    preview();
    sides[side].focus({preventScroll:true});
  }
});
function swipe(el,change){
 let start;
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
   if(!start)return;
   const dx=e.changedTouches[0].clientX-start.clientX;
   const dy=e.changedTouches[0].clientY-start.clientY;
   if(Math.abs(dx)>44 && Math.abs(dx)>1.5*Math.abs(dy))change(dx<0?1:-1);
   start=null;
 },{passive:true});
}
swipe(frame,()=>{side=1-side;preview()});
const reviews=all('.quotes figure');
let review=0;
function turn(dir){
 review=(review+dir+reviews.length)%reviews.length;
 reviews.forEach((item,i)=>item.hidden=i!==review);
 reveal(reviews[review]);
}
$('#review-back').onclick=()=>turn(-1);
$('#review-next').onclick=()=>turn(1);
swipe($('.quotes'),turn);

large.querySelector('.close').onclick=()=>large.close();
large.addEventListener('click',e=>{if(e.target===large)large.close()});

// Заявка не зависит от того, открыт ли сейчас фильтр галереи.
const order=$('#order'), request=$('#request'), letter=$('#letter');
const service=$('#service'),person=$('#person'), phone=$('#phone');
const fileInput=$('#photos'), drop=$('#drop'), reviewOrder=$('#review-order');
const samples=$('#samples'),unpick=$('#unpick');
const sampleService=work=>({'3173':'tint','3451':'clean'}[work.dataset.id]||work.dataset.category);
let selected=null;

function icon(name){
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
 svg.setAttribute('aria-hidden','true');
 use.setAttribute('href','assets/symbols.svg?v=3#'+name);
 svg.append(use);
 return svg;
}
function choose(work,value){
 selected=work;
 service.value=work?sampleService(work):value;
 $('#length-field').hidden=['repair','leather','tint','clean'].includes(service.value);
 $('#length').disabled=$('#length-field').hidden;
 $('#wishes').placeholder=({
   tint:'Например, мех на плечах выгорел. Хочу вернуть исходный цвет.',
   clean:'Например, на светлом мехе появилась желтизна.',
   repair:'Например, нужно заменить крючки и зашить подкладку.',
   leather:'Например, на рукавах куртки появились потёртости.',
   shorten:'Например, хочу укоротить шубу, но сохранить фасон.',
   sheep:'Например, хочу сделать дублёнку свободнее и заменить застёжку.',
   sew:'Что вы хотите сшить? Расскажите о фасоне и материале.'
 })[service.value]||'Например, шуба тесна в плечах. Хочу расширить её и оставить капюшон.';
 [...samples.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(works[i]===work)));
 $('#selection').textContent=work?work.querySelector('h3').textContent:'Можно оставить заявку без примера.';
 unpick.hidden=!work;
}
function scrollToRequest(){
 if(location.hash!=='#request')history.pushState(null,'','#request');
 request.focus({preventScroll:true});
 request.scrollIntoView({block:'start'});
}
function openOrder(work=null,kind=null){
 letter.hidden=true;
 order.hidden=false;
 if(work||kind)choose(work,kind);
 scrollToRequest();
}
for(const work of works){
 const sample=document.createElement('button');
 sample.type='button';
 sample.className='frame after';
 sample.title=work.querySelector('h3').textContent;
 sample.setAttribute('aria-label',sample.title);
 const image=work.querySelector('.after img').cloneNode();
 image.sizes='90px';
 image.loading='lazy';
 sample.append(image,icon('check'));
 sample.onclick=()=>choose(selected===work?null:work,service.value);
 samples.append(sample);
 work.querySelector('[data-choose]').onclick=()=>openOrder(work);
}
choose(null,'help');
service.onchange=()=>choose(selected && service.value===sampleService(selected)?selected:null,service.value);
unpick.onclick=()=>{
 const i=works.indexOf(selected);
 choose(null,service.value);
 samples.children[i]?.focus({preventScroll:true});
};
all('[data-service]').forEach(btn=>btn.onclick=()=>openOrder(null,btn.dataset.service));
all('a[href="#request"]').forEach(link=>link.addEventListener('click',e=>{
 if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
 e.preventDefault();
 openOrder();
}));
$('#use-work').onclick=()=>{large.close();openOrder(activeWork)};
$('#edit-order').onclick=()=>openOrder();

// Файлы остаются в этой вкладке. Для письма используем проверенные изображения.
const files=[];
const MB=1024*1024;
const formats={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
let loading=false;
async function preparePhoto(file){
 if(!Object.hasOwn(formats,file.type))throw Error('Выберите фото в формате JPG, PNG или WebP.');
 if(file.size>10*MB)throw Error('Размер каждого фото не должен превышать 10 МБ.');
 const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const magic=String.fromCharCode(...bytes);
 if(!({'image/jpeg':magic.startsWith('\xff\xd8\xff'),'image/png':magic.startsWith('\x89PNG\r\n\x1a\n'),
   'image/webp':magic.startsWith('RIFF') && magic.slice(8)==='WEBP'})[file.type])throw Error('Не удалось открыть фото. Выберите другой снимок.');
 const url=URL.createObjectURL(file);
 const img=new Image();
 try{
   img.src=url;
   await img.decode();
   // Крупные снимки со смартфона уменьшаем, чтобы 5 вложений поместились в одно письмо.
   if(file.size<=2*MB)return file;
   const scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
   const canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
   canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   const ctx=canvas.getContext('2d',{alpha:false});
   ctx.fillStyle='white';
   ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const result=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.86));
   canvas.width=canvas.height=0;
   if(!result || result.size>3*MB)throw Error();
   return result;
 }catch{
   throw Error('Не удалось открыть фото. Выберите другой снимок.');
 }finally{URL.revokeObjectURL(url)}
}
function drawPhotos(){
 const list=$('#attachments');
 list.replaceChildren();
 list.hidden=!files.length;
 files.forEach(({url},i)=>{
   const wrap=document.createElement('div'),image=new Image(),btn=document.createElement('button');
   wrap.className='file';
   image.src=url;
   image.alt='Фото вещи '+(i+1);
   btn.type='button';
   btn.setAttribute('aria-label','Удалить фото '+(i+1));
   btn.append(icon('x'));
   btn.onclick=()=>{
     if(loading)return;
     URL.revokeObjectURL(url);
     files.splice(i,1);
     $('#photo-error').textContent='';
     drawPhotos();
     (list.querySelectorAll('button')[Math.min(i,files.length-1)]||fileInput).focus({preventScroll:true});
   };
   wrap.append(image,btn);
   list.append(wrap);
 });
 $('#add-photo').textContent=loading?'Готовим фото…':files.length?'Добавить ещё фото':'Добавить фото';
 drop.hidden=files.length===5;
 fileInput.disabled=loading||drop.hidden;
}
async function addPhotos(items){
 if(loading||!items.length)return;
 loading=true;
 reviewOrder.disabled=true;
 drawPhotos();
 const errors=new Set();
 $('#photo-error').textContent='';
 try{
   for(const file of items){
     if(files.length===5){errors.add('Можно прикрепить до 5 фото. Чтобы заменить снимок, удалите один из выбранных.');break;}
     const id=[file.name,file.size,file.lastModified].join('/');
     if(files.some(item=>item.id===id)){errors.add('Это фото уже добавлено.');continue;}
     try{
       const data=await preparePhoto(file);
       files.push({id,data,url:URL.createObjectURL(data)});
     }catch(e){errors.add(e.message);}
   }
 }finally{
   loading=false;
   reviewOrder.disabled=false;
   drawPhotos();
   $('#photo-error').textContent=[...errors].join(' ');
 }
}
fileInput.onchange=()=>{
 const batch=[...fileInput.files];
 fileInput.value='';
 addPhotos(batch);
};
drop.ondragover=e=>{e.preventDefault();drop.classList.add('active')};
drop.ondragleave=()=>drop.classList.remove('active');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('active');addPhotos([...e.dataTransfer.files])};

// Общая модель для экрана проверки и почтового файла.
function contactError(el,message){
 el.setAttribute('aria-invalid',String(!!message));
 $('#'+el.id+'-error').textContent=message;
}
[person,phone].forEach(el=>el.oninput=()=>contactError(el,''));
function validate(){
 const number=phone.value.trim();
 const digits=number.replace(/\D/g,'');
 const valid=/^\+?[\d\s()\-]+$/.test(number)&&(
    number.startsWith('+')&&!number.startsWith('+7')?/^[1-9]\d{7,14}$/.test(digits):/^(?:7|8)?[3498]\d{9}$/.test(digits)
 );
 contactError(person,/\p{L}/u.test(person.value)?'':'Укажите имя.');
 contactError(phone,valid?'':'Проверьте номер, например +7 912 345-67-89.');
 const invalid=order.querySelector('[aria-invalid=true]');
 invalid?.focus();
 return !invalid;
}
function makeLetter(){
 const length=$('#length').disabled?'':$('#length').value.trim();
 const fields=[
  ['Имя',person.value.trim()],
  ['Телефон',phone.value.trim()],
  ['Желаемая длина',length?length+(/^\d{1,3}([.,]\d+)?$/.test(length)?' см':''):''],
  ['Пожелания',$('#wishes').value.trim()]
 ].filter(([,value])=>value);
 const work=selected?{title:selected.querySelector('h3').textContent,url:selected.querySelector('.byline a').href,
   image:selected.querySelector('.after img').src}:null;
 const title=service.value==='help'?'Подобрать вариант':service.selectedOptions[0].textContent;
 return {title,work,fields,photos:files.slice()};
}
function showLetter({title,work,fields,photos}){
 $('#subject').textContent=title;
 $('#reference').hidden=!work;
 if(work){
   $('#reference-img').src=work.image;
   $('#reference-link span').textContent=work.title;
   $('#reference-link').href=work.url;
 }
 const list=$('#letter-fields');
 list.replaceChildren();
 for(const [label,value] of fields){
    const dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;
    dd.textContent=value;
    list.append(dt,dd);
 }
 const images=$('#letter-images');
 images.hidden=!photos.length;
 images.replaceChildren(...photos.map(({url},i)=>{
    const image=new Image();
    image.src=url;
    image.alt='Приложенное фото '+(i+1);
    return image;
 }));
 $('#download-error').textContent='';
 $('#clear-order').textContent='Очистить заявку';
 order.hidden=true;
 letter.hidden=false;
 scrollToRequest();
 letter.focus({preventScroll:true});
 reveal(letter);
}
let currentLetter;
order.onsubmit=e=>{
 e.preventDefault();
 if(loading||!validate())return;
 currentLetter=makeLetter();
 showLetter(currentLetter);
};
reviewOrder.disabled=false;

function base64Text(text){
 return btoa(String.fromCharCode(...new TextEncoder().encode(text)));
}
function attachment(blob){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result.split(',')[1]);
  reader.onerror=reject;
  reader.readAsDataURL(blob);
 });
}
async function emailFile({title,work,fields,photos}){
 const rows=['Заявка с сайта ателье','Услуга: '+title];
 if(work)rows.push('Выбранная работа: '+work.title,work.url);
 for(const [label,value] of fields)rows.push(label+': '+value);
 const boundary='atelier-'+Date.now();
 const wrap=s=>s.match(/.{1,76}/g).join('\r\n');
 const subject=['Заявка в ателье. ',title].map(s=>'=?UTF-8?B?'+base64Text(s)+'?=').join('\r\n ');
 const parts=[
   'Date: '+new Date().toUTCString(),
   'From: Atelier <preview@atelier.invalid>',
   'Subject: '+subject,
   'MIME-Version: 1.0',
   'Content-Type: multipart/mixed; boundary="'+boundary+'"',
   '', '--'+boundary,
   'Content-Type: text/plain; charset=UTF-8',
   'Content-Transfer-Encoding: base64','',
   wrap(base64Text(rows.join('\r\n').replace(/\r?\n/g,'\r\n')))
 ];
 for(const [i,{data}] of photos.entries()){
   const name='photo-'+(i+1)+'.'+formats[data.type];
   parts.push('--'+boundary,'Content-Type: '+data.type+'; name="'+name+'"',
     'Content-Disposition: attachment; filename="'+name+'"','Content-Transfer-Encoding: base64','',
     wrap(await attachment(data)));
 }
 parts.push('--'+boundary+'--','');
 return new Blob([parts.join('\r\n')],{type:'message/rfc822'});
}
$('#download').onclick=async e=>{
 const btn=e.currentTarget;
 btn.disabled=true;
 const snapshot=currentLetter;
 try{
   const file=await emailFile(snapshot);
   if(letter.hidden||snapshot!==currentLetter)return;
   const a=document.createElement('a');
   a.href=URL.createObjectURL(file);
   a.download='Заявка в ателье.eml';
   document.body.append(a);
   a.click();
   a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }catch{
   $('#download-error').textContent='Не удалось подготовить письмо. Попробуйте ещё раз.';
 }finally{btn.disabled=false}
};
$('#clear-order').onclick=e=>{
 if(e.currentTarget.textContent==='Очистить заявку'){
   e.currentTarget.textContent='Подтвердить удаление';
   return;
 }
 files.forEach(item=>URL.revokeObjectURL(item.url));
 files.length=0;
 order.reset();
 $('#photo-error').textContent='';
 drawPhotos();
 currentLetter=null;
 $('#letter-fields').replaceChildren();
 $('#letter-images').replaceChildren();
 openOrder(null,'help');
};
