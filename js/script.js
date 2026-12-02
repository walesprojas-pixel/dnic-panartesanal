
// ===== NAVEGACIÓN: selecciona la página según el parámetro pagina. =====
const key = new URLSearchParams(location.search).get('pagina');
const activePage = ['historia','carrito'].includes(key) ? key : 'index';
document.body.append(document.getElementById(activePage).content.cloneNode(true));
document.title=({index:'Productos',historia:'Historia',carrito:'Carrito'})[activePage]+' · D’nic';

// ===== CATÁLOGO: modifica aquí nombres y precios en bolivianos. null significa por cotizar. =====
window.DNIC_CATALOG = [
  {
    "id": "canela",
    "name": "Conchi Canela",
    "price": 3
  },
  {
    "id": "coco",
    "name": "Conchi Coco",
    "price": 3
  },
  {
    "id": "vainilla",
    "name": "Conchi Vainilla",
    "price": 3
  },
  {
    "id": "chocolate",
    "name": "Conchi Chocolate",
    "price": 3
  },
  {
    "id": "maracuya",
    "name": "Conchi Maracuyá",
    "price": 3
  },
  {
    "id": "frutilla",
    "name": "Conchi Frutilla",
    "price": 3
  },
  {
    "id": "royal",
    "name": "Empanada de royal",
    "price": 4
  },
  {
    "id": "brownie",
    "name": "Brownie",
    "price": 10
  },
  {
    "id": "grande",
    "name": "Hogaza de masa madre grande",
    "price": 30
  },
  {
    "id": "mediana",
    "name": "Hogaza de masa madre mediana",
    "price": 20
  },
  {
    "id": "rosca_maiz",
    "name": "Rosca de maíz",
    "price": 2
  },
  {
    "id": "empanada_maiz",
    "name": "Empanada de maíz",
    "price": 3
  },
  {
    "id": "queque",
    "name": "Queque de mantequilla",
    "price": 35
  },
  {
    "id": "cookie",
    "name": "Cookie",
    "price": 5
  },
  {
    "id": "cunape",
    "name": "Cuñapé",
    "price": 3
  },
  {
    "id": "sandwich",
    "name": "Masa madre para sándwich",
    "price": null
  }
];


// ===== CÁLCULOS: subtotales, total y mensaje de WhatsApp. =====
(function(root){
 'use strict';
 const validPrice=p=>typeof p==='number' && Number.isFinite(p) && p>=0;
 function totals(cart,catalog){
  const lines=Object.entries(cart).filter(([id,q])=>catalog.some(p=>p.id===id)&&Number.isInteger(q)&&q>0&&q<=100).map(([id,quantity])=>{
   const p=catalog.find(p=>p.id===id);const cents=validPrice(p.price)?Math.round(p.price*100):null;
   return {...p,quantity,subtotal:cents===null?null:cents*quantity/100};
  });
  return {lines,count:lines.reduce((a,p)=>a+p.quantity,0),known:lines.reduce((a,p)=>a+Math.round((p.subtotal||0)*100),0)/100,pending:lines.some(p=>p.subtotal===null),estimated:lines.some(p=>p.fromPrice)};
 }
 const money=n=>'Bs '+n.toFixed(2);
 function message(cart,catalog,note){
  const t=totals(cart,catalog);
  if(!t.lines.length)return '';
  return 'Hola, D’nic. Quiero hacer mi pedido de estos productos:\n\n'+t.lines.map(p=>`${p.quantity} × ${p.name} — ${p.subtotal===null?'por cotizar':(p.fromPrice?'desde ':'')+money(p.price)+' c/u · '+(p.fromPrice?'desde ':'')+money(p.subtotal)}`).join('\n')+'\n\n'+(t.pending?'Total: pendiente de cotización.'+(t.known?'\nSubtotal de productos con precio: '+(t.estimated?'desde ':'')+money(t.known)+'.':''):'Total de productos: '+(t.estimated?'desde ':'')+money(t.known)+'.')+(t.estimated?'\nLos precios «desde» son iniciales y requieren confirmación.':'')+(note.trim()?'\n\nNotas: '+note.trim():'')+'\n\n¿Me confirman disponibilidad, total final y cómo coordinar la entrega o recogida?';
 }
 const api={totals,money,message};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DnicCart=api;
})(typeof window==='undefined'?this:window);

