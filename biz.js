// اقتصاد بازی، با عددهای ربات تلگرام
const PACK=5, PACK_PRICE=500, COOK_S=300, WASH_S=600, MIN_WASH=1000, JAIL_S=600, LAWYER=2000, LAWYER_S=3600;
const YIELD=[10,15,22,32,45], UPGRADE=[20000,60000,150000,400000];
const COPS=[[500,10,90],[2500,25,75],[10000,50,55]];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const level=xp=>Math.floor(Math.sqrt(xp/15))+1;
const market=()=>{const x=(Math.floor(Date.now()/3600000)*7919%100)/100;return x<.15?[.6,'📉 سقوط']:x<.65?[1,'😐 عادی']:x<.9?[1.3,'📈 رونق']:[1.6,'🔥 داغ']};

import { ICONS } from './icons.js';
import { ART } from './art.js';
import { SKIN } from './pack.js';
import { MENU } from './menu.js';
import { TOWN } from './town.js';
import { extendGame, GUI } from './game.js';
import { PWA } from './pwa.js';
import { extendLife, LUI } from './life.js';
import { extendWorld, WUI } from './world.js';
import { extendGuard } from './guard.js';
import { extendLand, landUI } from './land.js';
import { WA } from './wart.js';
import { extendCity, CUI } from './city.js';
import { SKY } from './skyline.js';
import { extendFig, FUI } from './figui.js';
import { extendAdmin, AUI } from './admin.js';
import { extendVeh, VUI } from './veh.js';
import { extend, XUI } from './extra.js';
// غذا: قیمت، سیری، انرژی، روحیه، سلامت | سیگار: قیمت بسته، تعداد، روحیه، آسیب
const FOOD={nanpanir:[50,15,2,0,0],sandwich:[200,25,0,2,0],falafel:[250,28,0,4,0],pizza:[1200,45,0,8,0],kebab:[2000,55,8,10,0],tea:[60,1,8,2,0],coffee:[200,0,18,3,0]};
const CIGS={bahman:[120,20,5,1],marlboro:[600,20,9,1.2],cigar:[8000,5,25,3]};
const clamp=b=>{for(const k of ['food','energy','mood','health'])b[k]=Math.max(0,Math.min(100,b[k]))};

