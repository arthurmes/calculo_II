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
