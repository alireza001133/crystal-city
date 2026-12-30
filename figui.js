// رابط کاربری طرح فیگما (مشکی، قرمز، طلایی) + انتقال پول و برند
import { CARS } from './veh.js';
import { PARCELS, TYPES } from './land.js';
const MIS={buy:[2,300,'خرید مواد'],cook:[2,500,'پخت'],sell:[3,800,'فروش موفق'],wash:[1,700,'شست‌وشو'],bribe:[1,400,'رشوه'],daily:[1,500,'جایزه روزانه']};
const lvl=r=>Math.floor(Math.sqrt((r||0)/15))+1;

export function extendFig(biz){
  const base=biz.deal;
  biz.deal=function(n,a,street){
    if(!a.startsWith('f:')) return base.call(this,n,a,street);
    let q; try{q=JSON.parse(a.slice(2))}catch{return}
    const x=this.load(n), {r,b,now}=x; let note='';
    if(q.c==='send'){
      const to=String(q.to||'').trim(), v=q.v, day=Math.floor(now/86400);
      if(b.sendDay!==day){b.sendDay=day;b.sent=0}
      if(n.startsWith('مهمان')||lvl(b.rep)<3) note='🔒 انتقال پول از لول ۳';
      else if(!Number.isInteger(v)||v<100||v>100000) note='مبلغ باید بین ۱۰۰ تا ۱۰۰٬۰۰۰ باشه';
      else if(to===n||!this.row(to)) note='گیرنده پیدا نشد';
      else if(b.sent+v>200000) note='سقف انتقال امروز پر شده';
      else { const cost=v+Math.ceil(v*.05);
        if(r.money<cost) note='❌ با کارمزد '+cost+' دلار لازمه';
        else { r.money-=cost; b.sent+=v; b.tx=[['out',to,v,now],...(b.tx||[])].slice(0,8);
          const y=this.load(to); y.r.money+=v; y.b.tx=[['in',n,v,now],...(y.b.tx||[])].slice(0,8); this.store(to,y); this.state(to,'💳 '+n+' برات '+v+' دلار فرستاد');
          note='✅ '+v+' دلار به '+to+' رسید'; } }
    } else if(q.c==='brand'){
      const name=String(q.name||'').trim();
      if(!/^[\p{L}\p{N} \u200c]{2,20}$/u.test(name)) note='اسم ۲ تا ۲۰ حرف، بدون علامت';
      else { b.brand=name; note='🏷 اسم محصولت شد '+name; }
    }
    this.store(n,x); if(note) this.state(n,note);
    const all=t=>{try{return this.run('SELECT * FROM '+t)}catch{return[]}};
    const brands={}; const market=all('market').sort((p,k)=>p.price-k.price).slice(0,30);
    for(const o of market){const u=this.row(o.seller); brands[o.seller]=u?JSON.parse(u.biz||'{}').brand||'':''}
    this.send(n,{t:'fig',me:n,d:{money:r.money,dirty:r.dirty,goods:r.goods,spouse:r.spouse,ingr:b.ingr,weed:b.weed||0,heat:Math.round(b.heat),level:lvl(b.rep),xp:b.rep,
      health:Math.round(b.health),energy:Math.round(b.energy),mood:Math.round(b.mood),busts:b.busts||0,brand:b.brand||'',cars:b.cars||['motor'],fuel:b.fuel??100,wear:b.wear??0,
      emp:b.emp||{},debt:b.debt||0,tx:b.tx||[],gang:b.gang??-1,mis:Object.entries(MIS).map(([k,[g,p,l]])=>[l,Math.min(g,b.mis?.[k]||0),g,p])},
      parcels:all('parcels'),market,brands});
  };
}

