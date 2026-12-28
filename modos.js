// Los tres modos comunes a todos los juegos: exploración, solitario (acciones o tiempo) y competitivo (por turnos)
const MODOS={explora:['Exploración','Sin vidas ni límites. Prueba, falla y curiosea.'],solo:['Solitario','Listas al azar y un límite de acciones o de tiempo.'],duelo:['Competitivo','Por turnos en el mismo dispositivo. Quien se equivoca queda fuera.']};
G.modo=guarda.get('modo','explora');G.solo={lim:'azar',niv:'azar'};G.duelo=guarda.get('duelo',{n:2,t:'0',nom:[]});
const nomJ=i=>(G.duelo.nom[i]||'').trim()||'Jugador '+(i+1);
const segMod=()=>`<div class="sg modos" id="md"></div>`;
const bloqueModo=txt=>`<h3>Modo de juego</h3>${segMod()}<p id="mdt" class="nota"></p><div id="mds"><h3>Límite</h3><div class="sg" id="mdl"></div><h3>Dificultad</h3><div class="sg" id="mdn"></div></div><div id="mdd"><h3>Jugadores</h3><div class="sg" id="mdj"></div><div class="noms" id="mdq"></div><h3>Tiempo por turno</h3><div class="sg" id="mdr"></div></div>`;
// txt: {explora,solo,duelo} con las reglas de ese juego; cambia() refresca lo que dependa del modo
const pintaModo=(txt,cambia=()=>{},sin=[])=>{const t=()=>{$('mdt').textContent=txt[G.modo];$('mds').hidden=G.modo!='solo';$('mdd').hidden=G.modo!='duelo';$('mdq').innerHTML=Array.from({length:G.duelo.n},(_,i)=>`<input id="nj${i}" data-i="${i}" maxlength="14" placeholder="Jugador ${i+1}" aria-label="Nombre del jugador ${i+1}" value="${E(G.duelo.nom[i]||'')}" autocomplete="off">`).join('');cambia()};
 seg('md',()=>Object.keys(MODOS).filter(k=>!sin.includes(k)).map(k=>[k,MODOS[k][0]]),()=>G.modo,v=>{G.modo=v;guarda.set('modo',v);t()});
 segA('mdl',()=>[['acciones','Por acciones'],['tiempo','Por tiempo']],G.solo,'lim');segA('mdn',()=>[['facil','Fácil'],['normal','Normal'],['dificil','Difícil']],G.solo,'niv');
 seg('mdj',()=>[2,3,4,5,6].map(n=>[n,n]),()=>G.duelo.n,v=>{G.duelo.n=+v;guarda.set('duelo',G.duelo);t()});seg('mdr',()=>[['0','Sin límite'],['15','15 s'],['30','30 s'],['60','60 s']],()=>G.duelo.t,v=>{G.duelo.t=v;guarda.set('duelo',G.duelo)});
 $('mdq').oninput=e=>{G.duelo.nom[e.target.dataset.i]=e.target.value;guarda.set('duelo',G.duelo)};t()};
// Una partida lleva la cuenta de límites y turnos. Avisa con pierde(causa) o gana(jugador)
class Partida{
 constructor(o){Object.assign(this,o);this.modo=G.modo;G.partida=this;const S=this.solo=sortea(G.solo,{lim:['acciones','tiempo'],niv:['facil','normal','dificil']});this.usadas=0;this.t0=Date.now();this.fin=false;const niv={facil:0,normal:1,dificil:2}[S.niv];this.max=this.modo=='solo'&&S.lim=='acciones'?o.acciones[niv]:0;this.seg=this.modo=='solo'&&S.lim=='tiempo'?o.segundos[niv]:0;
  if(this.modo=='duelo'){this.js=mezcla(Array.from({length:G.duelo.n},(_,i)=>i)).map(i=>({n:nomJ(i),viva:true}));this.i=0;this.tt=+G.duelo.t;this.tj=Date.now()}
  this.rel=setInterval(()=>this.tic(),250);this.pinta()}
 get jugador(){return this.js?.[this.i]}
 get ms(){return Date.now()-this.t0}
 get resto(){return this.max-this.usadas}
 // cuenta una acción; hecho=true si con ella se ha resuelto
 accion(hecho=false,n=1){if(this.fin)return;this.usadas+=n;this.pinta();if(!hecho&&this.max&&this.usadas>=this.max){this.para();this.pierde('acciones')}}
 turno(){if(this.modo!='duelo'||this.fin)return;do this.i=(this.i+1)%this.js.length;while(!this.js[this.i].viva);this.tj=Date.now();this.pinta()}
 // en competitivo, fallar elimina. Devuelve true si la partida sigue
 falla(){if(this.modo!='duelo'||this.fin)return true;this.jugador.viva=false;const v=this.js.filter(j=>j.viva);if(v.length==1){this.para();this.pinta();this.gana(v[0]);return false}this.turno();return true}
 // descuenta el rato que el menú ha estado abierto
 corre(ms){this.t0+=ms;this.tj+=ms;this.alCorrer?.(ms)}
 tic(){if(this.fin||G.pausa)return;if(this.seg&&this.ms>=this.seg*1000){this.para();this.pinta();return this.pierde('tiempo')}if(this.tt&&Date.now()-this.tj>=this.tt*1000){const j=this.jugador;this.agota?.(j);this.falla();return}if(this.seg||this.tt)this.pinta()}
 para(){this.fin=true;clearInterval(this.rel)}
 pinta(){const e=$('pb');if(!e)return;e.className='pb '+this.modo;
  if(this.modo=='solo'){const s=Math.max(0,Math.ceil(this.seg-this.ms/1000)),f=this.max?this.resto/this.max:s/this.seg;e.innerHTML=`<span class="bar1"><i style="width:${Math.max(0,f*100)}%"></i></span><b>${this.max?`${Math.max(0,this.resto)} ${this.resto==1?'acción':'acciones'}`:`${s/60|0}:${String(s%60).padStart(2,'0')}`}</b>`}
  else if(this.modo=='duelo'){const s=this.tt?Math.max(0,Math.ceil(this.tt-(Date.now()-this.tj)/1000)):0;e.innerHTML=this.js.map((j,i)=>`<span class="jg${j.viva?'':' no'}${i==this.i&&!this.fin?' si':''}">${E(j.n)}${i==this.i&&this.tt&&!this.fin?` · ${s} s`:''}</span>`).join('')}else e.innerHTML=''}
}
const causa=c=>c=='tiempo'?'Se acabó el tiempo':'Te has quedado sin acciones';
const ganador=(j,extra='')=>`<div class="num">${E(j.n)}</div><h2>gana la partida</h2><p>Es quien ha aguantado sin equivocarse.</p>${extra}`;
