// املاک: ۲۴ قطعه‌ی تک‌مالک، ساخت، ارتقا، فروش، اجاره و مغازه
export const PARCELS=Array.from({length:24},(_,i)=>{const col=i%12,row=i/12|0;
  return{id:i,u:[-6,4,10,18,24,32,38,48,54,62,68,77][col],v:row?56.5:52,price:Math.round((150000-Math.abs(col-5)*18000)*(row?.6:1)/1000)*1000}});
// اسم، هزینه‌ی ساخت، درآمد ساعتی هر سطح، عکس
export const TYPES={home:['خانه',20000,400,'p2'],shop:['مغازه',40000,900,'market'],restaurant:['رستوران',80000,1900,'cafe'],factory:['کارخانه',150000,3800,'garage'],office:['دفتر کار',250000,6000,'post'],company:['شرکت',500000,12500,'tower']};
const DAY=86400, upkeep=p=>Math.floor(p.price*.0002);

export function extendLand(biz){
  const base=biz.deal;
  biz.deal=function(n,a,street){
    if(!a.startsWith('p:')) return base.call(this,n,a,street);
    let q; try{q=JSON.parse(a.slice(2))}catch{return}
    this.run('CREATE TABLE IF NOT EXISTS parcels(id INTEGER PRIMARY KEY,owner TEXT NOT NULL,type TEXT,level INT DEFAULT 0,sale INT DEFAULT 0,rent INT DEFAULT 0,tenant TEXT,until INT DEFAULT 0,at INT,stock INT DEFAULT 0,price INT DEFAULT 0)');
    const list=()=>this.run('SELECT * FROM parcels');
    if(q.c==='list') return this.send(n,{t:'parcels',list:list(),me:n});
    const P=Number.isInteger(q.id)?PARCELS[q.id]:null; if(!P) return;
    const x=this.load(n), {r,b,now}=x;
    const row=this.run('SELECT * FROM parcels WHERE id=?',P.id)[0];
    const mine=row?.owner===n, rented=row&&row.until>now, user=rented?row.tenant:row?.owner;
    let note='';
    const done=()=>{this.store(n,x);this.state(n,note);for(const [who] of this.online())this.send(who,{t:'parcels',list:list(),me:who})};
    const fail=t=>{note=t;return done()};
    const pay=v=>r.money>=v?(r.money-=v,true):false;
    const give=(who,v)=>this.run('UPDATE users SET money=money+? WHERE name=?',v,who);
    const level=Math.floor(Math.sqrt(b.rep/15))+1;
    const amount=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
    // درآمد جمع‌شده (حداکثر ۱۲ ساعت) منهای مالیات و نگهداری
    const earned=()=>{const T=TYPES[row.type],h=Math.floor(Math.min(12,(now-row.at)/3600));return !T||h<1?0:Math.max(0,h*(Math.floor(T[2]*row.level*.9)-upkeep(P)))};
    const settle=()=>{const v=earned();if(v){if(user===n)r.money+=v;else give(user,v);this.run('UPDATE parcels SET at=? WHERE id=?',now,P.id)}return v};

    if(b.jail>now) return fail('⛓ توی زندانی');
    if(q.c==='buy'){
      if(n.startsWith('مهمان')) return fail('🔒 برای خرید ملک حساب بساز');
      if(!row){ if(!pay(P.price)) return fail('❌ پول تمیز کافی نداری');
        this.run('INSERT INTO parcels(id,owner,at) VALUES(?,?,?)',P.id,n,now); note='📜 زمین شماره '+(P.id+1)+' مال تو شد'; }
      else { if(mine||!row.sale||rented) return fail('این زمین برای فروش نیست');
        if(level<3) return fail('🔒 خرید از بازیکن از لول ۳');
        if(q.sale!==row.sale) return fail('قیمت عوض شده، دوباره ببین');
        if(!pay(row.sale)) return fail('❌ پول تمیز کافی نداری');
        settle(); give(row.owner,Math.floor(row.sale*.95));
        this.run('UPDATE parcels SET owner=?,sale=0,rent=0,price=0,tenant=NULL,at=? WHERE id=?',n,now,P.id);
        this.send(row.owner,{t:'chat',n:'📜',s:'زمین '+(P.id+1)+' فروش رفت'}); note='📜 ملک رو خریدی'; }
      return done();
    }
    if(!row) return fail('این زمین هنوز مالک نداره');
    if(q.c==='rentit'){
      if(mine||!row.rent||rented) return fail('برای اجاره نیست');
      if(level<3) return fail('🔒 اجاره از لول ۳');
      if(q.rent!==row.rent) return fail('قیمت عوض شده');
      if(!pay(row.rent)) return fail('❌ پول تمیز کافی نداری');
      settle(); give(row.owner,row.rent);
      this.run('UPDATE parcels SET tenant=?,until=?,sale=0,at=? WHERE id=?',n,now+DAY,now,P.id); note='🔑 برای ۲۴ ساعت اجاره کردی'; return done();
    }
    if(q.c==='goods'){ // خرید از مغازه‌ی بازیکن
      if(mine||!row.stock||!row.price||q.price!==row.price) return fail('جنسی برای فروش نیست');
      if(level<3) return fail('🔒 بازار از لول ۳');
      const k=Math.min(5,row.stock), cost=k*row.price;
      if(!pay(cost)) return fail('❌ پول تمیز کافی نداری');
      b.ingr+=k; give(row.owner,Math.floor(cost*.95)); this.run('UPDATE parcels SET stock=stock-? WHERE id=?',k,P.id); note='🛒 '+k+' مواد اولیه خریدی'; return done();
    }
    if(q.c==='collect'){ if(user!==n) return fail('درآمدش مال تو نیست'); const v=settle(); note=v?'💵 '+v+' دلار درآمد ملک':'هنوز درآمدی جمع نشده'; return done(); }
    if(!mine) return fail('این ملک مال تو نیست');
    if(q.c==='stock'){ if(!['shop','company'].includes(row.type)) return fail('اول مغازه بساز');
      if(b.ingr<5) return fail('❌ ۵ مواد اولیه لازمه'); if(!amount(q.price,1000)||q.price<50) return;
      b.ingr-=5; this.run('UPDATE parcels SET stock=stock+5,price=? WHERE id=?',q.price,P.id); note='📦 ۵ مواد گذاشتی توی مغازه'; return done(); }
    if(rented) return fail('🔑 ملک اجاره است، بعد از تموم شدنش');
    if(q.c==='build'){ if(row.type||!Object.hasOwn(TYPES,q.type)) return; const T=TYPES[q.type];
      if(!pay(T[1])) return fail('❌ پول تمیز کافی نداری');
      this.run('UPDATE parcels SET type=?,level=1,at=? WHERE id=?',q.type,now,P.id); note='🏗 '+T[0]+' ساخته شد'; }
    else if(q.c==='up'){ const T=TYPES[row.type]; if(!T||row.level>=5) return fail('بیشتر ارتقا نمی‌خوره');
      settle(); if(!pay(Math.floor(T[1]*row.level*.8))) return fail('❌ پول تمیز کافی نداری');
      this.run('UPDATE parcels SET level=level+1,at=? WHERE id=?',now,P.id); note='⬆️ '+T[0]+' ارتقا پیدا کرد'; }
    else if(q.c==='sale'){ if(!amount(q.v,P.price*5)) return; this.run('UPDATE parcels SET sale=? WHERE id=?',q.v,P.id); note=q.v?'🏷 گذاشتی برای فروش':'از فروش برداشتی'; }
    else if(q.c==='rent'){ if(!row.type||!amount(q.v,100000)) return; this.run('UPDATE parcels SET rent=? WHERE id=?',q.v,P.id); note=q.v?'🔑 گذاشتی برای اجاره':'از اجاره برداشتی'; }
    else if(q.c==='city'){ settle(); r.money+=Math.floor(P.price*.5); this.run('DELETE FROM parcels WHERE id=?',P.id); note='🏛 به شهرداری فروختی'; }
    else return;
    done();
  };
}

