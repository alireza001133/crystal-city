// بازار آزاد، بنزین و تعمیر و فروش ماشین، خیابون‌ها، جست‌وجو و مسیریابی
import { CARS } from './veh.js';
const ITEMS={goods:'کریستال',ingr:'مواد اولیه',weed:'علف'};

export function extendCity(biz){
  const base=biz.deal;
  const stock=x=>({goods:x.r.goods,ingr:x.b.ingr,weed:x.b.weed||0});
  const add=(x,k,v)=>{ if(k==='goods') x.r.goods+=v; else x.b[k]=(x.b[k]||0)+v; };
  biz.deal=function(n,a,street){
    const trip=a.startsWith('ship:')||a.startsWith('g:deliver');
    if(trip){
      const x=this.load(n), fuel=x.b.fuel??100, wear=x.b.wear??0;
      if(fuel<10) return this.state(n,'⛽ بنزین تموم شده، برو پمپ بنزین');
      if(wear>=100) return this.state(n,'🔧 ماشین خرابه، برو تعمیرگاه');
      const before=stock(x); base.call(this,n,a,street);
      const y=this.load(n), after=stock(y);
      if(after.goods<before.goods||after.weed<before.weed){ y.b.fuel=fuel-10; y.b.wear=wear+5; this.store(n,y); }
      return;
    }
    if(!a.startsWith('c:')) return base.call(this,n,a,street);
    let q; try{q=JSON.parse(a.slice(2))}catch{return}
    this.run('CREATE TABLE IF NOT EXISTS market(id INTEGER PRIMARY KEY AUTOINCREMENT,seller TEXT,item TEXT,qty INT,price INT)');
    const x=this.load(n), {r,b}=x; let note='';
    const int=(v,a2,z)=>Number.isInteger(v)&&v>=a2&&v<=z;
    const car=()=>this.send(n,{t:'car',fuel:b.fuel??100,wear:b.wear??0,cars:b.cars||['motor']});
    const market=()=>this.send(n,{t:'market',me:n,list:this.run('SELECT * FROM market ORDER BY price LIMIT 40')});
    if(q.c==='car') return car();
    if(q.c==='market') return market();
    const trade=q.c==='list'||q.c==='buy';
    if(trade&&(n.startsWith('مهمان')||Math.floor(Math.sqrt(b.rep/15))+1<3)) return this.state(n,'🔒 بازار از لول ۳ باز می‌شه');
    if(b.jail>x.now) return this.state(n,'⛓ توی زندانی');
    if(q.c==='fuel'){ const cost=(100-(b.fuel??100))*5; if(!cost) note='باک پره'; else if(r.money<cost) note='❌ پول کافی نداری'; else { r.money-=cost; b.fuel=100; note='⛽ باک پر شد: '+cost+' دلار'; } }
    else if(q.c==='fix'){ const cost=(b.wear??0)*20; if(!cost) note='ماشین سالمه'; else if(r.money<cost) note='❌ پول کافی نداری'; else { r.money-=cost; b.wear=0; note='🔧 تعمیر شد: '+cost+' دلار'; } }
    else if(q.c==='sellcar'){ const i=(b.cars||[]).indexOf(q.car); if(i<0||q.car==='motor'||!Object.hasOwn(CARS,q.car)) return;
      b.cars.splice(i,1); const v=Math.floor(CARS[q.car][1]/2); r.money+=v; note='🚗 '+CARS[q.car][0]+' فروخته شد: '+v; }
    else if(q.c==='list'){
      if(!Object.hasOwn(ITEMS,q.item)||!int(q.qty,1,100)||!int(q.price,1,2000)) return;
      if(this.run('SELECT COUNT(*) AS k FROM market WHERE seller=?',n)[0].k>=5) note='حداکثر ۵ آگهی';
      else if(stock(x)[q.item]<q.qty) note='❌ موجودی کافی نداری';
      else { add(x,q.item,-q.qty); this.run('INSERT INTO market(seller,item,qty,price) VALUES(?,?,?,?)',n,q.item,q.qty,q.price); note='📢 آگهی ثبت شد'; }
    }
    else if(q.c==='buy'||q.c==='cancel'){
      const o=int(q.id,1,1e9)&&this.run('SELECT * FROM market WHERE id=?',q.id)[0];
      if(!o) note='این آگهی دیگه نیست';
      else if(q.c==='cancel'){ if(o.seller!==n) return; add(x,o.item,o.qty); this.run('DELETE FROM market WHERE id=?',o.id); note='آگهی برداشته شد'; }
      else { const cost=o.qty*o.price; if(o.seller===n) return; if(r.money<cost) note='❌ پول تمیز کافی نداری';
        else { r.money-=cost; add(x,o.item,o.qty); this.run('UPDATE users SET money=money+? WHERE name=?',Math.floor(cost*.95),o.seller); this.run('DELETE FROM market WHERE id=?',o.id);
          this.send(o.seller,{t:'chat',n:'🛒',s:'آگهی‌ت فروش رفت'}); note='🛒 خریدی: '+o.qty+' '+ITEMS[o.item]; } }
    } else return;
    this.store(n,x); this.state(n,note); car(); market();
  };
}

