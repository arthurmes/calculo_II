'use strict';
const el=id=>document.getElementById(id);
const pages=Array.from(document.querySelectorAll('main>section'));
const nav=Array.from(document.querySelectorAll('nav a'));
function openPage(){
  const i=Math.max(0,pages.findIndex(p=>'#'+p.id===location.hash));
  pages.forEach((p,k)=>{p.hidden=k!==i});
  const id=pages[i].id;
  const group=pages[i].dataset.group||id;
  document.querySelectorAll('.subnav').forEach(n=>n.hidden=n.dataset.group!==group);
  nav.forEach(link=>{
    if(link.hash==='#'+id)link.setAttribute('aria-current','page');
    else if(link.closest('body > nav') && link.hash==='#'+group)link.setAttribute('aria-current','location');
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

const english=document.documentElement.lang==='en';
const fmt=n=>n.toLocaleString(english?'en-US':'pt-BR',{maximumFractionDigits:3});
const counts=[56955,63000,63750,69831,70622,81431,95725,114289,139820,176681];
function drawPlot(box){
  const kind=box.dataset.plot, slider=box.querySelector('input');
  const mini=!slider, v=mini?({water:3,cells:4,channel:5,rock:8,census:2018})[kind]:Number(slider.value);
  const red='#8b1624',blue='#25596b',sand='#d8b884';
  let g='',result='';
  function path(d,fill='none',stroke='none',w=2){
    g+='<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  }
  function label(x,y,str,anchor='middle'){
    if(!mini)g+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+str+'</text>';
  }
  if(kind==='water'){
    const y=185-25*v;
    path('M0 '+y+'H440V210H0Z','#c7dfe2');
    path('M0 185H85C140 185 155 117 225 117S310 175 364 175H440V210H0Z',sand);
    path('M0 '+y+'H440','none',blue,mini?6:3);
    if(!mini){
      path('M225 '+y+'V117M218 '+y+'h14M218 117h14','none',red);
      label(236,(117+y)/2+5,'h','start');label(18,y-10,'η','start');label(225,147,'z');
    }
    result='η = '+fmt(v)+' m · '+(english?'Depth above the crest':'Profundidade sobre a elevação')+' · h = '+fmt(v-2.72)+' m';
  }else if(kind==='rock'){
    // Equal lengths, unit viscosity and unit pressure drop. Resistances add in series.
    const q=2/(1+v),mid=1-q/2;
    path('M36 22H230V180H36Z','#d5e6e4');
    path('M230 22H424V180H230Z',sand);
    path('M36 22V180H424','none',blue);
    path('M36 22L230 '+(180-158*mid)+'L424 180','none',red,mini?7:3);
    label(25,29,'1');label(25,183,'0');label(133,158,'k₁ = 1');label(329,49,'k₂ = 1/'+v);
    label(230,200,english?'Position':'Posição');label(14,98,'p');
    result='k₁/k₂ = '+v+' · '+(english?'Interface pressure':'Pressão na interface')+' · p = '+fmt(mid)+'     ·     '+(english?'Flux':'Fluxo')+' q = '+fmt(q);
  }else if(kind==='channel'){
    // Symmetric trapezoid, bottom width 12 m, bank slope 2H:1V.
    const y=175-16*v, x=172-16*v;
    path('M0 20H17L172 175H268L423 20H440V210H0Z',sand);
    path('M'+x+' '+y+'H'+(440-x)+'L268 175H172Z','#c7dfe2');
    path('M'+x+' '+y+'H'+(440-x),'none',blue,3);
    label(220,y-9,'B');if(v>=1.5)label(220,(175+y)/2+5,'A');
    result='h = '+fmt(v)+' m · B = '+fmt(12+4*v)+' m · A = '+fmt(v*(12+2*v))+' m²';
  }else if(kind==='cells'){
    // Illustrative superposition of two normalized Gaussian profiles.
    const d=v/2;
    let line='';
    for(let i=0;i<=400;i++){
      const x=(i-200)/40;
      const den=(Math.exp(-((x-d)**2)/2)+Math.exp(-((x+d)**2)/2))/2;
      line+=(i?'L':'M')+(20+i)+' '+(179-150*den);
    }
    path(line+'L420 179H20Z','#d8e9e8');
    path(line,'none',blue,3);
    path('M20 179H420','none',red);
    label(220,200,'x');label(27,25,'ρ');
    result=(english?'Distance between centers':'Distância entre centros')+' · d = '+fmt(v);
  }else{
    [0,60000,120000,180000].forEach(n=>{
      const y=180-n/1200;
      path('M72 '+y+'H431','none','#ddd3be',1);label(63,y+5,fmt(n),'end');
    });
    counts.forEach((n,i)=>{
      const x=78+36*i;
      path('M'+x+' 180v-'+n/1200+'h24V180Z',v===2009+i?red:blue);
      if(i%3===0)label(x+12,201,2009+i);
    });
    result=v+' · '+fmt(counts[v-2009])+(english?' enrollments':' matrículas');
  }
  box.querySelector('svg').innerHTML=g;
  if(!mini)box.querySelector('output').textContent=result;
}
document.querySelectorAll('[data-plot]').forEach(box=>{
  drawPlot(box);
  box.addEventListener('input',()=>drawPlot(box));
});
