'use strict';
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const PIXEL='784586173000434';
const FONTES='https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&family=Figtree:wght@400;600;700&display=swap';

/* Modo local: arquivo aberto no computador ou servidor de teste na própria rede. */
const LOCAL=!/^https?:$/.test(location.protocol)||/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\]|0\.0\.0\.0)|\.local$/.test(location.hostname);
const folha=document.createElement('link'); folha.rel='stylesheet'; folha.href=LOCAL?'assets/fonts/fontes.css':FONTES; document.head.appendChild(folha);
window.simulados=[];

/* Consentimento e Meta Pixel: nada é carregado nem disparado sem o aceite. */
let escolha=null; try{escolha=localStorage.getItem('cookies')}catch(e){}
let ligado=false;
function evento(...a){
  if(escolha!=='sim')return;
  if(LOCAL){window.simulados.push(a[0]);console.info('[modo local] Pixel simulado:',a[0]);return}
  window.fbq('track',...a);
}
function ligaPixel(){
  if(!LOCAL){
    if(window.fbq){window.fbq('consent','grant')}
    else{!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init',PIXEL)}
  }
  if(!ligado){ligado=true;evento('PageView');evento('ViewContent',{content_name:'Negócio em Ordem'})}
}
function aplica(v){escolha=v;if(v==='sim')ligaPixel();else if(window.fbq)window.fbq('consent','revoke')}
/* Leva o foco do teclado a um elemento sem rolar a página. */
function focar(el){if(!el.matches('a,button,input,select,summary'))el.tabIndex=-1;el.focus({preventScroll:true})}
let voltar=null;
const ck=$('#ck'); ck.hidden=!!escolha; if(escolha==='sim')ligaPixel();
new ResizeObserver(()=>document.body.style.setProperty('--ck',ck.offsetHeight+'px')).observe(ck);
$$('[data-ck]').forEach(b=>b.onclick=()=>{const v=b.dataset.ck;try{localStorage.setItem('cookies',v)}catch(e){}ck.hidden=true;aplica(v);
  if(ck.contains(document.activeElement)||document.activeElement===document.body)focar(voltar||$('h1'));voltar=null});
addEventListener('storage',e=>{if(e.key==='cookies'){aplica(e.newValue);ck.hidden=!!e.newValue}});
$('#rever').onclick=e=>{e.preventDefault();voltar=e.currentTarget;ck.hidden=false;$('[data-ck]').focus()};
$$('.priv').forEach(a=>a.onclick=e=>{e.preventDefault();$('#pol').showModal()});

/* Navegação sem mudar o endereço da página (mantém os parâmetros de entrada). */
$$('a[href^="#"]:not([href="#"])').forEach(a=>a.onclick=e=>{e.preventDefault();const alvo=$(a.getAttribute('href'));focar(alvo.querySelector('h1,h2')||alvo);alvo.scrollIntoView()});

/* Repasse das UTMs de entrada ao checkout da Kiwify. Nada é gravado. */
const entrada=new URLSearchParams(location.search);
const utms=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].filter(k=>entrada.get(k));
if(utms.length)$$('a[href^="https://pay.kiwify.com.br/"]').forEach(a=>{const u=new URL(a.href);utms.forEach(k=>u.searchParams.set(k,entrada.get(k)));a.href=u.href});

/* Análise */
const MODULOS={'Não sei quanto sobra':['Caixa','Entradas, saídas e quanto sobrou.'],'Pedido se perde':['Pedidos','Acompanhe do início ao fim.'],'Estoque acaba sem aviso':['Estoque','Aviso antes de acabar.'],'Cliente não volta':['Clientes','Veja quem sumiu e chame de volta.']};
const dlg=$('#dlg'), f=$('#f'), scan=$('#scan'), res=$('#res'), mentor=$('#mentor'); let timers=[];
const ZAP='https://wa.me/5521965367765';
function zerar(){timers.forEach(clearTimeout);timers=[];f.hidden=false;scan.hidden=res.hidden=true;$$('.etapas li').forEach(e=>e.className='')}
$$('.abrir').forEach(b=>b.onclick=()=>{zerar();dlg.showModal()});
$('.x').onclick=()=>dlg.close();
dlg.onclose=()=>timers.forEach(clearTimeout);
f.onsubmit=e=>{
  e.preventDefault(); const d=Object.fromEntries(new FormData(f)); const [modulo,desc]=MODULOS[d.dor];
  f.hidden=true; scan.hidden=false; focar(scan.querySelector('h3')); evento('Lead');
  $$('.etapas li').forEach((li,n)=>timers.push(setTimeout(()=>li.className='ok',900*(n+1))));
  timers.push(setTimeout(()=>{
    scan.hidden=true; res.hidden=false; focar($('#modulo'));
    $('#modulo').textContent=modulo;
    $('#ola').textContent=d.nome+', para "'+d.dor.toLowerCase()+'", veja o módulo '+modulo+'.';
    $('#desc').textContent=desc;
    const link=ZAP+'?text='+encodeURIComponent(`Olá! Fiz a análise no site.\nNome: ${d.nome}\nNegócio: ${d.empresa}\nTipo: ${d.tipo}\nFaturamento: ${d.faturamento}\nProblema: ${d.dor}`);
    if(LOCAL)mentor.dataset.destino=link; else mentor.href=link;
  },3600));
};

/* No modo local, checkout e WhatsApp não abrem: só mostram o destino. */
if(LOCAL){
  $('#local').hidden=false;
  $$('a[href^="https://pay.kiwify.com.br/"],a[href^="https://wa.me/"]').forEach(a=>{
    a.dataset.destino=a.href; a.href='#';
    a.addEventListener('click',e=>{e.preventDefault();$('#destino').textContent=decodeURIComponent(a.dataset.destino);$('#sim').showModal()});
  });
}
