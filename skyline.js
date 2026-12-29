// شهر جدید: زمین، خیابون و ساختمون‌های سه‌بعدی که همه با کد کشیده می‌شن
export const SKY=`<script>
(()=>{
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[R()*a.length|0];
const shade=(c,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(c.slice(i,i+2),16)*k|0)).toString(16).padStart(2,'0')).join('');
const poly=(q,pts,col)=>{q.fillStyle=col;q.beginPath();pts.forEach((p,i)=>q[i?'lineTo':'moveTo'](p[0],p[1]));q.closePath();q.fill()};
// مکعب ایزومتریک با پنجره
const box=(q,x,y,w,h,col,win)=>{const d=w/2;
  poly(q,[[x-w,y-d],[x,y],[x,y-h],[x-w,y-d-h]],shade(col,.82));poly(q,[[x,y],[x+w,y-d],[x+w,y-d-h],[x,y-h]],shade(col,.62));
  poly(q,[[x-w,y-d-h],[x,y-h],[x+w,y-d-h],[x,y-2*d-h]],shade(col,1.12));
  if(win)for(let f=14;f<h-10;f+=22)for(let i=1;i<4;i++){const t=i/4-.08,s=.14,lit=R()<.3?'#ffe7a3':win;
    for(const side of[-1,1]){const px=k=>x+side*w*(1-k),py=k=>y-d*(1-k)-f;poly(q,[[px(t),py(t)],[px(t+s),py(t+s)],[px(t+s),py(t+s)-12],[px(t),py(t)-12]],side<0?lit:shade(lit,.8))}}};
const make=(draw,W=220,H=360)=>{const c2=document.createElement('canvas');c2.width=W;c2.height=H;const q=c2.getContext('2d');poly(q,[[W/2-100,H-58],[W/2,H-8],[W/2+100,H-58],[W/2,H-108]],'#00000022');draw(q,W/2,H-22);return c2};
const house=()=>make((q,x,y)=>{const w=70,h=55+R()*25,d=35,wall=pick(['#e8d3b0','#d9a98c','#c7d3dd','#e6e0d4','#b9c9a8']),roof=pick(['#b5523b','#7a4a3a','#47627a','#8a8f57']);
  box(q,x,y,w,h,wall,'#5b7690');const top=[x,y-d-h-40];
  poly(q,[[x-w,y-d-h],[x,y-h],top],roof);poly(q,[[x,y-h],[x+w,y-d-h],top],shade(roof,.72))});
const block=(cols,lo,hi,win)=>make((q,x,y)=>{const w=62+R()*20,h=lo+R()*(hi-lo),col=pick(cols);box(q,x,y,w,h,col,win);box(q,x,y-h-w/4,w*.4,18,shade(col,.9));if(h>190){q.fillStyle='#333';q.fillRect(x-2,y-h-w/2-50,4,40)}},220,400);
const shop=()=>make((q,x,y)=>{const col=pick(['#efe3cf','#d7c2a1','#cfdbe0']),a=pick(['#c0392b','#1f8a70','#2c6db5','#e0952b']);box(q,x,y,80,70,col,'#8fb8d0');
  poly(q,[[x-86,y-78],[x-2,y-36],[x-2,y-22],[x-86,y-64]],a);poly(q,[[x+2,y-36],[x+86,y-78],[x+86,y-64],[x+2,y-22]],shade(a,.75))});
const factory=()=>make((q,x,y)=>{box(q,x,y,92,62,pick(['#9b8f84','#a8765c','#8796a3']),'#566573');for(const dx of[-34,12]){box(q,x+dx,y-92,11,70,'#8c4b39');q.fillStyle='#ddd9';for(let i=0;i<3;i++){q.beginPath();q.arc(x+dx+i*9,y-176-i*17,11+i*5,0,7);q.fill()}}});
const tree=()=>make((q,x,y)=>{q.fillStyle='#6b4a2f';q.fillRect(x-6,y-40,12,30);const c2=pick(['#3f8f47','#57a34b','#2f7a4f']);for(const[dx,dy,r]of[[0,-70,38],[-24,-52,27],[24,-54,29],[2,-98,26]]){q.fillStyle=shade(c2,.8);q.beginPath();q.arc(x+dx,y+dy,r,0,7);q.fill();q.fillStyle=c2;q.beginPath();q.arc(x+dx-5,y+dy-6,r*.78,0,7);q.fill()}},140,180);
const V=(n,f)=>Array.from({length:n},f);
const KIT={home:V(5,house),flat:V(4,()=>block(['#d8b79a','#c9ced6','#e3d6c2','#b7826a'],90,170,'#4d6a85')),tower:V(5,()=>block(['#5f8fb8','#7aa6a1','#8b8fb0','#4f6f8f','#b0a890'],180,300,'#cfeaff')),shop:V(4,shop),fact:V(3,factory),tree:V(4,tree)};
const U=[0,14,28,44,58,72],Vr=[0,11,22,35,48];
// کاربری هر محله: ستون،ردیف
const ZONE=[['home','home','vip','tower','flat'],['flat','home','vip','shop','shop'],['home','home','fun','fact','fact'],['home','land','park','dock','secret']];
const COL={home:'#a9cf7a',flat:'#cfc6b4',vip:'#e6e0cf',tower:'#c3c9d1',shop:'#dccdb0',fun:'#cdb9d6',fact:'#b4ada3',park:'#86c163',land:'#b6d489',dock:'#b9c6c9',secret:'#8f8577'};
const paint=()=>{const k=ground.getContext('2d');k.save();k.setTransform(.4,0,0,.4,0,0);k.setLineDash([]);
  k.fillStyle='#8fbf62';k.fillRect(0,0,WW,WH);for(let i=0;i<2600;i++){k.fillStyle=R()<.5?'#84b459':'#9bc96e';k.beginPath();k.ellipse(R()*WW,R()*WH,18+R()*40,8+R()*18,0,0,7);k.fill()}
  const area=(a,b,c2,d,col)=>poly(k,[xy(a,b),xy(c2,b),xy(c2,d),xy(a,d)],col);
  area(-12,61,90,66,'#d9c9a0');area(-12,61.6,90,65.4,'#4d9fd1');
  for(let r=0;r<4;r++)for(let i=0;i<5;i++){area(U[i]+1,Vr[r]+1,U[i+1]-1,Vr[r+1]-1,'#d5cfc2');area(U[i]+1.5,Vr[r]+1.5,U[i+1]-1.5,Vr[r+1]-1.5,COL[ZONE[r][i]])}
  area(-8,49,80,60,'#a2cc75');
  const road=(a,b,w)=>{area(Math.min(a[0],b[0])-(a[0]==b[0]?w+.2:0),Math.min(a[1],b[1])-(a[1]==b[1]?w+.2:0),Math.max(a[0],b[0])+(a[0]==b[0]?w+.2:0),Math.max(a[1],b[1])+(a[1]==b[1]?w+.2:0),'#d8d3c8')};
  const seg=(a,b,w,col,dash)=>{k.setLineDash(dash||[]);k.lineWidth=w;k.strokeStyle=col;k.beginPath();k.moveTo(...xy(...a));k.lineTo(...xy(...b));k.stroke()};
  const lines=[...RU.map(u=>[[u,-8],[u,66],u==28]),...RV.map(v=>[[-8,v],[80,v],v==22])];
  for(const[a,b]of lines)road(a,b,.95);
  for(const[a,b]of lines){const f=a[0]==b[0];area(f?a[0]-.85:a[0],f?a[1]:a[1]-.85,f?a[0]+.85:b[0],f?b[1]:a[1]+.85,'#4b4f58')}
  for(const[a,b,main]of lines){if(main){seg(a,b,14,'#7fb069');seg(a,b,3,'#4f7d3a',[10,30])}else seg(a,b,4,'#f4d35e',[26,22])}
  for(const u of RU)for(const v of RV){area(u-.85,v-.85,u+.85,v+.85,'#4b4f58');for(const d of[-1.35,1.35]){seg([u-.7,v+d],[u+.7,v+d],26,'#f2f2f2',[8,10]);seg([u+d,v-.7],[u+d,v+.7],26,'#f2f2f2',[8,10])}}
  k.restore()};
const items=[];
const plant=()=>{const busy=scene.map(s=>[s[0],s[1]]);
  for(let i=0;i<24;i++){const d=i/6|0,n=i%6;busy.push(xy([0,14,0,14][d]+2.6+n%3*4.4,[0,0,11,11][d]+3+(n/3|0)*4.6))}
  const free=(u,v,m)=>{const[x,y]=xy(u,v);return !busy.some(p=>Math.abs(p[0]-x)<m&&Math.abs(p[1]-y)<m*.62)};
  const put=(kind,u,v,w)=>{const[x,y]=xy(u,v);items.push([x,y,pick(KIT[kind]),w])};
  for(let r=0;r<4;r++)for(let i=0;i<5;i++){const z=ZONE[r][i];if(z=='land')continue;const res=r==2&&i<2;
    for(let u=U[i]+2.4;u<=U[i+1]-2.2;u+=2.7)for(let v=Vr[r]+2.4;v<=Vr[r+1]-2.2;v+=2.7){if(res&&v>26.2&&v<31.8)continue;
      if(!free(u,v,190))continue;const park=z=='park'||z=='secret';
      const kind=park?'tree':z=='vip'?(R()<.6?'tree':'tower'):z=='fun'?(R()<.5?'shop':'tree'):z=='dock'?'fact':R()<.14?'tree':z;
      put(kind,u,v,kind=='tree'?100:kind=='tower'?200:215)}}
  for(let u=-9;u<=83;u+=2.3)for(let v=-9;v<=70;v+=2.3){const out=u<-2||u>74||v<-2||v>67;if(out&&R()<.6&&!RU.some(x=>Math.abs(u-x)<1.6)&&!RV.some(x=>Math.abs(v-x)<1.6))put('tree',u+R(),v+R(),80+R()*40)}
  for(const u of[14,28,44,58])for(let v=2;v<48;v+=2.8)if(!RV.some(x=>Math.abs(v-x)<2))put('tree',u+1.25,v,52)};
// یک دکمه‌ی منو به جای شش دکمه
const menu=()=>{const find=t=>[...document.querySelectorAll('button')].find(b=>b.textContent==t&&b.id!='one');
  const list=[['🔎 کجا برم؟','🔎'],['🗺 محله‌ها','🗺'],['🎮 سرگرمی','🎮'],['☰ امپراتوری','☰ امپراتوری'],['🛒 بازار','🛒'],['🔧 گاراژ','🔧']];
  popup('منو','',list.map(([l,t])=>[l,()=>{const b=find(t);if(b)b.click()}]))};
const hide=()=>{for(const b of document.querySelectorAll('body>button,body>div>button'))if(['🔎','🗺','🎮','☰ امپراتوری','🛒','🔧'].includes(b.textContent))b.style.visibility='hidden';
  for(const e of document.body.children){if(e.style.mixBlendMode=='multiply')e.style.display='none';if(e.tagName=='CANVAS'&&e.width==150)e.style.visibility='hidden'}};
const one=document.createElement('button');one.id='one';one.textContent='☰ منو';one.style.cssText='position:fixed;right:8px;top:46px;z-index:25;display:none;padding:10px 16px;border:0;border-radius:14px;background:#f5c33b;font:bold 15px Arad,Tahoma';one.onclick=menu;document.body.append(one);
let ready=0,start=0;
const prev=frame;frame=t=>{if(me3){start||=t;
    if(!ready&&t-start>1800){ready=1;build=()=>{};scene.length=0;paint();setTimeout(()=>{plant();ready=2},400)}
    if(ready){deco.length=0;if(ready==2)for(const it of items)if(!it.on){it.on=1;scene.push(it)}}
    one.style.display=document.getElementById('join')?'none':'block';hide()}
  prev(t)};
})();
</script>`;
