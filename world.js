// دنیای بزرگ: محله‌ها، مکان‌ها، زمین سرمایه‌گذاری و مأموریت مخفی
import { WA } from './wart.js';
const LAND=[20000,50000,100000,200000,400000,800000];
const SECRET=[[65,42],[51,45],[76,20]];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));

export function extendWorld(biz){
  const base=biz.deal;
  biz.deal=function(n,a,street){
    if(!a.startsWith('w:')) return base.call(this,n,a,street);
    const [,c,arg]=a.split(':'), x=this.load(n), {r,b,now}=x;
    let note='';
    b.lands??=[]; b.landAt??=now; b.sec??={};
    const hours=Math.floor(Math.min(8,(now-b.landAt)/3600));
    if(hours>0){ b.landAt=now; const inc=hours*b.lands.reduce((t,i)=>t+LAND[i]*.02,0); if(inc){r.money+=inc;note='🏗 سود زمین‌ها: '+inc} }
    const pay=p=>r.money>=p?(r.money-=p,true):(note='❌ پول تمیز کافی نداری',false);
    if(b.jail>now && c!=='sync') note='⛓ توی زندانی';
    else if(c==='heal'){ if(pay(500)){b.health=100;note='🏥 درمان شدی'} }
    else if(c==='clear'){ if(pay(5000)){b.heat=0;note='👮 پرونده‌ت پاک شد'} }
    else if(c==='bulk'){ if(pay(1800)){b.ingr+=20;note='🏭 ۲۰ مواد اولیه عمده خریدی'} }
    else if(c==='fun'){ if(now-(b.fun||0)<600) note='⏳ هر ۱۰ دقیقه یه بار'; else if(pay(300)){b.fun=now;b.mood=Math.min(100,b.mood+30);b.rep+=15;note='🎉 خوش گذشت: روحیه +۳۰'} }
    else if(c==='land' && LAND[arg]){ if(b.lands.includes(+arg)) note='این زمین مال توئه'; else if(pay(LAND[arg])){b.lands.push(+arg);note='🏗 زمین خریدی، سود ساعتی '+LAND[arg]*.02} }
    else if(c==='secret' && SECRET[arg]){
      const p=this.online().get(n)?.p, [u,v]=SECRET[arg];
      if(!p || Math.hypot(p.u-u,p.v-v)>6) note='باید همون‌جا باشی';
      else if(now-(b.sec[arg]||0)<3600) note='⏳ این مأموریت یک ساعت دیگه باز می‌شه';
      else { b.sec[arg]=now; if(rnd(1,100)<=25){b.heat=Math.min(100,b.heat+25);note='🚨 کمین بود! فرار کردی ولی پلیس دنبالته'} else { const g=rnd(1500,6000); r.dirty+=g; b.rep+=40; note='🕵️ مأموریت مخفی: '+g+' دلار و ۴۰ XP' } }
    }
    this.store(n,x); if(note||c!=='sync') this.state(n,note);
    this.send(n,{t:'world',lands:b.lands});
  };
}

