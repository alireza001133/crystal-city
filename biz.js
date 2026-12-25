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
const box=document.createElement('div'),btn=document.createElement('button');
btn.textContent='💼 کسب‌وکار';
btn.style.cssText='position:fixed;left:10px;top:90px;z-index:20;padding:10px 14px;border:0;border-radius:12px;background:#122236;color:#fff;font:16px Arad,Tahoma';
box.style.cssText='display:none;position:fixed;inset:140px 10px auto 10px;max-height:65vh;overflow:auto;z-index:20;padding:12px;border-radius:14px;background:#122236f2;color:#fff;font:15px Arad,Tahoma;text-align:center';
document.body.append(btn,box);
let s,got=0,note='';
const act=a=>tx({t:'biz',a});
const time=t=>{t=Math.max(0,Math.round(t-(Date.now()-got)/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const acts=[['buy','🧂 خرید مواد ۵۰۰'],['cook','🧪 پخت'],['sell','📦 فروش'],['wash','🧼 پول‌شویی'],['cop0','👮 رشوه ۵۰۰'],['cop1','👮 رشوه ۲۵۰۰'],['cop2','👮 رشوه ۱۰هزار'],['lawyer','⚖️ وکیل ۲۰۰۰'],['lab','🏭 ارتقا'],['daily','🎁 روزانه']];
const info=document.createElement('p');info.style.cssText='position:static;background:none;padding:0;margin:0 0 8px;white-space:pre-line';box.append(info);
for(const [a,label] of acts){const b=document.createElement('button');b.textContent=label;b.onclick=()=>act(a);b.style.cssText='width:47%;margin:1%;padding:10px;border:0;border-radius:10px;font:inherit';box.append(b)}
const draw=()=>{if(!s)return;info.textContent='💵 '+s.money+'  💰 '+s.dirty+'  📦 '+s.goods+'  🧂 '+s.biz.ingr+'\\n⭐ لول '+s.biz.level+'  🏭 '+s.biz.lab+(s.biz.up?' (ارتقا '+s.biz.up+')':'')+'\\n🚨 توجه پلیس '+s.biz.heat+'٪  |  بازار '+s.biz.market+[['cook','🧪 پخت'],['wash','🧼 شست‌وشو'],['jail','⛓ زندان'],['lawyer','⚖️ وکیل']].map(([k,l])=>s.biz[k]?'\\n'+l+' '+time(s.biz[k]):'').join('')+(note?'\\n'+note:'')};
btn.onclick=()=>{const open=box.style.display=='none';box.style.display=open?'block':'none';if(open)act('get')};
const old=net;net=m=>{old(m);if(m.t=='state'&&m.biz){s=m;got=Date.now();if(m.note){note=m.note;say(m.note)}draw()}};
let k=0;setInterval(()=>{if(box.style.display!='none'){draw();if(++k%5==0)act('get')}},1000);
})();
</script>`;
