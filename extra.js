// کارمندها، ماموریت‌ها، کازینو، گردونه، وام، دزدی و رتبه‌بندی
// قیمت پایه، حقوق ساعتی هر لول
const EMP={cook:[6000,150,'آشپز'],seller:[18000,400,'فروشنده'],guard:[12000,300,'نگهبان']}, MAX=18;
const MIS={buy:[2,300,'خرید'],cook:[2,500,'پخت'],sell:[3,800,'فروش'],wash:[1,700,'شست‌وشو'],bribe:[1,400,'رشوه'],daily:[1,500,'جایزه روزانه']};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));

export function extend(biz){
  const base=biz.deal, load=biz.load;
  biz.load=function(n){
    const x=load.call(this,n), {r,b,now}=x;
    const day=Math.floor((now+12600)/86400);
    if (b.day!==day) { b.day=day; b.mis={}; }
    b.emp??={}; b.empAt??=now;
    const h=Math.floor(Math.min(6,(now-b.empAt)/3600));
    if (h>=1) {
      b.empAt=now;
      const wage=h*Object.entries(b.emp).reduce((t,[k,c])=>t+EMP[k][1]*c,0);
      if (wage && wage<=r.money) {
        const units=4*h*(b.emp.cook||0), cash=1200*h*(b.emp.seller||0);
        r.money-=wage; r.goods+=units; r.dirty+=cash;
        (b.news??=[]).push('🤝 کارمندها: '+units+' محصول و '+cash+' دلار کثیف، حقوق '+wage);
      } else if (wage) (b.news??=[]).push('⚠️ پول حقوق کارمندها رو نداشتی');
    }
    return x;
  };
  biz.deal=function(n,a,street){
    const x=this.load(n), {r,b,now}=x;
    let note='';
    const done=()=>{ this.store(n,x); this.state(n,note); };
    const pay=p=>r.money>=p ? (r.money-=p, true) : (note='❌ پول تمیز کافی نداری', false);
    const [kind,arg]=a.split(':');
    if (kind==='hire' && EMP[arg]) {
      const c=b.emp[arg]||0, [price,,name]=EMP[arg], cost=Math.floor(price*1.3**c);
      if (c>=MAX) note=name+' به آخرین لول رسیده'; else if (pay(cost)) { b.emp[arg]=c+1; note='🤝 '+name+' رفت لول '+(c+1); }
    } else if (kind==='bet' && ['1000','5000','20000'].includes(arg)) {
      if (b.jail>now) note='⛓ توی زندانی'; else if (pay(+arg)) { if (rnd(1,100)<=45) { r.money+=2*arg; note='🎰 بردی '+2*arg; } else note='🎰 باختی'; }
    } else if (kind==='wheel') {
      if (b.wheel===b.day) note='⏳ فردا دوباره'; else { b.wheel=b.day; const p=[0,200,500,1000,2000,10000][rnd(0,5)]; r.money+=p; note='🎡 جایزه: '+p; }
    } else if (kind==='loan') {
      if (b.debt) note='اول بدهی قبلی رو بده'; else { b.debt=11000; b.due=now+86400; r.money+=10000; note='🏦 ۱۰٬۰۰۰ وام گرفتی، ۲۴ ساعت وقت داری'; }
    } else if (kind==='repay') {
      if (!b.debt) note='بدهی نداری'; else { const late=now>b.due?Math.floor(b.debt*1.1):b.debt; if (pay(late)) { b.debt=0; note='✅ بدهی تسویه شد'; } }
    } else if (kind==='steal') {
      if (b.jail>now) note='⛓ توی زندانی';
      else if (now-(b.stole||0)<600) note='⏳ هر ۱۰ دقیقه یه بار';
      else if (arg===n || !this.online().has(arg)) note='طرف آنلاین نیست';
      else {
        const y=this.load(arg);
        if (y.r.money<3000 || now<(y.b.shield||0)) note='الان نمی‌شه ازش دزدید';
        else {
          b.stole=now;
          if (rnd(1,100)<=45-2*(y.b.emp.guard||0)) {
            const got=Math.min(15000,Math.floor(y.r.money*rnd(8,15)/100));
            r.money+=got; y.r.money-=got; y.b.shield=now+1800; note='🥷 '+got+' دلار زدی';
            this.store(arg,y); this.state(arg,'🥷 '+n+' ازت دزدی کرد: '+got);
          } else { r.money-=Math.min(r.money,2000); b.jail=now+300; note='🚔 گیر افتادی: جریمه و زندان'; }
        }
      }
    } else if (kind==='top') {
      note='🏆 '+this.run('SELECT name,money+dirty AS w FROM users ORDER BY w DESC LIMIT 10').map((u,i)=>(i+1)+'. '+u.name+' : '+u.w).join(' | ');
    } else if (kind==='mis') {
      note='🎯 '+Object.entries(MIS).map(([k,[goal,prize,label]])=>label+' '+Math.min(goal,b.mis[k]||0)+'/'+goal+' ('+prize+'$)').join(' | ');
    } else {
      // کارهای اصلی + شمارش ماموریت
      const before={ingr:b.ingr,cook:b.cook,goods:r.goods,wash:b.wash,daily:b.daily};
      this.store(n,x);
      base.call(this,n,a,street);
      const y=this.load(n), q=y.b;
      const ok={buy:q.ingr>before.ingr,cook:q.cook>0&&!before.cook,sell:!street&&y.r.goods<before.goods&&y.r.dirty>r.dirty,wash:q.wash>0&&!before.wash,bribe:/^cop/.test(a)&&q.heat<b.heat,daily:q.daily!==before.daily};
      let extra='';
      for (const [k,[goal,prize,label]] of Object.entries(MIS)) if (ok[k]) { q.mis[k]=(q.mis[k]||0)+1; if (q.mis[k]===goal) { y.r.money+=prize; extra='🎯 ماموریت '+label+' کامل شد: '+prize; } }
      if (Object.values(ok).some(Boolean)) { this.store(n,y); if (extra) this.state(n,extra); }
      return;
    }
    done();
  };
}

