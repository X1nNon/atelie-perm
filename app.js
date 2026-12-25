'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const mobile = matchMedia('(max-width:700px)');
const compact = matchMedia('(max-width:1000px)');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const menuButton = $('.menu-btn');
function menu(show) {
  $('#menu').hidden = compact.matches && !show;
  menuButton.setAttribute('aria-expanded', String(compact.matches && show));
  menuButton.setAttribute('aria-label', show ? 'Закрыть меню' : 'Меню');
}
menu(false);
compact.addEventListener('change', () => menu(false));
menuButton.onclick = () => menu($('#menu').hidden);
document.addEventListener('click', e => {
  if (!menuButton.contains(e.target)) menu(false);
  if (!e.target.closest('.feature') || e.target.closest('[data-jump]')) hideNotes();
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('header')) menu(false);
  if (!e.target.closest('.feature')) hideNotes();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (compact.matches && !$('#menu').hidden) {
    menu(false);
    menuButton.focus();
  }
  $('.pin[aria-expanded=true]')?.focus();
  hideNotes();
});
$('#theme').onclick = () => {
  const mode = getComputedStyle(root).colorScheme === 'dark' ? 'light' : 'dark';
  root.dataset.mode = mode;
  try { localStorage.setItem('atelier-mode', mode); } catch {}
};
function hideNotes() {
  all('.note').forEach(el => el.hidden = true);
  all('.pin').forEach(btn => btn.setAttribute('aria-expanded','false'));
}
all('.pin').forEach(btn => {
  btn.onclick = () => {
    const target = document.getElementById(btn.getAttribute('aria-controls'));
    const show = target.hidden;
    hideNotes();
    target.hidden = !show;
    btn.setAttribute('aria-expanded', String(show));
  };
});
const bar = $('.mbar');
let pastHero = false, nearEnd = false;
function updateBar(){
  const show = pastHero && !nearEnd && mobile.matches;
  bar.classList.toggle('on',show);
  bar.inert = !show;
}
mobile.addEventListener('change',updateBar);
new IntersectionObserver(([entry]) => {
  pastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0;
  $('header').classList.toggle('scrolled',pastHero);
  updateBar();
},{rootMargin:'-70px 0px 0px 0px'}).observe($('.intro .actions'));
new IntersectionObserver(([entry]) => {
  nearEnd = entry.isIntersecting || entry.boundingClientRect.top<0;
  updateBar();
}).observe($('#contacts'));

