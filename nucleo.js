// Núcleo: datos, banderas, siluetas, ficha, resultado y navegación entre vistas
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),N=(n,d=1)=>Number(n).toLocaleString('es-ES',{useGrouping:'always',maximumFractionDigits:d}),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),up=s=>s?s[0].toUpperCase()+s.slice(1):s;
const HEX={rojo:'#d8232f',azul:'#123f9c',celeste:'#5cb6ea',blanco:'#fff',verde:'#12873f',amarillo:'#ffcf1f',negro:'#111',naranja:'#f58220',granate:'#8a1538',gris:'#9aa3a6'};
const G={P:[],by:{},S:{},Q:[],M:null,url:{},ras:{},vistas:{},uid:0};
const mezcla=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const nP=n=>n+(n==1?' país':' países');
const guarda={get(k,d){try{return JSON.parse(localStorage.getItem('pyb:'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('pyb:'+k,JSON.stringify(v))}catch{}}};
// Magnitudes compartidas por «Ordena» y «Quién es quién»
const MAG={
 area:{n:'Superficie',v:p=>p.area_km2,f:v=>N(v,v<10?2:0)+' km²',log:1,mas:'mayor',q:['¿Su superficie supera los X?','¿Su superficie no llega a X?']},
 poblacion:{n:'Población',v:p=>p.poblacion,f:v=>N(v)+' hab.',log:1,mas:'más poblado',q:['¿Tiene más de X?','¿Tiene menos de X?']},
 altura:{n:'Punto más alto',v:p=>p.punto_mas_alto.metros,f:v=>N(v)+' m',sub:p=>p.punto_mas_alto.nombre,q:['¿Su cima supera los X?','¿Su cima no llega a X?']},
 rio:{n:'Río más largo',v:p=>p.rio_mas_largo?.km??null,f:v=>N(v)+' km',log:1,sub:p=>p.rio_mas_largo?.nombre,nota:'Cuenta el curso total del río, aunque solo cruce o bordee el país.'},
 densidad:{n:'Densidad',v:p=>p.poblacion/p.area_km2,f:v=>N(v,v<10?1:0)+' hab./km²',log:1},
 costa:{n:'Kilómetros de costa',nota:'La cifra de costa cambia mucho según el detalle con que se mida.',v:p=>p.costa_km||null,f:v=>N(v)+' km',log:1},
 vida:{n:'Esperanza de vida',v:p=>p.esperanza_vida,f:v=>N(v)+' años'},
 pib:{n:'PIB por habitante',v:p=>p.pib_per_capita_usd_ppa,f:v=>N(v)+' $',log:1},
 vecinos:{n:'Países vecinos',v:p=>p.num_vecinos,f:v=>N(v)+' vecinos',q:['¿Tiene más de X?','¿Tiene menos de X?'],ent:1}
};
const cont=p=>p.continentes;
// Silueta con la bandera encajada a medio camino entre recortarla y estirarla
const sil=(p,modo='bandera',cls='')=>{const s=G.S[p.id];if(!s)return'';const[x,y,w,h]=s.caja,r=p.bandera.ratio,b=w/h,m=Math.sqrt(r*b);let W=w,H=w/m;if(H<h){H=h;W=h*m}const id='k'+G.uid++,sq=Math.max(w,h)+16,poco=p.silueta.relleno<.12,im=`<image href="${E(G.url[p.id])}" x="${x+(w-W)/2}" y="${y+(h-H)/2}" width="${W}" height="${H}" preserveAspectRatio="none"`;
 return`<svg class="${cls}" viewBox="${x+w/2-sq/2} ${y+h/2-sq/2} ${sq} ${sq}" ${modo=='bandera'?`role="img" aria-label="Silueta de ${E(p.nombre)}"`:'role="img" aria-label="Silueta de un país"'}>`+(modo=='bandera'?`<clipPath id="${id}"><path d="${E(s.d)}" clip-rule="evenodd"/></clipPath>${poco?im+' opacity=".22"/>':''}${im} clip-path="url(#${id})"/><path d="${E(s.d)}" fill="none" stroke="var(--ink)" stroke-width="${poco?1:2}"/>`:`<path d="${E(s.d)}" fill="var(--ink)" stroke="var(--ink)" stroke-width="${poco?6:0}" fill-rule="evenodd"/>`)+'</svg>'};
const flag=(p,c='flg sh',alt='')=>`<img class="${c}" src="${E(G.url[p.id])}" alt="${E(alt)}" draggable="false">`;
// Botonera de una sola opción
const seg=(id,ops,val,fn)=>{const el=$(id);const pinta=()=>el.innerHTML=ops().map(([v,t,off])=>`<button data-v="${E(v)}" aria-pressed="${v==val()}"${off?' disabled':''}>${t}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){fn(b.dataset.v);el.closest('.set')?.dispatchEvent(new Event('pinta'))}};el.closest('.set')?.addEventListener('pinta',pinta);pinta()};
// Arrastre con umbral; en táctil deja el gesto horizontal para desplazar la bandeja
const arrastra=(zona,sel,h)=>{zona.addEventListener('pointerdown',e=>{const c=e.target.closest(sel);if(!c||e.button)return;const x0=e.clientX,y0=e.clientY,id=e.pointerId;let on=false,data=null;
 const mv=v=>{if(v.pointerId!=id)return;if(!on){const dx=v.clientX-x0,dy=v.clientY-y0;if(Math.hypot(dx,dy)<9)return;if(v.pointerType!='mouse'&&Math.abs(dx)>Math.abs(dy)*1.6)return;on=true;data=h.start(c,v);try{zona.setPointerCapture(id)}catch{}}v.preventDefault();h.move(data,v)};
 const fin=v=>{if(v.pointerId!=id)return;removeEventListener('pointermove',mv);removeEventListener('pointerup',fin);removeEventListener('pointercancel',fin);if(on){h.end(data,v,v.type=='pointercancel');const stop=k=>{k.stopPropagation();k.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),50)}};
 addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',fin);addEventListener('pointercancel',fin)})};
// Resultado final de cualquier juego
const resultado=(html,bs)=>{$('rs').innerHTML=html+`<div class="bs">${bs.map((b,i)=>`<button class="b ${i?'':'hot'}" data-i="${i}">${b[0]}</button>`).join('')}</div>`;$('rs').scrollTop=0;$('rs').onclick=e=>{const i=e.target.dataset.i;if(i!=null){if(!bs[i][2])$('dr').close();bs[i][1]()}};if(!$('dr').open)$('dr').showModal()};
// Menú para cambiar de juego en cualquier momento; mientras está abierto, el reloj se para
const JUEGOS=[['fichero','Fichero'],['ordena','Ordena'],['mapa-ciego','Mapa ciego'],['quien-es-quien','Quién es quién'],['ruta','De frontera en frontera'],['cuanto-cabe','¿Cuánto cabe?'],['ranking','Ranking mundial']];
const menu=()=>{let m=G.modo;const t0=Date.now(),act=location.hash.slice(1),h=()=>{$('mm').innerHTML=`<h2>Elige un juego</h2><div class="mmo" role="group" aria-label="Modo de juego">${Object.keys(MODOS).map(k=>`<button data-m="${k}" aria-pressed="${k==m}">${MODOS[k][0]}</button>`).join('')}</div><div class="mju">${JUEGOS.map(([v,n])=>`<button data-v="${v}"${v==act?' class="ac"':''}><span>${n}</span>${v==act?'<small>Estás aquí. Empezar de nuevo</small>':''}</button>`).join('')}</div><div class="bs"><button class="b hot" data-v="inicio">Ir a la portada</button><button class="b" data-x="1">Seguir jugando</button></div>`};h();
 $('mm').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m){m=b.dataset.m;h()}else if(b.dataset.x)$('dm').close();else{G.modo=m;guarda.set('modo',m);$('dm').close();ir(b.dataset.v)}};
 $('dm').onclick=e=>{if(e.target==$('dm'))$('dm').close()};G.pausa=t0;$('dm').onclose=()=>{if(!G.pausa)return;const ms=Date.now()-G.pausa;G.pausa=0;G.partida?.corre(ms)};$('dm').showModal()};
document.addEventListener('click',e=>{if(e.target.closest?.('.mn'))menu()});
// Opciones al azar: «el» guarda lo elegido ('azar' por defecto) y sortea lo que falte
const segA=(id,ops,el,k,fn)=>seg(id,()=>[['azar','Al azar'],...ops()],()=>el[k],v=>{el[k]=v;fn?.()});
const sortea=(el,L)=>Object.fromEntries(Object.keys(L).map(k=>[k,el[k]=='azar'||el[k]==null?mezcla(L[k])[0]:el[k]]));
const plega=h=>`<button class="b hot go" id="go">Jugar</button><details class="pers"><summary>Personalizar</summary><p class="nota">Todo sale al azar en cada partida, salvo lo que fijes aquí.</p>${h}</details>`;
// Ficha de dos caras
let cur=null,lista=[];
const row=(k,v)=>v==null||v===''?'':`<dt>${k}</dt><dd>${E(v)}</dd>`;
const ficha=(p,keep,L,rev)=>{if(L)lista=L;cur=p;const b=p.bandera;if(!keep)$('in').classList.toggle('t',!!rev);
 $('fr').innerHTML=sil(p,'bandera','m')+flag(p,'big','Bandera de '+p.nombre)+`<div><h2>${E(p.nombre)}</h2><p>${E(p.region)}${p.silueta.nota?'. Silueta: '+E(p.silueta.nota):''}</p></div>`;
 $('bk').innerHTML=`<h2>${E(p.nombre)}</h2><p>${E(p.anecdota)}</p><dl>`+row('Nombre oficial',p.nombre_oficial)+row('Estatus',up(p.estatus))+row('Capital',[p.capital,...p.otras_capitales].join('; '))+row(p.continentes.length>1?'Continentes':'Continente',p.continentes.join(', '))+row('Superficie',N(p.area_km2,2)+' km² ('+p.puesto_area+'.º)')+row('Población',N(p.poblacion)+' ('+p.puesto_poblacion+'.º)')+row('Densidad',N(p.densidad)+' hab./km²')+row(p.idiomas.length>1?'Idiomas oficiales':'Idioma oficial',up(p.idiomas.join(', ')))+row('Moneda',p.monedas.map(m=>up(m.nombre)+' ('+m.codigo+')').join(', '))+row('Punto más alto',p.punto_mas_alto.nombre+', '+N(p.punto_mas_alto.metros)+' m')+row('Río más largo',p.rio_mas_largo?p.rio_mas_largo.nombre+', '+N(p.rio_mas_largo.km)+' km':'Sin río destacable')+(p.rio_interior&&p.rio_interior!=p.rio_mas_largo?.nombre?row('Río más largo dentro del país',p.rio_interior):'')+row('Costa',p.sin_litoral?'Sin salida al mar':N(p.costa_km)+' km')+row('Vecinos',p.vecinos.map(i=>G.by[i].nombre).join(', ')||'Ninguno por tierra')+row('Hemisferio',up(p.hemisferio))+`</dl><h3>Su bandera</h3><div class="pal">${b.colores.map(c=>`<span style="flex:${Math.max(4,b.colores_pct[c])};background:${E(b.colores_hex[c]||HEX[c])}"></span>`).join('')}</div><dl>`+row('Colores',up(b.colores.join(', ')))+row('Forma',up(b.formas.join(', ')))+row('Franjas',b.num_franjas)+row('Símbolos',up(b.simbolos.join(', '))||'Ninguno')+row('Estrellas',b.num_estrellas||null)+row('Proporción',b.proporcion)+`</dl><h3>Más pistas</h3><dl>`+row('Independencia',p.independencia.año?p.independencia.año+(p.independencia.de?', de '+p.independencia.de:''):null)+row('Forma de Estado',p.monarquia?'Monarquía':'República u otra')+row('Conduce por la',up(p.conduce_por))+row('Organizaciones',p.organizaciones.join(', '))+row('Esperanza de vida',p.esperanza_vida?N(p.esperanza_vida)+' años':null)+row('PIB per cápita (PPA)',p.pib_per_capita_usd_ppa?N(p.pib_per_capita_usd_ppa)+' $':null)+row('Símbolo nacional',up(p.simbolo_nacional))+row('Teléfono y web',p.prefijo+' · '+p.dominio)+'</dl>';
 $('bk').scrollTop=0;$('pv').hidden=$('nx').hidden=lista.length<2;if(!$('d').open)$('d').showModal()};
const paso=n=>{const i=lista.indexOf(cur);ficha(lista[(i+n+lista.length)%lista.length],true)};
// Vistas: cada juego registra {html, entra()}; el nombre va en el hash
const ir=v=>{if(location.hash.slice(1)!=v&&!(v=='inicio'&&!location.hash))location.hash=v;else pon()};
const pon=()=>{const v=G.vistas[location.hash.slice(1)]?location.hash.slice(1):'inicio';for(const d of document.querySelectorAll('dialog[open]'))d.close();G.sale?.();G.sale=null;$('app').innerHTML=G.vistas[v].html;scrollTo(0,0);G.vistas[v].entra();document.querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>ir(b.dataset.ir))};
const bMenu='<button class="mn" aria-label="Menú de juegos"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>';
const cab=(t,a='inicio')=>`<div class="w top"><button class="bk" data-ir="${a}" aria-label="Volver">←</button><h2>${t}</h2><span class="pt" id="pt" aria-live="polite"></span>${bMenu}</div>`;
// pantalla completa de juego con la barra de límites o turnos
const marco=(t,a,dentro)=>`<div class="game">${cab(t,a)}<div class="w"><div id="pb"></div></div>${dentro}</div>`;
const vuelve=()=>{document.querySelector('.game [data-ir]').onclick=()=>pon()};
const get=u=>fetch(u).then(r=>{if(!r.ok)throw u+' '+r.status;return r.json()});
async function arranca(){
 let n=0;const F=['paises','cualidades','mundo','banderas','siluetas'];const r=await Promise.all(F.map(f=>get(f+'.json').then(x=>{$('carga').textContent=`Cargando el mundo… ${++n} de ${F.length}`;return x})));
 [G.P,G.Q,G.M]=r;G.S=r[4];for(const k in r[3])G.url[k]=URL.createObjectURL(new Blob([r[3][k]],{type:'image/svg+xml'}));
 for(const p of G.P){G.by[p.id]=p;const m=G.M.paises[p.id];m.P=new Path2D(m.d);if(m.x)m.X=new Path2D(m.x);m.lado=Math.max(m.b[2]-m.b[0],m.b[3]-m.b[1]);p.t=norm([p.nombre,p.nombre_en,p.nombre_oficial,p.capital,...p.otras_capitales,...p.idiomas,...p.monedas.map(m=>m.nombre+' '+m.codigo),p.punto_mas_alto.nombre,p.rio_mas_largo?.nombre,p.rio_interior,p.region].filter(Boolean).join(' '))}
 G.M.O=new Path2D(G.M.otros);G.M.E=new Path2D(G.M.esfera);
 addEventListener('hashchange',pon);pon();
 // las banderas se rasterizan poco a poco para pintar el mapa con fluidez
 const cola=[...G.P].sort((a,b)=>b.area_km2-a.area_km2);const una=()=>{const p=cola.shift();if(!p){WMapa.repinta();return}const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=300;c.height=Math.round(300/p.bandera.ratio);c.getContext('2d').drawImage(im,0,0,c.width,c.height);G.ras[p.id]=c;if(cola.length%12==0)WMapa.repinta();una()};im.onerror=una;im.src=G.url[p.id]};for(let i=0;i<4;i++)una();
}
