// Mapamundi en canvas: desplazar, pellizcar, tocar países y soltar piezas
class WMapa{
 static vivos=new Set();static repinta(){for(const m of WMapa.vivos)m.pide()}
 constructor(cv,o={}){this.cv=cv;this.c=cv.getContext('2d');this.o=o;this.an=new Map();this.k=1;this.x=0;this.y=0;this.pt=new Map();this.min=1;WMapa.vivos.add(this);
  this.ro=new ResizeObserver(()=>this.mide());this.ro.observe(cv);this.col();this.mq=matchMedia('(prefers-color-scheme:dark)');this.fc=()=>{this.col();this.pide()};this.mq.addEventListener('change',this.fc);this.mo=new MutationObserver(this.fc);this.mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  if(!o.fijo){cv.addEventListener('pointerdown',e=>this.baja(e));cv.addEventListener('pointermove',e=>this.mueve(e));cv.addEventListener('pointerup',e=>this.sube(e));cv.addEventListener('pointercancel',e=>{this.pt.delete(e.pointerId);this.tap=null});cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();this.zoom(Math.exp(-e.deltaY*.0018),e.clientX-r.left,e.clientY-r.top)},{passive:false})}}
 fin(){this.ro.disconnect();this.mo.disconnect();this.mq.removeEventListener('change',this.fc);WMapa.vivos.delete(this)}
 col(){const t=document.createElement('i');document.body.append(t);this.C={};for(const v of['sea','land','off','edge','card','ink','hot','ok']){t.style.color=`var(--${v})`;this.C[v]=getComputedStyle(t).color}t.remove()}
 mide(){const r=this.cv.getBoundingClientRect();if(!r.width||!r.height)return;const pr=Math.min(devicePixelRatio||1,2.5),nuevo=!this.w;const cx=this.w?(this.w/2-this.x)/this.k:0,cy=this.w?(this.h/2-this.y)/this.k:0;this.w=r.width;this.h=r.height;this.d=pr;this.cv.width=r.width*pr;this.cv.height=r.height*pr;this.min=Math.min(this.w/2000,this.h/G.M.alto)*.98;
  if(nuevo||this.caja&&!this.tocado)this.encaja(this.caja||[0,0,2000,G.M.alto],0);else{this.x=this.w/2-cx*this.k;this.y=this.h/2-cy*this.k;this.lim()}this.pide()}
 encaja(b,anim=1,mx=40){this.caja=b;this.tocado=false;if(!this.w)return;const k=Math.max(this.min,Math.min(mx,Math.min(this.w/(b[2]-b[0]),this.h/(b[3]-b[1]))*(this.o.fijo?1:.94))),x=this.w/2-(b[0]+b[2])/2*k,y=this.pega(this.h/2-(b[1]+b[3])/2*k,k);if(!anim||matchMedia('(prefers-reduced-motion:reduce)').matches){this.k=k;this.x=x;this.y=y;this.pide();return}
  const a=[this.k,(this.w/2-this.x)/this.k,(this.h/2-this.y)/this.k],z=[k,(b[0]+b[2])/2,(this.h/2-y)/k],t0=performance.now();const s=t=>{if(this.tocado)return;const u=Math.min(1,(t-t0)/450),e=u*(2-u);this.k=a[0]*Math.pow(z[0]/a[0],e);const cx=a[1]+(z[1]-a[1])*e,cy=a[2]+(z[2]-a[2])*e;this.x=this.w/2-cx*this.k;this.y=this.h/2-cy*this.k;this.pide();if(u<1)requestAnimationFrame(s)};requestAnimationFrame(s)}
 // si el mapa es más alto que la ventana, no deja hueco por encima ni por debajo
 pega(y,k){const H=G.M.alto*k;return !this.o.fijo&&H>this.h?Math.min(4,Math.max(this.h-H-4,y)):y}
 lim(){const m=60;this.x=Math.min(this.w-m,Math.max(m-2000*this.k,this.x));this.y=Math.min(this.h-m,Math.max(m-G.M.alto*this.k,this.y))}
 zoom(f,px=this.w/2,py=this.h/2){this.tocado=true;const k=Math.max(this.min*.9,Math.min(60,this.k*f));f=k/this.k;this.x=px-(px-this.x)*f;this.y=py-(py-this.y)*f;this.k=k;this.lim();this.pide()}
 dentro(c){const X=c[0]*this.k+this.x,Y=c[1]*this.k+this.y;return X>40&&X<this.w-40&&Y>40&&Y<this.h-40}
 pos(e){const r=this.cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
 mapa(px,py){return[(px-this.x)/this.k,(py-this.y)/this.k]}
 baja(e){this.cv.setPointerCapture(e.pointerId);const p=this.pos(e);this.pt.set(e.pointerId,p);this.tap=this.pt.size==1?{p,t:e.timeStamp}:null}
 mueve(e){const a=this.pt.get(e.pointerId);if(!a)return;const p=this.pos(e);if(this.tap&&Math.hypot(p[0]-this.tap.p[0],p[1]-this.tap.p[1])>8)this.tap=null;
  if(this.pt.size==1){if(!this.tap){this.tocado=true;this.x+=p[0]-a[0];this.y+=p[1]-a[1];this.lim();this.pide()}else return}
  else{const o=[...this.pt.entries()].find(([i])=>i!=e.pointerId)[1],d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(p[0]-o[0],p[1]-o[1]);this.x+=(p[0]-a[0])/2;this.y+=(p[1]-a[1])/2;if(d0>5)this.zoom(d1/d0,(p[0]+o[0])/2,(p[1]+o[1])/2)}
  this.pt.set(e.pointerId,p)}
 sube(e){this.pt.delete(e.pointerId);if(this.tap&&e.timeStamp-this.tap.t<600){const id=this.en(...this.tap.p);this.o.toca?.(id,this.tap.p)}this.tap=null}
 // qué país hay en un punto de la pantalla; los diminutos ganan si se toca su marca
 en(px,py,ok=()=>true){const[x,y]=this.mapa(px,py);let best=null,bd=17;for(const p of G.P){const m=G.M.paises[p.id];if(m.lado*this.k>16||!ok(p.id))continue;const d=Math.hypot(m.c[0]*this.k+this.x-px,m.c[1]*this.k+this.y-py);if(d<bd){bd=d;best=p.id}}
  let hit=null;this.c.setTransform(1,0,0,1,0,0);for(const p of G.P){const m=G.M.paises[p.id];if(!ok(p.id))continue;if(x>=m.b[0]&&x<=m.b[2]&&y>=m.b[1]&&y<=m.b[3]&&this.c.isPointInPath(m.P,x,y,'evenodd')||m.X&&this.c.isPointInPath(m.X,x,y)){hit=p.id;break}}
  if(best&&(bd<9||!hit))return best;return hit||best}
 // animación de hundirse o volver a la superficie
 hunde(id){this.an.set(id,{t:performance.now(),d:1});this.pide()}
 emerge(id){this.an.set(id,{t:performance.now(),d:-1});this.pide()}
 bandera(p,m){const c=this.c,b=m.b,R=G.ras[p.id],w=b[2]-b[0],h=b[3]-b[1];if(!R){c.fillStyle=p.bandera.colores_hex[p.bandera.color_dominante];c.fill(m.P,'evenodd');return}const q=Math.sqrt(p.bandera.ratio*w/h);let W=w,H=w/q;if(H<h){H=h;W=h*q}c.drawImage(R,b[0]+(w-W)/2,b[1]+(h-H)/2,W,H)}
 trozos(p,m,u){const c=this.c,b=m.b,cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,L=m.lado,n=L*this.k>40?7:4,sd=p.puesto_area;const g=u*u;for(let i=0;i<n;i++){const a0=(i+Math.sin(sd+i)*.28)/n*6.283+sd,a1=(i+1+Math.sin(sd+i+1)*.28)/n*6.283+sd+(i==n-1?Math.sin(sd)*.28/n*6.283-Math.sin(sd+n)*.28/n*6.283:0),am=(a0+a1)/2,dx=Math.cos(am)*L*.16*u,dy=Math.sin(am)*L*.12*u+L*.1*g,ro=Math.sin(sd*3+i*2)*.35*u,mx=cx+Math.cos(am)*L*.25,my=cy+Math.sin(am)*L*.25,sc=1-.45*g;c.save();c.globalAlpha=Math.max(0,1-g);c.translate(mx+dx,my+dy);c.rotate(ro);c.scale(sc,sc);c.translate(-mx,-my);c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a0)*L*1.5,cy+Math.sin(a0)*L*1.5);c.lineTo(cx+Math.cos(am)*L*1.6,cy+Math.sin(am)*L*1.6);c.lineTo(cx+Math.cos(a1)*L*1.5,cy+Math.sin(a1)*L*1.5);c.closePath();c.clip();c.clip(m.P,'evenodd');this.bandera(p,m);c.fillStyle='#0b2f38';c.globalAlpha*=.6*u;c.fillRect(b[0],b[1],b[2]-b[0],b[3]-b[1]);c.restore()}}
 pide(){if(!this.raf)this.raf=requestAnimationFrame(()=>{this.raf=0;this.pinta()})}
 // estilo(id) → {f:'bandera'|color|null, t:etiqueta, r:realce}
 pinta(){const{c,k,x,y,C}=this;if(!this.w)return;const D=this.d;c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,this.w,this.h);const T=()=>c.setTransform(D*k,0,0,D*k,D*x,D*y);T();const v=[-x/k,-y/k,(this.w-x)/k,(this.h-y)/k];
  if(!this.o.fijo){c.fillStyle='#0000000f';c.fill(G.M.E)}c.fillStyle=C.off;c.fill(G.M.O);c.lineJoin='round';const mini=[],et=[],re=[],ahora=performance.now();let viva=false;
  for(const p of G.P){const m=G.M.paises[p.id],s=this.o.estilo(p.id);const b=m.b,ve=b[2]>v[0]&&b[0]<v[2]&&b[3]>v[1]&&b[1]<v[3];if(!ve&&!m.X)continue;const px=m.lado*k,R=G.ras[p.id],dom=p.bandera.colores_hex[p.bandera.color_dominante];
   // eliminado: solo queda su silueta en el agua
   if(s.agua){const A=this.an.get(p.id);let u=A?Math.max(0,(ahora-A.t)/750):1;if(u>=1){if(A)this.an.delete(p.id);u=1}else viva=true;c.fillStyle='#0000001f';c.fill(m.P,'evenodd');if(m.X)c.fill(m.X);c.strokeStyle='#ffffff66';c.lineWidth=1/k;c.setLineDash([4/k,3/k]);c.stroke(m.P);c.setLineDash([]);if(u<1&&A.d>0)this.trozos(p,m,u);if(px<=16)mini.push([m,s,p,u]);continue}
   {const A=this.an.get(p.id);if(A&&A.d<0){const u=(ahora-A.t)/500;if(u<1){viva=true;c.fillStyle='#0000001f';c.fill(m.P,'evenodd');this.trozos(p,m,1-u);continue}this.an.delete(p.id)}}
   const base=s.f==='bandera'?dom:s.f||C.land;if(m.X){c.fillStyle=base;c.fill(m.X)}
   if(ve){if(s.f==='bandera'&&R&&px>5){c.save();c.clip(m.P,'evenodd');const w=b[2]-b[0],h=b[3]-b[1],q=Math.sqrt(p.bandera.ratio*w/h);let W=w,H=w/q;if(H<h){H=h;W=h*q}c.drawImage(R,b[0]+(w-W)/2,b[1]+(h-H)/2,W,H);c.restore()}else{c.fillStyle=base;c.fill(m.P,'evenodd')}
    c.strokeStyle=s.liso?C.land:C.edge;c.lineWidth=.8/k;c.stroke(m.P);if(px<=16&&!s.sm)mini.push([m,s,p]);if(s.r)re.push([m,s.r]);if(s.t)et.push([p,m,s.t,px])}}
  for(const[m,r]of re){c.strokeStyle=C[r]||r;c.lineWidth=2.2/k;c.stroke(m.P)}
  c.setTransform(D,0,0,D,0,0);const z=Math.min(1,k/this.min/5);
  for(const[m,s,p,u]of mini){if(s.agua){const X=m.c[0]*k+x,Y=m.c[1]*k+y,r=2+4.5*z;c.beginPath();c.arc(X,Y,r+(u<1?9*u:0),0,7);c.strokeStyle='#ffffff77';c.lineWidth=1;c.stroke();continue}const X=m.c[0]*k+x,Y=m.c[1]*k+y,r=(s.r?6:2+4.5*z);if(this.o.fijo&&!s.r)continue;c.beginPath();c.arc(X,Y,r,0,7);const R=G.ras[p.id];if(s.f==='bandera'&&R&&r>4){c.save();c.clip();const q=p.bandera.ratio;c.drawImage(R,X-r*Math.max(1,q),Y-r*Math.max(1,1/q),2*r*Math.max(1,q),2*r*Math.max(1,1/q));c.restore()}else{c.fillStyle=s.f==='bandera'?p.bandera.colores_hex[p.bandera.color_dominante]:s.f||C.land;c.fill()}c.strokeStyle=s.r?C[s.r]||s.r:C.ink;c.lineWidth=s.r?2.5:1;c.stroke()}
  // etiquetas sin solaparse, de mayor a menor
  const caj=[];et.sort((a,b)=>b[3]-a[3]);c.textAlign='center';c.textBaseline='middle';for(const[p,m,t,px]of et){if(px<34&&k<this.min*7)continue;const fs=Math.max(12,Math.min(17,px/7));c.font=`600 ${fs}px "Barlow Condensed",sans-serif`;const w=c.measureText(t).width+4,X=m.c[0]*k+x,Y=m.c[1]*k+y+(px<=16?13:0),q=[X-w/2,Y-fs/2,X+w/2,Y+fs/2];if(q[2]<0||q[0]>this.w||q[3]<0||q[1]>this.h||caj.some(o=>o[0]<q[2]&&o[2]>q[0]&&o[1]<q[3]&&o[3]>q[1]))continue;caj.push(q);c.lineWidth=3.5;c.strokeStyle='#fff';c.strokeText(t,X,Y);c.fillStyle='#12262b';c.fillText(t,X,Y)}
  this.o.encima?.(c,this);if(viva)this.pide()}
 botones(el){el.insertAdjacentHTML('beforeend','<div class="zm"><button aria-label="Acercar">+</button><button aria-label="Alejar">−</button><button aria-label="Ver entero">⤢</button></div>');const b=el.querySelectorAll('.zm button');b[0].onclick=()=>this.zoom(1.7);b[1].onclick=()=>this.zoom(1/1.7);b[2].onclick=()=>this.encaja(this.o.inicio||[0,0,2000,G.M.alto])}
}
// Encuadre de cada continente (proyección del mapa)
const ZONA={todo:[0,0,2000,920],'Europa':[880,20,1230,260],'África':[830,210,1260,750],'Asia':[1080,60,1720,560],'América':[180,20,790,880],'Oceanía':[1480,360,2000,830]};
const kmEntre=(a,b)=>{const r=Math.PI/180,d=(b[0]-a[0])*r,q=Math.sin(a[1]*r)*Math.sin(b[1]*r)+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.cos(d);return Math.acos(Math.min(1,q))*6371};
const rumbo=(a,b)=>{const r=Math.PI/180,d=(b[0]-a[0])*r,y=Math.sin(d)*Math.cos(b[1]*r),x=Math.cos(a[1]*r)*Math.sin(b[1]*r)-Math.sin(a[1]*r)*Math.cos(b[1]*r)*Math.cos(d);return['norte','noreste','este','sureste','sur','suroeste','oeste','noroeste'][Math.round(((Math.atan2(y,x)/r+360)%360)/45)%8]};
const aviso=(t,c)=>{const e=$('to');if(!e)return;e.className='toast '+(c||'');e.innerHTML=t?`<span>${t}</span>`:''};
