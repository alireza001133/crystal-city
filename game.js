// سفارش‌ها، رویدادها، خونه، گنگ، علف، راهنما
import { G } from './gart.js';
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const HOUSE=[[0,0,'اتاق پشت‌بوم'],[15000,300,'خونه حیاط‌دار'],[60000,1200,'خونه دوطبقه'],[150000,3000,'آپارتمان'],[400000,8000,'ویلا'],[1000000,20000,'پنت‌هاوس']];
const GANG=['گرگ‌ها','عقرب‌ها','عقاب‌ها','افعی‌ها','شیرها','جمجمه‌ها'];
const EV=['🔥 بازار داغ: پول سفارش دو برابر','⭐ شب تجربه: XP دو برابر','💰 بارون پول: کیسه‌ها رو از روی نقشه بردار','🏴 جنگ گنگ‌ها: امتیاز گنگ دو برابر'];
const WHO=['بچه محل','حاجی بازاری','خانم عینکی','موتورسوار','آقای سفیدپوش','خارجی'];

export function extendGame(biz){
  const base=biz.deal;
  biz.deal=function(n,a,street){
    if(!a.startsWith('g:')){
      const before=this.row(n), pre=JSON.parse(before.biz||'{}');
      if(street&&pre.order) return; // جنسِ سفارش رو خیابونی نفروش
      base.call(this,n,a,street);
      const x=this.load(n), xp=(a==='cook'&&x.b.cook&&!pre.cook)?10:(a==='buy'&&x.b.ingr>(pre.ingr||0))?4:(a==='wash'&&x.b.wash&&!pre.wash)?10:0;
      if(xp){x.b.rep+=xp;this.store(n,x);this.state(n)}
      return;
    }
    const [,cmd,arg]=a.split(':'), x=this.load(n), {r,b,now}=x;
    const slot=Math.floor(now/300), ev=slot%4, week=Math.floor(now/604800), lvl=()=>Math.floor(Math.sqrt(b.rep/15))+1;
    let note='';
    b.weed??=0; b.house??=0; b.rentAt??=now; if(b.week!==week){b.week=week;b.gp=0}
    const old=lvl();
    if(b.grow&&b.grow<=now){b.weed+=8;b.grow=0;note='🌿 ۸ بسته علف برداشت شد'}
    const h=Math.floor(Math.min(8,(now-b.rentAt)/3600));
    if(h>0){b.rentAt=now;const rent=h*HOUSE[b.house][1];if(rent){r.money+=rent;note='🏠 اجاره‌ی خونه: '+rent}}
    if(b.order&&b.order.until<now){b.order=null;note='⌛ سفارش از دست رفت'}
    if(cmd==='sync'){ if(!b.order&&now-(b.last||0)>15){
        const who=rnd(0,Math.min(5,1+(lvl()>>2))), kind=b.weed>0&&rnd(0,1)?'w':'c', qty=rnd(2,4+who*2);
        b.order={who,name:WHO[who],kind,qty,pay:qty*(kind==='w'?rnd(70,110):rnd(130,210))*(10+who*2)/10|0,u:rnd(3,26),v:[0,11,22][rnd(0,2)],born:now,until:now+150,chase:rnd(1,100)<=25+who*6};
    }}
    else if(b.jail>now) note='⛓ توی زندانی';
    else if(cmd==='deliver'){
      const o=b.order, key=o&&(o.kind==='w'?b.weed:r.goods);
      if(!o||now-o.born<3) note='سفارشی نیست';
      else if(key<o.qty) note='❌ جنس کم داری';
      else {
        if(o.kind==='w') b.weed-=o.qty; else r.goods-=o.qty;
        if(arg==='lose'){ const fine=Math.min(r.money,1500); r.money-=fine; b.heat=Math.min(100,b.heat+15); note='🚔 گرفتنت: جنس رفت و '+fine+' دلار جریمه'; }
        else { const pay=o.pay*(ev===0?2:1)*(arg==='win'?1.5:1)|0, gain=(30+o.qty*4)*(ev===1?2:1);
          r.dirty+=pay; b.rep+=gain; b.heat=Math.min(100,b.heat+3); b.gp+=o.qty*(ev===3?2:1); note='✅ تحویل شد: '+pay+' دلار و '+gain+' XP'; }
        b.order=null; b.last=now;
      }
    }
    else if(cmd==='bag'&&ev===2){ if(b.bs!==slot){b.bs=slot;b.bags=0} if(b.bags<8){b.bags++;const v=rnd(150,600);r.money+=v;note='💰 '+v+' دلار برداشتی'} }
    else if(cmd==='grow'){ if(b.grow) note='🌱 هنوز آماده نیست'; else if(r.money<300) note='❌ ۳۰۰ دلار لازمه'; else {r.money-=300;b.grow=now+120;note='🌱 کاشتی، ۲ دقیقه دیگه برداشت کن'} }
    else if(cmd==='house'){ const i=+arg; if(i===b.house+1){ if(r.money<HOUSE[i][0]) note='❌ پول تمیز کافی نداری'; else {r.money-=HOUSE[i][0];b.house=i;b.rentAt=now;note='🏠 '+HOUSE[i][2]+' مال توئه'} } else note='خونه‌ها رو به ترتیب بخر'; }
    else if(cmd==='gang'&&GANG[+arg]){ if(lvl()<3) note='گنگ از لول ۳ باز می‌شه'; else {b.gang=+arg;b.gp=0;note='🏴 عضو '+GANG[+arg]+' شدی'} }
    for(let l=old+1;l<=lvl();l++){const gift=1000*l;r.money+=gift;note+=(note?' | ':'')+'🎉 لول '+l+' شدی! جایزه '+gift}
    this.store(n,x); if(note||cmd!=='sync') this.state(n,note);
    const score=GANG.map(()=>0);
    for(const u of this.run('SELECT biz FROM users WHERE biz LIKE ?','%"gang":%')){const q=JSON.parse(u.biz);if(q.week===week)score[q.gang]+=q.gp||0}
    this.send(n,{t:'g',order:b.order&&{...b.order,left:b.order.until-now},weed:b.weed,grow:b.grow?b.grow-now:0,house:b.house,gang:b.gang??-1,score,ev,evLeft:300-now%300,lvl:lvl(),xp:b.rep});
  };
}