const CLIENT=`<script>
(()=>{
const A=__WA__,LAND=__LAND__,SECRET=__SECRET__;
const act=a=>tx({t:'biz',a:'w:'+a}),fa=n=>n.toLocaleString('fa');
const IM={};for(const k in A){IM[k]=new Image();IM[k].src=A[k]}
let lands=[];
// [نوع، u، v، اسم]
const P=[['tower',47,4],['twin',52,7,'برج تجاری'],['tower',55,3],['city',48,8,'شهرداری'],
['hospital',62,3,'بیمارستان'],['police',68,4,'کلانتری'],['fire',63,8],['clinic',69,8],
['mall',49,15,'مرکز خرید'],['market',55,14],['pharmacy',47,19],['bazaar',54,19,'بازار'],
['show',63,15,'نمایشگاه ماشین'],['parking',69,16],['garage',62,19],['gas',68,20],
['casino',33,27,'کازینو بزرگ'],['cinema',39,26,'سینما'],['fair',32,32,'شهربازی'],['billiard',38,31,'بیلیارد'],['gym',42,29,'باشگاه'],
['garage',47,26,'کارخانه مواد'],['parking',52,28],['garage',55,32],['garage',61,26,'انبارها'],['garage',65,28],['garage',69,31],['prison',62,32,'زندان'],
['p1',3,38],['p2',7,40],['p3',11,37],['p4',5,45],['p2',10,44],['mosque',12,41],['school',2,42],
['park',33,40,'پارک'],['ball',39,41],['cafe',36,45,'کافه'],['pool',42,45],['post',50,40],['tower',54,38]];
const spots=P.map(([k,u,v,name],i)=>({k,u,v,name,id:'w'+i}));
const DIST=[['پایین‌شهر',14,11,7,5],['بالاشهر VIP',36,11,36,5],['مرکز تجاری',51,5,51,5],['درمان و امنیت',65,5,65,5],['مرکز خرید',51,16,51,16],['ماشین',65,16,65,16],['خونه‌ها',14,28,14,28],['تفریحی',36,29,36,29],['صنعتی',51,29,51,29],['انبارها',65,29,65,29],['فقیرنشین',7,41,7,41],['زمین‌ها',21,41,21,41],['پارک',36,42,36,42],['اسکله',51,42,51,42],['منطقه مخفی',65,42,65,42]];
const lot=i=>[17+(i%3)*4,38+Math.floor(i/3)*6];
const panel=(t,x,l)=>popup(t,x,l);
const open=p=>{const n=p.name||'';
  if(p.k=='hospital')return panel(n,'درمان کامل ۵۰۰ دلار',[['🏥 درمان',()=>act('heal')]]);
  if(p.k=='police')return panel(n,'پاک کردن پرونده ۵۰۰۰ دلار',[['👮 پاک کن',()=>act('clear')]]);
  if(p.k=='garage'&&p.u<60)return panel(n,'۲۰ مواد اولیه ۱۸۰۰ دلار',[['🧂 عمده بخر',()=>act('bulk')]]);
  if(p.k=='mall'||p.k=='bazaar'||p.k=='market')return use(5);
  if(p.k=='show')return use(8);
  if(p.k=='casino')return use(12);
  if(p.k=='garage'||p.k=='prison')return use(3);
  panel(n||'تفریح','۳۰۰ دلار، روحیه +۳۰',[['🎉 برو تو',()=>act('fun')]])};
const near=(u,v)=>Math.hypot(me3.u-u,me3.v-v);
const prevUse=use;use=i=>{if(typeof i!='string')return prevUse(i);
  if(i[0]=='w')return open(spots[+i.slice(1)]);
  if(i[0]=='l'){const k=+i.slice(1);return panel('زمین '+fa(k+1),lands.includes(k)?'مال توئه':'سود ساعتی '+fa(LAND[k]*.02),lands.includes(k)?[]:[['🏗 خرید '+fa(LAND[k]),()=>act('land:'+k)]])}
  const k=+i.slice(1);panel('❓ مأموریت مخفی','خطر کمین ۲۵٪، جایزه تا ۶۰۰۰',[['🕵️ قبول',()=>act('secret:'+k)]])};
// نقشه و جابه‌جایی
const go=(u,v)=>{me3.u=u;me3.v=v;me3.pts=[[u,v]];me3.i=0;me3.done=null;const[x,y]=xy(u,v);z=c.width/900;px=c.width/2-x*z;py=c.height/2-y*z;fit()};
const map=document.createElement('div');map.style.cssText='display:none;position:fixed;inset:60px 8px auto 8px;z-index:45;padding:10px;border:2px solid #d9a83f;border-radius:14px;background:rgba(14,18,28,.93);grid-template-columns:repeat(3,1fr);gap:6px;direction:rtl';
const mb=document.createElement('button');mb.textContent='🗺';mb.style.cssText='position:fixed;right:8px;top:144px;z-index:24;display:none;width:46px;height:46px;border-radius:50%;border:2px solid #f5c33b;background:#12151f;font-size:22px';
for(const[name,,,u,v]of DIST){const b=document.createElement('button');b.textContent=name;b.style.cssText='padding:12px 4px;border:0;border-radius:10px;background:#f5c33b;font:bold 13px Arad,Tahoma';
  b.onclick=()=>{map.style.display='none';if(u>28&&u<44&&v<22&&!(window.isVip))return say('🔒 بالاشهر فقط برای VIP');go(u,name=='پایین‌شهر'?5:v)};map.append(b)}
mb.onclick=()=>map.style.display=map.style.display=='grid'?'none':'grid';document.body.append(map,mb);
const old=net;net=m=>{if(m.t=='world'){lands=m.lands;return}if(m.t=='state'&&m.biz)window.isVip=m.biz.vip;old(m)};
setInterval(()=>{mb.style.display=document.getElementById('join')?'none':'block'},500);
setInterval(()=>{if(!document.getElementById('join'))act('sync')},60000);
const tag=(text,x,y,size,col)=>{g.font='bold '+size+'px Arad,Tahoma';g.lineWidth=size/5;g.strokeStyle='#12151f';g.strokeText(text,x,y);g.fillStyle=col;g.fillText(text,x,y)};
const oldFrame=frame;frame=t=>{
  for(const p of spots){const im=IM[p.k];if(!im.width)continue;if(!p.it){const[x,y]=xy(p.u,p.v);p.it=[x,y,im,im.width*1.25]}if(!scene.includes(p.it))scene.push(p.it)}
  oldFrame(t);g.save();g.textAlign='center';g.direction='rtl';
  const add=(x,y,w,h,id,name)=>{const r=[x-w/2,y-h,w,h,id];r.vip=1;names[id]=name;hits.unshift(r)};
  for(const p of spots){if(!p.it)continue;const[x,y,im,w]=p.it;add(x,y+10,w,im.height*w/im.width,p.id,p.name||'تفریح');if(p.name)tag(p.name,x,y+30,24,'#ffe9a8')}
  for(let k=0;k<6;k++){const[u,v]=lot(k),[x,y]=xy(u,v),mine=lands.includes(k);g.setLineDash([12,8]);g.lineWidth=5;g.strokeStyle=mine?'#5cff8a':'#fff';g.beginPath();g.moveTo(x,y-80);g.lineTo(x+150,y);g.lineTo(x,y+80);g.lineTo(x-150,y);g.closePath();g.stroke();g.setLineDash([]);tag(mine?'🏗 مال تو':'فروشی '+fa(LAND[k]),x,y+8,24,'#fff');add(x,y+70,240,140,'l'+k,'زمین')}
  SECRET.forEach(([u,v],k)=>{const[x,y]=xy(u,v);tag('❓',x,y-20+Math.sin(t/250)*8,54,'#ffd75e');add(x,y+20,100,100,'s'+k,'مکان مخفی')});
  for(const[name,u,v]of DIST){const[x,y]=xy(u-4,v-4);tag(name,x,y,48,'#ffd75e')}
  g.restore()};
})();
</script>`;
export const WUI=CLIENT.replace(/__(WA|LAND|SECRET)__/g,(_,k)=>JSON.stringify({WA,LAND,SECRET}[k]));