const CLIENT=`<script>
(()=>{
const CARS=__CARS__,ITEMS=__ITEMS__;
const act=o=>tx({t:'biz',a:'c:'+JSON.stringify(o)}),fa=n=>n.toLocaleString('fa');
let car={fuel:100,wear:0,cars:['motor']},want='',route=null;
// بازار
const sell=()=>popup('چی بفروشی؟','۱۰ تا در هر آگهی',Object.keys(ITEMS).map(k=>[ITEMS[k],()=>popup('قیمت هر دونه',ITEMS[k],[50,150,300,600].map(p=>[fa(p)+' دلار',()=>act({c:'list',item:k,qty:10,price:p})]))]));
const showMarket=m=>popup('🛒 بازار آزاد',m.list.length?'ارزون‌ترین‌ها اول':'هنوز آگهی نیست',[['📢 آگهی جدید',sell]].concat(m.list.map(o=>[fa(o.qty)+' '+ITEMS[o.item]+' × '+fa(o.price)+' | '+o.seller+(o.seller==m.me?' (برداشتن)':''),()=>act({c:o.seller==m.me?'cancel':'buy',id:o.id})])));
const garage=()=>popup('🔧 گاراژ','بنزین '+fa(car.fuel)+'٪ | خرابی '+fa(car.wear)+'٪',[['⛽ بنزین بزن',()=>act({c:'fuel'})],['🔧 تعمیر',()=>act({c:'fix'})]].concat(car.cars.filter(k=>k!='motor').map(k=>['فروش '+CARS[k][0]+' '+fa(CARS[k][1]/2),()=>act({c:'sellcar',car:k})])));
// مسیریابی از روی خیابون
const near=(x,l)=>l.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
const walk=list=>{if(!list.length){route=null;return}me3.pts=[list[0]];me3.i=0;me3.done=()=>setTimeout(()=>walk(list.slice(1)),0)};
const go=(u,v)=>{const rv=near(me3.v,RV);route=[[me3.u,rv],[u,rv],[u,v]];walk(route.slice());say('🧭 دارم می‌رم')};
const spot=i=>{const d=i/6|0,n=i%6;return[[0,14,0,14][d]+2.6+n%3*4.4+1.2,[0,0,11,11][d]+3+(n/3|0)*4.6+1.2]};
const PLACES=[['آزمایشگاه',...spot(0)],['فروشگاه',...spot(1)],['کارواش',...spot(2)],['انبار',...spot(3)],['پمپ بنزین و غذا',...spot(5)],['کازینو',...spot(12)],['بانک',...spot(21)],['استخدام',...spot(18)],['بیمارستان',62,4.5],['کلانتری',68,5.5],['مرکز خرید',49,16.5],['نمایشگاه ماشین',63,16.5],['تعمیرگاه',62,20.5],['پارک',33,41],['زمین‌های ملکی',24,50]];
const search=()=>{popup('🔎 کجا بریم؟','اسم رو بنویس',PLACES.map(p=>[p[0],()=>go(p[1],p[2])]));
  const i=document.createElement('input');i.placeholder='جست‌وجو';i.style.cssText='width:100%;padding:8px;border-radius:8px;border:0;font:inherit';const s=document.getElementById('sheet');s.querySelector('div').after(i);
  i.oninput=()=>{for(const b of s.querySelectorAll('button:not(.x)'))b.style.display=b.textContent.includes(i.value.trim())?'':'none'}};
const bar=document.createElement('div');bar.style.cssText='position:fixed;right:8px;top:196px;z-index:24;display:none;flex-direction:column;gap:6px';
for(const[t,fn]of[['🔎',search],['🛒',()=>{want='market';act({c:'market'})}],['🔧',()=>{want='car';act({c:'car'})}]]){const b=document.createElement('button');b.textContent=t;b.style.cssText='width:46px;height:46px;border-radius:50%;border:2px solid #f5c33b;background:#12151f;font-size:21px';b.onclick=fn;bar.append(b)}
document.body.append(bar);setInterval(()=>bar.style.display=document.getElementById('join')?'none':'flex',500);
const old=net;net=m=>{if(m.t=='car'){car=m;if(want=='car'){want='';garage()}return}if(m.t=='market'){if(want=='market'){want='';showMarket(m)}return}old(m)};
// خیابون: پیاده‌رو، خط عابر، چراغ راهنما و چراغ برق
let painted=0;
const paintStreets=()=>{const k=ground.getContext('2d');k.save();k.setTransform(.4,0,0,.4,0,0);const line=(a,b,w,col,dash)=>{k.setLineDash(dash||[]);k.lineWidth=w;k.strokeStyle=col;k.beginPath();k.moveTo(...xy(...a));k.lineTo(...xy(...b));k.stroke()};
  for(const u of RU)for(const d of[-1.05,1.05])for(let j=0;j<RV.length-1;j++)line([u+d,RV[j]+1.2],[u+d,RV[j+1]-1.2],18,'#c9c1b3');
  for(const v of RV)for(const d of[-1.05,1.05])for(let j=0;j<RU.length-1;j++)line([RU[j]+1.2,v+d],[RU[j+1]-1.2,v+d],18,'#c9c1b3');
  for(const u of RU)for(const v of RV){for(const d of[-1.5,1.5]){line([u-.8,v+d],[u+.8,v+d],30,'#eee',[9,11]);line([u+d,v-.8],[u+d,v+.8],30,'#eee',[9,11])}}k.restore()};
const oldFrame=frame;frame=t=>{if(!painted&&me3){painted=1;paintStreets()}oldFrame(t);g.save();const h=new Date().getHours(),dark=h>=17||h<7,green=(t/4000|0)%2;
  for(const u of RU)for(const v of RV){const[x,y]=xy(u+1.15,v+1.15);g.fillStyle='#22242b';g.fillRect(x-3,y-90,6,90);g.fillRect(x-9,y-118,18,32);g.fillStyle=green?'#3f4':'#f43';g.beginPath();g.arc(x,y-(green?95:108),6,0,7);g.fill();
    const[a,b]=xy(u-1.15,v-1.15);g.fillStyle='#22242b';g.fillRect(a-3,b-100,6,100);g.fillStyle='#ffe9a0';g.beginPath();g.arc(a,b-104,9,0,7);g.fill();
    if(dark){const q=g.createRadialGradient(a,b,0,a,b,150);q.addColorStop(0,'#ffdf8066');q.addColorStop(1,'#ffdf8000');g.fillStyle=q;g.fillRect(a-150,b-150,300,300)}}
  if(route){g.strokeStyle='#27d8ff';g.lineWidth=7;g.setLineDash([18,12]);g.beginPath();g.moveTo(...xy(me3.u,me3.v));const at=me3.pts&&me3.pts[0];let on=0;for(const p of route){if(at&&p[0]==at[0]&&p[1]==at[1])on=1;if(on)g.lineTo(...xy(...p))}g.stroke()}
  g.restore()};
})();
</script>`;
export const CUI=CLIENT.replace(/__(CARS|ITEMS)__/g,(_,k)=>JSON.stringify({CARS,ITEMS}[k]));
