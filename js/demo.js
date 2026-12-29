(()=>{'use strict';
const q=s=>document.querySelector(s), R=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const prod=[['Camiseta',6,4,45],['Boné',5,3,35],['Caneca',8,3,25]];
const ped=[{n:101,c:'Ana',p:'Camiseta',v:45,e:1},{n:100,c:'Bruno',p:'Caneca',v:25,e:2}];
const fases=['Recebido','Preparando','Entregue'], nomes=['Carla','Diego','Elisa','Fábio'], chamados=[];
const sumidos=[['Marta',45],['Paulo',62]];
let aba='caixa',entrou=70,saiu=30,auto=0;
const linha=(a,b)=>`<div class="linha"><span>${a}</span>${b}</div>`;
const telas={
caixa:()=>`<div class="resumo"><div>Entrou<b>${R(entrou)}</b></div><div>Saiu<b>${R(saiu)}</b></div><div>Sobrou<b class="alerta">${R(entrou-saiu)}</b></div></div>`+ped.slice(0,4).map(p=>linha(`Venda #${p.n}`,`<b>+ ${R(p.v)}</b>`)).join('')+linha('Compra de embalagens','<b>− '+R(30)+'</b>'),
vendas:()=>ped.slice(0,5).map(p=>linha(`#${p.n} ${p.c}, ${p.p}`,`<button type="button" data-ped="${p.n}">${fases[p.e]}${p.e<2?' (avançar)':' ✓'}</button>`)).join(''),
estoque:()=>prod.map(([n,t,m])=>linha(n,`<span class="${t<=m?'alerta':''}">${t} un.${t<=m?' · repor':''}</span>`)).join(''),
clientes:()=>sumidos.map(([n,d])=>linha(`${n}: sem comprar há ${d} dias`,`<button type="button" data-cli="${n}">${chamados.includes(n)?'Chamado ✓':'Marcar como chamado'}</button>`)).join('')+ped.slice(0,3).map(p=>linha(p.c,'<span>cliente recente</span>')).join('')};
function mostra(){q('#tela').innerHTML=telas[aba]();document.querySelectorAll('[data-aba]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.aba===aba))}
function vende(){
  const n=ped[0].n+1, p=prod.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])[0];
  if(!p){q('#aviso').textContent='Estoque de exemplo zerado.';return}
  p[1]--;entrou+=p[3];ped.unshift({n,c:nomes[n%4],p:p[0],v:p[3],e:0});mostra();
  q('#aviso').textContent=`Venda #${n} (${p[0]}): caixa, pedidos e estoque atualizados.`;
}
q('#app').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;auto=9;
  const {aba:a,ped:n,cli}=b.dataset;
  if(b.id==='vender')return vende();
  if(a)aba=a;
  if(n){const p=ped.find(x=>x.n==n);p.e=Math.min(2,p.e+1)}
  if(cli&&!chamados.includes(cli))chamados.push(cli);
  mostra();
  if(n)q(`[data-ped="${n}"]`).focus();
  if(cli)q(`[data-cli="${cli}"]`).focus();
};
/* Roda sozinho algumas vendas até a pessoa tocar na demonstração. */
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>{const r=q('#app').getBoundingClientRect();if(auto<3&&r.top<innerHeight*.6&&r.bottom>200){auto++;vende()}},3500);
function calcula(){const m=+q('#mens').value;q('#vm').textContent=R(m)+' por mês';q('#a1').textContent=R(m*12);q('#a2').textContent=R(m*24);q('#dif').textContent=R(m*24-97)}
q('#mens').oninput=calcula;mostra();calcula();
})();