'use strict';
const catalog=window.DNIC_CATALOG;
const {totals,money,message}=window.DnicCart;

// ===== ALMACENAMIENTO: conserva el carrito entre páginas. =====
let cart={};
try {const saved=JSON.parse(localStorage.getItem('dnic-cart-v1')||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))cart=Object.fromEntries(totals(saved,catalog).lines.map(p=>[p.id,p.quantity]));}catch{}
// Local files may have separate storage for each page. Carry the basket in this tab.
if (location.protocol === 'file:' && window.name.startsWith('dnic-cart:')) {
 try {
  const shared = JSON.parse(window.name.slice(10));
  cart = Object.fromEntries(totals(shared,catalog).lines.map(p => [p.id,p.quantity]));
 } catch {}
}
let toastTimer;
function announce(text){const el=document.querySelector('#cart-status');el.textContent=text;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3500);}
function save(){if(location.protocol==='file:')window.name='dnic-cart:'+JSON.stringify(cart);try{localStorage.setItem('dnic-cart-v1',JSON.stringify(cart));}catch{}}
function priceLabel(p){return typeof p.price==='number'&&Number.isFinite(p.price)&&p.price>=0?(p.fromPrice?'Desde ':'')+money(p.price):'Por cotizar';}

// ===== CARRITO: dibuja productos, cantidades y totales. =====
function render(){
 const t=totals(cart,catalog);const items=document.querySelector('#cart-items');document.querySelectorAll('.cart-count').forEach(el=>el.textContent=t.count);
 if(!items)return;
 items.replaceChildren();
 if(!t.lines.length){const p=document.createElement('p');p.className='empty-cart';p.textContent='Tu carrito espera su primera Conchi. Elige un sabor o agrega un pan para comenzar.';items.append(p);}
 t.lines.forEach(p=>{
  const row=document.createElement('article');row.className='cart-line';
  const title=document.createElement('h4');title.textContent=p.name;
  const unit=document.createElement('p');unit.textContent=priceLabel(p)+' / unidad';
  const info=document.createElement('div');info.append(title,unit);
  const controls=document.createElement('div');controls.className='line-controls';
  const minus=document.createElement('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Reducir '+p.name);minus.disabled=p.quantity<=1;minus.onclick=()=>change(p.id,-1);
  const count=document.createElement('span');count.textContent=p.quantity;count.setAttribute('aria-label',p.quantity+' unidades');
  const plus=document.createElement('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Aumentar '+p.name);plus.disabled=p.quantity>=100;plus.onclick=()=>change(p.id,1);
  controls.append(minus,count,plus);
  const subtotal=document.createElement('strong');subtotal.className='line-subtotal';subtotal.textContent=p.subtotal===null?'Por cotizar':(p.fromPrice?'Desde ':'')+money(p.subtotal);
  const remove=document.createElement('button');remove.type='button';remove.className='remove-item';remove.textContent='Quitar';remove.setAttribute('aria-label','Quitar '+p.name);remove.onclick=()=>{delete cart[p.id];save();render();announce(p.name+' eliminado del carrito.');document.querySelector('#clear-cart').focus();};
  row.append(info,controls,subtotal,remove);items.append(row);
 });
 document.querySelectorAll('.cart-count').forEach(el=>el.textContent=t.count);
 document.querySelector('#cart-units').textContent=t.count;
 document.querySelector('#cart-total').textContent=!t.count?'—':t.pending?'Por cotizar':(t.estimated?'Desde ':'')+money(t.known);
 document.querySelector('#known-row').hidden=!(t.pending&&t.known>0);
 document.querySelector('#known-total').textContent=(t.estimated?'Desde ':'')+money(t.known);
 document.querySelector('#pricing-note').textContent=t.estimated?'Los importes «desde» son precios iniciales. Confirma el precio final del queque y los demás productos por WhatsApp. La entrega se cotiza aparte.':t.pending?'Hay productos sin precio definido. El total se confirma por WhatsApp; no son productos gratuitos.':'El total incluye los productos. La entrega, si corresponde, se coordina y cotiza por separado.';
 document.querySelector('#checkout').disabled=!t.count;
 document.querySelector('#clear-cart').disabled=!t.count;
}

