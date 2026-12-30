'use strict';
const el=id=>document.getElementById(id);
const pages=Array.from(document.querySelectorAll('main>section'));
const nav=Array.from(document.querySelectorAll('nav a'));
function openPage(){
  const i=Math.max(0,pages.findIndex(p=>'#'+p.id===location.hash));
  pages.forEach((p,k)=>{p.hidden=k!==i});
  const id=pages[i].id;
  nav.forEach(link=>{
    if(link.hash==='#'+(id==='calculo'?'ensino':id))link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  const name=p=>p.id==='calculo'?document.querySelector('.quick').textContent:nav.find(a=>a.hash==='#'+p.id).textContent;
  for(const [key,d] of [['prev',-1],['next',1]]){
    const p=pages[(i+d+pages.length)%pages.length];
    el(key).href='#'+p.id;
    el(key).textContent=d<0?'← '+name(p):name(p)+' →';
  }
  el('page').textContent=String(2*i+1).padStart(2,'0')+' / '+String(2*i+2).padStart(2,'0');
  document.title=name(pages[i])+' · Arthur Miranda do Espírito Santo | UFRGS';
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',openPage);
openPage();

function setupHandwriting() {
  const button = el('handwriting');
  const key = 'arthurmes.calculo_II.font';
  const url = new URL(location.href);
  let style = url.searchParams.get('fonte');
  if (style !== 'manuscrita' && style !== 'impressa') {
    try { style = localStorage.getItem(key); } catch {}
  }
  function display(active) {
    document.documentElement.classList.toggle('handwritten', active);
    button.setAttribute('aria-pressed', String(active));
  }
  display(style === 'manuscrita');
  button.hidden = false;
  button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') !== 'true';
    display(active);
    const value = active ? 'manuscrita' : 'impressa';
    try { localStorage.setItem(key, value); } catch {}
    const current = new URL(location.href);
    current.searchParams.set('fonte', value);
    history.replaceState(history.state, '', current);
    for (const a of document.querySelectorAll('[data-language]')) {
      const target = new URL(a.href);
      target.searchParams.set('fonte', value);
      a.href = target.href;
    }
  });
}
setupHandwriting();