const thumbs = all('.thumb');
const photo = $('#photo');
let current = 0;
function selectWork(index){
  current = (index + thumbs.length) % thumbs.length;
  model.value=String(current);
  const btn = thumbs[current], {id,alt,desc} = btn.dataset;
  thumbs.forEach(b => b.setAttribute('aria-pressed',String(btn===b)));
  $('#num').textContent = String(current+1).padStart(2,'0');
  $('#name').textContent = btn.getAttribute('aria-label');
  $('#description').textContent = desc;
  $('.source').href = 'https://vk.ru/wall-76214114_'+id;
  photo.srcset = 'assets/img/'+id+'-1-640.webp 640w, assets/img/'+id+'-1-1280.webp 1280w';
  $('.zoom').href = photo.src = 'assets/img/'+id+'-1-1280.webp';
  photo.alt = alt;
  if (!motion.matches) {
    for(const node of [photo,$('.story [aria-live]')]) node.animate([{opacity:.42,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
  }
}
thumbs.forEach((b,i) => b.onclick = () => selectWork(i));
all('[data-jump]').forEach(a => a.onclick = () => selectWork(+a.dataset.jump));
$('.prev').onclick = () => selectWork(current-1);
$('.next').onclick = () => selectWork(current+1);
$('#works').addEventListener('keydown',e => {
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  selectWork(current + (e.key==='ArrowRight' ? 1 : -1));
  if(e.target.closest('.thumb')) thumbs[current].focus({preventScroll:true});
});
function swipe(element,change) {
  let start;
  element.addEventListener('touchstart', e => {
    start = e.touches.length===1 ? e.touches[0] : null;
  },{passive:true});
  element.addEventListener('touchend', e => {
    if (!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.6) change(dx<0 ? 1 : -1);
    start=null;
  },{passive:true});
}
swipe($('.zoom'),delta => selectWork(current+delta));
const viewer = $('#lightbox');
const angles = all('.angles button');
function angle(index) {
  $('#large').src='assets/img/'+thumbs[current].dataset.id+'-'+(index===0 ? '1' : '3')+'-1280.webp';
  $('#large').alt=photo.alt+', '+angles[index].textContent.toLowerCase();
  angles.forEach((b,i) => b.setAttribute('aria-pressed',String(i===index)));
}
angles.forEach((b,i) => b.onclick = () => angle(i));
swipe($('#large'),() => angle(angles[0].getAttribute('aria-pressed')==='true'?1:0));
$('.zoom').onclick = e => {
  e.preventDefault();
  angle(0);
  viewer.showModal();
};
all('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click',e => { if (e.target===dialog) dialog.close(); });
});

// Только локальный предпросмотр. Снимки живут в памяти вкладки до очистки или перезагрузки.
const request = $('#request'), form = $('#form'), model = $('#model');
const fileInput = $('#photos'), gallery = $('#files');
const phone = $('#phone');
let files = [];
function showSample(){
  const selected = model.value !== '';
  $('.sample').hidden = !selected;
  if(selected) $('#sample').src = thumbs[Number(model.value)].querySelector('img').src;
}
model.onchange = () => {
  if(model.value!=='') selectWork(Number(model.value));
  showSample();
};
function pageOfForm(review){
  form.hidden=review;
  $('#review').hidden=!review;
  $('#form-title').textContent=review?'Ваша заявка':'Консультация по фото';
  if(request.open){
    request.scrollTop=0;
    $('#form-title').focus({preventScroll:true});
  }
}
all('[data-open]').forEach(btn => {
  btn.onclick = () => {
    const workBounds = $('#works').getBoundingClientRect();
    const viewingWork = workBounds.top < innerHeight / 2 && workBounds.bottom > innerHeight / 2;
    if (btn.dataset.open==='model' || (btn.closest('.mbar') && viewingWork)) model.value=String(current);
    showSample();
    pageOfForm(false);
    request.showModal();
    request.scrollTop=0;
  };
});
function thumbnail(file){
  const img = document.createElement('img');
  img.src=file.url;
  img.alt=file.name;
  return img;
}
function renderFiles(){
  gallery.replaceChildren();
  files.forEach((file,i)=>{
    const remove=document.createElement('button');
    remove.type='button';
    remove.setAttribute('aria-label','Удалить фото '+(i+1));
    remove.innerHTML='<svg aria-hidden="true"><use href="assets/icons.svg#x"></use></svg>';
    remove.prepend(thumbnail(file));
    remove.onclick=()=>{
      URL.revokeObjectURL(file.url);
      files.splice(i,1);
      $('#file-error').textContent='';
      renderFiles();
      (gallery.children[i] || gallery.lastElementChild || fileInput).focus();
    };
    gallery.append(remove);
  });
}
fileInput.onchange=async () => {
  const errors=new Set();
  const incoming=[...fileInput.files];
  fileInput.value='';
  fileInput.disabled=true;
  $('#form button[type=submit]').disabled=true;
  for (const f of incoming) {
    if(files.length===5){errors.add('Можно добавить не больше 5 фото.');break;}
    if(f.size>10*1024*1024){errors.add('Размер каждого файла должен быть до 10 МБ.');continue;}
    if(!['image/jpeg','image/webp','image/png','image/avif'].includes(f.type)){
      errors.add('Выберите фото в формате JPG, PNG, WebP или AVIF.');continue;
    }
    const url=URL.createObjectURL(f);
    const img=new Image();
    img.src=url;
    try{await img.decode();files.push({url,name:f.name});}
    catch{URL.revokeObjectURL(url);errors.add('Не удалось открыть фото. Выберите другой файл.');}
  }
  $('#file-error').textContent=[...errors].join(' ');
  fileInput.disabled=false;
  $('#form button[type=submit]').disabled=false;
  renderFiles();
};
function resetError(){
  $('#phone-error').textContent='';
  phone.removeAttribute('aria-invalid');
}
phone.oninput=resetError;
phone.setAttribute('aria-describedby','phone-error');
form.onsubmit=e=>{
  e.preventDefault();
  const number=phone.value.trim();
  if(number && !/^(\+?7|8)?\d{10}$/.test(number.replace(/[\s()-]/g,''))){
    $('#phone-error').textContent='Проверьте номер или оставьте поле пустым для просмотра.';
    phone.setAttribute('aria-invalid','true');
    phone.focus();
    return;
  }
  const summary=$('#summary');
  summary.replaceChildren();
  function line(label,value){
    const row=document.createElement('div'), title=document.createElement('small');
    title.textContent=label;
    row.append(title,document.createTextNode(value));
    summary.append(row);
    return row;
  }
  const chosen=line('Фасон',model.selectedOptions[0].textContent);
  if(model.value!==''){
    const img=$('#sample').cloneNode();
    img.removeAttribute('id');
    img.alt='Выбранная работа';
    chosen.append(img);
  }
  line('Желаемая длина',$('#length').value.trim()||'Обсудить с мастером');
  const pics=line('Фото вещи',files.length?'':'Не добавлены');
  const group=document.createElement('div');
  group.className='pictures';
  group.append(...files.map(thumbnail));
  pics.append(group);
  line('Как связаться',[$('#who').value.trim(),number].filter(Boolean).join(', ') || 'Контакты не указаны');
  if($('#wish').value.trim())line('Пожелания',$('#wish').value.trim());
  pageOfForm(true);
};
$('#back').onclick=()=>pageOfForm(false);
$('#clear').onclick=()=>{
  form.reset();
  files.forEach(f=>URL.revokeObjectURL(f.url));
  files=[];
  $('#file-error').textContent='';
  resetError();
  renderFiles();
  showSample();
  $('#summary').replaceChildren();
  pageOfForm(false);
};
