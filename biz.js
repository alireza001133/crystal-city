// اقتصاد بازی، با عددهای ربات تلگرام
const PACK=5, PACK_PRICE=500, COOK_S=300, WASH_S=600, MIN_WASH=1000, JAIL_S=600, LAWYER=2000, LAWYER_S=3600;
const YIELD=[10,15,22,32,45], UPGRADE=[20000,60000,150000,400000];
const COPS=[[500,10,90],[2500,25,75],[10000,50,55]];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const level=xp=>Math.floor((Math.floor(Math.sqrt(1600+12*xp))-40)/6)+1;
const market=()=>{const x=(Math.floor(Date.now()/3600000)*7919%100)/100;return x<.15?[.6,'📉 سقوط']:x<.65?[1,'😐 عادی']:x<.9?[1.3,'📈 رونق']:[1.6,'🔥 داغ']};

export const biz = {
  load(n) {
    const r=this.row(n), now=Math.floor(Date.now()/1000);
    const b={ingr:0,heat:0,cook:0,yield:0,jail:0,lawyer:0,wash:0,out:0,lab:1,rep:0,daily:0,streak:0,...JSON.parse(r.biz||'{}')};
    if (b.cook && b.cook<=now) { r.goods+=b.yield; b.cook=0; }
    if (b.wash && b.wash<=now) { r.money+=b.out; b.wash=0; }
    return {r,b,now};
  },
  store(n,{r,b}) { this.run('UPDATE users SET money=?,goods=?,dirty=?,biz=? WHERE name=?',r.money,r.goods,r.dirty,JSON.stringify(b),n); },
  state(n, note) {
    const x=this.load(n); this.store(n,x);
    const {r,b,now}=x, left=t=>Math.max(0,t-now);
    this.send(n,{t:'state',money:r.money,goods:r.goods,dirty:r.dirty,spouse:r.spouse,note,
      biz:{ingr:b.ingr,heat:b.heat,lab:b.lab,level:level(b.rep),market:market()[1],cook:left(b.cook),wash:left(b.wash),jail:left(b.jail),lawyer:left(b.lawyer),up:UPGRADE[b.lab-1]||0}});
  },
  deal(n, a, street) {
    const x=this.load(n), {r,b,now}=x;
    let note='';
    const pay=p=>r.money>=p ? (r.money-=p, true) : (note='❌ پول تمیز کافی نداری', false);
    const sell=units=>{
      const price=Math.floor(rnd(80,160)*market()[0]), earn=units*price, old=level(b.rep);
      r.goods-=units; r.dirty+=earn; b.rep+=units;
      note=`💰 ${units} واحد فروختی: ${earn} دلار کثیف`;
      for (let l=old+1;l<=level(b.rep);l++) { r.money+=500*l; note+=` 🎉 لول ${l}`; }
    };
    if (a==='get') {}
    else if (b.jail>now) note='⛓ توی زندانی';
    else if (a==='buy') { if (pay(PACK_PRICE)) { b.ingr+=PACK; note='🧂 مواد اولیه خریدی'; } }
    else if (a==='cook') {
      if (b.cook) note='⏳ آزمایشگاه مشغوله';
      else if (b.ingr<PACK) note='❌ مواد اولیه نداری';
      else { b.ingr-=PACK; b.cook=now+COOK_S; b.yield=YIELD[b.lab-1]; note='🧪 پخت شروع شد (۵ دقیقه)'; }
    }
    else if (a==='sell') {
      if (!r.goods) note='❌ محصولی نداری';
      else if (street) { sell(1); b.heat=Math.min(100,b.heat+1); }
      else if (rnd(1,100)<=Math.max(2,Math.min(90,5+b.heat))) {
        const law=b.lawyer>now;
        r.money-=Math.min(r.money,law?5000:10000);
        r.dirty-=Math.floor(r.dirty*(law?15:30)/100);
        r.goods=0; b.ingr=0; b.heat=10; note='🚔 پلیس محموله رو گرفت و جریمه شدی';
        if (!law && rnd(1,100)<=40) { b.jail=now+JAIL_S; note+=' و رفتی زندان'; }
      } else { sell(r.goods); b.heat=Math.min(100,b.heat+5); }
    }
    else if (a==='wash') {
      if (b.wash) note='⏳ شست‌وشو در جریانه';
      else if (r.dirty<MIN_WASH) note=`❌ حداقل ${MIN_WASH} دلار کثیف لازمه`;
      else { b.out=Math.floor(r.dirty*(b.lawyer>now?85:75)/100); r.dirty=0; b.wash=now+WASH_S; note='🧼 شست‌وشو شروع شد (۱۰ دقیقه)'; }
    }
    else if (a==='lawyer') { if (b.lawyer>now) note='⚖️ وکیل داری'; else if (pay(LAWYER)) { b.lawyer=now+LAWYER_S; note='⚖️ وکیل برای یک ساعت استخدام شد'; } }
    else if (a==='lab') { const cost=UPGRADE[b.lab-1]; if (!cost) note='آزمایشگاه کامله'; else if (pay(cost)) { b.lab++; note='🏭 آزمایشگاه ارتقا پیدا کرد'; } }
    else if (a==='daily') {
      if (now-b.daily<86400) note='⏳ جایزه‌ی امروز رو گرفتی';
      else { b.streak=now-b.daily<172800?b.streak+1:1; b.daily=now; const g=1000+300*Math.min(b.streak-1,6); r.money+=g; note=`🎁 ${g} دلار`; }
    }
    else if (/^cop[012]$/.test(a)) {
      const [cost,cut,chance]=COPS[a[3]];
      if (pay(cost)) { if (rnd(1,100)<=chance) { b.heat=Math.max(0,b.heat-cut); note='🤫 رشوه قبول شد'; } else note='😠 رشوه رو گرفت و کاری نکرد'; }
    }
    this.store(n,x); this.state(n,note);
  }
};

