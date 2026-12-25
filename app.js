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
let pastHero=false,atMap=false;
function mobileBar(){
 const show=mobile.matches && pastHero && !atMap;
 $('.mbar').classList.toggle('on',show);
 $('.mbar').inert=!show;
}
mobile.addEventListener('change',mobileBar);
new IntersectionObserver(([entry])=>{
 pastHero=!entry.isIntersecting && entry.boundingClientRect.top<0;
 mobileBar();
},{rootMargin:'-70px 0px 0px'}).observe($('.actions'));
new IntersectionObserver(([entry])=>{
 atMap=entry.isIntersecting || entry.boundingClientRect.top<0;
 mobileBar();
}).observe($('#contacts'));
function theme(){
 const night=root.dataset.view==='night';
 const text=night?'Светлая тема':'Тёмная тема';
 $('#theme span').textContent=text;
 $('#theme').setAttribute('aria-label',text);
 $('#theme use').setAttribute('href','assets/symbols.svg#'+(night?'sun':'moon'));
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

const connect=$('#connect'),draft=$('#draft'),copy=$('#copy');
const whatsapp='https://wa.me/79824745691';
const telegram='https://t.me/+79824745691';
const defaultHint=$('#hint').textContent;
const telegramLink=$('.channels a:nth-child(2)');
function resetCopy(){
 copy.querySelector('span').textContent='Скопировать текст';
}
function syncQuestion(){
 const q=draft.value.trim();
 const query=q?'?text='+encodeURIComponent(q):'';
 $('#wa').href=whatsapp+query;
 telegramLink.href=telegram+query;
 copy.disabled=!q;
 resetCopy();
}
draft.oninput=syncQuestion;
function ask(btn){
 const work=btn.closest('article');
 const title=btn.closest('article,.cost')?.querySelector('h3').textContent;
 const question=btn.dataset.ask;
 $('#copyblock').hidden=!question;
 $('#chosen').textContent=title || '';
 $('#hint').textContent=question?'Для ВК скопируйте текст. Фотографии вещи можно прикрепить в переписке.':defaultHint;
 const source=work?'\n'+work.querySelector('.byline a').href:'';
 draft.value=question?'Здравствуйте! '+question+' Сколько это стоит и какие сроки?'+source:'';
 syncQuestion();
 connect.showModal();
 draft.style.height='auto';
 if(question)draft.style.height=Math.min(215,draft.scrollHeight+3)+'px';
 connect.scrollTop=0;
}
all('[data-ask]').forEach(btn=>btn.onclick=()=>ask(btn));
$('#like').onclick=()=>{large.close();ask(activeWork.querySelector('[data-ask]'))};
copy.onclick=async()=>{
 try{
   await navigator.clipboard.writeText(draft.value);
   copy.querySelector('span').textContent='Текст скопирован';
 }catch{
   draft.focus();
   draft.select();
   copy.querySelector('span').textContent='Выделили текст. Скопируйте его.';
 }
};
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
});
connect.addEventListener('close',()=>{draft.value='';syncQuestion()});