// ===== CONTROLES: aumentar, reducir y agregar productos. =====
function change(id,delta){cart[id]=Math.min(100,Math.max(1,(cart[id]||0)+delta));save();render();const buttons=[...document.querySelectorAll('.line-controls button')];const label=(delta>0?'Aumentar ':'Reducir ')+catalog.find(p=>p.id===id).name;const target=buttons.find(b=>b.getAttribute('aria-label')===label&&!b.disabled);if(target)target.focus();}
function add(id,n=1){const p=catalog.find(p=>p.id===id);if(!p)return;const before=cart[id]||0;cart[id]=Math.min(100,before+n);save();render();announce(cart[id]===before?'Máximo de 100 unidades por producto.':`${cart[id]-before} × ${p.name} agregado al carrito.`);}
function cardQuantity(card){const input=card.querySelector('.product-quantity');const n=Math.min(100,Math.max(1,Math.round(Number(input.value)||1)));input.value=n;card.querySelector('[data-step="-1"]').disabled=n<=1;card.querySelector('[data-step="1"]').disabled=n>=100;return n;}

// ===== CATÁLOGO: conecta botones y cantidades. =====
document.querySelectorAll('[data-product-card]').forEach(card=>{const input=card.querySelector('.product-quantity');input.addEventListener('change',()=>cardQuantity(card));card.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{input.value=cardQuantity(card)+Number(button.dataset.step);cardQuantity(card);});cardQuantity(card);});
document.querySelectorAll('[data-add]').forEach(button=>button.addEventListener('click',()=>{const card=button.closest('[data-product-card]');add(button.dataset.add,card?cardQuantity(card):1);}));
document.querySelectorAll('[data-price]').forEach(el=>el.textContent=priceLabel(catalog.find(p=>p.id===el.dataset.price)));
if(document.querySelector('#clear-cart'))document.querySelector('#clear-cart').onclick=()=>{cart={};save();render();announce('Carrito vacío.');document.querySelector('#pedido .text-link').focus();};

// ===== WHATSAPP: cambia el número 59168768975 aquí si corresponde. =====
if(document.querySelector('#checkout'))document.querySelector('#checkout').onclick=()=>{const text=message(cart,catalog,document.querySelector('#order-note').value);if(text)window.open('https://wa.me/59168768975?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');};
window.addEventListener("pageshow",()=>{try{const shared=location.protocol==="file:" && window.name.startsWith("dnic-cart:") ? window.name.slice(10) : localStorage.getItem("dnic-cart-v1");cart=JSON.parse(shared)||cart;}catch{} render();});
render();


// ===== CARRUSEL: navegación, pausa y reproducción automática (3500 ms). =====
(()=>{const root=document.querySelector('.showcase');if(!root)return;const slides=[...root.querySelectorAll('.showcase-slide')],dots=[...root.querySelectorAll('.showcase-dots button')],play=root.querySelector('.showcase-play');let index=0,timer,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;function show(n){index=(n+slides.length)%slides.length;slides.forEach((s,i)=>s.hidden=i!==index);dots.forEach((d,i)=>d.setAttribute('aria-current',String(i===index)));root.querySelector('.showcase-count').textContent=String(index+1).padStart(2,'0')+' / '+slides.length;}function start(){clearInterval(timer);if(!paused)timer=setInterval(()=>show(index+1),3500);play.textContent=paused?'▶':'Ⅱ';play.setAttribute('aria-label',paused?'Reproducir carrusel':'Pausar carrusel');}function go(n){show(n);start();}root.querySelector('.prev').onclick=()=>go(index-1);root.querySelector('.next').onclick=()=>go(index+1);dots.forEach((d,i)=>d.onclick=()=>go(i));play.onclick=()=>{paused=!paused;start();};root.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));}});root.addEventListener('mouseenter',()=>clearInterval(timer));root.addEventListener('mouseleave',start);let x;root.addEventListener('touchstart',e=>x=e.changedTouches[0].clientX,{passive:true});root.addEventListener('touchend',e=>{if(x!==undefined){let delta=e.changedTouches[0].clientX-x;if(Math.abs(delta)>45)go(index+(delta<0?1:-1));x=undefined;}},{passive:true});start();})();