export const XUI = `<script>
(()=>{
const act=a=>tx({t:'biz',a});
const ex={
  18:['کارمندها و ماموریت‌ها. حقوق ساعتی از پول تمیز کم می‌شه.',[['🧑‍🍳 آشپز ۶۰۰۰+','hire:cook'],['🕴️ فروشنده ۱۸۰۰۰+','hire:seller'],['🛡️ نگهبان ۱۲۰۰۰+','hire:guard'],['🎯 ماموریت‌های امروز','mis']]],
  12:['شانس برد ۴۵٪، برد دو برابر',[['🎲 ۱۰۰۰','bet:1000'],['🎲 ۵۰۰۰','bet:5000'],['🎲 ۲۰۰۰۰','bet:20000']]],
  13:['روزی یک بار بچرخون',[['🎡 بچرخون','wheel']]],
  21:['بانک: جایزه روزانه و وام با سود ۱۰٪',[['🎁 جایزه روزانه','daily'],['🏦 وام ۱۰٬۰۰۰','loan'],['💳 تسویه بدهی','repay']]],
  19:['ثروتمندترین‌های شهر',[['🏆 رتبه‌بندی','top']]]
};
let emp={},open18=false;
const HQ=[['cook','🧑‍🍳 آشپز',6000,150,l=>4*l+' محصول در ساعت'],['seller','🕴️ فروشنده',18000,400,l=>(1200*l).toLocaleString('fa')+' دلار در ساعت'],['guard','🛡️ نگهبان',12000,300,l=>'خطر پلیس '+2*l+'٪ کمتر']];
const hq=()=>{popup('دفتر مرکزی','حقوق ساعتی از پول تمیز کم می‌شه',HQ.map(([k,label,price,wage,out])=>{const l=emp[k]||0,n=String.fromCharCode(10);
  return[label+'  لول '+l+'/18'+n+out(l)+(l<18?' ← '+out(l+1)+n+'ارتقا: '+Math.floor(price*1.3**l).toLocaleString('fa')+' | حقوق: '+(wage*(l+1)).toLocaleString('fa'):n+'⭐ آخرین لول'),()=>{open18=true;act('hire:'+k)}]}).concat([['🎯 ماموریت‌های امروز',()=>act('mis')]]));
  document.querySelectorAll('#sheet section button').forEach(e=>{e.style.gridColumn='1/-1';const im=e.querySelector('img');if(im){im.style.height='58px'}})};
const prev=use;use=i=>{
  if(i==18)return hq();
  if(i==9){const who=Object.keys(others).slice(0,6);return popup(names[i],who.length?'از کی می‌دزدی؟':'بازیکن دیگه‌ای آنلاین نیست',who.map(n=>['🥷 '+n,()=>act('steal:'+n)]))}
  if(!ex[i])return prev(i);
  popup(names[i],ex[i][0],ex[i][1].map(([l,a])=>[l,()=>act(a)]))};
const oldNet=net;net=m=>{if(m.biz&&m.biz.emp)emp=m.biz.emp;oldNet(m);if(open18&&m.t=='state'){open18=false;hq()}const n=m.note||'';if(n.startsWith('🏆')||n.startsWith('🎯 خرید'))popup(n.startsWith('🏆')?'رتبه‌بندی':'ماموریت‌ها',n.slice(2).split(' | ').join(String.fromCharCode(10)),[]);};
document.head.insertAdjacentHTML('beforeend','<style>#sheet div,#sheet button{white-space:pre-line}</style>');
// تابلوها: پایین هر ساختمون
const SIGNS={0:'آزمایشگاه',1:'فروشگاه',2:'کارواش',3:'انبار',4:'وکیل',5:'غذا و سیگار',6:'پناهگاه',8:'نمایشگاه ماشین',9:'دزدی',10:'پلیس',12:'کازینو',13:'گردونه',18:'استخدام',19:'رتبه‌بندی',20:'ویژه',21:'بانک',22:'مدیریت',23:'راهنما'};
const oldFrame=frame;frame=t=>{oldFrame(t);g.save();g.direction='rtl';g.font='bold 22px Arad,Tahoma';g.textAlign='center';g.textBaseline='middle';
  for(const h of hits){const text=SIGNS[h[4]];if(!text||h.vip)continue;const x=h[0]+h[2]/2,y=h[1]+h[3]+8,w=g.measureText(text).width+26;
    g.fillStyle='#12151fe6';g.strokeStyle='#d9a83f';g.lineWidth=2;g.beginPath();g.roundRect(x-w/2,y-17,w,34,17);g.fill();g.stroke();g.fillStyle='#ffe9a8';g.fillText(text,x,y+1)}
  g.restore()};
})();
</script>`;
