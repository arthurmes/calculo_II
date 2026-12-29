'use strict';
function solve(L,R,t,n){
  const dx=2/n, speed=Math.max(Math.abs(L),Math.abs(R));
  let u=Array.from({length:n},(_,i)=>i<n/2?L:R);
  const steps=Math.max(1,Math.ceil(t*speed/(.8*dx)));
  const flux=(a,b)=>(a*a+b*b)/4-Math.max(Math.abs(a),Math.abs(b))*(b-a)/2;
  for(let k=0;k<steps;k++){
    const f=u.map((a,i)=>flux(a,u[i+1]??a));
    u=u.map((a,i)=>a-t/(steps*dx)*(f[i]-(f[i-1]??flux(a,a))));
  }
  const a=t*(L>=R?(L+R)/2:L), b=L>=R?a:t*R;
  return {u,a,b,dx};
}
const el=id=>document.getElementById(id);
const fmt=x=>x.toFixed(2).replace('.',',');
function draw(){
  const [L,R,t,n]=['left','right','time','mesh'].map(id=>Number(el(id).value));
  const {u,a,b,dx}=solve(L,R,t,n);
  const point=(x,y)=>(220+190*x)+','+(129-100*y);
  el('num').setAttribute('d','M'+u.map((v,i)=>point(i*dx-1,v)+'L'+point((i+1)*dx-1,v)).join('L'));
  el('exact').setAttribute('d','M'+[point(-1,L),point(a,L),point(b,R),point(1,R)].join('L'));
  for(const [id,v] of [['lo',L],['ro',R],['to',t]])el(id).textContent=fmt(v);
  el('kind').textContent=L===R?'Estado constante':t===0?'Dado inicial':L>R?'Choque':'Rarefação';
  el('result').textContent=L===R?'O perfil permanece constante.':L>R?
    'A velocidade do choque é '+fmt((L+R)/2)+'. Em t = '+fmt(t)+', sua posição é x = '+fmt(a)+'.':
    'Em t = '+fmt(t)+', as bordas do leque estão em x = '+fmt(a)+' e x = '+fmt(b)+'.';
  el('tip').textContent=L>R?'Dobre o número de células e observe a espessura da transição em vermelho.':L<R?'Avance o tempo e observe como muda a inclinação da solução entre as bordas.':'Mude um dos estados para gerar uma onda.';
}
for(const [id,l,r] of [['shock',1,0],['fan',0,1],['still',1,-1]]){
  el(id).onclick=()=>{el('left').value=l; el('right').value=r; el('time').value=.55;draw()};
}
el('laboratorio').oninput=draw;
draw();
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
  const name=p=>p.id==='calculo'?'Cálculo II':nav.find(a=>a.hash==='#'+p.id).textContent;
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