const CLIENT=`<script>
(()=>{
const CARS=__CARS__,PARCELS=__PARCELS__,TYPES=__TYPES__,GANG=['گرگ‌ها','عقرب‌ها','عقاب‌ها','افعی‌ها','شیرها','جمجمه‌ها'];
const act=a=>tx({t:'biz',a}),f=o=>act('f:'+JSON.stringify(o)),j=(k,o)=>act(k+':'+JSON.stringify(o)),fa=n=>Math.round(n).toLocaleString('fa');
let D=null,page='home',tab=0,open=false;
document.head.insertAdjacentHTML('beforeend','<style>#fx{display:none;position:fixed;inset:0;z-index:55;background:#0b0b0e;color:#f5f1e6;direction:rtl;font:14px/1.7 Arad,Tahoma;flex-direction:column}#fx *{box-sizing:border-box;text-shadow:none;min-width:0}#fx button{height:auto;white-space:normal}#fx header{display:flex;align-items:center;gap:10px;padding:14px 16px}#fx header i{width:4px;height:24px;background:#c8102e}#fx header h2{flex:1;margin:0;font-size:20px}#fx .cash{border:1px solid #d4af37;border-radius:20px;padding:4px 12px;color:#d4af37;font-weight:bold;background:#17171d}#fx main{flex:1;overflow:auto;padding:4px 16px 16px;display:flex;flex-direction:column;gap:10px}#fx main>*{flex-shrink:0}#fx nav{display:flex;background:#17171d;padding:8px}#fx nav button{flex:1;background:none;border:0;color:#9c978a;font:12px Arad,Tahoma}#fx nav button.on{color:#d4af37;font-weight:bold}#fx .hero{border:1px solid #d4af37;border-radius:20px;padding:44px 16px 14px;background:linear-gradient(#17171d,#5a0a18)}#fx .hero b{display:block;font-size:22px}#fx small{color:#9c978a;display:block}#fx .stats{display:flex;gap:8px}#fx .stats div{flex:1;background:#17171d;border:1px solid #22222b;border-radius:14px;padding:8px 10px}#fx .stats b{color:#d4af37;font-size:17px;display:block}#fx .row{display:flex;align-items:center;gap:10px;background:#17171d;border:1px solid #22222b;border-radius:16px;padding:12px}#fx .row em{width:46px;height:46px;border-radius:12px;background:#22222b;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:22px;flex-shrink:0}#fx .row span{flex:1}#fx .fbt{border:1px solid #d4af37;border-radius:12px;background:#22222b;color:#d4af37;padding:10px 16px;font:bold 14px Arad,Tahoma}#fx .gold{background:#d4af37;color:#0b0b0e}#fx .red{background:#c8102e;border-color:#c8102e;color:#f5f1e6}#fx .line{display:flex;gap:8px}#fx .line .btn{flex:1;padding:10px 4px}#fx h4{margin:4px 0 0;color:#d4af37}#fx input,#fx select{width:100%;background:#17171d;border:1px solid #22222b;border-radius:12px;color:#f5f1e6;padding:12px;font:inherit}#fx .grid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}#fx .grid button{border:0;border-radius:8px;padding:10px 0;background:#22222b;color:#f5f1e6;font:bold 12px Arad}#fx .note{position:absolute;top:66px;left:16px;right:16px;background:#22222b;border:1px solid #d4af37;border-radius:12px;padding:8px;text-align:center;display:none}</style>');
const root=document.createElement('div');root.id='fx';document.body.append(root);
const el=(tag,cls,text,kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(kids)e.append(...kids.filter(Boolean));return e};
const btn=(t,fn,cls)=>{const b=el('button','fbt '+(cls||''),t);b.onclick=fn;return b};
const later=()=>setTimeout(()=>f({c:'data'}),500),run=a=>()=>{act(a);later()};
const hero=(a,b)=>el('div','hero',null,[el('b',null,a),el('small',null,b)]);
const stats=l=>el('div','stats',null,l.map(([k,v])=>el('div',null,null,[el('b',null,v),el('small',null,k)])));
const row=(i,a,b,label,fn)=>el('div','row',null,[el('em',null,i),el('span',null,null,[el('b',null,a),el('small',null,b)]),label?btn(label,fn):null]);
const h=t=>el('h4',null,t),line=(...k)=>el('div','line',null,k),tabs=l=>line(...l.map((t,i)=>btn(t,()=>{tab=i;draw()},i==tab?'red':'')));
const input=(ph,type)=>{const i=el('input');i.placeholder=ph;if(type)i.type=type;return i};
const close=()=>{open=false;root.style.display='none'};
const show=(p,t=0)=>{page=p;tab=t;root.querySelector('main')?.scrollTo(0,0);draw()};
const old1=t=>{close();const b=[...document.querySelectorAll('button')].find(b=>b.textContent==t&&!root.contains(b));if(b)b.click()};
const PAGES={
home:['کریستال سیتی',d=>[hero('سلام، '+D.me,'خطر پلیس '+fa(d.heat)+'٪'),stats([['پول تمیز',fa(d.money)],['پول کثیف',fa(d.dirty)],['لول',fa(d.level)]]),btn('ورود به شهر',close,'gold'),h('دسترسی سریع'),
  row('🏦','بانک','انتقال پول و وام','برو',()=>show('bank')),row('🛒','بازار آزاد','خرید و فروش بین بازیکنان','برو',()=>show('market')),row('⚗','برند من',d.brand||'اسم محصولت رو بساز','برو',()=>show('brand')),row('🏗','زمین و ساخت','۲۴ قطعه','برو',()=>show('land')),row('🚗','گاراژ','بنزین '+fa(d.fuel)+'٪','برو',()=>show('garage')),row('🤝','کسب‌وکارها','کارمندان و مغازه‌ها','برو',()=>show('work'))]],
profile:['پروفایل بازیکن',d=>[hero(D.me,'لول '+fa(d.level)+(d.gang>=0?' · گنگ '+GANG[d.gang]:'')),stats([['دارایی',fa(d.money+d.dirty)],['ملک',fa(D.parcels.filter(p=>p.owner==D.me).length)],['خودرو',fa(d.cars.length)]]),stats([['سلامت',fa(d.health)+'٪'],['انرژی',fa(d.energy)+'٪'],['روحیه',fa(d.mood)+'٪']]),h('سوابق'),row('⭐','تجربه',fa(d.xp)+' XP'),row('⛓','سابقه‌ی زندان',fa(d.busts)+' بار'),row('❤','همسر',d.spouse||'مجرد',d.spouse?'هدیه':null,()=>old1('🎮')),row('🏠','خانه و گنگ','امپراتوری','باز کن',()=>old1('☰ امپراتوری'))]],
market:['بازار آزاد',d=>{const K={goods:['کریستال','💎'],ingr:['مواد اولیه','🧂'],weed:['علف','🌿']},keys=['all','goods','ingr','weed'],list=D.market.filter(o=>tab==0||o.item==keys[tab]);
  const s=el('select');for(const k in K){const o=el('option',null,K[k][0]+' (داری '+fa(d[k])+')');o.value=k;s.append(o)}const q=input('تعداد (۱ تا ۱۰۰)','number'),p=input('قیمت هر دونه (۱ تا ۲۰۰۰)','number');
  return[tabs(['همه','کریستال','مواد','علف']),...list.map(o=>row(K[o.item][1],fa(o.qty)+' '+(o.item=='goods'&&D.brands[o.seller]?D.brands[o.seller]:K[o.item][0]),o.seller+' · دونه‌ای '+fa(o.price),o.seller==D.me?'برداشتن':'خرید',()=>{j('c',{c:o.seller==D.me?'cancel':'buy',id:o.id});later()})),list.length?null:el('small',null,'هنوز آگهی نیست'),h('ثبت آگهی (از لول ۳)'),s,q,p,btn('ثبت آگهی',()=>{j('c',{c:'list',item:s.value,qty:+q.value,price:+p.value});later()},'gold')]}],
brand:['برند من',d=>{const i=input('اسم محصول اختصاصی');i.value=d.brand;return[hero(d.brand||'بدون نام','محصول اختصاصی تو · توی بازار با این اسم دیده می‌شه'),stats([['محصول',fa(d.goods)],['مواد',fa(d.ingr)],['خطر',fa(d.heat)+'٪']]),i,btn('ثبت اسم',()=>{f({c:'brand',name:i.value})},'gold'),h('تولید'),row('🧂','خرید مواد','۵ بسته · ۵۰۰ دلار','خرید',run('buy')),row('⚗','پخت','۵ مواد · ۵ دقیقه','تولید',run('cook')),btn('عرضه در بازار',()=>show('market'))]}],
land:['خرید زمین و ساخت',d=>{const own={};for(const p of D.parcels)own[p.id]=p;const sel=tab,P=PARCELS[sel],r=own[sel],go=o=>()=>{j('p',{id:sel,...o});later()};
  const g=el('div','grid',null,PARCELS.map(x=>{const b=el('button',null,fa(x.id+1));b.style.background=x.id==sel?'#d4af37':own[x.id]?(own[x.id].owner==D.me?'#3fae6a':'#c8102e'):'#22222b';b.onclick=()=>{tab=x.id;draw()};return b}));
  const out=[g,el('small',null,'سبز: مال تو · قرمز: فروخته · خاکستری: آزاد'),stats([['زمین',fa(sel+1)],['قیمت',fa(P.price)],['مالک',r?r.owner:'آزاد']])];
  if(!r)out.push(btn('خرید زمین',go({c:'buy'}),'gold'));
  else if(r.owner==D.me){if(!r.type)out.push(h('چه می‌سازی؟'),...Object.entries(TYPES).map(([k,T])=>row('🏗',T[0],'ساعتی '+fa(T[2])+' · هزینه '+fa(T[1]),'ساخت',go({c:'build',type:k}))));else out.push(btn('مدیریت ملک',()=>show('estate'),'gold'))}
  else{if(r.sale)out.push(btn('خرید از بازیکن '+fa(r.sale),go({c:'buy',sale:r.sale}),'gold'));if(r.rent)out.push(btn('اجاره یک روز '+fa(r.rent),go({c:'rentit',rent:r.rent})));if(r.stock)out.push(btn('خرید مواد، دونه‌ای '+fa(r.price),go({c:'goods',price:r.price})))}
  return out}],
estate:['املاک من',d=>{const mine=D.parcels.filter(p=>p.owner==D.me||p.tenant==D.me&&p.until>Date.now()/1000);const out=[stats([['ملک',fa(mine.length)],['ارزش زمین',fa(mine.reduce((t,p)=>t+PARCELS[p.id].price,0))]])];
  for(const p of mine){const T=TYPES[p.type],P=PARCELS[p.id],go=o=>()=>{j('p',{id:p.id,...o});later()},own=p.owner==D.me;
    out.push(row('🏢',(T?T[0]+'، سطح '+fa(p.level):'زمین خالی'),'زمین '+fa(p.id+1)+(p.until>Date.now()/1000?' · اجاره':''),'برداشت',go({c:'collect'})));
    if(own)out.push(line(T&&p.level<5?btn('ارتقا',go({c:'up'}),'gold'):btn('ساخت',()=>show('land',p.id)),T?btn(p.rent?'لغو اجاره':'اجاره بده',go({c:'rent',v:p.rent?0:Math.min(100000,T[2]*p.level*6)})):null,btn(p.sale?'لغو فروش':'فروش',go({c:'sale',v:p.sale?0:P.price*2}),'red')),
      ['shop','company'].includes(p.type)?btn('۵ مواد بذار توی مغازه (دونه‌ای ۱۵۰)',go({c:'stock',price:150})):null)}
  if(!mine.length)out.push(btn('خرید اولین زمین',()=>show('land'),'gold'));return out.filter(Boolean)}],
bank:['بانک مرکزی شهر',d=>{const to=input('نام بازیکن گیرنده'),v=input('مبلغ (۱۰۰ تا ۱۰۰٬۰۰۰)','number');return[hero(fa(d.money)+' $','موجودی · پول کثیف '+fa(d.dirty)),to,v,btn('تأیید و انتقال (کارمزد ۵٪)',()=>{f({c:'send',to:to.value,v:+v.value})},'gold'),
  line(btn('وام ۱۰٬۰۰۰',run('loan')),btn('تسویه',run('repay')),btn('جایزه روزانه',run('daily'))),d.debt?el('small',null,'بدهی: '+fa(d.debt)):null,h('تراکنش‌های اخیر'),...d.tx.map(t=>row(t[0]=='in'?'↓':'↑',(t[0]=='in'?'از ':'به ')+t[1],(t[0]=='in'?'+':'−')+fa(t[2])+' $'))].filter(Boolean)}],
garage:['گاراژ و نمایشگاه',d=>[tabs(['گاراژ من','نمایشگاه']),...(tab==0?[stats([['بنزین',fa(d.fuel)+'٪'],['خرابی',fa(d.wear)+'٪'],['خودرو',fa(d.cars.length)]]),line(btn('بنزین',()=>{j('c',{c:'fuel'});later()},'gold'),btn('تعمیر',()=>{j('c',{c:'fix'});later()})),...d.cars.map(k=>row('🚗',CARS[k][0],'ظرفیت '+fa(CARS[k][2]),k=='motor'?null:'فروش '+fa(CARS[k][1]/2),()=>{j('c',{c:'sellcar',car:k});later()}))]
  :Object.entries(CARS).map(([k,c])=>row('🚘',c[0],'ظرفیت '+fa(c[2])+' · '+fa(c[1])+' $',d.cars.includes(k)?null:'خرید',run('buycar:'+k))))]],
work:['کسب‌وکارهای بازیکنان',d=>[h('تیم من'),...[['cook','آشپز','⚗',6000],['seller','فروشنده','💵',18000],['guard','نگهبان','🛡',12000]].map(([k,n,i,pr])=>{const l=d.emp[k]||0;return row(i,n+' · لول '+fa(l),l<18?'ارتقا '+fa(Math.floor(pr*1.3**l))+' $':'آخرین لول',l<18?'ارتقا':null,run('hire:'+k))}),h('مغازه‌ها و شرکت‌های بازیکنان'),...D.parcels.filter(p=>['shop','company','restaurant'].includes(p.type)).map(p=>row('🏪',TYPES[p.type][0]+' '+p.owner,p.stock?'موجودی '+fa(p.stock)+' · دونه‌ای '+fa(p.price):'سطح '+fa(p.level),'مشاهده',()=>show('land',p.id)))]],
mis:['پنل مأموریت‌ها',d=>[hero(fa(d.mis.filter(m=>m[1]>=m[2]).length)+' از '+fa(d.mis.length)+' انجام شد','جایزه خودکار واریز می‌شه'),...d.mis.map(m=>row(m[1]>=m[2]?'✓':'⚑',m[0],fa(m[1])+' از '+fa(m[2])+' · '+fa(m[3])+' $')),btn('برو سراغ سفارش‌ها',close,'red')]],
menu:['منو',d=>[row('🔎','کجا برم؟','مسیریابی','باز کن',()=>old1('🔎')),row('🗺','محله‌ها','رفتن سریع','باز کن',()=>old1('🗺')),row('🎮','سرگرمی','دوئل، تاس، گل‌فروشی','باز کن',()=>old1('🎮')),row('☰','امپراتوری','علف، خانه، گنگ','باز کن',()=>old1('☰ امپراتوری')),row('🏆','رتبه‌بندی','پولدارهای شهر','باز کن',()=>{close();act('top')})]]};
const NAV=[['profile','☺','پروفایل'],['estate','▦','املاک'],['home','⌂','خانه'],['mis','✦','مأموریت'],['menu','☰','منو']];
const draw=()=>{if(!open||!D)return;const[title,body]=PAGES[page],y=root.querySelector('main')?.scrollTop||0;
  const main=el('main',null,null,body(D.d).filter(Boolean)),nav=el('nav',null,null,NAV.map(([p,i,t])=>{const b=el('button',p==page?'on':'',i+' '+t);b.onclick=()=>show(p);return b}));
  const x=el('button','fbt','✕');x.onclick=close;
  root.replaceChildren(el('header',null,null,[el('i'),el('h2',null,title),el('span','cash',fa(D.d.money)+' $'),x]),main,nav,note);main.scrollTop=y};
const note=el('div','note');let nt;
new MutationObserver(()=>{const t=document.getElementById('m').textContent;if(!t||!open)return;note.textContent=t;note.style.display='block';clearTimeout(nt);nt=setTimeout(()=>note.style.display='none',3000)}).observe(document.getElementById('m'),{childList:true});
const old=net;net=m=>{if(m.t=='fig'){D=m;const a=document.activeElement;if(!(root.contains(a)&&(a.tagName=='INPUT'||a.tagName=='SELECT')))draw();return}old(m)};
setInterval(()=>{const one=document.getElementById('one');if(one&&!one.fx){one.fx=1;one.onclick=()=>{open=true;root.style.display='flex';page='home';tab=0;draw();f({c:'data'})}}if(open&&document.getElementById('sheet')?.style.display=='block')close()},400);
})();
</script>`;
export const FUI=CLIENT.replace(/__(CARS|PARCELS|TYPES)__/g,(_,k)=>JSON.stringify({CARS,PARCELS,TYPES}[k]));
