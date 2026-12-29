const $ = s => document.querySelector(s);
const road = $('#road'), length = road.getTotalLength();
const point = ratio => road.getPointAtLength(length * ratio);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let seed = 76233;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
let terrain = '';
for(let k=-14;k<38;k++){
  let d='';
  for(let x=-10;x<=630;x+=5){
    const y=k*11+20*Math.sin((x+k*7)/44)+32*Math.cos(x/71-k*.12)+8*Math.sin(x/20-k*.2);
    d+=(x===-10?'M':'L')+x+' '+y.toFixed(1);
  }
  terrain+='<path d="'+d+'" fill="none" stroke="#629788" opacity=".14"/>';
}
for(let j=0;j<340;j++){
  const x=rnd()*620,y=rnd()*326;
  if(x>236&&x<387&&y<90 || x>522&&y<120 || x<110&&y>265)continue;
  let free=true;
  for(let n=0;n<=100;n++){
    const p=point(n/100);
    if(Math.hypot(x-p.x,y-p.y-7)<45){free=false;break}
  }
  if(free)terrain+='<use href="#pine" transform="translate('+x+' '+y+') scale('+(.5+rnd()*.88)+')"/>';
}
$('#terrain').innerHTML=terrain;
const stops=[];
for(let i=1;i<10;i++){
  const p=point(i/10), el=document.createElementNS('http://www.w3.org/2000/svg','circle');
  el.setAttribute('cx',p.x);el.setAttribute('cy',p.y);
  el.setAttribute('r',6.2);el.setAttribute('stroke','#17282e');el.setAttribute('stroke-width','3');
  $('#marks').append(el);stops.push(el);
}
let progress=0, frame;
const travel=document.querySelectorAll('.travel');
function position(x){
  progress=x;
  const p=point(x), a=point(x-.003), b=point(x+.003);
  const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  $('#car').setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+angle+')');
  travel.forEach(el=>el.setAttribute('stroke-dasharray',(x*length)+' '+(length+2)));
  stops.forEach((c,i)=>c.setAttribute('fill',(i+1)/10<=x?'#c0fc62':'#d2deda'));
}
const original=[6,8,4], sales=original.slice();
const plus=$('#plus'), seller=$('#seller'), win=$('#win');
function party(){
  win.hidden=false;
  if(reduced.matches)return;
  for(let n=0;n<40;n++){
    const c=document.createElement('span');
    c.className='confetti';
    c.style.left=rnd()*100+'%';
    c.style.background=['#baff4e','#fff','#59e6db','#ffd33c'][n%4];
    $('.board').append(c);
    const a=c.animate([{transform:'translateY(-16px)'},{transform:'translateY(380px) rotate(670deg)'}],{duration:1200+rnd()*650,delay:rnd()*230});
    a.onfinish=()=>c.remove();
  }
}
function render(initial=false){
  cancelAnimationFrame(frame);
  const n=sales[seller.selectedIndex],name=seller.value,remaining=10-n;
  $('#avatar').textContent=name[0];
  $('#amount').textContent=n+' de 10 vendas';
  $('#pct').textContent=n*10+'%';
  const msg = remaining===0?'Meta atingida!':remaining===1?'Falta 1 venda':'Faltam '+remaining+' vendas';
  $('#status').textContent=msg;
  $('#hint').textContent=initial?'Simule uma venda para mover o carro na pista.':name+' chegou a '+n*10+'% da meta. '+msg+(remaining?'.':'');
  plus.innerHTML=remaining?'<b>+</b> Simular venda':'Jogar de novo';
  win.hidden=true;
  const t0=performance.now(), from=progress,to=n/10;
  function tick(now){
    const k=initial||reduced.matches?1:Math.max(0,Math.min(1,(now-t0)/620));
    position(k===1?to:from+(to-from)*(1-(1-k)**3));
    if(k<1)frame=requestAnimationFrame(tick);
    else if(!remaining)party();
  }
  tick(t0);
}
plus.onclick=()=>{
  const i=seller.selectedIndex;
  sales[i]=sales[i]===10?original[i]:sales[i]+1;
  render();
};
$('#restart').onclick=()=>{sales[seller.selectedIndex]=original[seller.selectedIndex];render()};
seller.onchange=()=>render();
render(true);

const choices=document.querySelectorAll('.choices button');
choices.forEach(btn=>btn.onclick=()=>{
  choices.forEach(b=>{
    b.setAttribute('aria-pressed',b===btn);
    document.getElementById(b.getAttribute('aria-controls')).hidden=b!==btn;
  });
  if(matchMedia('(max-width:940px)').matches) $('.examples').scrollIntoView({block:'nearest'});
});
$('#bars').innerHTML=[['Lucas',21],['Ana',18],['Marina',16],['Paula',12],['Renato',9]].map(([s,n])=>
  '<div class="bar '+(n<14.5?'low':'')+'">'+s+'<div class="meter"><span style="width:'+n/30*100+'%"></span></div>'+n+'</div>').join('');
const need=$('#need');
function compose(){
  const subject='Proposta de consultoria | '+need.value;
  const body='Olá, Romulo!\n\nGostaria de uma proposta para minha empresa.\n\nObjetivo: '+need.value+'.\nEmpresa: \nSistemas ou planilhas que usamos: \nO que queremos acompanhar: \n\nPodemos marcar uma conversa?';
  $('#mail').href='mailto:azziromulo95@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
}
need.onchange=compose;
compose();
function menu(open){
  $('.menu').setAttribute('aria-expanded',open);
  $('nav').classList.toggle('open',open);
}
$('.menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('.menu').focus()}});