const CLIENT=`<script>
(()=>{
const P=__G__,HOUSE=__HOUSE__,GANG=__GANG__,EV=__EV__;Object.assign(PIC,P);
const act=a=>tx({t:'biz',a:'g:'+a}),img=k=>{const i=new Image();i.src=PIC[k];return i},fa=n=>Math.round(n).toLocaleString('fa');
let q,got=0,car=0,ev=-1,bags=[],prev=0,playing=0;const boss=img('boss'),cop=img('cop'),cone=img('cone'),bar=img('bar');
document.head.insertAdjacentHTML('beforeend','<style>#gb{position:fixed;left:8px;right:8px;bottom:64px;z-index:23;display:none;align-items:center;gap:8px;padding:5px 8px;border:2px solid #d9a83f;border-radius:14px;background:#12151fe0;color:#fff;font:12px/1.6 Arad,Tahoma;direction:rtl}#gb img{height:42px}#gb span{flex:1;white-space:pre-line}#gb button,#gm{border:0;border-radius:10px;padding:8px;background:#f5c33b;font:bold 13px Arad,Tahoma}#gm{position:fixed;right:8px;top:46px;z-index:24;display:none}#race{position:fixed;inset:0;z-index:70;display:none;background:#000c;touch-action:none}#race canvas{position:static;width:100%;height:100%}</style>');
document.body.insertAdjacentHTML('beforeend','<div id="gb"><img><span></span><button></button></div><button id="gm">☰ امپراتوری</button><div id="race"><canvas></canvas></div>');
const $$=id=>document.getElementById(id),gb=$$('gb'),[face,line,btn]=gb.children,gm=$$('gm'),race=$$('race');
const left=()=>q&&q.order?Math.max(0,q.order.left-(Date.now()-got)/1000|0):0;
// تعقیب‌وگریز: با لمس چپ و راست لاین عوض کن
const chase=done=>{playing=1;race.style.display='block';const cv=race.firstChild,x=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight,lw=W/3,me=img((mine[mine.length-1])||'motor');
  let lane=1,obs=[],t0=performance.now(),spawn=0,last=t0;
  race.onpointerdown=e=>lane=Math.max(0,Math.min(2,lane+(e.clientX<W/2?-1:1)));
  const loop=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;const s=(t-t0)/1000;x.fillStyle='#3b3b45';x.fillRect(0,0,W,H);x.fillStyle='#fff8';for(let l=1;l<3;l++)for(let y=(s*500)%80-80;y<H;y+=80)x.fillRect(l*lw-3,y,6,40);
    if((spawn-=dt)<0){spawn=Math.max(.45,.9-s/30);obs.push({l:Math.random()*3|0,y:-90,i:[cone,bar,cop][Math.random()*3|0]})}
    const draw=(i,l,y,w)=>{if(i.width)x.drawImage(i,l*lw+lw/2-w/2,y,w,i.height*w/i.width)};let hit=0;
    for(const o of obs){o.y+=dt*(260+s*14);draw(o.i,o.l,o.y,lw*.75);if(o.l==lane&&o.y>H-270&&o.y<H-150)hit=1}
    draw(me,lane,H-210,lw*.95);draw(cop,1,H-80,lw*.7);x.font='bold 22px Arad,Tahoma';x.fillStyle='#ffd75e';x.textAlign='center';x.fillText('فرار کن! '+Math.ceil(12-s)+' ثانیه',W/2,40);
    if(hit||s>12){race.style.display='none';playing=0;done(!hit)}else requestAnimationFrame(loop)};requestAnimationFrame(loop)};
let mine=['motor'];
btn.onclick=()=>{const o=q&&q.order;if(!o||car||playing)return;const have=o.kind=='w'?q.weed:st.goods;if(have<o.qty)return say(o.kind=='w'?'علف کم داری، توی ☰ بکار':'محصول کم داری، برو آزمایشگاه');
  const im=img(mine[mine.length-1]);const finish=r=>act('deliver:'+r);
  car={im,w:W(C[5],[[2,11],[14,11],[14,o.v],[o.u,o.v]],{once:1,sp:mine.length>1?7:5,done:()=>{car=0;o.chase?chase(w=>finish(w?'win':'lose')):finish('ok')}})};car.w.u=2;car.w.v=11};
const menu=()=>popup('☰ امپراتوری تو','لول '+q.lvl+' | XP '+q.xp+' | 🌿 '+q.weed,[
  [q.grow>0?'🌱 در حال رشد':'🌿 بکار (۳۰۰)',()=>act('grow'),'e3'],
  ['🏠 خونه',()=>popup('خونه','اجاره‌ی ساعتی می‌گیری',HOUSE.map((h,i)=>[h[2]+(i<=q.house?' ✅':' | '+fa(h[0]))+' | '+fa(h[1])+'/ساعت',()=>act('house:'+i),'h'+i])),'h'+q.house],
  ['🏴 گنگ',()=>popup('گنگ‌های این هفته','با هر تحویل امتیاز می‌گیری',GANG.map((g,i)=>[g+(q.gang==i?' (تو)':'')+' | '+fa(q.score[i]),()=>act('gang:'+i),'e'+i])),'e'+Math.max(0,q.gang)]]);
gm.onclick=()=>q&&menu();
const old=net;net=m=>{if(m.t=='g'){q=m;got=Date.now();if(m.ev!==ev){ev=m.ev;say(EV[ev]);bags=ev==2?Array.from({length:8},()=>[3+Math.random()*23,[0,11,22][Math.random()*3|0]]):[]}return}
  if(m.biz&&m.biz.cars)mine=m.biz.cars;old(m)};
const guide=()=>!st.goods&&!(q.order)?(st.dirty>=1000?'پول کثیف داری، ببر کارواش':'برو فروشگاه مواد بخر، بعد توی آزمایشگاه بپز'):'';
setInterval(()=>{const on=!$$('join')&&q;gb.style.display=on?'flex':'none';gm.style.display=on?'block':'none';if(!on)return;
  const o=q.order,l=left();if(o&&l){face.src=PIC['d'+o.who];btn.style.display='';btn.textContent=car?'تو راه':'🚚 ببر';line.textContent=o.name+': '+o.qty+(o.kind=='w'?' علف':' کریستال')+' ← '+fa(o.pay)+(q.ev==0?' ×۲':'')+' دلار\\n⏱ '+l+' ثانیه'+(o.chase?' | 🚔 پرخطر':'')+(guide()?'\\n'+guide():'')}
  else{face.src=PIC.boss;btn.style.display='none';line.textContent=guide()||'اوستا: الان سفارش بعدی می‌رسه...'}},500);
setInterval(()=>{if(!$$('join')&&!playing&&!car)act('sync')},6000);
const oldFrame=frame;frame=t=>{oldFrame(t);const dt=Math.min(.05,(t-prev)/1000);prev=t;if(!q)return;
  const put=(i,u,v,w,dy)=>{const[x,y]=xy(u,v);if(i.width)g.drawImage(i,x-w/2,y-dy,w,i.height*w/i.width)};
  if(q.order&&left()){const o=q.order;if(!o.im)o.im=img('d'+o.who);put(o.im,o.u,o.v,90,170+Math.sin(t/200)*8);const[x,y]=xy(o.u,o.v);g.strokeStyle='#ffd75e';g.lineWidth=5;g.beginPath();g.ellipse(x,y,50+Math.sin(t/200)*8,25,0,0,7);g.stroke()}
  const bag=bags.filter(Boolean);if(bag.length){const im=bags.im||(bags.im=img('moneybag'));bags.forEach((p,i)=>{if(!p)return;put(im,p[0],p[1],60,60);if(Math.hypot(me3.u-p[0],me3.v-p[1])<1.2){bags[i]=0;act('bag')}})}
  if(car){const w=car.w;step(w,dt);if(!car)return;const[x,y]=xy(w.u,w.v),i=car.im;if(!Q.size){px=c.width/2-x*z;py=c.height/2-y*z;fit()}if(i.width){const h=i.height*150/i.width;g.save();g.translate(x,y);if(w.du-w.dv>0)g.scale(-1,1);g.drawImage(i,-75,-h*.75,150,h);g.restore()}}
};
})();
</script>`;
export const GUI = CLIENT.replace(/__(G|HOUSE|GANG|EV)__/g, (_, k) => JSON.stringify({G,HOUSE,GANG,EV}[k]));