const CLIENT=`<script>
(()=>{
const PARCELS=__PARCELS__,TYPES=__TYPES__,A=__WA__;
const act=o=>tx({t:'biz',a:'p:'+JSON.stringify(o)}),fa=n=>n.toLocaleString('fa');
const IM={};for(const k in TYPES){IM[k]=new Image();IM[k].src=A[TYPES[k][3]]}
let list={},me='';
const open=id=>{const P=PARCELS[id],r=list[id],go=(c,o)=>()=>act({c,id,...o});
  if(!r)return popup('زمین آزاد '+fa(id+1),'قیمت '+fa(P.price)+' دلار',[['📜 بخر',go('buy')]]);
  const T=TYPES[r.type],rented=r.until>Date.now()/1000,mine=r.owner==me,user=rented?r.tenant:r.owner,b=[];
  if(user==me&&T)b.push(['💵 برداشت درآمد',go('collect')]);
  if(mine){
    if(['shop','company'].includes(r.type))for(const p of[150,300])b.push(['📦 ۵ مواد، دونه‌ای '+fa(p),go('stock',{price:p})]);
    if(!rented){
      if(!T)for(const k in TYPES)b.push(['🏗 '+TYPES[k][0]+' '+fa(TYPES[k][1]),go('build',{type:k})]);
      else{if(r.level<5)b.push(['⬆️ ارتقا '+fa(Math.floor(T[1]*r.level*.8)),go('up')]);b.push([r.rent?'لغو اجاره':'🔑 اجاره بده، روزی '+fa(T[2]*r.level*6),go('rent',{v:r.rent?0:Math.min(100000,T[2]*r.level*6)})])}
      if(r.sale)b.push(['لغو فروش',go('sale',{v:0})]);else for(const m of[1.5,3])b.push(['🏷 بفروش '+fa(P.price*m),go('sale',{v:P.price*m})]);
      b.push(['🏛 فروش به شهر '+fa(P.price/2),go('city')]);
    }
  }else{
    if(r.sale&&!rented)b.push(['📜 خرید '+fa(r.sale),go('buy',{sale:r.sale})]);
    if(r.rent&&!rented)b.push(['🔑 اجاره‌ی یک روز '+fa(r.rent),go('rentit',{rent:r.rent})]);
    if(r.stock&&r.price)b.push(['🛒 خرید مواد، دونه‌ای '+fa(r.price),go('goods',{price:r.price})]);
  }
  popup((T?T[0]+'، سطح '+fa(r.level):'زمین خالی')+' (زمین '+fa(id+1)+')','مالک: '+r.owner+(rented?' | مستأجر: '+r.tenant:'')+(T?' | درآمد ساعتی '+fa(T[2]*r.level):'')+(r.stock?' | موجودی '+fa(r.stock):''),b)};
const prevUse=use;use=i=>typeof i=='string'&&i[0]=='p'?open(+i.slice(1)):prevUse(i);
const old=net;net=m=>{if(m.t=='parcels'){list={};for(const r of m.list)list[r.id]=r;me=m.me;return}old(m)};
setInterval(()=>{if(!document.getElementById('join'))act({c:'list'})},8000);
const oldFrame=frame;frame=t=>{oldFrame(t);g.save();g.textAlign='center';g.direction='rtl';
  for(const P of PARCELS){const[x,y]=xy(P.u,P.v),r=list[P.id];g.beginPath();g.moveTo(x,y-100);g.lineTo(x+190,y);g.lineTo(x,y+100);g.lineTo(x-190,y);g.closePath();
    g.fillStyle=!r?'#3fae5a55':r.owner==me?'#f5c33b66':'#c0504d55';g.fill();g.lineWidth=4;g.strokeStyle='#fff9';g.stroke();
    const im=r&&IM[r.type];if(im&&im.width){const w=220+r.level*16,h=im.height*w/im.width;g.drawImage(im,x-w/2,y+60-h,w,h)}
    const text=!r?'زمین '+(P.id+1)+' | '+fa(P.price):r.owner+(r.sale?' | فروشی':r.rent&&r.until<Date.now()/1000?' | اجاره‌ای':'');
    g.font='bold 24px Arad,Tahoma';g.lineWidth=5;g.strokeStyle='#12151f';g.strokeText(text,x,y+92);g.fillStyle='#ffe9a8';g.fillText(text,x,y+92);
    const hit=[x-150,y-120,300,240,'p'+P.id];hit.vip=1;names['p'+P.id]='زمین';hits.unshift(hit)}
  g.restore()};
// نقشه‌ی کوچک
const mm=document.createElement('canvas');mm.width=150;mm.height=110;mm.style.cssText='position:fixed;left:8px;bottom:64px;top:auto;width:100px;height:74px;z-index:22;border:2px solid #d9a83f;border-radius:10px;background:#12151fd0;display:none';document.body.append(mm);
const k=mm.getContext('2d'),X=u=>16+u*1.65,Y=v=>6+v*1.65;
const draw=()=>{if(document.getElementById('join'))return;mm.style.display='block';k.clearRect(0,0,150,110);k.fillStyle='#6b625a';for(const u of RU)k.fillRect(X(u)-1,0,2,110);for(const v of RV)k.fillRect(0,Y(v)-1,150,2);
  for(const P of PARCELS){const r=list[P.id];k.fillStyle=!r?'#3fae5a':r.owner==me?'#f5c33b':'#c0504d';k.fillRect(X(P.u)-4,Y(P.v)-3,8,6)}
  k.fillStyle='#fff';k.beginPath();k.arc(X(me3.u),Y(me3.v),4,0,7);k.fill()};
setInterval(draw,700);
mm.onclick=e=>{const b=mm.getBoundingClientRect(),u=((e.clientX-b.left)/b.width*150-16)/1.65,v=((e.clientY-b.top)/b.height*110-6)/1.65;
  me3.u=Math.max(-8,Math.min(79,u));me3.v=Math.max(0,Math.min(57,v));me3.pts=[[me3.u,me3.v]];me3.i=0;me3.done=null;const[x,y]=xy(me3.u,me3.v);z=c.width/900;px=c.width/2-x*z;py=c.height/2-y*z;fit()};
// شب و روز
const night=document.createElement('div');night.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1;background:#0a1440;mix-blend-mode:multiply';document.body.append(night);
const light=()=>{const h=new Date().getHours();night.style.opacity=h>=20||h<5?.45:h>=17||h<7?.2:0};light();setInterval(light,60000);
})();
</script>`;
export const landUI=WA=>CLIENT.replace(/__(PARCELS|TYPES|WA)__/g,(_,k)=>JSON.stringify({PARCELS,TYPES,WA}[k]));