export const biz = {
  load(n) {
    const r=this.row(n), now=Math.floor(Date.now()/1000);
    const b={ingr:0,heat:0,cook:0,yield:0,jail:0,lawyer:0,wash:0,out:0,lab:1,rep:0,daily:0,streak:0,food:70,energy:80,mood:60,health:100,at:now,cigs:0,cig:'bahman',sleep:0,shower:0,...JSON.parse(r.biz||'{}')};
    const h=(now-b.at)/3600; b.at=now; b.health+=(b.food>0?1:-2)*h; b.food-=3*h; b.energy-=2*h; b.mood-=1.5*h; clamp(b);
    if (b.cook && b.cook<=now) { r.goods+=b.yield; b.cook=0; (b.news??=[]).push('🧪 پخت تموم شد: '+b.yield+' واحد برداشت شد'); }
    if (b.wash && b.wash<=now) { r.money+=b.out; b.wash=0; (b.news??=[]).push('🧼 شست‌وشو تموم شد: '+b.out+' دلار تمیز گرفتی'); }
    return {r,b,now};
  },
  store(n,{r,b}) { this.run('UPDATE users SET money=?,goods=?,dirty=?,biz=? WHERE name=?',r.money,r.goods,r.dirty,JSON.stringify(b),n); },
  state(n, note) {
    const x=this.load(n); if (x.b.news) { note=[note,...x.b.news].filter(Boolean).join(' | '); delete x.b.news; } this.store(n,x);
    const {r,b,now}=x, left=t=>Math.max(0,t-now);
    this.send(n,{t:'state',money:r.money,goods:r.goods,dirty:r.dirty,spouse:r.spouse,note,
      biz:{emp:b.emp||{},vip:!!b.vip,cars:b.cars||['motor'],food:Math.round(b.food),energy:Math.round(b.energy),mood:Math.round(b.mood),health:Math.round(b.health),cigs:b.cigs,ingr:b.ingr,heat:b.heat,lab:b.lab,level:level(b.rep),market:market()[1],cook:left(b.cook),wash:left(b.wash),jail:left(b.jail),lawyer:left(b.lawyer),up:UPGRADE[b.lab-1]||0}});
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
    else if (FOOD[a]) { const [cost,f,e,m,hp]=FOOD[a]; if (pay(cost)) { b.food+=f; b.energy+=e; b.mood+=m; b.health+=hp; note='🍽 نوش جان'; } }
    else if (CIGS[a]) { const [cost,count]=CIGS[a]; if (pay(cost)) { b.cigs=(b.cig===a?b.cigs:0)+count; b.cig=a; note='🚬 یه بسته خریدی'; } }
    else if (a==='smoke') { if (!b.cigs) note='❌ سیگار نداری'; else if (b.health<10) note='😮‍💨 حالت خوب نیست'; else { const c=CIGS[b.cig]; b.cigs--; b.mood+=c[2]; b.health-=c[3]; note='💨 کشیدی: روحیه بالا، سلامت پایین'; } }
    else if (a==='sleep'||a==='shower') { const gap=a==='sleep'?28800:21600; if (now-b[a]<gap) note='⏳ هنوز زوده'; else { b[a]=now; if (a==='sleep') { b.energy+=70; b.mood+=5; b.health+=3; b.food-=10; note='😴 خوب خوابیدی'; } else { b.mood+=6; b.health+=2; note='🚿 تازه شدی'; } } }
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
      else if (rnd(1,100)<=Math.max(2,Math.min(90,5+b.heat-2*(b.emp?.guard||0)))) {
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
    clamp(b); this.store(n,x); this.state(n,note);
  }
};

const CORE = `<script>
const PIC=__PIC__;
(()=>{
let s,got=0,van,cop,prev=0;
const act=a=>tx({t:'biz',a});
const left=k=>s?Math.max(0,Math.round(s.biz[k]-(Date.now()-got)/1000)):0;
const clock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
const spot=i=>{const d=i/6|0,n=i%6;return[[0,14,0,14][d]+2.6+n%3*4.4,[0,0,11,11][d]+3+(n/3|0)*4.6]};
const near=(x,l)=>l.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
// ون از روی خیابون‌ها می‌ره
const drive=(from,to,label,done)=>{
  if(van)return say('ون توی راهه، صبر کن');
  const a=near(from[1],[0,11,22]),b=near(to[1],[0,11,22]),c=near(to[0],[0,14,28]);
  van=W(C[5],[[from[0],a],[c,a],[c,b],[to[0],b]],{once:1,sp:3.2,label,done:()=>{van=0;done()}});
};
const menu={
  0:()=>['مواد: '+s.biz.ingr+' | سطح آزمایشگاه: '+s.biz.lab,[['🧪 بپز',()=>act('cook')],['🏭 ارتقا '+(s.biz.up||''),()=>act('lab')]]],
  1:()=>['مواد اولیه، هر بسته ۵۰۰ دلار',[['🧂 بخر',()=>act('buy')]]],
  2:()=>['پول کثیف: '+s.dirty+' (ون می‌بره کارواش)',[['🧼 بار بزن و بشور',()=>drive(spot(21),spot(2),'💰 پول کثیف',()=>act('wash'))]]],
  3:()=>['محصول: '+s.goods+' | خطر پلیس: '+s.biz.heat+'٪',[['🚚 بفرست با ون',()=>s.goods?drive(spot(3),[27,21.5],'📦 بار',()=>act('sell')):say('محصولی نداری')]]],
  4:()=>['وکیل یک ساعته: جریمه نصف و بدون زندان',[['⚖️ استخدام ۲۰۰۰',()=>act('lawyer')]]],
  10:()=>['توجه پلیس: '+s.biz.heat+'٪',[['👮 رشوه ۵۰۰',()=>act('cop0')],['👮 رشوه ۲۵۰۰',()=>act('cop1')],['👮 رشوه ۱۰هزار',()=>act('cop2')]]],
  5:()=>['سیری '+s.biz.food+'٪ | انرژی '+s.biz.energy+'٪',[['nanpanir','🥪 نون و پنیر ۵۰'],['sandwich','🌭 ساندویچ ۲۰۰'],['falafel','🌯 فلافل ۲۵۰'],['pizza','🍕 پیتزا ۱۲۰۰'],['kebab','🍢 چلوکباب ۲۰۰۰'],['tea','☕ چای ۶۰'],['coffee','☕ قهوه ۲۰۰'],['bahman','کوهستان ۱۲۰'],['marlboro','شاهانه ۶۰۰'],['cigar','سیگار برگ ۸۰۰۰']].map(([a,l])=>[l,()=>act(a),a])],
  6:()=>['سیگار تو جیبت: '+s.biz.cigs,[['😴 بخواب',()=>act('sleep')],['🚿 دوش بگیر',()=>act('shower')],['🚬 سیگار بکش',()=>act('smoke')]]],
  21:()=>['جایزه‌ی روزانه و لول '+s.biz.level,[['🎁 بگیر',()=>act('daily')]]],
  23:()=>['فروشگاه: مواد، آزمایشگاه: پخت، انبار: فروش، کارواش: شست‌وشو. بازار: '+s.biz.market,[['باشه',()=>{}]]]
};
use=i=>{const f=s&&menu[i];if(!f)return popup(names[i],'این‌جا هنوز راه نیفتاده.',[['باشه',()=>{}]]);const[text,btns]=f();popup(names[i],text,btns)};
// پنجره‌ی جدید که متن توش جا می‌شه
document.head.insertAdjacentHTML('beforeend','<style>#pop{display:none!important}#sheet{position:fixed;left:10px;right:10px;top:150px;max-height:calc(100vh - 250px);overflow:auto;z-index:30;display:none;background:#1b2233;border:3px solid #19c3d6;border-radius:18px;padding:14px;color:#fff;text-align:center;font:16px/1.7 Arad,Tahoma}#sheet h3{margin:0 0 6px}#sheet div{margin-bottom:8px}#sheet button{display:block;width:100%;margin:6px 0;padding:12px;border:0;border-radius:12px;background:#f5c33b;color:#1b2233;font:bold 16px Arad,Tahoma}#sheet button.x{background:#43506b;color:#fff}#hud{display:grid!important;grid-template-columns:repeat(5,1fr);gap:2px;font-size:12px;line-height:1.4;padding:6px!important;text-align:center}#m{top:auto!important;bottom:118px!important}</style>');
document.body.insertAdjacentHTML('beforeend','<div id="sheet"></div>');
const sheet=document.getElementById('sheet');
popup=(title,text,btns)=>{sheet.innerHTML='';const add=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;sheet.append(e);return e};
  add('h3',title);add('div',text);const grid=add('section','');grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:8px';
  for(const[l,fn,id]of btns){const b=add('button',l);b.onclick=()=>{sheet.style.display='none';fn()};
    if(PIC[id]){const im=new Image();im.src=PIC[id];im.style.cssText='display:block;height:74px;max-width:100%;margin:0 auto 4px;object-fit:contain';b.prepend(im);b.style.margin=0;b.style.background='#2c3752';b.style.color='#fff';grid.append(b)}}
  const x=add('button','بستن');x.className='x';x.onclick=()=>sheet.style.display='none';sheet.style.display='block'};
// آمار بالای صفحه
hud=()=>{const z=s?s.biz:{},items=[['💵 پول',st.money],['💰 کثیف',st.dirty],['📦 محصول',st.goods],['🧂 مواد',z.ingr],['🚨 پلیس',z.heat+'٪'],['⭐ لول',z.level],['🍗 سیری',z.food],['⚡ انرژی',z.energy],['😊 روحیه',z.mood],['❤️ سلامت',z.health]];
  const ic=['money','dirty','goods','ingr','police'];$('hud').innerHTML=items.map(([k,v],i)=>'<span>'+(PIC[ic[i]]?'<img height=18 src='+PIC[ic[i]]+'><br>'+k.slice(k.indexOf(' ')+1):k)+'<br><b>'+(typeof v=='number'?v.toLocaleString('fa'):s?v:'-')+'</b></span>').join('')};
// کارت اعلام نتیجه و گردونه‌ی چرخان
document.head.insertAdjacentHTML('beforeend','<style>.card{position:fixed;left:24px;right:24px;top:40%;z-index:40;background:#1b2233;border:3px solid #f5c33b;border-radius:18px;padding:18px;color:#fff;text-align:center;font:bold 18px/1.8 Arad,Tahoma;white-space:pre-line}</style>');
let box;const card=(text,ms)=>{if(box)box.remove();box=document.createElement('div');box.className='card';box.textContent=text.split(' | ').join(String.fromCharCode(10));box.onclick=()=>box.remove();document.body.append(box);const b=box;setTimeout(()=>b.remove(),ms||3500);return b};
const PRIZES=[0,200,500,1000,2000,10000];
const spin=note=>{const won=parseInt(note.split(': ')[1]),i=PRIZES.indexOf(won),b=card('',8000);b.style.top='22%';
  const colors=['#e0503c','#f5c33b','#2f9e6e','#3b82c4','#8b5cc4','#e58a2e'];
  b.innerHTML='<div style="font-size:30px">▼</div><div style="position:relative;width:230px;height:230px;margin:auto;border-radius:50%;border:6px solid #f5c33b;transition:transform 3.5s cubic-bezier(.2,.8,.2,1);background:conic-gradient('+colors.map((c,k)=>c+' '+k*60+'deg '+(k+1)*60+'deg').join(',')+')">'+PRIZES.map((p,k)=>'<span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate('+(k*60+30)+'deg) translateY(-78px)">'+p+'</span>').join('')+'</div><div></div>';
  const w=b.children[1];requestAnimationFrame(()=>requestAnimationFrame(()=>w.style.transform='rotate('+(1800-(i*60+30))+'deg)'));
  setTimeout(()=>b.children[2].textContent=won?'🎉 '+won+' دلار بردی!':'😅 این بار پوچ',3600)};
const oldNet=net;net=m=>{oldNet(m);if(m.t!='state'||!m.biz)return;s=m;got=Date.now();hud();if(m.note){if(m.note.startsWith('🎡 جایزه'))spin(m.note);else if(!m.note.startsWith('🏆')&&!m.note.startsWith('🎯 خرید'))say(m.note);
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
let busy=0;setInterval(()=>{if(s&&Date.now()-got>60000)act('get');const now=left('cook')||left('wash')||left('jail');if(busy&&(!left('cook')||!left('wash')))act('get');busy=now},3000);
})();
</script>`;

extend(biz);
extendVeh(biz);
extendAdmin(biz);
extendGame(biz);
extendLife(biz);
extendWorld(biz);
extendLand(biz);
extendCity(biz);
extendFig(biz);
extendGuard(biz);
export const UI = CORE.replace('__PIC__', () => JSON.stringify(ICONS)) + XUI + ART + VUI + AUI + SKIN + MENU + TOWN + GUI + PWA + LUI + WUI + landUI(WA) + CUI + SKY + FUI;