export const UI = `<script>
(()=>{
let s,got=0,van,cop,prev=0;
const act=a=>tx({t:'biz',a});
const left=k=>s?Math.max(0,Math.round(s.biz[k]-(Date.now()-got)/1000)):0;
const clock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
const spot=i=>{const d=i/6|0,n=i%6;return[[0,10,0,10][d]+2+n%3*3,[0,0,7,7][d]+2.2+(n/3|0)*2.7]};
const near=(x,l)=>l.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
// ون از روی خیابون‌ها می‌ره
const drive=(from,to,label,done)=>{
  if(van)return say('ون توی راهه، صبر کن');
  const a=near(from[1],[0,7,14]),b=near(to[1],[0,7,14]),c=near(to[0],[0,10,20]);
  van=W(C[5],[[from[0],a],[c,a],[c,b],[to[0],b]],{once:1,sp:3.2,label,done:()=>{van=0;done()}});
};
const menu={
  0:()=>['مواد: '+s.biz.ingr+' | سطح آزمایشگاه: '+s.biz.lab,[['🧪 بپز',()=>act('cook')],['🏭 ارتقا '+(s.biz.up||''),()=>act('lab')]]],
  1:()=>['مواد اولیه، هر بسته ۵۰۰ دلار',[['🧂 بخر',()=>act('buy')]]],
  2:()=>['پول کثیف: '+s.dirty+' (ون می‌بره کارواش)',[['🧼 بار بزن و بشور',()=>drive(spot(21),spot(2),'💰 پول کثیف',()=>act('wash'))]]],
  3:()=>['محصول: '+s.goods+' | خطر پلیس: '+s.biz.heat+'٪',[['🚚 بفرست با ون',()=>s.goods?drive(spot(3),[19.25,13.5],'📦 بار',()=>act('sell')):say('محصولی نداری')]]],
  4:()=>['وکیل یک ساعته: جریمه نصف و بدون زندان',[['⚖️ استخدام ۲۰۰۰',()=>act('lawyer')]]],
  10:()=>['توجه پلیس: '+s.biz.heat+'٪',[['👮 رشوه ۵۰۰',()=>act('cop0')],['👮 رشوه ۲۵۰۰',()=>act('cop1')]]],
  21:()=>['جایزه‌ی روزانه و لول '+s.biz.level,[['🎁 بگیر',()=>act('daily')]]],
  23:()=>['فروشگاه: مواد، آزمایشگاه: پخت، انبار: فروش، کارواش: شست‌وشو. بازار: '+s.biz.market,[['باشه',()=>{}]]]
};
use=i=>{const f=s&&menu[i];if(!f)return popup(names[i],'این‌جا هنوز راه نیفتاده.',[['باشه',()=>{}]]);const[text,btns]=f();popup(names[i],text,btns)};
const oldNet=net;net=m=>{oldNet(m);if(m.t!='state'||!m.biz)return;s=m;got=Date.now();if(m.note){say(m.note);
  if(m.note.includes('🚔')){cop=W(H[6],[[me3.u+5,me3.v],[me3.u+.5,me3.v]],{once:1,sp:4,label:'🚔 پلیس'});setTimeout(()=>cop=0,5000)}}};
const sign=(i,text)=>{const[x,y]=xy(...spot(i));g.font='bold 24px Arad,Tahoma';g.textAlign='center';g.lineWidth=5;g.strokeStyle='#122236';g.strokeText(text,x,y-150);g.fillStyle='#fff';g.fillText(text,x,y-150)};
// دود آزمایشگاه یا کف کارواش
const puffs=(i,t,col)=>{const[x,y]=xy(...spot(i));g.fillStyle=col;for(let k=0;k<6;k++){const p=(t/1400+k/6)%1;g.beginPath();g.arc(x+Math.sin(k*2+t/500)*30,y-40-p*90,6+p*14,0,7);g.fill()}};
const oldFrame=frame;frame=t=>{oldFrame(t);if(!me3)return;const dt=Math.min(.05,(t-prev)/1000);prev=t;
  if(left('cook')){puffs(0,t,'#9fe8ff66');sign(0,'🧪 '+clock(left('cook')))}
  if(left('wash')){puffs(2,t,'#ffffffaa');sign(2,'🧼 '+clock(left('wash')))}
  if(left('jail'))sign(10,'⛓ '+clock(left('jail')));
  if(van){const v=van;step(v,dt);const[x,y]=xy(v.u,v.v);if(!Q.size){px=c.width/2-x*z;py=c.height/2-y*z;fit()}const im=v.spr[v.du+v.dv<0?1:0],h=im.height*110/im.width;
    g.save();g.translate(x,y);if(v.du-v.dv<0)g.scale(-1,1);g.drawImage(im,-55,-h*.75,110,h);g.restore();g.font='bold 20px Arad,Tahoma';g.textAlign='center';g.fillStyle='#fff';g.fillText(v.label,x,y-h)}
  if(cop){const moving=step(cop,dt);drawMan(cop,moving,t)}
};
// وقتی تایمر تموم شد نتیجه رو از سرور بگیر
let busy=0;setInterval(()=>{const now=left('cook')||left('wash')||left('jail');if(busy&&(!left('cook')||!left('wash')))act('get');busy=now},3000);
})();
</script>`;
